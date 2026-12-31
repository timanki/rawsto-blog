// Imports content/taxonomy.json and content/posts/*.json into Cloudflare D1 (and cover images
// into R2). Idempotent: posts, translations, taxonomy, media rows, category/tag links and the
// initial revision snapshot are upserted; repeated runs update content in place.
//
// Usage:
//   node scripts/import-content.mjs [--local|--remote] [--only <slug>] [--skip-media] [--dry-run]
//
// Remote requires a provisioned D1 + R2 binding in wrangler.jsonc, applied migrations and seed.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
	LOCALES,
	deterministicId,
	loadTaxonomy,
	root,
	sanitizeArticleHtml,
	validateContent
} from './content-lib.mjs';

const args = process.argv.slice(2);
const mode = args.includes('--remote') ? 'remote' : 'local';
const dryRun = args.includes('--dry-run');
const skipMedia = args.includes('--skip-media');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';

const { errors, warnings, posts: allPosts } = validateContent({
	includeDrafts: false,
	requireCovers: true,
	requireImages: true,
	only
});
for (const warning of warnings) console.warn(`WARN  ${warning}`);
if (errors.length > 0) {
	for (const error of errors) console.error(`ERROR ${error}`);
	console.error(`\nImport aborted: ${errors.length} validation error(s).`);
	process.exit(1);
}
const posts = only ? allPosts.filter((post) => post.slug === only) : allPosts;
if (posts.length === 0) {
	console.error('No posts matched.');
	process.exit(1);
}

const taxonomy = loadTaxonomy();
const now = Date.now();
const langId = (code) => `lang_${code}`;

function sqlString(value) {
	if (value === null || value === undefined) return 'NULL';
	return `'${String(value).replace(/\u0000/g, '').replace(/'/g, "''")}'`;
}
const statements = [];
const mediaJobs = [];

// ---------- Taxonomy (always upserted so selective --only imports satisfy foreign keys) ----------
{
	for (const category of taxonomy.categories) {
		statements.push(
			`INSERT INTO categories (id, parent_id, created_at, updated_at) VALUES (${sqlString(category.id)}, NULL, ${now}, ${now}) ON CONFLICT(id) DO UPDATE SET updated_at = excluded.updated_at;`
		);
		for (const code of LOCALES) {
			const tr = category.translations[code];
			if (!tr) continue;
			const trId = deterministicId(`cat:${category.key}:${code}`);
			statements.push(
				`INSERT INTO category_translations (id, category_id, language_id, name, slug) VALUES (${sqlString(trId)}, ${sqlString(category.id)}, ${sqlString(langId(code))}, ${sqlString(tr.name)}, ${sqlString(tr.slug)}) ON CONFLICT(category_id, language_id) DO UPDATE SET name = excluded.name, slug = excluded.slug;`
			);
		}
	}
	for (const tag of taxonomy.tags) {
		statements.push(
			`INSERT INTO tags (id, created_at, updated_at) VALUES (${sqlString(tag.id)}, ${now}, ${now}) ON CONFLICT(id) DO UPDATE SET updated_at = excluded.updated_at;`
		);
		for (const code of LOCALES) {
			const tr = tag.translations[code];
			if (!tr) continue;
			const trId = deterministicId(`tag:${tag.key}:${code}`);
			statements.push(
				`INSERT INTO tag_translations (id, tag_id, language_id, name, slug) VALUES (${sqlString(trId)}, ${sqlString(tag.id)}, ${sqlString(langId(code))}, ${sqlString(tr.name)}, ${sqlString(tr.slug)}) ON CONFLICT(tag_id, language_id) DO UPDATE SET name = excluded.name, slug = excluded.slug;`
			);
		}
	}
}

const categoryIdByKey = new Map(taxonomy.categories.map((entry) => [entry.key, entry.id]));
const tagIdByKey = new Map(taxonomy.tags.map((entry) => [entry.key, entry.id]));

// ---------- Posts ----------
for (const post of posts) {
	const postId = post.postId || deterministicId(`post:${post.relationKey}`);
	const publishedFallback = Date.parse(post.publishedAt);

	const coverFile = post.media?.file || `public/covers/${post.slug}.png`;
	const coverAbs = path.join(root, coverFile);
	const mediaId = post.media?.id || deterministicId(`cover:${post.slug}`);
	const objectKey = post.media?.objectKey || `${mediaId}.png`;
	const fileSize = statSync(coverAbs).size;

	const enAlt = post.locales.en.featuredAlt || post.media?.alt || `${post.slug} cover`;
	statements.push(
		`INSERT INTO media (id, object_key, original_filename, mime_type, file_size, width, height, alt_text, uploaded_by, created_at) VALUES (${sqlString(mediaId)}, ${sqlString(objectKey)}, ${sqlString(path.basename(coverFile))}, 'image/png', ${fileSize}, ${post.media?.width || 1280}, ${post.media?.height || 800}, ${sqlString(enAlt)}, NULL, ${now}) ON CONFLICT(id) DO UPDATE SET object_key = excluded.object_key, original_filename = excluded.original_filename, file_size = excluded.file_size, width = excluded.width, height = excluded.height, alt_text = excluded.alt_text;`
	);
	mediaJobs.push({ slug: post.slug, objectKey, file: coverAbs });

	const createdAt = post.createdAt ? Date.parse(post.createdAt) : publishedFallback;
	statements.push(
		`INSERT INTO posts (id, author_id, relation_key, created_at, updated_at) VALUES (${sqlString(postId)}, NULL, ${sqlString(post.relationKey)}, ${createdAt}, ${now}) ON CONFLICT(id) DO UPDATE SET relation_key = excluded.relation_key, author_id = NULL, updated_at = excluded.updated_at;`
	);

	for (const code of LOCALES) {
		const locale = post.locales[code];
		const translationId = locale.id || deterministicId(`translation:${post.relationKey}:${code}`);
		const content = sanitizeArticleHtml(locale.content);
		const publishedAt = Date.parse(locale.publishedAt || post.publishedAt);
		statements.push(
			`INSERT INTO post_translations (id, post_id, language_id, title, slug, excerpt, content, status, featured_media_id, featured_alt, meta_title, meta_description, canonical_url, published_at, created_at, updated_at) VALUES (${sqlString(translationId)}, ${sqlString(postId)}, ${sqlString(langId(code))}, ${sqlString(locale.title)}, ${sqlString(post.slug)}, ${sqlString(locale.excerpt)}, ${sqlString(content)}, 'published', ${sqlString(mediaId)}, ${sqlString(locale.featuredAlt)}, ${sqlString(locale.metaTitle)}, ${sqlString(locale.metaDescription)}, NULL, ${publishedAt}, ${publishedAt}, ${now}) ON CONFLICT(post_id, language_id) DO UPDATE SET title = excluded.title, slug = excluded.slug, excerpt = excluded.excerpt, content = excluded.content, status = 'published', featured_media_id = excluded.featured_media_id, featured_alt = excluded.featured_alt, meta_title = excluded.meta_title, meta_description = excluded.meta_description, canonical_url = NULL, published_at = excluded.published_at, updated_at = excluded.updated_at;`
		);
		const hash = createHash('sha1').update(content).digest('hex').slice(0, 16);
		const revisionId = deterministicId(`revision:${translationId}:${hash}`);
		statements.push(
			`INSERT OR IGNORE INTO post_revisions (id, post_translation_id, title, content, created_by, created_at) VALUES (${sqlString(revisionId)}, ${sqlString(translationId)}, ${sqlString(locale.title)}, ${sqlString(content)}, NULL, ${now});`
		);
	}

	statements.push(`DELETE FROM post_categories WHERE post_id = ${sqlString(postId)};`);
	for (const key of post.categories) {
		const categoryId = categoryIdByKey.get(key);
		if (!categoryId) throw new Error(`Unknown category key ${key}`);
		statements.push(
			`INSERT OR IGNORE INTO post_categories (post_id, category_id) VALUES (${sqlString(postId)}, ${sqlString(categoryId)});`
		);
	}
	statements.push(`DELETE FROM post_tags WHERE post_id = ${sqlString(postId)};`);
	for (const key of post.tags ?? []) {
		const tagId = tagIdByKey.get(key);
		if (!tagId) throw new Error(`Unknown tag key ${key}`);
		statements.push(
			`INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (${sqlString(postId)}, ${sqlString(tagId)});`
		);
	}
}

const sql = `-- Rawsto Blog content import (${posts.length} posts, ${mode})\n${statements.join('\n')}\n`;
const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'rawsto-content-'));
const sqlFile = path.join(tmpDir, 'import.sql');
writeFileSync(sqlFile, sql, 'utf8');
console.log(
	`Prepared ${statements.length} SQL statement(s) for ${posts.length} post(s) (${(sql.length / 1024).toFixed(0)} KB).`
);

if (dryRun) {
	console.log(`Dry run: SQL written to ${sqlFile}`);
	process.exit(0);
}

const wranglerBin = path.join(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const env = { ...process.env, WRANGLER_HIDE_BANNER: 'true', NO_COLOR: '1' };

try {
	// 1. Upload cover images to R2 first so /media/<key> works as soon as rows appear.
	if (!skipMedia) {
		for (const job of mediaJobs) {
			const uploadArgs = [
				wranglerBin,
				'r2',
				'object',
				'put',
				`rawsto-blog-media/${job.objectKey}`,
				`--file=${job.file}`,
				'--content-type=image/png',
				'--cache-control=public, max-age=31536000, immutable',
				`--${mode}`,
				'-y'
			];
			try {
				execFileSync(process.execPath, uploadArgs, { cwd: root, stdio: 'pipe', env });
				console.log(`r2: ${job.slug} -> ${job.objectKey}`);
			} catch (error) {
				const detail = error.stderr?.toString() || error.stdout?.toString() || error.message;
				throw new Error(
					`R2 upload failed for ${job.slug}: ${detail}\nargs: ${uploadArgs.map((a) => JSON.stringify(a)).join(' ')}`
				);
			}
		}
	}

	// 2. Apply the SQL file to D1.
	execFileSync(
		process.execPath,
		[wranglerBin, 'd1', 'execute', 'rawsto-blog-db', `--${mode}`, `--file=${sqlFile}`, '-y'],
		{ cwd: root, stdio: 'inherit', env }
	);
	console.log(`\nImport complete (${mode}): ${posts.length} post(s), ${posts.length * LOCALES.length} translation(s).`);
} finally {
	rmSync(tmpDir, { recursive: true, force: true });
}
