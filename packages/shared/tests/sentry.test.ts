import { describe, expect, it } from 'vitest';
import { resolveSentryConfig } from '../src/sentry';

describe('resolveSentryConfig', () => {
  it('disables Sentry when no DSN is provided', () => {
    expect(resolveSentryConfig({ environment: 'production' })).toEqual({
      enabled: false,
      dsn: undefined,
      environment: 'production',
      tracesSampleRate: 0,
    });
  });

  it('treats empty or whitespace DSNs as disabled', () => {
    expect(resolveSentryConfig({ dsn: '   ', environment: 'production' }).enabled).toBe(false);
    expect(resolveSentryConfig({ dsn: '', environment: 'production' }).dsn).toBeUndefined();
  });

  it('reports the configured DSN and environment with tracing disabled by default', () => {
    const dsn = 'https://5846c957091044128f6e1745921bf77f@owlee.drumstock.dev/1';
    expect(resolveSentryConfig({ dsn, environment: 'production' })).toEqual({
      enabled: true,
      dsn,
      environment: 'production',
      tracesSampleRate: 0,
    });
  });

  it('parses an optional traces sample rate and falls back to 0 for invalid values', () => {
    const dsn = 'https://key@example.test/1';
    expect(
      resolveSentryConfig({ dsn, environment: 'production', tracesSampleRate: '0.25' }).tracesSampleRate,
    ).toBe(0.25);
    expect(
      resolveSentryConfig({ dsn, environment: 'production', tracesSampleRate: 'not-a-number' })
        .tracesSampleRate,
    ).toBe(0);
    expect(
      resolveSentryConfig({ dsn, environment: 'production', tracesSampleRate: '2' }).tracesSampleRate,
    ).toBe(0);
    expect(
      resolveSentryConfig({ dsn, environment: 'production', tracesSampleRate: '-0.1' }).tracesSampleRate,
    ).toBe(0);
  });

  it('defaults the environment to development when omitted or blank', () => {
    expect(resolveSentryConfig({}).environment).toBe('development');
    expect(resolveSentryConfig({ environment: '   ' }).environment).toBe('development');
  });
});

describe('resolveSentryDataCollection', () => {
  it('disables automatic PII and request data collection by default', async () => {
    const { resolveSentryDataCollection } = await import('../src/sentry');
    expect(resolveSentryDataCollection()).toEqual({
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
    });
  });
});
