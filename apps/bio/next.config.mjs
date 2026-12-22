import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.join(import.meta.dirname, '../..'),
  eslint: { ignoreDuringBuilds: true },
  // libSQL 은 네이티브 바인딩을 쓰므로 번들에 넣지 않는다
  serverExternalPackages: ['@libsql/client', 'libsql'],
};

export default nextConfig;
