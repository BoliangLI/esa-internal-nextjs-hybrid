import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/routing/redirect", destination: "/routing?via=redirect", permanent: false }];
  },
  async rewrites() {
    return [{ source: "/routing/rewrite", destination: "/routing?via=rewrite" }];
  },
  images: {
    qualities: [5, 50, 75, 95],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "zos.alipayobjects.com",
      },
    ],
  },
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
};

export default nextConfig;
