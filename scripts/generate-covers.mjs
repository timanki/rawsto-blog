// Regenerates editorial covers for every non-comparison post from its content JSON `cover`
// block. Comparison covers are generated separately with scripts/generate-comparison-cover.mjs
// (their existing 1280x800 PNGs are reused as-is).
//
// Usage: node scripts/generate-covers.mjs [--only <slug>]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { root } from './content-lib.mjs';
import { generateEditorialCover } from './generate-editorial-cover.mjs';

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';

const postsDir = path.join(root, 'content', 'posts');
const files = readdirSync(postsDir).filter((file) => file.endsWith('.json')).sort();
let generated = 0;
let skipped = 0;

for (const file of files) {
	const post = JSON.parse(readFileSync(path.join(postsDir, file), 'utf8'));
	if (only && post.slug !== only) continue;
	if (post.cover?.style !== 'editorial') {
		skipped += 1;
		continue;
	}
	const outPath = path.join(root, 'public', 'covers', `${post.slug}.png`);
	if (!existsSync(outPath) || post.cover.regenerate === true) {
		// Always regenerate: the JSON is the source of truth for titles/subtitles/motifs.
	}
	await generateEditorialCover(
		{
			category: post.cover.category,
			kicker: post.cover.kicker,
			title: post.cover.title,
			subtitle: post.cover.subtitle,
			motif: post.cover.motif
		},
		outPath
	);
	generated += 1;
	console.log(`cover: public/covers/${post.slug}.png`);
}

console.log(`\nGenerated ${generated} editorial cover(s), skipped ${skipped} comparison/other post(s).`);
