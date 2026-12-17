import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@uploadkitdev/ui', '@uploadkitdev/db', '@uploadkitdev/shared'],
  images: {
    remotePatterns: [
      // Production CDN for file thumbnails (Pitfall 1 from research)
      { protocol: 'https', hostname: 'cdn.uploadkit.dev' },
      // Dev/staging: direct R2 access
      { protocol: 'https', hostname: '*.r2.cloudflarestorage.com' },
    ],
  },
};

export default withSentryConfig(nextConfig, {
  silent: true,
  telemetry: false,
  release: { create: false },
  sourcemaps: { disable: true },
});
