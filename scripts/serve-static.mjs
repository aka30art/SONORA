#!/usr/bin/env node
/**
 * Serves a static export the way GitHub Pages does, for local checks:
 * files under <basePath>/, directories resolve to index.html, `/x` redirects to `/x/`
 * when x is a directory, and anything missing gets 404.html with status 404.
 * Usage: node scripts/serve-static.mjs <outDir> [port=4000] [basePath=/SONORA]
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
const port = Number(process.argv[3] ?? 4000);
const base = process.argv[4] ?? "/SONORA";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2", ".ico": "image/x-icon", ".png": "image/png" };

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://x");
  const send = (status, file) => {
    res.writeHead(status, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  };
  const notFound = () => send(404, path.join(root, "404.html"));
  if (url.pathname === "/" ) { res.writeHead(302, { location: `${base}/` }); return res.end(); }
  if (!url.pathname.startsWith(`${base}/`) && url.pathname !== base) return notFound();
  const rel = decodeURIComponent(url.pathname.slice(base.length)) || "/";
  const file = path.join(root, rel);
  if (!file.startsWith(root)) return notFound();
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!url.pathname.endsWith("/")) { res.writeHead(301, { location: `${url.pathname}/${url.search}` }); return res.end(); }
    const index = path.join(file, "index.html");
    return existsSync(index) ? send(200, index) : notFound();
  }
  if (existsSync(file)) return send(200, file);
  if (existsSync(`${file}.html`)) return send(200, `${file}.html`);
  return notFound();
}).listen(port, () => console.log(`Serving ${root} at http://localhost:${port}${base}/`));
