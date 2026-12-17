import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';
import { securityHeaders } from './security-headers';

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders(process.env.NODE_ENV === 'development') }];
  },
  transpilePackages: ['@uploadkitdev/ui', '@uploadkitdev/react', '@uploadkitdev/core', '@uploadkitdev/shared'],
};

export default withSentryConfig(nextConfig, {
  silent: true,
  telemetry: false,
  release: { create: false },
  sourcemaps: { disable: true },
});
