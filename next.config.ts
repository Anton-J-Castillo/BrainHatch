import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: 'brain-hatch.fly.storage.tigris.dev',
        port: '',
        protocol: 'https',
      }
    ]
  }
};

export default nextConfig;
