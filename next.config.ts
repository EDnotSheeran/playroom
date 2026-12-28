import type { NextConfig } from "next";

const configuredBasePath =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" ? "/playroom" : "");

const nextConfig: NextConfig = {
  output: "export",
  basePath: configuredBasePath || undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  cacheComponents: false,
  partialPrefetching: false,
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
