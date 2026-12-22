import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveSentryBuildOptions } from '../src/sentry-build';

const DEFAULT_URL = 'https://owlee.drumstock.dev';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('resolveSentryBuildOptions', () => {
  it.each([
    ['unset', {}],
    ['empty', { SENTRY_AUTH_TOKEN: '' }],
    ['whitespace', { SENTRY_AUTH_TOKEN: '   \n\t' }],
  ])('keeps source maps disabled when the token is %s', (_label, env) => {
    const options = resolveSentryBuildOptions({ project: 'uploadkit', env }) as Record<string, unknown>;

    expect(options).toMatchObject({
      silent: true,
      telemetry: false,
      release: { create: false },
      sourcemaps: {
        disable: true,
        filesToDeleteAfterUpload: ['.next/**/*.map'],
      },
    });
    expect(options).not.toHaveProperty('org');
    expect(options).not.toHaveProperty('project');
    expect(options).not.toHaveProperty('sentryUrl');
    expect(options).not.toHaveProperty('errorHandler');
  });

  it('enables debug ID source map upload to Owlee when the token is present', () => {
    const options = resolveSentryBuildOptions({
      project: 'uploadkit',
      env: { SENTRY_AUTH_TOKEN: '  fake-token  ' },
    }) as Record<string, unknown>;

    expect(options).toMatchObject({
      silent: false,
      telemetry: false,
      org: 'owlee',
      project: 'uploadkit',
      sentryUrl: DEFAULT_URL,
      release: { create: false, finalize: false, setCommits: false },
      sourcemaps: {
        delete: true,
        filesToDeleteAfterUpload: ['.next/**/*.map'],
      },
    });
    expect(options.release).not.toHaveProperty('name');
    expect(options.sourcemaps).not.toHaveProperty('disable');
    expect(options).not.toHaveProperty('authToken');
    expect(options).not.toHaveProperty('errorHandler');
    expect(JSON.stringify(options)).not.toContain('fake-token');
  });

  it('allows overriding the Sentry URL through SENTRY_URL', () => {
    const options = resolveSentryBuildOptions({
      project: 'uploadkit',
      env: {
        SENTRY_AUTH_TOKEN: 'fake-token',
        SENTRY_URL: '  http://127.0.0.1:4123  ',
      },
    }) as Record<string, unknown>;

    expect(options.sentryUrl).toBe('http://127.0.0.1:4123');
  });

  it('falls back to the Owlee URL when SENTRY_URL is blank', () => {
    const options = resolveSentryBuildOptions({
      project: 'uploadkit',
      env: { SENTRY_AUTH_TOKEN: 'fake-token', SENTRY_URL: '   ' },
    }) as Record<string, unknown>;

    expect(options.sentryUrl).toBe(DEFAULT_URL);
  });

  it('disables sentry-cli telemetry only when an upload token is present', () => {
    const uploadEnv: Record<string, string | undefined> = {
      SENTRY_AUTH_TOKEN: 'fake-token',
    };
    resolveSentryBuildOptions({ project: 'uploadkit', env: uploadEnv });
    expect(uploadEnv.SENTRY_CLI_NO_TELEMETRY).toBe('1');

    const disabledEnv: Record<string, string | undefined> = {};
    resolveSentryBuildOptions({ project: 'uploadkit', env: disabledEnv });
    expect(disabledEnv).not.toHaveProperty('SENTRY_CLI_NO_TELEMETRY');
  });
});
