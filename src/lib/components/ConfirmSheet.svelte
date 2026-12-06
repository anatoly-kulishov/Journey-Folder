<script lang="ts">
	import AppButton from '$lib/components/AppButton.svelte';
	import BottomSheet from '$lib/components/BottomSheet.svelte';

	let {
		open = $bindable(false),
		title,
		body,
		confirmLabel = 'Подтвердить',
		cancelLabel = 'Отмена',
		danger = false,
		busy = false,
		onConfirm,
		onCancel
	}: {
		open?: boolean;
		title: string;
		body?: string;
		confirmLabel?: string;
		cancelLabel?: string;
		danger?: boolean;
		busy?: boolean;
		onConfirm?: () => void | Promise<void>;
		onCancel?: () => void;
	} = $props();

	async function confirm() {
		if (busy) return;
		await onConfirm?.();
	}

	function cancel() {
		if (busy) return;
		open = false;
		onCancel?.();
	}
</script>

<BottomSheet bind:open label={title} dismissible={!busy} onDismiss={onCancel}>
	<div class="confirm">
		<h2 class="confirm__title">{title}</h2>
		{#if body}
			<p class="confirm__body">{body}</p>
		{/if}
	</div>
	{#snippet actions()}
		<div class="confirm__actions">
			<AppButton variant="secondary" disabled={busy} onclick={cancel}>{cancelLabel}</AppButton>
			<AppButton variant={danger ? 'danger' : 'primary'} disabled={busy} onclick={confirm}>
				{confirmLabel}
			</AppButton>
		</div>
	{/snippet}
</BottomSheet>

<style>
	.confirm {
		display: grid;
		gap: 0.5rem;
	}
	.confirm__title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 750;
		letter-spacing: -0.02em;
	}
	.confirm__body {
		margin: 0;
		color: var(--color-muted, #52635a);
		line-height: 1.45;
	}
	.confirm__actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
	}
</style>
