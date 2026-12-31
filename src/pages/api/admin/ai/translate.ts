import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { guardAdminMutation } from '../../../../lib/auth';
import { findTranslationModel } from '../../../../lib/ai/models';
import { translatePost, TranslateError } from '../../../../lib/server/ai-translate';
import { aiTranslateInputSchema, firstIssue } from '../../../../lib/validation';

// AI translation proxy. Admin session + CSRF are checked by the existing auth gate (middleware +
// guardAdminMutation); the post text itself is sent by the browser and never loaded from D1 here.
// The OpenRouter API key stays server-side and is only used in the Authorization header.

type AiEnv = {
	OPENROUTER_API_KEY?: string;
	OPENROUTER_API_URL?: string;
};

function jsonResponse(data: unknown, status = 200): Response {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json; charset=utf-8' }
	});
}

function resolveOpenRouterUrl(value: string | undefined): string | undefined {
	const trimmed = (value ?? '').trim();
	if (!trimmed) return undefined;
	try {
		const url = new URL(trimmed);
		if (url.protocol === 'http:' || url.protocol === 'https:') return trimmed;
	} catch {
		/* invalid override ignored */
	}
	return undefined;
}

export const POST: APIRoute = async (context) => {
	const guard = await guardAdminMutation(context);
	if (!guard.ok) return guard.response;

	const contentLength = Number(context.request.headers.get('content-length') || '0');
	if (Number.isFinite(contentLength) && contentLength > 400_000) {
		return jsonResponse(
			{ error: 'Request body is too large to translate in one request.', code: 'payload_too_large' },
			413
		);
	}

	let raw: unknown;
	try {
		raw = await context.request.json();
	} catch {
		return jsonResponse({ error: 'Invalid JSON body.', code: 'bad_request' }, 400);
	}

	const parsed = aiTranslateInputSchema.safeParse(raw);
	if (!parsed.success) {
		return jsonResponse({ error: firstIssue(parsed.error), code: 'bad_request' }, 400);
	}
	const input = parsed.data;
	if (input.sourceLocale === input.targetLocale) {
		return jsonResponse(
			{ error: 'Source and target language must be different.', code: 'bad_request' },
			400
		);
	}
	const model = findTranslationModel(input.model);
	if (!model) {
		return jsonResponse(
			{ error: 'The selected AI model is not supported.', code: 'unknown_model' },
			400
		);
	}

	const aiEnv = env as typeof env & AiEnv;
	const apiKey = (aiEnv.OPENROUTER_API_KEY ?? '').trim();
	if (!apiKey) {
		return jsonResponse(
			{
				error: 'AI translation is not configured on the server. Add OPENROUTER_API_KEY to the environment.',
				code: 'not_configured'
			},
			503
		);
	}

	try {
		const result = await translatePost(input, {
			apiKey,
			baseUrl: resolveOpenRouterUrl(aiEnv.OPENROUTER_API_URL),
			signal: context.request.signal
		});
		return jsonResponse({ ok: true, ...result });
	} catch (error) {
		if (error instanceof TranslateError) {
			if (error.code !== 'aborted') {
				console.warn(
					`[ai/translate] failed code=${error.code} model=${model.id} target=${input.targetLocale}`
				);
			}
			return jsonResponse({ error: error.message, code: error.code }, error.httpStatus);
		}
		console.error('[ai/translate] unexpected failure', model.id, input.targetLocale);
		return jsonResponse(
			{ error: 'Translation failed unexpectedly. Try again or choose another model.', code: 'internal_error' },
			500
		);
	}
};
