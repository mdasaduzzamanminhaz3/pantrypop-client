import type { NextConfig } from "next";

// The backend lives on a different site (pantrypop-server.vercel.app).
// Proxying /api/* through this Next.js app makes auth cookies first-party
// on the frontend domain. Without this, the browser drops/blocks the
// cross-site OAuth state cookie and Google login fails with
// "state_mismatch" after choosing an account.
const backendOrigin =
  process.env.BACKEND_ORIGIN ||
  (process.env.NODE_ENV === "production"
    ? "https://pantrypop-server.vercel.app"
    : "http://localhost:8000");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
  /* config options here */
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
