// Validates all content posts (and drafts) against the content style guide and link policy.
// Usage: node scripts/validate-content.mjs [--only <slug>] [--no-drafts] [--require-covers]
import { validateContent } from './content-lib.mjs';

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const includeDrafts = !args.includes('--no-drafts');
const requireCovers = args.includes('--require-covers');

const { errors, warnings, posts } = validateContent({ includeDrafts, requireCovers, only });
for (const warning of warnings) console.warn(`WARN  ${warning}`);
for (const error of errors) console.error(`ERROR ${error}`);
console.log(
	`\nValidated ${posts.length} post(s): ${errors.length} error(s), ${warnings.length} warning(s).`
);
if (errors.length > 0) process.exit(1);
