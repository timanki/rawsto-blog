// Typed message loader shared by blog components. The JSON dictionaries live in
// src/i18n/messages/ and are intentionally framework-agnostic so rawsto.co can reuse the
// same files (namespaces: common, nav, footer, home, cta, posts, category, post, errors).
import en from './messages/en.json';
import es from './messages/es.json';
import hi from './messages/hi.json';
import zh from './messages/zh.json';
import id from './messages/id.json';
import { DEFAULT_LOCALE, LOCALE_CODES, type LocaleCode } from './locales';

export type Messages = typeof en;

const DICTIONARIES: Record<LocaleCode, Messages> = {
	en,
	es: es as Messages,
	hi: hi as Messages,
	zh: zh as Messages,
	id: id as Messages
};

export function getMessages(locale: LocaleCode = DEFAULT_LOCALE): Messages {
	return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export type MessageVars = Record<string, string | number>;

/** Replace {name} placeholders in a message template. Unknown placeholders stay untouched. */
export function formatMessage(template: string, vars: MessageVars = {}): string {
	return template.replace(/\{(\w+)\}/g, (match, name: string) =>
		Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
	);
}

/** Split a template around a single placeholder (used to wrap the search query span). */
export function splitMessage(template: string, name: string): [string, string] {
	const token = `{${name}}`;
	const index = template.indexOf(token);
	if (index === -1) return [template, ''];
	return [template.slice(0, index), template.slice(index + token.length)];
}

export { LOCALE_CODES, DEFAULT_LOCALE };
export type { LocaleCode };
