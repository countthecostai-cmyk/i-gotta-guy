import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // I Gotta Guy is customer-only for now (Dec 2026): the Guy application
  // pages were removed, so send any old links to the customer side.
  async redirects() {
    return [
      { source: "/become-a-guy", destination: "/", permanent: false },
      { source: "/signup/guy", destination: "/signup", permanent: false },
      { source: "/guy/apply", destination: "/app", permanent: false },
    ];
  },
};

export default nextConfig;
