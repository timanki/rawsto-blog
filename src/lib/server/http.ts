import type { APIContext } from 'astro';

/** Build a 303 redirect with optional query params (undefined/empty values skipped). */
export function redirectWith(
	to: string,
	params: Record<string, string | undefined> = {},
	hash = ''
): Response {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined && value !== '') search.set(key, value);
	}
	const qs = search.toString();
	const location = `${to}${qs ? `?${qs}` : ''}${hash ? `#${hash}` : ''}`;
	return new Response(null, { status: 303, headers: { Location: location } });
}

export function redirectSeeOther(location: string): Response {
	return new Response(null, { status: 303, headers: { Location: location } });
}

export async function readForm(context: APIContext): Promise<FormData | null> {
	try {
		return await context.request.formData();
	} catch {
		return null;
	}
}

export function formString(form: FormData, key: string): string {
	const value = form.get(key);
	return typeof value === 'string' ? value : '';
}

export function formStrings(form: FormData, key: string): string[] {
	return form.getAll(key).filter((value): value is string => typeof value === 'string' && value.length > 0);
}

export function errorText(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
	if (error instanceof Error && error.message) return error.message;
	return fallback;
}
