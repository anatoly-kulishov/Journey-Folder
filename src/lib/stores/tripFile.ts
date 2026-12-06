import { browser } from '$app/environment';
import { fixtureTripFile } from '$lib/fixtures/sampleTrip';
import type { Trip, TripFile } from '$lib/domain/trip/types';
import { validateTripFile } from '$lib/domain/trip/validate';
import {
	createLocalStorageTripStore,
	emptyTripFile,
	type TripStore
} from '$lib/storage/trip/tripStore';
import { derived, get, writable } from 'svelte/store';

export type TripUiStatus =
	| { kind: 'loading' }
	| { kind: 'ready' }
	| { kind: 'error'; message: string }
	| { kind: 'saveError'; message: string; reason: string };

const file = writable<TripFile>(emptyTripFile());
const status = writable<TripUiStatus>({ kind: 'loading' });
const knownStamp = writable(0);
let store: TripStore | null = null;
let pendingDraft: TripFile | null = null;

function ensureStore(): TripStore | null {
	if (!browser) return null;
	if (!store) store = createLocalStorageTripStore(window.localStorage);
	return store;
}

function persist(next: TripFile, expectedStamp: number) {
	const s = ensureStore();
	if (!s) return;
	pendingDraft = next;
	const result = s.save(next, expectedStamp);
	if (result.ok) {
		file.set(result.file);
		knownStamp.set(result.file.storageStamp);
		pendingDraft = null;
		status.set({ kind: 'ready' });
		return;
	}
	status.set({
		kind: 'saveError',
		message: result.message,
		reason: result.reason
	});
}

export function initTripFile() {
	const s = ensureStore();
	if (!s) {
		status.set({ kind: 'ready' });
		return;
	}
	const loaded = s.load();
	if (loaded.ok) {
		file.set(loaded.file);
		knownStamp.set(loaded.rawStamp);
		status.set({ kind: 'ready' });
		return;
	}
	if (loaded.reason === 'empty') {
		file.set(emptyTripFile());
		knownStamp.set(0);
		status.set({ kind: 'ready' });
		return;
	}
	status.set({
		kind: 'error',
		message: `Хранилище повреждено: ${(loaded.errors ?? []).join('; ')}`
	});
	file.set(emptyTripFile());
	knownStamp.set(0);
}

export function touchTrip(updater: (trip: Trip) => Trip) {
	file.update((prev) => {
		if (!prev.activeTripId) return prev;
		const idx = prev.trips.findIndex((t) => t.id === prev.activeTripId);
		if (idx < 0) return prev;
		const current = prev.trips[idx];
		if (!current) return prev;
		const updated = {
			...updater(current),
			lastModified: new Date().toISOString()
		};
		const trips = [...prev.trips];
		trips[idx] = updated;
		const next = { ...prev, trips };
		const stamp = prev.storageStamp;
		queueMicrotask(() => persist(next, stamp));
		return next;
	});
}

export function replaceFile(next: TripFile): { ok: true } | { ok: false; message: string } {
	const s = ensureStore();
	if (!s) return { ok: false, message: 'Нет store' };
	const stamp = s.peekStamp() ?? get(knownStamp);
	knownStamp.set(stamp);
	const result = s.save(next, stamp);
	if (!result.ok) {
		if (result.reason === 'stale' && result.currentStamp !== undefined) {
			const retry = s.save(next, result.currentStamp);
			if (retry.ok) {
				file.set(retry.file);
				knownStamp.set(retry.file.storageStamp);
				status.set({ kind: 'ready' });
				return { ok: true };
			}
		}
		return { ok: false, message: result.message };
	}
	file.set(result.file);
	knownStamp.set(result.file.storageStamp);
	status.set({ kind: 'ready' });
	return { ok: true };
}

export function loadFixture() {
	replaceFile(fixtureTripFile());
}

export function exportBackupJson(): string {
	return JSON.stringify(get(file), null, 2);
}

export function exportDraftJson(): string {
	return JSON.stringify(pendingDraft ?? get(file), null, 2);
}

export function tryImportJson(raw: string):
	| { ok: true; summary: string; apply: () => void }
	| { ok: false; message: string } {
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return { ok: false, message: 'Файл не JSON' };
	}
	const validated = validateTripFile(parsed);
	if (!validated.ok) {
		return { ok: false, message: validated.errors.join('; ') };
	}
	const current = get(file);
	const incoming = validated.file;
	return {
		ok: true,
		summary: `Будут заменены ${current.trips.length} поездок на ${incoming.trips.length}.`,
		apply: () => {
			try {
				localStorage.setItem(
					`journey-folder.autobackup.${Date.now()}`,
					JSON.stringify(current)
				);
			} catch {
				/* allow import */
			}
			replaceFile({ ...incoming, storageStamp: current.storageStamp });
		}
	};
}

export function retrySave() {
	const draft = pendingDraft ?? get(file);
	const s = ensureStore();
	if (!s) return;
	persist(draft, s.peekStamp() ?? get(knownStamp));
}

export const tripFile = {
	subscribe: file.subscribe
};

export const tripStatus = {
	subscribe: status.subscribe
};

export const activeTrip = derived(file, ($f) => {
	if (!$f.activeTripId) return null;
	return $f.trips.find((t) => t.id === $f.activeTripId) ?? null;
});
