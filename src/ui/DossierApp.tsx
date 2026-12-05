"use client";

import { useEffect, useMemo, useState } from "react";
import { cloneTripStructure } from "@/domain/cloneTrip";
import {
  formatRuDate,
  formatRuDateTime,
  todayLocalIso,
} from "@/domain/dates";
import { newId } from "@/domain/ids";
import { intakeUrl } from "@/domain/intakeUrl";
import {
  citiesOnDate,
  selectOpenByToday,
  sortOpenItemsChrono,
} from "@/domain/openItems";
import {
  downloadBlob,
  partnerHtmlContainsLeak,
  renderPartnerSnapshotHtml,
} from "@/domain/partnerSnapshot";
import {
  buildRouteBoard,
  pickNextTransport,
  transportKindLabel,
} from "@/domain/routeBoard";
import type { OpenItem, Trip } from "@/domain/types";
import { useActiveSection } from "@/ui/hooks/useActiveSection";
import { useCanEdit } from "@/ui/hooks/useCanEdit";
import { registerServiceWorker } from "@/ui/registerSw";
import { scrollToSection } from "@/ui/scrollToSection";
import { useTrip } from "@/ui/TripContext";
import { CopyButton } from "@/ui/CopyButton";

type UndoState = { message: string; before: Trip } | null;

export function DossierApp() {
  const {
    status,
    file,
    activeTrip,
    setOfflineReady,
    touchTrip,
    replaceFile,
    loadFixture,
    exportBackupJson,
    exportDraftJson,
    tryImportJson,
    retrySave,
  } = useTrip();
  const canEdit = useCanEdit();
  const today = todayLocalIso();

  const [menuOpen, setMenuOpen] = useState(false);
  const [includeAddress, setIncludeAddress] = useState(true);
  const [sheetHtml, setSheetHtml] = useState<string | null>(null);
  const [sheetMeta, setSheetMeta] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [importApply, setImportApply] = useState<(() => void) | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [undo, setUndo] = useState<UndoState>(null);
  const [urlDraft, setUrlDraft] = useState("");
  const [swUpdate, setSwUpdate] = useState<(() => void) | null>(null);

  useEffect(() => {
    void registerServiceWorker({
      onReady: setOfflineReady,
      onUpdateAvailable: (apply) => setSwUpdate(() => apply),
    });
  }, [setOfflineReady]);

  useEffect(() => {
    if (!undo) return;
    const t = window.setTimeout(() => setUndo(null), 5000);
    return () => window.clearTimeout(t);
  }, [undo]);

  const trip = activeTrip;

  const openCount = trip
    ? trip.openItems.filter((o) => o.status === "open").length
    : 0;

  const sectionIds = useMemo(() => {
    if (!trip) return [] as string[];
    return [
      "today",
      "open",
      "route",
      ...trip.cities.map((c) => `city-${c.id}`),
      "more",
    ];
  }, [trip]);
  const activeSection = useActiveSection(sectionIds);

  const dateRange =
    trip?.dateFrom && trip.dateTo
      ? `${formatRuDate(trip.dateFrom)} - ${formatRuDate(trip.dateTo)}`
      : trip?.dateFrom
        ? formatRuDate(trip.dateFrom)
        : null;

  if (status.kind === "loading") {
    return (
      <main id="main">
        <div className="card">
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      </main>
    );
  }

  return (
    <>
      {!trip ? (
        <main id="main">
          <header className="page-head">
            <h1 className="trip-title">Нет поездки</h1>
            <p className="trip-meta">
              Создайте план на ноутбуке. Обзор для партнёра - вкладка внизу.
            </p>
          </header>
          <EmptyState
            canEdit={canEdit}
            onCreate={() => createBlank()}
            onFixture={loadFixture}
          />
        </main>
      ) : (
        <>
          <header className="top">
            <div className="page-head">
              <div className="trip-title-row">
                <h1 className="trip-title">{trip.title}</h1>
                <div className="head-actions">
                  <div className="menu edit-only">
                    <button
                      type="button"
                      className="btn"
                      aria-expanded={menuOpen}
                      aria-haspopup="menu"
                      aria-label="Меню поездки"
                      onClick={() => setMenuOpen((v) => !v)}
                    >
                      ···
                    </button>
                    {menuOpen ? (
                      <div className="menu-panel" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            openSnapshot(trip);
                          }}
                        >
                          Снимок для партнёра
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            downloadBlob(
                              `journey-folder-backup-${Date.now()}.json`,
                              exportBackupJson(),
                              "application/json",
                            );
                          }}
                        >
                          Резервная копия
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            const cloned = cloneTripStructure(
                              trip,
                              `${trip.title} (копия)`,
                            );
                            replaceFile({
                              ...file,
                              trips: [...file.trips, cloned],
                              activeTripId: cloned.id,
                            });
                          }}
                        >
                          Новая из этой
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            loadFixture();
                          }}
                        >
                          Демо-поездка
                        </button>
                        <label
                          className="btn"
                          style={{
                            display: "block",
                            margin: 0,
                            textAlign: "left",
                            fontWeight: 650,
                          }}
                        >
                          Импорт JSON
                          <input
                            type="file"
                            accept="application/json,.json"
                            hidden
                            onChange={async (e) => {
                              setMenuOpen(false);
                              const f = e.target.files?.[0];
                              e.target.value = "";
                              if (!f) return;
                              const text = await f.text();
                              const result = tryImportJson(text);
                              if (!result.ok) {
                                setImportMsg(result.message);
                                setImportApply(null);
                                return;
                              }
                              setImportMsg(result.summary);
                              setImportApply(() => result.apply);
                            }}
                          />
                        </label>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
              <p className="trip-meta">
                {dateRange}
                {status.kind === "saveError" ? (
                  <>
                    {dateRange ? " · " : null}
                    <span className="save-err">Не сохранено</span>
                    <span className="btn-row" style={{ display: "inline-flex", margin: "0 0 0 8px" }}>
                      <button type="button" className="btn" onClick={retrySave}>
                        Повторить
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          downloadBlob(
                            `journey-folder-draft-${Date.now()}.json`,
                            exportDraftJson(),
                            "application/json",
                          )
                        }
                      >
                        Выгрузить
                      </button>
                    </span>
                  </>
                ) : null}
              </p>
            </div>
          </header>
          <nav className="chips chips-sticky" aria-label="Разделы">
            <div className="chips-inner">
              {(
                [
                  { id: "today", label: "Сегодня" },
                  {
                    id: "open",
                    label: `Открыто${openCount ? ` ${openCount}` : ""}`,
                  },
                  { id: "route", label: "Маршрут" },
                  ...trip.cities
                    .slice()
                    .sort((a, b) => a.sortOrder - b.sortOrder)
                    .map((c) => ({ id: `city-${c.id}`, label: c.name })),
                  { id: "more", label: "Ещё" },
                ] as { id: string; label: string }[]
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className={
                    activeSection === chip.id ? "chip active" : "chip"
                  }
                  aria-current={
                    activeSection === chip.id ? "true" : undefined
                  }
                  onClick={() => scrollToSection(chip.id)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </nav>

          <main id="main">
            {status.kind === "error" ? (
              <div className="banner danger" role="alert">
                {status.message}
              </div>
            ) : null}
            {importMsg ? (
              <div className="banner warn" role="status">
                {importMsg}
                {importApply ? (
                  <div className="btn-row">
                    <button
                      type="button"
                      className="btn danger"
                      onClick={() => {
                        importApply();
                        setImportApply(null);
                        setImportMsg("Импорт выполнен.");
                      }}
                    >
                      Подтвердить замену
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setImportApply(null);
                        setImportMsg(null);
                      }}
                    >
                      Отмена
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
            {swUpdate ? (
              <div className="banner warn" role="status">
                Доступна новая версия оболочки. Сохраните правки, затем обновите.
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => {
                      const apply = swUpdate;
                      setSwUpdate(null);
                      apply();
                    }}
                  >
                    Обновить
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setSwUpdate(null)}
                  >
                    Позже
                  </button>
                </div>
              </div>
            ) : null}

            <TodaySection
              trip={trip}
              today={today}
              canEdit={canEdit}
              expanded={expanded}
              setExpanded={setExpanded}
              touchTrip={touchTrip}
            />
            <OpenSection
              trip={trip}
              canEdit={canEdit}
              expanded={expanded}
              setExpanded={setExpanded}
              touchTrip={touchTrip}
              onDelete={(item) => {
                const before = structuredClone(trip);
                touchTrip((t) => ({
                  ...t,
                  openItems: t.openItems.filter((o) => o.id !== item.id),
                }));
                setUndo({ message: `Удалено: ${item.title}`, before });
              }}
            />
            <RouteSection
              trip={trip}
              canEdit={canEdit}
              expanded={expanded}
              setExpanded={setExpanded}
              touchTrip={touchTrip}
            />
            {trip.cities
              .slice()
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((city) => (
                <CitySection
                  key={city.id}
                  trip={trip}
                  cityId={city.id}
                  canEdit={canEdit}
                  expanded={expanded}
                  setExpanded={setExpanded}
                  touchTrip={touchTrip}
                />
              ))}
            <MoreSection
              trip={trip}
              canEdit={canEdit}
              urlDraft={urlDraft}
              setUrlDraft={setUrlDraft}
              touchTrip={touchTrip}
              includeAddress={includeAddress}
              setIncludeAddress={setIncludeAddress}
            />
          </main>
        </>
      )}

      {undo ? (
        <div className="undo-bar" role="status">
          <span>{undo.message}</span>
          <button
            type="button"
            onClick={() => {
              replaceFile({
                ...file,
                trips: file.trips.map((x) =>
                  x.id === undo.before.id ? undo.before : x,
                ),
              });
              setUndo(null);
            }}
          >
            Отменить
          </button>
        </div>
      ) : null}

      {sheetHtml ? (
        <div
          className="sheet"
          role="dialog"
          aria-modal="true"
          onClick={() => setSheetHtml(null)}
        >
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <h3>Снимок для партнёра</h3>
            <p className="lede">{sheetMeta}</p>
            <div className="preview-box">{stripPreview(sheetHtml)}</div>
            <div className="btn-row">
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  downloadBlob(
                    `journey-folder-partner-${Date.now()}.html`,
                    sheetHtml,
                    "text/html;charset=utf-8",
                  );
                  setSheetHtml(null);
                }}
              >
                Скачать HTML
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setSheetHtml(null)}
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );

  function openSnapshot(t: Trip) {
    const exportedAt = new Date().toISOString();
    const html = renderPartnerSnapshotHtml(t, {
      includeBookedStayAddress: includeAddress,
      exportedAt,
    });
    const leaks = partnerHtmlContainsLeak(html, t);
    if (leaks.length) {
      setImportMsg(`Снимок заблокирован: ${leaks.join(", ")}`);
      return;
    }
    setSheetMeta(
      `${formatRuDateTime(exportedAt)} · адрес жилья: ${includeAddress ? "да" : "нет"}`,
    );
    setSheetHtml(html);
  }

  function createBlank() {
    const id = newId("trip");
    const a = newId("city");
    const b = newId("city");
    replaceFile({
      version: 1,
      trips: [
        {
          id,
          title: "Новая поездка",
          lastModified: new Date().toISOString(),
          homeCurrency: "EUR",
          travelers: [],
          cities: [
            { id: a, name: "Город 1", sortOrder: 0, stays: [], places: [] },
            { id: b, name: "Город 2", sortOrder: 1, stays: [], places: [] },
          ],
          openItems: [],
          transports: [],
          docRules: [],
          copyPins: [],
        },
      ],
      activeTripId: id,
      storageStamp: file.storageStamp,
    });
  }
}

function stripPreview(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 700);
}

function EmptyState({
  canEdit,
  onCreate,
  onFixture,
}: {
  canEdit: boolean;
  onCreate: () => void;
  onFixture: () => void;
}) {
  return (
    <section className="card">
      <p className="lede" style={{ marginTop: 0 }}>
        {canEdit
          ? "Создайте поездку на этом ноутбуке. Партнёру потом уйдёт снимок."
          : "Откройте Journey Folder на ноутбуке, чтобы вести план. На телефоне - вкладка Обзор или HTML-снимок."}
      </p>
      {canEdit ? (
        <div className="btn-row">
          <button type="button" className="btn primary" onClick={onCreate}>
            Создать поездку
          </button>
          <button type="button" className="btn" onClick={onFixture}>
            Демо-поездка
          </button>
        </div>
      ) : null}
    </section>
  );
}

function TodaySection({
  trip,
  today,
  canEdit,
  expanded,
  setExpanded,
  touchTrip,
}: {
  trip: Trip;
  today: string;
  canEdit: boolean;
  expanded: string | null;
  setExpanded: (id: string | null) => void;
  touchTrip: (fn: (t: Trip) => Trip) => void;
}) {
  const cities = citiesOnDate(trip, today);
  const buckets = selectOpenByToday(trip, today, 3);
  const nearest =
    buckets.overdue[0] ?? buckets.today[0] ?? buckets.upcoming[0] ?? null;
  const next = pickNextTransport(trip, today);
  const planCity = cities.map((c) => c.name).join(", ") || "не задан";

  return (
    <section className="card" id="today">
      <h2>Сегодня · {formatRuDate(today).toUpperCase()}</h2>
      <p className="lede">По плану: {planCity}</p>

      {nearest ? (
        <div
          className={
            expanded === `open-${nearest.id}`
              ? "line-block is-open"
              : "line-block"
          }
        >
          <LineButton
            when={nearest.deadline ? formatRuDate(nearest.deadline) : "-"}
            title={`Ближайший дедлайн · ${nearest.title}`}
            sub={
              nearest.deadline
                ? `до ${formatRuDate(nearest.deadline)}`
                : undefined
            }
            expanded={expanded === `open-${nearest.id}`}
            onClick={() =>
              setExpanded(
                expanded === `open-${nearest.id}`
                  ? null
                  : `open-${nearest.id}`,
              )
            }
          />
          {canEdit && expanded === `open-${nearest.id}` ? (
            <OpenEditor
              trip={trip}
              itemId={nearest.id}
              touchTrip={touchTrip}
            />
          ) : null}
        </div>
      ) : null}

      {next ? (
        <div
          className={
            expanded === `tr-${next.id}` ? "line-block is-open" : "line-block"
          }
        >
          <LineButton
            when={next.date ? formatRuDate(next.date) : "-"}
            title={`Следующий переезд · ${next.fromLabel} → ${next.toLabel}`}
            sub={`${next.time ?? "-"} · ${transportKindLabel(next.kind)}`}
            expanded={expanded === `tr-${next.id}`}
            onClick={() =>
              setExpanded(
                expanded === `tr-${next.id}` ? null : `tr-${next.id}`,
              )
            }
          />
          {canEdit && expanded === `tr-${next.id}` ? (
            <TransportEditor
              trip={trip}
              transportId={next.id}
              touchTrip={touchTrip}
              onDone={() => setExpanded(`tr-${next.id}`)}
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function OpenSection({
  trip,
  canEdit,
  expanded,
  setExpanded,
  touchTrip,
  onDelete,
}: {
  trip: Trip;
  canEdit: boolean;
  expanded: string | null;
  setExpanded: (id: string | null) => void;
  touchTrip: (fn: (t: Trip) => Trip) => void;
  onDelete: (item: OpenItem) => void;
}) {
  const items = sortOpenItemsChrono(trip.openItems).filter(
    (o) => o.status === "open",
  );

  return (
    <section className="card" id="open">
      <div className="card-head">
        <h2>Открыто</h2>
        {canEdit ? (
          <button
            type="button"
            className="btn ghost edit-only"
            onClick={() =>
              touchTrip((t) => ({
                ...t,
                openItems: [
                  ...t.openItems,
                  {
                    id: newId("open"),
                    title: "Новая задача",
                    status: "open",
                    priority: 0,
                    sortOrder: t.openItems.length,
                  },
                ],
              }))
            }
          >
            + Задача
          </button>
        ) : null}
      </div>
      {items.length === 0 ? <p className="muted">Пока пусто.</p> : null}
      {items.map((item) => {
        const id = `open-${item.id}`;
        const late =
          item.deadline && item.deadline < todayLocalIso() ? "late" : "open";
        const open = expanded === id;
        return (
          <div
            key={item.id}
            className={open ? "line-block is-open" : "line-block"}
          >
            <LineButton
              when={item.deadline ? formatRuDate(item.deadline) : "-"}
              title={item.title}
              sub={[
                item.deadline ? `До ${formatRuDate(item.deadline)}` : null,
                item.cityStayId
                  ? trip.cities.find((c) => c.id === item.cityStayId)?.name
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              tag={late}
              tagLabel={late === "late" ? "просрочено" : "открыто"}
              expanded={open}
              onClick={() => setExpanded(open ? null : id)}
            />
            {canEdit && open ? (
              <OpenEditor
                trip={trip}
                itemId={item.id}
                touchTrip={touchTrip}
                onDelete={() => onDelete(item)}
              />
            ) : null}
          </div>
        );
      })}
    </section>
  );
}

function RouteSection({
  trip,
  canEdit,
  expanded,
  setExpanded,
  touchTrip,
}: {
  trip: Trip;
  canEdit: boolean;
  expanded: string | null;
  setExpanded: (id: string | null) => void;
  touchTrip: (fn: (t: Trip) => Trip) => void;
}) {
  const rows = buildRouteBoard(trip);
  return (
    <section className="card" id="route">
      <div className="card-head">
        <h2>Маршрут</h2>
        {canEdit ? (
          <button
            type="button"
            className="btn ghost edit-only"
            onClick={() => {
              const cities = [...trip.cities].sort(
                (a, b) => a.sortOrder - b.sortOrder,
              );
              const from = cities[0];
              const to = cities[1] ?? cities[0];
              if (!from || !to) return;
              touchTrip((t) => ({
                ...t,
                transports: [
                  ...t.transports,
                  {
                    id: newId("tr"),
                    kind: "other",
                    title: `${from.name} → ${to.name}`,
                    fromLabel: from.name,
                    toLabel: to.name,
                    status: "needed",
                    fromCityId: from.id,
                    toCityId: to.id,
                  },
                ],
              }));
            }}
          >
            + Переезд
          </button>
        ) : null}
      </div>
      {rows.map((row) => {
        if (row.kind === "city") {
          return (
            <LineButton
              key={row.id}
              when={row.dateLabel}
              title={row.title}
              onClick={() => {
                document
                  .getElementById(`city-${row.city.id}`)
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          );
        }
        const id = `tr-${row.transport.id}`;
        const open = expanded === id;
        return (
          <div
            key={row.id}
            className={open ? "line-block is-open" : "line-block"}
          >
            <LineButton
              when={row.dateLabel}
              title={row.title}
              sub={row.detail}
              expanded={open}
              onClick={() => setExpanded(open ? null : id)}
            />
            {canEdit && open ? (
              <TransportEditor
                trip={trip}
                transportId={row.transport.id}
                touchTrip={touchTrip}
              />
            ) : null}
          </div>
        );
      })}
    </section>
  );
}

function CitySection({
  trip,
  cityId,
  canEdit,
  expanded,
  setExpanded,
  touchTrip,
}: {
  trip: Trip;
  cityId: string;
  canEdit: boolean;
  expanded: string | null;
  setExpanded: (id: string | null) => void;
  touchTrip: (fn: (t: Trip) => Trip) => void;
}) {
  const city = trip.cities.find((c) => c.id === cityId);
  if (!city) return null;

  return (
    <section className="card" id={`city-${city.id}`}>
      <div className="card-head">
        <h2>{city.name}</h2>
        {canEdit ? (
          <button
            type="button"
            className="btn ghost edit-only"
            onClick={() =>
              touchTrip((t) => ({
                ...t,
                cities: t.cities.map((c) =>
                  c.id !== city.id
                    ? c
                    : {
                        ...c,
                        stays: [
                          ...c.stays,
                          {
                            id: newId("stay"),
                            title: "Новое жильё",
                            status: "candidate",
                          },
                        ],
                      },
                ),
              }))
            }
          >
            + Добавить
          </button>
        ) : null}
      </div>
      {city.stays.map((stay) => {
        const id = `stay-${stay.id}`;
        const open = expanded === id;
        return (
          <div
            key={stay.id}
            className={open ? "line-block is-open" : "line-block"}
          >
            <LineButton
              when="Жильё"
              title={stay.title}
              sub={[
                stay.status === "booked" ? "Забронировано" : "Кандидат",
                stay.dateFrom && stay.dateTo
                  ? `${formatRuDate(stay.dateFrom)} - ${formatRuDate(stay.dateTo)}`
                  : null,
                stay.address,
              ]
                .filter(Boolean)
                .join(" · ")}
              tag={stay.status === "booked" ? undefined : "open"}
              tagLabel={stay.status === "booked" ? undefined : "кандидат"}
              expanded={open}
              onClick={() => setExpanded(open ? null : id)}
            />
            {open ? (
              <div className="expand">
                {stay.address ? (
                  <p className="hint-address">{stay.address}</p>
                ) : null}
                {stay.address ? (
                  <div className="btn-row">
                    <CopyButton value={stay.address} label="Копировать" />
                  </div>
                ) : null}
                {canEdit ? (
                  <StayEditor
                    trip={trip}
                    cityId={city.id}
                    stayId={stay.id}
                    touchTrip={touchTrip}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
      {city.places.map((p) => (
        <div key={p.id} className="line" style={{ cursor: "default" }}>
          <span className="when">{p.tag}</span>
          <span className="body">
            <span className="t">
              {p.mapsUrl ? (
                <a href={p.mapsUrl} target="_blank" rel="noreferrer">
                  {p.title}
                </a>
              ) : (
                p.title
              )}
            </span>
          </span>
        </div>
      ))}
    </section>
  );
}

function MoreSection({
  trip,
  canEdit,
  urlDraft,
  setUrlDraft,
  touchTrip,
  includeAddress,
  setIncludeAddress,
}: {
  trip: Trip;
  canEdit: boolean;
  urlDraft: string;
  setUrlDraft: (v: string) => void;
  touchTrip: (fn: (t: Trip) => Trip) => void;
  includeAddress: boolean;
  setIncludeAddress: (v: boolean) => void;
}) {
  const [foreign, setForeign] = useState(trip.fxForeignCurrency ?? "USD");
  const [rate, setRate] = useState(
    trip.fxRate !== undefined ? String(trip.fxRate) : "",
  );

  return (
    <section className="card" id="more">
      <h2>Ещё</h2>
      <p className="lede">
        Участники, курсы, ссылки. Не отвлекают от ближайших действий сверху.
      </p>

      {trip.travelers.length ? (
        <>
          <p className="part">Участники</p>
          {trip.travelers.map((t) => (
            <div key={t.id} className="line" style={{ cursor: "default" }}>
              <span className="when">·</span>
              <span className="body">
                <span className="t">{t.name}</span>
              </span>
            </div>
          ))}
        </>
      ) : null}

      <p className="part">Курсы</p>
      <p className="muted">Домашняя валюта: {trip.homeCurrency}</p>
      {canEdit ? (
        <div className="edit-only">
          <div className="field">
            <label htmlFor="fx">1 {foreign} = ? {trip.homeCurrency}</label>
            <input
              id="fx"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              inputMode="decimal"
            />
          </div>
          <div className="field">
            <label htmlFor="fxc">Валюта цены</label>
            <input
              id="fxc"
              value={foreign}
              onChange={(e) => setForeign(e.target.value.toUpperCase())}
            />
          </div>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              const n = Number(rate.replace(",", "."));
              if (!Number.isFinite(n) || n <= 0) return;
              touchTrip((t) => ({
                ...t,
                fxForeignCurrency: foreign,
                fxRate: n,
                fxUpdatedAt: new Date().toISOString(),
              }));
            }}
          >
            Готово
          </button>
        </div>
      ) : null}

      {canEdit ? (
        <div className="edit-only">
          <p className="part">Ссылка</p>
          <div className="field">
            <label htmlFor="url">URL</label>
            <input
              id="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://"
            />
          </div>
          <button
            type="button"
            className="btn"
            disabled={!urlDraft.trim()}
            onClick={() => {
              const url = urlDraft.trim();
              const h = intakeUrl(url);
              const cityId = trip.cities[0]?.id;
              touchTrip((t) => {
                if (!cityId || h.kind !== "stay") {
                  return {
                    ...t,
                    openItems: [
                      ...t.openItems,
                      {
                        id: newId("open"),
                        title: h.title,
                        status: "open",
                        priority: 0,
                        url,
                        sortOrder: t.openItems.length,
                      },
                    ],
                  };
                }
                return {
                  ...t,
                  cities: t.cities.map((c) =>
                    c.id !== cityId
                      ? c
                      : {
                          ...c,
                          stays: [
                            ...c.stays,
                            {
                              id: newId("stay"),
                              title: h.title,
                              status: "candidate",
                              url,
                            },
                          ],
                        },
                  ),
                };
              });
              setUrlDraft("");
            }}
          >
            Добавить ссылку
          </button>
          <label className="check-row">
            <input
              type="checkbox"
              checked={includeAddress}
              onChange={(e) => setIncludeAddress(e.target.checked)}
            />
            <span>В снимок партнёра включать адрес жилья</span>
          </label>
        </div>
      ) : null}
    </section>
  );
}

function LineButton({
  when,
  title,
  sub,
  tag,
  tagLabel,
  expanded,
  onClick,
}: {
  when: string;
  title: string;
  sub?: string;
  tag?: "open" | "late";
  tagLabel?: string;
  expanded?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="line"
      onClick={onClick}
      aria-expanded={expanded}
    >
      <span className="when">{when}</span>
      <span className="body">
        <span className="t">
          {title}{" "}
          {tag && tagLabel ? (
            <span className={`tag ${tag}`}>{tagLabel}</span>
          ) : null}
        </span>
        {sub ? <span className="s">{sub}</span> : null}
      </span>
      <span className="chev" aria-hidden>
        {expanded ? "▾" : "→"}
      </span>
    </button>
  );
}

function OpenEditor({
  trip,
  itemId,
  touchTrip,
  onDelete,
}: {
  trip: Trip;
  itemId: string;
  touchTrip: (fn: (t: Trip) => Trip) => void;
  onDelete?: () => void;
}) {
  const item = trip.openItems.find((o) => o.id === itemId);
  const [title, setTitle] = useState(item?.title ?? "");
  const [deadline, setDeadline] = useState(item?.deadline ?? "");
  useEffect(() => {
    setTitle(item?.title ?? "");
    setDeadline(item?.deadline ?? "");
  }, [item?.id, item?.title, item?.deadline]);
  if (!item) return null;

  return (
    <div className="expand edit-only">
      <div className="field">
        <label htmlFor={`ot-${item.id}`}>Задача</label>
        <input
          id={`ot-${item.id}`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor={`od-${item.id}`}>Дедлайн</label>
        <input
          id={`od-${item.id}`}
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
      </div>
      <div className="btn-row">
        <button
          type="button"
          className="btn primary"
          onClick={() =>
            touchTrip((t) => ({
              ...t,
              openItems: t.openItems.map((o) =>
                o.id === item.id
                  ? {
                      ...o,
                      title: title.trim() || o.title,
                      deadline: deadline || undefined,
                    }
                  : o,
              ),
            }))
          }
        >
          Готово
        </button>
        <button
          type="button"
          className="btn"
          onClick={() =>
            touchTrip((t) => ({
              ...t,
              openItems: t.openItems.map((o) =>
                o.id === item.id ? { ...o, status: "done" } : o,
              ),
            }))
          }
        >
          Сделано
        </button>
        {onDelete ? (
          <button type="button" className="btn danger" onClick={onDelete}>
            Удалить
          </button>
        ) : null}
      </div>
    </div>
  );
}

function TransportEditor({
  trip,
  transportId,
  touchTrip,
  onDone,
}: {
  trip: Trip;
  transportId: string;
  touchTrip: (fn: (t: Trip) => Trip) => void;
  onDone?: () => void;
}) {
  const t = trip.transports.find((x) => x.id === transportId);
  const [time, setTime] = useState(t?.time ?? "");
  useEffect(() => setTime(t?.time ?? ""), [t?.id, t?.time]);
  if (!t) return null;

  const destCity = t.toCityId
    ? trip.cities.find((c) => c.id === t.toCityId)
    : trip.cities.find((c) => c.name === t.toLabel);
  const destStay = destCity?.stays.find((s) => s.status === "booked");
  const destAddress = destStay?.address;

  return (
    <div className="expand edit-only">
      <p className="muted" style={{ margin: "0 0 8px" }}>
        {t.fromLabel} → {t.toLabel}
        {t.date ? ` · ${formatRuDate(t.date)}` : ""}
      </p>
      {destAddress ? (
        <>
          <p className="part" style={{ marginTop: 0, marginBottom: 4 }}>
            Адрес назначения
          </p>
          <p className="hint-address">{destAddress}</p>
        </>
      ) : null}
      <div className="field">
        <label htmlFor={`tm-${t.id}`}>Время</label>
        <input
          id={`tm-${t.id}`}
          value={time}
          onChange={(e) => setTime(e.target.value)}
          placeholder="10:00"
          autoComplete="off"
        />
      </div>
      <div className="btn-row">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            touchTrip((tr) => ({
              ...tr,
              transports: tr.transports.map((x) =>
                x.id === t.id ? { ...x, time: time.trim() || undefined } : x,
              ),
            }));
            onDone?.();
          }}
        >
          Готово
        </button>
      </div>
    </div>
  );
}

function StayEditor({
  trip,
  cityId,
  stayId,
  touchTrip,
}: {
  trip: Trip;
  cityId: string;
  stayId: string;
  touchTrip: (fn: (t: Trip) => Trip) => void;
}) {
  const stay = trip.cities
    .find((c) => c.id === cityId)
    ?.stays.find((s) => s.id === stayId);
  const [address, setAddress] = useState(stay?.address ?? "");
  useEffect(() => setAddress(stay?.address ?? ""), [stay?.id, stay?.address]);
  if (!stay) return null;

  return (
    <div className="expand edit-only">
      <div className="field">
        <label htmlFor={`ad-${stay.id}`}>Адрес</label>
        <input
          id={`ad-${stay.id}`}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>
      <button
        type="button"
        className="btn primary"
        onClick={() =>
          touchTrip((t) => ({
            ...t,
            cities: t.cities.map((c) =>
              c.id !== cityId
                ? c
                : {
                    ...c,
                    stays: c.stays.map((x) =>
                      x.id === stay.id
                        ? {
                            ...x,
                            address: address.trim() || undefined,
                            includeAddressInPartnerSnapshot: true,
                            status: "booked",
                          }
                        : x,
                    ),
                  },
            ),
          }))
        }
      >
        Готово
      </button>
    </div>
  );
}
