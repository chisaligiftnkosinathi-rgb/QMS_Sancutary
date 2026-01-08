/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // 🔥 Spirit-led activation for App Router
  experimental: {
    appDir: true, // This tells Next.js to use the App Router
  },

  // Spirit-led webpack fallback to block Node modules from polluting the client build
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        grpc: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
