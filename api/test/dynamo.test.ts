// Checks what we ask DynamoDB to do. It does not run DynamoDB itself.
import { describe, it, expect } from "vitest";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { ConditionalCheckFailedException, DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { dynamoStore } from "../src/dynamo.js";
import type { Lead } from "../src/store.js";

type Sent = { name: string; input: Record<string, any> };
const setup = (reply: (c: Sent) => unknown = () => ({})) => {
  const sent: Sent[] = [];
  const client = { async send(c: { constructor: { name: string }; input: Record<string, any> }) { const s = { name: c.constructor.name, input: c.input }; sent.push(s); return reply(s); } };
  return { sent, store: dynamoStore("t", client as unknown as DynamoDBDocumentClient) };
};
const refuse = () => { throw new ConditionalCheckFailedException({ message: "no", $metadata: {} }); };
const lead: Lead = { id: "i", createdAt: "2026-12-22T05:00:00.000Z", status: "new", name: "P", phone: "", email: "", company: "", area: "", topic: "", problem: "", page: "", source: "", consentUpdates: false, details: {} };
// Every #name and :value used in an expression must be defined, and every defined one used, or DynamoDB refuses the call.
const consistent = ({ input }: Sent) => {
  const text = [input.UpdateExpression, input.ConditionExpression, input.KeyConditionExpression].filter(Boolean).join(" ");
  const used = (r: RegExp) => [...new Set(text.match(r) ?? [])].sort();
  expect(used(/#\w+/g)).toEqual(Object.keys(input.ExpressionAttributeNames ?? {}).sort());
  expect(used(/:\w+/g)).toEqual(Object.keys(input.ExpressionAttributeValues ?? {}).sort());
};

describe("dynamo store", () => {
  it("never overwrites a lead, except when the SDK repeats the same write", async () => {
    const a = setup();
    expect(await a.store.putLead(lead)).toBe(true);
    expect(a.sent[0]!.input.ConditionExpression).toBe("attribute_not_exists(pk) OR createdAt = :c");
    consistent(a.sent[0]!);
    expect(await setup(refuse).store.putLead(lead)).toBe(false);
    await expect(setup(() => { throw new Error("down"); }).store.putLead(lead)).rejects.toThrow("down");
  });
  it("does not call a repeated sign-up write a second account, and reads logins fresh", async () => {
    const a = setup();
    expect(await a.store.createUser({ email: "a@b.co", name: "A", phone: "", hash: "h", createdAt: "x" })).toBe(true);
    expect(a.sent[0]!.input.ConditionExpression).toBe("attribute_not_exists(pk) OR #h = :h");
    consistent(a.sent[0]!);
    await a.store.getUser("a@b.co"); await a.store.getSession("s");
    expect(a.sent.slice(1).map((s) => s.input.ConsistentRead)).toEqual([true, true]);
    expect(await setup(refuse).store.createUser({ email: "a@b.co", name: "A", phone: "", hash: "h2", createdAt: "x" })).toBe(false);
  });
  it("reads a counter without adding to it", async () => {
    const a = setup(() => ({ Item: { hits: 7 } }));
    expect(await a.store.rateCount("k", 900)).toBe(7);
    expect(a.sent[0]!.name).toBe("GetCommand");
    expect(await setup().store.rateCount("k", 900)).toBe(0);
  });
  it("changes a lead and sets contactedAt only when it leaves new", async () => {
    const a = setup(() => ({ Attributes: { pk: "LEAD#i", sk: "LEAD", ...lead, status: "won" } }));
    expect(await a.store.updateLead("i", { status: "won", notes: "x" }, "now")).toEqual({ ...lead, status: "won" });
    await a.store.updateLead("i", { status: "new" }, "now");
    a.sent.forEach(consistent);
    expect(a.sent[0]!.input.UpdateExpression).toContain("contactedAt = if_not_exists(contactedAt, :at)");
    expect(a.sent[1]!.input.UpdateExpression).not.toContain("contactedAt");
    expect(await setup(refuse).store.updateLead("i", { status: "won" }, "now")).toBeNull();
  });
  it("keeps the first answer to each question and checks the age", async () => {
    const a = setup();
    expect(await a.store.addLeadDetails("i", { city: "Hubli", year: "1st year" }, "since")).toBe(true);
    consistent(a.sent[0]!);
    expect(a.sent[0]!.input.UpdateExpression).toBe("SET details.#city = if_not_exists(details.#city, :city), details.#year = if_not_exists(details.#year, :year)");
    expect(await setup(refuse).store.addLeadDetails("i", { city: "Hubli" }, "since")).toBe(false);
  });
  it("counts by day and reads every page of a day", async () => {
    const c = { type: "call", page: "/", source: "direct" };
    const a = setup();
    await a.store.addCount("2026-12-22", c, true);
    await a.store.addCount("2026-12-22", c, false);
    a.sent.forEach(consistent);
    expect(a.sent.map((s) => s.input.ConditionExpression)).toEqual([undefined, "attribute_exists(pk)"]);
    const b = setup((s) => ({ Items: [{ ...c, count: 2 }], LastEvaluatedKey: s.input.ExclusiveStartKey ? undefined : { pk: "x" } }));
    expect(await b.store.listCounts(["2026-12-22"])).toEqual([{ ...c, count: 2 }, { ...c, count: 2 }]);
  });
  it("reads every page of a student's attempts, newest first", async () => {
    const row = (n: number, score: number) => ({ pk: "USER#a", sk: `ATTEMPT#${n}#m`, slug: "m", course: "c", at: String(n), score, total: 4, seconds: 1 });
    const a = setup((s) => s.input.ExpressionAttributeValues[":s"] === "PRACTICE#" ? { Items: [{ sk: "PRACTICE#c", answered: 2, correct: 1 }] }
      : s.input.ExclusiveStartKey ? { Items: [row(1, 3)] } : { Items: Array.from({ length: 20 }, (_, i) => row(30 - i, 1)), LastEvaluatedKey: { pk: "x" } });
    const p = await a.store.getProgress("a");
    a.sent.forEach(consistent);
    expect([p.attempts.length, p.taken, p.best, p.attempts[0]!.at]).toEqual([20, 21, 75, "30"]);
    expect(p.practice).toEqual({ c: { answered: 2, correct: 1 } });
    expect(a.sent.every((s) => s.input.ScanIndexForward === false)).toBe(true);
  });
  it("keeps the password time with the session", async () => {
    const a = setup(() => ({ Item: { email: "a@b.co", expiresAt: 5, pwAt: 3 } }));
    await a.store.putSession("s", "a@b.co", 5, 3);
    expect(a.sent[0]!.input.Item.pwAt).toBe(3);
    expect(await a.store.getSession("s")).toEqual({ email: "a@b.co", expiresAt: 5, pwAt: 3 });
  });
  it("uses a reset link once, even when the SDK repeats the write after a lost reply", async () => {
    // The real SDK against a small stand-in for DynamoDB that does the first write but never answers it.
    let item: Record<string, unknown> | undefined = { email: { S: "a@b.co" }, expiresAt: { N: "5" } };
    let calls = 0;
    const server = createServer(async (q, res) => {
      let body = "";
      for await (const c of q) body += c;
      const op = String(q.headers["x-amz-target"]).split(".")[1], by = JSON.parse(body).ExpressionAttributeValues?.[":u"];
      const refused = op === "UpdateItem" && (!item || (item.usedBy && JSON.stringify(item.usedBy) !== JSON.stringify(by)));
      const old = item;
      if (op === "DeleteItem") item = undefined; else if (!refused) item = { ...item, usedBy: by };
      if (++calls === 1) return;
      res.writeHead(refused ? 400 : 200, { "content-type": "application/x-amz-json-1.0" });
      res.end(JSON.stringify(refused ? { __type: "com.amazonaws.dynamodb.v20120810#ConditionalCheckFailedException", message: "no" } : { Attributes: op === "DeleteItem" ? old : item }));
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    const client = new DynamoDBClient({ endpoint: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, region: "local", credentials: { accessKeyId: "x", secretAccessKey: "x" }, maxAttempts: 2, requestHandler: { requestTimeout: 200, throwOnRequestTimeout: true } });
    try {
      const store = dynamoStore("t", DynamoDBDocumentClient.from(client));
      expect(await store.takeReset("h")).toEqual({ email: "a@b.co", expiresAt: 5 });
      expect(calls).toBe(2);
      expect(await store.takeReset("h")).toBeNull();
    } finally { client.destroy(); server.closeAllConnections(); server.close(); }
  });
  it("asks for a reset link in one consistent write, and says no to an unknown one", async () => {
    const a = setup(() => ({ Attributes: { email: "a@b.co", expiresAt: 5 } }));
    await a.store.takeReset("h");
    consistent(a.sent[0]!);
    expect(await setup(refuse).store.takeReset("h")).toBeNull();
    await expect(setup(() => { throw new Error("down"); }).store.takeReset("h")).rejects.toThrow("down");
  });
  it("ignores a made-up cursor and uses a real one", async () => {
    const a = setup();
    const enc = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
    const real = { pk: "LEAD#i", sk: "LEAD", gsi1pk: "LEADS", gsi1sk: "x" };
    for (const c of ["%%%", enc({ a: 1 }), enc([1]), enc(5), enc({ ...real, gsi1pk: "USERS" }), enc(real)]) await a.store.listLeads(10, c);
    expect(a.sent.map((s) => s.input.ExclusiveStartKey)).toEqual([undefined, undefined, undefined, undefined, undefined, real]);
  });
});
