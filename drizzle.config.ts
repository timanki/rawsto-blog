import { defineConfig } from 'drizzle-kit';

// SQL migrations are generated into ./migrations and applied with Wrangler D1 migrations
// (`wrangler d1 migrations apply rawsto-blog-db --local|--remote`).
export default defineConfig({
	dialect: 'sqlite',
	schema: './src/db/schema.ts',
	out: './migrations'
});
