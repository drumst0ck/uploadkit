import type { NextConfig } from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';
import { resolveSentryBuildOptions } from '@uploadkitdev/shared';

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

export default withSentryConfig(
  nextConfig,
  resolveSentryBuildOptions({ project: 'uploadkit' }),
);
