"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { validateTripFile } from "@/domain/validate";
import type { Trip, TripFile } from "@/domain/types";
import {
  createLocalStorageTripStore,
  emptyTripFile,
  type TripStore,
} from "@/storage/tripStore";
import { fixtureTripFile } from "@/fixtures/sampleTrip";

type Status =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "error"; message: string }
  | { kind: "saveError"; message: string; reason: string };

type TripContextValue = {
  status: Status;
  file: TripFile;
  activeTrip: Trip | null;
  offlineReady: boolean;
  setOfflineReady: (v: boolean) => void;
  touchTrip: (updater: (trip: Trip) => Trip) => void;
  replaceFile: (file: TripFile) => { ok: true } | { ok: false; message: string };
  loadFixture: () => void;
  exportBackupJson: () => string;
  tryImportJson: (
    raw: string,
  ) =>
    | { ok: true; summary: string; apply: () => void }
    | { ok: false; message: string };
  reloadFromStorage: () => void;
  retrySave: () => void;
  exportDraftJson: () => string;
};

const TripContext = createContext<TripContextValue | null>(null);

function touchLastModified(trip: Trip): Trip {
  return { ...trip, lastModified: new Date().toISOString() };
}

export function TripProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<TripStore | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [file, setFile] = useState<TripFile>(emptyTripFile());
  const [knownStamp, setKnownStamp] = useState(0);
  const [offlineReady, setOfflineReady] = useState(false);
  const pendingDraft = useRef<TripFile | null>(null);

  useEffect(() => {
    storeRef.current = createLocalStorageTripStore();
    const loaded = storeRef.current.load();
    if (loaded.ok) {
      setFile(loaded.file);
      setKnownStamp(loaded.rawStamp);
      setStatus({ kind: "ready" });
    } else if (loaded.reason === "empty") {
      setFile(emptyTripFile());
      setKnownStamp(0);
      setStatus({ kind: "ready" });
    } else {
      setStatus({
        kind: "error",
        message: `Хранилище повреждено: ${(loaded.errors ?? []).join("; ")}. Импортируйте резервную копию или загрузите фикстуру.`,
      });
      setFile(emptyTripFile());
      setKnownStamp(0);
    }
  }, []);

  const persistWithStamp = useCallback((next: TripFile, expectedStamp: number) => {
    const store = storeRef.current;
    if (!store) return;
    pendingDraft.current = next;
    const result = store.save(next, expectedStamp);
    if (result.ok) {
      setFile(result.file);
      setKnownStamp(result.file.storageStamp);
      pendingDraft.current = null;
      setStatus({ kind: "ready" });
      return;
    }
    setStatus({
      kind: "saveError",
      message: result.message,
      reason: result.reason,
    });
  }, []);

  const touchTrip = useCallback((updater: (trip: Trip) => Trip) => {
    setFile((prev) => {
      if (!prev.activeTripId) return prev;
      const idx = prev.trips.findIndex((t) => t.id === prev.activeTripId);
      if (idx < 0) return prev;
      const current = prev.trips[idx];
      if (!current) return prev;
      const updated = touchLastModified(updater(current));
      const trips = [...prev.trips];
      trips[idx] = updated;
      const next = { ...prev, trips };
      const stamp = prev.storageStamp;
      queueMicrotask(() => persistWithStamp(next, stamp));
      return next;
    });
  }, [persistWithStamp]);

  const replaceFile = useCallback(
    (next: TripFile) => {
      const store = storeRef.current;
      if (!store) return { ok: false as const, message: "Нет store" };
      // Force write after confirm: sync stamp from peek or allow overwrite by setting known to current
      const stamp = store.peekStamp() ?? knownStamp;
      setKnownStamp(stamp);
      const result = store.save(next, stamp);
      if (!result.ok) {
        // If stale, try once with current stamp after user confirmed replace
        if (result.reason === "stale" && result.currentStamp !== undefined) {
          const retry = store.save(next, result.currentStamp);
          if (retry.ok) {
            setFile(retry.file);
            setKnownStamp(retry.file.storageStamp);
            setStatus({ kind: "ready" });
            return { ok: true as const };
          }
        }
        return { ok: false as const, message: result.message };
      }
      setFile(result.file);
      setKnownStamp(result.file.storageStamp);
      setStatus({ kind: "ready" });
      return { ok: true as const };
    },
    [knownStamp],
  );

  const loadFixture = useCallback(() => {
    const fix = fixtureTripFile();
    replaceFile(fix);
  }, [replaceFile]);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(file, null, 2);
  }, [file]);

  const exportDraftJson = useCallback(() => {
    return JSON.stringify(pendingDraft.current ?? file, null, 2);
  }, [file]);

  const tryImportJson = useCallback((raw: string) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ok: false as const, message: "Файл не JSON" };
    }
    const validated = validateTripFile(parsed);
    if (!validated.ok) {
      return {
        ok: false as const,
        message: validated.errors.join("; "),
      };
    }
    const incoming = validated.file;
    const summary = `Будут заменены ${file.trips.length} поездок на ${incoming.trips.length}. Перед заменой сохранится автобэкап текущего файла.`;
    return {
      ok: true as const,
      summary,
      apply: () => {
        const backup = JSON.stringify(file, null, 2);
        try {
          localStorage.setItem(
            `journey-folder.autobackup.${Date.now()}`,
            backup,
          );
        } catch {
          // still allow import; user was warned
        }
        replaceFile({
          ...incoming,
          storageStamp: file.storageStamp,
        });
      },
    };
  }, [file, replaceFile]);

  const reloadFromStorage = useCallback(() => {
    const store = storeRef.current;
    if (!store) return;
    const loaded = store.load();
    if (loaded.ok) {
      setFile(loaded.file);
      setKnownStamp(loaded.rawStamp);
      setStatus({ kind: "ready" });
      pendingDraft.current = null;
    }
  }, []);

  const retrySave = useCallback(() => {
    const draft = pendingDraft.current ?? file;
    const store = storeRef.current;
    if (!store) return;
    const stamp = store.peekStamp() ?? knownStamp;
    persistWithStamp(draft, stamp);
  }, [file, knownStamp, persistWithStamp]);

  const activeTrip = useMemo(() => {
    if (!file.activeTripId) return null;
    return file.trips.find((t) => t.id === file.activeTripId) ?? null;
  }, [file]);

  const value: TripContextValue = {
    status,
    file,
    activeTrip,
    offlineReady,
    setOfflineReady,
    touchTrip,
    replaceFile,
    loadFixture,
    exportBackupJson,
    tryImportJson,
    reloadFromStorage,
    retrySave,
    exportDraftJson,
  };

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip(): TripContextValue {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error("useTrip outside provider");
  return ctx;
}
