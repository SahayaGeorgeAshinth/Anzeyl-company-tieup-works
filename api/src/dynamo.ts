import { DynamoDBClient, ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, UpdateCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import type { Store, Lead, User, Attempt } from "./store.js";

// Single-table design. Every key is prefixed so items never collide.
//   USER#<email>     / PROFILE          user profile + password hash
//   USER#<email>     / PRACTICE#<course> practice counters
//   USER#<email>     / ATTEMPT#<iso>#<slug> mock test attempts
//   SESSION#<sha256> / SESSION          session (TTL)
//   LEAD#<id>        / LEAD             lead, also on GSI1 (gsi1pk=LEADS, gsi1sk=<iso>#<id>)
//   RATE#<key>       / <window>         rate-limit counter (TTL)
//   RESET#<sha256>   / RESET            one-time password reset token (TTL)
export function dynamoStore(table: string, client = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } })): Store {
  const now = () => Math.floor(Date.now() / 1000);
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
    async getUser(email) {
      const r = await client.send(new GetCommand({ TableName: table, Key: { pk: `USER#${email}`, sk: "PROFILE" } }));
      return (r.Item as User | undefined) ?? null;
    },
    async createUser(u) {
      try {
        await client.send(new PutCommand({ TableName: table, Item: { pk: `USER#${u.email}`, sk: "PROFILE", ...u }, ConditionExpression: "attribute_not_exists(pk)" }));
        return true;
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return false; throw e; }
    },
    async putSession(hash, email, expiresAt) {
      await client.send(new PutCommand({ TableName: table, Item: { pk: `SESSION#${hash}`, sk: "SESSION", email, expiresAt, ttl: Math.ceil(expiresAt / 1000) } }));
    },
    async getSession(hash) {
      const r = await client.send(new GetCommand({ TableName: table, Key: { pk: `SESSION#${hash}`, sk: "SESSION" } }));
      return r.Item ? { email: r.Item.email as string, expiresAt: r.Item.expiresAt as number } : null;
    },
    async deleteSession(hash) {
      await client.send(new DeleteCommand({ TableName: table, Key: { pk: `SESSION#${hash}`, sk: "SESSION" } }));
    },
    async putLead(l) {
      await client.send(new PutCommand({ TableName: table, Item: { pk: `LEAD#${l.id}`, sk: "LEAD", gsi1pk: "LEADS", gsi1sk: `${l.createdAt}#${l.id}`, ...l } }));
    },
    async listLeads(limit, cursor) {
      let start: Record<string, unknown> | undefined;
      try { start = cursor ? JSON.parse(Buffer.from(cursor, "base64url").toString()) : undefined; } catch { start = undefined; }
      if (start && (typeof start !== "object" || Array.isArray(start))) start = undefined;
      const r = await client.send(new QueryCommand({
        TableName: table, IndexName: "gsi1", KeyConditionExpression: "gsi1pk = :p",
        ExpressionAttributeValues: { ":p": "LEADS" }, ScanIndexForward: false, Limit: limit,
        ExclusiveStartKey: start,
      }));
      const items = (r.Items ?? []).map(({ pk, sk, gsi1pk, gsi1sk, ...l }) => l as Lead);
      return { items, cursor: r.LastEvaluatedKey ? Buffer.from(JSON.stringify(r.LastEvaluatedKey)).toString("base64url") : undefined };
    },
    async updateLeadStatus(id, status) {
      try {
        await client.send(new UpdateCommand({ TableName: table, Key: { pk: `LEAD#${id}`, sk: "LEAD" }, UpdateExpression: "SET #s = :s", ConditionExpression: "attribute_exists(pk)", ExpressionAttributeNames: { "#s": "status" }, ExpressionAttributeValues: { ":s": status } }));
        return true;
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return false; throw e; }
    },
    async addPractice(email, course, correct) {
      await client.send(new UpdateCommand({ TableName: table, Key: { pk: `USER#${email}`, sk: `PRACTICE#${course}` }, UpdateExpression: "ADD answered :one, correct :c", ExpressionAttributeValues: { ":one": 1, ":c": correct ? 1 : 0 } }));
    },
    async putAttempt(email, a) {
      await client.send(new PutCommand({ TableName: table, Item: { pk: `USER#${email}`, sk: `ATTEMPT#${a.at}#${a.slug}`, ...a } }));
    },
    async getProgress(email) {
      const [p, a] = await Promise.all([
        client.send(new QueryCommand({ TableName: table, KeyConditionExpression: "pk = :p AND begins_with(sk, :s)", ExpressionAttributeValues: { ":p": `USER#${email}`, ":s": "PRACTICE#" } })),
        client.send(new QueryCommand({ TableName: table, KeyConditionExpression: "pk = :p AND begins_with(sk, :s)", ExpressionAttributeValues: { ":p": `USER#${email}`, ":s": "ATTEMPT#" }, ScanIndexForward: false, Limit: 20 })),
      ]);
      return {
        practice: Object.fromEntries((p.Items ?? []).map((i) => [String(i.sk).slice(9), { answered: Number(i.answered ?? 0), correct: Number(i.correct ?? 0) }])),
        attempts: (a.Items ?? []).map(({ slug, course, at, score, total, seconds }) => ({ slug, course, at, score, total, seconds }) as Attempt),
      };
    },
    async putReset(hash, email, expiresAt) {
      await client.send(new PutCommand({ TableName: table, Item: { pk: `RESET#${hash}`, sk: "RESET", email, expiresAt, ttl: Math.ceil(expiresAt / 1000) } }));
    },
    async takeReset(hash) {
      const r = await client.send(new DeleteCommand({ TableName: table, Key: { pk: `RESET#${hash}`, sk: "RESET" }, ReturnValues: "ALL_OLD" }));
      return r.Attributes ? { email: r.Attributes.email as string, expiresAt: r.Attributes.expiresAt as number } : null;
    },
    async setPassword(email, hash, pwAt) {
      try {
        await client.send(new UpdateCommand({ TableName: table, Key: { pk: `USER#${email}`, sk: "PROFILE" }, UpdateExpression: "SET #h = :h, pwAt = :t", ConditionExpression: "attribute_exists(pk)", ExpressionAttributeNames: { "#h": "hash" }, ExpressionAttributeValues: { ":h": hash, ":t": pwAt } }));
        return true;
      } catch (e) { if (e instanceof ConditionalCheckFailedException) return false; throw e; }
    },
  };
}
