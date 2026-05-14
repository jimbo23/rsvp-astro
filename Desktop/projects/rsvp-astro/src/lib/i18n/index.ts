import en from './en.json';
import zh from './zh.json';

export type Locale = 'en' | 'zh';
export const locales: Locale[] = ['en', 'zh'];
export const defaultLocale: Locale = 'en';

const messages: Record<Locale, typeof en> = { en, zh };

export function t(locale: Locale, key: string): string {
	const keys = key.split('.');
	let value: unknown = messages[locale];
	for (const k of keys) {
		if (value && typeof value === 'object') {
			value = (value as Record<string, unknown>)[k];
		} else {
			return key;
		}
	}
	return typeof value === 'string' ? value : key;
}

export function getLocaleFromUrl(url: URL): Locale {
	const segments = url.pathname.split('/');
	const locale = segments[1] as Locale;
	if (locales.includes(locale)) return locale;
	return defaultLocale;
}
