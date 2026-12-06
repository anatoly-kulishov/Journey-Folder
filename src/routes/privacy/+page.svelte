<script lang="ts">
	import AppPanel from '$lib/components/AppPanel.svelte';
</script>

<svelte:head>
	<title>Конфиденциальность · Journey Folder</title>
	<meta name="description" content="Политика конфиденциальности Journey Folder" />
</svelte:head>

<header class="page-head">
	<a class="back" href="/">← Досье</a>
	<h1>Конфиденциальность</h1>
	<p class="muted">Обновлено 5 декабря 2026</p>
</header>

<AppPanel>
	<section class="sec">
		<h2>Что это</h2>
		<p>
			Journey Folder - путевая папка для личного плана поездки. Данные поездки хранятся
			в браузере на вашем устройстве (localStorage).
		</p>
	</section>
	<section class="sec">
		<h2>Что мы не собираем</h2>
		<p>
			Сервер аккаунтов, аналитика и облачная синхронизация в этом MVP не подключены. Файл
			поездки не уходит на наши серверы, пока вы сами не экспортируете снимок или JSON.
		</p>
	</section>
	<section class="sec">
		<h2>Экспорт</h2>
		<p>
			Снимок для партнёра (HTML) и резервная копия (JSON) создаются у вас на устройстве.
			Вы решаете, кому их отправить.
		</p>
	</section>
	<section class="sec">
		<h2>Контакты</h2>
		<p>Вопросы по продукту: через канал, которым вы пользуетесь с автором приложения.</p>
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
</style>
