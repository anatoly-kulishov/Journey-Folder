/**
 * Journey Folder design tokens (Repdraft token pipeline).
 * Edit here, then `npm run build:tokens`.
 */

export type AppThemeMode = 'dark' | 'light';

export type CoreColorPalette = {
	bg: string;
	panel: string;
	panelRaised: string;
	border: string;
	borderStrong: string;
	text: string;
	muted: string;
	mutedSoft: string;
	secondary: string;
	accent: string;
	accentFill: string;
	accentGradientStart: string;
	accentGradientHoverStart: string;
	accentGradientHoverEnd: string;
	accentInk: string;
	accentText: string;
	accentDim: string;
	danger: string;
	dangerBg: string;
	success: string;
	successBg: string;
	overlayScrim: string;
	xp: string;
	muscle: string;
	chartVolume: string;
};

/** Folder palette - light is the product; dark mirrors it for MVP. */
export const lightColors: CoreColorPalette = {
	bg: '#EBEFEC',
	panel: '#FFFFFF',
	panelRaised: '#E2ECE7',
	border: '#C5D0C8',
	borderStrong: '#182620',
	text: '#182620',
	muted: '#52635A',
	mutedSoft: '#6A7A72',
	secondary: '#285A46',
	accent: '#285A46',
	accentFill: '#285A46',
	accentGradientStart: '#2F6B52',
	accentGradientHoverStart: '#1E4636',
	accentGradientHoverEnd: '#285A46',
	accentInk: '#FFFFFF',
	accentText: '#1E4636',
	accentDim: 'rgba(40, 90, 70, 0.12)',
	danger: '#8A1F1F',
	dangerBg: '#FDE8E8',
	success: '#1A6844',
	successBg: '#E3F1EA',
	overlayScrim: 'rgba(24, 38, 32, 0.35)',
	xp: '#8A4518',
	muscle: '#285A46',
	chartVolume: '#8A1F1F'
};

/** Dark mirrors light for MVP (folder is light-only). Keep literal keys for build:tokens. */
export const darkColors: CoreColorPalette = {
	bg: '#EBEFEC',
	panel: '#FFFFFF',
	panelRaised: '#E2ECE7',
	border: '#C5D0C8',
	borderStrong: '#182620',
	text: '#182620',
	muted: '#52635A',
	mutedSoft: '#6A7A72',
	secondary: '#285A46',
	accent: '#285A46',
	accentFill: '#285A46',
	accentGradientStart: '#2F6B52',
	accentGradientHoverStart: '#1E4636',
	accentGradientHoverEnd: '#285A46',
	accentInk: '#FFFFFF',
	accentText: '#1E4636',
	accentDim: 'rgba(40, 90, 70, 0.12)',
	danger: '#8A1F1F',
	dangerBg: '#FDE8E8',
	success: '#1A6844',
	successBg: '#E3F1EA',
	overlayScrim: 'rgba(24, 38, 32, 0.35)',
	xp: '#8A4518',
	muscle: '#285A46',
	chartVolume: '#8A1F1F'
};

export const touchMin = 48;

export const space = {
	xs: 4,
	sm: 8,
	md: 12,
	lg: 16,
	page: 18,
	xl: 20,
	xxl: 28
} as const;

export const tabbar = {
	innerH: 58,
	floatGap: 8,
	inset: 3
} as const;

export const radius = {
	sm: 10,
	tag: 8,
	control: 12,
	md: 16,
	lg: 20,
	xl: 24,
	pill: 999
} as const;

export const radiusRem = {
	panel: '0.75rem',
	control: '0.625rem',
	button: '0.75rem',
	lg: '1rem'
} as const;
