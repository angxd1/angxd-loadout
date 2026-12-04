import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `npm run qa:build-live` builds a second copy with a fake API URL into .next-live.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
