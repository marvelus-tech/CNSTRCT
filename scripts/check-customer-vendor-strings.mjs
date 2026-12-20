#!/usr/bin/env node
/**
 * Fails CI when owner UI trees (app pages + components) include vendor product names.
 * API routes and server lib are checked via unit tests instead.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VENDOR_RE = /\b(Orgo|Composio|Treg|Stripe|Supabase)\b/;
const SCANNED_ROOTS = [
  path.join(root, "src", "components"),
  path.join(root, "src", "app"),
];
/** Customer-visible copy pulled into landing JSON-LD and meta. */
const SCANNED_LIB_FILES = [
  path.join(root, "src", "lib", "faq.ts"),
  path.join(root, "src", "lib", "seo.ts"),
];

const SKIP_DIRS = new Set(["api"]);
const ALLOWLIST = new Set([
  // Deployment operator checklist is not customer-facing white-label copy.
  path.join(root, "src", "components", "command-center", "command-center-launch-checklist.tsx"),
]);

function walk(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) && dir.endsWith(`${path.sep}app`)) continue;
      walk(full, out);
      continue;
    }
    if (!/\.(tsx|ts|jsx|js)$/.test(entry.name)) continue;
    if (ALLOWLIST.has(full)) continue;
    out.push(full);
  }
}

const files = [];
for (const scanned of SCANNED_ROOTS) walk(scanned, files);
for (const libFile of SCANNED_LIB_FILES) {
  if (fs.existsSync(libFile) && !ALLOWLIST.has(libFile)) files.push(libFile);
}

const violations = [];
for (const file of files) {
  const rel = path.relative(root, file);
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    if (line.trimStart().startsWith("//") || line.trimStart().startsWith("*")) return;
    if (VENDOR_RE.test(line)) {
      violations.push(`${rel}:${index + 1}: ${line.trim().slice(0, 120)}`);
    }
  });
}

if (violations.length > 0) {
  console.error("Owner UI vendor string check failed:\n");
  for (const row of violations) console.error(row);
  process.exit(1);
}

console.log(`check-customer-vendor-strings: ok (${files.length} files)`);