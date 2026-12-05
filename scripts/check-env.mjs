// Fails a production build when a PUBLIC_ variable the site depends on is missing.
//
// Astro inlines PUBLIC_ variables at build time, so a missing one never throws -- the
// build succeeds and quietly ships a degraded page: the analytics snippets are omitted
// entirely. (Signup secrets are runtime secrets for functions/api/subscribe.js, not
// PUBLIC_ build variables, so they are not checked here.) Cloudflare Pages builds the site
// that visitors actually get, so this check belongs in the build itself; a CI step
// can only vouch for a build that CI deploys.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const PRODUCTION_BRANCH = "main";

// Absent -> the site silently loses functionality.
const REQUIRED = [
  ["PUBLIC_GA_MEASUREMENT_ID", "Google Analytics snippet is omitted"],
  ["PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN", "Cloudflare Web Analytics beacon is omitted"]
];

// Absent -> the code falls back, or omits something optional.
const OPTIONAL = [
  ["PUBLIC_SITE_URL", "falls back to https://prasadvaidya.com"],
  ["PUBLIC_GOOGLE_SITE_VERIFICATION", "Search Console meta tag is omitted"]
];

function parseDotEnv(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!match || line.trimStart().startsWith("#")) continue;
    out[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

const dotEnv = parseDotEnv(resolve(process.cwd(), ".env"));
const read = (name) => (process.env[name] ?? dotEnv[name] ?? "").trim();

// Cloudflare Pages sets these on every build it runs.
const onCloudflare = process.env.CF_PAGES === "1";
const branch = process.env.CF_PAGES_BRANCH ?? "";

// Only the production branch produces output that real visitors see. Preview and local
// builds warn instead, so a missing variable never blocks a PR preview.
const isProductionBuild = onCloudflare
  ? branch === PRODUCTION_BRANCH
  : process.env.CI === "true";

const missingRequired = REQUIRED.filter(([name]) => !read(name));

for (const [name, effect] of OPTIONAL.filter(([name]) => !read(name))) {
  console.warn(`env check: ${name} is not set - ${effect}`);
}

if (missingRequired.length === 0) {
  console.log("env check: all required PUBLIC_ variables are set");
  process.exit(0);
}

const detail = missingRequired.map(([name, effect]) => `  - ${name}: ${effect}`).join("\n");
const where = onCloudflare
  ? "Cloudflare Pages -> this project -> Settings -> Variables and Secrets (Production and Preview)"
  : "your .env file";

if (!isProductionBuild) {
  console.warn(`env check: ${missingRequired.length} required variable(s) missing from this non-production build:`);
  console.warn(detail);
  console.warn(`env check: set them in ${where} before this reaches production.`);
  process.exit(0);
}

console.error("");
console.error("Build stopped: required PUBLIC_ variables are missing.");
console.error("");
console.error(detail);
console.error("");
console.error(`Set them in ${where}, then rebuild.`);
console.error("");
process.exit(1);
