/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // Enable server actions in app directory
      enabled: true,
    },
  },
};

export default nextConfig;
