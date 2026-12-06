<script lang="ts">
	import BrandMark from '$lib/components/BrandMark.svelte';

	let {
		label = 'Загрузка',
		size = 40
	}: {
		label?: string;
		size?: number;
	} = $props();
</script>

<div class="app-loader" role="status" aria-live="polite" aria-busy="true">
	<span class="sr-only">{label}</span>
	<div class="app-loader__mark" style="--loader-ring: {size + 16}px">
		<span class="app-loader__ring" aria-hidden="true"></span>
		<BrandMark {size} />
	</div>
</div>

<style>
	.app-loader {
		display: grid;
		place-items: center;
		min-height: 12rem;
		padding: 2rem 1rem;
	}

	.app-loader__mark {
		position: relative;
		display: grid;
		place-items: center;
		width: var(--loader-ring);
		height: var(--loader-ring);
	}

	.app-loader__ring {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		border: 2px solid color-mix(in srgb, var(--color-accent) 18%, var(--color-border));
		border-top-color: var(--color-accent);
		animation: appLoaderSpin 0.85s linear infinite;
	}

	@keyframes appLoaderSpin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.app-loader__ring {
			animation: none;
			border-top-color: color-mix(in srgb, var(--color-accent) 55%, var(--color-border));
		}
	}
</style>
