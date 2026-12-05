"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useTrip } from "@/ui/TripContext";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const onGlance = pathname.includes("/glance");
  const onDossier = !onGlance;
  const { activeTrip, status, offlineReady } = useTrip();

  const saveHint =
    status.kind === "saveError"
      ? "Не сохранено"
      : status.kind === "ready" || status.kind === "loading"
        ? offlineReady
          ? "Офлайн готов"
          : null
        : null;

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        К содержимому
      </a>

      <header className="app-bar">
        <div className="app-bar-inner">
          <div className="app-bar-text">
            <p className="app-bar-brand">Journey Folder</p>
            <p className="app-bar-screen">
              {onGlance ? "Обзор" : "Досье"}
              {activeTrip ? ` · ${activeTrip.title}` : ""}
            </p>
          </div>
          {saveHint ? (
            <p
              className={
                status.kind === "saveError"
                  ? "app-bar-status is-error"
                  : "app-bar-status"
              }
            >
              {saveHint}
            </p>
          ) : null}
        </div>
      </header>

      <div className="app-body">{children}</div>

      <nav className="tabbar" aria-label="Главные экраны">
        <div className="tabbar-inner" role="tablist">
          <Link
            href="/"
            className={onDossier ? "tab active" : "tab"}
            aria-current={onDossier ? "page" : undefined}
          >
            <span className="tab-label">Досье</span>
            <span className="tab-hint">План</span>
          </Link>
          <Link
            href="/glance/"
            className={onGlance ? "tab active" : "tab"}
            aria-current={onGlance ? "page" : undefined}
          >
            <span className="tab-label">Обзор</span>
            <span className="tab-hint">Партнёр</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
