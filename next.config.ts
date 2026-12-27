import type { NextConfig } from "next";

/**
 * The site is exported to plain static files (`out/`), so it can be served
 * by any static host with no server behind it.
 */
const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  images: { unoptimized: true },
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
