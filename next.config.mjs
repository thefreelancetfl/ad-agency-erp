import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['better-sqlite3'],
  devIndicators: false,
  allowedDevOrigins: ['*.trycloudflare.com', '*.pages.dev', 'localhost:7001'],
  webpack: (config, { nextRuntime }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(process.cwd(), 'src'),
    };
    if (nextRuntime === 'edge') {
      config.resolve.alias = {
        ...config.resolve.alias,
        'better-sqlite3': false,
        './node-sqlite': false,
      };
    }
    return config;
  },
};

export default nextConfig;
