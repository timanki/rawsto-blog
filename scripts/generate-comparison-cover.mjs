// Generates a vector-style "Rawsto vs {Competitor}" cover (1280x800 PNG) for the Comparisons
// category, using the Rawsto blog color system. See .agents/skills/rawsto-vs-competitor.
//
// Usage:
//   node scripts/generate-comparison-cover.mjs --slug rawsto-vs-evernote \
//     --competitor "Evernote" --initials "EV" \
//     --subtitle "Two notepads, two very different ideas about notes."
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const root = process.cwd();

function parseArgs(argv) {
	const args = {};
	for (let i = 0; i < argv.length; i += 1) {
		const key = argv[i];
		if (!key.startsWith('--')) continue;
		const name = key.slice(2);
		const value = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
		args[name] = value;
	}
	return args;
}

const args = parseArgs(process.argv.slice(2));
const slug = args.slug;
const competitor = args.competitor;
if (!slug || !competitor) {
	console.error('Usage: node scripts/generate-comparison-cover.mjs --slug rawsto-vs-<name> --competitor "<Name>" [--initials EV] [--subtitle "..."] [--out path]');
	process.exit(1);
}
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
	console.error('--slug must be lowercase letters, numbers and single hyphens.');
	process.exit(1);
}

function defaultInitials(name) {
	const words = name.replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
	if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
	const word = words[0] || 'X';
	return (word[0] + (word[1] || word[0])).toUpperCase();
}

const initials = (args.initials || defaultInitials(competitor)).toUpperCase().slice(0, 3);
const subtitle = args.subtitle || 'Two notepads, two very different ideas about notes.';
const outPath = path.resolve(root, args.out || `public/covers/${slug}.png`);

function esc(value) {
	return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const W = 1280;
const H = 800;
const title = `Rawsto vs ${competitor}`;
const titleSize = Math.max(40, Math.min(68, Math.floor(760 / (title.length * 0.56))));
const subtitleSize = Math.max(16, Math.min(24, Math.floor(760 / (subtitle.length * 0.5))));
const competitorSize = competitor.length > 11 ? 25 : 30;

function sparkle(x, y, scale, color, opacity) {
	return `<path d="M 0 -12 L 2.8 -2.8 L 12 0 L 2.8 2.8 L 0 12 L -2.8 2.8 L -12 0 L -2.8 -2.8 Z" fill="${color}" opacity="${opacity}" transform="translate(${x} ${y}) scale(${scale})"/>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<linearGradient id="bar1" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#8b5cf6"/>
			<stop offset="1" stop-color="#ec4899"/>
		</linearGradient>
		<linearGradient id="bar2" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f97316"/>
			<stop offset="1" stop-color="#f43f5e"/>
		</linearGradient>
		<linearGradient id="vsgrad" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#a78bfa"/>
			<stop offset="0.55" stop-color="#ec4899"/>
			<stop offset="1" stop-color="#f97316"/>
		</linearGradient>
		<radialGradient id="glowv" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#8b5cf6" stop-opacity="0.4"/>
			<stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/>
		</radialGradient>
		<radialGradient id="glowo" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#f97316" stop-opacity="0.26"/>
			<stop offset="1" stop-color="#f97316" stop-opacity="0"/>
		</radialGradient>
		<pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
			<path d="M 80 0 L 0 0 0 80" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="1"/>
		</pattern>
	</defs>

	<rect width="${W}" height="${H}" fill="#0e0e13"/>
	<rect width="${W}" height="${H}" fill="url(#grid)"/>
	<ellipse cx="220" cy="90" rx="560" ry="430" fill="url(#glowv)" opacity="0.55"/>
	<ellipse cx="1120" cy="760" rx="460" ry="380" fill="url(#glowo)" opacity="0.6"/>

	<!-- Brand lockup top-left -->
	<g transform="translate(142 62) scale(1.45)">
		<rect x="4.5" y="3" width="8" height="22" rx="4" fill="url(#bar1)"/>
		<rect x="16.5" y="7" width="8" height="18" rx="4" fill="url(#bar2)"/>
		<text x="34" y="19.5" font-family="${FONT}" font-size="17" font-weight="700" letter-spacing="-0.4" fill="#f4f4f6">Rawsto</text>
	</g>
	<text x="1128" y="96" text-anchor="end" font-family="${FONT}" font-size="17" font-weight="600" letter-spacing="4" fill="#7b7b89">RAWSTO BLOG</text>

	<!-- Left card: Rawsto -->
	<rect x="150" y="150" width="320" height="320" rx="32" fill="#14141a" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
	<g transform="translate(220 198) scale(6.2)">
		<rect x="4.5" y="3" width="8" height="22" rx="4" fill="url(#bar1)"/>
		<rect x="16.5" y="7" width="8" height="18" rx="4" fill="url(#bar2)"/>
	</g>
	<text x="310" y="450" text-anchor="middle" font-family="${FONT}" font-size="32" font-weight="700" letter-spacing="-0.4" fill="#f4f4f6">Rawsto</text>

	<!-- Right card: neutral competitor emblem (initials only, no logo) -->
	<rect x="810" y="150" width="320" height="320" rx="32" fill="#14141a" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
	<rect x="895" y="204" width="150" height="150" rx="38" fill="#1a1a22" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
	<text x="970" y="301" text-anchor="middle" font-family="${FONT}" font-size="58" font-weight="800" letter-spacing="-1" fill="#f4f4f6">${esc(initials)}</text>
	<text x="970" y="450" text-anchor="middle" font-family="${FONT}" font-size="${competitorSize}" font-weight="700" letter-spacing="-0.3" fill="#f4f4f6">${esc(competitor)}</text>

	<!-- VS center -->
	<circle cx="640" cy="310" r="76" fill="#14141a" stroke="rgba(167,139,250,0.38)" stroke-width="1.5"/>
	<circle cx="640" cy="310" r="88" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
	<text x="640" y="342" text-anchor="middle" font-family="${FONT}" font-size="82" font-weight="800" letter-spacing="-4" fill="url(#vsgrad)">VS</text>

	${sparkle(556, 176, 1.15, '#a78bfa', 0.55)}
	${sparkle(724, 232, 0.72, '#fdba74', 0.55)}
	${sparkle(562, 464, 0.8, '#fdba74', 0.45)}
	${sparkle(732, 448, 0.62, '#a78bfa', 0.5)}
	${sparkle(486, 250, 0.5, '#f4f4f6', 0.35)}

	<!-- Title block -->
	<text x="152" y="552" font-family="${FONT}" font-size="18" font-weight="700" letter-spacing="4.5" fill="#a78bfa">COMPARISONS</text>
	<text x="146" y="628" font-family="${FONT}" font-size="${titleSize}" font-weight="700" letter-spacing="-1.2" fill="#f4f4f6">${esc(title)}</text>
	<text x="150" y="680" font-family="${FONT}" font-size="${subtitleSize}" font-weight="500" fill="#a9a9b6">${esc(subtitle)}</text>

	<line x1="150" y1="722" x2="900" y2="722" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
	<text x="150" y="760" font-family="${FONT}" font-size="20" font-weight="500" fill="#a9a9b6">blog.rawsto.co</text>
	<text x="900" y="760" text-anchor="end" font-family="${FONT}" font-size="20" font-weight="500" fill="#7b7b89">Rawsto Blog</text>
</svg>`;

await mkdir(path.dirname(outPath), { recursive: true });
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(outPath);
console.log(`Generated ${path.relative(root, outPath)} (${W}x${H}) — ${title}`);
