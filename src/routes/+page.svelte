<script lang="ts">
	import AppButton from '$lib/components/AppButton.svelte';
	import AppChip from '$lib/components/AppChip.svelte';
	import AppLoader from '$lib/components/AppLoader.svelte';
	import AppPanel from '$lib/components/AppPanel.svelte';

	import { cloneTripStructure } from '$lib/domain/trip/cloneTrip';
	import { formatRuDate, todayLocalIso } from '$lib/domain/trip/dates';
	import { newId } from '$lib/domain/trip/ids';
	import {
		citiesOnDate,
		selectOpenByToday,
		sortOpenItemsChrono
	} from '$lib/domain/trip/openItems';
	import {
		downloadBlob,
		renderPartnerSnapshotHtml
	} from '$lib/domain/trip/partnerSnapshot';
	import {
		buildRouteBoard,
		pickNextTransport,
		transportKindLabel
	} from '$lib/domain/trip/routeBoard';
	import type { Trip } from '$lib/domain/trip/types';
	import {
		activeTrip,
		exportBackupJson,
		loadFixture,
		replaceFile,
		touchTrip,
		tripFile,
		tripStatus,
		tryImportJson
	} from '$lib/stores/tripFile';

	let expanded = $state<string | null>(null);
	let menuOpen = $state(false);
	let importMsg = $state<string | null>(null);
	let importApply = $state<(() => void) | null>(null);

	const today = todayLocalIso();

	function createBlank() {
		const trip: Trip = {
			id: newId('trip'),
			title: 'Новая поездка',
			lastModified: new Date().toISOString(),
			homeCurrency: 'EUR',
			travelers: [],
			cities: [],
			openItems: [],
			transports: [],
			docRules: [],
			copyPins: []
		};
		replaceFile({
			version: 1,
			trips: [trip],
			activeTripId: trip.id,
			storageStamp: Date.now()
		});
	}

	function openSnapshot(trip: Trip) {
		const html = renderPartnerSnapshotHtml(trip, {
			includeBookedStayAddress: true,
			exportedAt: new Date().toISOString()
		});
		downloadBlob(
			`journey-folder-snapshot-${Date.now()}.html`,
			html,
			'text/html;charset=utf-8'
		);
	}

	function scrollToId(id: string) {
		document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

{#if $tripStatus.kind === 'loading'}
	<AppLoader label="Загрузка досье" />
{:else if !$activeTrip}
	<header class="page-head">
		<h1>Нет поездки</h1>
		<p class="muted">Создайте план. Обзор для партнёра - во вкладке Обзор.</p>
	</header>
	<AppPanel>
		<div class="row">
			<AppButton variant="primary" onclick={createBlank}>Создать поездку</AppButton>
			<AppButton variant="secondary" onclick={loadFixture}>Демо-поездка</AppButton>
		</div>
	</AppPanel>
{:else}
	{@const trip = $activeTrip}
	<header class="page-head">
		<div class="title-row">
			<h1>{trip.title}</h1>
			<div class="menu">
				<AppButton
					variant="secondary"
					aria-expanded={menuOpen}
					aria-haspopup="menu"
					aria-label="Меню поездки"
					onclick={() => (menuOpen = !menuOpen)}
				>···</AppButton>
				{#if menuOpen}
					<div class="menu-panel" role="menu">
						<button
							type="button"
							role="menuitem"
							onclick={() => {
								menuOpen = false;
								openSnapshot(trip);
							}}
						>Снимок для партнёра</button>
						<button
							type="button"
							role="menuitem"
							onclick={() => {
								menuOpen = false;
								downloadBlob(
									`journey-folder-backup-${Date.now()}.json`,
									exportBackupJson(),
									'application/json'
								);
							}}
						>Резервная копия</button>
						<button
							type="button"
							role="menuitem"
							onclick={() => {
								menuOpen = false;
								const cloned = cloneTripStructure(trip, `${trip.title} (копия)`);
								replaceFile({
									...$tripFile,
									trips: [...$tripFile.trips, cloned],
									activeTripId: cloned.id
								});
							}}
						>Новая из этой</button>
						<button
							type="button"
							role="menuitem"
							onclick={() => {
								menuOpen = false;
								loadFixture();
							}}
						>Демо-поездка</button>
						<label class="menuitem-file">
							Импорт JSON
							<input
								type="file"
								accept="application/json,.json"
								hidden
								onchange={async (e) => {
									menuOpen = false;
									const input = e.currentTarget;
									const f = input.files?.[0];
									input.value = '';
									if (!f) return;
									const text = await f.text();
									const result = tryImportJson(text);
									if (!result.ok) {
										importMsg = result.message;
										importApply = null;
										return;
									}
									importMsg = result.summary;
									importApply = result.apply;
								}}
							/>
						</label>
					</div>
				{/if}
			</div>
		</div>
		<p class="muted">
			{#if trip.dateFrom && trip.dateTo}
				{formatRuDate(trip.dateFrom)} - {formatRuDate(trip.dateTo)}
			{:else if trip.dateFrom}
				{formatRuDate(trip.dateFrom)}
			{/if}
		</p>
	</header>

	{#if importMsg}
		<AppPanel>
			<p>{importMsg}</p>
			{#if importApply}
				<div class="row">
					<AppButton
						variant="danger"
						onclick={() => {
							importApply?.();
							importApply = null;
							importMsg = 'Импорт выполнен.';
						}}
					>Подтвердить замену</AppButton>
					<AppButton
						variant="secondary"
						onclick={() => {
							importApply = null;
							importMsg = null;
						}}
					>Отмена</AppButton>
				</div>
			{/if}
		</AppPanel>
	{/if}

	<nav class="chips" aria-label="Разделы">
		<AppChip onclick={() => scrollToId('today')}>Сегодня</AppChip>
		<AppChip onclick={() => scrollToId('open')}>
			Открыто {trip.openItems.filter((o) => o.status === 'open').length || ''}
		</AppChip>
		<AppChip onclick={() => scrollToId('route')}>Маршрут</AppChip>
		{#each [...trip.cities].sort((a, b) => a.sortOrder - b.sortOrder) as city (city.id)}
			<AppChip onclick={() => scrollToId(`city-${city.id}`)}>{city.name}</AppChip>
		{/each}
	</nav>

	{@const planCities = citiesOnDate(trip, today)}
	{@const buckets = selectOpenByToday(trip, today, 3)}
	{@const nearest = buckets.overdue[0] ?? buckets.today[0] ?? buckets.upcoming[0] ?? null}
	{@const next = pickNextTransport(trip, today)}

	<section class="card" id="today">
		<h2>Сегодня · {formatRuDate(today)}</h2>
		<p class="muted">По плану: {planCities.map((c) => c.name).join(', ') || 'не задан'}</p>
		{#if nearest}
			<button
				type="button"
				class="line"
				onclick={() =>
					(expanded = expanded === `open-${nearest.id}` ? null : `open-${nearest.id}`)}
			>
				<span class="when">{nearest.deadline ? formatRuDate(nearest.deadline) : '-'}</span>
				<span class="body">
					<span class="t">Ближайший дедлайн · {nearest.title}</span>
				</span>
			</button>
		{/if}
		{#if next}
			{@const open = expanded === `tr-${next.id}`}
			<div class={open ? 'block is-open' : 'block'}>
				<button
					type="button"
					class="line"
					aria-expanded={open}
					onclick={() => (expanded = open ? null : `tr-${next.id}`)}
				>
					<span class="when">{next.date ? formatRuDate(next.date) : '-'}</span>
					<span class="body">
						<span class="t">Следующий переезд · {next.fromLabel} → {next.toLabel}</span>
						<span class="s">{next.time ?? '-'} · {transportKindLabel(next.kind)}</span>
					</span>
				</button>
				{#if open}
					{@const dest =
						trip.cities.find((c) => c.id === next.toCityId) ??
						trip.cities.find((c) => c.name === next.toLabel)}
					{@const addr = dest?.stays.find((s) => s.status === 'booked')?.address}
					<div class="expand">
						{#if addr}<p class="addr">{addr}</p>{/if}
						<label class="field">
							<span>Время</span>
							<input
								value={next.time ?? ''}
								onchange={(e) => {
									const value = e.currentTarget.value.trim();
									touchTrip((t) => ({
										...t,
										transports: t.transports.map((x) =>
											x.id === next.id
												? { ...x, time: value || undefined }
												: x
										)
									}));
								}}
							/>
						</label>
						<p class="muted">Изменение сохраняется при уходе с поля · Готово в списке.</p>
					</div>
				{/if}
			</div>
		{/if}
	</section>

	<section class="card" id="open">
		<h2>Открыто</h2>
		{#each sortOpenItemsChrono(trip.openItems).filter((o) => o.status === 'open') as item (item.id)}
			<button
				type="button"
				class="line"
				onclick={() => (expanded = expanded === `open-${item.id}` ? null : `open-${item.id}`)}
			>
				<span class="when">{item.deadline ? formatRuDate(item.deadline) : '-'}</span>
				<span class="body">
					<span class="t">
						{item.title}
						{#if item.deadline && item.deadline < today}
							<span class="tag late">просрочено</span>
						{:else}
							<span class="tag">открыто</span>
						{/if}
					</span>
				</span>
			</button>
		{:else}
			<p class="muted">Пока пусто.</p>
		{/each}
	</section>

	<section class="card" id="route">
		<h2>Маршрут</h2>
		{#each buildRouteBoard(trip) as row (row.id)}
			{#if row.kind === 'city'}
				<button
					type="button"
					class="line"
					onclick={() => scrollToId(`city-${row.city.id}`)}
				>
					<span class="when">{row.dateLabel}</span>
					<span class="body"><span class="t">{row.title}</span></span>
				</button>
			{:else}
				{@const open = expanded === `tr-${row.transport.id}`}
				<div class={open ? 'block is-open' : 'block'}>
					<button
						type="button"
						class="line"
						aria-expanded={open}
						onclick={() => (expanded = open ? null : `tr-${row.transport.id}`)}
					>
						<span class="when">{row.dateLabel}</span>
						<span class="body">
							<span class="t">{row.title}</span>
							<span class="s">{row.detail}</span>
						</span>
					</button>
					{#if open}
						<label class="field">
							<span>Время</span>
							<input
								value={row.transport.time ?? ''}
								onchange={(e) => {
									const value = e.currentTarget.value.trim();
									const id = row.transport.id;
									touchTrip((t) => ({
										...t,
										transports: t.transports.map((x) =>
											x.id === id ? { ...x, time: value || undefined } : x
										)
									}));
								}}
							/>
						</label>
					{/if}
				</div>
			{/if}
		{/each}
	</section>

	{#each [...trip.cities].sort((a, b) => a.sortOrder - b.sortOrder) as city (city.id)}
		<section class="card" id={`city-${city.id}`}>
			<h2>{city.name}</h2>
			{#each city.stays as stay (stay.id)}
				<div class="line static">
					<span class="when">Жильё</span>
					<span class="body">
						<span class="t">{stay.title}</span>
						<span class="s">
							{stay.status === 'booked' ? 'Забронировано' : 'Кандидат'}
							{#if stay.address}
								· {stay.address}
							{/if}
						</span>
					</span>
				</div>
			{/each}
		</section>
	{/each}
{/if}

<style>
	.page-head {
		margin-bottom: 0.75rem;
	}
	.page-head h1 {
		margin: 0;
		font-size: 1.5rem;
		letter-spacing: -0.03em;
		font-weight: 750;
	}
	.title-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.muted {
		color: var(--color-muted, #52635a);
		font-size: 0.8125rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.5rem;
	}
	.menu {
		position: relative;
	}
	.menu-panel {
		position: absolute;
		right: 0;
		top: calc(100% + 4px);
		z-index: 20;
		min-width: 14rem;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-panel);
		box-shadow: var(--shadow-float);
		padding: 0.35rem;
	}
	.menu-panel button,
	.menuitem-file {
		display: block;
		width: 100%;
		text-align: left;
		border: 0;
		background: transparent;
		padding: 0.75rem;
		min-height: 2.75rem;
		border-radius: 0.5rem;
		font: inherit;
		font-weight: 650;
		cursor: pointer;
		color: inherit;
	}
	.chips {
		display: flex;
		gap: 0.5rem;
		overflow-x: auto;
		margin: 0 0 0.85rem;
		padding: 0.15rem 0 0.35rem;
		-webkit-overflow-scrolling: touch;
	}
	.chips :global([data-slot='button']) {
		flex: 0 0 auto;
	}
	.card {
		background: var(--color-surface);
		border: 1px solid var(--glass-panel-border, var(--color-border));
		border-radius: var(--radius-panel);
		box-shadow: var(--glass-panel-shadow), var(--glass-inset);
		padding: 0.875rem 1.05rem;
		margin: 0 0 0.65rem;
		scroll-margin-top: 5rem;
		color: var(--color-ink);
	}
	.card h2 {
		margin: 0 0 0.5rem;
		font-size: 0.9375rem;
		font-weight: 750;
		letter-spacing: -0.02em;
		color: var(--color-ink);
	}
	.line {
		display: flex;
		gap: 0.5rem;
		width: 100%;
		text-align: left;
		border: 0;
		background: transparent;
		padding: 0.75rem 0;
		border-top: 1px solid var(--color-border, #c5d0c8);
		font: inherit;
		color: inherit;
		cursor: pointer;
		min-height: 2.75rem;
	}
	.line.static {
		cursor: default;
	}
	.line:first-of-type,
	.block:first-child .line {
		border-top: 0;
		padding-top: 0;
	}
	.when {
		flex: 0 0 5.5rem;
		color: var(--color-muted, #52635a);
		font-size: 0.8125rem;
	}
	.body {
		flex: 1;
		min-width: 0;
	}
	.t {
		display: block;
		font-weight: 650;
	}
	.s,
	.addr {
		display: block;
		margin-top: 0.2rem;
		font-size: 0.8125rem;
		color: var(--color-muted, #52635a);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.addr {
		color: var(--color-text, #182620);
		font-size: 1rem;
		margin-bottom: 0.5rem;
		user-select: text;
	}
	.block.is-open {
		background: var(--color-surface);
		border: 1px solid var(--color-border, #c5d0c8);
		border-radius: var(--radius-control, 0.625rem);
		padding: 0.5rem 0.5rem 0.75rem;
		box-shadow: inset 3px 0 0 var(--color-accent, #285a46);
		margin: 0.25rem 0;
	}
	.expand {
		padding-top: 0.5rem;
		border-top: 1px solid var(--color-border, #c5d0c8);
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		margin: 0.5rem 0;
	}
	.field span {
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--color-muted, #52635a);
		text-transform: uppercase;
	}
	.field input {
		border: 1.5px solid var(--color-ink);
		border-radius: var(--radius-control, 0.625rem);
		padding: 0.65rem 0.75rem;
		min-height: var(--control-height, 3rem);
		font: inherit;
		font-size: 1rem;
		background: var(--color-surface);
		color: var(--color-ink);
	}
	.tag {
		display: inline-block;
		margin-left: 0.35rem;
		font-size: 0.6875rem;
		font-weight: 700;
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
		background: color-mix(in srgb, var(--color-xp, #8a4518) 14%, var(--color-surface));
		color: var(--color-xp, #8a4518);
	}
	.tag.late {
		background: var(--color-danger-bg, #fde8e8);
		color: var(--color-danger, #8a1f1f);
	}
</style>
