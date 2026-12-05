"use client";

import { PartnerGlance } from "@/ui/PartnerGlance";
import { useCanEdit } from "@/ui/hooks/useCanEdit";
import { useTrip } from "@/ui/TripContext";

export function GlanceApp() {
  const { status, activeTrip } = useTrip();
  useCanEdit();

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

  if (!activeTrip) {
    return (
      <main id="main">
        <header className="page-head">
          <h1 className="trip-title">Обзор</h1>
          <p className="trip-meta">
            Нет поездки на этом устройстве. Откройте вкладку Досье.
          </p>
        </header>
        <section className="card">
          <p className="lede">
            Обзор показывает то же, что уйдёт партнёру: время переезда и адрес.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main id="main">
      <PartnerGlance
        trip={activeTrip}
        mode="live"
        exportedAt={activeTrip.lastModified}
        includeAddress
        showCopy
      />
    </main>
  );
}
