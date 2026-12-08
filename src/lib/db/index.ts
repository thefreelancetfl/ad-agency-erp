import { drizzle as drizzleD1 } from 'drizzle-orm/d1';
import * as schema from './schema';

export type AppDb = ReturnType<typeof drizzleD1<typeof schema>>;
type D1DatabaseBinding = Parameters<typeof drizzleD1>[0];

function getCloudflareD1(): D1DatabaseBinding | undefined {
  const ctxSymbol = Symbol.for('__cloudflare-request-context__');
  const ctx = (globalThis as Record<symbol, { env?: { DB?: D1DatabaseBinding } } | undefined>)[ctxSymbol];
  return ctx?.env?.DB;
}

function getDbInstance(): AppDb {
  // 1. Cloudflare Pages / Workers Edge Runtime (D1 binding)
  const d1 = getCloudflareD1();
  if (d1) {
    return drizzleD1(d1, { schema });
  }

  // 2. Fallback to local SQLite for Node.js VPS deployments
  if (typeof process !== 'undefined' && process.env.NEXT_RUNTIME !== 'edge') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { nodeDb } = require('./node-sqlite');
      return nodeDb as unknown as AppDb;
    } catch (e) {
      console.error('SQLite fallback unavailable:', e);
    }
  }

  throw new Error('Database binding "DB" is not configured.');
}

export const db: AppDb = new Proxy({} as AppDb, {
  get(_target, prop) {
    const instance = getDbInstance();
    const value = (instance as unknown as Record<string | symbol, unknown>)[prop];
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    return value;
  },
});
