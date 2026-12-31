import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

export function createDb(database: D1Database = env.DB) {
	return drizzle(database, { schema });
}

export type AppDb = ReturnType<typeof createDb>;

/** Drizzle client bound to the D1 database configured as DB in wrangler.jsonc. */
export function getDb(): AppDb {
	return createDb(env.DB);
}

export * from './schema';
