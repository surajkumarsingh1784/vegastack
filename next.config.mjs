/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },
  // Disable Turbopack to avoid Jest worker issues
  experimental: {
    turbo: false,
  },
};

export default nextConfig;
