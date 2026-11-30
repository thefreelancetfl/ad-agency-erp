/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: process.env.NEXT_OUTPUT_STANDALONE === 'true' ? 'standalone' : undefined,
  serverExternalPackages: ['better-sqlite3'],
  devIndicators: false,
  allowedDevOrigins: ['*.trycloudflare.com', 'localhost:7001'],
};

export default nextConfig;
