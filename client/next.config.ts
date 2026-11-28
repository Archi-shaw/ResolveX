import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (see client/Dockerfile).
  output: "standalone",
  poweredByHeader: false,
};

export default nextConfig;
