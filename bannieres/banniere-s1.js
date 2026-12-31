/*
 * Bannieres saison 1 (Grand Froid) - moteur commun.
 * Tout est dessine en code (canvas), aucune image du jeu.
 *
 * Usage :
 *   SusBanS1.monter(element, { scene: "cuivre", pseudo: "Jambon", titre: "Ça caille",
 *     rang: { nom: "Or", pts: "412 pts" }, passe: { saison: "Bêta", nom: "Argent" }, couleur: "#C51111" })
 * Une scene = SusBanS1.scenes.<nom> = function (U) { return { build(ctx, W, H, D, tel), draw(ctx, t, dt, px, py, calme) } }
 *
 * Regles : animation coupee si "reduire les animations" (une seule image fixe),
 * pause quand la banniere n'est pas a l'ecran, parallaxe a la souris / au doigt.
 */
(function (root) {
  "use strict";

  /* ---------- outils partages par les scenes ---------- */
  const U = {};
  U.fr = x => x - Math.floor(x);
  U.h1 = i => U.fr(Math.sin(i * 127.1 + 311.7) * 43758.5453);
  U.nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return U.h1(i) + (U.h1(i + 1) - U.h1(i)) * u; };
  U.fbm = x => U.nz(x) * .5 + U.nz(x * 2.03 + 7) * .25 + U.nz(x * 4.01 + 13) * .125 + U.nz(x * 8.1 + 29) * .0625;
  U.rid = x => 1 - Math.abs(2 * U.nz(x) - 1);
  U.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  U.hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  U.rgba = (h, a) => { const c = U.hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  U.mix = (h1, h2, t, a) => { const p = U.hex(h1), q = U.hex(h2); return `rgba(${Math.round(p[0] + (q[0] - p[0]) * t)},${Math.round(p[1] + (q[1] - p[1]) * t)},${Math.round(p[2] + (q[2] - p[2]) * t)},${a == null ? 1 : a})`; };
  U.rng = seed => { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  /* toile hors ecran a la bonne densite de pixels */
  U.mk = (w, h, D) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w * D)); c.height = Math.max(1, Math.ceil(h * D)); const x = c.getContext("2d"); x.setTransform(D, 0, 0, D, 0, 0); return [c, x]; };
  /* halo lumineux pre-calcule (dessine ensuite avec drawImage, tres leger) */
  const halos = new Map();
  U.halo = (couleur, dur) => {
    const k = couleur + "|" + (dur || 0); if (halos.has(k)) return halos.get(k);
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (dur) { g.addColorStop(0, U.rgba(couleur, 1)); g.addColorStop(.18, U.rgba(couleur, .85)); g.addColorStop(.45, U.rgba(couleur, .25)); g.addColorStop(1, U.rgba(couleur, 0)); }
    else { g.addColorStop(0, U.rgba(couleur, 1)); g.addColorStop(.3, U.rgba(couleur, .45)); g.addColorStop(.65, U.rgba(couleur, .12)); g.addColorStop(1, U.rgba(couleur, 0)); }
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); halos.set(k, c); return c;
  };
  U.dessinerHalo = (ctx, h, x, y, rx, ry) => ctx.drawImage(h, x - rx, y - (ry || rx), rx * 2, (ry || rx) * 2);
  /* etoile scintillante a 4 branches */
  U.scintille = (ctx, x, y, r, a, col) => {
    ctx.fillStyle = col || `rgba(240,248,255,${a})`;
    ctx.globalAlpha = a; ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill(); ctx.globalAlpha = 1;
  };
  /* sapin charge de neige (silhouette + couches de neige eclairees d'un cote) */
  U.sapin = (x, cx, b, h, R, o) => {
    o = o || {};
    const bois = o.bois || "#0B1020", neige = o.neige || "rgba(220,228,250,.8)", ombre = o.ombre || "rgba(120,130,180,.55)";
    const n = o.etages || 7, lean = (R() - .5) * h * .03;
    x.fillStyle = bois; x.fillRect(cx - h * .022, b - h * .1, h * .044, h * .12);
    for (let i = 0; i < n; i++) {
      const k = i / n, w = h * .52 * (1 - k * .8) * (.92 + R() * .16), y = b - h * .08 - h * k * .8, top = y - h * .26, cxi = cx + lean * k;
      x.fillStyle = bois; x.beginPath(); x.moveTo(cxi - w / 2, y);
      for (let j = 1; j <= 6; j++) { const u = j / 6; x.lineTo(cxi - w / 2 + w * u, y + (j % 2 ? h * .035 : 0) * (1 - Math.abs(u - .5))); }
      x.lineTo(cxi, top); x.closePath(); x.fill();
      x.fillStyle = ombre; x.beginPath(); x.moveTo(cxi - w * .46, y - h * .004); x.quadraticCurveTo(cxi - w * .15, y - h * .045, cxi + w * .2, y - h * .05); x.lineTo(cxi, top + h * .02); x.closePath(); x.fill();
      x.fillStyle = neige; x.beginPath(); x.moveTo(cxi - w * .42, y - h * .02); x.quadraticCurveTo(cxi - w * .1, y - h * .06, cxi + w * .1, y - h * .075); x.quadraticCurveTo(cxi + w * .02, top + h * .05, cxi, top + h * .015); x.closePath(); x.fill();
    }
    x.fillStyle = neige; x.beginPath(); x.arc(cx + lean, b - h * .99, h * .018, 0, 7); x.fill();
  };
  /* chute de neige sur 3 plans */
  U.neige = (R, W, H, n) => {
    const f = []; n = n || [150, 60, 12];
    [[n[0], .35, .9, .22, .5], [n[1], .9, 1.8, .5, .75], [n[2], 2.2, 3.8, 1, .5]].forEach(([c, a, b, v, o], z) => {
      for (let i = 0; i < c; i++) f.push({ x: R() * W, y: R() * H, r: a + R() * (b - a), v: v * (.7 + R() * .6), o: o * (.5 + R() * .5), z, ph: R() * 7 });
    });
    return f;
  };
  U.dessinerNeige = (ctx, f, t, W, H, vent, px, calme, teinte) => {
    for (const p of f) {
      if (!calme) {
        p.y += p.v * (1 + Math.abs(vent) * .3); p.x += vent * (p.z + 1) * .35 + Math.sin(t * .9 + p.ph) * .25 * (p.z + 1);
        if (p.y > H + 6) { p.y = -6; p.x = Math.random() * W; } if (p.x > W + 6) p.x = -6; if (p.x < -6) p.x = W + 6;
      }
      const X = p.x + px * (p.z * 10), Y = p.y;
      let col = "255,255,255", a = p.o;
      if (teinte) { const tt = teinte(X, Y); if (tt) { col = tt[0]; a = Math.min(1, a * tt[1]); } }
      if (p.z === 2) { const g = ctx.createRadialGradient(X, Y, 0, X, Y, p.r * 1.6); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(X - p.r * 2, Y - p.r * 2, p.r * 4, p.r * 4); }
      else { ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.arc(X, Y, p.r * .6, 0, 7); ctx.fill(); }
    }
  };

  /* ---------- habillage (avatar, titre, pseudo, rangs) ---------- */
  const CSS = `
.sb1-box{container-type:inline-size;width:100%}
.sb1{position:relative;width:100%;aspect-ratio:2.3/1;border-radius:16px;overflow:hidden;font-family:Manrope,system-ui,sans-serif;color:#fff;isolation:isolate;
 box-shadow:0 0 0 1px color-mix(in srgb,var(--rk) 55%,transparent),0 18px 50px -18px color-mix(in srgb,var(--rk) 45%,transparent);-webkit-user-select:none;user-select:none}
.sb1 canvas.sb1-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.sb1 .sb1-veil{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 44% 54% at 50% 50%,rgba(3,6,14,.44),rgba(3,6,14,0) 70%),linear-gradient(90deg,rgba(3,6,14,.5),rgba(3,6,14,0) 30%)}
.sb1 .sb1-in{position:absolute;inset:0;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4.5%;padding:0 5% 2% 4.5%;pointer-events:none}
.sb1 .sb1-av{position:relative;width:clamp(58px,15cqw,118px);aspect-ratio:1;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:Sora,system-ui,sans-serif;font-weight:800;font-size:clamp(24px,6.2cqw,50px);color:rgba(10,12,20,.55);
 background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--pc) 55%,#fff),var(--pc) 55%,color-mix(in srgb,var(--pc) 60%,#000));box-shadow:0 0 0 3px rgba(235,244,255,.9),0 0 0 6px var(--rk),0 0 26px 4px color-mix(in srgb,var(--rk) 55%,transparent)}
.sb1 .sb1-av::after{content:"";position:absolute;inset:8% 14% 52% 18%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0))}
.sb1 .sb1-mid{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.6cqw;min-width:0}
.sb1 .sb1-titre{display:flex;align-items:center;gap:10px;font-size:clamp(10px,1.8cqw,14px);color:#F4E2B0;letter-spacing:.22em;text-transform:uppercase;font-weight:700;text-shadow:0 1px 8px rgba(0,0,0,.8)}
.sb1 .sb1-titre::before,.sb1 .sb1-titre::after{content:"";width:clamp(14px,5cqw,40px);height:1px;background:linear-gradient(90deg,transparent,#F4E2B0)}
.sb1 .sb1-titre::after{transform:scaleX(-1)}
.sb1 .sb1-row{display:flex;align-items:center;justify-content:center;gap:4.5%;width:100%;min-width:0}
.sb1 .sb1-pseudo{font-family:Sora,system-ui,sans-serif;font-weight:800;font-size:clamp(28px,8cqw,62px);line-height:1.05;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;
 background:linear-gradient(180deg,#FFFFFF 30%,var(--p2,#CFE6FF) 75%,var(--p3,#9CC4F0));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 10px rgba(0,0,0,.7)) drop-shadow(0 0 18px color-mix(in srgb,var(--rk) 30%,transparent))}
.sb1 .sb1-rang{display:flex;align-items:center;gap:8px;flex-shrink:0;text-align:left;background:radial-gradient(ellipse at 45% 50%,rgba(4,10,20,.6),rgba(4,10,20,.32) 65%,rgba(4,10,20,0));-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);padding:4px 12px 4px 4px;border-radius:999px}
.sb1 .sb1-rang svg{filter:drop-shadow(0 0 10px color-mix(in srgb,var(--rk) 60%,transparent))}
.sb1 .sb1-rang b{display:block;font-family:Sora,system-ui,sans-serif;font-size:clamp(13px,2.6cqw,20px);color:var(--rk);text-shadow:0 1px 8px rgba(0,0,0,.8)}
.sb1 .sb1-rang small{display:block;font-size:11px;color:rgba(235,242,255,.8)}
.sb1 .sb1-passe{position:absolute;left:3.5%;bottom:6%;display:flex;align-items:center;gap:6px;font-size:12px;color:rgba(235,242,255,.88);background:rgba(4,8,18,.58);border:1px solid rgba(255,255,255,.12);padding:3px 10px 3px 5px;border-radius:999px;pointer-events:none}
/* banniere illustree : le texte reste a gauche de l'image, rang sous le pseudo */
.sb1.sb1-img .sb1-in{padding-right:36%}
.sb1.sb1-img .sb1-row{flex-direction:column;gap:6px}
@container (max-width:560px){
 .sb1.sb1-img .sb1-in{padding-right:6%}
 .sb1{aspect-ratio:1.2/1}
 .sb1 .sb1-in{grid-template-columns:1fr;justify-items:center;align-content:center;gap:10px;padding:0 6% 13%}
 .sb1 .sb1-row{flex-direction:column;gap:6px}
 .sb1 .sb1-av{width:66px;font-size:28px}
 .sb1 .sb1-pseudo{font-size:clamp(24px,10cqw,34px)}
 .sb1 .sb1-titre{font-size:10px}
 .sb1 .sb1-veil{background:radial-gradient(ellipse 70% 52% at 50% 46%,rgba(3,6,14,.5),rgba(3,6,14,0) 75%)}
}`;
  let cssPose = false;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function monter(el, o) {
    if (!cssPose) { const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); cssPose = true; }
    if (root.SusRangs) root.SusRangs.installer();
    const fab = SusBanS1.scenes[o.scene]; if (!fab) throw new Error("scene inconnue : " + o.scene);
    const rk = o.rk || (root.SusRangs && o.rang ? root.SusRangs.couleur(o.rang.nom) : "#D6B46E");
    const ico = (n, t) => root.SusRangs ? root.SusRangs.icone(n, t) : "";
    el.innerHTML = `<div class="sb1-box"><div class="sb1${o.classe ? " " + o.classe : ""}" style="--rk:${rk};--pc:${o.couleur || "#C51111"}${o.p2 ? ";--p2:" + o.p2 : ""}${o.p3 ? ";--p3:" + o.p3 : ""}">
<canvas class="sb1-cv"></canvas><div class="sb1-veil"></div>
<div class="sb1-in"><div class="sb1-av">${esc((o.pseudo || "?").charAt(0).toUpperCase())}</div><div class="sb1-mid">
${o.titre ? `<div class="sb1-titre">${esc(o.titre)}</div>` : ""}
<div class="sb1-row"><div class="sb1-pseudo">${esc(o.pseudo)}</div>${o.rang ? `<div class="sb1-rang">${ico(o.rang.nom, 46)}<div><b>${esc(o.rang.nom)}</b><small>${esc(o.rang.pts || "")}</small></div></div>` : ""}</div></div></div>
${o.passe ? `<div class="sb1-passe">${ico(o.passe.nom, 20)}<span>${esc(o.passe.saison)} : ${esc(o.passe.nom)}</span></div>` : ""}</div></div>`;
    const box = el.querySelector(".sb1"), cv = box.querySelector("canvas"), ctx = cv.getContext("2d");
    const scene = fab(U, o); // o : options de la banniere (ex. rang, pour les couleurs de l'aurore)
    // o.fixe (1.0, launcher « Bannieres animees : non ») : image fixe, comme « animations reduites »
    const calme = !!o.fixe || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, D = 1, px = 0, py = 0, tx = 0, ty = 0, vis = true, raf = 0, last = 0, pret = false;
    function build() {
      const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return;
      D = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      ctx.setTransform(D, 0, 0, D, 0, 0);
      scene.build(ctx, W, H, D, W / H < 1.6); pret = true;
      if (calme) { frame(performance.now(), true); [250, 900, 2500].forEach(ms => setTimeout(() => { if (cv.isConnected) frame(performance.now(), true); }, ms)); } // images chargees apres coup
    }
    function frame(ms, fixe) {
      if (!pret) return;
      const t = (fixe ? 18000 : ms) / 1000, dt = Math.min(.05, last ? t - last : .016); last = t;
      px += (tx - px) * .05; py += (ty - py) * .05;
      ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      scene.draw(ctx, t, dt, px, py, calme || fixe);
    }
    function loop(ms) { if (!cv.isConnected) { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); return; } frame(ms); if (vis && !calme) raf = requestAnimationFrame(loop); }
    const pos = e => { const r = box.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    box.addEventListener("pointermove", e => { const [u, v] = pos(e); tx = (u - .5) * 2; ty = (v - .5) * 2; if (scene.pointeur) scene.pointeur("move", u * W, v * H, e); });
    box.addEventListener("pointerdown", e => { if (scene.pointeur) { const [u, v] = pos(e); scene.pointeur("down", u * W, v * H, e); } });
    box.addEventListener("pointerup", e => { if (scene.pointeur) { const [u, v] = pos(e); scene.pointeur("up", u * W, v * H, e); } });
    box.addEventListener("pointerleave", e => { tx = 0; ty = 0; if (scene.pointeur) scene.pointeur("leave", 0, 0, e); });
    let rt = 0; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(build, pret ? 140 : 0); }); ro.observe(cv);
    const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && !calme) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } }); io.observe(box);
    build(); if (!calme) raf = requestAnimationFrame(loop);
    return { detruire() { cancelAnimationFrame(raf); clearTimeout(rt); ro.disconnect(); io.disconnect(); el.innerHTML = ""; } };
  }

  const SusBanS1 = root.SusBanS1 || { scenes: {} };
  SusBanS1.U = U; SusBanS1.monter = monter;
  root.SusBanS1 = SusBanS1;
})(typeof globalThis !== "undefined" ? globalThis : this);
