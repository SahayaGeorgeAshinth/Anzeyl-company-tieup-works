import type { NextConfig } from "next";
import path from "node:path";

// Static export: the same files are uploaded to Hostinger (primary) and S3 (failover),
// so both origins serve identical pages. Dynamic work (leads, login, scores) lives in /api on AWS Lambda.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  turbopack: { root: path.join(__dirname, "..") },
};
export default config;
