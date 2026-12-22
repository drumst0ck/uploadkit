import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';
import { resolveSentryBuildOptions } from '@uploadkitdev/shared';
import { securityHeaders } from './security-headers';

const nextConfig: NextConfig = {
  output: 'standalone',
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders(process.env.NODE_ENV === 'development') }];
  },
  transpilePackages: ['@uploadkitdev/ui', '@uploadkitdev/react', '@uploadkitdev/core', '@uploadkitdev/shared'],
};

export default withSentryConfig(
  nextConfig,
  resolveSentryBuildOptions({ project: 'uploadkit' }),
);
