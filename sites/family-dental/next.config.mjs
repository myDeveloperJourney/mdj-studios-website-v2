import path from "node:path";
import { fileURLToPath } from "node:url";

const appDir = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The parent repo has its own lockfile. Trace this app from its own root
  // so the Vercel project does not follow the main site.
  outputFileTracingRoot: appDir,
  // Content files are read from disk at request time. Keep them in the
  // serverless trace even though the path is chosen at runtime.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
  },
};

export default nextConfig;
