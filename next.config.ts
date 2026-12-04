import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ik.imagekit.io',
      },
      // Product photos kept in public/ (TEC-HRO range). Stored as full URLs
      // so the order email can show them too.
      {
        protocol: 'https',
        hostname: 'www.chauhansports.com',
        pathname: '/tec-hro/**',
      },
    ],
  }
};

export default nextConfig;
