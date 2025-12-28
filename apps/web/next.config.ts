import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["http://62.169.22.90:3000"],
};

export default nextConfig;
