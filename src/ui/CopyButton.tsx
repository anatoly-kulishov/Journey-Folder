"use client";

import { useState } from "react";

export function CopyButton({ value, label = "копир." }: { value: string; label?: string }) {
  const [toast, setToast] = useState(false);
  const [fallback, setFallback] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setToast(true);
      setFallback(false);
      window.setTimeout(() => setToast(false), 1600);
    } catch {
      setFallback(true);
    }
  }

  return (
    <>
      <button type="button" className="btn" onClick={() => void onCopy()}>
        {label}
      </button>
      {fallback ? (
        <span className="v" style={{ userSelect: "all" }}>
          {value}
        </span>
      ) : null}
      {toast ? <div className="toast">Скопировано</div> : null}
    </>
  );
}
