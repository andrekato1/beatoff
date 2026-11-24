import type { NextConfig } from "next";

// Cache Components is left off on purpose: Beatoff is a small community site
// whose pages read the database on every request, so the previous (fully
// dynamic) rendering model is simpler and fast enough.
const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.discordapp.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
};

export default nextConfig;
