"use client";

import { useEffect, useState } from "react";

/** Highlights sticky chip whose section is in the reading band below chips. */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);

  useEffect(() => {
    if (!ids.length || typeof IntersectionObserver === "undefined") return;

    const ratios = new Map<string, number>();

    const measureChipOffset = () => {
      const chips = document.querySelector("nav.chips-sticky");
      return chips instanceof HTMLElement ? chips.offsetHeight : 56;
    };

    let observer: IntersectionObserver | null = null;

    const connect = () => {
      observer?.disconnect();
      const top = measureChipOffset() + 4;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            ratios.set(
              entry.target.id,
              entry.isIntersecting ? entry.intersectionRatio : 0,
            );
          }
          let bestId: string | null = null;
          let best = 0;
          for (const id of ids) {
            const r = ratios.get(id) ?? 0;
            if (r > best) {
              best = r;
              bestId = id;
            }
          }
          if (bestId) setActive(bestId);
        },
        {
          rootMargin: `-${top}px 0px -55% 0px`,
          threshold: [0, 0.1, 0.25, 0.4, 0.6, 0.8, 1],
        },
      );

      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    };

    connect();
    window.addEventListener("resize", connect);
    return () => {
      window.removeEventListener("resize", connect);
      observer?.disconnect();
    };
  }, [ids]);

  return active;
}
