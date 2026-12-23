import { randomUUID } from "node:crypto";
import { DynamoDBClient, ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, UpdateCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { summarise, type Store, type Lead, type User, type Attempt, type Count } from "./store.js";

// Single-table design. Every key is prefixed so items never collide.
//   USER#<email>     / PROFILE          user profile + password hash
//   USER#<email>     / PRACTICE#<course> practice counters
//   USER#<email>     / ATTEMPT#<iso>#<slug> mock test attempts
//   SESSION#<sha256> / SESSION          session (TTL)
//   LEAD#<id>        / LEAD             lead, also on GSI1 (gsi1pk=LEADS, gsi1sk=<iso>#<id>)
//   RATE#<key>       / <window>         rate-limit counter (TTL)
//   EVENT#<day>      / <type>#<page>#<source> daily counter for taps and saved leads, no personal data (TTL)
//   RESET#<sha256>   / RESET            one-time password reset token (TTL)
// Short limits, so when the database hangs there is still time to email the enquiry inside the 10-second Lambda limit.
const LIMITS = { maxAttempts: 2, requestHandler: { connectionTimeout: 1000, requestTimeout: 1000, throwOnRequestTimeout: true } };
const COUNT_DAYS = 400;
export function dynamoStore(table: string, client = DynamoDBDocumentClient.from(new DynamoDBClient(LIMITS), { marshallOptions: { removeUndefinedValues: true } })): Store {
  const now = () => Math.floor(Date.now() / 1000);
  const toLead = ({ pk, sk, gsi1pk, gsi1sk, ...l }: Record<string, unknown>) => l as unknown as Lead;
  return {
    async rateHit(key, windowSec) {
      const w = Math.floor(now() / windowSec);
      const r = await client.send(new UpdateCommand({
        TableName: table, Key: { pk: `RATE#${key}`, sk: String(w) },
        UpdateExpression: "ADD hits :one SET #ttl = if_not_exists(#ttl, :ttl)",
        ExpressionAttributeNames: { "#ttl": "ttl" },
        ExpressionAttributeValues: { ":one": 1, ":ttl": (w + 2) * windowSec },
        ReturnValues: "UPDATED_NEW",
      }));
      return Number(r.Attributes?.hits ?? 1);
    },
    async rateCount(key, windowSec) {
      const r = await client.send(new GetCommand({ TableName: table, Key: { pk: `RATE#${key}`, sk: String(Math.floor(now() / windowSec)) }, ConsistentRead: true }));
      return Number(r.Item?.hits ?? 0);
    },
    async ping() { await client.send(new GetCommand({ TableName: table, Key: { pk: "HEALTH", sk: "HEALTH" } })); },
    // Consistent reads: the dashboard asks for the session and the user moments after they are written, and a stale
    // answer would send someone who just logged in back to the login page.
    async getUser(email) {
      const r = await client.send(new GetCommand({ TableName: table, Key: { pk: `USER#${email}`, sk: "PROFILE" }, ConsistentRead: true }));
      return (r.Item as User | undefined) ?? null;
    },
    async createUser(u) {
      try {
        // The hash is salted, so the same hash is the SDK retrying this very write, not somebody else's account.
        await client.send(new PutCommand({
          TableName: table, Item: { pk: `USER#${u.email}`, sk: "PROFILE", ...u },
          ConditionExpression: "attribute_not_exists(pk) OR #h = :h", ExpressionAttributeNames: { "#h": "hash" }, ExpressionAttributeValues: { ":h": u.hash },
        }));
        return true;
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return false; throw e; }
    },
    async putSession(hash, email, expiresAt, pwAt) {
      await client.send(new PutCommand({ TableName: table, Item: { pk: `SESSION#${hash}`, sk: "SESSION", email, expiresAt, pwAt, ttl: Math.ceil(expiresAt / 1000) } }));
    },
    async getSession(hash) {
      const r = await client.send(new GetCommand({ TableName: table, Key: { pk: `SESSION#${hash}`, sk: "SESSION" }, ConsistentRead: true }));
      return r.Item ? { email: r.Item.email as string, expiresAt: r.Item.expiresAt as number, pwAt: r.Item.pwAt as number | undefined } : null;
    },
    async deleteSession(hash) {
      await client.send(new DeleteCommand({ TableName: table, Key: { pk: `SESSION#${hash}`, sk: "SESSION" } }));
    },
    async putLead(l) {
      try {
        // Same id and same createdAt is the SDK retrying this very write after a lost reply, not a second enquiry.
        await client.send(new PutCommand({
          TableName: table, Item: { pk: `LEAD#${l.id}`, sk: "LEAD", gsi1pk: "LEADS", gsi1sk: `${l.createdAt}#${l.id}`, ...l },
          ConditionExpression: "attribute_not_exists(pk) OR createdAt = :c", ExpressionAttributeValues: { ":c": l.createdAt },
        }));
        return true;
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return false; throw e; }
    },
    async getLead(id) {
      const r = await client.send(new GetCommand({ TableName: table, Key: { pk: `LEAD#${id}`, sk: "LEAD" }, ConsistentRead: true }));
      return r.Item ? toLead(r.Item) : null;
    },
    async listLeads(limit, cursor) {
      let start: Record<string, unknown> | undefined;
      try { start = cursor ? JSON.parse(Buffer.from(cursor, "base64url").toString()) : undefined; } catch { start = undefined; }
      // A made-up cursor would make DynamoDB refuse the query, so only accept the shape we hand out.
      if (start && !(start.gsi1pk === "LEADS" && start.sk === "LEAD" && typeof start.pk === "string" && typeof start.gsi1sk === "string" && Object.keys(start).length === 4)) start = undefined;
      const r = await client.send(new QueryCommand({
        TableName: table, IndexName: "gsi1", KeyConditionExpression: "gsi1pk = :p",
        ExpressionAttributeValues: { ":p": "LEADS" }, ScanIndexForward: false, Limit: limit,
        ExclusiveStartKey: start,
      }));
      const items = (r.Items ?? []).map(toLead);
      return { items, cursor: r.LastEvaluatedKey ? Buffer.from(JSON.stringify(r.LastEvaluatedKey)).toString("base64url") : undefined };
    },
    async updateLead(id, patch, at) {
      const names: Record<string, string> = {}, values: Record<string, unknown> = {}, sets: string[] = [];
      for (const [k, v] of Object.entries(patch)) { names[`#${k}`] = k; values[`:${k}`] = v; sets.push(`#${k} = :${k}`); }
      if (patch.status && patch.status !== "new") { values[":at"] = at; sets.push("contactedAt = if_not_exists(contactedAt, :at)"); }
      try {
        const r = await client.send(new UpdateCommand({ TableName: table, Key: { pk: `LEAD#${id}`, sk: "LEAD" }, UpdateExpression: `SET ${sets.join(", ")}`, ConditionExpression: "attribute_exists(pk)", ExpressionAttributeNames: names, ExpressionAttributeValues: values, ReturnValues: "ALL_NEW" }));
        return toLead(r.Attributes ?? {});
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return null; throw e; }
    },
    async addLeadDetails(id, d, since) {
      const keys = Object.keys(d) as (keyof typeof d)[];
      try {
        await client.send(new UpdateCommand({
          TableName: table, Key: { pk: `LEAD#${id}`, sk: "LEAD" },
          UpdateExpression: `SET ${keys.map((k) => `details.#${k} = if_not_exists(details.#${k}, :${k})`).join(", ")}`,
          ConditionExpression: "attribute_exists(pk) AND createdAt >= :since",
          ExpressionAttributeNames: Object.fromEntries(keys.map((k) => [`#${k}`, k])),
          ExpressionAttributeValues: { ":since": since, ...Object.fromEntries(keys.map((k) => [`:${k}`, d[k]])) },
        }));
        return true;
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return false; throw e; }
    },
    async addCount(day, c, create) {
      try {
        await client.send(new UpdateCommand({
          TableName: table, Key: { pk: `EVENT#${day}`, sk: `${c.type}#${c.page}#${c.source}` },
          UpdateExpression: "ADD #n :one SET #type = :type, #page = :page, #source = :source, #ttl = if_not_exists(#ttl, :ttl)",
          ConditionExpression: create ? undefined : "attribute_exists(pk)",
          ExpressionAttributeNames: { "#n": "count", "#type": "type", "#page": "page", "#source": "source", "#ttl": "ttl" },
          ExpressionAttributeValues: { ":one": 1, ":type": c.type, ":page": c.page, ":source": c.source, ":ttl": now() + COUNT_DAYS * 86400 },
        }));
        return true;
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return false; throw e; }
    },
    async listCounts(days) {
      const perDay = await Promise.all(days.map(async (d) => {
        const out: Count[] = [];
        let from: Record<string, unknown> | undefined;
        do {
          const r = await client.send(new QueryCommand({ TableName: table, KeyConditionExpression: "pk = :p", ExpressionAttributeValues: { ":p": `EVENT#${d}` }, ExclusiveStartKey: from }));
          for (const i of r.Items ?? []) out.push({ type: String(i.type), page: String(i.page), source: String(i.source), count: Number(i.count ?? 0) });
          from = r.LastEvaluatedKey;
        } while (from);
        return out;
      }));
      return perDay.flat();
    },
    async addPractice(email, course, correct) {
      await client.send(new UpdateCommand({ TableName: table, Key: { pk: `USER#${email}`, sk: `PRACTICE#${course}` }, UpdateExpression: "ADD answered :one, correct :c", ExpressionAttributeValues: { ":one": 1, ":c": correct ? 1 : 0 } }));
    },
    async putAttempt(email, a) {
      await client.send(new PutCommand({ TableName: table, Item: { pk: `USER#${email}`, sk: `ATTEMPT#${a.at}#${a.slug}`, ...a } }));
    },
    async getProgress(email) {
      const all = async (prefix: string) => {
        const out: Record<string, unknown>[] = [];
        let from: Record<string, unknown> | undefined;
        do {
          const r = await client.send(new QueryCommand({ TableName: table, KeyConditionExpression: "pk = :p AND begins_with(sk, :s)", ExpressionAttributeValues: { ":p": `USER#${email}`, ":s": prefix }, ScanIndexForward: false, ExclusiveStartKey: from }));
          out.push(...(r.Items ?? []));
          from = r.LastEvaluatedKey;
        } while (from);
        return out;
      };
      const [p, a] = await Promise.all([all("PRACTICE#"), all("ATTEMPT#")]);
      return {
        practice: Object.fromEntries(p.map((i) => [String(i.sk).slice(9), { answered: Number(i.answered ?? 0), correct: Number(i.correct ?? 0) }])),
        ...summarise(a.map(({ slug, course, at, score, total, seconds }) => ({ slug, course, at, score, total, seconds }) as Attempt)),
      };
    },
    async putReset(hash, email, expiresAt) {
      await client.send(new PutCommand({ TableName: table, Item: { pk: `RESET#${hash}`, sk: "RESET", email, expiresAt, ttl: Math.ceil(expiresAt / 1000) } }));
    },
    async takeReset(hash) {
      try {
        // Marked instead of deleted (the TTL removes it): the same usedBy is the SDK repeating this very write after a
        // lost reply. A repeated delete would find nothing and call a good link used.
        const r = await client.send(new UpdateCommand({
          TableName: table, Key: { pk: `RESET#${hash}`, sk: "RESET" }, UpdateExpression: "SET usedBy = :u",
          ConditionExpression: "attribute_exists(pk) AND (attribute_not_exists(usedBy) OR usedBy = :u)", ExpressionAttributeValues: { ":u": randomUUID() }, ReturnValues: "ALL_NEW",
        }));
        return { email: r.Attributes?.email as string, expiresAt: r.Attributes?.expiresAt as number };
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return null; throw e; }
    },
    async setPassword(email, hash, pwAt) {
      try {
        await client.send(new UpdateCommand({ TableName: table, Key: { pk: `USER#${email}`, sk: "PROFILE" }, UpdateExpression: "SET #h = :h, pwAt = :t", ConditionExpression: "attribute_exists(pk)", ExpressionAttributeNames: { "#h": "hash" }, ExpressionAttributeValues: { ":h": hash, ":t": pwAt } }));
        return true;
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return false; throw e; }
    },
  };
}
