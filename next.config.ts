import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/scalecarb-ai",
  assetPrefix: "/scalecarb-ai/",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
