import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Для Docker: сборка сама собирает в одну папку всё, что нужно для работы.
  output: "standalone",
  poweredByHeader: false,
};

export default nextConfig;
