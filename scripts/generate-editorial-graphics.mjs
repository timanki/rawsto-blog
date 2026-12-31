// Generates the language-neutral supporting diagrams used inside editorial posts
// (1200x600 PNGs in public/images/blog/). Each diagram uses icons and numerals only so the
// same image works in all 5 locales; captions are localized in each post's <figcaption>.
//
// Usage: node scripts/generate-editorial-graphics.mjs [--only <name>]
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const W = 1200;
const H = 600;
const G = {
	violet: '#a78bfa',
	pink: '#ec4899',
	orange: '#f97316',
	amber: '#fdba74',
	light: '#f4f4f6',
	muted: '#7b7b89',
	dark: '#0e0e13',
	panel: '#14141a',
	panel2: '#1a1a22'
};

function esc(value) {
	return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
const line = (x1, y1, x2, y2, c, w = 6, o = 1) =>
	`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const rect = (x, y, w, h, r, f, extra = '') =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
const circle = (cx, cy, r, f, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${extra}/>`;
const check = (cx, cy, c = G.violet, s = 1) =>
	`<path d="M ${cx - 7 * s} ${cy} L ${cx - 2 * s} ${cy + 5 * s} L ${cx + 8 * s} ${cy - 6 * s}" fill="none" stroke="${c}" stroke-width="${3 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star4 = (cx, cy, r, f) =>
	`<path d="M ${cx} ${cy - r} L ${cx + r * 0.24} ${cy - r * 0.24} L ${cx + r} ${cy} L ${cx + r * 0.24} ${cy + r * 0.24} L ${cx} ${cy + r} L ${cx - r * 0.24} ${cy + r * 0.24} L ${cx - r} ${cy} L ${cx - r * 0.24} ${cy - r * 0.24} Z" fill="${f}"/>`;

function card(x, y, w, h, r = 24, fill = G.panel, stroke = 'rgba(255,255,255,0.14)', sw = 1.5) {
	return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

/* ------------------------------- icons (centered ~ -100..100) ------------------------------- */
const ICONS = {
	sparkle(c = 'url(#grad)') {
		return `${star4(0, 0, 78, c)}${star4(74, -62, 22, G.amber)}${star4(-70, 58, 18, G.violet)}${circle(0, 0, 92, 'none', 'stroke="rgba(167,139,250,0.28)" stroke-width="2"')}`;
	},
	prompt() {
		return `${rect(-92, -62, 184, 96, 24, G.panel2, 'stroke="rgba(167,139,250,0.5)" stroke-width="2.5"')}
			<path d="M -52 34 L -30 34 L -30 62 Z" fill="${G.panel2}"/>
			${line(-66, -30, 56, -30, 'rgba(255,255,255,0.55)', 8)}
			${line(-66, -4, 26, -4, 'rgba(255,255,255,0.28)', 8)}
			${line(34, 30, 64, 30, G.light, 7)}<rect x="66" y="18" width="18" height="24" rx="4" fill="${G.violet}"/>`;
	},
	sliders() {
		return [0, 1, 2]
			.map((i) => {
				const y = -54 + i * 54;
				const colors = [G.violet, G.pink, G.orange];
				const knobX = [24, -34, 44][i];
				return `${line(-72, y, 72, y, 'rgba(255,255,255,0.2)', 10)}${line(-72, y, knobX, y, colors[i], 10)}${circle(knobX, y, 14, G.panel, `stroke="${colors[i]}" stroke-width="7"`)}`;
			})
			.join('');
	},
	noteCheck() {
		return `${rect(-66, -82, 132, 164, 16, G.panel2, 'stroke="rgba(255,255,255,0.2)" stroke-width="2"')}
			${line(-40, -44, 34, -44, G.violet, 8)}${line(-40, -14, 40, -14, 'rgba(255,255,255,0.38)', 7)}
			${line(-40, 12, 30, 12, 'rgba(255,255,255,0.28)', 7)}${line(-40, 38, 18, 38, 'rgba(255,255,255,0.28)', 7)}
			${circle(64, 66, 28, G.orange)}${check(64, 66, G.dark, 1.35)}`;
	},
	link() {
		return `${line(-36, 0, 36, 0, G.violet, 12)}<circle cx="-46" cy="0" r="30" fill="none" stroke="${G.violet}" stroke-width="12"/><circle cx="46" cy="0" r="30" fill="none" stroke="${G.orange}" stroke-width="12"/>`;
	},
	lock() {
		return `${rect(-52, -14, 104, 84, 16, 'rgba(167,139,250,0.2)', `stroke="${G.violet}" stroke-width="7"`)}<path d="M -32 -14 L -32 -44 C -32 -86 32 -86 32 -44 L 32 -14" fill="none" stroke="${G.violet}" stroke-width="9" stroke-linecap="round"/>${circle(0, 22, 11, G.amber)}${line(0, 28, 0, 48, G.amber, 8)}`;
	},
	clock() {
		return `${circle(0, 0, 78, 'none', `stroke="${G.orange}" stroke-width="9"`)}<path d="M 0 -46 L 0 0 L 36 20" fill="none" stroke="${G.amber}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
	},
	qr() {
		return `${rect(-76, -76, 56, 56, 10, G.light)}${rect(-20 + 20, -76, 56, 56, 10, G.light)}${rect(-76, -20, 56, 56, 10, G.light)}${rect(-44, -44, 24, 24, 5, G.dark)}${rect(20, -76, 56, 56, 10, 'rgba(244,244,246,0.25)')}${rect(36, -56, 20, 20, 4, G.light)}${rect(20, -4, 56, 56, 10, 'rgba(244,244,246,0.25)')}${rect(36, 12, 20, 20, 4, G.light)}${rect(-76, 20, 56, 56, 10, 'rgba(244,244,246,0.25)')}${rect(-60, 36, 20, 20, 4, G.light)}${rect(-4, 20, 20, 20, 5, G.light)}${rect(20, 36, 20, 20, 5, G.light)}`;
	},
	eye() {
		return `<path d="M -94 0 C -50 -58 50 -58 94 0 C 50 58 -50 58 -94 0 Z" fill="none" stroke="${G.violet}" stroke-width="9"/><circle cx="0" cy="0" r="28" fill="rgba(167,139,250,0.35)" stroke="${G.violet}" stroke-width="8"/><circle cx="0" cy="0" r="10" fill="${G.light}"/>`;
	},
	folder() {
		return `<path d="M -88 -56 L -28 -56 L -8 -30 L 88 -30 L 88 64 C 88 76 78 82 68 82 L -68 82 C -79 82 -88 74 -88 62 Z" fill="rgba(249,115,22,0.18)" stroke="${G.orange}" stroke-width="7"/>${line(-56, 8, 52, 8, 'rgba(255,255,255,0.3)', 7)}`;
	},
	pin() {
		return `<g transform="rotate(36)">${rect(-22, -78, 44, 108, 12, 'url(#grad)')}${rect(-48, -30, 96, 26, 13, G.orange)}${line(0, -78, 0, -100, G.amber, 9)}</g>`;
	},
	tabs() {
		return `${rect(-92, -62, 184, 124, 20, G.panel2, 'stroke="rgba(255,255,255,0.2)" stroke-width="2.5"')}${rect(-92, -62, 82, 42, 18, 'rgba(167,139,250,0.3)')}${line(-74, -42, -28, -42, G.violet, 8)}${line(-44, 20, 64, 20, 'rgba(255,255,255,0.36)', 8)}${line(-44, 46, 36, 46, 'rgba(255,255,255,0.2)', 8)}`;
	},
	code() {
		return `<text x="0" y="26" text-anchor="middle" font-family="${FONT}" font-size="92" font-weight="800" letter-spacing="-5" fill="url(#grad)">&lt;/&gt;</text>`;
	},
	play() {
		return `${rect(-92, -60, 184, 120, 24, 'rgba(249,115,22,0.18)', `stroke="${G.orange}" stroke-width="3"`)}${circle(-36, 0, 34, G.orange)}<path d="M -48 -20 L -16 0 L -48 20 Z" fill="${G.dark}"/>${line(12, -12, 72, -12, 'rgba(255,255,255,0.5)', 8)}${line(12, 12, 54, 12, 'rgba(255,255,255,0.25)', 8)}`;
	},
	formula() {
		return `<text x="0" y="20" text-anchor="middle" font-family="'Cambria Math', Georgia, serif" font-size="58" font-weight="700" fill="${G.light}">a<tspan baseline-shift="super" font-size="34" fill="${G.violet}">2</tspan> + b<tspan baseline-shift="super" font-size="34" fill="${G.violet}">2</tspan> = c<tspan baseline-shift="super" font-size="34" fill="${G.violet}">2</tspan></text>`;
	},
	cloud() {
		return `<path d="M -66 46 C -106 46 -108 -12 -66 -16 C -62 -66 18 -74 32 -24 C 82 -32 106 40 62 46 Z" fill="rgba(167,139,250,0.16)" stroke="${G.violet}" stroke-width="7"/>`;
	},
	shield() {
		return `<path d="M 0 -86 L 70 -60 L 70 0 C 70 48 40 78 0 94 C -40 78 -70 48 -70 0 L -70 -60 Z" fill="rgba(167,139,250,0.16)" stroke="url(#grad)" stroke-width="6"/>${rect(-24, -8, 48, 40, 10, G.panel, `stroke="${G.violet}" stroke-width="5"`)}<path d="M -13 -8 L -13 -22 C -13 -44 13 -44 13 -22 L 13 -8" fill="none" stroke="${G.violet}" stroke-width="6" stroke-linecap="round"/>`;
	},
	browser() {
		return `${rect(-94, -68, 188, 136, 18, G.panel2, 'stroke="rgba(255,255,255,0.2)" stroke-width="2.5"')}${circle(-70, -46, 6, G.pink)}${circle(-50, -46, 6, G.amber)}${circle(-30, -46, 6, G.violet)}${line(-72, -14, 40, -14, 'rgba(255,255,255,0.42)', 8)}${line(-72, 14, 8, 14, 'rgba(255,255,255,0.24)', 8)}<path d="M 36 40 L 36 88 L 52 74 L 66 98 L 80 90 L 66 66 L 90 62 Z" fill="url(#grad)" stroke="${G.dark}" stroke-width="3"/>`;
	},
	doc(label, color = G.pink) {
		return `${rect(-58, -82, 116, 164, 14, G.panel2, 'stroke="rgba(255,255,255,0.2)" stroke-width="2.5"')}<path d="M 30 -82 L 58 -54 L 30 -54 Z" fill="rgba(255,255,255,0.16)"/><text x="0" y="16" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="800" fill="${color}">${esc(label)}</text>${line(-34, 40, 34, 40, 'rgba(255,255,255,0.26)', 6)}${line(-34, 56, 18, 56, 'rgba(255,255,255,0.16)', 6)}`;
	},
	scan() {
		return `<path d="M -74 -54 L -74 -82 L -44 -82 M 74 -54 L 74 -82 L 44 -82 M -74 56 L -74 84 L -44 84 M 74 56 L 74 84 L 44 84" fill="none" stroke="${G.orange}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>${line(-44, -28, 44, -28, G.amber, 8)}${line(-44, 0, 24, 0, 'rgba(255,255,255,0.5)', 8)}${line(-44, 28, 36, 28, 'rgba(255,255,255,0.3)', 8)}`;
	},
	arrow() {
		return `<path d="M -64 0 L 52 0" stroke="${G.violet}" stroke-width="10" stroke-linecap="round"/><path d="M 24 -32 L 58 0 L 24 32" fill="none" stroke="${G.violet}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
	},
	tick() {
		return `<circle cx="0" cy="0" r="24" fill="rgba(167,139,250,0.22)" stroke="${G.violet}" stroke-width="3"/>${check(0, 0, G.violet, 1.15)}`;
	},
	calendar() {
		return `${rect(-76, -64, 152, 140, 16, G.panel2, 'stroke="rgba(255,255,255,0.22)" stroke-width="2.5"')}${rect(-76, -64, 152, 40, 16, 'rgba(249,115,22,0.35)')}${line(-44, -78, -44, -54, G.amber, 7)}${line(44, -78, 44, -54, G.amber, 7)}${[0, 1, 2].map((row) => [0, 1, 2, 3].map((col) => rect(-56 + col * 32, -4 + row * 26, 18, 16, 5, row === 1 && col === 2 ? G.orange : 'rgba(255,255,255,0.2)')).join('')).join('')}`;
	},
	palette() {
		return `${circle(0, 0, 76, 'none', 'stroke="url(#grad)" stroke-width="14"')}${circle(0, -54, 14, G.violet)}${circle(48, -14, 14, G.pink)}${circle(30, 46, 14, G.orange)}${circle(-30, 46, 14, G.light)}${circle(-48, -14, 12, G.amber)}`;
	},
	poll() {
		return `${rect(-84, -64, 168, 26, 13, 'rgba(255,255,255,0.08)')}${rect(-80, -60, 118, 18, 9, 'url(#grad)')}${rect(-84, -20, 168, 26, 13, 'rgba(255,255,255,0.08)')}${rect(-80, -16, 84, 18, 9, G.pink)}${rect(-84, 24, 168, 26, 13, 'rgba(255,255,255,0.08)')}${rect(-80, 28, 52, 18, 9, G.orange)}`;
	},
	image() {
		return `${rect(-84, -62, 168, 124, 16, G.panel2, 'stroke="rgba(255,255,255,0.22)" stroke-width="2.5"')}${circle(-38, -20, 16, G.amber)}<path d="M -70 48 L -24 -10 L 8 26 L 36 0 L 74 48 Z" fill="rgba(167,139,250,0.45)"/>`;
	},
	table() {
		return `${rect(-84, -58, 168, 116, 12, G.panel2, 'stroke="rgba(255,255,255,0.22)" stroke-width="2.5"')}${rect(-84, -58, 168, 32, 12, 'rgba(249,115,22,0.32)')}${line(-28, -58, -28, 58, 'rgba(255,255,255,0.2)', 3)}${line(28, -58, 28, 58, 'rgba(255,255,255,0.2)', 3)}${line(-84, -6, 84, -6, 'rgba(255,255,255,0.2)', 3)}${line(-84, 26, 84, 26, 'rgba(255,255,255,0.2)', 3)}`;
	},
	folderStack() {
		return `${ICONS.folder()}${rect(-48, -34, 132, 96, 16, G.panel2, `stroke="${G.orange}" stroke-width="5"`)}${line(-24, -6, 56, -6, 'rgba(255,255,255,0.34)', 7)}${line(-24, 18, 36, 18, 'rgba(255,255,255,0.2)', 7)}`;
	},
	starRow() {
		return `${star4(-56, 0, 28, G.amber)}${star4(0, 0, 34, 'url(#grad)')}${star4(56, 0, 28, G.amber)}`;
	}
};

/* ----------------------------------------- scenes ----------------------------------------- */

function stepScene({ steps }) {
	// steps: [{ num, icon, accent }]
	const cardW = 300;
	const gap = 60;
	const totalW = steps.length * cardW + (steps.length - 1) * gap;
	const startX = (W - totalW) / 2;
	const y = 118;
	const h = 350;
	let out = '';
	steps.forEach((step, index) => {
		const x = startX + index * (cardW + gap);
		out += card(x, y, cardW, h, 28);
		out += `<text x="${x + 34}" y="${y + 62}" font-family="${FONT}" font-size="30" font-weight="800" letter-spacing="-1" fill="${step.accent}">${step.num}</text>`;
		out += rect(x + 92, y + 32, cardW - 126, 40, 20, 'rgba(255,255,255,0.05)');
		out += line(x + 110, y + 52, x + cardW - 56, y + 52, 'rgba(255,255,255,0.2)', 6);
		out += `<g transform="translate(${x + cardW / 2} ${y + 200}) scale(0.92)">${step.icon}</g>`;
		out += line(x + 40, y + 306, x + cardW - 40, y + 306, 'rgba(255,255,255,0.1)', 2);
		if (index < steps.length - 1) {
			out += `<g transform="translate(${x + cardW + gap / 2} ${y + h / 2}) scale(0.55)">${ICONS.arrow()}</g>`;
		}
	});
	return out;
}

const SCENES = {
	'ai-assistant-steps': () =>
		stepScene({
			steps: [
				{ num: '01', icon: ICONS.prompt(), accent: G.violet },
				{ num: '02', icon: ICONS.sliders(), accent: G.pink },
				{ num: '03', icon: ICONS.noteCheck(), accent: G.orange }
			]
		}),
	'poll-live-results': () => {
		let out = card(110, 116, 560, 356, 28);
		out += line(152, 164, 420, 164, 'rgba(255,255,255,0.45)', 10);
		out += circle(606, 158, 10, G.orange) + circle(606, 158, 20, 'none', 'stroke="rgba(249,115,22,0.4)" stroke-width="2"');
		const rows = [
			{ y: 214, w: 360, fill: 'url(#grad)', label: '62%' },
			{ y: 286, w: 270, fill: G.pink, label: '45%' },
			{ y: 358, w: 182, fill: G.orange, label: '31%' },
			{ y: 430, w: 108, fill: 'rgba(255,255,255,0.25)', label: '18%' }
		];
		for (const [index, row] of rows.entries()) {
			out += rect(152, row.y - 28, 476, 52, 26, G.panel2, 'stroke="rgba(255,255,255,0.1)" stroke-width="1.5"');
			out += rect(158, row.y - 22, row.w, 40, 20, row.fill);
			if (index === 0) out += circle(188, row.y - 2, 15, G.dark) + check(188, row.y - 2, G.light, 0.95);
			out += `<text x="608" y="${row.y + 8}" text-anchor="end" font-family="${FONT}" font-size="22" font-weight="800" fill="${index === 0 ? G.light : G.muted}">${row.label}</text>`;
		}
		out += `<g transform="translate(890 260) scale(1.05)">${ICONS.poll()}</g>`;
		out += `<g transform="translate(890 416) scale(0.62)">${ICONS.sparkle()}</g>`;
		out += card(760, 116, 330, 356, 28, 'rgba(167,139,250,0.07)', 'rgba(167,139,250,0.3)');
		return out;
	},
	'editor-blocks-layout': () => {
		let out = card(330, 108, 540, 378, 28);
		out += circle(366, 138, 6, G.pink) + circle(386, 138, 6, G.amber) + circle(406, 138, 6, G.violet);
		out += line(360, 180, 840, 180, 'rgba(255,255,255,0.1)', 2);
		// two columns
		out += card(362, 202, 228, 120, 16, 'rgba(167,139,250,0.14)', 'rgba(167,139,250,0.45)');
		out += line(384, 228, 540, 228, G.violet, 7) + line(384, 254, 560, 254, 'rgba(255,255,255,0.3)', 6) + line(384, 278, 520, 278, 'rgba(255,255,255,0.2)', 6) + line(384, 300, 500, 300, 'rgba(255,255,255,0.2)', 6);
		out += card(608, 202, 228, 120, 16, 'rgba(249,115,22,0.12)', 'rgba(249,115,22,0.45)');
		out += line(630, 228, 780, 228, G.orange, 7) + line(630, 254, 806, 254, 'rgba(255,255,255,0.3)', 6) + line(630, 278, 760, 278, 'rgba(255,255,255,0.2)', 6) + line(630, 300, 730, 300, 'rgba(255,255,255,0.2)', 6);
		// collapsible
		out += card(362, 340, 474, 46, 14, G.panel2, 'rgba(255,255,255,0.12)');
		out += `<path d="M 386 356 L 398 368 L 410 356" fill="none" stroke="${G.violet}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
		out += line(432, 363, 700, 363, 'rgba(255,255,255,0.4)', 7);
		out += rect(764, 352, 52, 20, 10, 'rgba(167,139,250,0.4)');
		// page break
		out += `<line x1="362" y1="428" x2="836" y2="428" stroke="${G.pink}" stroke-width="3" stroke-dasharray="10 10" stroke-linecap="round"/>`;
		out += rect(536, 414, 100, 28, 14, G.dark, `stroke="${G.pink}" stroke-width="2"`) + line(558, 428, 614, 428, G.pink, 6);
		// side badges with connector lines
		const badges = [
			{ x: 196, y: 260, n: '1', color: G.violet },
			{ x: 196, y: 360, n: '2', color: G.violet },
			{ x: 916, y: 428, n: '3', color: G.pink }
		];
		for (const badge of badges) {
			out += line(badge.x + (badge.x < 600 ? 34 : -34), badge.y, badge.x < 600 ? 352 : 850, badge.y, 'rgba(255,255,255,0.2)', 2.5);
			out += circle(badge.x, badge.y, 26, G.panel2, `stroke="${badge.color}" stroke-width="3"`);
			out += `<text x="${badge.x}" y="${badge.y + 10}" text-anchor="middle" font-family="${FONT}" font-size="26" font-weight="800" fill="${badge.color}">${badge.n}</text>`;
		}
		out += `<text x="196" y="188" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="700" letter-spacing="2" fill="${G.muted}">01 · 02 · 03</text>`;
		return out;
	},
	'code-math-embed': () => {
		let out = '';
		// code panel
		out += card(80, 120, 330, 350, 28);
		out += `<text x="112" y="168" font-family="${FONT}" font-size="26" font-weight="800" fill="${G.violet}">{ }</text>`;
		const codeColors = [G.violet, G.light, G.orange, G.pink, G.light];
		const codeWidths = [130, 210, 96, 170, 120];
		codeColors.forEach((color, index) => {
			out += `<text x="112" y="${206 + index * 40}" font-family="${FONT}" font-size="17" font-weight="600" fill="${G.muted}">${index + 1}</text>`;
			out += line(140, 200 + index * 40, 140 + codeWidths[index], 200 + index * 40, color, 11, index === 1 || index === 4 ? 0.85 : 0.62);
		});
		// math panel
		out += card(435, 120, 330, 350, 28, 'rgba(167,139,250,0.08)', 'rgba(167,139,250,0.35)');
		out += `<text x="600" y="206" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="700" letter-spacing="3" fill="${G.violet}">KATEX</text>`;
		out += `<g transform="translate(600 280) scale(1.05)">${ICONS.formula()}</g>`;
		out += line(488, 356, 712, 356, 'rgba(255,255,255,0.14)', 3);
		out += `<text x="600" y="410" text-anchor="middle" font-family="'Cambria Math', Georgia, serif" font-size="34" fill="${G.muted}">∑ ∫ √ π ∞</text>`;
		// embed panel
		out += card(790, 120, 330, 350, 28, 'rgba(249,115,22,0.07)', 'rgba(249,115,22,0.32)');
		out += `<g transform="translate(955 232) scale(1.15)">${ICONS.play()}</g>`;
		out += card(836, 334, 238, 92, 18, G.panel2, 'rgba(255,255,255,0.12)');
		out += `<text x="866" y="392" font-family="${FONT}" font-size="36" font-weight="800" fill="${G.light}">X</text>`;
		out += line(912, 370, 1044, 370, 'rgba(255,255,255,0.4)', 7) + line(912, 392, 1012, 392, 'rgba(255,255,255,0.24)', 7);
		return out;
	},
	'import-flow': () => {
		let out = '';
		const docs = [
			{ label: 'PDF', color: G.pink, y: 124, x: 100 },
			{ label: 'DOCX', color: G.violet, y: 232, x: 150 },
			{ label: 'TXT', color: G.amber, y: 344, x: 104 },
			{ label: 'MD', color: G.orange, y: 440, x: 156 }
		];
		for (const doc of docs) {
			out += card(doc.x, doc.y, 148, 86, 18, G.panel2, 'rgba(255,255,255,0.14)');
			out += `<text x="${doc.x + 74}" y="${doc.y + 52}" text-anchor="middle" font-family="${FONT}" font-size="24" font-weight="800" fill="${doc.color}">${doc.label}</text>`;
		}
		out += `<g transform="translate(390 300) scale(0.9)">${ICONS.scan()}</g>`;
		out += `<g transform="translate(512 300) scale(1.0)">${ICONS.arrow()}</g>`;
		out += rect(592, 262, 112, 46, 23, 'rgba(167,139,250,0.16)', 'stroke="rgba(167,139,250,0.45)" stroke-width="1.5"') + `<text x="648" y="292" text-anchor="middle" font-family="${FONT}" font-size="20" font-weight="800" fill="${G.violet}">OCR</text>`;
		out += card(742, 128, 376, 336, 28);
		out += circle(782, 162, 6, G.pink) + circle(802, 162, 6, G.amber) + circle(822, 162, 6, G.violet);
		out += line(774, 206, 1020, 206, 'rgba(255,255,255,0.5)', 10);
		out += card(774, 232, 144, 76, 14, 'rgba(167,139,250,0.16)', 'rgba(167,139,250,0.45)');
		out += line(794, 256, 884, 256, G.violet, 7) + line(794, 278, 858, 278, 'rgba(255,255,255,0.3)', 6);
		out += card(936, 232, 144, 76, 14, 'rgba(249,115,22,0.14)', 'rgba(249,115,22,0.42)');
		out += line(956, 256, 1044, 256, G.orange, 7) + line(956, 278, 1018, 278, 'rgba(255,255,255,0.3)', 6);
		out += line(774, 342, 1060, 342, 'rgba(255,255,255,0.32)', 8) + line(774, 370, 1010, 370, 'rgba(255,255,255,0.2)', 8) + line(774, 398, 1040, 398, 'rgba(255,255,255,0.2)', 8) + line(774, 426, 934, 426, 'rgba(255,255,255,0.2)', 8);
		out += `<g transform="translate(1066 444) scale(0.42)">${ICONS.sparkle()}</g>`;
		return out;
	},
	'folders-tabs-pins': () => {
		let out = '';
		// tabs bar
		out += card(80, 112, 1040, 74, 22, G.panel2, 'rgba(255,255,255,0.14)');
		out += card(96, 122, 230, 56, 16, 'rgba(167,139,250,0.24)', 'rgba(167,139,250,0.4)');
		out += line(122, 150, 250, 150, G.violet, 8);
		for (let i = 0; i < 3; i += 1) {
			out += card(344 + i * 150, 130, 132, 40, 13, 'rgba(255,255,255,0.05)');
			out += line(364 + i * 150, 150, 448 + i * 150, 150, 'rgba(255,255,255,0.22)', 6);
		}
		out += `<g transform="translate(1050 148) scale(0.3)">${ICONS.pin()}</g>`;
		// folder tree
		out += card(80, 216, 330, 288, 26);
		out += `<g transform="translate(178 286) scale(0.48)">${ICONS.folder()}</g>`;
		for (let i = 0; i < 3; i += 1) {
			out += `<path d="M 122 ${352 + i * 44} L 142 ${352 + i * 44} L 142 ${372 + i * 44} L 122 ${372 + i * 44} Z" fill="none" stroke="${i === 0 ? G.orange : 'rgba(255,255,255,0.35)'}" stroke-width="3" transform="rotate(-4 132 ${360 + i * 44})"/>`;
			out += line(166, 362 + i * 44, 340 - i * 26, 362 + i * 44, i === 0 ? G.orange : 'rgba(255,255,255,0.3)', 7);
		}
		// pinned notes list
		out += card(438, 216, 682, 288, 26, 'rgba(167,139,250,0.06)', 'rgba(167,139,250,0.28)');
		const notes = [
			{ y: 244, pinned: true, accent: G.violet },
			{ y: 330, pinned: false, accent: 'rgba(255,255,255,0.3)' },
			{ y: 416, pinned: false, accent: 'rgba(255,255,255,0.3)' }
		];
		for (const note of notes) {
			out += card(470, note.y, 618, 66, 16, G.panel2, note.pinned ? 'rgba(167,139,250,0.5)' : 'rgba(255,255,255,0.1)');
			out += circle(502, note.y + 33, 8, note.pinned ? G.violet : 'rgba(255,255,255,0.25)');
			out += line(526, note.y + 26, 860, note.y + 26, note.pinned ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.32)', 8);
			out += line(526, note.y + 46, 760, note.y + 46, 'rgba(255,255,255,0.18)', 6);
			if (note.pinned) out += `<g transform="translate(1050 ${note.y + 33}) scale(0.24)">${ICONS.pin()}</g>`;
		}
		return out;
	},
	'share-link-controls': () => {
		let out = '';
		out += card(360, 240, 480, 120, 60, 'rgba(167,139,250,0.14)', 'url(#grad)', 2.5);
		out += `<g transform="translate(444 300) scale(0.5)">${ICONS.link()}</g>`;
		out += line(516, 300, 744, 300, 'rgba(255,255,255,0.5)', 11);
		out += rect(764, 270, 56, 60, 14, G.panel2, 'stroke="rgba(255,255,255,0.18)" stroke-width="1.5"');
		const corners = [
			{ x: 190, y: 190, icon: ICONS.lock(), label: 'password', color: G.violet, lx: 310, ly: 300 },
			{ x: 1010, y: 190, icon: ICONS.clock(), label: 'expiry', color: G.orange, lx: 890, ly: 300 },
			{ x: 190, y: 420, icon: ICONS.qr(), label: 'qr', color: G.pink, lx: 310, ly: 300 },
			{ x: 1010, y: 420, icon: ICONS.eye(), label: 'view/edit', color: G.amber, lx: 890, ly: 360 }
		];
		for (const corner of corners) {
			out += `<line x1="${corner.x}" y1="${corner.y}" x2="${corner.x < 600 ? 360 : 840}" y2="${corner.y < 300 ? 270 : 340}" stroke="rgba(255,255,255,0.16)" stroke-width="2.5" stroke-dasharray="7 7"/>`;
		}
		// lock top-left
		out += card(112, 112, 156, 156, 28, G.panel2, 'rgba(167,139,250,0.45)');
		out += `<g transform="translate(190 190) scale(0.55)">${ICONS.lock()}</g>`;
		// clock top-right
		out += card(932, 112, 156, 156, 28, G.panel2, 'rgba(249,115,22,0.45)');
		out += `<g transform="translate(1010 190) scale(0.5)">${ICONS.clock()}</g>`;
		// QR bottom-left
		out += card(112, 344, 156, 156, 28, G.panel2, 'rgba(236,72,153,0.45)');
		out += `<g transform="translate(190 422) scale(0.56)">${ICONS.qr()}</g>`;
		// eye bottom-right
		out += card(932, 344, 156, 156, 28, G.panel2, 'rgba(253,186,116,0.45)');
		out += `<g transform="translate(1010 422) scale(0.55)">${ICONS.eye()}</g>`;
		out += star4(600, 138, 18, G.amber) + star4(600, 462, 14, G.violet);
		return out;
	},
	'local-to-cloud': () => {
		let out = '';
		out += card(80, 140, 430, 320, 28);
		out += `<g transform="translate(295 270) scale(1.2)">${ICONS.browser()}</g>`;
		out += rect(112, 404, 152, 38, 19, 'rgba(167,139,250,0.18)', 'stroke="rgba(167,139,250,0.45)" stroke-width="1.5"');
		out += `<text x="188" y="429" text-anchor="middle" font-family="${FONT}" font-size="14" font-weight="800" letter-spacing="1.5" fill="${G.violet}">LOCAL</text>`;
		out += `<g transform="translate(600 300) scale(1.1)">${ICONS.arrow()}</g>`;
		out += circle(600, 220, 10, G.amber) + circle(600, 380, 10, G.violet);
		out += card(740, 140, 380, 320, 28, 'rgba(167,139,250,0.07)', 'rgba(167,139,250,0.32)');
		out += `<g transform="translate(894 250) scale(1.05)">${ICONS.cloud()}</g>`;
		out += `<g transform="translate(1016 360) scale(0.52)">${ICONS.shield()}</g>`;
		out += rect(774, 404, 172, 38, 19, 'rgba(249,115,22,0.18)', 'stroke="rgba(249,115,22,0.45)" stroke-width="1.5"');
		out += `<text x="860" y="429" text-anchor="middle" font-family="${FONT}" font-size="14" font-weight="800" letter-spacing="1.5" fill="${G.orange}">SYNCED</text>`;
		out += `<text x="600" y="498" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="700" letter-spacing="2.5" fill="${G.muted}">DEVICE · CLOUD · ENCRYPTED AT REST</text>`;
		return out;
	},
	'free-premium-split': () => {
		let out = '';
		out += card(100, 112, 460, 382, 28);
		out += `<text x="330" y="160" text-anchor="middle" font-family="${FONT}" font-size="18" font-weight="800" letter-spacing="4" fill="${G.muted}">FREE</text>`;
		out += `<text x="330" y="248" text-anchor="middle" font-family="${FONT}" font-size="76" font-weight="800" letter-spacing="-4" fill="${G.light}">$0</text>`;
		const freeItems = [260, 300, 340];
		freeItems.forEach((_, index) => {
			const y = 304 + index * 48;
			out += `<g transform="translate(166 ${y}) scale(0.55)">${ICONS.tick()}</g>`;
			out += line(206, y, 486 - index * 46, y, 'rgba(255,255,255,0.34)', 8);
		});
		out += card(640, 92, 460, 422, 28, 'rgba(167,139,250,0.11)', 'url(#grad)', 3);
		out += `<text x="870" y="142" text-anchor="middle" font-family="${FONT}" font-size="17" font-weight="800" letter-spacing="3.5" fill="${G.violet}">PREMIUM</text>`;
		out += `<text x="870" y="222" text-anchor="middle" font-family="${FONT}" font-size="64" font-weight="800" letter-spacing="-3" fill="${G.light}">$39.99</text>`;
		out += `<text x="870" y="254" text-anchor="middle" font-family="${FONT}" font-size="17" font-weight="600" fill="${G.muted}">per year</text>`;
		const tiles = [
			{ x: 684, y: 288, icon: ICONS.folder(), c: G.orange },
			{ x: 796, y: 288, icon: ICONS.image(), c: G.pink },
			{ x: 908, y: 288, icon: ICONS.table(), c: G.violet },
			{ x: 684, y: 396, icon: ICONS.poll(), c: G.amber },
			{ x: 796, y: 396, icon: ICONS.palette(), c: G.pink },
			{ x: 908, y: 396, icon: ICONS.calendar(), c: G.violet }
		];
		for (const tile of tiles) {
			out += card(tile.x, tile.y, 92, 86, 18, G.panel2, 'rgba(255,255,255,0.12)');
			out += `<g transform="translate(${tile.x + 46} ${tile.y + 43}) scale(0.3)">${tile.icon}</g>`;
		}
		out += star4(1060, 128, 20, G.amber);
		return out;
	},
	'themes-palette': () => {
		let out = '';
		// three theme cards fanned
		out += `<g transform="rotate(-8 350 310)">${card(170, 160, 250, 300, 26, '#f4f4f6')}${line(206, 214, 352, 214, '#17171c', 9)}${line(206, 248, 322, 248, 'rgba(23,23,28,0.45)', 8)}${line(206, 280, 340, 280, 'rgba(23,23,28,0.3)', 8)}${rect(206, 330, 120, 38, 19, '#a78bfa')}</g>`;
		out += card(470, 132, 260, 336, 26, '#1a1a22', 'rgba(255,255,255,0.2)');
		out += `<text x="600" y="194" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="800" letter-spacing="3" fill="${G.muted}">DARK</text>`;
		out += line(512, 240, 694, 240, 'rgba(255,255,255,0.55)', 9) + line(512, 274, 658, 274, 'rgba(255,255,255,0.3)', 8) + line(512, 304, 676, 304, 'rgba(255,255,255,0.22)', 8);
		out += rect(512, 348, 156, 44, 22, 'url(#grad)');
		out += `<g transform="rotate(8 850 310)">${card(760, 160, 260, 300, 26, 'rgba(167,139,250,0.16)', 'rgba(167,139,250,0.5)')}${line(800, 216, 976, 216, G.violet, 9)}${line(800, 250, 940, 250, G.pink, 8)}${line(800, 282, 966, 282, G.orange, 8)}${circle(900, 360, 44, 'none', 'stroke="url(#grad)" stroke-width="12"')}${circle(900, 334, 11, G.violet)}${circle(928, 366, 11, G.pink)}${circle(886, 386, 11, G.orange)}</g>`;
		out += `<g transform="translate(1080 210) scale(0.72)">${ICONS.palette()}</g>`;
		out += `<g transform="translate(120 210) scale(0.46)">${ICONS.sparkle()}</g>`;
		return out;
	}
};

function frame(body) {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<defs>
		<linearGradient id="bar1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
		<linearGradient id="bar2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#f43f5e"/></linearGradient>
		<linearGradient id="grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="0.55" stop-color="#ec4899"/><stop offset="1" stop-color="#f97316"/></linearGradient>
		<radialGradient id="glowv" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8b5cf6" stop-opacity="0.32"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>
		<radialGradient id="glowo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f97316" stop-opacity="0.2"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>
		<pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1"/></pattern>
	</defs>
	<rect width="${W}" height="${H}" fill="#0e0e13"/>
	<rect width="${W}" height="${H}" fill="url(#grid)"/>
	<ellipse cx="150" cy="60" rx="460" ry="330" fill="url(#glowv)" opacity="0.55"/>
	<ellipse cx="1080" cy="560" rx="420" ry="300" fill="url(#glowo)" opacity="0.6"/>
	<g transform="translate(52 38) scale(1.02)">
		<rect x="4.5" y="3" width="8" height="22" rx="4" fill="url(#bar1)"/>
		<rect x="16.5" y="7" width="8" height="18" rx="4" fill="url(#bar2)"/>
		<text x="34" y="19.5" font-family="${FONT}" font-size="17" font-weight="700" letter-spacing="-0.4" fill="#f4f4f6">Rawsto</text>
	</g>
	<text x="1148" y="66" text-anchor="end" font-family="${FONT}" font-size="14" font-weight="600" letter-spacing="3.5" fill="#7b7b89">RAWSTO BLOG</text>
	<line x1="52" y1="546" x2="1148" y2="546" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
	<text x="52" y="574" font-family="${FONT}" font-size="15" font-weight="500" fill="#7b7b89">blog.rawsto.co</text>
	<text x="1148" y="574" text-anchor="end" font-family="${FONT}" font-size="15" font-weight="500" fill="#7b7b89">Rawsto Blog</text>
	${body}
</svg>`;
}

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const outDir = path.resolve(process.cwd(), 'public', 'images', 'blog');
await mkdir(outDir, { recursive: true });
let count = 0;
for (const [name, build] of Object.entries(SCENES)) {
	if (only && name !== only) continue;
	const outPath = path.join(outDir, `${name}.png`);
	await sharp(Buffer.from(frame(build()))).png({ compressionLevel: 9 }).toFile(outPath);
	count += 1;
	console.log(`graphic: public/images/blog/${name}.png`);
}
console.log(`\nGenerated ${count} supporting graphic(s).`);
