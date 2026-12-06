import { PRERENDER_PUBLIC } from '$lib/seo/prerenderPublic';
import { resolveSiteOrigin } from '$lib/seo/site';
import type { RequestHandler } from './$types';

export const prerender = PRERENDER_PUBLIC;

export const GET: RequestHandler = async ({ url }) => {
	const origin = resolveSiteOrigin(url.origin);
	const lines = ['User-agent: *', 'Allow: /'];

	if (origin) {
		lines.push('', `Sitemap: ${origin}/sitemap.xml`);
	}

	return new Response(`${lines.join('\n')}\n`, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
