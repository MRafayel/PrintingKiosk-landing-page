import type { NextConfig } from "next";

/**
 * The site is exported to plain static files (`out/`), so it can be served
 * by any static host with no server behind it. Each language is a folder
 * with its own `index.html` ("/", "/en/"), which every host serves as is.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  // The page for addresses that match nothing is `app/global-not-found.tsx`: the root layout sits
  // in a dynamic segment, so an ordinary `not-found.tsx` has no layout to render in.
  experimental: { globalNotFound: true },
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
