// AWS Lambda entry point (Function URL, payload v2). CloudFront forwards /api/* here and adds a
// secret header so the function ignores anyone who calls the Function URL directly.
import type { LambdaFunctionURLEvent, LambdaFunctionURLResult } from "aws-lambda";
import { timingSafeEqual } from "node:crypto";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { handle, errText, type Mailer } from "./app.js";
import { dynamoStore } from "./dynamo.js";

const env = (k: string, d?: string) => {
  const v = process.env[k] ?? d;
  if (v === undefined) throw new Error(`missing env ${k}`);
  return v;
};
const list = (v: string) => v.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

const store = dynamoStore(env("TABLE_NAME"));
// Short limits: a failed alert is tried twice, and both tries must fit in the Lambda's 10 seconds.
const ses = new SESv2Client({ maxAttempts: 1, requestHandler: { connectionTimeout: 1000, requestTimeout: 2000, throwOnRequestTimeout: true } });
const FROM = env("MAIL_FROM");
const mailer: Mailer = {
  async send(to, subject, text, replyTo) {
    await ses.send(new SendEmailCommand({
      FromEmailAddress: FROM, Destination: { ToAddresses: [to] }, ReplyToAddresses: replyTo ? [replyTo] : undefined,
      // Without a charset SES reads the text as plain ASCII, which breaks Indian-language names and the rupee sign.
      Content: { Simple: { Subject: { Data: subject.slice(0, 200), Charset: "UTF-8" }, Body: { Text: { Data: text, Charset: "UTF-8" } } } },
    }));
  },
};
const config = {
  allowedOrigins: list(env("ALLOWED_ORIGINS")).map((o) => o.replace(/\/$/, "")),
  adminEmails: list(env("ADMIN_EMAILS", "")),
  leadTo: list(env("LEAD_TO")),
  leadToStudents: list(env("LEAD_TO_STUDENTS", "")),
  confirmEmails: env("CONFIRM_EMAILS", "") === "1",
  forgotMs: 1500,
  contactPhone: env("CONTACT_PHONE", ""),
  contactEmail: env("CONTACT_EMAIL", ""),
  siteName: env("SITE_NAME", "Anzeyl Solutions"),
  ipSalt: env("IP_SALT"),
};
const ORIGIN_SECRET = Buffer.from(env("ORIGIN_SECRET"));
const log = (msg: string, extra: object = {}) => console.log(JSON.stringify({ msg, ...extra }));

export const handler = async (event: LambdaFunctionURLEvent): Promise<LambdaFunctionURLResult> => {
  const h = Object.fromEntries(Object.entries(event.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  // Function URLs deliver cookies in their own list, never in the headers.
  if (event.cookies?.length) h.cookie = event.cookies.join("; ");
  const given = Buffer.from(h["x-origin-verify"] ?? "");
  if (given.length !== ORIGIN_SECRET.length || !timingSafeEqual(given, ORIGIN_SECRET)) return { statusCode: 403, body: "Forbidden" };
  // CloudFront-Viewer-Address is "ip:port"; fall back to the Function URL's source IP.
  const ip = (h["cloudfront-viewer-address"] ?? "").replace(/:\d+$/, "") || event.requestContext.http.sourceIp;
  const body = event.body && event.isBase64Encoded ? Buffer.from(event.body, "base64").toString("utf8") : event.body;
  try {
    const res = await handle({ method: event.requestContext.http.method, path: event.rawPath, headers: h, body, ip, query: event.queryStringParameters ?? {} }, { store, mailer, config, log });
    return { statusCode: res.status, headers: res.headers, cookies: res.cookies, body: res.body };
  } catch (e) {
    log("error", { err: errText(e) });
    return { statusCode: 500, headers: { "content-type": "application/json", "cache-control": "no-store" }, body: JSON.stringify({ error: "Something went wrong. Please call or WhatsApp us instead." }) };
  }
};
