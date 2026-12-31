// Seeds the D1 database with the 5 UI languages, one admin user and default settings.
// Post content is intentionally NOT seeded (the blog starts empty; add content via /admin).
//
// Usage:
//   node scripts/seed.mjs [--local|--remote]
// Credentials come from env or .dev.vars (ADMIN_EMAIL, ADMIN_PASSWORD, optional ADMIN_NAME).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv.includes('--remote') ? '--remote' : '--local';

function loadDevVars() {
	const file = path.join(root, '.dev.vars');
	if (!existsSync(file)) return {};
	const vars = {};
	for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eq = trimmed.indexOf('=');
		if (eq === -1) continue;
		const key = trimmed.slice(0, eq).trim();
		let value = trimmed.slice(eq + 1).trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		vars[key] = value;
	}
	return vars;
}

const devVars = loadDevVars();
const adminEmail = (process.env.ADMIN_EMAIL || devVars.ADMIN_EMAIL || '').trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || devVars.ADMIN_PASSWORD || '';
const adminName = (process.env.ADMIN_NAME || devVars.ADMIN_NAME || 'Admin').trim() || 'Admin';

if (!adminEmail || !adminEmail.includes('@')) {
	console.error('ADMIN_EMAIL is required (set it in .dev.vars or the environment).');
	process.exit(1);
}
if (adminPassword.length < 10 || !/[a-zA-Z]/.test(adminPassword) || !/[0-9]/.test(adminPassword)) {
	console.error(
		'ADMIN_PASSWORD must be at least 10 characters and include at least one letter and one number.'
	);
	process.exit(1);
}

// Same format/hash as src/lib/auth.ts (PBKDF2-SHA256, 100k iterations).
const ITERATIONS = 100_000;
const encoder = new TextEncoder();
function toBase64(bytes) {
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}
async function hashPassword(password) {
	const salt = new Uint8Array(16);
	crypto.getRandomValues(salt);
	const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
		'deriveBits'
	]);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
		key,
		256
	);
	return `pbkdf2_sha256$${ITERATIONS}$${toBase64(salt)}$${toBase64(new Uint8Array(bits))}`;
}

const sqlString = (value) => `'${String(value).replace(/'/g, "''")}'`;

const languages = [
	['lang_en', 'en', 'English', 'English', 1],
	['lang_es', 'es', 'Spanish', 'Español', 0],
	['lang_hi', 'hi', 'Hindi', 'हिन्दी', 0],
	['lang_zh', 'zh', 'Chinese (Simplified)', '简体中文', 0],
	['lang_id', 'id', 'Indonesian', 'Bahasa Indonesia', 0]
];

const now = Date.now();
const passwordHash = await hashPassword(adminPassword);
const userId = crypto.randomUUID();

const languageValues = languages
	.map(
		([id, code, name, nativeName, isDefault], index) =>
			`(${[id, code, name, nativeName, isDefault, 1, now + index, now + index].map((v) => (typeof v === 'number' ? v : sqlString(v))).join(', ')})`
	)
	.join(',\n  ');

const sql = `-- Seed languages, admin user and default settings (idempotent).
INSERT INTO languages (id, code, name, native_name, is_default, is_active, created_at, updated_at)
VALUES
  ${languageValues}
ON CONFLICT(code) DO UPDATE SET
  name = excluded.name,
  native_name = excluded.native_name,
  is_default = excluded.is_default,
  updated_at = excluded.updated_at;

INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at)
VALUES (${sqlString(userId)}, ${sqlString(adminName)}, ${sqlString(adminEmail)}, ${sqlString(passwordHash)}, 'admin', 1, ${now}, ${now})
ON CONFLICT(email) DO UPDATE SET
  name = excluded.name,
  password_hash = excluded.password_hash,
  role = 'admin',
  is_active = 1,
  updated_at = excluded.updated_at;

INSERT INTO settings (key, value, updated_at) VALUES
  ('site_name', 'Rawsto Blog', ${now}),
  ('site_description', 'Practical posts for taking, organizing, and sharing notes in Rawsto.', ${now}),
  ('default_seo_title', '', ${now}),
  ('default_seo_description', '', ${now}),
  ('posts_per_page', '10', ${now})
ON CONFLICT(key) DO NOTHING;
`;

const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'rawsto-seed-'));
const sqlFile = path.join(tmpDir, 'seed.sql');
writeFileSync(sqlFile, sql, 'utf8');

const wranglerBin = path.join(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
try {
	execFileSync(
		process.execPath,
		[wranglerBin, 'd1', 'execute', 'rawsto-blog-db', mode, `--file=${sqlFile}`, '-y'],
		{ cwd: root, stdio: 'inherit' }
	);
	console.log(`\nSeed complete (${mode}): languages en/es/hi/zh/id, admin ${adminEmail}, default settings.`);
} finally {
	rmSync(tmpDir, { recursive: true, force: true });
}
