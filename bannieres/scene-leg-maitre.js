/*
 * Banniere LEGENDAIRE « Maitre du Grand Froid » (tous les succes de la saison) — version illustree :
 * image Bing de l'utilisateur (images/legendaire-maitre.webp, 1888 x 1269 ; crewmate couronne de glace, cape d'aurore,
 * anneau de medaillons d'or, loup spirituel d'aurore). On rogne les bords blancs et un peu le haut et le bas.
 * Image a droite, prolongee a gauche par son reflet net (anime lui aussi).
 * L'image elle-meme est animee : l'aurore ondule (bandes deformees) et s'illumine par vagues, la cape ondoie et des
 * reflets la parcourent, la criniere du loup scintille.
 * Par-dessus : yeux du loup, halo et reflets des medaillons, poussiere d'or en orbite, eclats de la couronne,
 * reflet sur la visiere, etoiles, cristaux qui montent du rocher, neige.
 * Interactions :
 *  - clic sur un medaillon : il s'allume, tourne sur lui-meme et lache une gerbe d'or ; il reste allume.
 *    Quand les 12 sont allumes (« tous les succes ») : sacre final, tempete d'aurore et pluie d'or ;
 *  - clic sur le loup : il hurle (yeux eblouissants, ondes, aurore qui s'embrase, etoiles filantes) ;
 *  - clic sur le Maitre : sa couronne rayonne (eclats, colonne de lumiere) ;
 *  - maintenir appuye : montee en puissance — les medaillons s'envolent en orbite de plus en plus vite, se
 *    rassemblent au-dessus de la couronne puis explosent en pluie d'etoiles d'or et de cristaux ;
 *  - clic ailleurs : etoile filante.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const IMG = { src: "images/legendaire-maitre.webp", cx: 24, cy: 40, cw: 1856, ch: 1020 };
  let image = null, pret = false; const attente = [];
  function charger(cb) { if (pret) return cb(); attente.push(cb); if (image) return; image = new Image(); image.onload = () => { pret = true; attente.splice(0).forEach(f => f()); }; image.src = (S.base || "") + IMG.src; }
  // reperes (pixels de l'image d'origine)
  const MED = [[797, 663, 26], [867, 716, 32], [900, 598, 25], [951, 554, 18], [812, 790, 13], [1035, 752, 20], [1212, 828, 35], [1285, 544, 13], [1363, 681, 22], [1376, 566, 25], [1429, 660, 28], [1475, 598, 18]];
  const VISIERE = [1056, 590, 75, 46], COURONNE = [[1040, 470], [1075, 420], [1103, 357], [1150, 420], [1190, 470]], GEMME = [1090, 482];
  const YEUX = [[1179, 271], [1256, 253]], GUEULE = [1194, 369], LOUP = [1330, 300, 270, 260], PERSO = [1090, 720, 150, 250];
  const ORB = { x: 1140, y: 690, rx: 345, ry: 135 }, ECLAT_CIEL = [640, 330], ROCHER = [1090, 960];
  const AUR = [[430, 330, 440, 280], [870, 235, 270, 195]], CAPE = [[1500, 870, 430, 210], [1230, 820, 200, 160]], CRIN = [[1450, 380, 380, 330]];

  S.scenes["leg-maitre"] = function (U) {
    let W, H, D, tel, R, k, iw, x0, sF;
    let L = {}, neige = [], etoiles = [], poussiere = [], motes = [];
    let etincelles = [], anneaux = [], pluie = [], cristaux = [], filantes = [], sauts = [], allumes = new Set();
    let charge = null, sacre = null, hurle = null, rayon = null, tempete = 0, survol = null, appui = null, flash = 0, final = null;
    const P = (ix, iy) => [x0 + (ix - IMG.cx) * k, (iy - IMG.cy) * k];
    const PM = (ix, iy) => [x0 - (ix - IMG.cx) * k, (iy - IMG.cy) * k];

    // ---------- preparation ----------
    function masque(ells) {
      const [c, x] = U.mk(W, H, D); let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
      for (const [ix, iy, rx, ry] of ells) { const p = P(ix, iy); x.save(); x.translate(p[0], p[1]); x.scale(rx * k, ry * k); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.55, "rgba(255,255,255,.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore();
        bx0 = Math.min(bx0, p[0] - rx * k); by0 = Math.min(by0, p[1] - ry * k); bx1 = Math.max(bx1, p[0] + rx * k); by1 = Math.max(by1, p[1] + ry * k); }
      bx0 = Math.max(0, Math.floor(bx0)); by0 = Math.max(0, Math.floor(by0)); bx1 = Math.min(W, Math.ceil(bx1)); by1 = Math.min(H, Math.ceil(by1));
      return { c, r: [bx0, by0, Math.max(1, bx1 - bx0), Math.max(1, by1 - by0)] };
    }
    function rideau(col) { const c = document.createElement("canvas"); c.width = 4; c.height = 128; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, U.rgba(col, 0)); g.addColorStop(.25, U.rgba(col, .9)); g.addColorStop(.55, U.rgba(col, .35)); g.addColorStop(1, U.rgba(col, 0)); x.fillStyle = g; x.fillRect(0, 0, 4, 128); return c; }
    function composer() {
      const [cb, xb] = U.mk(W, H, D); xb.imageSmoothingEnabled = true; xb.imageSmoothingQuality = "high"; xb.fillStyle = "#0C1430"; xb.fillRect(0, 0, W, H);
      xb.drawImage(image, IMG.cx, IMG.cy, IMG.cw, IMG.ch, x0, 0, iw, H); L.base = cb;
      L.mAur = masque(AUR); L.mCape = masque(CAPE); L.mCrin = masque(CRIN);
      [L.A, L.ax] = U.mk(W, H, D); [L.T, L.tx] = U.mk(W, H, D);
      // medaillons : petites copies rondes, pour les faire sauter / tourner / s'envoler
      L.spr = MED.map(([mx, my, r]) => { const s = r * 2.7 * k, [c, x] = U.mk(s, s, D); x.drawImage(image, mx - r * 1.35, my - r * 1.35, r * 2.7, r * 2.7, 0, 0, s, s); x.globalCompositeOperation = "destination-in"; const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(.72, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, s, s); return { c, s }; });
      // voile sombre sous le texte
      const [cv, xv] = U.mk(W, H, D), cxT = tel ? W * .5 : W * .3, cyT = tel ? H * .4 : H * .5, g = xv.createRadialGradient(cxT, cyT, 0, cxT, cyT, W * (tel ? .6 : .4));
      g.addColorStop(0, "rgba(6,8,26,.55)"); g.addColorStop(.6, "rgba(6,8,26,.25)"); g.addColorStop(1, "rgba(6,8,26,0)"); xv.fillStyle = g; xv.fillRect(0, 0, W, H);
      if (!tel) { const gl = xv.createLinearGradient(0, 0, W * .5, 0); gl.addColorStop(0, "rgba(6,8,26,.35)"); gl.addColorStop(1, "rgba(6,8,26,0)"); xv.fillStyle = gl; xv.fillRect(0, 0, W * .5, H); }
      L.voile = cv; L.rv = rideau("#5CFFB0"); L.rm = rideau("#B47CFF"); L.ro = rideau("#FFD27A");
    }
    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(7171); sF = (W + 10) / W;
      k = H / IMG.ch; iw = IMG.cw * k;
      x0 = tel ? Math.min(0, W * .8 - (1090 - IMG.cx) * k) : Math.max(0, W - iw);
      etincelles = []; anneaux = []; pluie = []; cristaux = []; filantes = []; sauts = []; allumes = new Set(); charge = sacre = hurle = rayon = final = null; tempete = 0; flash = 0; appui = null;
      neige = U.neige(R, W, H, tel ? [50, 18, 3] : [90, 30, 6]);
      etoiles = []; for (let i = 0; i < 70; i++) { const ix = 40 + R() * 1000, iy = 50 + R() * 420; etoiles.push({ ix, iy, ph: R() * 7, v: .6 + R() * 2.2, r: .6 + R() * 1.4 }); }
      for (let i = 0; i < 18; i++) etoiles.push({ ix: 1150 + R() * 700, iy: 60 + R() * 650, ph: R() * 7, v: 1 + R() * 2, r: .6 + R() * 1.2, loup: true });
      poussiere = []; for (let i = 0; i < 46; i++) poussiere.push({ a: R() * 6.283, v: .12 + R() * .18, dr: (R() - .5) * .12, dy: (R() - .5) * 40, r: .6 + R() * 1.4, ph: R() * 7 });
      motes = []; for (let i = 0; i < 22; i++) motes.push({ ix: ROCHER[0] + (R() - .5) * 420, iy: ROCHER[1] - R() * 300, v: 12 + R() * 25, ph: R() * 7, r: .6 + R() * 1.3 });
      L.base = null; charger(() => composer());
    }

    // ---------- aide au dessin ----------
    function flocon(ctx, x, y, r, rot, a, col) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col || `rgba(225,245,255,${a})`; ctx.lineWidth = Math.max(.7, r * .08); ctx.lineCap = "round"; ctx.beginPath();
      for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.moveTo(0, 0); ctx.lineTo(0, -r); for (const u of [.45, .72]) { ctx.moveTo(0, -r * u); ctx.lineTo(r * .22 * (1.1 - u), -r * (u + .14)); ctx.moveTo(0, -r * u); ctx.lineTo(-r * .22 * (1.1 - u), -r * (u + .14)); } }
      ctx.stroke(); ctx.restore();
    }
    function etoile5(ctx, x, y, r, rot) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
    // effet sur une region de l'image : dessin dans T, decoupe par le masque, puis pose sur A
    function region(m, dessin, mode, alpha) {
      const [rx, ry, rw, rh] = m.r, T = L.tx; T.globalCompositeOperation = "source-over"; T.globalAlpha = 1; T.clearRect(rx, ry, rw, rh);
      dessin(T, rx, ry, rw, rh);
      T.globalCompositeOperation = "destination-in"; T.drawImage(m.c, rx * D, ry * D, rw * D, rh * D, rx, ry, rw, rh); T.globalCompositeOperation = "source-over";
      const A = L.ax; A.globalCompositeOperation = mode || "source-over"; A.globalAlpha = alpha == null ? 1 : alpha; A.drawImage(L.T, rx * D, ry * D, rw * D, rh * D, rx, ry, rw, rh); A.globalAlpha = 1; A.globalCompositeOperation = "source-over";
    }
    function bande(T, x0b, y0b, x1b, y1b, rx, ry, rw, rh) { const g = T.createLinearGradient(x0b, y0b, x1b, y1b); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.5, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); T.globalCompositeOperation = "destination-in"; T.fillStyle = g; T.fillRect(rx, ry, rw, rh); T.globalCompositeOperation = "source-over"; }

    // ---------- actions ----------
    function gerbe(x, y, n, f, or) { for (let i = 0; i < n; i++) { const an = Math.random() * 6.283, v = H * f * (.3 + Math.random()); etincelles.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .1, a: 0, life: .7 + Math.random() * .7, r: .8 + Math.random() * 1.8, or: or !== false }); } }
    function anneau(x, y, col, d, l, rmax) { anneaux.push({ x, y, a: 0, d: d || 1, col: col || "255,225,150", l: l || 2.5, rm: rmax || W * .6 }); }
    function allumer(i) {
      const [mx, my, r] = MED[i], p = P(mx, my); sauts.push({ i, a: 0 }); gerbe(p[0], p[1], 26, .35); anneau(p[0], p[1], "255,225,150", .7, 2, r * k * 6);
      allumes.add(i); if (allumes.size === MED.length && !final) { final = { a: 0 }; }
    }
    function hurler() { hurle = { a: 0 }; tempete = Math.max(tempete, 1); const g = P(GUEULE[0], GUEULE[1]); for (let i = 0; i < 4; i++) anneaux.push({ x: g[0], y: g[1], a: -i * .16, d: 1.3, col: "190,235,255", l: 3, rm: W * .9 });
      for (let i = 0; i < 3; i++) setTimeout(() => filante(W * (.2 + Math.random() * .6), H * (.05 + Math.random() * .2)), i * 260); }
    function couronner() { rayon = { a: 0 }; const c = P(COURONNE[2][0], COURONNE[2][1]); gerbe(c[0], c[1], 30, .4, false); anneau(c[0], c[1] + H * .05, "200,240,255", .8, 2.5, H * .5); for (let i = 0; i < 10; i++) { const an = Math.random() * 6.283, v = H * (.2 + Math.random() * .4); cristaux.push({ x: c[0], y: c[1], vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .15, r: H * (.01 + Math.random() * .015), rot: Math.random() * 6, vr: (Math.random() - .5) * 5, a: 0, life: 1.2 + Math.random() * .6 }); } }
    function filante(x, y) { const an = Math.PI * (.72 + Math.random() * .12); filantes.push({ x, y, vx: Math.cos(an) * H * 1.6, vy: Math.sin(an) * H * 1.6, a: 0, life: .9 }); }
    function exploser(fort) { // sacre : explosion au-dessus de la couronne
      const c = P(COURONNE[2][0], COURONNE[2][1] - 70); flash = 1; tempete = Math.max(tempete, fort ? 1.6 : 1); sacre = { a: 0, x: c[0], y: c[1] };
      for (let i = 0; i < 5; i++) anneaux.push({ x: c[0], y: c[1], a: -i * .1, d: 1.2, col: i % 2 ? "255,230,160" : "200,240,255", l: 3.5 - i * .4, rm: W * 1.1 });
      gerbe(c[0], c[1], fort ? 160 : 110, .9);
      for (let i = 0; i < (fort ? 26 : 18); i++) { const an = Math.random() * 6.283, v = H * (.3 + Math.random() * .6); cristaux.push({ x: c[0], y: c[1], vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .1, r: H * (.012 + Math.random() * .02), rot: Math.random() * 6, vr: (Math.random() - .5) * 5, a: 0, life: 1.5 + Math.random() * .9 }); }
      for (let i = 0; i < (fort ? 90 : 60); i++) pluie.push({ x: Math.random() * W, y: -Math.random() * H * .8, vy: H * (.15 + Math.random() * .25), vx: (Math.random() - .5) * H * .05, r: H * (.006 + Math.random() * .01), rot: Math.random() * 6, vr: (Math.random() - .5) * 3, ph: Math.random() * 7 });
    }

    // ---------- pointeur ----------
    function versImage(x, y) { const X = (x - W / 2) / sF + W / 2, Y = (y - H / 2) / sF + H / 2; return X < x0 ? null : [(X - x0) / k + IMG.cx, Y / k + IMG.cy]; }
    function quiEst(x, y) {
      const q = versImage(x, y); if (!q) return null; const [ix, iy] = q;
      for (let i = 0; i < MED.length; i++) { const [mx, my, r] = MED[i]; if (Math.hypot(ix - mx, iy - my) < Math.max(24, r * 1.45)) return { t: "med", i }; }
      const e = (z) => ((ix - z[0]) / z[2]) ** 2 + ((iy - z[1]) / z[3]) ** 2 < 1;
      if (e(PERSO)) return { t: "perso" }; if (e(LOUP)) return { t: "loup" }; return null;
    }
    function pointeur(type, x, y, ev) {
      const cible = ev && ev.currentTarget;
      if (type === "leave") { survol = null; if (cible) cible.style.cursor = ""; if (charge && !charge.fini) charge.retour = 0; appui = null; return; }
      if (type === "move") { survol = quiEst(x, y); if (cible) cible.style.cursor = survol ? "pointer" : ""; return; }
      if (type === "down") { appui = { t0: performance.now() / 1000, x, y }; return; }
      if (type === "up" && appui) { const d2 = performance.now() / 1000 - appui.t0; appui = null;
        if (charge && !charge.fini) { charge.retour = 0; return; }
        if (d2 > .35) return;
        const q = quiEst(x, y); if (!q) filante(x, y); else if (q.t === "med") allumer(q.i); else if (q.t === "loup") hurler(); else couronner(); }
    }

    // ---------- image animee (aurore, cape, criniere) + reflet ----------
    function imageAnimee(t, calme) {
      const A = L.ax; A.globalCompositeOperation = "source-over"; A.clearRect(0, 0, W, H); A.drawImage(L.base, 0, 0, W, H);
      if (calme) { miroir(); return; }
      const surge = 1 + tempete * 1.5;
      // aurore : bandes verticales deformees
      region(L.mAur, (T, rx, ry, rw, rh) => { const sw = 3; for (let X = rx; X < rx + rw; X += sw) { const ix = (X - x0) / k + IMG.cx, dy = (Math.sin(ix * .011 + t * .8) * 7 + Math.sin(ix * .027 - t * 1.25) * 3.5) * k * surge; T.drawImage(L.base, X * D, ry * D, sw * D, rh * D, X, ry + dy, sw + .4, rh); } });
      // aurore : vague de lumiere qui la parcourt
      region(L.mAur, (T, rx, ry, rw, rh) => { T.drawImage(L.base, rx * D, ry * D, rw * D, rh * D, rx, ry, rw, rh); const bx = rx + (((t * .11) % 1.4) - .2) * rw; bande(T, bx - rw * .18, 0, bx + rw * .18, 0, rx, ry, rw, rh); }, "lighter", .32 + tempete * .5);
      // cape : ondulation (plus forte vers le bout) puis reflets qui la parcourent
      region(L.mCape, (T, rx, ry, rw, rh) => { const sw = 3; for (let X = rx; X < rx + rw; X += sw) { const ix = (X - x0) / k + IMG.cx, wg = U.clamp((ix - 1180) / 620, 0, 1), dy = Math.sin(ix * .017 - t * 1.7) * 5 * k * wg; T.drawImage(L.base, X * D, ry * D, sw * D, rh * D, X, ry + dy, sw + .4, rh); } });
      region(L.mCape, (T, rx, ry, rw, rh) => { T.drawImage(L.base, rx * D, ry * D, rw * D, rh * D, rx, ry, rw, rh); const u = ((t * .26) % 1.6) - .3, bx = rx + u * rw; bande(T, bx - rw * .12, ry, bx + rw * .12, ry + rh * .35, rx, ry, rw, rh); }, "lighter", .55);
      // criniere du loup : scintillement lent (et embrasement quand il hurle)
      const hu = hurle ? Math.max(0, 1 - hurle.a / 1.6) : 0;
      region(L.mCrin, (T, rx, ry, rw, rh) => { T.drawImage(L.base, rx * D, ry * D, rw * D, rh * D, rx, ry, rw, rh); const u = ((t * .08 + .5) % 1.5) - .25, by = ry + u * rh; bande(T, 0, by - rh * .2, rw * .2, by + rh * .2, rx, ry, rw, rh); }, "lighter", .3);
      if (hu > 0) region(L.mCrin, (T, rx, ry, rw, rh) => { T.drawImage(L.base, rx * D, ry * D, rw * D, rh * D, rx, ry, rw, rh); }, "lighter", hu * .3);
      miroir();
    }
    function miroir() { if (x0 <= 0) return; const A = L.ax, mw = Math.min(x0, iw); A.save(); A.translate(x0, 0); A.scale(-1, 1); A.drawImage(L.A, x0 * D, 0, mw * D, H * D, 0, 0, mw, H); A.restore(); }

    // ---------- dessin ----------
    function draw(ctx, t, dt, px, py, calme) {
      if (!L.base) { if (pret) composer(); else { ctx.fillStyle = "#0C1430"; ctx.fillRect(0, 0, W, H); return; } }
      const st = calme ? 0 : dt;
      // etats
      tempete = Math.max(0, tempete - st * .45); flash = Math.max(0, flash - st * 1.8);
      if (hurle) { hurle.a += st; if (hurle.a > 2.4) hurle = null; }
      if (rayon) { rayon.a += st; if (rayon.a > 1.6) rayon = null; }
      if (sacre) { sacre.a += st; if (sacre.a > 3) sacre = null; }
      if (final) { final.a += st; if (final.a > .2 && !final.boom) { final.boom = true; exploser(true); hurler(); } if (final.a > 4.5) { final = null; allumes = new Set(); } }
      if (appui && !charge && !calme && performance.now() / 1000 - appui.t0 > .35) charge = { v: 0, ang: 0, vit: .6 };
      if (charge) { if (charge.retour != null) { charge.retour += st; if (charge.retour > .6) charge = null; }
        else { charge.v = Math.min(1, charge.v + st / 1.8); charge.vit = .6 + charge.v * 9; if (charge.v >= 1 && !charge.fini) { charge.fini = true; exploser(false); charge.retour = 0; } }
        if (charge) charge.ang += st * charge.vit; }

      imageAnimee(t, calme);
      const o = calme ? 0 : px * 3;
      ctx.save(); ctx.translate(W / 2 + o, H / 2); ctx.scale(sF, sF); ctx.translate(-W / 2, -H / 2);
      ctx.drawImage(L.A, 0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      // eclat lumineux du ciel, etoiles
      { const p = P(ECLAT_CIEL[0], ECLAT_CIEL[1]); ctx.globalAlpha = .18 + .08 * Math.sin(t * .7) + tempete * .15; U.dessinerHalo(ctx, U.halo("#FFE6A8"), p[0], p[1], H * .35); ctx.globalAlpha = 1; }
      for (const s of etoiles) { const v = Math.sin(t * s.v + s.ph); if (v < .55) continue; const a = (v - .55) * 2.2, list = s.loup ? [P] : (x0 > 0 ? [P, PM] : [P]);
        for (const F of list) { const p = F(s.ix, s.iy); if (p[0] < -5 || p[0] > W + 5) continue; U.scintille(ctx, p[0], p[1], s.r * 2.5 * a + 1, a, "rgba(235,245,255,1)"); } }
      // tempete d'aurore (hurlement, sacre) : rideaux de lumiere sur tout le ciel
      if (tempete > .02) { for (let b = 0; b < 3; b++) { const sp = b === 0 ? L.rv : b === 1 ? L.rm : L.rv; for (let X = -10; X < W + 10; X += 3) { const y = H * (.04 + b * .07) + Math.sin(X * .012 + t * (1.4 + b * .3) + b * 2) * H * .06 + Math.sin(X * .031 - t * 2) * H * .02, h = H * (.28 + .08 * Math.sin(X * .02 + t + b)), a = tempete * (.09 + .06 * Math.sin(X * .009 + t * 1.5 + b * 2) + .03 * Math.sin(X * .023 - t * 2.2)); if (a <= 0) continue; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(sp, X, y, 3.6, h); } } ctx.globalAlpha = 1; }
      // yeux du loup
      { const hu = hurle ? Math.max(0, 1 - hurle.a / 1.8) : 0, sv = survol && survol.t === "loup" ? .35 : 0;
        for (const [ex, ey] of YEUX) { const p = P(ex, ey), v = .55 + .2 * Math.sin(t * 1.6) + sv + hu * 1.5 + flash * .8; ctx.globalAlpha = Math.min(1, v * .6); U.dessinerHalo(ctx, U.halo("#8FE8FF"), p[0], p[1], H * (.03 + hu * .07)); ctx.globalAlpha = Math.min(1, v); U.dessinerHalo(ctx, U.halo("#E8FBFF", 1), p[0], p[1], H * .012 * (1 + hu)); }
        ctx.globalAlpha = 1; const sp = Math.sin(t * .9); if (sp > .93 || hu > .5) { const p = P(YEUX[1][0], YEUX[1][1]); U.scintille(ctx, p[0] + H * .004, p[1] - H * .004, H * .03 * Math.max(hu, (sp - .93) * 14), Math.max(hu, (sp - .93) * 14), "rgba(240,252,255,1)"); } }
      // poussiere d'or en orbite (cachee quand elle passe derriere le Maitre)
      for (const d of poussiere) { if (!calme) d.a += st * d.v * (1 + (charge ? charge.v * 4 : 0)); const ix = ORB.x + Math.cos(d.a) * ORB.rx * (1 + d.dr), iy = ORB.y + Math.sin(d.a) * ORB.ry * (1 + d.dr) + d.dy, der = Math.sin(d.a) < 0;
        if (der && Math.abs(ix - PERSO[0]) < 140 && iy > 500) continue; const p = P(ix, iy), tw = .5 + .5 * Math.sin(t * 3 + d.ph); ctx.globalAlpha = (der ? .35 : .85) * tw; ctx.fillStyle = "#FFE7A0"; ctx.beginPath(); ctx.arc(p[0], p[1], d.r * (der ? .7 : 1), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      // medaillons : halo qui respire, eclat qui fait le tour, allumes, survol
      const tour = (t * 1.6) % MED.length;
      for (let i = 0; i < MED.length; i++) { const [mx, my, r] = MED[i], p = P(mx, my), on = allumes.has(i), sv = survol && survol.t === "med" && survol.i === i;
        ctx.globalAlpha = Math.min(1, .22 + .12 * Math.sin(t * 2 + i * 1.3) + (on ? .45 + .15 * Math.sin(t * 5 + i) : 0) + (sv ? .4 : 0) + flash * .5 + (charge ? charge.v * .3 : 0));
        U.dessinerHalo(ctx, U.halo("#FFD36E"), p[0], p[1], r * k * (on ? 3.4 : 2.6));
        if (on) { ctx.globalAlpha = .7; ctx.strokeStyle = "rgba(255,235,170,.8)"; ctx.lineWidth = Math.max(1, r * k * .12); ctx.beginPath(); ctx.arc(p[0], p[1], r * k * (1.25 + .08 * Math.sin(t * 4 + i)), 0, 7); ctx.stroke(); }
        const dd = Math.abs(tour - i); if (dd < .5) { const a = 1 - dd * 2; U.scintille(ctx, p[0] + r * k * .45, p[1] - r * k * .45, r * k * 1.1 * a, a, "rgba(255,250,225,1)"); } }
      ctx.globalAlpha = 1;
      // eclats de la couronne + gemme
      COURONNE.forEach(([cx2, cy2], i) => { const v = Math.sin(t * 1.3 + i * 1.7); if (v < .7 && !rayon) return; const a = rayon ? Math.max(0, 1 - rayon.a / 1.4) : (v - .7) * 3.3, p = P(cx2, cy2); U.scintille(ctx, p[0], p[1], H * .035 * a + 1, a, "rgba(225,248,255,1)"); });
      { const g = P(GEMME[0], GEMME[1]); ctx.globalAlpha = .35 + .2 * Math.sin(t * 2.3); U.dessinerHalo(ctx, U.halo("#9FEFFF"), g[0], g[1], H * .03); ctx.globalAlpha = 1; }
      // reflet sur la visiere
      { const cyc = ((t + 2) % 6) / 6; if (cyc < .2) { const u = cyc / .2, c = P(VISIERE[0], VISIERE[1]), vw = VISIERE[2] * k, vh = VISIERE[3] * k; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.beginPath(); ctx.ellipse(c[0], c[1], vw, vh, 0, 0, 7); ctx.clip(); const sx = c[0] - vw * 1.4 + u * vw * 2.8, gg = ctx.createLinearGradient(sx - vw * .3, 0, sx + vw * .3, 0); gg.addColorStop(0, "rgba(255,255,255,0)"); gg.addColorStop(.5, "rgba(235,250,255,.55)"); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; ctx.fillRect(c[0] - vw, c[1] - vh, vw * 2, vh * 2); ctx.restore(); } }
      // cristaux de lumiere qui montent du rocher
      for (const m of motes) { if (!calme) { m.iy -= m.v * st; if (m.iy < ROCHER[1] - 340) { m.iy = ROCHER[1] + 20; m.ix = ROCHER[0] + (Math.random() - .5) * 420; } } const p = P(m.ix + Math.sin(t + m.ph) * 12, m.iy), a = U.clamp((m.iy - (ROCHER[1] - 340)) / 120, 0, 1) * (.5 + .5 * Math.sin(t * 2.5 + m.ph)); ctx.globalAlpha = a * .9; ctx.fillStyle = "#BFF0FF"; ctx.beginPath(); ctx.arc(p[0], p[1], m.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      // colonne de lumiere de la couronne
      if (rayon) { const u = rayon.a / 1.6, c = P(COURONNE[2][0], COURONNE[2][1]), a = Math.sin(Math.min(1, u * 1.4) * Math.PI) * .7, w = H * .06 * (1 + u), g = ctx.createLinearGradient(0, 0, 0, c[1]);
        g.addColorStop(0, "rgba(200,240,255,0)"); g.addColorStop(1, `rgba(220,245,255,${a})`); ctx.fillStyle = g; ctx.fillRect(c[0] - w / 2, 0, w, c[1]); ctx.globalAlpha = a; U.dessinerHalo(ctx, U.halo("#DFF6FF"), c[0], c[1], H * .14); ctx.globalAlpha = 1; }
      // medaillons qui sautent en tournant (clic)
      for (let j = sauts.length - 1; j >= 0; j--) { const s = sauts[j]; s.a += st; const u = s.a / .9; if (u >= 1) { sauts.splice(j, 1); continue; } const [mx, my, r] = MED[s.i], p = P(mx, my), sp = L.spr[s.i], lift = Math.sin(u * Math.PI) * r * k * .7, sc = 1 + .4 * Math.sin(u * Math.PI), sx = Math.cos(u * Math.PI * 4);
        ctx.globalAlpha = .8 * Math.sin(u * Math.PI); U.dessinerHalo(ctx, U.halo("#FFE08A"), p[0], p[1] - lift, r * k * 4); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        ctx.save(); ctx.translate(p[0], p[1] - lift); ctx.scale(sx * sc, sc); ctx.drawImage(sp.c, -sp.s / 2, -sp.s / 2, sp.s, sp.s); ctx.restore(); ctx.globalCompositeOperation = "lighter"; }
      // montee en puissance : les medaillons s'envolent en orbite et se rassemblent au-dessus de la couronne
      if (charge) { const v = charge.retour != null ? Math.max(0, 1 - charge.retour / .6) * (charge.fini ? 0 : 1) : charge.v, cible = P(COURONNE[2][0], COURONNE[2][1] - 90), centre = P(ORB.x, ORB.y);
        if (v > 0) { ctx.globalAlpha = v * .5; U.dessinerHalo(ctx, U.halo("#FFE2A0"), cible[0], cible[1], H * (.08 + v * .2)); ctx.globalAlpha = 1;
          for (let i = 0; i < MED.length; i++) { const [mx, my, r] = MED[i], p0 = P(mx, my), a = charge.ang + i / MED.length * 6.283, rr = (1 - v * .85), cxo = U.lerp(centre[0], cible[0], v), cyo = U.lerp(centre[1], cible[1], v),
              ox = cxo + Math.cos(a) * ORB.rx * k * rr, oy = cyo + Math.sin(a) * ORB.ry * k * rr, m = Math.min(1, v * 2.2), X = U.lerp(p0[0], ox, m), Y = U.lerp(p0[1], oy, m), sp = L.spr[i], sc = .8 + v * .3;
            ctx.globalAlpha = .55 * m; U.dessinerHalo(ctx, U.halo("#FFD36E"), X, Y, r * k * 3); ctx.globalAlpha = m; ctx.globalCompositeOperation = "source-over"; ctx.drawImage(sp.c, X - sp.s * sc / 2, Y - sp.s * sc / 2, sp.s * sc, sp.s * sc); ctx.globalCompositeOperation = "lighter";
            if (!calme && Math.random() < v * .5) etincelles.push({ x: X, y: Y, vx: (Math.random() - .5) * H * .1, vy: (Math.random() - .5) * H * .1, a: 0, life: .5, r: .8 + Math.random(), or: true }); }
          ctx.globalAlpha = 1; } }
      // anneaux de lumiere
      ctx.globalCompositeOperation = "lighter";
      for (let i = anneaux.length - 1; i >= 0; i--) { const a = anneaux[i]; a.a += st; if (a.a > a.d) { anneaux.splice(i, 1); continue; } if (a.a < 0) continue; const u = a.a / a.d, r = U.ease(u) * a.rm;
        ctx.strokeStyle = `rgba(${a.col},${(1 - u) * .8})`; ctx.lineWidth = a.l * (1 - u * .5); ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, 7); ctx.stroke(); ctx.strokeStyle = `rgba(${a.col},${(1 - u) * .22})`; ctx.lineWidth = a.l * 5 * (1 - u); ctx.beginPath(); ctx.arc(a.x, a.y, r * .97, 0, 7); ctx.stroke(); }
      // etoiles filantes
      for (let i = filantes.length - 1; i >= 0; i--) { const f = filantes[i]; f.a += st; if (f.a > f.life) { filantes.splice(i, 1); continue; } f.x += f.vx * st; f.y += f.vy * st; const a = Math.sin(f.a / f.life * Math.PI), l = H * .22, n = Math.hypot(f.vx, f.vy), g = ctx.createLinearGradient(f.x, f.y, f.x - f.vx / n * l, f.y - f.vy / n * l);
        g.addColorStop(0, `rgba(255,248,225,${a})`); g.addColorStop(1, "rgba(255,248,225,0)"); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx / n * l, f.y - f.vy / n * l); ctx.stroke(); U.scintille(ctx, f.x, f.y, H * .025 * a, a, "rgba(255,252,240,1)");
        if (!calme && Math.random() < .5) etincelles.push({ x: f.x, y: f.y, vx: (Math.random() - .5) * H * .05, vy: H * .05, a: 0, life: .5, r: .7 + Math.random(), or: false }); }
      // etincelles
      for (let i = etincelles.length - 1; i >= 0; i--) { const e = etincelles[i]; e.a += st; if (e.a > e.life) { etincelles.splice(i, 1); continue; } if (!calme) { e.vx *= Math.pow(.3, st); e.vy = e.vy * Math.pow(.3, st) + H * .35 * st; e.x += e.vx * st; e.y += e.vy * st; }
        const kk = 1 - e.a / e.life; ctx.globalAlpha = kk; ctx.fillStyle = e.or ? "#FFE29A" : "#D8F4FF"; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (.6 + kk * .6), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      // cristaux (flocons de glace)
      for (let i = cristaux.length - 1; i >= 0; i--) { const c = cristaux[i]; c.a += st; if (c.a > c.life) { cristaux.splice(i, 1); continue; } if (!calme) { c.vx *= Math.pow(.3, st); c.vy = c.vy * Math.pow(.3, st) + H * .2 * st; c.x += c.vx * st; c.y += c.vy * st; c.rot += c.vr * st; } flocon(ctx, c.x, c.y, c.r, c.rot, 1 - c.a / c.life); }
      // pluie d'etoiles d'or
      for (let i = pluie.length - 1; i >= 0; i--) { const p = pluie[i]; if (!calme) { p.y += p.vy * st; p.x += p.vx * st + Math.sin(t * 2 + p.ph) * .3; p.rot += p.vr * st; } if (p.y > H + 10) { pluie.splice(i, 1); continue; } if (p.y < -5) continue;
        const tw = .6 + .4 * Math.sin(t * 6 + p.ph); ctx.globalAlpha = tw; ctx.fillStyle = "#FFE08A"; etoile5(ctx, p.x, p.y, p.r, p.rot); ctx.globalAlpha = tw * .4; U.dessinerHalo(ctx, U.halo("#FFD36E"), p.x, p.y, p.r * 3); }
      ctx.globalAlpha = 1;
      // eclair du sacre
      if (sacre) { const u = sacre.a / 3; if (u < .2) { const a = (1 - u / .2) * .55; ctx.globalAlpha = a; U.dessinerHalo(ctx, U.halo("#FFF4D6"), sacre.x, sacre.y, H * (.12 + u * 1.2)); ctx.globalAlpha = 1; } }
      ctx.globalCompositeOperation = "source-over";
      ctx.restore();
      ctx.drawImage(L.voile, 0, 0, W, H);
      if (flash > 0) { ctx.fillStyle = `rgba(255,248,230,${flash * .18})`; ctx.fillRect(0, 0, W, H); }
      U.dessinerNeige(ctx, neige, t, W, H, -.4 - tempete * 1.5, px, calme);
      const gv = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(1, "rgba(6,6,22,.3)"); ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
