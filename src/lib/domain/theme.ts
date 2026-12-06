/** App color scheme. Journey Folder MVP is light folder palette. */
export type AppTheme = 'dark' | 'light';

export const DEFAULT_APP_THEME: AppTheme = 'light';

export const THEME_STORAGE_KEY = 'journey-folder.theme';

export const THEME_COOKIE = THEME_STORAGE_KEY;

export const THEME_META_COLORS: Record<AppTheme, string> = {
	dark: '#285A46',
	light: '#EBEFEC'
};

export function parseAppTheme(value: string | null | undefined): AppTheme | null {
	if (value === 'dark' || value === 'light') return value;
	return null;
}

export function resolveInitialTheme(
	stored: string | null | undefined,
	_prefersLight: boolean | null
): AppTheme {
	const parsed = parseAppTheme(stored);
	if (parsed) return parsed;
	return DEFAULT_APP_THEME;
}
