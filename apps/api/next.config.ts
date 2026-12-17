import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: [
    '@uploadkitdev/ui',
    '@uploadkitdev/db',
    '@uploadkitdev/shared',
    '@uploadkitdev/mcp-core',
  ],
  serverExternalPackages: ['mongoose'],
};

export default withSentryConfig(nextConfig, {
  silent: true,
  telemetry: false,
  release: { create: false },
  sourcemaps: { disable: true },
});
