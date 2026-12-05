"use client";

import { useEffect, useState } from "react";

/** Desktop editor vs phone view-only for MVP. */
export function useCanEdit(): boolean {
  const [canEdit, setCanEdit] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 700px) and (hover: hover) and (pointer: fine)",
    );
    const apply = () => {
      setCanEdit(mq.matches);
      document.body.classList.toggle("mode-edit", mq.matches);
      document.body.classList.toggle("mode-view", !mq.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      document.body.classList.remove("mode-edit", "mode-view");
    };
  }, []);

  return canEdit;
}
