/** Phase 2: Telegram/shared store use TripStore + domain commands only. No bot in MVP. */
import { emptyTripFile, validateTripFile } from "$lib/domain/trip/validate";
import type { TripFile } from "$lib/domain/trip/types";

export const STORAGE_KEY = "journey-folder.tripfile.v1";

export type LoadResult =
  | { ok: true; file: TripFile; rawStamp: number }
  | { ok: false; reason: "empty" | "corrupt"; errors?: string[] };

export type SaveResult =
  | { ok: true; file: TripFile }
  | {
      ok: false;
      reason: "quota" | "stale" | "unavailable" | "serialize";
      message: string;
      currentStamp?: number;
    };

export interface TripStore {
  load(): LoadResult;
  save(file: TripFile, expectedStamp: number): SaveResult;
  peekStamp(): number | null;
  clear(): void;
}

function bumpStamp(file: TripFile): TripFile {
  return { ...file, storageStamp: Date.now() };
}

export function createLocalStorageTripStore(
  storage: Storage | null = typeof window !== "undefined" ? window.localStorage : null,
): TripStore {
  return {
    load() {
      if (!storage) return { ok: false, reason: "empty" };
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return { ok: false, reason: "empty" };
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return { ok: false, reason: "corrupt", errors: ["JSON повреждён"] };
      }
      const validated = validateTripFile(parsed);
      if (!validated.ok) {
        return { ok: false, reason: "corrupt", errors: validated.errors };
      }
      return {
        ok: true,
        file: validated.file,
        rawStamp: validated.file.storageStamp,
      };
    },

    peekStamp() {
      if (!storage) return null;
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return null;
      try {
        const parsed = JSON.parse(raw) as { storageStamp?: unknown };
        return typeof parsed.storageStamp === "number" ? parsed.storageStamp : null;
      } catch {
        return null;
      }
    },

    save(file, expectedStamp) {
      if (!storage) {
        return {
          ok: false,
          reason: "unavailable",
          message: "Хранилище недоступно",
        };
      }
      const current = this.peekStamp();
      if (current !== null && current !== expectedStamp) {
        return {
          ok: false,
          reason: "stale",
          message:
            "Данные изменились в другой вкладке. Перезагрузите или выгрузите черновик.",
          currentStamp: current,
        };
      }
      const next = bumpStamp(file);
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        return {
          ok: false,
          reason: "quota",
          message: "Не сохранено: нет места в хранилище браузера. Выгрузите резервную копию.",
        };
      }
      return { ok: true, file: next };
    },

    clear() {
      storage?.removeItem(STORAGE_KEY);
    },
  };
}

export function createMemoryTripStore(initial?: TripFile): TripStore {
  let data: TripFile | null = initial ?? null;
  return {
    load() {
      if (!data) return { ok: false, reason: "empty" };
      return { ok: true, file: data, rawStamp: data.storageStamp };
    },
    peekStamp() {
      return data?.storageStamp ?? null;
    },
    save(file, expectedStamp) {
      if (data && data.storageStamp !== expectedStamp) {
        return {
          ok: false,
          reason: "stale",
          message: "stale",
          currentStamp: data.storageStamp,
        };
      }
      data = bumpStamp(file);
      return { ok: true, file: data };
    },
    clear() {
      data = null;
    },
  };
}

export { emptyTripFile };
