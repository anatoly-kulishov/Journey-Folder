export type SitemapEntry = {
	path: string;
	lastmod: string;
};

export function formatSitemapDate(value: Date): string {
	return value.toISOString().slice(0, 10);
}

/** Public Journey Folder routes only. */
export async function collectSitemapEntries(): Promise<SitemapEntry[]> {
	const lastmod = formatSitemapDate(new Date());
	return ['/', '/glance/', '/profile', '/privacy', '/terms'].map((path) => ({ path, lastmod }));
}

export function buildSitemapXml(origin: string, entries: SitemapEntry[]): string {
	const body = entries
		.map(
			(entry) => `  <url>
    <loc>${origin}${entry.path}</loc>
    <lastmod>${entry.lastmod}</lastmod>
  </url>`
		)
		.join('\n');
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}
