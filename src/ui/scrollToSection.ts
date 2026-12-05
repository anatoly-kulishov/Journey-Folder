/** Smooth scroll that clears the sticky chip bar. */
export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const chips = document.querySelector("nav.chips-sticky");
  const offset =
    (chips instanceof HTMLElement ? chips.offsetHeight : 56) + 10;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  if (history.replaceState) {
    history.replaceState(null, "", `#${id}`);
  }
}
