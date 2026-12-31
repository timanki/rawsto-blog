// Assembles content/drafts/<slug>/ (meta.json + <locale>.html) into content/posts/<slug>.json,
// sanitizes article HTML with the same allowlist as the CMS, validates the result and removes
// the draft folder after a successful write.
//
// Usage: node scripts/build-content.mjs [--keep] [--slug <slug>]
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
	LOCALES,
	PLANNED_NEW_SLUGS,
	COMPARISON_SLUGS,
	loadPosts,
	loadTaxonomy,
	root,
	sanitizeArticleHtml,
	validatePost
} from './content-lib.mjs';

const args = process.argv.slice(2);
const keep = args.includes('--keep');
const slugFilter = args.includes('--slug') ? args[args.indexOf('--slug') + 1] : '';

const draftsDir = path.join(root, 'content', 'drafts');
if (!existsSync(draftsDir)) {
	console.log('No content/drafts directory; nothing to assemble.');
	process.exit(0);
}

const taxonomy = loadTaxonomy();
const categoryKeys = new Set(taxonomy.categories.map((entry) => entry.key));
const tagKeys = new Set(taxonomy.tags.map((entry) => entry.key));
const existingPosts = loadPosts();
const existingBySlug = new Map(existingPosts.map((post) => [post.slug, post]));
const draftFolders = readdirSync(draftsDir).filter((name) => existsSync(path.join(draftsDir, name, 'meta.json')));

let assembled = 0;
let failed = 0;

for (const folder of draftFolders) {
	const folderPath = path.join(draftsDir, folder);
	let meta;
	try {
		meta = JSON.parse(readFileSync(path.join(folderPath, 'meta.json'), 'utf8'));
	} catch (error) {
		console.warn(`Skipping draft ${folder}: meta.json is incomplete or invalid (${error.message}).`);
		continue;
	}
	const slug = meta.slug || folder;
	if (slugFilter && slug !== slugFilter) continue;
	if (!meta.locales || typeof meta.locales !== 'object') {
		console.warn(`Skipping draft ${folder}: meta.json has no locales yet.`);
		continue;
	}
	const missingLocaleFiles = LOCALES.filter((code) => !existsSync(path.join(folderPath, `${code}.html`)));
	if (missingLocaleFiles.length > 0) {
		console.warn(`Skipping draft ${folder}: missing ${missingLocaleFiles.join(', ')} HTML file(s).`);
		continue;
	}

	const doc = { ...meta, slug, relationKey: meta.relationKey || slug };
	// Preserve stable ids/media from an existing JSON if re-assembling an existing post.
	const existing = existingBySlug.get(slug);
	if (existing) {
		if (!doc.postId && existing.postId) doc.postId = existing.postId;
		if (!doc.media && existing.media) doc.media = existing.media;
		if (!doc.cover && existing.cover) doc.cover = existing.cover;
	}
	const metaLocales = meta.locales ?? {};
	doc.locales = {};
	for (const code of [...LOCALES, ...Object.keys(metaLocales)]) {
		if (doc.locales[code]) continue;
		const htmlPath = path.join(folderPath, `${code}.html`);
		const metaLocale = metaLocales[code] ?? {};
		if (!LOCALES.includes(code)) {
			doc.locales[code] = { ...metaLocale, content: '' };
			continue;
		}
		const rawHtml = existsSync(htmlPath) ? readFileSync(htmlPath, 'utf8') : '';
		doc.locales[code] = {
			...(existing?.locales?.[code]?.id ? { id: existing.locales[code].id } : {}),
			...metaLocale,
			content: rawHtml.trim() ? sanitizeArticleHtml(rawHtml) : ''
		};
	}

	// Validate against all known slugs (existing + drafts + planned batch).
	const draftSlugs = new Set([
		...existingPosts.map((post) => post.slug),
		...draftFolders.map((name) => {
			try {
				return JSON.parse(readFileSync(path.join(draftsDir, name, 'meta.json'), 'utf8')).slug || name;
			} catch {
				return name;
			}
		}),
		...PLANNED_NEW_SLUGS,
		...COMPARISON_SLUGS
	]);
	const validation = validatePost(doc, {
		categories: categoryKeys,
		tags: tagKeys,
		slugs: draftSlugs,
		requireCovers: false,
		requireImages: true
	});

	if (validation.errors.length > 0) {
		failed += 1;
		console.error(`\nFAIL ${slug}: ${validation.errors.length} error(s)`);
		for (const error of validation.errors) console.error(`  - ${error}`);
		for (const warning of validation.warnings) console.warn(`  ! ${warning}`);
		continue;
	}

	const ordered = {
		slug: doc.slug,
		relationKey: doc.relationKey,
		...(doc.postId ? { postId: doc.postId } : {}),
		categories: doc.categories,
		tags: doc.tags,
		publishedAt: doc.publishedAt,
		...(doc.media ? { media: doc.media } : {}),
		cover: doc.cover,
		locales: {}
	};
	for (const code of LOCALES) ordered.locales[code] = doc.locales[code];

	const outPath = path.join(root, 'content', 'posts', `${slug}.json`);
	mkdirSync(path.dirname(outPath), { recursive: true });
	writeFileSync(outPath, `${JSON.stringify(ordered, null, 2)}\n`, 'utf8');
	if (!keep) rmSync(folderPath, { recursive: true, force: true });
	assembled += 1;
	for (const warning of validation.warnings) console.warn(`  ! [${slug}] ${warning}`);
	console.log(`Assembled ${slug} -> content/posts/${slug}.json (${validation.warnings.length} warning(s))`);
}

console.log(`\nAssembled ${assembled} draft(s), ${failed} failed.`);
if (failed > 0) process.exit(1);
