import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@sonora/blueprint", "@sonora/prompt-compiler", "@sonora/question-engine", "@sonora/reference-analysis",
    "@sonora/studio-engine", "@sonora/ui", "@sonora/verifier",
  ],
  turbopack: { root: path.join(import.meta.dirname, "../..") },
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
};

export default nextConfig;
