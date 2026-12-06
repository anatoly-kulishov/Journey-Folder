<script lang="ts">
	import BrandMark from '$lib/components/BrandMark.svelte';
	import LucideIcon from '$lib/components/icons/LucideIcon.svelte';
	import { ICON_SIDEBAR } from '$lib/components/icons/sizes';
	import { APP_VERSION_LABEL } from '$lib/appVersion';
	import { FolderOpen, MapTrifold, User as UserRound } from 'phosphor-svelte';

	let {
		path,
		isActive
	}: {
		path: string;
		isActive: (href: string) => boolean;
	} = $props();

	const mainNav = [
		{ href: '/', label: 'Досье', icon: FolderOpen },
		{ href: '/glance/', label: 'Обзор', icon: MapTrifold },
		{ href: '/profile', label: 'Профиль', icon: UserRound }
	] as const;
</script>

<aside class="shell-sidebar" aria-label="Главные экраны">
	<div class="shell-sidebar-brand">
		<a class="jf-sidebar-brand" href="/" aria-label="Journey Folder">
			<BrandMark size={40} />
			<span class="jf-sidebar-brand-text">
				<span class="jf-sidebar-brand-name">Journey Folder</span>
				<span class="jf-sidebar-brand-tag">Путевая папка</span>
			</span>
		</a>
	</div>

	<nav class="shell-sidebar-nav">
		{#each mainNav as item (item.href)}
			<a
				class="sidebar-link"
				data-active={isActive(item.href)}
				href={item.href}
				aria-current={isActive(item.href) ? 'page' : undefined}
			>
				<span class="sidebar-link-icon" class:is-active={isActive(item.href)}>
					<LucideIcon
						icon={item.icon}
						size={ICON_SIDEBAR}
						strokeWidth={isActive(item.href) ? 2.25 : undefined}
					/>
				</span>
				<span>{item.label}</span>
			</a>
		{/each}
	</nav>

	<div class="shell-sidebar-footer">
		<p class="jf-sidebar-meta">{APP_VERSION_LABEL}</p>
	</div>
</aside>

<style>
	.jf-sidebar-brand {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		min-width: 0;
		text-decoration: none;
		color: inherit;
		padding: 0.15rem 0.2rem;
	}

	.jf-sidebar-brand-text {
		display: flex;
		min-width: 0;
		flex-direction: column;
	}

	.jf-sidebar-brand-name {
		font-size: 0.8125rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		color: var(--color-ink, #182620);
	}

	.jf-sidebar-brand-tag {
		font-size: 0.6875rem;
		font-weight: 600;
		color: var(--color-muted, #52635a);
	}

	.jf-sidebar-meta {
		margin: 0;
		padding: 0.5rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 650;
		color: var(--color-muted, #52635a);
	}
</style>
