// Applies exact-string patches from content/updates/*.patch.json to content/posts/<slug>.json.
// Patch file shape:
//   { "slug": "rawsto-vs-evernote", "replacements": [ { "locale": "en", "find": "...", "replace": "..." } ] }
// Each `find` must match exactly once in that locale's content (or field: "excerpt" etc.).
// Successfully applied patch files are removed.
//
// Usage: node scripts/patch-content.mjs [--dry-run]
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { root, sanitizeArticleHtml } from './content-lib.mjs';

const cliArgs = process.argv.slice(2);
const dryRun = cliArgs.includes('--dry-run');
const only = cliArgs.includes('--only') ? cliArgs[cliArgs.indexOf('--only') + 1] : '';
const updatesDir = path.join(root, 'content', 'updates');
if (!existsSync(updatesDir)) {
	console.log('No content/updates directory.');
	process.exit(0);
}
let patchFiles = readdirSync(updatesDir).filter((file) => file.endsWith('.patch.json')).sort();
if (only) patchFiles = patchFiles.filter((file) => file === `${only}.patch.json`);
if (patchFiles.length === 0) {
	console.log(only ? `No patch file for ${only}.` : 'No patch files to apply.');
	process.exit(0);
}
if (patchFiles.length === 0) {
	console.log('No patch files to apply.');
	process.exit(0);
}

const backupDir = path.join(os.tmpdir(), `rawsto-content-backup-${Date.now()}`);
mkdirSync(backupDir, { recursive: true });

let totalReplacements = 0;
let failed = 0;

for (const file of patchFiles) {
	const patch = JSON.parse(readFileSync(path.join(updatesDir, file), 'utf8'));
	const postPath = path.join(root, 'content', 'posts', `${patch.slug}.json`);
	if (!existsSync(postPath)) {
		console.error(`FAIL ${file}: post JSON not found for ${patch.slug}`);
		failed += 1;
		continue;
	}
	const originalRaw = readFileSync(postPath, 'utf8');
	const post = JSON.parse(originalRaw);
	const errors = [];
	const touchedLocales = new Set();

	for (const [index, replacement] of (patch.replacements ?? []).entries()) {
		const { locale, find, replace, field = 'content' } = replacement;
		const target = post.locales?.[locale];
		if (!target) {
			errors.push(`replacement #${index + 1}: locale "${locale}" missing`);
			continue;
		}
		if (typeof target[field] !== 'string') {
			errors.push(`replacement #${index + 1}: field "${field}" missing in ${locale}`);
			continue;
		}
		const occurrences = target[field].split(find).length - 1;
		if (occurrences !== 1) {
			errors.push(
				`replacement #${index + 1} [${locale}.${field}]: expected exactly 1 match, found ${occurrences} for: ${find.slice(0, 110).replace(/\n/g, '\\n')}`
			);
			continue;
		}
		target[field] = target[field].replace(find, replace);
		if (field === 'content') touchedLocales.add(locale);
	}

	if (errors.length > 0) {
		failed += 1;
		console.error(`\nFAIL ${file}: ${errors.length} error(s)`);
		for (const error of errors) console.error(`  - ${error}`);
		continue;
	}
	for (const locale of touchedLocales) {
		post.locales[locale].content = sanitizeArticleHtml(post.locales[locale].content);
	}

	if (!dryRun) {
		backupDir;
		copyFileSync(postPath, path.join(backupDir, `${patch.slug}.json`));
		writeFileSync(postPath, `${JSON.stringify(post, null, 2)}\n`, 'utf8');
		rmSync(path.join(updatesDir, file));
	}
	totalReplacements += patch.replacements?.length ?? 0;
	console.log(
		`${dryRun ? 'Would apply' : 'Applied'} ${file}: ${patch.replacements?.length ?? 0} replacement(s)`
	);
}

if (totalReplacements > 0 && !dryRun) console.log(`\nBackup of replaced post JSON: ${backupDir}`);
console.log(`\nPatches: ${patchFiles.length - failed} applied, ${failed} failed, ${totalReplacements} replacements.`);
if (failed > 0) process.exit(1);
