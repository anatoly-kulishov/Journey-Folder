<script lang="ts">
	import ConfirmSheet from '$lib/components/ConfirmSheet.svelte';
	import ProfileSettingsRow from '$lib/components/ProfileSettingsRow.svelte';
	import ProfileSettingsSection from '$lib/components/ProfileSettingsSection.svelte';
	import { APP_VERSION_LABEL } from '$lib/appVersion';
	import { downloadBlob } from '$lib/domain/trip/partnerSnapshot';
	import { STORAGE_KEY } from '$lib/storage/trip/tripStore';
	import { exportBackupJson, loadFixture, tripFile } from '$lib/stores/tripFile';

	import {
		CloudArrowDown,
		FileText,
		FolderOpen,
		Info,
		ShieldCheck,
		Trash
	} from 'phosphor-svelte';

	let confirmReset = $state(false);
	let tripCount = $derived($tripFile.trips.length);

	function downloadBackup() {
		downloadBlob(
			`journey-folder-backup-${Date.now()}.json`,
			exportBackupJson(),
			'application/json'
		);
	}
</script>

<svelte:head>
	<title>Профиль · Journey Folder</title>
	<meta name="description" content="Настройки и данные Journey Folder" />
</svelte:head>

<header class="page-head">
	<h1 class="page-title">Профиль</h1>
	<p class="page-lead">Данные на устройстве. Аккаунт и sync подключим позже.</p>
</header>

<div class="profile-settings-hub">
	<ProfileSettingsSection label="Поездки" hint="Сейчас всё локально в браузере.">
		<ProfileSettingsRow
			icon={FolderOpen}
			label="Активных поездок"
			value={String(tripCount)}
		/>
		<ProfileSettingsRow
			icon={CloudArrowDown}
			label="Резервная копия JSON"
			hint="Скачать файл TripFile"
			onclick={downloadBackup}
		/>
		<ProfileSettingsRow
			icon={Info}
			label="Загрузить демо"
			hint="Дананг - Хойан"
			onclick={() => loadFixture()}
		/>
	</ProfileSettingsSection>

	<ProfileSettingsSection label="Аккаунт">
		<ProfileSettingsRow
			icon={ShieldCheck}
			iconTone="muted"
			label="Вход и sync"
			value="Скоро"
			hint="Supabase - следующим этапом"
		/>
	</ProfileSettingsSection>

	<ProfileSettingsSection label="Документы">
		<ProfileSettingsRow icon={FileText} label="Конфиденциальность" href="/privacy" />
		<ProfileSettingsRow icon={FileText} label="Условия" href="/terms" />
		<ProfileSettingsRow icon={Info} label="Версия" value={APP_VERSION_LABEL} />
	</ProfileSettingsSection>

	<ProfileSettingsSection label="Опасная зона">
		<ProfileSettingsRow
			icon={Trash}
			label="Сбросить локальные данные"
			danger
			onclick={() => (confirmReset = true)}
		/>
	</ProfileSettingsSection>
</div>

<ConfirmSheet
	bind:open={confirmReset}
	title="Сбросить данные?"
	body="Удалит поездки с этого устройства. Резервную копию лучше скачать заранее."
	confirmLabel="Сбросить"
	danger
	onConfirm={() => {
		localStorage.removeItem(STORAGE_KEY);
		location.reload();
	}}
/>

<style>
	.page-head {
		margin-bottom: 1rem;
	}
</style>
