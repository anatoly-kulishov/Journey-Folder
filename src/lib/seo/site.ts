export const SITE_NAME = 'Journey Folder';

/** Public production host when env/request origin is unusable. */
export const CANONICAL_SITE_ORIGIN = 'https://journey-folder.pages.dev';

export const LOGO_IMAGE_PATH = '/icon.svg';

const DEFAULT_OG_IMAGE = '/icon.svg';
export const OG_SQUARE_IMAGE_PATH = '/icon.svg';

const PRERENDER_PLACEHOLDER_HOST = 'sveltekit-prerender';

export function truncateMeta(text: string, max = 160): string {
	const trimmed = text.replace(/\s+/g, ' ').trim();
	if (!trimmed) return '';
	if (trimmed.length <= max) return trimmed;
	return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

export function formatSeoTitle(pageTitle: string): string {
	const trimmed = pageTitle.trim();
	if (!trimmed || trimmed === SITE_NAME) return SITE_NAME;
	if (trimmed.startsWith(`${SITE_NAME} `) || trimmed.startsWith(`${SITE_NAME}·`)) {
		return trimmed;
	}
	return `${trimmed} · ${SITE_NAME}`;
}

export function isUsableSiteOrigin(origin: string): boolean {
	const trimmed = origin.trim().replace(/\/$/, '');
	if (!trimmed) return false;
	let parsed: URL;
	try {
		parsed = new URL(trimmed);
	} catch {
		return false;
	}
	if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
	if (parsed.hostname.toLowerCase() === PRERENDER_PLACEHOLDER_HOST) return false;
	return true;
}

function isProductionBuild(): boolean {
	return process.env.NODE_ENV === 'production';
}

export function configuredSiteOrigin(): string {
	const raw =
		typeof import.meta.env?.PUBLIC_SITE_URL === 'string'
			? import.meta.env.PUBLIC_SITE_URL.trim()
			: '';
	if (!raw) return '';
	const origin = raw.replace(/\/$/, '');
	return isUsableSiteOrigin(origin) ? origin : '';
}

export function resolveSiteOrigin(requestOrigin = ''): string {
	const configured = configuredSiteOrigin();
	if (configured) return configured;
	const cleaned = requestOrigin.trim().replace(/\/$/, '');
	if (isUsableSiteOrigin(cleaned)) return cleaned;
	if (isProductionBuild()) return CANONICAL_SITE_ORIGIN;
	return '';
}

export function absoluteUrl(path: string, requestOrigin = ''): string {
	const origin = resolveSiteOrigin(requestOrigin);
	const normalizedPath = path.startsWith('/') ? path : `/${path}`;
	if (!origin) return normalizedPath;
	return `${origin}${normalizedPath}`;
}

export function defaultOgImage(requestOrigin = ''): string {
	return absoluteUrl(DEFAULT_OG_IMAGE, requestOrigin);
}

export function squareOgImage(requestOrigin = ''): string {
	return absoluteUrl(OG_SQUARE_IMAGE_PATH, requestOrigin);
}
