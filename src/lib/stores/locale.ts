import { browser } from '$app/environment';
import {
	LOCALE_STORAGE_KEY,
	detectBrowserLocale,
	isAppLocale,
	syncLocaleCookie,
	type AppLocale
} from '$lib/i18n/locale';
import { derived, writable } from 'svelte/store';

function bootLocale(): AppLocale {
	if (!browser) return 'ru';
	try {
		const fromDom = document.documentElement.dataset.locale;
		if (fromDom && isAppLocale(fromDom)) return fromDom;
		const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
		if (raw && isAppLocale(raw)) return raw;
		const detected = detectBrowserLocale();
		localStorage.setItem(LOCALE_STORAGE_KEY, detected);
		syncLocaleCookie(detected);
		return detected;
	} catch {
		return detectBrowserLocale();
	}
}

export function applyDocumentLang(locale: AppLocale) {
	if (!browser) return;
	document.documentElement.lang = locale;
	document.documentElement.dataset.locale = locale;
}

const preferred = writable<AppLocale>(bootLocale());

export const resolvedLocale = derived(preferred, ($preferred) => $preferred);

export function setPreferredLocale(locale: AppLocale) {
	preferred.set(locale);
	if (!browser) return;
	try {
		localStorage.setItem(LOCALE_STORAGE_KEY, locale);
		syncLocaleCookie(locale);
		applyDocumentLang(locale);
	} catch {
		/* ignore */
	}
}
