import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is static files only. This makes the build fail if a feature that
  // needs a server is added. It cannot be combined with cacheComponents.
  output: "export",
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
