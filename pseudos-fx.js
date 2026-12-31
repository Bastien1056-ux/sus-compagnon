/*
 * Sus Compagnon - effets dessines des pseudos Sus Legende (1.0, maquette maquettes/titres-site.html validee le 27/12/2026).
 * Charge apres pseudos.js. Aucun reglage : tout pseudo de classe .fx-sl (SusPseudos.htmlPseudo / habiller) est pris en charge.
 */
/* =====================================================================
 * SusPseudoFx : effets dessines des pseudos Sus Legende (site).
 *  - suit le battement CSS (animation sl-bat, 2,6 s) de chaque pseudo .fx-sl ;
 *  - a chaque battement : petits eclairs autour des lettres (comme le rayon de la banniere :
 *    halo rouge, trait or, coeur blanc), le givre monte (--givre) et du givre dore pousse des lettres ;
 *  - un seul rAF pour toute la page, rien n'est dessine hors ecran ou onglet cache.
 * ===================================================================== */
(function(root){
  "use strict";
  const REDUIT = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PERIODE = 2600, BAT2 = .19;           // 2e battement a 19 % du cycle
  const liste = new Set();
  let rng = 12345; const R = () => (rng = (rng * 16807) % 2147483647) / 2147483647;

  /* texture de givre (cristaux fins), generee une fois */
  (function texture(){
    const t = 64, segs = [];
    const br = (x, y, a, l, d) => { if (d <= 0 || l < 1.2) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
      segs.push(`M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
      br(x2, y2, a + .52, l * .6, d - 1); br(x2, y2, a - .52, l * .6, d - 1); br(x2, y2, a, l * .72, d - 1); };
    for (let i = 0; i < 7; i++) br(R() * t, R() * t, R() * 6.283, 5 + R() * 6, 3);
    let pts = ""; for (let i = 0; i < 40; i++) pts += `<circle cx="${(R() * t).toFixed(1)}" cy="${(R() * t).toFixed(1)}" r="${(.35 + R() * .6).toFixed(2)}"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}"><g stroke="#FFF2EA" stroke-width=".7" stroke-linecap="round" fill="none" opacity=".95"><path d="${segs.join("")}"/></g><g fill="#FFFFFF">${pts}</g></svg>`;
    document.documentElement.style.setProperty("--givre-tex", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  })();

  function mesurer(o){
    const el = o.el, r = el.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return false;
    const k = r.width / w || 1, fs = parseFloat(getComputedStyle(el).fontSize) || 20;
    const txt = [...el.childNodes].find(n => n.nodeType === 3);
    o.glyphes = [];
    if (txt) { const rg = document.createRange();
      for (let i = 0; i < txt.length; i++) { rg.setStart(txt, i); rg.setEnd(txt, i + 1); const q = rg.getBoundingClientRect();
        if (q.width < 1 || /\s/.test(txt.data[i])) continue;
        o.glyphes.push({ x: (q.left - r.left) / k, y: (q.top - r.top) / k, w: q.width / k, h: q.height / k }); } }
    const M = Math.round(fs * .7);
    o.M = M; o.w = w; o.h = h; o.fs = fs;
    const dpr = Math.min(2, devicePixelRatio || 1);
    o.cv.width = Math.round((w + 2 * M) * dpr); o.cv.height = Math.round((h + 2 * M) * dpr);
    Object.assign(o.cv.style, { left: -M + "px", top: -M + "px", width: w + 2 * M + "px", height: h + 2 * M + "px" });
    o.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  /* ligne brisee entre deux points (deplacement du milieu), courbee vers l'exterieur */
  function zigzag(x1, y1, x2, y2, bombe, rugo){
    /* "bombe" < 0 = l'arc passe au-dessus (y plus petit), > 0 = en dessous */
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    let pts = [[x1, y1], [x1 + (x2 - x1) * .2, my + bombe * .75], [mx, my + bombe], [x1 + (x2 - x1) * .8, my + bombe * .75], [x2, y2]];
    for (let it = 0; it < 3; it++) { const n = [pts[0]];
      for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay);
        n.push([(ax + bx) / 2 + (Math.random() - .5) * d * rugo, (ay + by) / 2 + (Math.random() - .5) * d * rugo], [bx, by]); }
      pts = n; }
    return pts;
  }
  function nouvelEclair(o, fort){
    const G = o.glyphes, M = o.M; if (!G || !G.length) return;
    const typ = Math.random(), fs = o.fs;
    let a, b, bombe;
    const bord = (g, dessus, f) => [g.x + g.w * f, dessus ? g.y + g.h * .2 : g.y + g.h * .86];
    if (typ < .72 && G.length > 1) {           // saut d'une lettre a une autre, par-dessus (ou par-dessous), sans traverser
      const i = Math.floor(Math.random() * (G.length - 1)), j = Math.min(G.length - 1, i + 1 + Math.floor(Math.random() * 2));
      const dessus = Math.random() < .68;
      a = bord(G[i], dessus, .35 + Math.random() * .4); b = bord(G[j], dessus, .25 + Math.random() * .4);
      bombe = (dessus ? -1 : 1) * fs * (.16 + Math.random() * .2);
    } else {                                   // arc qui enjambe une seule lettre, a l'exterieur
      const g = G[Math.floor(Math.random() * G.length)], dessus = Math.random() < .6;
      a = bord(g, dessus, .05); b = bord(g, dessus, .95);
      bombe = (dessus ? -1 : 1) * fs * (.12 + Math.random() * .12);
    }
    o.arcs.push({ a: [a[0] + M, a[1] + M], b: [b[0] + M, b[1] + M], bombe, vie: 0, duree: .16 + Math.random() * .16 + fort * .1, pts: null, fort });
  }
  function dessinerArc(ctx, pts, k, fs){
    const e = fs / 26;
    for (const [lw, col] of [[5.5 * e, `rgba(255,60,80,${.22 * k})`], [2.4 * e, `rgba(255,170,110,${.75 * k})`], [1 * e, `rgba(255,250,240,${k})`]]) {
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(.6, lw); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
  }
  function frame(o, now, dt){
    const an = o.el.getAnimations().find(a => a.animationName === "sl-bat");
    const ph = an && an.currentTime != null ? (an.currentTime % PERIODE) / PERIODE : (now % PERIODE) / PERIODE;
    // declenchement aux deux battements
    for (const [cle, at, n, f] of [["b1", 0, 3, 1], ["b2", BAT2, 2, .6]]) {
      const dans = ph >= at && ph < at + .06;
      if (dans && !o[cle]) { o[cle] = true; for (let i = 0; i < n; i++) nouvelEclair(o, f);
        if (cle === "b1") { o.niv = 1; o.gp = 0; } else o.niv = Math.min(1, o.niv + .2); }
      if (!dans) o[cle] = false;
    }
    if (Math.random() < dt * .35) nouvelEclair(o, .3);     // petit crepitement de temps en temps
    // le givre gagne le pseudo de gauche a droite (~0,9 s) puis fond doucement jusqu'au battement suivant
    o.gp = Math.min(1, o.gp + dt / .9);
    o.niv += (.16 - o.niv) * Math.min(1, dt * .75);
    o.el.style.setProperty("--givre", (.18 + o.niv * .82).toFixed(3));
    o.el.style.setProperty("--gp", (1 - Math.pow(1 - o.gp, 2.2)).toFixed(3));

    const ctx = o.ctx, W = o.w + 2 * o.M, H = o.h + 2 * o.M, e = o.fs / 26;
    ctx.clearRect(0, 0, W, H);
    // cristaux de givre qui s'allument sur les lettres, juste derriere le front de givre
    const front = o.glyphes.length ? o.glyphes[0].x + (o.glyphes[o.glyphes.length - 1].x + o.glyphes[o.glyphes.length - 1].w - o.glyphes[0].x) * (1 - Math.pow(1 - o.gp, 2.2)) : 0;
    if (o.glyphes.length && Math.random() < dt * (3 + o.niv * 22)) {
      const g = o.glyphes[Math.floor(Math.random() * o.glyphes.length)];
      if (g.x < front + o.fs * .2) o.cristaux.push({ x: g.x + g.w * (.1 + Math.random() * .8) + o.M, y: g.y + g.h * (.2 + Math.random() * .62) + o.M, t: 0, vie: .6 + Math.random() * .7, s: (.05 + Math.random() * .08) * o.fs, a: Math.random() * 1.05 });
    }
    ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (const c of o.cristaux) {
      c.t += dt; const u = c.t / c.vie; if (u >= 1) continue;
      const k = Math.sin(Math.PI * u), r = c.s * (.6 + .4 * k);
      ctx.strokeStyle = `rgba(255,246,232,${.85 * k})`; ctx.lineWidth = Math.max(.45, .7 * e);
      ctx.beginPath();
      for (let i = 0; i < 3; i++) { const a = c.a + i * Math.PI / 3, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        ctx.moveTo(c.x - dx, c.y - dy); ctx.lineTo(c.x + dx, c.y + dy); }
      ctx.stroke();
      const gr = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r * 1.6); gr.addColorStop(0, `rgba(255,236,200,${.45 * k})`); gr.addColorStop(1, "rgba(255,236,200,0)");
      ctx.fillStyle = gr; ctx.fillRect(c.x - r * 1.6, c.y - r * 1.6, r * 3.2, r * 3.2);
    }
    o.cristaux = o.cristaux.filter(c => c.t < c.vie);
    ctx.globalCompositeOperation = "source-over";
    // eclairs (re-zigzag 1 image sur 2 pour l'effet electrique)
    ctx.globalCompositeOperation = "lighter";
    for (const e of o.arcs) {
      e.vie += dt; const k = 1 - e.vie / e.duree; if (k <= 0) continue;
      if (!e.pts || Math.random() < .5) e.pts = zigzag(e.a[0], e.a[1], e.b[0], e.b[1], e.bombe, .55);
      const flick = .55 + Math.random() * .45;
      dessinerArc(ctx, e.pts, Math.min(1, k * 1.6) * flick, o.fs);
      if (k > .6) { const [x, y] = e.pts[Math.floor(e.pts.length / 2)], gr = ctx.createRadialGradient(x, y, 0, x, y, o.fs * .5);
        gr.addColorStop(0, `rgba(255,120,120,${.25 * k})`); gr.addColorStop(1, "rgba(255,120,120,0)"); ctx.fillStyle = gr; ctx.fillRect(x - o.fs * .5, y - o.fs * .5, o.fs, o.fs); }
    }
    ctx.globalCompositeOperation = "source-over";
    o.arcs = o.arcs.filter(e => e.vie < e.duree);
  }

  function attacher(el){
    if (el._fx) return; const cv = document.createElement("canvas"); cv.className = "fx-cv"; el.appendChild(cv);
    const o = { el, cv, ctx: cv.getContext("2d"), arcs: [], cristaux: [], niv: .3, gp: 1, visible: true, taille: "" };
    el._fx = o; liste.add(o);
    if ("IntersectionObserver" in root) { o.io = new IntersectionObserver(es => { o.visible = es[0].isIntersecting; }); o.io.observe(el); }
  }
  function scan(){
    document.querySelectorAll(".fx-sl").forEach(attacher);
    for (const o of liste) if (!o.el.isConnected) { if (o.io) o.io.disconnect(); liste.delete(o); }
  }
  let der = 0;
  function boucle(now){
    const dt = Math.min(.05, (now - der) / 1000 || 0); der = now;
    if (!document.hidden) for (const o of liste) {
      if (!o.visible || !o.el.isConnected) continue;
      const cle = o.el.offsetWidth + "x" + o.el.offsetHeight + (o.el.dataset.t || "");
      if (cle !== o.taille) { if (!mesurer(o)) continue; o.taille = cle; }
      frame(o, now, dt);
    }
    requestAnimationFrame(boucle);
  }
  if (!REDUIT) {
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
    if (document.readyState !== "loading") scan(); else addEventListener("DOMContentLoaded", scan);
    document.fonts && document.fonts.ready.then(() => { for (const o of liste) o.taille = ""; });
    requestAnimationFrame(boucle);
  }
  /* survol : une salve d'eclairs */
  document.addEventListener("pointerover", ev => { const el = ev.target.closest && ev.target.closest(".fx-sl"); if (!el || !el._fx || el._fx.survol) return;
    el._fx.survol = true; for (let i = 0; i < 3; i++) nouvelEclair(el._fx, .8); setTimeout(() => { el._fx.survol = false; }, 700); });
  root.SusPseudoFx = { scan, eclairs: (el, n = 3) => { if (el && el._fx) for (let i = 0; i < n; i++) nouvelEclair(el._fx, 1); } };
})(window);
