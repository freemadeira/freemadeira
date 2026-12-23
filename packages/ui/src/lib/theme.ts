/**
 * Light and dark for the sites. Put it first in <head>, inline, so the page
 * never flashes the wrong mode:
 *
 *   <script is:inline set:html={themeScript} />
 *
 * It follows the system until a `[data-theme-toggle]` button picks a mode,
 * which is kept in localStorage. `?theme=light` or `?theme=dark` in the URL
 * forces one for that page view, without keeping it (for screenshots).
 */
export const themeScript = `(() => {
  const root = document.documentElement;
  const media = matchMedia("(prefers-color-scheme: dark)");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const forced = new URLSearchParams(location.search).get("theme");
  const stored = () => {
    try { return localStorage.getItem("theme"); } catch { return null; }
  };
  let mode, last;
  const paint = () => root.classList.toggle("dark", mode === "dark");
  const apply = () => {
    mode = forced || stored() || (media.matches ? "dark" : "light");
    paint();
  };
  apply();
  media.addEventListener("change", apply);
  document.addEventListener("click", (event) => {
    // While a switch runs, clicks land on <html>: end it and pass them on.
    if (last && event.target === root) {
      last.skipTransition();
      document.elementFromPoint(event.clientX, event.clientY)?.closest("a, button, summary")?.click();
      return;
    }
    const button = event.target instanceof Element && event.target.closest("[data-theme-toggle]");
    if (!button) return;
    mode = mode === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", mode); } catch {}
    if (!document.startViewTransition || still.matches) return paint();
    const box = button.getBoundingClientRect();
    root.style.setProperty("--sun-x", box.x + box.width / 2 + "px");
    root.style.setProperty("--sun-y", box.y + box.height / 2 + "px");
    const current = last = document.startViewTransition(() => {
      root.dataset.themeSwitch = mode;
      paint();
    });
    current.ready.catch(() => {}); // It rejects when the next click cuts this one short.
    current.finished.finally(() => {
      if (current !== last) return;
      last = null;
      delete root.dataset.themeSwitch;
    });
  });
})();`;
