/*
 * Sus Compagnon - bandeau "compte a rebours" du Ranked (29/12/2026, demande du host).
 * Fin du Ranked de la saison beta le 31/12/2026 a 00:00 (Paris), puis pause jusqu'a la Saison 1 (01/01/2027 00:00 Paris).
 * (La regle "lancee avant la fin = elle compte" est appliquee par le serveur, fonction envoyer-partie.)
 * Fichier separe d'app.js : se place tout seul entre les onglets et l'en-tete de page, disparait apres le debut de la Saison 1.
 */
(function () {
  "use strict";
  const FIN = Date.parse("2026-12-30T23:00:00Z"), S1 = Date.parse("2026-12-31T23:00:00Z");
  if (Date.now() >= S1) return;
  const css = document.createElement("style");
  css.textContent = `
  #rebours-ranked { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px 16px; margin: 14px 0 0; padding: 12px 18px;
    border-radius: 14px; border: 1px solid color-mix(in srgb, var(--rr) 45%, transparent);
    background: linear-gradient(90deg, color-mix(in srgb, var(--rr) 6%, transparent), color-mix(in srgb, var(--rr) 16%, transparent), color-mix(in srgb, var(--rr) 6%, transparent)); text-align: center; }
  #rebours-ranked .rr-t { font: 700 13px Manrope, sans-serif; letter-spacing: .12em; text-transform: uppercase; color: var(--muted, #9AA0B2); }
  #rebours-ranked .rr-c { font: 800 26px Sora, Manrope, sans-serif; color: var(--rr); font-variant-numeric: tabular-nums; letter-spacing: .02em; }
  #rebours-ranked .rr-s { font: 600 13px Manrope, sans-serif; color: var(--muted, #9AA0B2); }
  @media (max-width: 600px) { #rebours-ranked .rr-c { font-size: 22px; } #rebours-ranked .rr-s { flex-basis: 100%; } }`;
  document.head.appendChild(css);

  const deux = n => String(n).padStart(2, "0");
  function duree(ms) {
    const s = Math.max(0, Math.floor(ms / 1000)), j = Math.floor(s / 86400);
    return (j ? j + " j " : "") + `${deux(Math.floor(s % 86400 / 3600))}:${deux(Math.floor(s % 3600 / 60))}:${deux(s % 60)}`;
  }
  let el = null, phase = "";
  function maj() {
    const t = Date.now();
    if (t >= S1) { if (el) el.remove(); clearInterval(tic); return; }
    if (!el) {
      const ph = document.getElementById("pagehead");
      if (!ph || !ph.parentNode) return;
      el = document.createElement("div"); el.id = "rebours-ranked"; el.setAttribute("role", "timer");
      ph.parentNode.insertBefore(el, ph);
    }
    const p = t < FIN ? "fin" : "pause";
    if (p !== phase) {
      phase = p;
      el.style.setProperty("--rr", p === "fin" ? "#D6B46E" : "#86B4FF");
      el.innerHTML = p === "fin"
        ? `<span class="rr-t">Fin du Ranked de la saison bêta dans</span><b class="rr-c"></b><span class="rr-s">Nuit du 30 au 31 décembre, minuit</span>`
        : `<span class="rr-t">Ranked en pause · ❄ La Saison 1 commence dans</span><b class="rr-c"></b><span class="rr-s">1er janvier à minuit</span>`;
    }
    el.querySelector(".rr-c").textContent = duree((p === "fin" ? FIN : S1) - t);
  }
  const tic = setInterval(maj, 1000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", maj); else maj();
})();
