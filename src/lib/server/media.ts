// Media upload validation: MIME is derived from magic bytes, not from the filename or the
// client-provided Content-Type header. Only raster images are allowed (no SVG/HTML uploads).

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export type SniffedImage = { mime: string; ext: string };

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_SIG = [0xff, 0xd8, 0xff];
const GIF_SIG = [0x47, 0x49, 0x46, 0x38];

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
	if (bytes.length < signature.length) return false;
	return signature.every((value, index) => bytes[index] === value);
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
	return String.fromCharCode(...bytes.slice(start, start + length));
}

/** Detect the real image type from the first bytes of the file. */
export function sniffImage(bytes: Uint8Array): SniffedImage | null {
	if (startsWith(bytes, PNG_SIG)) return { mime: 'image/png', ext: 'png' };
	if (startsWith(bytes, JPEG_SIG)) return { mime: 'image/jpeg', ext: 'jpg' };
	if (startsWith(bytes, GIF_SIG)) return { mime: 'image/gif', ext: 'gif' };
	if (bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
		return { mime: 'image/webp', ext: 'webp' };
	}
	if (bytes.length >= 12 && ascii(bytes, 4, 4) === 'ftyp') {
		const brand = ascii(bytes, 8, 4);
		if (brand === 'avif' || brand === 'avis') return { mime: 'image/avif', ext: 'avif' };
	}
	return null;
}

export const MEDIA_OBJECT_KEY_PATTERN =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif|avif)$/i;

export function mediaPublicUrl(objectKey: string): string {
	return `/media/${objectKey}`;
}

export function parseDimension(value: FormDataEntryValue | null): number | null {
	if (typeof value !== 'string') return null;
	const parsed = Number.parseInt(value, 10);
	return Number.isFinite(parsed) && parsed > 0 && parsed <= 20000 ? parsed : null;
}
