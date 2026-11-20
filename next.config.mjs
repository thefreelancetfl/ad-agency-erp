/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: process.env.NEXT_OUTPUT_STANDALONE === 'true' ? 'standalone' : undefined,
  serverExternalPackages: ['better-sqlite3'],
  devIndicators: false, // Disables the bottom left floating next.js button
};

export default nextConfig;
