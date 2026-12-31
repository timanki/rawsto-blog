// Generates the raster brand assets for blog.rawsto.co: /og.png and /logo.png.
// Usage: node scripts/generate-assets.mjs  (or: npm run generate:assets)
// Requires devDependency `sharp`. The SVG sources live inline below so assets stay on-brand.
// Post covers are generated separately with scripts/generate-comparison-cover.mjs.
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const publicDir = path.join(root, 'public');

const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

function sharedDefs() {
	return `
	<defs>
		<linearGradient id="bar1" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#8b5cf6"/>
			<stop offset="1" stop-color="#ec4899"/>
		</linearGradient>
		<linearGradient id="bar2" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f97316"/>
			<stop offset="1" stop-color="#f43f5e"/>
		</linearGradient>
		<radialGradient id="glowv" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#8b5cf6" stop-opacity="0.42"/>
			<stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/>
		</radialGradient>
		<radialGradient id="glowo" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#f97316" stop-opacity="0.3"/>
			<stop offset="1" stop-color="#f97316" stop-opacity="0"/>
		</radialGradient>
		<pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
			<path d="M 80 0 L 0 0 0 80" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="1"/>
		</pattern>
	</defs>`;
}

function ogSvg() {
	const W = 1200;
	const H = 630;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	${sharedDefs()}
	<rect width="${W}" height="${H}" fill="#0a0a0d"/>
	<rect width="${W}" height="${H}" fill="url(#grid)"/>
	<ellipse cx="140" cy="40" rx="560" ry="420" fill="url(#glowv)" opacity="0.6"/>
	<ellipse cx="1120" cy="640" rx="520" ry="400" fill="url(#glowo)" opacity="0.65"/>

	<g transform="translate(72 66) scale(2.1)">
		<rect x="4.5" y="3" width="8" height="22" rx="4" fill="url(#bar1)"/>
		<rect x="16.5" y="7" width="8" height="18" rx="4" fill="url(#bar2)"/>
		<text x="34" y="20" font-family="${FONT}" font-size="17" font-weight="700" letter-spacing="-0.4" fill="#f4f4f6">Rawsto</text>
	</g>
	<text x="1128" y="112" text-anchor="end" font-family="${FONT}" font-size="18" font-weight="600" letter-spacing="4" fill="#7b7b89">RAWSTO BLOG</text>

	<text x="70" y="322" font-family="${FONT}" font-size="94" font-weight="700" letter-spacing="-3" fill="#f4f4f6">Rawsto Blog</text>
	<text x="72" y="384" font-family="${FONT}" font-size="30" font-weight="400" fill="#a9a9b6">Practical posts for taking, organizing, and sharing notes.</text>

	<rect x="72" y="446" width="212" height="54" rx="27" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
	<text x="178" y="481" text-anchor="middle" font-family="${FONT}" font-size="21" font-weight="600" fill="#f4f4f6">blog.rawsto.co</text>

	<line x1="72" y1="562" x2="1128" y2="562" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
	<text x="72" y="598" font-family="${FONT}" font-size="19" font-weight="500" fill="#7b7b89">Take · Organize · Share</text>
	<text x="1128" y="598" text-anchor="end" font-family="${FONT}" font-size="19" font-weight="500" fill="#7b7b89">rawsto.co</text>

	<g transform="rotate(-8 1030 380)">
		<rect x="960" y="120" width="92" height="430" rx="46" fill="url(#bar1)" opacity="0.9"/>
		<rect x="1076" y="216" width="92" height="334" rx="46" fill="url(#bar2)" opacity="0.9"/>
	</g>
</svg>`;
}

function logoSvg() {
	const W = 512;
	const H = 512;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	${sharedDefs()}
	<rect width="${W}" height="${H}" fill="#0e0e13"/>
	<ellipse cx="90" cy="60" rx="300" ry="260" fill="url(#glowv)" opacity="0.6"/>
	<ellipse cx="450" cy="480" rx="280" ry="240" fill="url(#glowo)" opacity="0.55"/>
	<g transform="translate(96 102) scale(11)">
		<rect x="4.5" y="3" width="8" height="22" rx="4" fill="url(#bar1)"/>
		<rect x="16.5" y="7" width="8" height="18" rx="4" fill="url(#bar2)"/>
	</g>
</svg>`;
}

await sharp(Buffer.from(ogSvg())).png({ compressionLevel: 9 }).toFile(path.join(publicDir, 'og.png'));
await sharp(Buffer.from(logoSvg())).png({ compressionLevel: 9 }).toFile(path.join(publicDir, 'logo.png'));

console.log('Generated og.png and logo.png.');
