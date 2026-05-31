import type { NextConfig } from "next";

function trimTrailingSlash(value: string) {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

const apiOrigin = trimTrailingSlash(
  process.env.HONO_API_ORIGIN ?? "http://localhost:3800"
);

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
