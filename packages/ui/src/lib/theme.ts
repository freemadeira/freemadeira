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
  const forced = new URLSearchParams(location.search).get("theme");
  const stored = () => {
    try { return localStorage.getItem("theme"); } catch { return null; }
  };
  const apply = () => {
    const mode = forced || stored() || (media.matches ? "dark" : "light");
    root.classList.toggle("dark", mode === "dark");
  };
  apply();
  media.addEventListener("change", apply);
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("[data-theme-toggle]")) return;
    const next = root.classList.contains("dark") ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch {}
    root.classList.toggle("dark", next === "dark");
  });
})();`;
