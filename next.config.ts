import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    // Temporary (307) until M2 replaces `/` with boot → title → menu.
    return [{ source: "/", destination: "/recruiter", permanent: false }];
  },
};

export default nextConfig;
