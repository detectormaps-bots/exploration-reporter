import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let _sql: NeonQueryFunction<false, false> | null = null;

// Lazy initialisation — safe at build time, throws at request time if not set.
export function getDb(): NeonQueryFunction<false, false> {
  if (!_sql) {
    if (!process.env.POSTGRES_URL) {
      throw new Error("POSTGRES_URL environment variable is not set");
    }
    _sql = neon(process.env.POSTGRES_URL);
  }
  return _sql;
}

export const sql: NeonQueryFunction<false, false> = new Proxy(
  function () {} as unknown as NeonQueryFunction<false, false>,
  {
    apply(_target, _thisArg, args) {
      return (getDb() as unknown as (...a: unknown[]) => unknown)(...args);
    },
    get(_target, prop) {
      const db = getDb();
      const val = (db as unknown as Record<string, unknown>)[prop as string];
      return typeof val === "function" ? (val as Function).bind(db) : val;
    },
  }
);
