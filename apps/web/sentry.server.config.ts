import * as Sentry from '@sentry/nextjs';
import { resolveSentryConfig, resolveSentryDataCollection } from '@uploadkitdev/shared';

const config = resolveSentryConfig({
  dsn: process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.SENTRY_TRACES_SAMPLE_RATE,
});

if (config.enabled) {
  Sentry.init({
    dsn: config.dsn,
    environment: config.environment,
    tracesSampleRate: config.tracesSampleRate,
    dataCollection: resolveSentryDataCollection(),
  });
}
