import type { NextConfig } from "next";
import path from "node:path";

/**
 * Two builds of the same UI:
 * - default (`pnpm dev`, `pnpm build`, `pnpm start`): Node server with API routes and the JSON file store;
 * - static (`SONORA_STATIC=1`, used by `pnpm build:static` and the GitHub Pages workflow): a static export
 *   under the `/SONORA` base path whose engine runs in the browser and saves to localStorage.
 *   API route handlers (`route.ts`) are excluded by `pageExtensions`, so nothing needs a server at runtime.
 */
const isStatic = process.env.SONORA_STATIC === "1";
const basePath = isStatic ? (process.env.SONORA_BASE_PATH ?? "/SONORA") : "";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@sonora/blueprint", "@sonora/i18n", "@sonora/prompt-compiler", "@sonora/question-engine", "@sonora/reference-analysis",
    "@sonora/studio-engine", "@sonora/ui", "@sonora/verifier",
  ],
  turbopack: { root: path.join(import.meta.dirname, "../..") },
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  env: {
    NEXT_PUBLIC_SONORA_RUNTIME: isStatic ? "static" : "server",
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  ...(isStatic
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
        pageExtensions: ["tsx"],
      }
    : {}),
};

export default nextConfig;
