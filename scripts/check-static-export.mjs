#!/usr/bin/env node
/**
 * Sanity checks on the static export before it is deployed to GitHub Pages.
 * Usage: node scripts/check-static-export.mjs <outDir> [basePath=/SONORA]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "out");
const base = process.argv[3] ?? process.env.SONORA_BASE_PATH ?? "/SONORA";
const problems = [];
for (const f of ["index.html", "404.html", "studio/index.html", "project/index.html", "projects/index.html"]) {
  if (!existsSync(path.join(out, f))) problems.push(`missing ${f}`);
}
if (existsSync(path.join(out, "admin"))) problems.push("an admin/ page was exported; the app has no accounts or admin console");
if (existsSync(path.join(out, "api"))) problems.push("an api/ folder was exported; the static build must not depend on API routes");
const index = existsSync(path.join(out, "index.html")) ? readFileSync(path.join(out, "index.html"), "utf8") : "";
if (!index.includes(`${base}/_next/`)) problems.push(`index.html does not load assets from ${base}/_next/`);
const notFound = existsSync(path.join(out, "404.html")) ? readFileSync(path.join(out, "404.html"), "utf8") : "";
if (!notFound.includes("location.replace")) problems.push("404.html lacks the legacy-link redirect");
if (problems.length) {
  console.error(`Static export check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
writeFileSync(path.join(out, ".nojekyll"), "");
console.log(`Static export OK (${out}, base path ${base}).`);
