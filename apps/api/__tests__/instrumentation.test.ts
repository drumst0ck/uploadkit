import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Next instrumentation hook', () => {
  it('places instrumentation.ts under src/ beside the src/app directory', () => {
    const appRoot = resolve(__dirname, '..');
    expect(existsSync(resolve(appRoot, 'src/app'))).toBe(true);
    const hook = resolve(appRoot, 'src/instrumentation.ts');
    expect(existsSync(hook)).toBe(true);
    const source = readFileSync(hook, 'utf8');
    expect(source).toContain('export async function register');
    expect(source).toContain('onRequestError');
  });
});
