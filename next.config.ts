import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  // Cache Components isn't fully supported by the Cloudflare adapter yet
  // (https://github.com/opennextjs/opennextjs-cloudflare/pull/1318). Pages stream with Suspense instead.
  cacheComponents: false,
  poweredByHeader: false,
  // Embedded Postgres ships WASM files; load it from node_modules instead of bundling.
  // postgres ships a Cloudflare build (cloudflare:sockets); leaving it external lets
  // OpenNext's bundler pick it. Next's own bundle uses the Node build, whose TLS breaks on Workers.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  // Don't write AI-agent instruction files into the repo during `next dev`.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  async redirects() {
    return [{ source: "/notifications", destination: "/activity", permanent: true }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Only for `npm run dev:wasm` (next dev --webpack), where native SWC is blocked. Builds use Turbopack.
  webpack(config) {
    config.module.rules.push({ test: /globals\.css$/, enforce: "pre", use: ["@tailwindcss/turbopack"] });
    return config;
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

// Lets `next dev` read Cloudflare bindings when running locally.
if (process.env.NODE_ENV === "development" && process.env.CLOUDFLARE_DEV === "1") {
  import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
}
