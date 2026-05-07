import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // dev(Turbopack): canvas는 pdfjs-dist Node.js 전용 옵셔널 의존성, 브라우저 빌드에서 불필요
  turbopack: {},
  // build(webpack): production 빌드에서 canvas 모듈 제거
  webpack: (config) => {
    config.resolve.alias["canvas"] = false;
    return config;
  },
};

export default nextConfig;
