<script lang="ts">
	import { page } from '$app/stores';
	import AppPanel from '$lib/components/AppPanel.svelte';

	let status = $derived($page.status);
	let is404 = $derived(status === 404);
</script>

<svelte:head>
	<title>{is404 ? 'Не найдено' : 'Ошибка'} · Journey Folder</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<AppPanel>
	<section class="err">
		<p class="code">{status}</p>
		<h1>{is404 ? 'Страница не найдена' : 'Что-то сломалось'}</h1>
		<p class="muted">
			{is404
				? 'Такого экрана в Journey Folder нет. Вернитесь в досье.'
				: 'Попробуйте обновить страницу или открыть досье заново.'}
		</p>
		<a class="home" href="/">На досье</a>
	</section>
</AppPanel>

<style>
	.err {
		display: grid;
		gap: 0.5rem;
		justify-items: start;
	}
	.code {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-muted, #52635a);
	}
	h1 {
		margin: 0;
		font-size: 1.25rem;
		letter-spacing: -0.02em;
	}
	.muted {
		margin: 0 0 0.5rem;
		color: var(--color-muted, #52635a);
		line-height: 1.45;
	}
	.home {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3rem;
		padding: 0 1.1rem;
		border-radius: 0.75rem;
		background: var(--color-accent, #285a46);
		color: #fff;
		font-weight: 700;
		text-decoration: none;
	}
</style>
