// Generates an editorial 1280x800 cover PNG for Product, Workflows and How-to posts.
// Visual language matches scripts/generate-comparison-cover.mjs: dark #0e0e13 canvas,
// grid + violet/orange glows, Rawsto brand lockup, "RAWSTO BLOG" label, category kicker,
// title/subtitle block and blog.rawsto.co footer. Instead of the VS cards, an editorial
// "note card" on the right carries a vector motif for the post topic.
//
// CLI:
//   node scripts/generate-editorial-cover.mjs --slug <slug> --category Product \
//     --title "..." --subtitle "..." --motif ai [--out public/covers/<slug>.png]
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const W = 1280;
const H = 800;

export const CATEGORY_ACCENTS = {
	Product: '#a78bfa',
	Workflows: '#fb923c',
	'How-to': '#f472b6',
	Comparisons: '#a78bfa'
};

function esc(value) {
	return String(value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function sparkle(x, y, scale, color, opacity) {
	return `<path d="M 0 -12 L 2.8 -2.8 L 12 0 L 2.8 2.8 L 0 12 L -2.8 2.8 L -12 0 L -2.8 -2.8 Z" fill="${color}" opacity="${opacity}" transform="translate(${x} ${y}) scale(${scale})"/>`;
}

/** Wrap text into lines that fit maxWidth using a per-character width estimate. */
function wrapLines(text, maxWidth, fontSize, charFactor = 0.55, maxLines = 3) {
	const words = String(text).trim().split(/\s+/).filter(Boolean);
	const lines = [];
	let current = '';
	for (const word of words) {
		const candidate = current ? `${current} ${word}` : word;
		if (candidate.length * fontSize * charFactor <= maxWidth || !current) {
			current = candidate;
		} else {
			lines.push(current);
			current = word;
		}
	}
	if (current) lines.push(current);
	if (lines.length <= maxLines) return lines;
	// Merge overflow into the last line and let SVG clip/scale handle it; callers shrink first.
	return [...lines.slice(0, maxLines - 1), lines.slice(maxLines - 1).join(' ')];
}

function fitTitle(title) {
	const maxWidth = 600;
	for (const size of [58, 54, 50, 46, 42, 38, 34]) {
		const lines = wrapLines(title, maxWidth, size, 0.56, 3);
		const longest = Math.max(...lines.map((line) => line.length * size * 0.56));
		if (lines.length <= 3 && lines.every((line) => line.length * size * 0.56 <= maxWidth) && longest > 0) {
			return { size, lines };
		}
	}
	const size = 34;
	return { size, lines: wrapLines(title, maxWidth, size, 0.54, 3) };
}

/* -------------------------------------------------------------------------- */
/* Vector motifs (drawn in a 240x240 box, placed inside the right-hand card)  */
/* -------------------------------------------------------------------------- */

const G = {
	violet: '#a78bfa',
	pink: '#ec4899',
	orange: '#f97316',
	amber: '#fdba74',
	light: '#f4f4f6',
	muted: '#7b7b89',
	dark: '#0e0e13',
	panel: '#1a1a22'
};

function line(x1, y1, x2, y2, color, width = 6, opacity = 1) {
	return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;
}

function rect(x, y, w, h, r, fill, extra = '') {
	return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
}

function circle(cx, cy, r, fill, extra = '') {
	return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
}

function check(cx, cy, color = G.violet, scale = 1) {
	return `<path d="M ${cx - 7 * scale} ${cy} L ${cx - 2 * scale} ${cy + 5 * scale} L ${cx + 8 * scale} ${cy - 6 * scale}" fill="none" stroke="${color}" stroke-width="${3 * scale}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function star4(cx, cy, r, fill) {
	return `<path d="M ${cx} ${cy - r} L ${cx + r * 0.24} ${cy - r * 0.24} L ${cx + r} ${cy} L ${cx + r * 0.24} ${cy + r * 0.24} L ${cx} ${cy + r} L ${cx - r * 0.24} ${cy + r * 0.24} L ${cx - r} ${cy} L ${cx - r * 0.24} ${cy - r * 0.24} Z" fill="${fill}"/>`;
}

const MOTIFS = {
	ai() {
		return `
			${rect(26, 176, 188, 38, 19, G.panel, 'stroke="rgba(255,255,255,0.12)" stroke-width="1.5"')}
			${line(48, 195, 132, 195, 'rgba(255,255,255,0.34)', 6)}
			${rect(142, 187, 52, 16, 8, 'rgba(167,139,250,0.35)')}
			${star4(120, 74, 46, 'url(#aiGrad)')}
			${star4(188, 48, 16, G.amber)}
			${star4(52, 54, 12, G.violet)}
			${circle(120, 74, 60, 'none', 'stroke="rgba(167,139,250,0.25)" stroke-width="1.5"')}
			<text x="120" y="86" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="800" letter-spacing="-1" fill="${G.light}">AI</text>
			${rect(26, 128, 188, 34, 17, 'rgba(167,139,250,0.12)', 'stroke="rgba(167,139,250,0.4)" stroke-width="1.5"')}
			${circle(46, 145, 5, G.violet)}
			${line(62, 145, 128, 145, 'rgba(255,255,255,0.55)', 5)}
			${rect(140, 139, 56, 12, 6, 'url(#aiGrad)')}
		`;
	},
	polls() {
		const rows = [
			{ y: 70, w: 134, fill: 'url(#aiGrad)', label: '62' },
			{ y: 112, w: 98, fill: G.pink, label: '45' },
			{ y: 154, w: 66, fill: G.orange, label: '31' },
			{ y: 196, w: 44, fill: 'rgba(255,255,255,0.22)', label: '18' }
		];
		return `
			${rect(22, 34, 196, 12, 6, 'rgba(255,255,255,0.3)')}
			${circle(186, 40, 5, G.orange)}
			${rows
				.map(
					(row, index) => `
				${rect(22, row.y, 196, 30, 15, G.panel, 'stroke="rgba(255,255,255,0.1)" stroke-width="1.5"')}
				${rect(26, row.y + 4, Math.max(22, row.w), 22, 11, row.fill)}
				<text x="210" y="${row.y + 21}" text-anchor="end" font-family="${FONT}" font-size="15" font-weight="700" fill="${index === 0 ? G.light : G.muted}">${row.label}%</text>
				${index === 0 ? `<circle cx="42" cy="${row.y + 15}" r="8" fill="${G.dark}"/>${check(42, row.y + 15, G.light, 0.72)}` : ''}`
				)
				.join('')}
		`;
	},
	blocks() {
		return `
			${rect(20, 34, 95, 88, 14, 'rgba(167,139,250,0.16)', 'stroke="rgba(167,139,250,0.45)" stroke-width="1.5"')}
			${line(36, 56, 86, 56, G.violet, 5)}
			${line(36, 74, 96, 74, 'rgba(255,255,255,0.35)', 5)}
			${line(36, 92, 74, 92, 'rgba(255,255,255,0.2)', 5)}
			${rect(125, 34, 95, 88, 14, 'rgba(249,115,22,0.14)', 'stroke="rgba(249,115,22,0.45)" stroke-width="1.5"')}
			${line(141, 56, 190, 56, G.orange, 5)}
			${line(141, 74, 200, 74, 'rgba(255,255,255,0.35)', 5)}
			${line(141, 92, 178, 92, 'rgba(255,255,255,0.2)', 5)}
			${rect(20, 136, 200, 34, 12, G.panel, 'stroke="rgba(255,255,255,0.14)" stroke-width="1.5"')}
			<path d="M 40 147 L 50 158 L 60 147" fill="none" stroke="${G.violet}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
			${line(74, 153, 160, 153, 'rgba(255,255,255,0.45)', 5)}
			${rect(174, 147, 32, 12, 6, 'rgba(167,139,250,0.4)')}
			<line x1="20" y1="194" x2="220" y2="194" stroke="${G.pink}" stroke-width="2.5" stroke-dasharray="8 8" stroke-linecap="round"/>
			${rect(98, 184, 44, 20, 10, G.dark, 'stroke="rgba(244,114,182,0.5)" stroke-width="1.5"')}
			${line(110, 194, 130, 194, G.pink, 4)}
		`;
	},
	code() {
		const colors = [G.violet, G.light, G.orange, G.pink, G.light, G.violet];
		const widths = [92, 140, 68, 118, 150, 84];
		return `
			<text x="24" y="54" font-family="${FONT}" font-size="30" font-weight="800" fill="${G.violet}">{</text>
			<text x="196" y="54" text-anchor="end" font-family="${FONT}" font-size="30" font-weight="800" fill="${G.orange}">}</text>
			${rect(48, 30, 144, 24, 12, G.panel, 'stroke="rgba(255,255,255,0.14)" stroke-width="1.5"')}
			<text x="120" y="47" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="700" letter-spacing="1.5" fill="${G.amber}">AUTO-DETECT</text>
			${colors
				.map(
					(color, index) => `
				<text x="32" y="${88 + index * 26}" font-family="${FONT}" font-size="13" font-weight="600" fill="${G.muted}">${index + 1}</text>
				${line(56, 83 + index * 26, 56 + widths[index], 83 + index * 26, color, 8, index === 1 || index === 4 ? 0.85 : 0.65)}`
				)
				.join('')}
		`;
	},
	import() {
		return `
			${rect(18, 34, 78, 108, 10, G.panel, 'stroke="rgba(255,255,255,0.18)" stroke-width="1.5"')}
			<path d="M 74 34 L 96 56 L 74 56 Z" fill="rgba(255,255,255,0.14)"/>
			<text x="57" y="92" text-anchor="middle" font-family="${FONT}" font-size="17" font-weight="800" fill="${G.pink}">PDF</text>
			${line(32, 110, 82, 110, 'rgba(255,255,255,0.3)', 4)}
			${line(32, 122, 70, 122, 'rgba(255,255,255,0.18)', 4)}
			<path d="M 118 90 L 152 90" stroke="${G.violet}" stroke-width="6" stroke-linecap="round"/>
			<path d="M 142 78 L 156 90 L 142 102" fill="none" stroke="${G.violet}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
			${rect(170, 44, 56, 116, 12, 'rgba(167,139,250,0.14)', 'stroke="rgba(167,139,250,0.45)" stroke-width="1.5"')}
			${line(184, 66, 212, 66, G.violet, 5)}
			${line(184, 84, 212, 84, 'rgba(255,255,255,0.35)', 5)}
			${line(184, 102, 204, 102, 'rgba(255,255,255,0.25)', 5)}
			${line(184, 120, 212, 120, 'rgba(255,255,255,0.25)', 5)}
			${line(184, 138, 200, 138, 'rgba(255,255,255,0.25)', 5)}
			<path d="M 30 162 L 30 176 L 46 176 M 84 162 L 84 176 L 68 176 M 30 204 L 30 190 L 46 190 M 84 204 L 84 190 L 68 190" fill="none" stroke="${G.orange}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
			${line(48, 183, 66, 183, G.orange, 5)}
			<text x="120" y="212" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="700" letter-spacing="2" fill="${G.muted}">TXT · MD · DOCX · PDF</text>
		`;
	},
	math() {
		return `
			${rect(22, 28, 196, 78, 16, G.panel, 'stroke="rgba(167,139,250,0.35)" stroke-width="1.5"')}
			<text x="120" y="80" text-anchor="middle" font-family="'Cambria Math', Georgia, serif" font-size="34" font-weight="700" fill="${G.light}">a<tspan baseline-shift="super" font-size="20" fill="${G.violet}">2</tspan> + b<tspan baseline-shift="super" font-size="20" fill="${G.violet}">2</tspan> = c<tspan baseline-shift="super" font-size="20" fill="${G.violet}">2</tspan></text>
			${rect(22, 126, 92, 52, 12, 'rgba(249,115,22,0.16)', 'stroke="rgba(249,115,22,0.45)" stroke-width="1.5"')}
			<circle cx="52" cy="152" r="15" fill="${G.orange}"/>
			<path d="M 48 144 L 62 152 L 48 160 Z" fill="${G.dark}"/>
			${line(76, 146, 100, 146, 'rgba(255,255,255,0.5)', 4)}
			${line(76, 158, 94, 158, 'rgba(255,255,255,0.25)', 4)}
			${rect(126, 126, 92, 52, 12, G.panel, 'stroke="rgba(255,255,255,0.14)" stroke-width="1.5"')}
			<text x="140" y="158" font-family="${FONT}" font-size="22" font-weight="800" fill="${G.light}">X</text>
			${line(162, 146, 204, 146, 'rgba(255,255,255,0.4)', 4)}
			${line(162, 158, 194, 158, 'rgba(255,255,255,0.2)', 4)}
			<text x="120" y="212" text-anchor="middle" font-family="'Cambria Math', Georgia, serif" font-size="20" fill="${G.muted}">∑ ∫ √ π ∞</text>
		`;
	},
	tabs() {
		return `
			${rect(18, 36, 204, 164, 16, G.panel, 'stroke="rgba(255,255,255,0.14)" stroke-width="1.5"')}
			${rect(18, 36, 78, 30, 14, 'rgba(167,139,250,0.22)')}
			${rect(90, 42, 70, 24, 12, 'rgba(255,255,255,0.06)')}
			${rect(160, 42, 48, 24, 12, 'rgba(255,255,255,0.06)')}
			${line(34, 52, 78, 52, G.violet, 5)}
			<path d="M 108 50 L 146 50" stroke="rgba(255,255,255,0.2)" stroke-width="4" stroke-linecap="round"/>
			<path d="M 170 50 L 196 50" stroke="rgba(255,255,255,0.2)" stroke-width="4" stroke-linecap="round"/>
			${line(36, 96, 190, 96, 'rgba(255,255,255,0.4)', 6)}
			${line(36, 118, 160, 118, 'rgba(255,255,255,0.25)', 6)}
			${line(36, 140, 178, 140, 'rgba(255,255,255,0.2)', 6)}
			${line(36, 162, 124, 162, 'rgba(255,255,255,0.2)', 6)}
			<g transform="translate(188 160) rotate(38)">
				${rect(-8, -26, 16, 42, 5, 'url(#pinGrad)')}
				${rect(-18, -18, 36, 10, 5, G.orange)}
				${line(0, -26, 0, -40, G.amber, 4)}
			</g>
		`;
	},
	themes() {
		return `
			${rect(20, 38, 86, 132, 14, '#f4f4f6', 'opacity="0.92"')}
			${line(36, 66, 86, 66, '#17171c', 5)}
			${line(36, 86, 76, 86, 'rgba(23,23,28,0.45)', 5)}
			${line(36, 106, 82, 106, 'rgba(23,23,28,0.3)', 5)}
			${rect(36, 132, 44, 18, 9, '#a78bfa')}
			${rect(76, 62, 92, 142, 14, '#1a1a22', 'stroke="rgba(255,255,255,0.16)" stroke-width="1.5"')}
			${rect(88, 76, 68, 32, 10, 'url(#aiGrad)', 'opacity="0.85"')}
			${line(88, 128, 150, 128, 'rgba(255,255,255,0.5)', 5)}
			${line(88, 148, 140, 148, 'rgba(255,255,255,0.3)', 5)}
			${line(88, 168, 146, 168, 'rgba(255,255,255,0.25)', 5)}
			${line(88, 188, 124, 188, 'rgba(255,255,255,0.25)', 5)}
			${circle(192, 48, 28, 'none', 'stroke="url(#ringGrad)" stroke-width="8"')}
			${circle(192, 32, 7, G.violet)}
			${circle(207, 52, 7, G.pink)}
			${circle(186, 66, 7, G.orange)}
			${circle(178, 42, 5, G.light)}
			${circle(42, 200, 10, G.violet)}
			${circle(68, 200, 10, G.pink)}
			${circle(94, 200, 10, G.orange)}
		`;
	},
	meeting() {
		return `
			${rect(20, 30, 200, 118, 14, G.panel, 'stroke="rgba(255,255,255,0.14)" stroke-width="1.5"')}
			${line(38, 54, 156, 54, 'rgba(255,255,255,0.45)', 6)}
			${[80, 104, 128].map((y, index) => `
				${rect(38, y - 9, 20, 20, 6, index < 2 ? 'rgba(167,139,250,0.28)' : 'rgba(255,255,255,0.06)', `stroke="${index < 2 ? G.violet : 'rgba(255,255,255,0.2)'}" stroke-width="1.5"`)}
				${index < 2 ? check(48, y + 1, G.violet, 0.9) : ''}
				${line(70, y + 1, index === 0 ? 190 : index === 1 ? 170 : 138, y + 1, index < 2 ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.2)', 5)}`).join('')}
			${rect(30, 166, 132, 38, 19, 'rgba(167,139,250,0.16)', 'stroke="rgba(167,139,250,0.5)" stroke-width="1.5"')}
			<path d="M 52 179 L 60 187 L 52 195 M 60 179 L 52 187 L 60 195" fill="none" stroke="${G.violet}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(90 56 187)"/>
			${line(76, 185, 140, 185, 'rgba(255,255,255,0.55)', 5)}
			${circle(190, 180, 22, 'rgba(249,115,22,0.16)', `stroke="${G.orange}" stroke-width="2"`)}
			${circle(190, 180, 11, 'none', `stroke="${G.amber}" stroke-width="3"`)}
			<path d="M 190 173 L 190 180 L 196 183" fill="none" stroke="${G.amber}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
		`;
	},
	lecture() {
		return `
			${rect(18, 42, 102, 136, 12, G.panel, 'stroke="rgba(255,255,255,0.16)" stroke-width="1.5"')}
			${rect(28, 54, 82, 42, 8, 'rgba(167,139,250,0.16)')}
			<text x="69" y="82" text-anchor="middle" font-family="'Cambria Math', Georgia, serif" font-size="22" font-weight="700" fill="${G.light}">E = mc<tspan baseline-shift="super" font-size="13" fill="${G.violet}">2</tspan></text>
			${line(32, 114, 104, 114, 'rgba(255,255,255,0.42)', 5)}
			${line(32, 132, 92, 132, 'rgba(255,255,255,0.26)', 5)}
			${line(32, 150, 100, 150, 'rgba(255,255,255,0.2)', 5)}
			${line(32, 168, 72, 168, 'rgba(255,255,255,0.2)', 5)}
			${rect(136, 54, 86, 60, 14, 'rgba(249,115,22,0.16)', 'stroke="rgba(249,115,22,0.5)" stroke-width="1.5"')}
			<path d="M 156 72 L 196 72 L 176 96 Z" fill="${G.orange}"/>
			${line(176, 96, 176, 108, G.amber, 4)}
			${rect(136, 128, 86, 44, 14, 'rgba(167,139,250,0.14)', 'stroke="rgba(167,139,250,0.45)" stroke-width="1.5"')}
			<path d="M 152 150 L 160 150 M 152 144 L 152 156" stroke="${G.violet}" stroke-width="4" stroke-linecap="round"/>
			<circle cx="174" cy="150" r="8" fill="none" stroke="${G.violet}" stroke-width="3.5"/>
			<circle cx="190" cy="150" r="8" fill="none" stroke="${G.violet}" stroke-width="3.5"/>
			${line(198, 150, 208, 150, G.violet, 4)}
			${star4(196, 198, 16, G.amber)}
			${star4(58, 204, 10, G.violet)}
		`;
	},
	lesson() {
		return `
			${rect(20, 30, 92, 70, 14, 'rgba(167,139,250,0.14)', 'stroke="rgba(167,139,250,0.45)" stroke-width="1.5"')}
			${line(36, 54, 90, 54, G.violet, 5)}
			${line(36, 70, 80, 70, 'rgba(255,255,255,0.34)', 5)}
			${line(36, 86, 70, 86, 'rgba(255,255,255,0.2)', 5)}
			${rect(128, 30, 92, 70, 14, 'rgba(249,115,22,0.14)', 'stroke="rgba(249,115,22,0.45)" stroke-width="1.5"')}
			${line(144, 54, 198, 54, G.orange, 5)}
			${line(144, 70, 190, 70, 'rgba(255,255,255,0.34)', 5)}
			${line(144, 86, 178, 86, 'rgba(255,255,255,0.2)', 5)}
			${rect(20, 116, 200, 42, 14, G.panel, 'stroke="rgba(255,255,255,0.14)" stroke-width="1.5"')}
			<path d="M 46 137 C 46 128 62 128 62 137 C 62 131 78 131 78 137 L 78 147 L 46 147 Z" fill="${G.violet}"/>
			${line(92, 137, 190, 137, 'rgba(255,255,255,0.44)', 5)}
			${rect(20, 174, 52, 26, 13, 'rgba(244,114,182,0.22)')}
			${line(32, 187, 60, 187, G.pink, 4)}
			${rect(78, 174, 142, 26, 13, 'rgba(255,255,255,0.06)')}
			${line(94, 187, 196, 187, 'rgba(255,255,255,0.24)', 4)}
		`;
	},
	writing() {
		return `
			${rect(24, 34, 192, 70, 14, G.panel, 'stroke="rgba(255,255,255,0.12)" stroke-width="1.5"')}
			${line(42, 58, 190, 58, G.light, 6, 0.85)}
			${line(42, 78, 150, 78, 'rgba(255,255,255,0.36)', 6)}
			${rect(68, 70, 66, 18, 5, 'rgba(167,139,250,0.34)')}
			${rect(24, 118, 124, 82, 14, G.panel, 'stroke="rgba(255,255,255,0.12)" stroke-width="1.5"')}
			${line(40, 140, 128, 140, 'rgba(255,255,255,0.34)', 5)}
			${line(40, 158, 112, 158, 'rgba(255,255,255,0.22)', 5)}
			${line(40, 176, 130, 176, 'rgba(255,255,255,0.22)', 5)}
			<g transform="translate(186 152) rotate(32)">
				<path d="M 0 -58 L 22 -20 L 8 46 L -8 46 L -22 -20 Z" fill="url(#penGrad)"/>
				<line x1="0" y1="-58" x2="0" y2="18" stroke="rgba(14,14,19,0.5)" stroke-width="3"/>
				<circle cx="0" cy="10" r="6" fill="${G.dark}"/>
				<path d="M -8 46 L 0 62 L 8 46 Z" fill="${G.amber}"/>
			</g>
		`;
	},
	dev() {
		return `
			<text x="118" y="88" text-anchor="middle" font-family="${FONT}" font-size="64" font-weight="800" letter-spacing="-4" fill="url(#aiGrad)">&lt;/&gt;</text>
			${rect(22, 118, 196, 88, 14, G.panel, 'stroke="rgba(255,255,255,0.12)" stroke-width="1.5"')}
			${line(40, 140, 148, 140, G.violet, 5, 0.8)}
			${line(40, 158, 184, 158, 'rgba(255,255,255,0.4)', 5)}
			${line(40, 176, 128, 176, G.orange, 5, 0.8)}
			${circle(182, 48, 9, G.pink)}
			${line(182, 57, 182, 92, G.pink, 3, 0.6)}
			${circle(160, 100, 8, G.violet)}
			${line(170, 53, 164, 92, G.violet, 3, 0.6)}
			<path d="M 190 42 C 208 40 210 62 194 64" fill="none" stroke="${G.orange}" stroke-width="3" stroke-linecap="round"/>
		`;
	},
	privacy() {
		return `
			<path d="M 120 30 L 190 54 L 190 112 C 190 158 160 188 120 206 C 80 188 50 158 50 112 L 50 54 Z" fill="rgba(167,139,250,0.12)" stroke="url(#shieldGrad)" stroke-width="4"/>
			${rect(100, 108, 40, 34, 8, G.panel, `stroke="${G.violet}" stroke-width="3.5"`)}
			<path d="M 108 108 L 108 96 C 108 78 132 78 132 96 L 132 108" fill="none" stroke="${G.violet}" stroke-width="4" stroke-linecap="round"/>
			${circle(120, 124, 5, G.amber)}
			${line(120, 126, 120, 134, G.amber, 4)}
			${circle(38, 70, 12, 'rgba(255,255,255,0.06)', 'stroke="rgba(255,255,255,0.2)" stroke-width="1.5"')}
			${line(38, 70, 38, 80, G.orange, 3)}
			${circle(204, 176, 9, G.orange)}
			${circle(222, 156, 6, G.amber)}
			${line(174, 184, 194, 178, 'rgba(255,255,255,0.24)', 2.5)}
            ${line(206, 60, 226, 60, 'rgba(255,255,255,0.22)', 4)}
			${line(200, 74, 222, 74, 'rgba(255,255,255,0.14)', 4)}
		`;
	},
	pricing() {
		return `
			${rect(20, 54, 92, 140, 16, G.panel, 'stroke="rgba(255,255,255,0.16)" stroke-width="1.5"')}
			<text x="66" y="88" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="700" letter-spacing="2" fill="${G.muted}">FREE</text>
			<text x="66" y="148" text-anchor="middle" font-family="${FONT}" font-size="42" font-weight="800" letter-spacing="-2" fill="${G.light}">$0</text>
			${line(38, 170, 94, 170, 'rgba(255,255,255,0.24)', 4)}
			${rect(128, 34, 92, 172, 16, 'rgba(167,139,250,0.14)', 'stroke="url(#aiGrad)" stroke-width="2.5"')}
			<text x="174" y="70" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="800" letter-spacing="1.6" fill="${G.violet}">PREMIUM</text>
			<text x="174" y="118" text-anchor="middle" font-family="${FONT}" font-size="28" font-weight="800" letter-spacing="-1" fill="${G.light}">$39.99</text>
			<text x="174" y="138" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="600" fill="${G.muted}">per year</text>
			${line(146, 158, 202, 158, 'rgba(255,255,255,0.34)', 4)}
			${line(146, 176, 188, 176, 'rgba(255,255,255,0.22)', 4)}
			${star4(204, 42, 16, G.amber)}
		`;
	},
	guest() {
		return `
			${rect(20, 38, 200, 128, 16, G.panel, 'stroke="rgba(255,255,255,0.16)" stroke-width="1.5"')}
			${circle(40, 58, 5, G.pink)}${circle(56, 58, 5, G.amber)}${circle(72, 58, 5, G.violet)}
			${line(38, 88, 190, 88, 'rgba(255,255,255,0.42)', 6)}
			${line(38, 112, 152, 112, 'rgba(255,255,255,0.26)', 6)}
			${line(38, 136, 118, 136, 'rgba(255,255,255,0.18)', 6)}
			<path d="M 154 112 L 178 112 L 178 132 L 154 132 Z" fill="${G.light}" stroke="${G.dark}" stroke-width="2"/>
			<path d="M 154 112 L 166 124 L 178 112" fill="none" stroke="${G.dark}" stroke-width="2"/>
			<path d="M 150 156 L 150 196 L 162 184 L 172 204 L 182 198 L 172 178 L 190 176 Z" fill="url(#aiGrad)" stroke="${G.dark}" stroke-width="2"/>
			${star4(204, 184, 16, G.amber)}
			${line(30, 200, 104, 200, 'rgba(255,255,255,0.2)', 5)}
		`;
	},
	update() {
		return `
			${rect(18, 26, 98, 92, 16, 'rgba(167,139,250,0.14)', 'stroke="rgba(167,139,250,0.45)" stroke-width="1.5"')}
			${star4(67, 68, 30, 'url(#aiGrad)')}
			${star4(98, 46, 10, G.amber)}
			${rect(124, 26, 98, 92, 16, G.panel, 'stroke="rgba(255,255,255,0.14)" stroke-width="1.5"')}
			${rect(140, 46, 66, 12, 6, 'url(#aiGrad)')}
			${rect(140, 68, 46, 12, 6, G.pink)}
			${rect(140, 90, 30, 12, 6, G.orange)}
			${rect(18, 128, 98, 88, 16, G.panel, 'stroke="rgba(255,255,255,0.14)" stroke-width="1.5"')}
			${rect(32, 142, 34, 28, 7, 'rgba(167,139,250,0.25)', `stroke="${G.violet}" stroke-width="1.5"`)}
			${rect(72, 142, 30, 28, 7, 'rgba(249,115,22,0.2)', `stroke="${G.orange}" stroke-width="1.5"`)}
			<line x1="32" y1="188" x2="102" y2="188" stroke="${G.pink}" stroke-width="2.5" stroke-dasharray="7 6" stroke-linecap="round"/>
			${rect(124, 128, 98, 88, 16, 'rgba(249,115,22,0.12)', 'stroke="rgba(249,115,22,0.45)" stroke-width="1.5"')}
			${line(140, 154, 196, 154, 'rgba(255,255,255,0.4)', 5)}
			${line(140, 172, 184, 172, 'rgba(255,255,255,0.26)', 5)}
			${circle(202, 196, 14, G.orange)}
			${check(202, 196, G.dark, 0.85)}
		`;
	}
};

const MOTIF_ALIASES = {
	'syntax-highlighting': 'code',
	'file-import': 'import',
	'equations-embeds': 'math',
	'pdf': 'import',
	'share': 'meeting',
	'calendar': 'meeting',
	'links': 'meeting',
	'writers': 'writing',
	'developers': 'dev',
	'lecturers': 'lecture',
	'students': 'lecture',
	'teachers': 'lesson'
};

export function motifSvg(name) {
	const key = MOTIF_ALIASES[name] || name;
	const builder = MOTIFS[key] || MOTIFS.update;
	return builder();
}

/**
 * Render an editorial cover SVG string.
 * @param {{category?: string, kicker?: string, title: string, subtitle?: string, motif?: string}} options
 */
export function renderEditorialCoverSvg({ category = 'Product', kicker, title, subtitle = '', motif = 'update' }) {
	const accent = CATEGORY_ACCENTS[category] || CATEGORY_ACCENTS[kicker] || CATEGORY_ACCENTS.Product;
	const kickerText = (kicker || category || 'RAWSTO BLOG').toUpperCase();
	const { size: titleSize, lines: titleLines } = fitTitle(title);
	const lineHeight = Math.round(titleSize * 1.1);
	const titleStart = 474;
	const lastTitleBaseline = titleStart + (titleLines.length - 1) * lineHeight;
	const subtitleSize = 20;
	const subtitleLines = subtitle
		? wrapLines(subtitle, 600, subtitleSize, 0.5, 2).slice(0, 2)
		: [];
	const subtitleStart = lastTitleBaseline + 44;
	const titleTspans = titleLines
		.map(
			(line, index) =>
				`<text x="146" y="${titleStart + index * lineHeight}" font-family="${FONT}" font-size="${titleSize}" font-weight="700" letter-spacing="-1.2" fill="#f4f4f6">${esc(line)}</text>`
		)
		.join('\n\t');
	const subtitleTspans = subtitleLines
		.map(
			(line, index) =>
				`<text x="150" y="${subtitleStart + index * 27}" font-family="${FONT}" font-size="${subtitleSize}" font-weight="500" fill="#a9a9b6">${esc(line)}</text>`
		)
		.join('\n\t');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<linearGradient id="bar1" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#8b5cf6"/>
			<stop offset="1" stop-color="#ec4899"/>
		</linearGradient>
		<linearGradient id="bar2" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f97316"/>
			<stop offset="1" stop-color="#f43f5e"/>
		</linearGradient>
		<linearGradient id="aiGrad" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#a78bfa"/>
			<stop offset="0.55" stop-color="#ec4899"/>
			<stop offset="1" stop-color="#f97316"/>
		</linearGradient>
		<linearGradient id="pinGrad" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#ec4899"/>
			<stop offset="1" stop-color="#f97316"/>
		</linearGradient>
		<linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#a78bfa"/>
			<stop offset="0.5" stop-color="#ec4899"/>
			<stop offset="1" stop-color="#f97316"/>
		</linearGradient>
		<linearGradient id="penGrad" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#f4f4f6"/>
			<stop offset="1" stop-color="#a78bfa"/>
		</linearGradient>
		<linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#a78bfa"/>
			<stop offset="1" stop-color="#ec4899"/>
		</linearGradient>
		<radialGradient id="glowv" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#8b5cf6" stop-opacity="0.4"/>
			<stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/>
		</radialGradient>
		<radialGradient id="glowo" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#f97316" stop-opacity="0.26"/>
			<stop offset="1" stop-color="#f97316" stop-opacity="0"/>
		</radialGradient>
		<radialGradient id="cardglow" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="${accent}" stop-opacity="0.24"/>
			<stop offset="1" stop-color="${accent}" stop-opacity="0"/>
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

	<!-- Editorial note card -->
	<ellipse cx="955" cy="330" rx="260" ry="250" fill="url(#cardglow)"/>
	<rect x="772" y="142" width="366" height="420" rx="34" fill="#14141a" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
	<rect x="790" y="160" width="330" height="34" rx="17" fill="rgba(255,255,255,0.04)"/>
	<circle cx="812" cy="177" r="5" fill="rgba(255,255,255,0.22)"/>
	<circle cx="828" cy="177" r="5" fill="rgba(255,255,255,0.16)"/>
	<circle cx="844" cy="177" r="5" fill="rgba(255,255,255,0.1)"/>
	<circle cx="1086" cy="177" r="7" fill="${accent}" opacity="0.9"/>
	<g transform="translate(835 214) scale(1.02)">
		${motifSvg(motif)}
	</g>

	${sparkle(744, 172, 0.9, accent, 0.55)}
	${sparkle(1164, 468, 0.8, '#fdba74', 0.55)}
	${sparkle(1160, 190, 0.62, '#f4f4f6', 0.35)}
	${sparkle(758, 514, 0.62, '#fdba74', 0.45)}

	<!-- Kicker + title + subtitle -->
	<text x="152" y="402" font-family="${FONT}" font-size="18" font-weight="700" letter-spacing="4.5" fill="${accent}">${esc(kickerText)}</text>
	${titleTspans}
	${subtitleTspans}

	<line x1="150" y1="722" x2="900" y2="722" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
	<text x="150" y="760" font-family="${FONT}" font-size="20" font-weight="500" fill="#a9a9b6">blog.rawsto.co</text>
	<text x="900" y="760" text-anchor="end" font-family="${FONT}" font-size="20" font-weight="500" fill="#7b7b89">Rawsto Blog</text>
</svg>`;
}

export async function generateEditorialCover(options, outPath) {
	const svg = renderEditorialCoverSvg(options);
	await mkdir(path.dirname(outPath), { recursive: true });
	await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(outPath);
	return outPath;
}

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

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
	const args = parseArgs(process.argv.slice(2));
	if (!args.slug || !args.title) {
		console.error(
			'Usage: node scripts/generate-editorial-cover.mjs --slug <slug> --category "Product|Workflows|How-to" --title "<Title>" [--subtitle "..."] [--motif ai] [--kicker "..."] [--out path]'
		);
		process.exit(1);
	}
	if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(args.slug)) {
		console.error('--slug must be lowercase letters, numbers and single hyphens.');
		process.exit(1);
	}
	const outPath = path.resolve(process.cwd(), args.out || `public/covers/${args.slug}.png`);
	await generateEditorialCover(
		{
			category: args.category || 'Product',
			kicker: args.kicker || args.category,
			title: args.title,
			subtitle: args.subtitle || '',
			motif: args.motif || 'update'
		},
		outPath
	);
	console.log(`Generated ${path.relative(process.cwd(), outPath)} (${W}x${H}) - ${args.title}`);
}
