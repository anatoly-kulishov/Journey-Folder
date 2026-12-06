<script lang="ts">
	import AppPanel from '$lib/components/AppPanel.svelte';
</script>

<svelte:head>
	<title>Условия · Journey Folder</title>
	<meta name="description" content="Условия использования Journey Folder" />
</svelte:head>

<header class="page-head">
	<a class="back" href="/">← Досье</a>
	<h1>Условия использования</h1>
	<p class="muted">Обновлено 5 декабря 2026</p>
</header>

<AppPanel>
	<section class="sec">
		<h2>Назначение</h2>
		<p>
			Journey Folder помогает вести личное досье поездки и делиться снимком с партнёром.
			Это не бронирование, не страхование и не юридическая консультация.
		</p>
	</section>
	<section class="sec">
		<h2>Ответственность</h2>
		<p>
			Вы сами проверяете даты, адреса и билеты. Приложение показывает то, что вы в него
			записали. Ошибки ввода или устаревшие данные - ваша зона ответственности.
		</p>
	</section>
	<section class="sec">
		<h2>Данные</h2>
		<p>
			Хранение на устройстве и экспорт описаны в
			<a href="/privacy">политике конфиденциальности</a>.
		</p>
	</section>
</AppPanel>

<style>
	.page-head {
		margin-bottom: 1rem;
	}
	.back {
		display: inline-block;
		margin-bottom: 0.5rem;
		color: var(--color-muted, #52635a);
		text-decoration: none;
		font-weight: 650;
		font-size: 0.875rem;
	}
	h1 {
		margin: 0;
		font-size: 1.375rem;
		letter-spacing: -0.02em;
	}
	.muted {
		margin: 0.35rem 0 0;
		color: var(--color-muted, #52635a);
		font-size: 0.875rem;
	}
	.sec + .sec {
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--color-border, #c5d0c8);
	}
	h2 {
		margin: 0 0 0.35rem;
		font-size: 1rem;
	}
	p {
		margin: 0;
		line-height: 1.45;
		color: var(--color-text, #182620);
	}
	a {
		color: var(--color-accent, #285a46);
		font-weight: 650;
	}
</style>
