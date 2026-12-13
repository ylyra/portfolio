import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "46g41g612x.ufs.sh",
      },
    ],
    qualities: [100, 75],
  },
};

export default nextConfig;
