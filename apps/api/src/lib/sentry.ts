import * as Sentry from '@sentry/nextjs';
import { resolveSentryConfig, resolveSentryDataCollection } from '@uploadkitdev/shared';

export function initSentry(env: NodeJS.ProcessEnv = process.env): boolean {
  const config = resolveSentryConfig({
    dsn: env.SENTRY_DSN ?? env.NEXT_PUBLIC_SENTRY_DSN,
    environment: env.NODE_ENV,
    tracesSampleRate: env.SENTRY_TRACES_SAMPLE_RATE,
  });

  if (!config.enabled) {
    return false;
  }

  Sentry.init({
    dsn: config.dsn,
    environment: config.environment,
    tracesSampleRate: config.tracesSampleRate,
    dataCollection: resolveSentryDataCollection(),
  });

  return true;
}
