export interface SentryBuildOptionsInput {
  project: string;
  env?: Record<string, string | undefined>;
}

export interface SentryBuildOptions {
  silent: boolean;
  telemetry: boolean;
  org?: string;
  project?: string;
  sentryUrl?: string;
  release?: {
    create?: boolean;
    finalize?: boolean;
    setCommits?: false;
  };
  sourcemaps: {
    disable?: boolean;
    delete?: boolean;
    filesToDeleteAfterUpload: string[];
  };
}

export const OWLEE_SENTRY_URL = 'https://owlee.drumstock.dev';
export const OWLEE_SENTRY_ORG = 'owlee';

/**
 * Every generated source map is removed after the build, including server maps
 * and maps copied into the standalone output, whether the upload succeeded or
 * failed.
 */
export const SOURCEMAP_DELETE_PATTERNS = ['.next/**/*.map'];

function readEnv(
  env: Record<string, string | undefined>,
  key: string,
): string | undefined {
  const value = env[key];
  return typeof value === 'string' ? value : undefined;
}

function defaultEnv(): Record<string, string | undefined> {
  const runtime = globalThis as {
    process?: { env?: Record<string, string | undefined> };
  };
  return runtime.process?.env ?? {};
}

/**
 * Resolves the build-time `withSentryConfig` options shared by the UploadKit
 * apps. Uploads are enabled only when a non-blank SENTRY_AUTH_TOKEN is present
 * at build time. Without it the build keeps source map generation disabled
 * and never makes a network request.
 */
export function resolveSentryBuildOptions(
  input: SentryBuildOptionsInput,
): SentryBuildOptions {
  const env = input.env ?? defaultEnv();
  const authToken = (readEnv(env, 'SENTRY_AUTH_TOKEN') ?? '').trim();

  if (authToken.length === 0) {
    return {
      silent: true,
      telemetry: false,
      release: { create: false },
      sourcemaps: {
        disable: true,
        filesToDeleteAfterUpload: [...SOURCEMAP_DELETE_PATTERNS],
      },
    };
  }

  const sentryUrl =
    (readEnv(env, 'SENTRY_URL') ?? '').trim() || OWLEE_SENTRY_URL;

  // Sentry v11's bundled CLI SDK may send telemetry unless this is set. Set it
  // before the build spawns the uploader; only upload-token builds are
  // affected so tokenless builds keep their previous environment.
  env.SENTRY_CLI_NO_TELEMETRY = '1';

  return {
    // Keeping `silent` off on upload builds makes build-plugin upload errors
    // visible in the build log (v11 has no errorHandler callback).
    silent: false,
    telemetry: false,
    org: OWLEE_SENTRY_ORG,
    project: input.project,
    sentryUrl,
    release: { create: false, finalize: false, setCommits: false },
    sourcemaps: {
      delete: true,
      filesToDeleteAfterUpload: [...SOURCEMAP_DELETE_PATTERNS],
    },
  };
}
