<script lang="ts">
	import './layout.css';
	import { page } from '$app/stores';
	import AppSidebar from '$lib/components/AppSidebar.svelte';
	import BrandMark from '$lib/components/BrandMark.svelte';
	import LucideIcon from '$lib/components/icons/LucideIcon.svelte';
	import {
		ICON_TAB,
		ICON_TAB_STROKE,
		ICON_TAB_STROKE_ACTIVE
	} from '$lib/components/icons/sizes';
	import { activeTrip, initTripFile, tripStatus } from '$lib/stores/tripFile';
	import { applyAppTheme } from '$lib/stores/theme';
	import { FolderOpen, MapTrifold, User as UserRound } from 'phosphor-svelte';
	import { onMount } from 'svelte';

	let { children } = $props();

	let path = $derived($page.url.pathname);
	let onGlance = $derived(path.includes('/glance'));
	let onProfile = $derived(path === '/profile' || path.startsWith('/profile/'));
	let onLegal = $derived(path === '/privacy' || path === '/terms');
	let hideMobileHeader = $derived(onLegal);

	function isActive(href: string): boolean {
		if (href === '/') return path === '/';
		if (href === '/glance/' || href === '/glance') {
			return path.includes('/glance');
		}
		if (href === '/profile') {
			return onProfile || onLegal;
		}
		return path === href || path.startsWith(`${href}/`);
	}

	onMount(() => {
		applyAppTheme('light');
		initTripFile();
	});
</script>

<svelte:head>
	<title>Journey Folder</title>
	<meta name="theme-color" content="#285A46" />
	<meta name="description" content="Путевая папка: план поездки и снимок для партнёра" />
	<link rel="manifest" href="/manifest.webmanifest" />
	<link rel="icon" href="/icon.svg" type="image/svg+xml" />
</svelte:head>

<a class="skip-link" href="#main-content">К содержимому</a>

<div class="ios-pwa-top" class:ios-pwa-top--bg={!hideMobileHeader} aria-hidden="true"></div>

<div class="app-shell" class:app-shell--immersive={hideMobileHeader} data-theme="light">
	<AppSidebar {path} {isActive} />

	<div class="shell-body flex min-h-dvh min-w-0 flex-1 flex-col">
		<header
			class="shell-header-mobile z-30 border-b border-[var(--color-border)] pt-[var(--safe-top)]"
			class:shell-header-mobile-hidden={hideMobileHeader}
		>
			<div
				class="shell-header-mobile__bar flex h-14 w-full items-center justify-between gap-3 shell-header-pad"
			>
				<a class="jf-mobile-brand" href="/" aria-label="Journey Folder">
					<BrandMark size={32} />
					<span class="jf-mobile-brand-text">
						<span class="jf-mobile-brand-name">Journey Folder</span>
						<span class="jf-mobile-brand-screen">
							{#if onGlance}
								Обзор
							{:else if onProfile}
								Профиль
							{:else}
								Досье
							{/if}
							{#if $activeTrip && !onProfile}
								· {$activeTrip.title}
							{/if}
						</span>
					</span>
				</a>
				{#if $tripStatus.kind === 'saveError'}
					<p class="jf-status is-error">Не сохранено</p>
				{:else if $tripStatus.kind === 'ready'}
					<p class="jf-status">Сохранено</p>
				{/if}
			</div>
		</header>

		<main id="main-content" class="shell-main mx-auto w-full min-w-0 flex-1" tabindex="-1">
			{@render children()}
		</main>

		<div class="shell-footer-pad shell-footer-pad--bare"></div>
	</div>
</div>

<nav
	class="shell-nav-tabbar fixed inset-x-0 z-40"
	class:shell-nav-tabbar-hidden={hideMobileHeader}
	aria-label="Главные экраны"
>
	<div class="shell-nav-tabbar__inner">
		<div class="shell-nav-tabbar__grid">
			<a
				href="/"
				class="tab-link"
				data-active={isActive('/')}
				aria-current={isActive('/') ? 'page' : undefined}
			>
				<span class="tab-link__inner">
					<span class="tab-link-icon">
						<LucideIcon
							icon={FolderOpen}
							size={ICON_TAB}
							strokeWidth={isActive('/') ? ICON_TAB_STROKE_ACTIVE : ICON_TAB_STROKE}
						/>
					</span>
					<span class="tab-link__label">Досье</span>
				</span>
			</a>
			<a
				href="/glance/"
				class="tab-link"
				data-active={isActive('/glance/')}
				aria-current={isActive('/glance/') ? 'page' : undefined}
			>
				<span class="tab-link__inner">
					<span class="tab-link-icon">
						<LucideIcon
							icon={MapTrifold}
							size={ICON_TAB}
							strokeWidth={isActive('/glance/') ? ICON_TAB_STROKE_ACTIVE : ICON_TAB_STROKE}
						/>
					</span>
					<span class="tab-link__label">Обзор</span>
				</span>
			</a>
			<a
				href="/profile"
				class="tab-link"
				data-active={isActive('/profile')}
				aria-current={isActive('/profile') ? 'page' : undefined}
			>
				<span class="tab-link__inner">
					<span class="tab-link-icon">
						<LucideIcon
							icon={UserRound}
							size={ICON_TAB}
							strokeWidth={isActive('/profile') ? ICON_TAB_STROKE_ACTIVE : ICON_TAB_STROKE}
						/>
					</span>
					<span class="tab-link__label">Профиль</span>
				</span>
			</a>
		</div>
	</div>
</nav>

<style>
	.jf-mobile-brand {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		min-width: 0;
		text-decoration: none;
		color: inherit;
	}

	.jf-mobile-brand-text {
		display: flex;
		min-width: 0;
		flex-direction: column;
	}

	.jf-mobile-brand-name {
		font-size: 0.6875rem;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-muted, #52635a);
	}

	.jf-mobile-brand-screen {
		font-size: 0.9375rem;
		font-weight: 750;
		letter-spacing: -0.02em;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.jf-status {
		margin: 0;
		flex: 0 0 auto;
		font-size: 0.8125rem;
		font-weight: 650;
		color: var(--color-muted, #52635a);
	}

	.jf-status.is-error {
		color: var(--color-danger, #8a1f1f);
		font-weight: 750;
	}

</style>
