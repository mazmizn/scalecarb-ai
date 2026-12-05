import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/sisiq",
  assetPrefix: "/sisiq/",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
