/*
 * Banniere de rang GRAND MAITRE : sommet au-dessus des nuages, sous les etoiles. INTERACTIVE (plusieurs zones).
 * Ciel qui tourne lentement autour de l'etoile polaire (pose longue), lueur atmospherique verte et rouge,
 * lumiere zodiacale, voie lactee avec coeur galactique dore, nebuleuses pourpres et filaments sombres,
 * etoiles brillantes a aigrettes qui scintillent en couleurs pres de l'horizon, etoiles filantes, satellite,
 * sommets qui percent une mer de nuages (lueurs orangees des vallees dessous, orages silencieux),
 * panaches de neige, arete avec astronome assis (lampe frontale rouge qui fait briller la neige, telescope),
 * bivouac avec tente rouge, piolet, traces.
 * Interactions : survol du ciel = constellations qui se relient + le telescope et la lampe suivent le curseur ;
 * mouvement = traine de poussiere d'etoiles ; clic dans le ciel = nova + gerbe d'etoiles filantes ;
 * clic sur les nuages = eclair dans les nuages ; clic sur la tente = allume / eteint la tente ;
 * clic sur l'astronome = il pointe une etoile au laser.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes["grand-maitre"] = function (U) {
    let W, H, D, tel, R, MER, PX, PY;
    let L = {}, stars = [], meteores = [], novas = [], orages = [], plumes = [], poussiere = [], brillantes = [], reflets = [], laser = null, sat = null, tente = null, astro = null;
    let mx = -1e4, my = -1e4, mon = 0, nextMet = 1.5, nextOrage = 2, nextSat = 6, rot = 0, flashLentille = 0;

    const trace = (x, pts, deja) => pts.forEach((p, i) => (i || deja) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
    function brisee(a, b, rough, prof) {
      if (prof <= 0) return [a, b];
      const mx2 = (a[0] + b[0]) / 2, my2 = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, d = (R() - .5) * l * rough;
      const m = [mx2 + nx * d, my2 + ny * d]; return brisee(a, m, rough, prof - 1).slice(0, -1).concat(brisee(m, b, rough, prof - 1));
    }
    function pic(x, cx, base, h, wl, wr, o) {
      const Sm = [cx, base - h], BL = [cx - wl, base + 2], BR = [cx + wr, base + 2];
      const gauche = brisee(BL, Sm, .2, 5), droite = brisee(Sm, BR, .2, 5), arete = brisee(Sm, [cx - wl * (.1 + R() * .2), base + 2], .16, 5);
      x.save(); x.beginPath(); trace(x, gauche); trace(x, droite.slice(1), true); x.closePath(); x.clip();
      let g = x.createLinearGradient(0, Sm[1], 0, base); g.addColorStop(0, o.omb1); g.addColorStop(1, o.omb2); x.fillStyle = g; x.fillRect(BL[0] - 2, Sm[1] - 2, wl + wr + 4, h + 6);
      // face eclairee par les etoiles (a gauche de l'arete, cote voie lactee)
      x.beginPath(); trace(x, gauche); trace(x, arete.slice().reverse(), true); x.closePath(); g = x.createLinearGradient(cx - wl, Sm[1], cx, base); g.addColorStop(0, o.lum1); g.addColorStop(1, o.lum2); x.fillStyle = g; x.fill();
      for (let k = 0; k < 6; k++) { const i = 3 + Math.floor(R() * (arete.length - 8)), p = arete[i], cote = R() < .5 ? -1 : 1, l = (base - p[1]) * (.4 + R() * .5), br = brisee(p, [p[0] + cote * l * (.4 + R() * .5), Math.min(base, p[1] + l)], .2, 3);
        x.strokeStyle = cote < 0 ? U.rgba(o.liser, .3) : U.rgba(o.creux, .5); x.lineWidth = Math.max(.6, h * .006); x.beginPath(); trace(x, br); x.stroke(); }
      const ns = base - h * (1 - o.neige), lim = []; for (let i = 0; i <= 26; i++) { const k = i / 26, X = BL[0] + (wl + wr) * k; lim.push([X, ns + (R() - .5) * h * .16 + Math.sin(k * 19) * h * .04 + (Math.abs(X - cx) / Math.max(wl, wr)) * h * .12]); }
      x.beginPath(); x.moveTo(BL[0] - 2, Sm[1] - 4); x.lineTo(BR[0] + 2, Sm[1] - 4); trace(x, lim.slice().reverse(), true); x.closePath(); x.save(); x.clip();
      g = x.createLinearGradient(0, Sm[1], 0, ns + h * .1); g.addColorStop(0, o.nO1); g.addColorStop(1, o.nO2); x.fillStyle = g; x.fillRect(BL[0] - 2, Sm[1] - 4, wl + wr + 4, h);
      x.beginPath(); trace(x, gauche); trace(x, arete.slice().reverse(), true); x.closePath(); g = x.createLinearGradient(cx - wl * .6, Sm[1], cx, ns); g.addColorStop(0, o.nL1); g.addColorStop(1, o.nL2); x.fillStyle = g; x.fill();
      for (let k = 0; k < 12; k++) { const p = lim[1 + Math.floor(R() * 24)], l = h * (.04 + R() * .12); x.fillStyle = p[0] < cx ? o.nL2 : o.nO2; x.beginPath(); x.moveTo(p[0] - l * .14, p[1] - 1); x.lineTo(p[0] + l * .14, p[1] - 1); x.lineTo(p[0] + l * .04, p[1] + l); x.closePath(); x.fill(); }
      x.restore(); x.restore();
      x.lineJoin = "round"; x.strokeStyle = U.rgba(o.liser, .75); x.lineWidth = Math.max(.8, h * .006); x.beginPath(); trace(x, gauche.slice(Math.floor(gauche.length * .35))); x.stroke();
      return Sm;
    }
    function mer(cw, ch, seed, top, mid, bas) {
      const k = 2, c = document.createElement("canvas"); c.width = Math.ceil(cw / k); c.height = Math.ceil(ch / k); const x = c.getContext("2d"), w = c.width, h = c.height, rr = U.rng(seed), ph = rr() * 9;
      const yb = X => h * .3 + Math.sin(X / w * 6.283 * 3 + ph) * h * .05 + Math.sin(X / w * 6.283 * 7 + ph * 2) * h * .03 + (U.fbm(X / w * 8 + ph) - .5) * h * .1;
      x.beginPath(); x.moveTo(0, h); for (let X = 0; X <= w; X++) x.lineTo(X, yb(X)); x.lineTo(w, h); x.closePath();
      let g = x.createLinearGradient(0, h * .2, 0, h); g.addColorStop(0, top); g.addColorStop(.14, mid); g.addColorStop(1, bas); x.fillStyle = g; x.fill();
      x.save(); x.clip();
      for (let i = 0; i < 70; i++) { const X = rr() * w, Y = yb(X) + rr() * h * .5, r = h * (.08 + rr() * .14);
        for (const dc of [-w, 0, w]) { const gg = x.createRadialGradient(X + dc - r * .3, Y - r * .4, 0, X + dc, Y, r * 1.6); gg.addColorStop(0, "rgba(205,216,245,.24)"); gg.addColorStop(1, "rgba(200,212,240,0)"); x.fillStyle = gg; x.save(); x.translate(X + dc, Y); x.scale(2.2, 1); x.translate(-(X + dc), -Y); x.fillRect(X + dc - r * 1.6, Y - r * 1.6, r * 3.2, r * 3.2); x.restore();
          const g2 = x.createRadialGradient(X + dc, Y + r * .9, 0, X + dc, Y + r * .9, r * 1.4); g2.addColorStop(0, "rgba(6,8,24,.35)"); g2.addColorStop(1, "rgba(6,8,24,0)"); x.fillStyle = g2; x.fillRect(X + dc - r * 1.4, Y - r * .5, r * 2.8, r * 2.8); } }
      x.restore();
      x.strokeStyle = "rgba(220,228,255,.35)"; x.lineWidth = 1; x.beginPath(); for (let X = 0; X <= w; X += 2) X ? x.lineTo(X, yb(X) + .5) : x.moveTo(X, yb(X) + .5); x.stroke();
      return c;
    }
    function etoileXY(s) { const a = s.a + rot; return [PX + Math.cos(a) * s.r, PY + Math.sin(a) * s.r]; }
    const visible = (X, Y) => X > -10 && X < W + 10 && Y > -10 && Y < MER - H * .02;

    /* ---------- interactions ---------- */
    function zone(x, y) {
      const T = tente, A = astro;
      if (T && Math.abs(x - T.sx) < T.s * .95 && y > T.y - T.s * .85 && y < T.y + T.s * .2) return "tente";
      if (A && Math.hypot(x - A.sx, y - (A.y - A.s * .5)) < A.s * .9) return "astro";
      if (y < MER - H * .03) return "ciel";
      if (y < crete(x) - H * .01) return "nuages";
      return "sol";
    }
    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; return; }
      const dx = x - mx, dy = y - my; mx = x; my = y; mon = 1;
      if (type === "move" && Math.hypot(dx, dy) > 2 && poussiere.length < 160) for (let i = 0; i < 2; i++) poussiere.push({ x, y, vx: (Math.random() - .5) * H * .05 - dx * .4, vy: (Math.random() - .5) * H * .05 - dy * .4, a: 0, life: .6 + Math.random() * .6, rouge: Math.random() < .4 });
      if (type !== "down") return;
      const z = zone(x, y);
      if (z === "tente") { tente.on = !tente.on; for (let i = 0; i < 14; i++) poussiere.push({ x: tente.sx, y: tente.y - tente.s * .4, vx: (Math.random() - .5) * H * .4, vy: -Math.random() * H * .3, a: 0, life: .8, rouge: true }); }
      else if (z === "astro") { const cands = stars.filter(s => s.s > 1.4).map(s => { const p = etoileXY(s); return [p[0], p[1]]; }).filter(p => visible(p[0], p[1])); if (cands.length) laser = { cible: cands[Math.floor(Math.random() * cands.length)], a: 0 }; }
      else if (z === "nuages") { const segs = []; eclairNuage(x - W * .06, y, x + W * .06, y + H * .02, 5, segs); orages.push({ x, y, a: 0, n: 3, fort: 1, segs }); }
      else { novas.push({ x, y, a: 0 }); flashLentille = 1; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + Math.random() * .3; meteores.push({ x, y, vx: Math.cos(a), vy: Math.sin(a), v: H * (1.1 + Math.random() * .8), a: 0, life: .7 + Math.random() * .4, rouge: Math.random() < .5, l: H * (.06 + Math.random() * .06) }); } }
    }
    function eclairNuage(x0, y0, x1, y1, prof, segs, w) {
      w = w || H * .003; const pts = brisee([x0, y0], [x1, y1], .45, prof);
      for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w]);
      if (prof > 2) for (let i = 1; i < pts.length - 1; i++) if (R() < .25) { const p = pts[i]; eclairNuage(p[0], p[1], p[0] + (R() - .5) * W * .06, p[1] + (R() - .2) * H * .05, prof - 2, segs, w * .5); }
    }
    let crete = () => H;

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(6619);
      MER = H * (tel ? .7 : .65); PX = W * (tel ? .3 : .22); PY = -H * .25;
      stars = []; meteores = []; novas = []; orages = []; plumes = []; poussiere = []; laser = null; brillantes = []; reflets = [];
      /* fond du ciel : degrade + lueur atmospherique (verte et rouge) + lumiere zodiacale */
      let [c, x] = U.mk(W, H, D), g = x.createLinearGradient(0, 0, 0, MER);
      g.addColorStop(0, "#010208"); g.addColorStop(.45, "#050820"); g.addColorStop(.8, "#0E1434"); g.addColorStop(1, "#1C2448"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      g = x.createLinearGradient(0, MER - H * .3, 0, MER); g.addColorStop(0, "rgba(160,40,70,0)"); g.addColorStop(.45, "rgba(160,40,70,.09)"); g.addColorStop(.75, "rgba(60,150,110,.08)"); g.addColorStop(1, "rgba(60,150,110,0)"); x.fillStyle = g; x.fillRect(0, MER - H * .3, W, H * .3);
      x.save(); x.translate(W * .92, MER); x.rotate(-1.05); g = x.createRadialGradient(0, 0, 0, 0, 0, H * .9); g.addColorStop(0, "rgba(220,200,180,.1)"); g.addColorStop(1, "rgba(220,200,180,0)"); x.scale(.32, 1); x.fillStyle = g; x.fillRect(-H * .9, -H * .9, H * 1.8, H * 1.8); x.restore();
      L.sky = c;
      /* voie lactee : bande a distance fixe de l'etoile polaire (tourne avec le ciel), coeur galactique, nebuleuses */
      const VR = Math.ceil(Math.hypot(W, H * 1.4) * 2.1), v0 = VR / 2, dB = H * (tel ? .74 : .66);
      [c, x] = U.mk(VR, VR, 1); x.translate(v0, v0); x.rotate(-.42);
      const band = X => dB + Math.sin(X / VR * 6) * H * .04;
      for (let i = 0; i < 140; i++) { const X = (R() - .5) * VR, Y = band(X) + (R() - .5) * H * .22, rr = H * (.05 + R() * .12); const gg = x.createRadialGradient(X, Y, 0, X, Y, rr); gg.addColorStop(0, `rgba(170,182,235,${.07 + R() * .06})`); gg.addColorStop(1, "rgba(170,182,235,0)"); x.fillStyle = gg; x.fillRect(X - rr, Y - rr, rr * 2, rr * 2); }
      const CX = W * (tel ? .15 : .26); // coeur galactique
      for (let i = 0; i < 26; i++) { const X = CX + (R() - .5) * W * .25, Y = band(X) + (R() - .5) * H * .12, rr = H * (.06 + R() * .12); const gg = x.createRadialGradient(X, Y, 0, X, Y, rr); gg.addColorStop(0, `rgba(255,214,180,${.06 + R() * .06})`); gg.addColorStop(1, "rgba(255,214,180,0)"); x.fillStyle = gg; x.fillRect(X - rr, Y - rr, rr * 2, rr * 2); }
      for (let i = 0; i < 46; i++) { const X = (R() - .5) * VR * .7, Y = band(X) + (R() - .5) * H * .16, rr = H * (.03 + R() * .1), col = R() < .65 ? "255,60,100" : "210,70,200"; const gg = x.createRadialGradient(X, Y, 0, X, Y, rr); gg.addColorStop(0, `rgba(${col},${.1 + R() * .1})`); gg.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gg; x.fillRect(X - rr, Y - rr, rr * 2, rr * 2); }
      for (let i = 0; i < 5200; i++) { const nearCore = R() < .3, X = nearCore ? CX + (R() - .5) * W * .3 : (R() - .5) * VR, Y = band(X) + (R() + R() + R() - 1.5) * H * (nearCore ? .08 : .12); x.fillStyle = nearCore ? `rgba(255,236,220,${.3 + R() * .5})` : `rgba(235,238,255,${.25 + R() * .5})`; const ss = R() < .1 ? 1.6 : 1; x.fillRect(X, Y, ss, ss); }
      // filaments de poussiere sombre (fins et doux)
      for (let i = 0; i < 30; i++) { const X = (R() - .5) * VR * .6 + (R() < .5 ? CX : 0) * .5, Y = band(X) + (R() - .5) * H * .05; x.strokeStyle = `rgba(3,3,12,${.08 + R() * .08})`; x.lineWidth = H * (.003 + R() * .007); x.lineCap = "round";
        x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X + W * .03, Y + (R() - .5) * H * .03, X + W * .06, Y + (R() - .5) * H * .03, X + W * (.08 + R() * .08), Y + (R() - .5) * H * .02); x.stroke(); }
      L.voie = c; L.vr = VR;
      /* etoiles en coordonnees polaires (cercle complet), dont des etoiles brillantes a aigrettes */
      const RMAX = Math.hypot(Math.max(PX, W - PX), MER - PY) * 1.02, RMIN = -PY;
      for (let i = 0; i < (tel ? 1100 : 1900); i++) { const r = RMIN + Math.pow(R(), .8) * (RMAX - RMIN), a = R() * 6.283, big = R() < .025;
        stars.push({ r, a, s: big ? 1.8 + R() * 1.4 : .55 + R() * 1, p: R() * 9, sp: .5 + R() * 2.5, col: R() < .12 ? "255,175,170" : R() < .14 ? "180,200,255" : R() < .08 ? "255,230,180" : "245,245,255", big }); }
      /* sommets */
      const PW = W * 1.1, OF = W * .05;
      const loin = { omb1: "#262C4A", omb2: "#363E66", lum1: "#8A94C0", lum2: "#56608E", liser: "#DCE4FF", creux: "#121830", neige: .55, nO1: "#6A749E", nO2: "#4A547E", nL1: "#D6DEF8", nL2: "#98A4D0" };
      const pres = { omb1: "#0E1224", omb2: "#161C34", lum1: "#6E7CAC", lum2: "#303A62", liser: "#ECF0FF", creux: "#06080F", neige: .55, nO1: "#4E5884", nO2: "#323A62", nL1: "#E6ECFF", nL2: "#A6B2DC" };
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      (tel ? [[.5, .12, .08, .08], [.28, .09, .07, .07]] : [[.32, .12, .07, .07], [.5, .08, .06, .06], [.62, .13, .07, .07], [.42, .06, .05, .05]]).forEach(([k, hh, wl, wr]) => pic(x, W * k, MER + H * .02, H * hh, W * wl, W * wr, loin));
      L.far = c;
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      const pics = tel ? [[.12, .3, .16, .14], [.8, .52, .2, .2]] : [[.08, .34, .1, .11], [.2, .2, .07, .07], [.84, .58, .14, .14]];
      L.sommets = pics.map(([k, hh, wl, wr]) => pic(x, W * k, MER + H * .06, H * hh, W * wl, W * wr, pres));
      L.mid = c;
      L.sommets.forEach((sm, i) => { if (sm[1] < MER - H * .15) { const parts = []; for (let j = 0; j < 36; j++) parts.push({ a: R() * 3, life: 2.6 + R() * 1.6, dy: R() - .5, sz: .6 + R() * .8 }); plumes.push({ x: sm[0], y: sm[1], parts }); } });
      /* mer de nuages + lueurs des vallees */
      L.mer1 = mer(W * 1.6, H * .26, 13, "#8090C4", "#2C3462", "#0C1030"); L.mer2 = mer(W * 1.6, H * .3, 31, "#A2ACD6", "#363E6E", "#0A0E26"); L.merW = W * 1.6;
      L.villes = (tel ? [.25, .62] : [.18, .4, .58, .74]).map(k => ({ x: W * k, y: MER + H * (.1 + R() * .05), r: W * (.05 + R() * .05), ph: R() * 9 }));
      /* premier plan : arete, rochers, bivouac (dessine a part), traces */
      [c, x] = U.mk(W * 1.16, H, D); x.translate(W * .08, 0);
      const A0 = [-W * .08, H * (tel ? .93 : .9)], A1 = [W * (tel ? .64 : .67), H * (tel ? .875 : .845)], A2 = [W * 1.08, H * (tel ? .92 : .89)];
      const ar = brisee(A0, A1, .05, 6).concat(brisee(A1, A2, .06, 5).slice(1));
      crete = X => { for (let i = 1; i < ar.length; i++) if (ar[i][0] >= X) { const k = (X - ar[i - 1][0]) / (ar[i][0] - ar[i - 1][0] || 1); return U.lerp(ar[i - 1][1], ar[i][1], k); } return ar[ar.length - 1][1]; };
      x.beginPath(); trace(x, ar); x.lineTo(A2[0], H + 2); x.lineTo(A0[0], H + 2); x.closePath();
      g = x.createLinearGradient(0, A1[1], 0, H); g.addColorStop(0, "#7A86B6"); g.addColorStop(.45, "#3A4272"); g.addColorStop(1, "#121630"); x.fillStyle = g; x.fill();
      x.save(); x.clip();
      for (let i = 0; i < 26; i++) { const p = ar[Math.floor(R() * ar.length)], yy = p[1] + H * (.03 + R() * .09), ww = W * (.03 + R() * .06); x.strokeStyle = "rgba(200,212,250,.25)"; x.lineWidth = 1; x.beginPath(); x.moveTo(p[0] - ww / 2, yy); x.quadraticCurveTo(p[0], yy - H * .01, p[0] + ww / 2, yy + H * .003); x.stroke(); x.strokeStyle = "rgba(0,0,20,.25)"; x.beginPath(); x.moveTo(p[0] - ww / 2, yy + 1.5); x.quadraticCurveTo(p[0], yy - H * .007, p[0] + ww / 2, yy + H * .005); x.stroke(); }
      for (let i = 0; i < 240; i++) { x.fillStyle = R() < .5 ? "rgba(220,230,255,.14)" : "rgba(0,0,20,.12)"; x.fillRect(A0[0] + R() * (A2[0] - A0[0]), A1[1] + R() * (H - A1[1]), 1, 1); }
      // rochers enneiges
      [[tel ? .3 : .38, .05], [tel ? .9 : .93, .06]].forEach(([k, s]) => { const rx = W * k, ry = crete(rx) + H * .03, rw = H * s * 1.4, rh = H * s;
        const sil = brisee([rx - rw, ry], [rx - rw * .2, ry - rh], .3, 3).concat(brisee([rx - rw * .2, ry - rh], [rx + rw, ry], .3, 3).slice(1));
        x.fillStyle = "#0A0C1A"; x.beginPath(); trace(x, sil); x.closePath(); x.fill(); x.fillStyle = "#1E2444"; x.beginPath(); trace(x, sil.slice(0, Math.ceil(sil.length / 2))); x.lineTo(rx - rw * .1, ry); x.closePath(); x.fill();
        x.fillStyle = "#DCE4FF"; x.beginPath(); trace(x, sil.slice(2, -2)); for (let j = sil.length - 3; j >= 2; j--) x.lineTo(sil[j][0], sil[j][1] + rh * (.1 + R() * .12)); x.closePath(); x.fill(); });
      x.restore();
      x.strokeStyle = "rgba(230,236,255,.85)"; x.lineWidth = Math.max(1, H * .003); x.lineJoin = "round"; x.beginPath(); trace(x, ar); x.stroke();
      for (let i = 3; i < ar.length * .55; i += 3) { const p = ar[i], s = H * .005; x.fillStyle = "rgba(20,24,56,.55)"; x.beginPath(); x.ellipse(p[0], p[1] + H * .012 + (i % 2 ? s : 0), s * 1.3, s * .5, 0, 0, 7); x.fill(); }
      // piolet
      const pxa = A1[0] + W * (tel ? .14 : .1), pya = crete(pxa) + H * .006, ps = H * .07;
      x.strokeStyle = "#0A0C18"; x.lineWidth = Math.max(1.2, ps * .05); x.lineCap = "round"; x.beginPath(); x.moveTo(pxa, pya); x.lineTo(pxa + ps * .08, pya - ps); x.stroke();
      x.beginPath(); x.moveTo(pxa + ps * .08 - ps * .28, pya - ps + ps * .06); x.quadraticCurveTo(pxa + ps * .08, pya - ps - ps * .05, pxa + ps * .08 + ps * .25, pya - ps + ps * .1); x.stroke();
      x.strokeStyle = "rgba(255,90,110,.65)"; x.lineWidth = Math.max(.8, ps * .025); x.beginPath(); x.moveTo(pxa + ps * .05, pya - ps * .55); x.lineTo(pxa + ps * .07, pya - ps * .78); x.stroke();
      // cristaux de neige qui brillent quand la lampe frontale passe dessus
      for (let i = 0; i < 70; i++) { const X = A0[0] + R() * (A2[0] - A0[0]); reflets.push({ x: X, y: crete(X) + R() * (H - crete(X)) * .7 + 2, p: R() * 9 }); }
      L.fore = c;
      tente = { x: A1[0], sx: A1[0], y: crete(A1[0]) + H * .004, s: H * (tel ? .1 : .115), on: true, lum: 1 };
      const axp = A1[0] - W * (tel ? .15 : .11);
      astro = { x: axp, sx: axp, y: crete(axp) + H * .004, s: H * (tel ? .11 : .13), vise: -Math.PI / 2 };
      sat = null;
    }

    /* ---------- personnages et objets ---------- */
    function dessinerTente(ctx, o, t) {
      const T = tente, X = T.x + o, Y = T.y, s = T.s; T.sx = X; T.lum += ((T.on ? 1 : 0) - T.lum) * .08; const fl = (.85 + .1 * Math.sin(t * 3.1) + .05 * U.nz(t * 7)) * T.lum;
      if (fl > .01) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .55 * fl; U.dessinerHalo(ctx, U.halo("#FF4D5E"), X, Y, s * 2.8, s * .7); ctx.globalAlpha = .35 * fl; U.dessinerHalo(ctx, U.halo("#FF8A70"), X, Y - s * .3, s * 1.6); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
      ctx.strokeStyle = "rgba(20,20,30,.8)"; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(X - s * .55, Y - s * .35); ctx.lineTo(X - s * 1.1, Y + s * .05); ctx.moveTo(X + s * .55, Y - s * .35); ctx.lineTo(X + s * 1.1, Y + s * .05); ctx.stroke();
      const g = ctx.createRadialGradient(X, Y - s * .2, s * .05, X, Y - s * .2, s * .8);
      g.addColorStop(0, U.mix("#5A1A26", "#FFD8B8", fl)); g.addColorStop(.55, U.mix("#3A1220", "#FF5A5A", fl)); g.addColorStop(1, U.mix("#1A0810", "#8A1424", fl));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - s * .75, Y); ctx.quadraticCurveTo(X - s * .7, Y - s * .7, X, Y - s * .72); ctx.quadraticCurveTo(X + s * .7, Y - s * .7, X + s * .75, Y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(60,8,16,.6)"; ctx.lineWidth = Math.max(.7, s * .03); ctx.beginPath(); ctx.moveTo(X - s * .75, Y); ctx.quadraticCurveTo(X - s * .1, Y - s * .9, X + s * .5, Y - s * .3); ctx.moveTo(X + s * .75, Y); ctx.quadraticCurveTo(X + s * .1, Y - s * .9, X - s * .5, Y - s * .3); ctx.stroke();
      if (fl > .2) { const sx = X - s * .15 + Math.sin(t * .4) * s * .08, sy = Y - s * .02; ctx.fillStyle = `rgba(90,14,24,${.55 * fl})`; ctx.beginPath(); ctx.ellipse(sx, sy - s * .32, s * .09, s * .1, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(sx, sy - s * .1, s * .16, s * .16, 0, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = U.mix("#2A1418", "#FFE0B8", fl); ctx.beginPath(); ctx.moveTo(X + s * .2, Y); ctx.quadraticCurveTo(X + s * .32, Y - s * .38, X + s * .45, Y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#E6ECFF"; ctx.beginPath(); ctx.ellipse(X, Y + s * .02, s * .95, s * .08, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(220,230,255,.6)"; ctx.lineWidth = Math.max(.6, s * .02); ctx.beginPath(); ctx.moveTo(X - s * .68, Y - s * .25); ctx.quadraticCurveTo(X - s * .55, Y - s * .62, X - s * .1, Y - s * .7); ctx.stroke();
    }
    function dessinerAstro(ctx, o, t) {
      const A = astro, X = A.x + o, Y = A.y, s = A.s; A.sx = X;
      // vise la souris dans le ciel, sinon balaie lentement le ciel
      const cible = (mon && my < MER) ? Math.atan2(my - (Y - s * .95), mx - (X + s * .55)) : -Math.PI / 2 - .55 + Math.sin(t * .13) * .35;
      A.vise += (U.clamp(cible, -Math.PI + .25, -.2) - A.vise) * .06;
      const hx = X - s * .02, hy = Y - s * .78, va = A.vise;
      // faisceau de la lampe frontale (rouge, eclairage d'astronome)
      ctx.save(); ctx.globalCompositeOperation = "lighter"; const bl = H * .55, bw = .11, g = ctx.createRadialGradient(hx, hy, 0, hx, hy, bl);
      g.addColorStop(0, "rgba(255,80,90,.32)"); g.addColorStop(.3, "rgba(255,70,90,.1)"); g.addColorStop(1, "rgba(255,70,90,0)"); ctx.fillStyle = g;
      const ha = U.clamp(va * .7 - .3, -Math.PI + .2, .2); // la tete suit, un peu plus bas que le telescope
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(ha - bw) * bl, hy + Math.sin(ha - bw) * bl); ctx.lineTo(hx + Math.cos(ha + bw) * bl, hy + Math.sin(ha + bw) * bl); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = .9; U.dessinerHalo(ctx, U.halo("#FF6070", 1), hx + Math.cos(ha) * s * .06, hy + Math.sin(ha) * s * .06, s * .08); ctx.restore();
      A.ha = ha; A.hx = hx; A.hy = hy;
      ctx.fillStyle = "#070912"; ctx.strokeStyle = "#070912"; ctx.lineCap = "round";
      // rocher-siege
      ctx.beginPath(); ctx.ellipse(X - s * .05, Y - s * .08, s * .32, s * .14, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#DCE4FF"; ctx.beginPath(); ctx.ellipse(X - s * .08, Y - s * .2, s * .22, s * .045, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#070912";
      // corps assis, genoux releves
      ctx.beginPath(); ctx.moveTo(X - s * .14, Y - s * .2); ctx.quadraticCurveTo(X - s * .22, Y - s * .55, X - s * .06, Y - s * .68); ctx.lineTo(X + s * .08, Y - s * .64); ctx.quadraticCurveTo(X + s * .1, Y - s * .42, X + s * .06, Y - s * .22); ctx.closePath(); ctx.fill();
      ctx.lineWidth = s * .1; ctx.beginPath(); ctx.moveTo(X + s * .02, Y - s * .24); ctx.lineTo(X + s * .2, Y - s * .38); ctx.lineTo(X + s * .26, Y - s * .06); ctx.stroke();
      ctx.lineWidth = s * .07; ctx.beginPath(); ctx.moveTo(X + s * .02, Y - s * .58); ctx.lineTo(X + s * .25, Y - s * .5); ctx.lineTo(X + s * .4, Y - s * .62); ctx.stroke();
      // tete + bonnet a pompon
      ctx.beginPath(); ctx.arc(hx, hy, s * .1, 0, 7); ctx.fill(); ctx.fillStyle = "#8A1424"; ctx.beginPath(); ctx.arc(hx, hy - s * .02, s * .105, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.fillStyle = "#FF6B79"; ctx.beginPath(); ctx.arc(hx - s * .02, hy - s * .13, s * .035, 0, 7); ctx.fill();
      // liseres (lumiere du ciel + de la tente)
      ctx.strokeStyle = "rgba(170,190,255,.5)"; ctx.lineWidth = Math.max(.6, s * .02); ctx.beginPath(); ctx.moveTo(X - s * .2, Y - s * .5); ctx.quadraticCurveTo(X - s * .18, Y - s * .64, X - s * .06, Y - s * .68); ctx.stroke();
      // telescope sur trepied (suit la meme cible)
      const tx = X + s * .55, ty = Y - s * .02, top = [tx, ty - s * .85];
      ctx.strokeStyle = "#0A0C18"; ctx.lineWidth = Math.max(1, s * .03); [[-.22, 0], [.2, 0], [.02, .05]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(tx + dx * s, ty + dy * s); ctx.stroke(); });
      ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(va); const tl = s * .8, tw = s * .11;
      const tg = ctx.createLinearGradient(0, -tw, 0, tw); tg.addColorStop(0, "#5A6488"); tg.addColorStop(.5, "#1A1E34"); tg.addColorStop(1, "#0A0C18"); ctx.fillStyle = tg;
      ctx.beginPath(); ctx.moveTo(-tl * .35, -tw * .7); ctx.lineTo(tl * .65, -tw); ctx.lineTo(tl * .65, tw); ctx.lineTo(-tl * .35, tw * .7); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(190,205,255,.6)"; ctx.lineWidth = Math.max(.6, tw * .15); ctx.beginPath(); ctx.moveTo(-tl * .35, -tw * .7); ctx.lineTo(tl * .65, -tw); ctx.stroke();
      ctx.fillStyle = "#8A1424"; ctx.fillRect(tl * .1, -tw * 1.02, tl * .06, tw * 2.04);
      ctx.fillStyle = "#0A0C18"; ctx.fillRect(tl * .62, -tw * 1.12, tl * .06, tw * 2.24);
      if (flashLentille > .02) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = flashLentille; U.dessinerHalo(ctx, U.halo("#FFE6EA"), tl * .68, 0, s * .5); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
      ctx.fillStyle = "rgba(170,200,255,.7)"; ctx.beginPath(); ctx.ellipse(tl * .68, 0, tw * .25, tw * .9, 0, 0, 7); ctx.fill();
      ctx.restore();
    }

    function draw(ctx, t, dt, px, py, calme) {
      if (!calme) { rot += dt * .006; flashLentille *= Math.pow(.05, dt); }
      const off = n => px * n + Math.sin(t * .05) * n * .3, OF = W * .05;
      ctx.drawImage(L.sky, 0, 0, W, H);
      ctx.save(); ctx.translate(PX - px, PY - py * .5); ctx.rotate(rot); ctx.drawImage(L.voie, -L.vr / 2, -L.vr / 2, L.vr, L.vr); ctx.restore();
      // etoiles (+ aigrettes pour les brillantes) ; constellations sous la souris
      const proches = []; brillantes.length = 0;
      ctx.globalCompositeOperation = "lighter";
      for (const s of stars) { const [X0, Y0] = etoileXY(s), X = X0 - px * 2, Y = Y0 - py; if (!visible(X, Y)) continue;
        let a = .45 + .55 * (.5 + .5 * Math.sin(t * s.sp + s.p)), r = s.s, k = 0;
        if (mon && my < MER) { const d = Math.hypot(X - mx, Y - my); if (d < H * .3) { k = 1 - d / (H * .3); a = Math.min(1, a + k * .6); r *= 1 + k * .7; if (s.s > 1) proches.push([X, Y, d]); } }
        // scintillement colore pres de l'horizon
        const col = Y > MER - H * .2 && s.s > 1 ? (Math.sin(t * 9 + s.p) > .3 ? "255,190,200" : "190,210,255") : s.col;
        ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.arc(X, Y, Math.max(.55, r * .62), 0, 7); ctx.fill();
        if (s.big) { brillantes.push([X, Y]); ctx.globalAlpha = a * .5; U.dessinerHalo(ctx, U.halo(s.col.startsWith("255,1") ? "#FFB0B0" : "#DDE6FF"), X, Y, r * 4); ctx.globalAlpha = a * .8; const sp = r * (4 + k * 4);
          ctx.fillStyle = `rgba(${s.col},.8)`; ctx.fillRect(X - sp, Y - .35, sp * 2, .7); ctx.fillRect(X - .35, Y - sp, .7, sp * 2); ctx.globalAlpha = 1; } }
      ctx.globalCompositeOperation = "source-over";
      if (mon && proches.length > 1) { proches.sort((a, b) => a[2] - b[2]); const P = proches.slice(0, 10); ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.lineDashOffset = -t * 12;
        for (let i = 0; i < P.length; i++) { const nb = P.map((q, j) => [j, Math.hypot(q[0] - P[i][0], q[1] - P[i][1])]).filter(q => q[0] !== i).sort((a, b) => a[1] - b[1]).slice(0, 2);
          for (const [j] of nb) { if (j < i) continue; const al = .6 * (1 - Math.max(P[i][2], P[j][2]) / (H * .3)); ctx.strokeStyle = `rgba(255,140,160,${al})`; ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke(); } }
        ctx.setLineDash([]);
        ctx.globalCompositeOperation = "lighter"; P.forEach(p => { const k = 1 - p[2] / (H * .3); ctx.globalAlpha = .6 * k; U.dessinerHalo(ctx, U.halo("#FF8A9A"), p[0], p[1], H * .022); ctx.strokeStyle = `rgba(255,170,185,${.5 * k})`; ctx.beginPath(); ctx.arc(p[0], p[1], H * (.012 + .004 * Math.sin(t * 4 + p[0])), 0, 7); ctx.stroke(); }); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
      if (mon && my < MER) { ctx.strokeStyle = "rgba(255,150,170,.22)"; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.arc(mx, my, H * .3, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      // satellite
      if (!calme && !sat && t > nextSat) sat = { t0: t, y0: H * (.05 + Math.random() * .25), dir: Math.random() < .5 ? 1 : -1 };
      if (sat) { const k = (t - sat.t0) / 18, X = sat.dir > 0 ? k * W * 1.1 - W * .05 : W * 1.05 - k * W * 1.1, Y = sat.y0 + k * H * .12; ctx.fillStyle = `rgba(240,240,255,${.6 + .4 * Math.sin(t * 8)})`; ctx.fillRect(X, Y, 1.5, 1.5); if (k > 1) { sat = null; nextSat = t + 15 + Math.random() * 10; } }
      // etoiles filantes, novas
      if (!calme && t > nextMet) { const a = .35 + Math.random() * .5; meteores.push({ x: W * (.05 + Math.random() * .8), y: H * (.02 + Math.random() * .25), vx: Math.cos(a), vy: Math.sin(a), v: H * (1.4 + Math.random()), a: 0, life: .55 + Math.random() * .4, rouge: Math.random() < .25, l: H * (.1 + Math.random() * .12) }); nextMet = t + 1.2 + Math.random() * 3; }
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      for (let i = meteores.length - 1; i >= 0; i--) { const m = meteores[i]; if (!calme) { m.a += dt; m.x += m.vx * m.v * dt; m.y += m.vy * m.v * dt; } if (m.a > m.life) { meteores.splice(i, 1); continue; }
        const k = m.a / m.life, al = Math.sin(k * Math.PI), g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * m.l, m.y - m.vy * m.l); g.addColorStop(0, m.rouge ? `rgba(255,150,160,${al})` : `rgba(255,255,255,${al})`); g.addColorStop(1, "rgba(255,120,140,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * m.l, m.y - m.vy * m.l); ctx.stroke(); ctx.globalAlpha = al; U.dessinerHalo(ctx, U.halo(m.rouge ? "#FF7080" : "#FFFFFF", 1), m.x, m.y, H * .008); ctx.globalAlpha = 1; }
      for (let i = novas.length - 1; i >= 0; i--) { const n = novas[i]; if (!calme) n.a += dt; if (n.a > 2.5) { novas.splice(i, 1); continue; } const k = n.a / 2.5, v = k < .08 ? k / .08 : Math.pow(1 - (k - .08) / .92, 1.5);
        ctx.globalAlpha = v; U.dessinerHalo(ctx, U.halo("#FF4D5E"), n.x, n.y, H * (.1 + k * .12)); U.dessinerHalo(ctx, U.halo("#FFF0F2", 1), n.x, n.y, H * .025);
        ctx.fillStyle = `rgba(255,220,226,${v})`; const fl = H * (.08 + k * .1); ctx.fillRect(n.x - fl, n.y - .6, fl * 2, 1.2); ctx.fillRect(n.x - .6, n.y - fl, 1.2, fl * 2);
        ctx.strokeStyle = `rgba(255,120,140,${(1 - k) * .5})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(n.x, n.y, k * H * .4, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = "source-over";
      // sommets + panaches
      ctx.drawImage(L.far, off(2) - OF, 0, W * 1.1, H);
      const mo = off(4); ctx.drawImage(L.mid, mo - OF, 0, W * 1.1, H);
      ctx.globalCompositeOperation = "lighter";
      for (const pl of plumes) for (const p of pl.parts) { if (!calme) p.a += dt; if (p.a > p.life) { p.a -= p.life; p.dy = Math.random() - .5; } const k = p.a / p.life, X = pl.x + mo - k * H * .3, Y = pl.y + H * .004 - Math.sin(k * 2) * H * .02 + k * k * H * .05 + p.dy * k * H * .03, r = H * (.007 + k * .045) * p.sz;
        ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.3)) * .22; U.dessinerHalo(ctx, U.halo("#C8D2F4"), X, Y, r * 1.6, r); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      // mer de nuages : couche haute, lueurs des vallees et orages, couche basse
      const br = 1 + Math.sin(t * .3) * .02, m1 = -((t * W * .003) % L.merW) + off(5), m2 = -((t * W * .005) % L.merW) + off(7);
      ctx.drawImage(L.mer1, m1, MER - H * .07, L.merW, H * .26 * br); ctx.drawImage(L.mer1, m1 + L.merW, MER - H * .07, L.merW, H * .26 * br);
      ctx.globalCompositeOperation = "lighter";
      for (const v of L.villes) { ctx.globalAlpha = .28 + .06 * Math.sin(t * .5 + v.ph); U.dessinerHalo(ctx, U.halo("#FF9A5A"), v.x + off(6), v.y, v.r, v.r * .35); }
      if (!calme && t > nextOrage) { orages.push({ x: W * (.05 + Math.random() * .9), y: MER + H * (.04 + Math.random() * .14), a: 0, n: 2 + Math.floor(Math.random() * 3) }); nextOrage = t + 1.5 + Math.random() * 3.5; }
      for (let i = orages.length - 1; i >= 0; i--) { const o = orages[i]; if (!calme) o.a += dt; const life = o.fort ? 1.2 : .9; if (o.a > life) { orages.splice(i, 1); continue; } const ph = (o.a * o.n / life) % 1, v = ph < .3 ? 1 - ph / .3 : 0, f = o.fort ? 1.6 : 1;
        ctx.globalAlpha = Math.min(1, v * .55 * f); U.dessinerHalo(ctx, U.halo("#D8D0FF"), o.x, o.y, W * .12 * f, H * .07 * f); ctx.globalAlpha = v * .3; U.dessinerHalo(ctx, U.halo("#FFB0C0"), o.x, o.y, W * .05, H * .03);
        if (o.segs && v > 0) { for (const [m, col] of [[4, `rgba(190,160,255,${.25 * v})`], [1, `rgba(255,250,255,${.9 * v})`]]) { ctx.strokeStyle = col; ctx.beginPath(); for (const s of o.segs) { ctx.lineWidth = Math.max(.5, s[4] * m); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); } ctx.stroke(); } } }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(L.mer2, m2, MER + H * .03, L.merW, H * .3 * br); ctx.drawImage(L.mer2, m2 + L.merW, MER + H * .03, L.merW, H * .3 * br);
      ctx.globalCompositeOperation = "lighter"; for (const v of L.villes) { ctx.globalAlpha = .2 + .05 * Math.sin(t * .5 + v.ph); U.dessinerHalo(ctx, U.halo("#FF8A4A"), v.x + off(7), v.y + H * .02, v.r * 1.2, v.r * .3); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      // premier plan, astronome et bivouac
      const fo = off(16);
      ctx.drawImage(L.fore, fo - W * .08, 0, W * 1.16, H);
      dessinerAstro(ctx, fo, t);
      // cristaux de neige qui brillent dans le faisceau de la lampe
      if (astro.ha != null) { ctx.globalCompositeOperation = "lighter";
        for (const r of reflets) { const X = r.x + fo, dx = X - astro.hx, dy = r.y - astro.hy, a = Math.atan2(dy, dx), dd = Math.hypot(dx, dy); if (dd > H * .55) continue; const da = Math.abs(((a - astro.ha + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (da > .14) continue;
          const v = Math.sin(t * 5 + r.p); if (v > .3) U.scintille(ctx, X, r.y, .8 + v * 2.5, v * .9 * (1 - dd / (H * .55)), "rgba(255,170,180,1)"); }
        ctx.globalCompositeOperation = "source-over"; }
      dessinerTente(ctx, fo, t);
      // pointeur laser vert de l'astronome vers une etoile
      if (laser) { if (!calme) laser.a += dt; if (laser.a > 2.6) laser = null; else { const v = laser.a < .1 ? laser.a / .1 : laser.a > 2.2 ? (2.6 - laser.a) / .4 : 1, c2 = laser.cible;
        ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(110,255,140,${.55 * v * (.85 + .15 * Math.sin(t * 40))})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(astro.hx, astro.hy); ctx.lineTo(c2[0], c2[1]); ctx.stroke();
        ctx.globalAlpha = v; U.dessinerHalo(ctx, U.halo("#9CFFB0"), c2[0], c2[1], H * .03); ctx.strokeStyle = `rgba(160,255,180,${.7 * v})`; ctx.beginPath(); ctx.arc(c2[0], c2[1], H * (.02 + .01 * Math.sin(t * 6)), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; } }
      // traine de poussiere d'etoiles derriere le curseur
      ctx.globalCompositeOperation = "lighter";
      for (let i = poussiere.length - 1; i >= 0; i--) { const p = poussiere[i]; if (!calme) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy *= .96; p.vy += H * .05 * dt; } if (p.a > p.life) { poussiere.splice(i, 1); continue; }
        const k = 1 - p.a / p.life; U.scintille(ctx, p.x, p.y, .8 + k * 2.4, k * .9, p.rouge ? "rgba(255,140,160,1)" : "rgba(240,240,255,1)"); }
      if (mon) { ctx.globalAlpha = .22; U.dessinerHalo(ctx, U.halo("#FF6B79"), mx, my, H * .05); ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,8,.45)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
