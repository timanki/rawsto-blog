// OpenRouter models available for AI translation in the CMS. Shared by the admin UI (dropdown)
// and the server route (strict allowlist). Keep model IDs in sync with the OpenRouter catalog.

export type AiTranslationModel = {
	/** OpenRouter model slug. */
	id: string;
	/** Friendly label shown in the admin select. */
	label: string;
	/** Short note shown next to the label. */
	note: string;
	/** Upper bound for completion tokens requested from OpenRouter. */
	maxTokens: number;
};

export const AI_TRANSLATION_MODELS = [
	{
		id: 'anthropic/claude-haiku-5.5',
		label: 'Claude Haiku 5.5',
		note: 'Anthropic · default',
		maxTokens: 16_000
	},
	{
		id: 'qwen/qwen4-35b-a3b',
		label: 'Qwen4 35B A3B',
		note: 'Qwen · fast',
		maxTokens: 16_000
	},
	{
		id: 'deepseek/deepseek-v4.1-flash-1214',
		label: 'DeepSeek V4.1 Flash',
		note: 'DeepSeek · fast',
		maxTokens: 16_000
	}
] as const satisfies readonly AiTranslationModel[];

export const DEFAULT_AI_MODEL: string = AI_TRANSLATION_MODELS[0].id;

export function findTranslationModel(id: string): AiTranslationModel | null {
	return AI_TRANSLATION_MODELS.find((model) => model.id === id) ?? null;
}

/** Maximum source HTML size accepted for one translation request. */
export const AI_TRANSLATE_MAX_CONTENT_CHARS = 100_000;
