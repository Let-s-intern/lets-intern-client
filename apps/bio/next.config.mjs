import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.join(import.meta.dirname, '../..'),
  // 렛츠커리어 블럭의 썸네일을 줄여서 내보낸다
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'letsintern-bucket.s3.ap-northeast-2.amazonaws.com',
      },
    ],
  },
  eslint: { ignoreDuringBuilds: true },
  // libSQL 은 네이티브 바인딩을 쓰므로 번들에 넣지 않는다
  serverExternalPackages: ['@libsql/client', 'libsql'],
};

export default nextConfig;
