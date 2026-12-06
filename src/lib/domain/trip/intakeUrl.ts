import type { UrlIntakeHint } from "./types";

export function intakeUrl(rawUrl: string): UrlIntakeHint {
  let host = "";
  let path = "";
  try {
    const u = new URL(rawUrl.trim());
    host = u.hostname.toLowerCase();
    path = u.pathname.toLowerCase();
  } catch {
    return { kind: "link", title: "Ссылка" };
  }

  if (host.includes("booking.com") || host.includes("airbnb.")) {
    const slug = path.split("/").filter(Boolean).pop() ?? "hotel";
    const title = slug
      .replace(/\.html?$/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return { kind: "stay", title: title || "Жильё" };
  }

  if (
    (host.includes("google.") && path.includes("/maps")) ||
    host.includes("maps.app.goo.gl") ||
    (host.includes("goo.gl") && path.length > 1)
  ) {
    return { kind: "place", title: "Место на карте", placeTag: "sight" };
  }

  if (host.includes("vexere.com") || host.includes("12go.")) {
    return {
      kind: "transport",
      title: "Автобус",
      transportKind: "bus",
    };
  }

  return { kind: "link", title: host || "Ссылка", placeTag: "link" };
}
