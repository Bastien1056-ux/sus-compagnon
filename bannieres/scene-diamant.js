/*
 * Banniere de rang DIAMANT : grotte de cristaux qui scintillent (niveau de realisation superieur).
 * Grotte de glace (parois en alveoles), ouverture au plafond : faisceau de lumiere ou tombent neige et poussiere,
 * grappes de cristaux hexagonaux translucides (faces, pointes, coeur lumineux), reflets qui balaient les cristaux,
 * impulsions de lumiere qui montent dans les grands cristaux, eclats prismatiques (arc-en-ciel),
 * stalactites de glace qui gouttent dans un bassin (ondes), reflet ondule des cristaux dans l'eau,
 * particules de givre qui flottent. INTERACTIF : les cristaux s'allument quand la souris (ou le doigt) passe pres,
 * un clic / une touche fait jaillir une gerbe d'eclats prismatiques.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes.diamant = function (U) {
    let W, H, D, tel, R, PL, OUV;
    let L = {}, crist = [], motes = [], flakes = [], gouttes = [], ondes = [], gerbes = [], prismes = [], stal = [];
    let mx = -1e4, my = -1e4, mon = 0, nextDrip = 2;

    const trace = (x, pts, deja) => pts.forEach((p, i) => (i || deja) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
    /* cristal hexagonal vu de cote : 3 faces + pointe a facettes */
    function cristal(x, bx, by, ang, len, wd, teinte, pal, liste, ox) {
      const d = [Math.sin(ang), -Math.cos(ang)], n = [Math.cos(ang), Math.sin(ang)], be = .76;
      const P = (a, b) => [bx + d[0] * a + n[0] * b, by + d[1] * a + n[1] * b];
      const b0 = P(0, -wd * .92), b1 = P(0, -wd * .32), b2 = P(0, wd * .32), b3 = P(0, wd * .92);
      const t0 = P(len * be, -wd), t1 = P(len * be, -wd * .35), t2 = P(len * be, wd * .35), t3 = P(len * be, wd), tip = P(len, wd * .05);
      const face = (pts, c0, c1) => { const g = x.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.beginPath(); trace(x, pts); x.closePath(); x.fill(); };
      const c = pal[teinte];
      face([b0, b1, t1, t0], c[0], c[1]); face([b1, b2, t2, t1], c[2], c[3]); face([b2, b3, t3, t2], c[4], c[5]);
      face([t0, t1, tip], c[1], c[2]); face([t1, t2, tip], c[3], c[5]); face([t2, t3, tip], c[5], "rgba(255,255,255,.95)");
      // coeur lumineux
      const cg = x.createLinearGradient(...P(0, 0), ...P(len, 0)); cg.addColorStop(0, "rgba(180,210,255,0)"); cg.addColorStop(.5, "rgba(210,230,255,.45)"); cg.addColorStop(1, "rgba(255,255,255,.8)");
      x.strokeStyle = cg; x.lineWidth = wd * .25; x.lineCap = "round"; x.beginPath(); x.moveTo(...P(len * .05, 0)); x.lineTo(...P(len * .9, 0)); x.stroke();
      // inclusions et fissures internes
      x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = .6; for (let i = 0; i < 2; i++) { const a = len * (.2 + R() * .5); x.beginPath(); x.moveTo(...P(a, -wd * .6)); x.lineTo(...P(a + len * .08, wd * (.2 + R() * .5))); x.stroke(); }
      // aretes brillantes
      x.strokeStyle = "rgba(235,244,255,.75)"; x.lineWidth = Math.max(.6, wd * .05); x.lineJoin = "round";
      x.beginPath(); trace(x, [b0, t0, tip, t3, b3]); x.stroke();
      x.strokeStyle = "rgba(235,244,255,.45)"; x.lineWidth = Math.max(.5, wd * .03); x.beginPath(); x.moveTo(...b1); x.lineTo(...t1); x.lineTo(...tip); x.moveTo(...b2); x.lineTo(...t2); x.lineTo(...tip); x.stroke();
      const path = new Path2D(); path.moveTo(b0[0] - ox, b0[1]); [t0, tip, t3, b3].forEach(p => path.lineTo(p[0] - ox, p[1])); path.closePath();
      if (liste) liste.push({ path, cx: (bx + tip[0]) / 2 - ox, cy: (by + tip[1]) / 2, tip: [tip[0] - ox, tip[1]], base: [bx - ox, by], len, wd, teinte, ph: R() * 9, sp: .3 + R() * .5, pulse: R() < .4 });
    }
    function grappe(x, cx, by, n, lmin, lmax, spread, pal, liste, ox, teintes) {
      const items = [];
      for (let i = 0; i < n; i++) { const a = (R() - .5) * spread, len = lmin + R() * (lmax - lmin) * (1 - Math.abs(a) / spread * .6); items.push([cx + (R() - .5) * len * .5, by + R() * len * .05, a, len, len * (.1 + R() * .05), teintes[Math.floor(R() * teintes.length)]]); }
      items.sort((p, q) => q[3] - p[3]).forEach(([bx, b, a, len, wd, te]) => cristal(x, bx, b, a, len, wd, te, pal, liste, ox));
      // socle de glace/roche au pied
      const g = x.createRadialGradient(cx, by + lmax * .05, 0, cx, by + lmax * .05, lmax * .5); g.addColorStop(0, "rgba(10,20,60,.9)"); g.addColorStop(1, "rgba(10,20,60,0)"); x.fillStyle = g; x.beginPath(); x.ellipse(cx, by + lmax * .06, lmax * .5, lmax * .12, 0, 0, 7); x.fill();
    }
    const PAL = {
      bleu: ["rgba(26,58,150,.88)", "rgba(48,96,200,.8)", "rgba(80,140,250,.72)", "rgba(130,180,255,.7)", "rgba(180,215,255,.78)", "rgba(232,242,255,.9)"],
      violet: ["rgba(56,34,140,.88)", "rgba(92,64,200,.8)", "rgba(130,100,250,.72)", "rgba(170,140,255,.7)", "rgba(206,190,255,.78)", "rgba(240,234,255,.9)"],
      cyan: ["rgba(14,80,130,.88)", "rgba(30,130,190,.8)", "rgba(70,190,240,.72)", "rgba(130,220,255,.7)", "rgba(190,240,255,.78)", "rgba(236,252,255,.9)"],
      sombre: ["rgba(12,24,70,.9)", "rgba(20,40,100,.85)", "rgba(36,64,140,.8)", "rgba(52,86,170,.8)", "rgba(80,120,200,.8)", "rgba(150,180,240,.85)"]
    };
    const COUL = { bleu: "#7EB0FF", violet: "#A890FF", cyan: "#7FDCFF", sombre: "#5A7ACC" };

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(3307);
      PL = H * (tel ? .82 : .8); OUV = { x0: W * (tel ? .58 : .64), x1: W * (tel ? .82 : .8), y: H * .02 };
      crist = []; motes = []; gouttes = []; ondes = []; gerbes = []; prismes = []; stal = [];
      /* fond de grotte : paroi du fond en glace (strates + alveoles en arcs fins) */
      const OC = (OUV.x0 + OUV.x1) / 2;
      let [c, x] = U.mk(W * 1.1, H, D); x.translate(W * .05, 0);
      let g = x.createRadialGradient(OC, H * .5, 0, OC, H * .5, W * .75);
      g.addColorStop(0, "#2C62BC"); g.addColorStop(.3, "#1A4492"); g.addColorStop(.65, "#0C2458"); g.addColorStop(1, "#040A24"); x.fillStyle = g; x.fillRect(-W * .05, 0, W * 1.1, H);
      // strates horizontales ondulees
      for (let i = 0; i < 26; i++) { const y0 = H * (i / 26) + (R() - .5) * H * .02, lum = 1 - U.clamp(Math.abs(y0 - H * .45) / H, 0, 1);
        x.strokeStyle = R() < .5 ? `rgba(160,200,255,${.04 + lum * .06})` : `rgba(0,10,40,${.08 + lum * .05})`; x.lineWidth = 1 + R() * H * .006; x.beginPath();
        for (let X = -W * .05; X <= W * 1.05; X += 8) { const y = y0 + Math.sin(X / W * 6 + i) * H * .01 + (U.fbm(X / W * 4 + i) - .5) * H * .02; X === -W * .05 ? x.moveTo(X, y) : x.lineTo(X, y); } x.stroke(); }
      // alveoles (coups de cuillere de la glace) : arc clair en haut, ombre en bas
      for (let i = 0; i < (tel ? 110 : 200); i++) { const X = -W * .05 + R() * W * 1.1, Y = R() * PL, r = H * (.02 + Math.pow(R(), 2) * .09), lum = 1 - U.clamp(Math.hypot(X - OC, Y - H * .4) / (W * .75), 0, 1);
        x.strokeStyle = `rgba(190,225,255,${.025 + lum * .09})`; x.lineWidth = Math.max(.6, r * .05); x.beginPath(); x.ellipse(X, Y, r * (1.1 + R() * .8), r * (.5 + R() * .4), (R() - .5) * .5, Math.PI * (1.05 + R() * .1), Math.PI * (1.8 + R() * .15)); x.stroke();
        const gg = x.createRadialGradient(X, Y + r * .25, 0, X, Y + r * .25, r * 1.2); gg.addColorStop(0, `rgba(0,10,40,${.06 + lum * .05})`); gg.addColorStop(1, "rgba(0,10,40,0)"); x.fillStyle = gg; x.beginPath(); x.ellipse(X, Y + r * .2, r * 1.4, r * .6, 0, 0, 7); x.fill(); }
      // lueur des grappes de cristaux sur la paroi
      x.globalCompositeOperation = "lighter"; [[tel ? .1 : .07, "#7A5CFF", .35], [tel ? .9 : .88, "#4FA8FF", .45], [.3, "#58D8FF", .15], [.7, "#9A7CFF", .15]].forEach(([k, col, a]) => { x.globalAlpha = a; U.dessinerHalo(x, U.halo(col), W * k, PL - H * .15, W * .25, H * .4); }); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
      // cristaux lointains (silhouettes sombres dans la paroi)
      for (let i = 0; i < (tel ? 8 : 16); i++) { const bx = -W * .03 + R() * W * 1.06; cristal(x, bx, PL - H * (.04 + R() * .06), (R() - .5) * .8, H * (.08 + R() * .14), H * (.012 + R() * .012), "sombre", PAL, null, 0); }
      L.fond = c;
      /* ciel vu par l'ouverture */
      [c, x] = U.mk(W, H * .3, D); g = x.createLinearGradient(0, 0, 0, H * .3); g.addColorStop(0, "#CFE8FF"); g.addColorStop(1, "#8CC2F4"); x.fillStyle = g; x.fillRect(0, 0, W, H * .3); L.ciel = c;
      /* voute avec ouverture irreguliere + parois laterales + stalactites */
      [c, x] = U.mk(W * 1.14, H, D); x.translate(W * .07, 0);
      const voute = []; for (let i = 0; i <= 80; i++) { const k = i / 80, X = -W * .07 + W * 1.14 * k; voute.push([X, H * (.07 + .12 * Math.pow(Math.abs(k - .5) * 2, 2.2)) + (U.fbm(k * 9) - .5) * H * .05]); }
      // bord du trou : ellipse irreguliere
      const trou = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (i / 40), rx = (OUV.x1 - OUV.x0) / 2 * (1 + (U.fbm(i * .3 + 2) - .5) * .25), ry = H * (.1 + (U.fbm(i * .4 + 6) - .5) * .04); trou.push([OC + Math.cos(Math.PI - a) * rx, -H * .02 + Math.sin(a) * ry]); }
      L.trou = trou;
      const plafond = new Path2D(); plafond.moveTo(-W * .07, -2);
      plafond.lineTo(trou[0][0], -2); trou.forEach(p => plafond.lineTo(p[0], p[1])); plafond.lineTo(W * 1.07, -2);
      for (let i = voute.length - 1; i >= 0; i--) plafond.lineTo(voute[i][0], Math.max(voute[i][1], 0)); plafond.closePath();
      const paroi = (cote) => { const p = new Path2D(), pts = []; for (let i = 0; i <= 30; i++) { const k = i / 30, ww = W * (tel ? .06 : .085) * (Math.sin(k * Math.PI * .95) * .8 + .2) + (U.fbm(k * 7 + cote * 5) - .5) * W * .03; pts.push([cote < 0 ? -W * .07 + ww + W * .03 : W * 1.07 - ww - W * .03, H * k]); }
        p.moveTo(cote < 0 ? -W * .07 : W * 1.07, 0); pts.forEach(q => p.lineTo(q[0], q[1])); p.lineTo(cote < 0 ? -W * .07 : W * 1.07, H + 2); p.closePath(); return [p, pts]; };
      const [pg, ptsG] = paroi(-1), [pd, ptsD] = paroi(1);
      const roche = (path, lum) => { x.save(); x.clip(path); g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0C1E4E"); g.addColorStop(1, "#040A22"); x.fillStyle = g; x.fillRect(-W * .07, -2, W * 1.14, H + 4);
        for (let i = 0; i < (tel ? 90 : 170); i++) { const X = -W * .07 + R() * W * 1.14, Y = R() * H, r = H * (.02 + R() * .045), l = 1 - U.clamp(Math.hypot(X - lum[0], Y - lum[1]) / (W * .45), 0, 1);
          x.strokeStyle = `rgba(170,215,255,${.06 + l * .35})`; x.lineWidth = Math.max(.6, r * .07); x.beginPath(); x.ellipse(X, Y, r * 1.3, r * .7, (R() - .5) * .6, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
        x.restore(); };
      roche(plafond, [OC, 0]); roche(pg, [0, H * .3]); roche(pd, [W, H * .3]);
      // bords lumineux (givre) : bord du trou, bas de la voute, bords des parois
      x.lineJoin = "round"; x.lineCap = "round";
      x.strokeStyle = "rgba(190,225,255,.55)"; x.lineWidth = Math.max(1, H * .004); x.beginPath(); trace(x, voute.filter(p => p[0] < trou[0][0] || p[0] > trou[trou.length - 1][0])); x.stroke();
      x.strokeStyle = "rgba(140,190,255,.35)"; x.lineWidth = Math.max(1, H * .003); x.beginPath(); trace(x, ptsG); x.stroke(); x.beginPath(); trace(x, ptsD); x.stroke();
      // neige et givre sur le bord de l'ouverture
      x.fillStyle = "#EEF6FF"; x.beginPath(); trace(x, trou); for (let i = trou.length - 1; i >= 0; i--) { const p = trou[i]; x.lineTo(p[0], p[1] + H * (.012 + .012 * U.fbm(i * .5))); } x.closePath(); x.fill();
      g = x.createLinearGradient(0, 0, 0, H * .12); g.addColorStop(0, "rgba(220,240,255,.0)"); g.addColorStop(1, "rgba(220,240,255,.35)"); x.strokeStyle = g; x.lineWidth = H * .01; x.beginPath(); trace(x, trou.map(p => [p[0], p[1] + H * .02])); x.stroke();
      // stalactites (bas de voute et bord du trou)
      const pose = (p, lmax) => { const l = lmax * (.25 + Math.pow(R(), 2) * .75), wd = l * (.08 + R() * .05);
        const gg = x.createLinearGradient(0, p[1], 0, p[1] + l); gg.addColorStop(0, "rgba(120,170,240,.9)"); gg.addColorStop(.7, "rgba(190,225,255,.85)"); gg.addColorStop(1, "rgba(235,246,255,.5)");
        x.fillStyle = gg; x.beginPath(); x.moveTo(p[0] - wd, p[1] - 2); x.quadraticCurveTo(p[0] - wd * .3, p[1] + l * .6, p[0], p[1] + l); x.quadraticCurveTo(p[0] + wd * .3, p[1] + l * .6, p[0] + wd, p[1] - 2); x.closePath(); x.fill();
        x.strokeStyle = "rgba(245,252,255,.65)"; x.lineWidth = .6; x.beginPath(); x.moveTo(p[0] - wd * .4, p[1]); x.lineTo(p[0] - wd * .1, p[1] + l * .8); x.stroke(); stal.push({ x: p[0], y: p[1] + l }); };
      for (let i = 0; i < (tel ? 16 : 30); i++) { const p = voute[Math.floor(R() * voute.length)]; if (p[0] > trou[0][0] - W * .01 && p[0] < trou[trou.length - 1][0] + W * .01) continue; pose(p, H * .16); }
      for (let i = 0; i < (tel ? 6 : 10); i++) { const p = trou[2 + Math.floor(R() * (trou.length - 4))]; pose([p[0], p[1] + H * .02], H * .09); }
      L.voute = c;
      /* grappes de cristaux (gauche derriere l'avatar, droite, et le long du sol) */
      [c, x] = U.mk(W * 1.1, H, D); x.translate(W * .05, 0);
      if (tel) { grappe(x, W * .1, PL + H * .02, 7, H * .14, H * .34, 1.3, PAL, crist, 0, ["violet", "bleu"]); grappe(x, W * .9, PL + H * .02, 8, H * .16, H * .38, 1.3, PAL, crist, 0, ["bleu", "cyan"]); }
      else { grappe(x, W * .07, PL + H * .03, 9, H * .18, H * .5, 1.3, PAL, crist, 0, ["violet", "bleu"]); grappe(x, W * .88, PL + H * .02, 12, H * .2, H * .58, 1.4, PAL, crist, 0, ["bleu", "cyan", "violet"]); grappe(x, W * .3, PL - H * .01, 5, H * .06, H * .14, 1.1, PAL, crist, 0, ["cyan", "bleu"]); grappe(x, W * .7, PL - H * .02, 4, H * .07, H * .16, 1, PAL, crist, 0, ["violet", "cyan"]); grappe(x, W * .44, PL - H * .005, 6, H * .08, H * .2, 1.2, PAL, crist, 0, ["bleu", "violet"]); grappe(x, W * .57, PL + H * .005, 5, H * .07, H * .17, 1.1, PAL, crist, 0, ["cyan", "bleu"]); }
      L.crist = c;
      const tous = new Path2D(); crist.forEach(cr => tous.addPath(cr.path)); L.tous = tous;
      /* rebord de glace au bord du bassin */
      [c, x] = U.mk(W * 1.1, H, D); x.translate(W * .05, 0);
      x.beginPath(); x.moveTo(-W * .05, PL - H * .01); for (let i = 0; i <= 50; i++) { const k = i / 50; x.lineTo(-W * .05 + W * 1.1 * k, PL + (U.fbm(k * 8 + 1) - .5) * H * .02); } x.lineTo(W * 1.05, PL + H * .02); x.lineTo(-W * .05, PL + H * .02); x.closePath();
      g = x.createLinearGradient(0, PL - H * .02, 0, PL + H * .02); g.addColorStop(0, "#9CC8FF"); g.addColorStop(1, "#2A4C9C"); x.fillStyle = g; x.fill();
      L.rebord = c;
      /* faisceau de lumiere */
      L.faisceau = [[OUV.x0 + W * .02, H * .06], [OUV.x1 - W * .02, H * .06], [OUV.x1 + W * .08, PL], [OUV.x0 - W * .04, PL]];
      for (let i = 0; i < (tel ? 40 : 80); i++) motes.push({ x: R(), y: R(), z: R(), p: R() * 9, s: .5 + R() * 2, v: .05 + R() * .15 });
      for (let i = 0; i < (tel ? 30 : 60); i++) prismes.push({ cr: Math.floor(R() * crist.length), k: .3 + R() * .7, side: R() - .5, p: R() * 9, s: .4 + R() * 1.2, hue: R() * 360 });
      flakes = U.neige(R, OUV.x1 - OUV.x0 + W * .1, PL, [40, 14, 2]);
    }

    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; return; }
      mx = x; my = y; mon = 1;
      if (type === "down") gerbe(x, y, 36);
    }
    function gerbe(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = H * (.15 + Math.random() * .5); gerbes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - H * .1, a: 0, life: .8 + Math.random() * .8, hue: Math.random() * 360, r: 1 + Math.random() * 2 }); } }

    function draw(ctx, t, dt, px, py, calme) {
      const off = n => px * n + Math.sin(t * .05) * n * .3;
      const fo0 = off(2);
      ctx.drawImage(L.fond, fo0 - W * .05, 0, W * 1.1, H);
      // ciel + neige dans l'ouverture
      const vo = off(14);
      ctx.save(); ctx.beginPath(); ctx.moveTo(L.trou[0][0] + vo, -2); L.trou.forEach(p => ctx.lineTo(p[0] + vo, p[1] + H * .01)); ctx.closePath(); ctx.clip(); ctx.drawImage(L.ciel, 0, -H * .05, W, H * .3); ctx.restore();
      // faisceau + poussiere + neige qui tombe dedans
      const F = L.faisceau.map(p => [p[0] + vo * (p[1] < H * .1 ? 1 : .2), p[1]]);
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const fg = ctx.createLinearGradient(0, 0, 0, PL); fg.addColorStop(0, `rgba(200,230,255,${.32 + .05 * Math.sin(t * .6)})`); fg.addColorStop(.6, "rgba(150,200,255,.12)"); fg.addColorStop(1, "rgba(150,200,255,.03)");
      ctx.fillStyle = fg; ctx.beginPath(); trace(ctx, F); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 4; i++) { const k = (i + .5) / 4 + Math.sin(t * .2 + i) * .03, a = [U.lerp(F[0][0], F[1][0], k), F[0][1]], b = [U.lerp(F[3][0], F[2][0], k), F[3][1]]; ctx.strokeStyle = `rgba(220,240,255,${.05 + .04 * Math.sin(t * .5 + i * 2)})`; ctx.lineWidth = W * .012; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
      ctx.beginPath(); trace(ctx, F); ctx.closePath(); ctx.clip();
      for (const m of motes) { if (!calme) { m.y += m.v * .002; m.x += Math.sin(t * .3 + m.p) * .0004; if (m.y > 1) m.y = 0; }
        const yy = m.y * PL, kx = yy / PL, X = U.lerp(U.lerp(F[0][0], F[1][0], m.x), U.lerp(F[3][0], F[2][0], m.x), kx), v = Math.sin(t * m.s + m.p);
        if (v > .6) U.scintille(ctx, X, yy, .6 + (v - .6) * 5, (v - .6) * 2, "rgba(235,245,255,1)"); else { ctx.fillStyle = "rgba(220,236,255,.25)"; ctx.fillRect(X, yy, .9, .9); } }
      ctx.restore();
      ctx.save(); ctx.beginPath(); trace(ctx, F); ctx.closePath(); ctx.clip(); ctx.translate(OUV.x0 - W * .05 + vo * .5, 0); U.dessinerNeige(ctx, flakes, t, OUV.x1 - OUV.x0 + W * .1, PL, .2, 0, calme); ctx.restore();
      // cristaux
      const co = off(8);
      ctx.drawImage(L.crist, co - W * .05, 0, W * 1.1, H);
      ctx.save(); ctx.translate(co, 0); ctx.clip(L.tous);
      ctx.globalCompositeOperation = "lighter";
      // reflet qui balaie les cristaux
      const sw = ((t * .09) % 1.8 - .4) * W; let g = ctx.createLinearGradient(sw, 0, sw + W * .12, H * .4); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(230,244,255,.4)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(-W * .05, 0, W * 1.1, H);
      // lumiere de la souris dans les cristaux
      if (mon) { ctx.globalAlpha = .28; U.dessinerHalo(ctx, U.halo("#BFD8FF"), mx - co, my, H * .2); ctx.globalAlpha = 1; }
      ctx.restore();
      ctx.globalCompositeOperation = "lighter";
      for (const cr of crist) { const dm = mon ? Math.hypot(cr.cx + co - mx, cr.cy - my) : 1e9, near = U.clamp(1 - dm / (H * .45), 0, 1);
        const a = .1 + .08 * Math.sin(t * cr.sp + cr.ph) + near * .22; ctx.globalAlpha = a; U.dessinerHalo(ctx, U.halo(COUL[cr.teinte]), cr.cx + co, cr.cy, cr.len * .55, cr.len * .55);
        ctx.globalAlpha = .4 + .4 * Math.sin(t * cr.sp * 2 + cr.ph) + near * .35; U.dessinerHalo(ctx, U.halo("#F4F8FF", 1), cr.tip[0] + co, cr.tip[1], cr.wd * (1.2 + near * 1.2));
        if (cr.pulse) { const k = ((t * .35 + cr.ph) % 2.2) / 2.2; if (k < 1) { const X = U.lerp(cr.base[0], cr.tip[0], k) + co, Y = U.lerp(cr.base[1], cr.tip[1], k); ctx.globalAlpha = Math.sin(k * Math.PI) * .8; U.dessinerHalo(ctx, U.halo("#DDEBFF", 1), X, Y, cr.wd * 1.6); } } }
      // eclats prismatiques (petites etoiles irisees)
      for (const p of prismes) { const cr = crist[p.cr]; if (!cr) continue; const v = Math.sin(t * p.s + p.p); if (v < .7) continue; const X = U.lerp(cr.base[0], cr.tip[0], p.k) + p.side * cr.wd * 1.4 + co, Y = U.lerp(cr.base[1], cr.tip[1], p.k), k = (v - .7) / .3;
        const hue = (p.hue + t * 40) % 360; ctx.globalAlpha = k * .9; ctx.fillStyle = `hsla(${hue},100%,75%,1)`; U.scintille(ctx, X, Y, H * .006 + k * H * .022, k * .9, `hsla(${hue},100%,80%,1)`);
        ctx.globalAlpha = k * .5; U.dessinerHalo(ctx, U.halo("#FFFFFF", 1), X, Y, H * .008); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(L.rebord, off(9) - W * .05, 0, W * 1.1, H);
      // bassin : reflet ondule + teinte + gouttes et ondes
      const LH = H - PL, cv = ctx.canvas;
      for (let y = 0; y < LH; y += 2) { const sy = PL - y * 1.1 - 3; if (sy < 0) break; const wv = Math.sin(y * .3 + t * 1.2) * (.5 + y * .05) + Math.sin(y * .1 - t * .7) * 1.2; ctx.drawImage(cv, 0, Math.floor(sy * D), cv.width, Math.ceil(2 * D), wv, PL + y + 2, W, 2); }
      g = ctx.createLinearGradient(0, PL, 0, H); g.addColorStop(0, "rgba(10,30,80,.45)"); g.addColorStop(1, "rgba(4,10,34,.85)"); ctx.fillStyle = g; ctx.fillRect(0, PL + 2, W, LH);
      if (!calme && t > nextDrip && stal.length) { const s = stal[Math.floor(Math.random() * stal.length)]; gouttes.push({ x: s.x, y: s.y, vy: 0 }); nextDrip = t + .8 + Math.random() * 2; }
      const vo2 = off(14);
      for (let i = gouttes.length - 1; i >= 0; i--) { const gt = gouttes[i]; if (!calme) { gt.vy += H * 1.6 * dt; gt.y += gt.vy * dt; } const X = gt.x + vo2;
        if (gt.y > PL + H * .04) { ondes.push({ x: X, y: PL + H * (.04 + Math.random() * .1), a: 0 }); gouttes.splice(i, 1); continue; }
        ctx.fillStyle = "rgba(220,240,255,.9)"; ctx.beginPath(); ctx.ellipse(X, gt.y, 1.1, 2.2, 0, 0, 7); ctx.fill(); }
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; if (!calme) o.a += dt; if (o.a > 2.2) { ondes.splice(i, 1); continue; }
        for (let r = 0; r < 3; r++) { const k = o.a - r * .25; if (k <= 0) continue; const rx = k * H * .07, al = .55 * (1 - k / 2.2); ctx.strokeStyle = `rgba(200,230,255,${al})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(o.x, o.y, rx, rx * .22, 0, 0, 7); ctx.stroke(); } }
      // voute et parois (cadre) par-dessus
      ctx.drawImage(L.voute, vo - W * .07, 0, W * 1.14, H);
      // gerbes au clic
      ctx.globalCompositeOperation = "lighter";
      for (let i = gerbes.length - 1; i >= 0; i--) { const p = gerbes[i]; if (!calme) { p.a += dt; p.vy += H * .35 * dt; p.vx *= .97; p.vy *= .97; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.a > p.life) { gerbes.splice(i, 1); continue; }
        const k = 1 - p.a / p.life; U.scintille(ctx, p.x, p.y, p.r * (1 + k * 3), k, `hsla(${(p.hue + p.a * 200) % 360},100%,78%,1)`); }
      ctx.globalCompositeOperation = "source-over";
      g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,2,14,.45)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
