/*
 * Banniere de rang ARGENT : lac gele au clair de lune.
 * Pleine lune detaillee avec halo lunaire (anneau irise), voie lactee, etoiles, etoile filante,
 * nuages fins qui passent devant la lune, montagnes eclairees d'argent, lac gele qui reflete le ciel
 * (reflet givre), chemin de lune scintillant, fissures dans la glace (une nouvelle fissure court de temps
 * en temps), neige poussee par le vent sur la glace, bouleaux argentes givres, harfang des neiges qui cligne
 * des yeux et tourne la tete, ponton pris dans la glace, roseaux givres qui ondulent.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes.argent = function (U) {
    let W, H, D, tel, R, HZ, MX, MY, MR;
    let L = {}, stars = [], flakes = [], glints = [], drifts = [], cracks = [], crack = null, roseaux = [], hibou = null, shoot = null, frost = [];
    let nextShoot = 4, nextCrack = 5, vent = 0;

    /* montagne enneigee eclairee par la lune (en haut a droite) */
    function montagne(x, w, base, amp, f, seed, c1, c2, neige, brume, ligne) {
      const P = []; for (let i = 0; i <= w + 2; i++) { const u = i / w, env = .55 + .45 * Math.sin(u * Math.PI * (tel ? 1 : 1.3) + seed);
        P.push([i, base - amp * env * (.55 * U.rid(u * f + seed) + .3 * U.rid(u * f * 2.3 + seed * 3) + .15 * U.fbm(u * f * 6 + seed))]); }
      x.save(); x.beginPath(); x.moveTo(0, base + 2); P.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(w + 2, base + 2); x.closePath();
      const g = x.createLinearGradient(0, base - amp, 0, base); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fill(); x.clip();
      const Sl = P.map((p, i) => { let a = 0, n = 0; for (let k = -4; k <= 4; k++) { const j = i + k; if (j > 0 && j < P.length) { a += P[j][1] - P[j - 1][1]; n++; } } return a / n; });
      const lim = base - amp * ligne;
      x.beginPath(); x.moveTo(P[0][0], P[0][1]); P.forEach(p => x.lineTo(p[0], p[1]));
      for (let i = P.length - 1; i >= 0; i--) { const y = P[i][1], dep = Math.max(0, lim - y) * 1.2 + (U.fbm(i * .05 + seed) - .3) * amp * .25; x.lineTo(P[i][0], y + Math.max(0, dep)); }
      x.closePath(); const sg = x.createLinearGradient(0, base - amp, 0, lim + amp * .2); sg.addColorStop(0, U.rgba("#F4F8FF", neige)); sg.addColorStop(1, U.rgba("#B8C8E4", neige * .5)); x.fillStyle = sg; x.fill();
      for (let i = 0; i < P.length; i++) { const a = U.clamp(Sl[i] * 1.2, -1, 1);
        x.fillStyle = a > 0 ? `rgba(225,235,255,${a * .28})` : `rgba(4,10,30,${-a * .42})`; x.fillRect(P[i][0], P[i][1], 1, base - P[i][1]); }
      // ravines
      x.strokeStyle = "rgba(8,16,40,.25)"; x.lineWidth = 1;
      for (let i = 6; i < P.length - 6; i += 7) { if (Sl[i] > -.15) continue; x.beginPath(); x.moveTo(P[i][0], P[i][1] + 2); x.quadraticCurveTo(P[i][0] - 4, P[i][1] + amp * .2, P[i][0] - 2, P[i][1] + amp * .35 * (.5 + U.h1(i))); x.stroke(); }
      const hg = x.createLinearGradient(0, base - amp * .6, 0, base); hg.addColorStop(0, "rgba(60,80,130,0)"); hg.addColorStop(1, `rgba(80,100,150,${brume})`); x.fillStyle = hg; x.fillRect(0, 0, w + 2, base + 2);
      x.restore();
      x.strokeStyle = "rgba(235,242,255,.55)"; x.lineWidth = .8; x.beginPath(); P.forEach((p, i) => { if (Sl[i] < 0) { x.moveTo(p[0], p[1] + .4); } else x.lineTo(p[0], p[1] + .4); }); x.stroke();
    }
    /* bouleau argente givre */
    function bouleau(x, bx, by, h, side) {
      const tw = h * .035, lean = (R() - .5) * h * .05;
      const tronc = [];
      for (let i = 0; i <= 20; i++) { const k = i / 20; tronc.push([bx + lean * k * k + Math.sin(k * 5 + bx) * h * .006, by - h * k, tw * (1 - k * .75)]); }
      // branches (derriere le tronc pour certaines)
      const branche = (X, Y, a, l, wd, dp) => { if (dp <= 0 || l < h * .015) return;
        const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l, cX = X + Math.cos(a) * l * .5 + Math.cos(a + 1.57) * l * .08, cY = Y + Math.sin(a) * l * .5 + l * .12;
        x.strokeStyle = dp > 2 ? "#D8DEEA" : "#2A2E3E"; x.lineWidth = Math.max(.5, wd); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(cX, cY, X2, Y2); x.stroke();
        if (dp <= 2) for (let j = 0; j < 3; j++) { const k = .4 + R() * .6; frost.push([X + (X2 - X) * k, Y + (Y2 - Y) * k + l * .05, R() * 9, .6 + R() * 1.6]); }
        const n = dp > 2 ? 3 : 2; for (let j = 0; j < n; j++) { const k = .35 + R() * .6, bxx = X + (X2 - X) * k, byy = Y + (Y2 - Y) * k;
          branche(bxx, byy, a + (R() - .5) * 1.2 + (dp < 3 ? .5 : 0) * (Math.cos(a) > 0 ? 1 : -1) * .5, l * (.45 + R() * .3), wd * .6, dp - 1); }
        if (dp <= 2) { for (let j = 0; j < 4; j++) { const k = R(), sx = X + (X2 - X) * k, sy = Y + (Y2 - Y) * k; x.strokeStyle = "rgba(40,44,60,.7)"; x.lineWidth = .5; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (R() - .5) * h * .02, sy + h * (.02 + R() * .05)); x.stroke(); } }
      };
      for (let i = 0; i < 9; i++) { const k = .35 + i / 9 * .6, p = tronc[Math.round(k * 20)], dir = i % 2 ? 1 : -1;
        branche(p[0], p[1], -Math.PI / 2 + dir * (.5 + R() * .6), h * (.25 - k * .12) * (.7 + R() * .5), p[2] * .45, 4); }
      // tronc
      x.beginPath(); tronc.forEach((p, i) => i ? x.lineTo(p[0] - p[2], p[1]) : x.moveTo(p[0] - p[2], p[1])); for (let i = 20; i >= 0; i--) x.lineTo(tronc[i][0] + tronc[i][2], tronc[i][1]); x.closePath();
      const g = x.createLinearGradient(bx - tw, 0, bx + tw, 0); g.addColorStop(0, "#7C88A6"); g.addColorStop(.45, "#E6EBF4"); g.addColorStop(.75, "#FFFFFF"); g.addColorStop(1, "#AEB8CE"); x.fillStyle = g; x.fill();
      // marques noires du bouleau
      x.save(); x.clip();
      for (let i = 0; i < 26; i++) { const k = R() * .95, p = tronc[Math.round(k * 20)], wd = p[2] * (.4 + R() * 1.2), hh = Math.max(1, h * (.004 + R() * .01));
        x.fillStyle = `rgba(20,22,32,${.6 + R() * .35})`; x.beginPath(); x.ellipse(p[0] + (R() - .5) * p[2], p[1], wd, hh, (R() - .5) * .3, 0, 7); x.fill(); }
      x.fillStyle = "rgba(20,22,32,.75)"; x.fillRect(bx - tw * 1.2, by - h * .08, tw * 2.4, h * .08);
      x.restore();
      // neige au pied
      x.fillStyle = "#DCE4F2"; x.beginPath(); x.ellipse(bx, by, tw * 3, tw * .8, 0, Math.PI, 0); x.fill();
      return tronc;
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(7741);
      HZ = H * (tel ? .64 : .6); MX = W * (tel ? .8 : .84); MY = H * (tel ? .15 : .2); MR = H * (tel ? .055 : .065);
      stars = []; flakes = []; glints = []; drifts = []; cracks = []; crack = null; roseaux = []; frost = []; shoot = null;
      /* ciel + voie lactee + etoiles fixes faibles */
      let [c, x] = U.mk(W, HZ + 2, D), g = x.createLinearGradient(0, 0, 0, HZ);
      g.addColorStop(0, "#03060F"); g.addColorStop(.45, "#0A1428"); g.addColorStop(.8, "#16284A"); g.addColorStop(1, "#2A4068"); x.fillStyle = g; x.fillRect(0, 0, W, HZ + 2);
      g = x.createRadialGradient(MX, MY, 0, MX, MY, W * .7); g.addColorStop(0, "rgba(190,210,240,.35)"); g.addColorStop(.25, "rgba(120,150,200,.12)"); g.addColorStop(1, "rgba(120,150,200,0)"); x.fillStyle = g; x.fillRect(0, 0, W, HZ + 2);
      x.save(); x.translate(W * .3, H * .05); x.rotate(.38);
      for (let i = 0; i < 60; i++) { const X = -W * .2 + R() * W * 1.1, Y = (R() - .5) * H * .14 + Math.sin(X / W * 4) * H * .03, rr = H * (.04 + R() * .08);
        const gg = x.createRadialGradient(X, Y, 0, X, Y, rr); gg.addColorStop(0, `rgba(170,190,235,${.05 + R() * .04})`); gg.addColorStop(1, "rgba(170,190,235,0)"); x.fillStyle = gg; x.fillRect(X - rr, Y - rr, rr * 2, rr * 2); }
      for (let i = 0; i < 900; i++) { const X = -W * .2 + R() * W * 1.1, Y = (R() + R() + R() - 1.5) * H * .09 + Math.sin(X / W * 4) * H * .03; x.fillStyle = `rgba(230,236,255,${.15 + R() * .4})`; x.fillRect(X, Y, R() < .1 ? 1.2 : .7, R() < .1 ? 1.2 : .7); }
      /* (bandes sombres retirees : elles dessinaient un trait) */
      x.restore();
      L.sky = c;
      for (let i = 0; i < 260; i++) { const y = Math.pow(R(), 1.3) * HZ * .9; const dm = Math.hypot(R() * W - MX, y - MY); stars.push({ x: R() * W, y, r: R() < .06 ? 1.6 : R() * 1.1 + .2, p: R() * 6, s: .5 + R() * 2.4, a: (1 - y / HZ) * .95, col: R() < .15 ? "200,215,255" : R() < .1 ? "255,236,220" : "240,244,255" }); }
      /* lune : disque detaille + halo lunaire */
      [c, x] = U.mk(MR * 16, MR * 16, D); const m0 = MR * 8;
      U.dessinerHalo(x, U.halo("#DCE6FF"), m0, m0, MR * 7); x.globalAlpha = .7; U.dessinerHalo(x, U.halo("#EEF3FF"), m0, m0, MR * 2.6); x.globalAlpha = 1;
      g = x.createRadialGradient(m0 - MR * .35, m0 - MR * .3, MR * .1, m0, m0, MR); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.75, "#EEF1F8"); g.addColorStop(1, "#C9D0DE"); x.fillStyle = g; x.beginPath(); x.arc(m0, m0, MR, 0, 7); x.fill();
      x.save(); x.beginPath(); x.arc(m0, m0, MR, 0, 7); x.clip();
      [[-.3, -.25, .32], [.2, -.35, .2], [.28, .05, .26], [-.1, .3, .22], [-.42, .12, .14], [.05, -.05, .12]].forEach(([a, b, s]) => { const gg = x.createRadialGradient(m0 + a * MR, m0 + b * MR, 0, m0 + a * MR, m0 + b * MR, s * MR); gg.addColorStop(0, "rgba(150,160,185,.24)"); gg.addColorStop(1, "rgba(140,150,175,0)"); x.fillStyle = gg; x.fillRect(0, 0, MR * 16, MR * 16); });
      for (let i = 0; i < 18; i++) { const a = R() * 6.28, rr = Math.sqrt(R()) * MR * .85, cx = m0 + Math.cos(a) * rr, cy = m0 + Math.sin(a) * rr, s = MR * (.02 + R() * .05);
        x.strokeStyle = "rgba(120,128,150,.18)"; x.lineWidth = .5; x.beginPath(); x.arc(cx, cy, s, 0, 7); x.stroke(); x.strokeStyle = "rgba(255,255,255,.4)"; x.beginPath(); x.arc(cx - .4, cy - .4, s, 2.5, 5.5); x.stroke(); }
      g = x.createRadialGradient(m0 - MR * .5, m0 - MR * .4, MR * .6, m0, m0, MR * 1.05); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(80,90,120,.35)"); x.fillStyle = g; x.fillRect(0, 0, MR * 16, MR * 16);
      x.restore();
      L.moon = c;
      // anneau de 22 degres (irise)
      [c, x] = U.mk(MR * 16, MR * 16, D); const hr = MR * 5.5;
      g = x.createRadialGradient(m0, m0, hr * .86, m0, m0, hr * 1.12); g.addColorStop(0, "rgba(200,215,255,0)"); g.addColorStop(.42, "rgba(255,200,180,.10)"); g.addColorStop(.55, "rgba(235,240,255,.16)"); g.addColorStop(.7, "rgba(160,190,255,.10)"); g.addColorStop(1, "rgba(160,190,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, MR * 16, MR * 16); L.halo = c;
      /* nuages fins devant la lune */
      const CW = W * 1.8;[c, x] = U.mk(CW, H * .5, D);
      for (let k = 0; k < 7; k++) { const cy = H * (.06 + R() * .3), cx0 = R() * CW, len = W * (.2 + R() * .3), th = H * (.012 + R() * .018);
        for (let i = 0; i < 24; i++) { const tt = i / 23, X = cx0 + len * tt, Y = cy + Math.sin(tt * 4 + k) * th, rx = th * (2 + R() * 3) * (1 - Math.abs(tt - .5)), ry = th * (.5 + R() * .4);
          for (const dc of [0, -CW]) { x.save(); x.translate(X + dc, Y); x.scale(1, ry / rx); const gg = x.createRadialGradient(0, 0, 0, 0, 0, rx); gg.addColorStop(0, "rgba(170,185,215,.22)"); gg.addColorStop(1, "rgba(170,185,215,0)"); x.fillStyle = gg; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore(); } } }
      L.clouds = c; L.cw = CW;
      /* montagnes (2 plans) */
      const PW = W * 1.1;
      [c, x] = U.mk(PW, HZ + 2, D); montagne(x, PW, HZ, H * (tel ? .3 : .4), 2.4, 5.3, "#4A5E8A", "#22304E", .9, .4, .62); L.far = c;
      [c, x] = U.mk(PW, HZ + 2, D); montagne(x, PW, HZ, H * (tel ? .17 : .2), 4.1, 1.7, "#2A3A5C", "#131D33", .9, .3, .5);
      // foret sombre au bord du lac
      for (let X = 0; X < PW; X += 2 + R() * 4) { if (U.nz(X / PW * 7 + 2) < .4) continue; const hh = H * (.018 + R() * .03); U.sapin(x, X, HZ + 1, hh, R, { bois: "#0D1526", neige: "rgba(190,205,235,.55)", ombre: "rgba(60,80,120,.4)", etages: 4 }); }
      L.mid = c;
      /* lac gele : reflet givre du ciel + montagnes (image renversee, floue) */
      const LH = H - HZ;
      const [ref, rx] = U.mk(W, HZ, D); rx.drawImage(L.sky, 0, 0, W, HZ + 2);
      for (const s of stars) { if (s.r < .9) continue; rx.fillStyle = `rgba(240,244,255,${s.a * .7})`; rx.fillRect(s.x, s.y, 1.2, 1.2); }
      rx.drawImage(L.halo, MX - MR * 8, MY - MR * 8, MR * 16, MR * 16); rx.drawImage(L.moon, MX - MR * 8, MY - MR * 8, MR * 16, MR * 16);
      rx.drawImage(L.far, -W * .05, 0, PW, HZ + 2); rx.drawImage(L.mid, -W * .05, 0, PW, HZ + 2);
      const sm = document.createElement("canvas"); sm.width = Math.max(1, Math.round(W / 2)); sm.height = Math.max(1, Math.round(HZ / 2.5)); sm.getContext("2d").drawImage(ref, 0, 0, sm.width, sm.height);
      [c, x] = U.mk(W, LH, D);
      x.fillStyle = "#0C1528"; x.fillRect(0, 0, W, LH);
      // reflet net en haut (glace lisse) qui se brouille en descendant
      for (let k = 0; k < 5; k++) { x.save(); x.globalAlpha = k ? .16 : .85; x.scale(1, -LH / HZ * 1.5); x.drawImage(sm, (k % 2 ? 1 : -1) * k * 2, -HZ - k * HZ * .015, W, HZ); x.restore(); }
      g = x.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, "rgba(14,24,48,.1)"); g.addColorStop(.35, "rgba(14,24,48,.35)"); g.addColorStop(1, "rgba(10,16,36,.65)"); x.fillStyle = g; x.fillRect(0, 0, W, LH);
      // eclat glace sous la lune
      g = x.createRadialGradient(MX, 0, 0, MX, 0, W * .45); g.addColorStop(0, "rgba(190,210,245,.22)"); g.addColorStop(1, "rgba(190,210,245,0)"); x.save(); x.scale(1, .35); x.fillStyle = g; x.fillRect(0, 0, W, LH / .35); x.restore();
      // fines stries horizontales de la glace
      for (let i = 0; i < 16; i++) { const y = Math.pow(R(), 1.5) * LH; x.fillStyle = R() < .5 ? `rgba(200,220,255,${.025 + R() * .03})` : `rgba(0,8,24,${.06 + R() * .06})`; x.fillRect(0, y, W, 1 + (y / LH) * 2); }
      // plaques de neige soufflee : formes aplaties aux bords nets, ombre fine dessous
      for (let i = 0; i < 18; i++) { const y = LH * (.06 + Math.pow(R(), 1.2) * .9), k = .25 + y / LH, cx = R() * W, rw = W * (.03 + R() * .09) * k, rh = rw * (.06 + R() * .05), sd = R() * 9;
        const pts = []; for (let j = 0; j < 28; j++) { const a = j / 28 * 6.283, rr = .7 + .3 * U.fbm(j * .4 + sd) + .15 * Math.sin(a * 3 + sd); pts.push([cx + Math.cos(a) * rw * rr, y + Math.sin(a) * rh * rr]); }
        x.fillStyle = "rgba(4,10,26,.35)"; x.beginPath(); pts.forEach((p, j) => j ? x.lineTo(p[0], p[1] + 1.2) : x.moveTo(p[0], p[1] + 1.2)); x.closePath(); x.fill();
        const gg = x.createLinearGradient(0, y - rh, 0, y + rh); gg.addColorStop(0, "rgba(232,240,255,.55)"); gg.addColorStop(1, "rgba(170,188,224,.32)"); x.fillStyle = gg;
        x.beginPath(); pts.forEach((p, j) => j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill();
        // trainee de poudre qui s'etire dans le sens du vent
        const tg = x.createLinearGradient(cx + rw * .6, 0, cx + rw * 2.6, 0); tg.addColorStop(0, "rgba(220,232,252,.3)"); tg.addColorStop(1, "rgba(220,232,252,0)"); x.fillStyle = tg; x.beginPath(); x.ellipse(cx + rw * 1.5, y + rh * .1, rw * 1.1, rh * .45, 0, 0, 7); x.fill(); }
      // fissures fixes (en perspective)
      const fissure = (X, Y, a, l, dp, al, xx) => { if (dp <= 0 || l < 2) return []; const pts = [[X, Y]]; let cx = X, cy = Y, aa = a; const n = 6;
        for (let i = 0; i < n; i++) { aa += (R() - .5) * .9; const k = .25 + (cy / LH) * .9; cx += Math.cos(aa) * l / n; cy += Math.sin(aa) * l / n * k * .35; pts.push([cx, cy]); }
        if (xx) { xx.strokeStyle = `rgba(0,10,26,${al * .7})`; xx.lineWidth = 1; xx.beginPath(); pts.forEach((p, i) => i ? xx.lineTo(p[0], p[1] + .8) : xx.moveTo(p[0], p[1] + .8)); xx.stroke();
          xx.strokeStyle = `rgba(230,240,255,${al})`; xx.lineWidth = .7; xx.beginPath(); pts.forEach((p, i) => i ? xx.lineTo(p[0], p[1]) : xx.moveTo(p[0], p[1])); xx.stroke(); }
        let all = [pts]; if (R() < .7) { const p = pts[2 + Math.floor(R() * 3)]; all = all.concat(fissure(p[0], p[1], a + (R() - .5) * 2, l * .5, dp - 1, al * .8, xx)); } return all; };
      for (let i = 0; i < 9; i++) { const y = LH * (.15 + R() * .8); fissure(R() * W, y, R() * 6.28, W * (.08 + R() * .15) * (.3 + y / LH), 3, .25 + (y / LH) * .3, x); }
      L.lake = c; L.lh = LH; L.fiss = fissure;
      // reflet de la lune sur la glace (chemin) : positions des scintillements
      L.path = []; for (let i = 0; i < 90; i++) { const k = Math.pow(R(), .8), y = HZ + LH * k * .95, sp = MR * (.6 + k * 3); L.path.push({ x: MX + (R() - .5) * sp * 2 * (R() * .6 + .4), y, p: R() * 9, s: 1 + R() * 3, k }); }
      // derives de neige soufflee sur la glace
      for (let i = 0; i < (tel ? 5 : 8); i++) { const k = R(); drifts.push({ y: HZ + LH * (.08 + k * .8), x: R() * W, len: W * (.1 + R() * .25) * (.4 + k), th: H * (.004 + .012 * k), v: W * (.012 + R() * .02) * (.4 + k), a: .1 + R() * .12, ph: R() * 9 }); }
      L.wisp = (() => { const [wc, wx] = U.mk(256, 32, 1); for (let i = 0; i < 40; i++) { const X = 20 + R() * 216, rr = 4 + R() * 10; const gg = wx.createRadialGradient(X, 16, 0, X, 16, rr); gg.addColorStop(0, "rgba(235,242,255,.5)"); gg.addColorStop(1, "rgba(235,242,255,0)"); wx.fillStyle = gg; wx.fillRect(X - rr, 16 - rr, rr * 2, rr * 2); }
        const fade = wx.createLinearGradient(0, 0, 256, 0); fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(.25, "rgba(0,0,0,0)"); fade.addColorStop(.75, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,1)"); wx.globalCompositeOperation = "destination-out"; wx.fillStyle = fade; wx.fillRect(0, 0, 256, 32); return wc; })();
      /* rives enneigees + ponton + bouleaux */
      [c, x] = U.mk(W * 1.14, H, D); x.translate(W * .07, 0);
      const rive = (pts, seed) => { x.beginPath(); x.moveTo(pts[0][0], H + 2); pts.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(pts[pts.length - 1][0], H + 2); x.closePath();
        const gg = x.createLinearGradient(0, HZ - H * .02, 0, H); gg.addColorStop(0, "#C8D4EA"); gg.addColorStop(.5, "#8E9EC4"); gg.addColorStop(1, "#56668E"); x.fillStyle = gg; x.fill();
        x.save(); x.clip(); for (let i = 0; i < 200; i++) { x.fillStyle = R() < .5 ? "rgba(255,255,255,.16)" : "rgba(20,30,70,.1)"; x.fillRect(pts[0][0] + R() * (pts[pts.length - 1][0] - pts[0][0]), HZ + R() * (H - HZ), 1, 1); } x.restore();
        x.strokeStyle = "rgba(240,246,255,.8)"; x.lineWidth = 1.1; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1] + .6) : x.moveTo(p[0], p[1] + .6)); x.stroke();
        // ombre portee sur la glace au pied de la rive
        x.strokeStyle = "rgba(10,20,50,.35)"; x.lineWidth = 3; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0] + 2, p[1] + 3) : x.moveTo(p[0] + 2, p[1] + 3)); x.stroke(); };
      const courbe = (x0, x1, y0, y1, bow) => { const p = []; for (let i = 0; i <= 40; i++) { const k = i / 40; p.push([U.lerp(x0, x1, k), U.lerp(y0, y1, k) - Math.sin(k * Math.PI) * bow + (U.fbm(k * 6 + x0) - .5) * H * .015]); } return p; };
      if (tel) { rive(courbe(-W * .1, W * .38, HZ + H * .02, H * 1.0, -H * .12), 1); rive(courbe(W * .7, W * 1.12, H * 1.0, HZ + H * .03, -H * .1), 2); }
      else { rive(courbe(-W * .1, W * .34, HZ + H * .02, H * 1.0, -H * .14), 1); rive(courbe(W * .82, W * 1.12, H * 1.0, HZ + H * .025, -H * .1), 2); }
      // ponton pris dans la glace (a droite)
      const px0 = W * 1.04, py0 = HZ + H * .075, px1 = tel ? W * .62 : W * .76, py1 = HZ + H * .19;
      const pts = k => [U.lerp(px0, px1, k), U.lerp(py0, py1, k)];
      for (let i = 0; i <= 4; i++) { const p = pts(i / 4), ph = H * (.012 + i * .006); x.fillStyle = "#1C202C"; x.fillRect(p[0] - H * .006, p[1], H * .012, ph); x.fillStyle = "rgba(10,20,50,.4)"; x.fillRect(p[0] - H * .008, p[1] + ph - 1, H * .02, 2);
        x.fillStyle = "rgba(200,215,240,.25)"; x.fillRect(p[0] - H * .006, p[1] + ph + 1, H * .012, ph * .5); }
      const pw = k => H * (.03 + k * .03);
      x.beginPath(); { const a = pts(0), b = pts(1); x.moveTo(a[0], a[1] - pw(0) * .3); x.lineTo(b[0], b[1] - pw(1) * .3); x.lineTo(b[0], b[1] + pw(1) * .25); x.lineTo(a[0], a[1] + pw(0) * .25); x.closePath(); }
      g = x.createLinearGradient(0, py0, 0, py1); g.addColorStop(0, "#3A3A4A"); g.addColorStop(1, "#4A4858"); x.fillStyle = g; x.fill();
      for (let i = 0; i < 14; i++) { const k = i / 14, a = pts(k), ww = pw(k); x.strokeStyle = "rgba(10,12,20,.6)"; x.lineWidth = .8; x.beginPath(); x.moveTo(a[0], a[1] - ww * .3); x.lineTo(a[0], a[1] + ww * .25); x.stroke(); }
      x.fillStyle = "rgba(230,238,252,.92)"; x.beginPath(); { const a = pts(0), b = pts(1); x.moveTo(a[0], a[1] - pw(0) * .32); x.lineTo(b[0], b[1] - pw(1) * .32); x.lineTo(b[0], b[1] - pw(1) * .05); for (let i = 10; i >= 0; i--) { const p = pts(i / 10); x.lineTo(p[0], p[1] - pw(i / 10) * (.05 + .1 * Math.sin(i * 1.9) ** 2)); } x.closePath(); x.fill(); }
      x.fillStyle = "#1A1E2A"; x.fillRect(pts(1)[0] - pw(1) * .02, pts(1)[1] - pw(1) * .3, pw(1) * .05, pw(1) * .55);
      // trou de peche dans la glace avec une canne
      const tx = tel ? W * .45 : W * .58, ty = HZ + H * .25;
      x.fillStyle = "#0A1222"; x.beginPath(); x.ellipse(tx, ty, H * .025, H * .007, 0, 0, 7); x.fill(); x.strokeStyle = "rgba(220,232,250,.8)"; x.lineWidth = 1.2; x.beginPath(); x.ellipse(tx, ty - .5, H * .028, H * .009, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
      x.fillStyle = "#DCE4F4"; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(tx + (i - 2) * H * .012, ty + H * .004 + (i % 2) * H * .002, H * .008, H * .003, 0, 0, 7); x.fill(); }
      x.strokeStyle = "#3A3428"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(tx + H * .05, ty + H * .01); x.lineTo(tx + H * .01, ty - H * .06); x.stroke();
      x.strokeStyle = "rgba(220,230,250,.5)"; x.lineWidth = .5; x.beginPath(); x.moveTo(tx + H * .01, ty - H * .06); x.lineTo(tx, ty); x.stroke();
      L.trou = [tx, ty];
      // bouleaux (gauche derriere l'avatar, droite pres du ponton)
      const bl = tel ? [[.03, .99, .55], [.12, .93, .38], [.95, .94, .42]] : [[.02, 1.0, .82], [.075, .92, .56], [.14, .86, .36], [.93, .9, .5], [.985, .97, .72]];
      bl.forEach(([k, b, hh], i) => { const tr = bouleau(x, W * k, H * b, H * hh); if (i === bl.length - 2) { const p = tr[13]; hibou = { x: p[0] + H * .01, y: p[1] - H * .002, s: H * (tel ? .06 : .07), ph: R() * 10 }; x.strokeStyle = "#2A2E3E"; x.lineWidth = Math.max(1, H * .006); x.beginPath(); x.moveTo(p[0], p[1] + H * .01); x.lineTo(p[0] + H * .08, p[1] + H * .004); x.stroke(); x.fillStyle = "#E4EAF6"; x.fillRect(p[0], p[1] + H * .006, H * .08, H * .003); } });
      L.rives = c;
      /* premier plan : congeres + scintillements */
      [c, x] = U.mk(W * 1.16, H, D); x.translate(W * .08, 0);
      const bank = (x0, x1, yb, amp, seed) => { x.beginPath(); x.moveTo(x0, H + 2); for (let X = x0; X <= x1; X += 2) { const k = (X - x0) / (x1 - x0); x.lineTo(X, yb - amp * Math.sin(k * Math.PI) * (.7 + .3 * U.fbm(k * 4 + seed))); } x.lineTo(x1, H + 2); x.closePath();
        const gg = x.createLinearGradient(0, yb - amp, 0, H); gg.addColorStop(0, "#E4ECF8"); gg.addColorStop(.45, "#A8B6D6"); gg.addColorStop(1, "#5C6C94"); x.fillStyle = gg; x.fill();
        x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 1.2; x.beginPath(); for (let X = x0; X <= x1; X += 2) { const k = (X - x0) / (x1 - x0), y = yb - amp * Math.sin(k * Math.PI) * (.7 + .3 * U.fbm(k * 4 + seed)) + .7; X === x0 ? x.moveTo(X, y) : x.lineTo(X, y); } x.stroke();
        for (let i = 0; i < 26; i++) { const k = .05 + R() * .9; glints.push({ x: x0 + (x1 - x0) * k, y: yb - amp * Math.sin(k * Math.PI) * .7 + R() * (H - yb + amp * .3), p: R() * 9, s: .8 + R() * 2.4, z: 2 }); }
        for (let i = 0; i < 18; i++) { const k = .08 + R() * .84; roseaux.push({ x: x0 + (x1 - x0) * k, y: yb - amp * Math.sin(k * Math.PI) * (.6 + .3 * U.fbm(k * 4 + seed)) + H * .01, h: H * (.05 + R() * .08), a: (R() - .5) * .3, ph: R() * 9, epi: R() < .4 }); } };
      bank(-W * .1, W * .26, H * 1.01, H * .07, 3); bank(W * .76, W * 1.1, H * 1.01, H * .08, 6);
      L.fore = c;
      for (let i = 0; i < 24; i++) glints.push({ x: R() * W, y: HZ + R() * (H - HZ), p: R() * 9, s: .8 + R() * 2.4, z: 1 });
      flakes = U.neige(R, W, H, tel ? [60, 22, 4] : [110, 40, 7]);
    }

    function dessinerHibou(ctx, ox, t) {
      const h = hibou, X = h.x + ox, Y = h.y, s = h.s;
      const cyc = (t + h.ph) % 9, cl = (cyc > 3 && cyc < 3.15) || (cyc > 3.3 && cyc < 3.42) ? 1 : 0;
      const tourne = cyc > 5 && cyc < 7.5 ? Math.sin((cyc - 5) / 2.5 * Math.PI) : 0;
      ctx.save(); ctx.translate(X, Y);
      // corps
      let g = ctx.createRadialGradient(-s * .1, -s * .55, s * .05, 0, -s * .45, s * .55); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.7, "#E4E9F2"); g.addColorStop(1, "#9AA4BC");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -s * .9); ctx.bezierCurveTo(s * .38, -s * .9, s * .4, -s * .2, s * .2, 0); ctx.lineTo(-s * .2, 0); ctx.bezierCurveTo(-s * .4, -s * .2, -s * .38, -s * .9, 0, -s * .9); ctx.fill();
      ctx.fillStyle = "rgba(40,46,64,.55)"; for (let i = 0; i < 14; i++) { const a = (i * 2.4) % 1, b = (i * .37) % 1; ctx.beginPath(); ctx.ellipse((a - .5) * s * .4, -s * (.15 + b * .4), s * .03, s * .012, 0, 0, 7); ctx.fill(); }
      // pattes
      ctx.fillStyle = "#C9B89A"; ctx.fillRect(-s * .1, -s * .02, s * .06, s * .04); ctx.fillRect(s * .04, -s * .02, s * .06, s * .04);
      // tete (tourne)
      ctx.save(); ctx.translate(0, -s * .78); ctx.scale(1 - Math.abs(tourne) * .15, 1);
      g = ctx.createRadialGradient(-s * .05, -s * .08, s * .02, 0, 0, s * .3); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#C6CEDE"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, s * .28, s * .24, 0, 0, 7); ctx.fill();
      const ex = tourne * s * .1;
      [-1, 1].forEach(q => { const cx = q * s * .1 + ex; ctx.fillStyle = "#1A1C24"; ctx.beginPath(); ctx.ellipse(cx, -s * .02, s * .065, cl ? s * .008 : s * .06, 0, 0, 7); ctx.fill();
        if (!cl) { ctx.fillStyle = "#F2C83A"; ctx.beginPath(); ctx.arc(cx, -s * .02, s * .045, 0, 7); ctx.fill(); ctx.fillStyle = "#0A0A0E"; ctx.beginPath(); ctx.arc(cx, -s * .02, s * .022, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx - s * .012, -s * .035, s * .009, 0, 7); ctx.fill(); } });
      ctx.fillStyle = "#3A3A40"; ctx.beginPath(); ctx.moveTo(ex - s * .025, s * .04); ctx.lineTo(ex + s * .025, s * .04); ctx.lineTo(ex, s * .1); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    function draw(ctx, t, dt, px, py, calme) {
      vent = Math.sin(t * .25) * .6 + U.nz(t * .4) * .6;
      const off = n => px * n + Math.sin(t * .05) * n * .3, LH = L.lh;
      ctx.drawImage(L.sky, -px * 1, -py * .5, W, HZ + 2);
      for (const s of stars) { const a = s.a * (.25 + .7 * (.5 + .5 * Math.sin(t * s.s + s.p))); const X = s.x - px * 2, Y = s.y - py; ctx.fillStyle = `rgba(${s.col},${a})`;
        if (s.r > 1.4) { ctx.fillRect(X - 2.2, Y - .3, 4.4, .6); ctx.fillRect(X - .3, Y - 2.2, .6, 4.4); } ctx.beginPath(); ctx.arc(X, Y, s.r * .55, 0, 7); ctx.fill(); }
      // etoile filante
      if (!calme) { if (!shoot && t > nextShoot) { shoot = { x: W * (.1 + Math.random() * .5), y: H * (.04 + Math.random() * .15), l: 0, a: .35 + Math.random() * .25 }; nextShoot = t + 6 + Math.random() * 8; }
        if (shoot) { shoot.l += dt * 1.1; const k = shoot.l, X = shoot.x + k * W * .3, Y = shoot.y + k * W * .3 * shoot.a; const sg = ctx.createLinearGradient(X, Y, X - W * .09, Y - W * .09 * shoot.a); sg.addColorStop(0, `rgba(255,255,255,${.95 * (1 - k)})`); sg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = sg; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - W * .09, Y - W * .09 * shoot.a); ctx.stroke(); if (k >= 1) shoot = null; } }
      // halo lunaire qui respire + lune
      const mx = MX - px * 3, my = MY - py * 2;
      ctx.globalAlpha = .75 + .25 * Math.sin(t * .4); ctx.drawImage(L.halo, mx - MR * 8, my - MR * 8, MR * 16, MR * 16); ctx.globalAlpha = 1;
      ctx.drawImage(L.moon, mx - MR * 8, my - MR * 8, MR * 16, MR * 16);
      const cx = -((t * W * .008) % L.cw) + px * 2; ctx.drawImage(L.clouds, cx, 0, L.cw, H * .5); ctx.drawImage(L.clouds, cx + L.cw, 0, L.cw, H * .5);
      ctx.drawImage(L.far, off(3) - W * .05, 0, W * 1.1, HZ + 2);
      ctx.drawImage(L.mid, off(5) - W * .05, 0, W * 1.1, HZ + 2);
      // lac
      const lo = off(6);
      ctx.drawImage(L.lake, lo - W * .03, HZ, W * 1.06, LH);
      // chemin de lune scintillant
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = .32 + .06 * Math.sin(t * .7); U.dessinerHalo(ctx, U.halo("#DCE8FF"), MX + lo, HZ + LH * .45, MR * 3.2, LH * .75); ctx.globalAlpha = .25; U.dessinerHalo(ctx, U.halo("#EEF4FF", 1), MX + lo, HZ + LH * .1, MR * 1.2, LH * .35); ctx.globalAlpha = 1;
      for (const s of L.path) { const v = Math.sin(t * s.s + s.p); if (v < .5) continue; const r = (v - .5) * (2 + s.k * 6); ctx.fillStyle = `rgba(240,246,255,${(v - .5) * 1.4})`; ctx.fillRect(s.x + lo - r, s.y - .35, r * 2, .7 + s.k * .6); }
      ctx.globalCompositeOperation = "source-over";
      // nouvelle fissure qui court dans la glace
      if (!calme && !crack && t > nextCrack) { const y = LH * (.25 + Math.random() * .6), pts = L.fiss(W * (.3 + Math.random() * .4), y, Math.random() * 6.28, W * (.08 + Math.random() * .1) * (.4 + y / LH), 2, 1, null); crack = { pts, t0: t }; nextCrack = t + 7 + Math.random() * 7; }
      if (crack) { const k = (t - crack.t0) / .7, fade = U.clamp(1 - (t - crack.t0 - .7) / 3, 0, 1);
        crack.pts.forEach(seg => { const n = Math.max(1, Math.floor(seg.length * Math.min(1, k)));
          ctx.strokeStyle = `rgba(240,248,255,${.85 * fade})`; ctx.lineWidth = .9; ctx.beginPath(); for (let i = 0; i <= n && i < seg.length; i++) { const p = seg[i]; i ? ctx.lineTo(p[0] + lo, p[1] + HZ) : ctx.moveTo(p[0] + lo, p[1] + HZ); } ctx.stroke();
          if (k < 1) { const p = seg[Math.min(seg.length - 1, n)]; ctx.globalCompositeOperation = "lighter"; U.dessinerHalo(ctx, U.halo("#DDEBFF"), p[0] + lo, p[1] + HZ, H * .03); ctx.globalCompositeOperation = "source-over"; } });
        if (fade <= 0) crack = null; }
      // neige soufflee sur la glace
      for (const d of drifts) { if (!calme) d.x += (d.v * (.6 + vent * .6)) * dt; if (d.x > W + d.len) d.x = -d.len; if (d.x < -d.len * 1.2) d.x = W + d.len;
        ctx.globalAlpha = d.a * (.7 + .3 * Math.sin(t * .8 + d.ph)); ctx.drawImage(L.wisp, d.x + lo - d.len / 2, d.y - d.th * 1.5 + Math.sin(t + d.ph) * d.th * .4, d.len, d.th * 3); }
      ctx.globalAlpha = 1;
      // rives, ponton, bouleaux, hibou
      const ro = off(11);
      ctx.drawImage(L.rives, ro - W * .07, 0, W * 1.14, H);
      if (hibou) dessinerHibou(ctx, ro, t);
      ctx.globalCompositeOperation = "lighter";
      for (const f of frost) { const v = Math.sin(t * f[3] + f[2]); if (v < .75) continue; U.scintille(ctx, f[0] + ro, f[1], .6 + (v - .75) * 8, (v - .75) * 3.5); }
      ctx.globalCompositeOperation = "source-over";
      // premier plan
      const fo = off(18);
      ctx.drawImage(L.fore, fo - W * .08, 0, W * 1.16, H);
      ctx.lineCap = "round";
      for (const r of roseaux) { const sw = Math.sin(t * 1.3 + r.ph) * .06 + vent * .08, X = r.x + fo, top = [X + Math.sin(r.a + sw) * r.h, r.y - Math.cos(r.a + sw) * r.h];
        ctx.strokeStyle = "#5A6070"; ctx.lineWidth = Math.max(.8, H * .0025); ctx.beginPath(); ctx.moveTo(X, r.y); ctx.quadraticCurveTo(X + Math.sin(r.a) * r.h * .3, r.y - r.h * .5, top[0], top[1]); ctx.stroke();
        ctx.strokeStyle = "rgba(240,246,255,.75)"; ctx.lineWidth = Math.max(.5, H * .0012); ctx.beginPath(); ctx.moveTo(X + .6, r.y - r.h * .15); ctx.quadraticCurveTo(X + Math.sin(r.a) * r.h * .3 + .6, r.y - r.h * .5, top[0] + .4, top[1]); ctx.stroke();
        if (r.epi) { ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(r.a + sw); ctx.fillStyle = "#6A5A48"; ctx.beginPath(); ctx.ellipse(0, r.h * .08, r.h * .035, r.h * .1, 0, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(240,246,255,.8)"; ctx.beginPath(); ctx.ellipse(-r.h * .01, r.h * .05, r.h * .02, r.h * .07, 0, 0, 7); ctx.fill(); ctx.restore(); } }
      for (const s of glints) { const v = Math.sin(t * s.s + s.p); if (v < .82) continue; U.scintille(ctx, s.x + (s.z === 2 ? fo : lo), s.y, (s.z === 2 ? 1 : .6) + (v - .82) * (s.z === 2 ? 14 : 8), (v - .82) * 5); }
      U.dessinerNeige(ctx, flakes, t, W, H, vent, px, calme);
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,6,16,.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw };
  };
})();
