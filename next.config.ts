import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/routing/redirect", destination: "/routing?via=redirect", permanent: false }];
  },
  async rewrites() {
    return [{ source: "/routing/rewrite", destination: "/routing?via=rewrite" }];
  },
  images: {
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
