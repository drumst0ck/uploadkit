export interface SentryConfigInput {
  dsn?: string | null | undefined;
  environment?: string | null | undefined;
  tracesSampleRate?: string | number | null | undefined;
}

export interface SentryRuntimeConfig {
  enabled: boolean;
  dsn: string | undefined;
  environment: string;
  tracesSampleRate: number;
}

const DEFAULT_ENVIRONMENT = 'development';

function parseTracesSampleRate(value: string | number | null | undefined): number {
  if (value === undefined || value === null || value === '') {
    return 0;
  }

  const rate = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(rate) || rate <= 0 || rate > 1) {
    return 0;
  }

  return rate;
}

/**
 * Resolves the runtime Sentry configuration shared by the UploadKit apps.
 * Errors-only by default: without a DSN Sentry stays disabled and tracing is
 * never sampled unless an explicit valid rate is provided.
 */
export function resolveSentryConfig(input: SentryConfigInput = {}): SentryRuntimeConfig {
  const dsn = typeof input.dsn === 'string' ? input.dsn.trim() : '';
  const enabled = dsn.length > 0;
  const environment =
    typeof input.environment === 'string' && input.environment.trim().length > 0
      ? input.environment.trim()
      : DEFAULT_ENVIRONMENT;

  return {
    enabled,
    dsn: enabled ? dsn : undefined,
    environment,
    tracesSampleRate: enabled ? parseTracesSampleRate(input.tracesSampleRate) : 0,
  };
}

/**
 * v11 replaced `sendDefaultPii: false` with explicit `dataCollection` flags.
 * Keep automatic PII and request data collection off while still capturing
 * errors and stack traces.
 */
export function resolveSentryDataCollection() {
  return {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [] as Array<
      'incomingRequest' | 'outgoingRequest' | 'incomingResponse' | 'outgoingResponse'
    >,
    urlQueryParams: false,
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    stackFrameVariables: false,
  };
}
