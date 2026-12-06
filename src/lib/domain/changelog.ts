/** Minimal changelog stub for Journey Folder MVP. */
export type ChangelogEntry = {
	version: string;
	date: string;
	ru: string[];
	en: string[];
};

export const CHANGELOG: ChangelogEntry[] = [
	{
		version: '0.0.2',
		date: '2026-12-06',
		ru: [
			'Тексты и метаданные под бренд Journey Folder'
		],
		en: [
			'Copy and repo metadata aligned to Journey Folder'
		]
	},
	{
		version: '0.0.1',
		date: '2026-12-06',
		ru: [
			'Досье, Обзор и Профиль на SvelteKit shell',
			'Палитра папки, логотип JF, TripFile в localStorage',
			'AppLoader вместо текста Загрузка'
		],
		en: [
			'Dossier, Glance and Profile on the SvelteKit shell',
			'Folder palette, JF mark, TripFile in localStorage',
			'AppLoader instead of plain Loading text'
		]
	}
];
