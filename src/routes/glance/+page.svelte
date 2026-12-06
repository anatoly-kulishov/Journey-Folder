<script lang="ts">
	import AppLoader from '$lib/components/AppLoader.svelte';
	import { buildPartnerView } from '$lib/domain/trip/partnerSnapshot';
	import { activeTrip, tripStatus } from '$lib/stores/tripFile';

	const view = $derived(
		$activeTrip
			? buildPartnerView($activeTrip, {
					includeBookedStayAddress: true,
					exportedAt: $activeTrip.lastModified
				})
			: null
	);
</script>

{#if $tripStatus.kind === 'loading'}
	<AppLoader label="Загрузка обзора" />
{:else if !view}
	<header class="page-head">
		<h1>Обзор</h1>
		<p class="muted">Нет поездки. Откройте вкладку Досье.</p>
	</header>
{:else}
	<header class="page-head">
		<h1>{view.title}</h1>
		<p class="muted">Обновлено {view.exportedAtLabel} · Как у партнёра</p>
	</header>

	<section class="hero" aria-label="Главное">
		<div class="block">
			<p class="eyebrow">Следующий переезд</p>
			{#if view.nextTransport}
				<p class="when">
					{view.nextTransport.dateLabel}{#if view.nextTransport.time}
						· {view.nextTransport.time}{/if}
				</p>
				<p class="dir">{view.nextTransport.from} → {view.nextTransport.to}</p>
				<p class="kind">{view.nextTransport.kind}</p>
			{:else}
				<p class="when">Не указан</p>
			{/if}
		</div>
		{#if view.bookedStay}
			<div class="block">
				<p class="eyebrow">Жильё · {view.bookedStay.cityName}</p>
				<p class="dir">{view.bookedStay.title}</p>
				<p class="kind">{view.bookedStay.datesLabel} · Забронировано</p>
				{#if view.bookedStay.address}
					<p class="address">{view.bookedStay.address}</p>
				{/if}
			</div>
		{/if}
	</section>

	<section class="card">
		<p class="part">Маршрут</p>
		{#each view.routeLines as row, i (i)}
			<div class="line">
				<span class="when">{row.when}</span>
				<span class="body">
					<span class="t">{row.title}</span>
					{#if row.detail}<span class="s">{row.detail}</span>{/if}
				</span>
			</div>
		{/each}
	</section>
{/if}

<style>
	.page-head h1 {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 750;
		letter-spacing: -0.03em;
	}
	.muted {
		color: var(--color-muted, #52635a);
		font-size: 0.8125rem;
	}
	.hero,
	.card {
		background: var(--color-surface);
		border: 1px solid var(--glass-panel-border, var(--color-border));
		border-radius: var(--radius-panel);
		box-shadow: var(--glass-panel-shadow), var(--glass-inset);
		padding: 1rem 1.05rem;
		margin: 0 0 0.65rem;
		color: var(--color-ink);
	}
	.block {
		padding: 0.75rem 0;
		border-top: 1px solid var(--color-border, #c5d0c8);
	}
	.block:first-child {
		border-top: 0;
		padding-top: 0;
	}
	.eyebrow,
	.part {
		margin: 0 0 0.35rem;
		font-size: 0.75rem;
		font-weight: 800;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--color-muted, #52635a);
	}
	.when {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 750;
		letter-spacing: -0.02em;
	}
	.dir {
		margin: 0.35rem 0 0;
		font-size: 1rem;
		font-weight: 650;
	}
	.kind,
	.s {
		margin: 0.25rem 0 0;
		font-size: 0.8125rem;
		color: var(--color-muted, #52635a);
	}
	.address {
		margin: 0.5rem 0 0;
		font-size: 1rem;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		user-select: text;
	}
	.line {
		display: flex;
		gap: 0.5rem;
		padding: 0.75rem 0;
		border-top: 1px solid var(--color-border, #c5d0c8);
	}
	.line:first-of-type {
		border-top: 0;
		padding-top: 0;
	}
	.line .when {
		flex: 0 0 5.5rem;
		font-size: 0.8125rem;
		font-weight: 500;
		color: var(--color-muted, #52635a);
	}
	.body {
		flex: 1;
		min-width: 0;
	}
	.t {
		display: block;
		font-weight: 650;
	}
</style>
