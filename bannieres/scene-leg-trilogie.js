/*
 * Banniere LEGENDAIRE « Trilogie du froid » — version video (animation Kling a partir de l'image Bing de
 * l'utilisateur : bonhomme de neige, cape de givre, yeti ; images/legendaire-trilogie.mp4, 1618 x 932,
 * enregistrement d'ecran : on rogne l'interface de Kling incrustee en haut et a droite).
 * La video occupe toute la hauteur, le yeti contre le bord droit ; a gauche, le vrai fond de la video (avant le
 * bonhomme de neige) est elargi progressivement, sans cassure, pour laisser la place au pseudo. Boucle lissee par fondu.
 * Ambiance : rayons de lumiere qui prolongent le contre-jour, etoiles, reflets sur les trois visieres, neige.
 * Interactions :
 *  - clic sur le bonhomme de neige : il lance une boule de neige qui vient s'ecraser sur l'ecran ;
 *  - clic sur la cape de givre : onde de givre, flocons de cristal et givre sur les bords ;
 *  - clic sur le yeti : rugissement (tout tremble, ondes de choc, paquets de neige qui tombent) ;
 *  - maintenir appuye : « l'affiche » — un projecteur s'allume sur chacun, puis feu d'artifice de glace ;
 *  - clic ailleurs : un grand flocon de cristal eclot.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const VID = { src: "images/legendaire-trilogie.mp4", cx: 6, cy: 92, cw: 1494, ch: 838, deb: .15, fin: 6.85 };
  // reperes dans la video (pixels de la video d'origine)
  const PERSOS = [
    { nom: "neige", zone: [400, 560, 190, 330], visiere: [415, 380, 58, 32], tete: [400, 230], pied: [400, 840], bras: [590, 470] },
    { nom: "cape", zone: [815, 520, 270, 330], visiere: [813, 320, 55, 32], tete: [800, 175], pied: [815, 840], broche: [825, 440] },
    { nom: "yeti", zone: [1220, 560, 230, 320], visiere: [1213, 380, 58, 34], tete: [1220, 250], pied: [1220, 840], poing: [1045, 285] }
  ];
  const LUMIERE = [800, 250]; // contre-jour derriere la cape

  let video = null, videoPrete = false;
  function chargerVideo(cb) {
    if (videoPrete) return cb();
    if (video) { video._cb.push(cb); return; }
    video = document.createElement("video"); video._cb = [cb];
    video.muted = true; video.playsInline = true; video.setAttribute("playsinline", ""); video.preload = "auto"; video.loop = false;
    video.addEventListener("loadeddata", () => { videoPrete = true; video._cb.splice(0).forEach(f => f()); });
    video.src = (S.base || "") + VID.src; video.load();
  }

  S.scenes["leg-trilogie"] = function (U) {
    let W, H, D, tel, R, k, vx, vy, vw, vh;
    let L = {}, neige = [], etoiles = [], rayons = [];
    let boules = [], taches = [], poudre = [], ondes = [], cristaux = [], flocons = [], chute = [], spots = null, givre = 0, secousse = 0, eclairPoing = 0, flashCape = 0;
    let appui = null, survol = -1, arret = 0, fondu = null;

    const P = (ix, iy) => [vx + (ix - VID.cx) * k, vy + (iy - VID.cy) * k];
    const versImage = (x, y) => [(x - vx) / k + VID.cx, (y - vy) / k + VID.cy];
    function quiEst(x, y) {
      const [ix, iy] = versImage(x, y);
      for (let i = 0; i < 3; i++) { const z = PERSOS[i].zone, dx = (ix - z[0]) / z[2], dy = (iy - z[1]) / z[3]; if (dx * dx + dy * dy < 1) return i; }
      return -1;
    }

    // --- toiles de travail : image courante de la video, fondu de boucle, voile sous le texte ---
    function composer() {
      const [cv, xv] = U.mk(W, H, D), cxT = tel ? W * .5 : W * .3, cyT = tel ? H * .38 : H * .5, g = xv.createRadialGradient(cxT, cyT, 0, cxT, cyT, W * (tel ? .6 : .4));
      g.addColorStop(0, "rgba(6,8,24,.55)"); g.addColorStop(.6, "rgba(6,8,24,.25)"); g.addColorStop(1, "rgba(6,8,24,0)"); xv.fillStyle = g; xv.fillRect(0, 0, W, H);
      const gl = xv.createLinearGradient(0, 0, W * (tel ? 0 : .45), 0); gl.addColorStop(0, "rgba(6,8,24,.35)"); gl.addColorStop(1, "rgba(6,8,24,0)"); if (!tel) { xv.fillStyle = gl; xv.fillRect(0, 0, W * .45, H); }
      L.voile = cv; [L.ext, L.ectx] = U.mk(W, H, D); [L.vid, L.vctx] = U.mk(vw, vh, D); [L.fondu] = U.mk(vw, vh, D); L.pret = true;
    }
    // bords : le vrai fond de la video prolonge. A gauche, les colonnes avant le bonhomme de neige sont elargies
    // progressivement ; en haut, les premieres lignes de ciel sont prolongees en reflet. Raccords sans cassure.
    const BORD = 150, BANDE = 60; // colonne ou commence le bonhomme ; lignes de ciel pur sous le haut rogne
    // premiere tuile : l'etirement passe en douceur de x1 (au raccord) a x2 ; ensuite des reflets successifs etires x2
    const SIG = (d, w0) => d - d * d / (4 * w0);
    function dessinerVideo(ctx) {
      const E = L.ext, ex = L.ectx, sc = L.vid.width / VID.cw, X = vx + (BORD - VID.cx) * k, larg = BORD - VID.cx;
      ex.clearRect(0, 0, W, H);
      ex.drawImage(L.vid, (BORD - VID.cx) * sc, 0, L.vid.width - (BORD - VID.cx) * sc, L.vid.height, X, vy, vw - (BORD - VID.cx) * k, vh);
      if (X > 0) { const lk = larg * k, w0 = lk / .75, n = 12; let xr = X;
        for (let i = 0; i < n; i++) { const d0 = w0 * i / n, d1 = w0 * (i + 1) / n, s0 = BORD - SIG(d1, w0) / k, s1 = BORD - SIG(d0, w0) / k;
          ex.drawImage(L.vid, (s0 - VID.cx) * sc, 0, Math.max(.5, (s1 - s0) * sc), L.vid.height, xr - d1, vy, d1 - d0 + .5, vh); }
        xr -= w0; let mir = true;
        while (xr > 0) { const w = lk * 2, dl = xr - w;
          if (mir) { ex.save(); ex.translate(dl + xr, 0); ex.scale(-1, 1); ex.drawImage(L.vid, 0, 0, larg * sc, L.vid.height, dl - .3, vy, w + .6, vh); ex.restore(); }
          else ex.drawImage(L.vid, 0, 0, larg * sc, L.vid.height, dl - .3, vy, w + .6, vh);
          xr = dl; mir = !mir; } }
      if (vy > 0) { const bd = BANDE * k, h0 = bd / .75, n = 10; let yb = vy;
        for (let i = 0; i < n; i++) { const d0 = h0 * i / n, d1 = h0 * (i + 1) / n, s0 = vy + SIG(d0, h0), s1 = vy + SIG(d1, h0), y0 = yb - d1, y1 = yb - d0; // reflet : la ligne vy+s est dessinee a vy-d
          ex.save(); ex.translate(0, y0 + y1); ex.scale(1, -1); ex.drawImage(E, 0, s0 * D, E.width, Math.max(.5, (s1 - s0) * D), 0, y0 - .3, W, y1 - y0 + .6); ex.restore(); }
        yb -= h0; let mir = false;
        while (yb > 0) { const h = bd * 2, yt = yb - h;
          if (mir) { ex.save(); ex.translate(0, yt + yb); ex.scale(1, -1); ex.drawImage(E, 0, vy * D, E.width, bd * D, 0, yt - .3, W, h + .6); ex.restore(); }
          else ex.drawImage(E, 0, vy * D, E.width, bd * D, 0, yt - .3, W, h + .6);
          yb = yt; mir = !mir; }
        const gt = ex.createLinearGradient(0, 0, 0, vy); gt.addColorStop(0, "rgba(8,12,32,.4)"); gt.addColorStop(1, "rgba(8,12,32,0)"); ex.fillStyle = gt; ex.fillRect(0, 0, W, vy); }
      ctx.drawImage(E, 0, 0, W, H);
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(3333);
      k = H * (tel ? 1 : .74) / VID.ch; vy = H - VID.ch * k;
      vx = tel ? W * .5 - (815 - VID.cx) * k : W - (1432 - VID.cx) * k; // PC : le yeti touche le bord droit, le fond s'etire a gauche
      vw = VID.cw * k; vh = VID.ch * k;
      boules = []; taches = []; poudre = []; ondes = []; cristaux = []; flocons = []; chute = []; spots = null; givre = 0; secousse = 0; appui = null; fondu = null;
      neige = U.neige(R, W, H, tel ? [50, 18, 3] : [90, 32, 6]);
      etoiles = []; for (let i = 0; i < (tel ? 40 : 80); i++) etoiles.push({ x: R() * W, y: R() * H * .22, r: .4 + R() * 1.1, ph: R() * 7, v: .5 + R() * 2 });
      rayons = []; for (let i = 0; i < 9; i++) rayons.push({ a: -Math.PI / 2 + (i - 4) * .2 + (R() - .5) * .1, l: .6 + R() * .6, w: .03 + R() * .04, ph: R() * 7, v: .2 + R() * .3 });
      L.pret = false; chargerVideo(() => composer());
    }

    // --- dessins utilitaires ---
    function flocon(ctx, x, y, r, rot, a, col) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col || `rgba(225,245,255,${a})`; ctx.lineWidth = Math.max(.8, r * .08); ctx.lineCap = "round"; ctx.beginPath();
      for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.moveTo(0, 0); ctx.lineTo(0, -r); for (const u of [.45, .72]) { ctx.moveTo(0, -r * u); ctx.lineTo(r * .22 * (1.1 - u), -r * (u + .14)); ctx.moveTo(0, -r * u); ctx.lineTo(-r * .22 * (1.1 - u), -r * (u + .14)); } }
      ctx.stroke(); ctx.restore();
    }
    function reflet(ctx, v, u, a) {
      const c = P(v[0], v[1]), vw2 = v[2] * k, vh2 = v[3] * k; ctx.save(); ctx.beginPath(); ctx.ellipse(c[0], c[1], vw2, vh2, 0, 0, 7); ctx.clip();
      const sx = c[0] - vw2 * 1.4 + u * vw2 * 2.8, g = ctx.createLinearGradient(sx - vw2 * .3, 0, sx + vw2 * .3, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(235,248,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(c[0] - vw2, c[1] - vh2, vw2 * 2, vh2 * 2); ctx.restore();
    }
    function eclatPoudre(x, y, n, f) { for (let j = 0; j < n; j++) { const an = Math.random() * 6.283, vv = H * f * (.3 + Math.random()); poudre.push({ x, y, vx: Math.cos(an) * vv, vy: Math.sin(an) * vv - H * .15, a: 0, life: .6 + Math.random() * .5, r: 1 + Math.random() * 2.5 }); } }

    // --- actions ---
    function bouleDeNeige() { const b = P(PERSOS[0].bras[0], PERSOS[0].bras[1]); boules.push({ x0: b[0], y0: b[1], x1: W * (.08 + Math.random() * .5), y1: H * (.2 + Math.random() * .5), a: 0 }); eclatPoudre(b[0], b[1], 14, .25); }
    function ondeDeGivre() { const c = P(PERSOS[1].broche[0], PERSOS[1].broche[1]); ondes.push({ x: c[0], y: c[1], a: 0, d: 1.3, col: "200,240,255", l: 2.5 }); flashCape = 1; givre = 1;
      for (let i = 0; i < 26; i++) { const an = Math.random() * 6.283, vv = H * (.3 + Math.random() * .7); cristaux.push({ x: c[0], y: c[1], vx: Math.cos(an) * vv, vy: Math.sin(an) * vv, r: H * (.012 + Math.random() * .022), rot: Math.random() * 6, vr: (Math.random() - .5) * 4, a: 0, life: 1.2 + Math.random() * .8 }); } }
    function rugir() { const c = P(PERSOS[2].visiere[0], PERSOS[2].visiere[1]); secousse = 1; eclairPoing = 1;
      for (let i = 0; i < 3; i++) ondes.push({ x: c[0], y: c[1], a: -i * .14, d: 1, col: "255,235,215", l: 3.5 });
      for (let i = 0; i < 26; i++) chute.push({ x: W * Math.random(), y: -H * (.05 + Math.random() * .4), vx: (Math.random() - .5) * H * .1, vy: H * (.1 + Math.random() * .3), r: H * (.006 + Math.random() * .014) });
      const p = P(PERSOS[2].tete[0], PERSOS[2].tete[1]); eclatPoudre(p[0], p[1] + H * .05, 24, .5); }
    function fleurDeGlace(x, y) { flocons.push({ x, y, a: 0, rot: Math.random() * 6, life: 1.6 }); for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283; poudre.push({ x, y, vx: Math.cos(an) * H * .35, vy: Math.sin(an) * H * .35, a: 0, life: .7, r: 1.2 + Math.random() * 1.5 }); } }
    function affiche() { spots = { a: 0 }; }
    function bouquet() { // feu d'artifice de glace a la fin de l'affiche
      for (let i = 0; i < 3; i++) { const p = P(PERSOS[i].tete[0], PERSOS[i].tete[1] - 120); for (let j = 0; j < 22; j++) { const an = Math.random() * 6.283, vv = H * (.25 + Math.random() * .5); cristaux.push({ x: p[0], y: p[1], vx: Math.cos(an) * vv, vy: Math.sin(an) * vv - H * .1, r: H * (.008 + Math.random() * .016), rot: Math.random() * 6, vr: (Math.random() - .5) * 5, a: 0, life: 1.4 + Math.random() * .8, or: Math.random() < .4 }); } ondes.push({ x: p[0], y: p[1], a: 0, d: .9, col: "255,240,210", l: 2 }); }
    }

    function pointeur(type, x, y, e) {
      const cible = e && e.currentTarget;
      if (type === "leave") { survol = -1; if (cible) cible.style.cursor = ""; appui = null; return; }
      if (type === "move") { survol = quiEst(x, y); if (cible) cible.style.cursor = survol >= 0 ? "pointer" : ""; return; }
      if (type === "down") { appui = { t0: performance.now() / 1000, x, y, lance: false }; return; }
      if (type === "up" && appui) {
        const d2 = performance.now() / 1000 - appui.t0, lance = appui.lance; appui = null;
        if (lance) { if (spots && spots.a < 1.4) spots.a = Math.max(spots.a, 1.05); return; }
        if (d2 > .6) return;
        const qui = quiEst(x, y); if (qui === 0) bouleDeNeige(); else if (qui === 1) ondeDeGivre(); else if (qui === 2) rugir(); else fleurDeGlace(x, y);
      }
    }

    // --- video : boucle lissee, mise en pause si la banniere ne se dessine plus ---
    function avancerVideo(calme) {
      if (calme) { if (!video.paused) video.pause(); if (Math.abs(video.currentTime - 1) > .2) video.currentTime = 1; return; }
      if (video.paused) { if (video.currentTime < VID.deb) video.currentTime = VID.deb; const pr = video.play(); if (pr && pr.catch) pr.catch(() => {}); }
      if (video.currentTime >= VID.fin || video.ended) { // fige la derniere image et la fait fondre dans le debut
        const fx = L.fondu.getContext("2d"); fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, L.fondu.width, L.fondu.height); fx.drawImage(L.vid, 0, 0); fondu = { a: 1 };
        video.currentTime = VID.deb; const pr = video.play(); if (pr && pr.catch) pr.catch(() => {});
      }
      clearTimeout(arret); arret = setTimeout(() => { if (video && !video.paused) video.pause(); }, 400);
    }

    function draw(ctx, t, dt, px, py, calme) {
      if (!L.pret) { if (videoPrete) composer(); else { ctx.fillStyle = "#0E1632"; ctx.fillRect(0, 0, W, H); return; } }
      avancerVideo(calme);
      if (!calme) { secousse *= Math.pow(.02, dt); givre = Math.max(0, givre - dt * .45); eclairPoing = Math.max(0, eclairPoing - dt * 1.6); flashCape = Math.max(0, flashCape - dt * 1.4); }
      // maintien : l'affiche
      if (appui && !appui.lance && !calme && performance.now() / 1000 - appui.t0 > .6) { appui.lance = true; affiche(); }
      const sk = calme ? 0 : secousse * H * .014, ox = (Math.random() - .5) * sk, oy = (Math.random() - .5) * sk;
      ctx.save(); ctx.translate(ox, oy);
      { const vc = L.vctx; vc.clearRect(0, 0, vw, vh); vc.drawImage(video, VID.cx, VID.cy, VID.cw, VID.ch, 0, 0, vw, vh);
        if (fondu) { if (!calme) fondu.a -= dt / .7; if (fondu.a <= 0) fondu = null; else { vc.globalAlpha = fondu.a; vc.setTransform(1, 0, 0, 1, 0, 0); vc.drawImage(L.fondu, 0, 0); vc.setTransform(D, 0, 0, D, 0, 0); vc.globalAlpha = 1; } }
        dessinerVideo(ctx); ctx.drawImage(L.voile, 0, 0, W, H); }
      // etoiles et rayons au-dessus de la video
      ctx.globalCompositeOperation = "lighter";
      for (const s of etoiles) { const v = .5 + .5 * Math.sin(t * s.v + s.ph); ctx.globalAlpha = (.25 + .6 * v) * .6; ctx.fillStyle = "#EAF4FF"; ctx.beginPath(); ctx.arc(s.x + px * 2, s.y, s.r, 0, 7); ctx.fill(); }
      const lu = P(LUMIERE[0], LUMIERE[1]);
      for (const r of rayons) { const a = r.a + Math.sin(t * r.v + r.ph) * .04, l = H * 1.4 * r.l, w = r.w + .01 * Math.sin(t * .7 + r.ph), al = .05 + .04 * Math.sin(t * r.v * 1.3 + r.ph) + (spots ? .06 : 0);
        const g = ctx.createLinearGradient(lu[0], lu[1], lu[0] + Math.cos(a) * l, lu[1] + Math.sin(a) * l); g.addColorStop(0, `rgba(255,236,200,${al})`); g.addColorStop(1, "rgba(255,236,200,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lu[0], lu[1]); ctx.lineTo(lu[0] + Math.cos(a - w) * l, lu[1] + Math.sin(a - w) * l); ctx.lineTo(lu[0] + Math.cos(a + w) * l, lu[1] + Math.sin(a + w) * l); ctx.closePath(); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.globalCompositeOperation = "lighter";
      // survol : leger liseré de lumiere sur le personnage vise
      if (survol >= 0 && !spots) { const z = PERSOS[survol].zone, c = P(z[0], z[1]); ctx.globalAlpha = .1 + .04 * Math.sin(t * 4); U.dessinerHalo(ctx, U.halo("#D8F0FF"), c[0], c[1], z[2] * k * 1.2, z[3] * k * 1.1); ctx.globalAlpha = 1; }
      // reflets qui passent sur les trois visieres, l'un apres l'autre
      { const cyc = (t % 7.5) / 7.5; for (let i = 0; i < 3; i++) { const u = (cyc - i * .12) / .1; if (u > 0 && u < 1) reflet(ctx, PERSOS[i].visiere, u, .55); } }
      // flash de la cape, eclair du poing
      if (flashCape > 0) { const c = P(PERSOS[1].broche[0], PERSOS[1].broche[1]); ctx.globalAlpha = flashCape * .8; U.dessinerHalo(ctx, U.halo("#BFEFFF"), c[0], c[1] + H * .05, H * .35, H * .45); U.dessinerHalo(ctx, U.halo("#FFFFFF", 1), c[0], c[1], H * .05); ctx.globalAlpha = 1; }
      if (eclairPoing > 0) { const c = P(PERSOS[2].poing[0], PERSOS[2].poing[1]); ctx.globalAlpha = eclairPoing; U.dessinerHalo(ctx, U.halo("#FFE6C8"), c[0], c[1], H * .14); U.scintille(ctx, c[0], c[1], H * .06 * eclairPoing, eclairPoing, "rgba(255,250,240,1)"); ctx.globalAlpha = 1; }
      // projecteurs de l'affiche
      if (spots) { if (!calme) spots.a += dt; const a = spots.a;
        for (let i = 0; i < 3; i++) { const on = U.clamp((a - i * .35) / .25, 0, 1) * (a > 1.9 ? Math.max(0, 1 - (a - 1.9) / .8) : 1); if (on <= 0) continue;
          const tt = P(PERSOS[i].tete[0], PERSOS[i].tete[1]), pp = P(PERSOS[i].pied[0], PERSOS[i].pied[1]), ww = PERSOS[i].zone[2] * k * .9, g = ctx.createLinearGradient(0, 0, 0, pp[1]);
          g.addColorStop(0, `rgba(255,245,220,0)`); g.addColorStop(.5, `rgba(255,245,220,${.13 * on})`); g.addColorStop(1, `rgba(255,245,220,${.22 * on})`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(tt[0] - ww * .2, -H * .1); ctx.lineTo(tt[0] + ww * .2, -H * .1); ctx.lineTo(pp[0] + ww, pp[1]); ctx.lineTo(pp[0] - ww, pp[1]); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = .35 * on; U.dessinerHalo(ctx, U.halo("#FFF2D8"), pp[0], pp[1] - H * .01, ww * 1.3, H * .05); ctx.globalAlpha = 1;
          if (a - i * .35 < .3 && a - i * .35 > 0) { const s = (a - i * .35) / .3; U.scintille(ctx, tt[0], tt[1] - H * .06, H * .08 * (1 - s), 1 - s, "rgba(255,255,255,1)"); } }
        if (a >= 1.05 && !spots.bq) { spots.bq = true; bouquet(); }
        if (a > 2.8) spots = null; }
      ctx.globalCompositeOperation = "source-over";
      // ondes (givre, rugissement, bouquet)
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; if (!calme) o.a += dt; if (o.a > o.d) { ondes.splice(i, 1); continue; } if (o.a < 0) continue; const u = o.a / o.d, r = U.ease(u) * W * .8;
        ctx.strokeStyle = `rgba(${o.col},${(1 - u) * .7})`; ctx.lineWidth = o.l * (1 - u * .6); ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 7); ctx.stroke();
        ctx.strokeStyle = `rgba(${o.col},${(1 - u) * .25})`; ctx.lineWidth = o.l * 4 * (1 - u); ctx.beginPath(); ctx.arc(o.x, o.y, r * .96, 0, 7); ctx.stroke(); }
      // cristaux (flocons de glace qui volent)
      ctx.globalCompositeOperation = "lighter";
      for (let i = cristaux.length - 1; i >= 0; i--) { const c = cristaux[i]; if (!calme) { c.a += dt; c.vx *= Math.pow(.25, dt); c.vy = c.vy * Math.pow(.25, dt) + H * .25 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt; } if (c.a > c.life) { cristaux.splice(i, 1); continue; }
        const kk = 1 - c.a / c.life; flocon(ctx, c.x, c.y, c.r, c.rot, kk, c.or ? `rgba(255,230,180,${kk})` : null); }
      // grands flocons qui eclosent (clic ailleurs)
      for (let i = flocons.length - 1; i >= 0; i--) { const f = flocons[i]; if (!calme) f.a += dt; if (f.a > f.life) { flocons.splice(i, 1); continue; } const u = f.a / f.life, r = H * .09 * U.ease(Math.min(1, u * 2.2)), al = u < .5 ? 1 : 1 - (u - .5) * 2;
        ctx.globalAlpha = al * .35; U.dessinerHalo(ctx, U.halo("#BFEAFF"), f.x, f.y, r * 1.6); ctx.globalAlpha = 1; flocon(ctx, f.x, f.y, r, f.rot + u * .6, al); flocon(ctx, f.x, f.y, r * .5, f.rot + Math.PI / 6 - u * .6, al * .8); }
      ctx.globalCompositeOperation = "source-over";
      // paquets de neige du rugissement
      for (let i = chute.length - 1; i >= 0; i--) { const c = chute[i]; if (!calme) { c.vy += H * 1.3 * dt; c.x += c.vx * dt; c.y += c.vy * dt; } if (c.y > H + 20) { chute.splice(i, 1); continue; } const g = ctx.createRadialGradient(c.x - c.r * .3, c.y - c.r * .3, 0, c.x, c.y, c.r); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#B8C6E4"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill(); }
      ctx.restore();
      // --- devant l'ecran (ne tremble pas) ---
      // boule de neige qui vole vers l'ecran puis s'ecrase dessus
      for (let i = boules.length - 1; i >= 0; i--) { const b = boules[i]; if (!calme) b.a += dt; const u = Math.min(1, b.a / .55);
        const x = U.lerp(b.x0, b.x1, u), y = U.lerp(b.y0, b.y1, u) - Math.sin(u * Math.PI) * H * .18, r = H * (.012 + .08 * u * u);
        if (u >= 1) { boules.splice(i, 1); const lobes = []; for (let j = 0; j < 9; j++) lobes.push([Math.random() * 6.283, .5 + Math.random() * .6, .3 + Math.random() * .3]); const coulures = []; for (let j = 0; j < 3; j++) coulures.push([(Math.random() - .5) * 1.2, .4 + Math.random() * .6]); taches.push({ x: b.x1, y: b.y1, r: H * .1, a: 0, lobes, coulures }); eclatPoudre(b.x1, b.y1, 40, .6); continue; }
        const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.7, "#E6ECF8"); g.addColorStop(1, "#9EAED2"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      for (let i = taches.length - 1; i >= 0; i--) { const s = taches[i]; if (!calme) s.a += dt; if (s.a > 3.2) { taches.splice(i, 1); continue; } const al = s.a < 2 ? 1 : 1 - (s.a - 2) / 1.2, gl = Math.min(1, s.a / 3) * H * .05;
        ctx.globalAlpha = al * .92; ctx.fillStyle = "rgba(244,248,255,1)";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * .62, 0, 7); ctx.fill();
        for (const [an, d, rr] of s.lobes) { ctx.beginPath(); ctx.arc(s.x + Math.cos(an) * s.r * d, s.y + Math.sin(an) * s.r * d * .85, s.r * rr, 0, 7); ctx.fill(); }
        for (const [dx, l] of s.coulures) { const X = s.x + dx * s.r * .6, L2 = s.r * .4 + gl * l * 2; ctx.fillRect(X - s.r * .07, s.y, s.r * .14, L2); ctx.beginPath(); ctx.arc(X, s.y + L2, s.r * .09, 0, 7); ctx.fill(); }
        ctx.fillStyle = "rgba(190,205,235,.18)"; ctx.beginPath(); ctx.arc(s.x + s.r * .15, s.y + s.r * .15, s.r * .45, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(s.x - s.r * .2, s.y - s.r * .2, s.r * .18, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      for (let i = poudre.length - 1; i >= 0; i--) { const p = poudre[i]; if (!calme) { p.a += dt; p.vy += H * .6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.a > p.life) { poudre.splice(i, 1); continue; } const kk = 1 - p.a / p.life; ctx.fillStyle = `rgba(255,255,255,${kk * .85})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.7 + (1 - kk)), 0, 7); ctx.fill(); }
      // givre sur les bords de l'ecran (onde de la cape)
      if (givre > 0) { const g = ctx.createRadialGradient(W * .5, H * .5, Math.min(W, H) * .35, W * .5, H * .5, Math.max(W, H) * .75); g.addColorStop(0, "rgba(210,240,255,0)"); g.addColorStop(1, `rgba(220,244,255,${givre * .55})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 14; i++) { const an = i / 14 * 6.283 + 1, X = W * .5 + Math.cos(an) * W * .48, Y = H * .5 + Math.sin(an) * H * .48; flocon(ctx, X, Y, H * (.03 + (i % 3) * .015), i, givre * .7); } ctx.globalCompositeOperation = "source-over"; }
      U.dessinerNeige(ctx, neige, t, W, H, -.3 - secousse, px, calme);
      const gv = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(1, "rgba(6,6,20,.3)"); ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
