"use client";

import { buildPartnerView } from "@/domain/partnerSnapshot";
import type { Trip } from "@/domain/types";
import { CopyButton } from "@/ui/CopyButton";
import { scrollToSection } from "@/ui/scrollToSection";

type Props = {
  trip: Trip;
  /** Live glance vs frozen snapshot framing */
  mode: "live" | "snapshot";
  exportedAt: string;
  includeAddress: boolean;
  showCopy?: boolean;
};

export function PartnerGlance({
  trip,
  mode,
  exportedAt,
  includeAddress,
  showCopy = false,
}: Props) {
  const view = buildPartnerView(trip, {
    includeBookedStayAddress: includeAddress,
    exportedAt,
  });

  return (
    <>
      <header className="glance-head">
        <h1 className="trip-title">{view.title}</h1>
        <p className="trip-meta">
          {mode === "snapshot"
            ? `Снимок от ${view.exportedAtLabel} · Только просмотр`
            : `Обновлено ${view.exportedAtLabel} · Как у партнёра`}
        </p>
      </header>

      <section className="glance-hero" aria-label="Главное">
        <div className="block">
          <p className="eyebrow">
            {mode === "snapshot"
              ? "Следующий переезд по снимку"
              : "Следующий переезд"}
          </p>
          {view.nextTransport ? (
            <>
              <p className="when">
                {view.nextTransport.dateLabel}
                {view.nextTransport.time
                  ? ` · ${view.nextTransport.time}`
                  : ""}
              </p>
              <p className="dir">
                {view.nextTransport.from} → {view.nextTransport.to}
              </p>
              <p className="kind">{view.nextTransport.kind}</p>
            </>
          ) : (
            <p className="when">Не указан</p>
          )}
        </div>
        {view.bookedStay ? (
          <div className="block">
            <p className="eyebrow">Жильё · {view.bookedStay.cityName}</p>
            <p className="dir">{view.bookedStay.title}</p>
            <p className="kind">
              {view.bookedStay.datesLabel} · Забронировано
            </p>
            {view.bookedStay.address ? (
              <p className="address">{view.bookedStay.address}</p>
            ) : null}
            {showCopy && view.bookedStay.address ? (
              <div className="btn-row">
                <CopyButton value={view.bookedStay.address} label="Копировать" />
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      <nav className="chips glance-chips" aria-label="Разделы">
        <div className="chips-inner">
          <button
            type="button"
            className="chip"
            onClick={() => scrollToSection("route")}
          >
            Маршрут
          </button>
          {view.cities.map((c) => (
            <button
              key={c.name}
              type="button"
              className="chip"
              onClick={() => scrollToSection(`city-${c.name}`)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </nav>

      <section className="card" id="route">
        <p className="part" style={{ marginTop: 0 }}>
          Маршрут
        </p>
        {view.routeLines.map((r, i) => (
          <div
            key={`${r.when}-${r.title}-${i}`}
            className="line"
            style={{ cursor: "default" }}
          >
            <span className="when">{r.when}</span>
            <span className="body">
              <span className="t">{r.title}</span>
              {r.detail ? <span className="s">{r.detail}</span> : null}
            </span>
          </div>
        ))}
      </section>

      {view.cities.map((c) => (
        <section key={c.name} className="card" id={`city-${c.name}`}>
          <h2>{c.name}</h2>
          <p className="lede">{c.windowLabel}</p>
        </section>
      ))}
    </>
  );
}
