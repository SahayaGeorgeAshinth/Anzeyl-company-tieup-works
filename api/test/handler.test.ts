import { describe, it, expect, vi, beforeAll } from "vitest";
import type { LambdaFunctionURLEvent } from "aws-lambda";
import { memoryStore, type Store } from "../src/store.js";
import { sha256, SESSION_COOKIE } from "../src/auth.js";

const box = vi.hoisted(() => ({ store: null as unknown, mails: [] as { Destination: { ToAddresses: string[] }; Content: { Simple: { Subject: { Data: string; Charset?: string }; Body: { Text: { Data: string; Charset?: string } } } } }[] }));
vi.mock("../src/dynamo.js", () => ({ dynamoStore: () => box.store }));
vi.mock("@aws-sdk/client-sesv2", () => ({
  SESv2Client: class { async send(c: { input: (typeof box.mails)[number] }) { box.mails.push(c.input); } },
  SendEmailCommand: class { constructor(public input: unknown) {} },
}));

const store: Store = memoryStore();
let handler: (e: LambdaFunctionURLEvent) => Promise<{ statusCode: number; body: string; cookies?: string[] }>;
beforeAll(async () => {
  box.store = store;
  Object.assign(process.env, { TABLE_NAME: "t", MAIL_FROM: "site@example.test", LEAD_TO: "a@example.test, b@example.test", ADMIN_EMAILS: "Owner@example.test", ALLOWED_ORIGINS: "https://example.test/", ORIGIN_SECRET: "s3cret", IP_SALT: "x" });
  handler = (await import("../src/handler.js")).handler as unknown as typeof handler;
  await store.createUser({ email: "owner@example.test", name: "Owner", phone: "", hash: "", createdAt: "", pwAt: 1 });
  await store.putSession(sha256("tok"), "owner@example.test", Date.now() + 7 * 864e5, 1);
});

// The shape AWS documents for function URLs (payload 2.0): cookies come in their own list, not in the headers.
const event = (method: string, path: string, o: { cookies?: string[]; body?: string; b64?: boolean; headers?: Record<string, string>; query?: string } = {}): LambdaFunctionURLEvent => ({
  version: "2.0", routeKey: "$default", rawPath: path, rawQueryString: o.query ?? "", cookies: o.cookies,
  headers: { "x-origin-verify": "s3cret", "cloudfront-viewer-address": "2001:db8:1:2::1:46532", "content-type": "application/json", origin: "https://example.test", "x-forwarded-proto": "https", ...o.headers },
  queryStringParameters: o.query ? Object.fromEntries(new URLSearchParams(o.query)) : undefined,
  requestContext: {
    accountId: "anonymous", apiId: "id", domainName: "id.lambda-url.ap-south-1.on.aws", domainPrefix: "id", requestId: "r", routeKey: "$default", stage: "$default", time: "22/Dec/2026:05:00:00 +0000", timeEpoch: 1,
    http: { method, path, protocol: "HTTP/1.1", sourceIp: "198.51.100.1", userAgent: "agent" },
  },
  body: o.body, isBase64Encoded: !!o.b64,
} as LambdaFunctionURLEvent);

describe("lambda handler", () => {
  it("reads the session from event.cookies", async () => {
    const r = await handler(event("GET", "/api/me", { cookies: ["other=1", `${SESSION_COOKIE}=tok`] }));
    expect(r.statusCode).toBe(200);
    expect(JSON.parse(r.body)).toEqual({ name: "Owner", email: "owner@example.test", admin: true });
    expect((await handler(event("GET", "/api/me"))).statusCode).toBe(401);
    expect((await handler(event("GET", "/api/admin/stats", { cookies: [`${SESSION_COOKIE}=tok`], query: "days=30" }))).statusCode).toBe(200);
  });
  it("refuses callers that did not come through CloudFront", async () => {
    expect((await handler(event("GET", "/api/health", { headers: { "x-origin-verify": "guess" } }))).statusCode).toBe(403);
  });
  it("saves a base64 enquiry and alerts every LEAD_TO address", async () => {
    const body = Buffer.from(JSON.stringify({ name: "பிரியா", phone: "9876543210", area: "A course" })).toString("base64");
    const r = await handler(event("POST", "/api/leads", { body, b64: true }));
    expect(r.statusCode).toBe(201);
    expect(box.mails.map((m) => m.Destination.ToAddresses[0])).toEqual(["a@example.test", "b@example.test"]);
    expect((await store.listLeads(1)).items[0]!.name).toBe("பிரியா");
    // Without a charset SES treats the text as ASCII and the name is lost.
    const { Subject, Body } = box.mails[0]!.Content.Simple;
    expect([Subject.Charset, Body.Text.Charset]).toEqual(["UTF-8", "UTF-8"]);
    expect(Subject.Data).toContain("பிரியா");
  });
  it("answers 500 as JSON when the store breaks", async () => {
    const get = store.getSession; store.getSession = async () => { throw new Error("db"); };
    const r = await handler(event("GET", "/api/me", { cookies: [`${SESSION_COOKIE}=tok`] }));
    store.getSession = get;
    expect([r.statusCode, JSON.parse(r.body).error]).toEqual([500, expect.stringContaining("WhatsApp")]);
  });
});
