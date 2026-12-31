// Minimal Cloudflare Workers binding types (the full runtime types conflict with the DOM
// lib used by Astro client scripts, so only the shapes used by this app are declared here).
// `Env` itself is generated into src/worker-configuration.d.ts by `wrangler types`.

interface D1Result<T = unknown> {
	results: T[];
	success: boolean;
	error?: string;
	meta: Record<string, unknown>;
}

interface D1PreparedStatement {
	bind(...values: unknown[]): D1PreparedStatement;
	first<T = unknown>(colName?: string): Promise<T | null>;
	run<T = unknown>(): Promise<D1Result<T>>;
	all<T = unknown>(): Promise<D1Result<T>>;
	raw<T = unknown>(): Promise<T[]>;
}

interface D1Database {
	prepare(query: string): D1PreparedStatement;
	batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
	exec(query: string): Promise<D1Result>;
	dump(): Promise<ArrayBuffer>;
}

interface R2HTTPMetadata {
	contentType?: string;
	contentDisposition?: string;
	cacheControl?: string;
}

interface R2Object {
	key: string;
	size: number;
	etag: string;
	httpMetadata?: R2HTTPMetadata;
	customMetadata?: Record<string, string>;
	uploaded: Date;
}

interface R2ObjectBody extends R2Object {
	body: ReadableStream;
	arrayBuffer(): Promise<ArrayBuffer>;
	text(): Promise<string>;
}

interface R2Bucket {
	get(key: string): Promise<R2ObjectBody | null>;
	put(
		key: string,
		value: ArrayBuffer | ArrayBufferView | string | Blob | ReadableStream | null,
		options?: { httpMetadata?: R2HTTPMetadata; customMetadata?: Record<string, string> }
	): Promise<R2Object | null>;
	delete(keys: string | string[]): Promise<void>;
	head(key: string): Promise<R2Object | null>;
	list(options?: {
		prefix?: string;
		limit?: number;
		cursor?: string;
	}): Promise<{ objects: R2Object[]; truncated: boolean; cursor?: string }>;
}

interface Fetcher {
	fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

declare module 'cloudflare:workers' {
	export const env: Env;
}

declare namespace App {
	interface Locals {
		user: { id: string; name: string; email: string; role: 'admin' | 'editor' | 'author' } | null;
		session: { id: string; userId: string; csrfToken: string; expiresAt: number } | null;
		csrfToken: string | null;
	}
}
