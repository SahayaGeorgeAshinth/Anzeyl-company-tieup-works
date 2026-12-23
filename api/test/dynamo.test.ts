// Checks what we ask DynamoDB to do. It does not run DynamoDB itself.
import { describe, it, expect } from "vitest";
import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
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
  it("ignores a made-up cursor and uses a real one", async () => {
    const a = setup();
    const enc = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
    const real = { pk: "LEAD#i", sk: "LEAD", gsi1pk: "LEADS", gsi1sk: "x" };
    for (const c of ["%%%", enc({ a: 1 }), enc([1]), enc(5), enc({ ...real, gsi1pk: "USERS" }), enc(real)]) await a.store.listLeads(10, c);
    expect(a.sent.map((s) => s.input.ExclusiveStartKey)).toEqual([undefined, undefined, undefined, undefined, undefined, real]);
  });
});
