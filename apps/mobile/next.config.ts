// Next.js 16+ config with TypeScript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  distDir: 'dist',
  images: {
    unoptimized: true,
  },
  // Enable for Capacitor/Cordova mobile app builds
  trailingSlash: true,
}

export default nextConfig
