/*
 * Banniere de rang OR : soleil couchant dore sur les sommets.
 * Ciel du soir (bleu -> rose -> or), soleil bas, longs voiles de nuages dores,
 * chaine lointaine rosee (alpenglow), grands sommets a facettes : face au soleil doree, face a l'ombre lavande,
 * aretes et couloirs, calottes de neige dentelees, panaches de neige soufflee depuis les cimes,
 * mer de nuages doree qui coule lentement, aigle royal qui plane en cercles, poussiere de diamant,
 * arete enneigee au premier plan (corniche, vagues de neige, rochers), cairn et drapeau dore qui flotte.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes.or = function (U) {
    let W, H, D, tel, R, SX, SY, MER;
    let L = {}, flakes = [], dust = [], glints = [], summits = [], aigle = null, drapeau = null;
    let vent = 0;

    /* ligne brisee fractale entre deux points (deplacement du point milieu) */
    function brisee(a, b, rough, prof) {
      if (prof <= 0) return [a, b];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, d = (R() - .5) * l * rough;
      const m = [mx + nx * d, my + ny * d];
      const g = brisee(a, m, rough, prof - 1); return g.slice(0, -1).concat(brisee(m, b, rough, prof - 1));
    }
    const trace = (x, pts, deja) => pts.forEach((p, i) => (i || deja) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
    /* un sommet a facettes */
    function pic(x, cx, base, h, wl, wr, o) {
      const Sm = [cx, base - h], BL = [cx - wl, base + 2], BR = [cx + wr, base + 2];
      const gauche = brisee(BL, Sm, .22, 5), droite = brisee(Sm, BR, .22, 5);
      const pied = [cx + wr * (.15 + R() * .2), base + 2], arete = brisee(Sm, pied, .18, 5);
      const contour = () => { x.beginPath(); trace(x, gauche); trace(x, droite.slice(1), true); x.closePath(); };
      x.save(); contour(); x.clip();
      // face a l'ombre (tout) puis face au soleil (a droite de l'arete principale)
      let g = x.createLinearGradient(0, Sm[1], 0, base); g.addColorStop(0, o.omb1); g.addColorStop(1, o.omb2); x.fillStyle = g; x.fillRect(BL[0] - 2, Sm[1] - 2, wl + wr + 4, h + 6);
      x.beginPath(); trace(x, arete); trace(x, droite.slice().reverse(), true); x.closePath();
      g = x.createLinearGradient(cx, Sm[1], cx + wr, base); g.addColorStop(0, o.lum1); g.addColorStop(1, o.lum2); x.fillStyle = g; x.fill();
      // aretes secondaires : lignes claires cote soleil, sombres cote ombre
      for (let k = 0; k < 5; k++) { const i = 4 + Math.floor(R() * (arete.length - 10)), p = arete[i], cote = R() < .5 ? -1 : 1, l = (base - p[1]) * (.5 + R() * .5);
        const fin = [p[0] + cote * l * (.4 + R() * .5), Math.min(base + 2, p[1] + l)], br = brisee(p, fin, .2, 3);
        x.strokeStyle = cote > 0 ? U.rgba(o.liser, .45) : U.rgba(o.creux, .45); x.lineWidth = Math.max(.6, h * .006); x.beginPath(); trace(x, br); x.stroke(); }
      // couloirs (sillons) dans la face a l'ombre
      for (let k = 0; k < 6; k++) { const t0 = .2 + R() * .6, p = gauche[Math.floor(t0 * (gauche.length - 1))]; if (p[1] > base - h * .15) continue; const l = (base - p[1]) * (.3 + R() * .4), br = brisee(p, [p[0] + l * (.15 + R() * .2), p[1] + l], .25, 3);
        x.strokeStyle = U.rgba(o.creux, .35); x.lineWidth = Math.max(.6, h * .01); x.beginPath(); trace(x, br); x.stroke(); }
      // calotte de neige dentelee
      const ns = base - h * (1 - o.neige), lim = []; for (let i = 0; i <= 24; i++) { const k = i / 24, X = BL[0] + (wl + wr) * k; lim.push([X, ns + (R() - .5) * h * .14 + Math.sin(k * 17) * h * .04 + (Math.abs(X - cx) / Math.max(wl, wr)) * h * .12]); }
      x.beginPath(); x.moveTo(BL[0] - 2, Sm[1] - 4); x.lineTo(BR[0] + 2, Sm[1] - 4); trace(x, lim.slice().reverse(), true); x.closePath();
      x.save(); x.clip();
      g = x.createLinearGradient(0, Sm[1], 0, ns + h * .1); g.addColorStop(0, o.nO1); g.addColorStop(1, o.nO2); x.fillStyle = g; x.fillRect(BL[0] - 2, Sm[1] - 4, wl + wr + 4, h);
      x.beginPath(); trace(x, arete); trace(x, droite.slice().reverse(), true); x.closePath(); g = x.createLinearGradient(cx, Sm[1], cx + wr * .6, ns); g.addColorStop(0, o.nL1); g.addColorStop(1, o.nL2); x.fillStyle = g; x.fill();
      // dents de neige qui descendent dans les couloirs
      for (let k = 0; k < 10; k++) { const p = lim[1 + Math.floor(R() * 22)], l = h * (.04 + R() * .1); x.fillStyle = p[0] > cx ? o.nL2 : o.nO2; x.beginPath(); x.moveTo(p[0] - l * .15, p[1] - 1); x.lineTo(p[0] + l * .15, p[1] - 1); x.lineTo(p[0] + l * .05, p[1] + l); x.closePath(); x.fill(); }
      x.restore();
      // brume au pied
      g = x.createLinearGradient(0, base - h * .4, 0, base); g.addColorStop(0, U.rgba(o.brume, 0)); g.addColorStop(1, U.rgba(o.brume, o.brumeA)); x.fillStyle = g; x.fillRect(BL[0] - 2, base - h * .4, wl + wr + 4, h * .4 + 4);
      x.restore();
      // liseré dore sur la crete droite + arete principale
      x.lineJoin = "round"; x.strokeStyle = U.rgba(o.liser, .95); x.lineWidth = Math.max(.8, h * .008); x.beginPath(); trace(x, droite.slice(0, Math.floor(droite.length * .7))); x.stroke();
      x.strokeStyle = U.rgba(o.liser, .5); x.lineWidth = Math.max(.6, h * .005); x.beginPath(); trace(x, arete.slice(0, Math.floor(arete.length * .6))); x.stroke();
      return Sm;
    }
    /* mer de nuages : nappe douce (rendue en basse resolution puis agrandie = bords flous) */
    function mer(cw, ch, seed, top, mid, bas) {
      const k = 3, c = document.createElement("canvas"); c.width = Math.ceil(cw / k); c.height = Math.ceil(ch / k); const x = c.getContext("2d"), w = c.width, h = c.height, rr = U.rng(seed);
      const ph = rr() * 9, yb = X => h * .32 + Math.sin(X / w * 6.283 * 3 + ph) * h * .05 + Math.sin(X / w * 6.283 * 7 + ph * 2) * h * .03 + (U.fbm(X / w * 8 + ph) - .5) * h * .1;
      x.beginPath(); x.moveTo(0, h); for (let X = 0; X <= w; X++) x.lineTo(X, yb(X)); x.lineTo(w, h); x.closePath();
      let g = x.createLinearGradient(0, h * .2, 0, h); g.addColorStop(0, top); g.addColorStop(.3, mid); g.addColorStop(1, bas); x.fillStyle = g; x.fill();
      // bourrelets : reflets chauds sur le dessus, creux plus sombres
      x.save(); x.clip();
      for (let i = 0; i < 70; i++) { const X = rr() * w, Y = yb(X) + rr() * h * .5, r = h * (.08 + rr() * .14);
        for (const dc of [-w, 0, w]) { const gg = x.createRadialGradient(X + dc + r * .3, Y - r * .4, 0, X + dc, Y, r * 1.6); gg.addColorStop(0, U.rgba("#FFF2D4", .45)); gg.addColorStop(.5, U.rgba("#FFD8A8", .12)); gg.addColorStop(1, U.rgba("#FFD8A8", 0)); x.fillStyle = gg; x.save(); x.translate(X + dc, Y); x.scale(2.2, 1); x.translate(-(X + dc), -Y); x.fillRect(X + dc - r * 1.6, Y - r * 1.6, r * 3.2, r * 3.2); x.restore();
          const g2 = x.createRadialGradient(X + dc, Y + r * .9, 0, X + dc, Y + r * .9, r * 1.4); g2.addColorStop(0, U.rgba("#6E6AA0", .22)); g2.addColorStop(1, U.rgba("#6E6AA0", 0)); x.fillStyle = g2; x.fillRect(X + dc - r * 1.4, Y - r * .5, r * 2.8, r * 2.8); } }
      x.restore();
      return c;
    }
    /* aigle royal */
    function dessinerAigle(ctx, t) {
      const a = aigle, ang = t * a.v + a.ph, X = a.cx + Math.cos(ang) * a.rx, Y = a.cy + Math.sin(ang) * a.ry + Math.sin(t * .7) * H * .006;
      const dir = -Math.sin(ang) >= 0 ? 1 : -1, bank = Math.cos(ang) * .2, s = a.s * (.88 + .12 * Math.sin(ang));
      const cyc = (t + a.ph) % 8, flap = cyc < 1 ? Math.sin(cyc * Math.PI * 3) : 0;
      ctx.save(); ctx.translate(X, Y); ctx.scale(dir, 1); ctx.rotate(bank * dir);
      ctx.fillStyle = "#24161A";
      const aile = q => { const lift = -s * (.1 + flap * .22), tip = q * s;
        ctx.beginPath(); ctx.moveTo(q * s * .05, -s * .02);
        ctx.bezierCurveTo(q * s * .3, lift - s * .07, q * s * .66, lift - s * .09, tip, lift + s * .01);
        for (let k = 0; k < 5; k++) { const fx = tip - q * s * k * .045; ctx.lineTo(fx - q * s * .02, lift + s * (.045 + k * .018)); ctx.lineTo(fx - q * s * .04, lift + s * (.03 + k * .018)); }
        ctx.bezierCurveTo(q * s * .55, lift + s * .13, q * s * .28, s * .09, q * s * .04, s * .06); ctx.closePath(); ctx.fill(); };
      aile(1); aile(-1);
      ctx.beginPath(); ctx.ellipse(0, s * .03, s * .065, s * .045, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s * .045, s * .05); ctx.lineTo(s * .045, s * .05); ctx.lineTo(s * .06, s * .17); ctx.lineTo(-s * .06, s * .17); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#D9B070"; ctx.beginPath(); ctx.ellipse(s * .085, -s * .012, s * .035, s * .026, -.3, 0, 7); ctx.fill();
      ctx.fillStyle = "#E8C040"; ctx.beginPath(); ctx.moveTo(s * .11, -s * .02); ctx.lineTo(s * .145, -s * .002); ctx.lineTo(s * .11, s * .008); ctx.fill();
      ctx.strokeStyle = "rgba(255,205,120,.8)"; ctx.lineWidth = Math.max(.6, s * .014); ctx.beginPath(); ctx.moveTo(s * .05, -s * .03); ctx.bezierCurveTo(s * .3, -s * (.18 + flap * .22), s * .66, -s * (.2 + flap * .22), s, -s * (.09 + flap * .22)); ctx.stroke();
      ctx.restore();
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(9157);
      SX = W * (tel ? .8 : .88); SY = H * (tel ? .6 : .57); MER = H * (tel ? .68 : .64);
      flakes = []; dust = []; glints = []; summits = [];
      /* ciel */
      let [c, x] = U.mk(W, H, D), g = x.createLinearGradient(0, 0, 0, MER + H * .05);
      g.addColorStop(0, "#18204A"); g.addColorStop(.25, "#36386E"); g.addColorStop(.5, "#865A88"); g.addColorStop(.7, "#E48A86"); g.addColorStop(.86, "#FFC27A"); g.addColorStop(1, "#FFE8AC");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      g = x.createRadialGradient(SX, SY, 0, SX, SY, W * .8); g.addColorStop(0, "rgba(255,238,175,.95)"); g.addColorStop(.1, "rgba(255,206,110,.5)"); g.addColorStop(.35, "rgba(255,150,100,.16)"); g.addColorStop(1, "rgba(255,150,100,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      // longs voiles de nuages (dessous eclaire)
      for (let k = 0; k < 8; k++) { const cy = H * (.06 + R() * .32), cx = R() * W, len = W * (.25 + R() * .4), th = H * (.005 + R() * .009), warm = U.clamp(cy / (H * .4), 0, 1), near = 1 - U.clamp(Math.abs(cx - SX) / W, 0, 1);
        const col = U.mix("#A884BC", "#FFD48E", Math.min(1, warm * .6 + near * .5), .5);
        for (let i = 0; i < 22; i++) { const X = cx + len * (i / 21 - .5), rr = len * .09 * (1 - Math.pow(Math.abs(i / 21 - .5) * 2, 2) * .8); x.save(); x.translate(X, cy + (U.fbm(i * .3 + k) - .5) * th * 2); x.scale(1, th / rr * 1.5);
          const gg = x.createRadialGradient(0, rr * .25, 0, 0, 0, rr); gg.addColorStop(0, col); gg.addColorStop(1, U.mix("#A884BC", "#FFD48E", warm, 0)); x.fillStyle = gg; x.beginPath(); x.arc(0, 0, rr, 0, 7); x.fill(); x.restore(); } }
      L.sky = c;
      L.stars = []; for (let i = 0; i < 40; i++) { const y = Math.pow(R(), 2.2) * H * .25; L.stars.push({ x: R() * W * .7, y, r: R() * .8 + .2, p: R() * 6, s: .4 + R() * 1.5, a: (1 - y / (H * .25)) * .7 }); }
      const sr = H * .05; [c, x] = U.mk(sr * 10, sr * 10, D); const s0 = sr * 5;
      U.dessinerHalo(x, U.halo("#FFE9B0"), s0, s0, sr * 5); g = x.createRadialGradient(s0, s0, 0, s0, s0, sr); g.addColorStop(0, "#FFFFF4"); g.addColorStop(.75, "#FFF0C0"); g.addColorStop(1, "rgba(255,226,150,0)"); x.fillStyle = g; x.beginPath(); x.arc(s0, s0, sr, 0, 7); x.fill();
      L.sun = c; L.sr = sr;
      /* chaine lointaine rosee */
      const PW = W * 1.1, OF = W * .05;
      const loin = { omb1: "#9A78A6", omb2: "#B88AA6", lum1: "#FFC8A6", lum2: "#E6A0A0", liser: "#FFE2C0", creux: "#7A5E96", neige: .45, nO1: "#D8B8D8", nO2: "#C0A0C8", nL1: "#FFF0DC", nL2: "#FFCCB0", brume: "#F0B4A4", brumeA: .8 };
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      const nl = tel ? 6 : 11; for (let i = 0; i < nl; i++) { const cx = -OF + PW * (i + .2 + R() * .6) / nl, hh = H * (.07 + R() * .1); pic(x, cx, MER + H * .01, hh, hh * (1 + R()), hh * (1 + R()), loin); }
      L.far = c;
      /* grands sommets */
      const grand = { omb1: "#4E3E6E", omb2: "#3A3466", lum1: "#FFB65C", lum2: "#C07468", liser: "#FFE0A0", creux: "#2A2048", neige: .5, nO1: "#C8B8E2", nO2: "#9C90C8", nL1: "#FFF6E2", nL2: "#FFCE90", brume: "#D49AB0", brumeA: .65 };
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      const pics = tel ? [[.1, .3, .22, .2], [.88, .36, .2, .2], [.5, .16, .18, .16]]
        : [[.04, .36, .14, .13], [.24, .2, .12, .1], [.98, .3, .1, .14], [.62, .22, .11, .1], [.8, .44, .16, .14], [.43, .14, .1, .08]];
      pics.forEach(([k, hh, wl, wr]) => { const sm = pic(x, W * k, MER + H * .06, H * hh, W * wl, W * wr, grand); if (sm[1] < MER - H * .1) summits.push({ x: sm[0], y: sm[1] }); });
      L.mid = c;
      summits.forEach(sm => { sm.parts = []; for (let i = 0; i < 36; i++) sm.parts.push({ a: R() * 3, life: 2.4 + R() * 1.6, dy: R() - .5, sz: .6 + R() * .8 }); });
      /* mer de nuages */
      L.merW = W * 1.6;
      L.mer1 = mer(L.merW, H * .24, 11, "#FFE6BC", "#E4B0B8", "#8E80B4");
      L.mer2 = mer(L.merW, H * .3, 29, "#FFF0D4", "#EDBEBE", "#7E76AE");
      /* arete enneigee du premier plan */
      [c, x] = U.mk(W * 1.16, H, D); x.translate(W * .08, 0);
      const A0 = [-W * .08, H * (tel ? .93 : .9)], A1 = [W * (tel ? .78 : .84), H * (tel ? .8 : .74)], A2 = [W * 1.08, H * (tel ? .84 : .8)];
      const ar = brisee(A0, A1, .06, 6).concat(brisee(A1, A2, .08, 5).slice(1));
      x.beginPath(); trace(x, ar); x.lineTo(A2[0], H + 2); x.lineTo(A0[0], H + 2); x.closePath();
      g = x.createLinearGradient(0, A1[1], 0, H); g.addColorStop(0, "#D6CCE8"); g.addColorStop(.45, "#9A92C8"); g.addColorStop(1, "#4E4A88"); x.fillStyle = g; x.fill();
      x.save(); x.clip();
      // lumiere doree rasante sur le haut du versant
      x.beginPath(); trace(x, ar); for (let i = ar.length - 1; i >= 0; i--) x.lineTo(ar[i][0], ar[i][1] + H * (.03 + .03 * U.fbm(i * .07))); x.closePath();
      g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "rgba(255,226,190,.35)"); g.addColorStop(1, "rgba(255,212,150,.75)"); x.fillStyle = g; x.fill();
      // vagues de neige (sastrugi)
      for (let i = 0; i < 26; i++) { const k = R(), p = ar[Math.floor(k * (ar.length - 1))], yy = p[1] + H * (.05 + R() * .16), ww = W * (.04 + R() * .08);
        x.strokeStyle = "rgba(255,240,226,.35)"; x.lineWidth = 1; x.beginPath(); x.moveTo(p[0] - ww / 2, yy); x.quadraticCurveTo(p[0], yy - H * .012, p[0] + ww / 2, yy + H * .004); x.stroke();
        x.strokeStyle = "rgba(60,54,120,.25)"; x.beginPath(); x.moveTo(p[0] - ww / 2, yy + 1.5); x.quadraticCurveTo(p[0], yy - H * .008, p[0] + ww / 2, yy + H * .006); x.stroke(); }
      for (let i = 0; i < 260; i++) { x.fillStyle = R() < .5 ? "rgba(255,255,255,.16)" : "rgba(40,36,100,.1)"; x.fillRect(A0[0] + R() * (A2[0] - A0[0]), A1[1] + R() * (H - A1[1]), 1, 1); }
      // ombre sous la corniche
      x.strokeStyle = "rgba(70,60,130,.35)"; x.lineWidth = H * .01; x.beginPath(); ar.forEach((p, i) => { const y = p[1] + H * .02; i ? x.lineTo(p[0], y) : x.moveTo(p[0], y); }); x.stroke();
      // rochers
      for (let i = 0; i < (tel ? 2 : 3); i++) { const k = [.18, .5, .95][i], p = ar[Math.floor(k * (ar.length - 1))], rx = p[0], ry = p[1] + H * (.03 + R() * .03), rw = H * (.03 + R() * .025);
        const pts = brisee([rx - rw, ry + rw * .4], [rx + rw, ry + rw * .3], .1, 2).concat([[rx + rw * .6, ry - rw * .7], [rx - rw * .3, ry - rw * .85]]);
        x.fillStyle = "#2E2438"; x.beginPath(); trace(x, pts); x.closePath(); x.fill();
        x.fillStyle = "rgba(255,190,110,.55)"; x.beginPath(); x.moveTo(rx + rw * .6, ry - rw * .7); x.lineTo(rx + rw, ry + rw * .3); x.lineTo(rx + rw * .55, ry + rw * .1); x.closePath(); x.fill();
        x.fillStyle = "#F4ECF6"; x.beginPath(); x.moveTo(rx - rw * .5, ry - rw * .6); x.quadraticCurveTo(rx, ry - rw * 1.1, rx + rw * .55, ry - rw * .72); x.lineTo(rx + rw * .2, ry - rw * .55); x.closePath(); x.fill(); }
      x.restore();
      x.strokeStyle = "rgba(255,248,236,.95)"; x.lineWidth = Math.max(1.2, H * .004); x.lineJoin = "round"; x.beginPath(); trace(x, ar); x.stroke();
      x.strokeStyle = "rgba(255,206,130,.6)"; x.lineWidth = Math.max(.8, H * .002); x.beginPath(); trace(x, ar.map(p => [p[0], p[1] + H * .006])); x.stroke();
      // traces de pas qui montent vers le cairn
      for (let i = 4; i < ar.length * .62; i += 3) { const p = ar[i], s = H * .0055; x.fillStyle = "rgba(110,92,160,.5)"; x.beginPath(); x.ellipse(p[0], p[1] + H * .016 + (i % 2 ? s * 1.2 : 0), s * 1.3, s * .5, 0, 0, 7); x.fill(); }
      for (let i = 0; i < 44; i++) { const p = ar[Math.floor(R() * (ar.length - 1))]; glints.push({ x: p[0], y: p[1] + R() * H * .12 + 2, p: R() * 9, s: .8 + R() * 2.4 }); }
      // cairn + mat du drapeau au sommet de l'arete
      const cp = A1, cs = H * (tel ? .05 : .058);
      for (let j = 0; j < 5; j++) { const rw = cs * (.5 - j * .08), yy = cp[1] - j * cs * .22; x.fillStyle = j % 2 ? "#3A2E40" : "#2C2234"; x.beginPath(); x.ellipse(cp[0] + (j % 2 ? 1 : -1) * cs * .03, yy, rw, cs * .13, (j % 2 ? .1 : -.1), 0, 7); x.fill();
        x.fillStyle = "rgba(255,200,120,.7)"; x.beginPath(); x.ellipse(cp[0] + rw * .5, yy - cs * .05, rw * .4, cs * .04, 0, 0, 7); x.fill(); x.fillStyle = "#F6EEF4"; x.beginPath(); x.ellipse(cp[0] - rw * .2, yy - cs * .09, rw * .55, cs * .04, 0, 0, 7); x.fill(); }
      const mt = cp[1] - cs * 2.5; x.strokeStyle = "#2A2028"; x.lineWidth = Math.max(1.2, cs * .05); x.beginPath(); x.moveTo(cp[0], cp[1] - cs * .9); x.lineTo(cp[0], mt); x.stroke();
      x.strokeStyle = "rgba(255,210,140,.8)"; x.lineWidth = Math.max(.6, cs * .02); x.beginPath(); x.moveTo(cp[0] + cs * .02, cp[1] - cs * .9); x.lineTo(cp[0] + cs * .02, mt); x.stroke();
      x.fillStyle = "#E8C060"; x.beginPath(); x.arc(cp[0], mt, Math.max(1.2, cs * .055), 0, 7); x.fill();
      drapeau = { x: cp[0], y: mt + cs * .07, w: cs * 1.15, h: cs * .64 };
      L.fore = c;
      aigle = { cx: W * (tel ? .55 : .4), cy: H * (tel ? .24 : .19), rx: W * (tel ? .25 : .15), ry: H * .045, v: .22, ph: R() * 6, s: H * (tel ? .065 : .07) };
      for (let i = 0; i < (tel ? 60 : 110); i++) dust.push({ x: R() * W, y: R() * H * .9, z: R(), p: R() * 9, s: 1 + R() * 3, v: .1 + R() * .3 });
      flakes = U.neige(R, W, H, tel ? [30, 12, 2] : [50, 20, 4]);
    }

    function draw(ctx, t, dt, px, py, calme) {
      vent = .6 + Math.sin(t * .3) * .3 + U.nz(t * .5) * .3;
      const off = n => px * n + Math.sin(t * .05) * n * .3, OF = W * .05;
      ctx.drawImage(L.sky, -px, -py * .5, W, H);
      for (const s of L.stars) { const a = s.a * (.3 + .6 * (.5 + .5 * Math.sin(t * s.s + s.p))); ctx.fillStyle = `rgba(255,240,230,${a})`; ctx.beginPath(); ctx.arc(s.x - px * 2, s.y - py, s.r * .6, 0, 7); ctx.fill(); }
      const sx = SX - px * 2, sy = SY - py;
      ctx.globalAlpha = .92 + .08 * Math.sin(t * .8); ctx.drawImage(L.sun, sx - L.sr * 5, sy - L.sr * 5, L.sr * 10, L.sr * 10); ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "lighter";
      const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, W * .7); rg.addColorStop(0, "rgba(255,220,150,.3)"); rg.addColorStop(1, "rgba(255,220,150,0)"); ctx.fillStyle = rg;
      for (let i = 0; i < 11; i++) { const a0 = Math.PI * (1.05 + i * .085) + Math.sin(t * .06 + i) * .02, wa = .01 + .012 * U.nz(i * 2.1 + t * .1), al = .2 + .8 * U.nz(i * 5.3 + t * .15);
        for (const [m, aa] of [[.5, .14], [1.2, .09], [2.4, .05]]) { ctx.globalAlpha = al * aa; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a0 - wa * m) * W, sy + Math.sin(a0 - wa * m) * W); ctx.lineTo(sx + Math.cos(a0 + wa * m) * W, sy + Math.sin(a0 + wa * m) * W); ctx.closePath(); ctx.fill(); } }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(L.far, off(2) - OF, 0, W * 1.1, H);
      dessinerAigle(ctx, t);
      const mo = off(4);
      ctx.drawImage(L.mid, mo - OF, 0, W * 1.1, H);
      ctx.globalCompositeOperation = "lighter";
      for (const sm of summits) for (const p of sm.parts) { if (!calme) p.a += dt; if (p.a > p.life) { p.a -= p.life; p.dy = Math.random() - .5; }
        const k = p.a / p.life, X = sm.x + mo - k * H * .26 * vent, Y = sm.y + H * .004 - Math.sin(k * 2.2) * H * .025 + k * k * H * .05 + p.dy * k * H * .03, r = H * (.007 + k * .045) * p.sz;
        ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.3)) * .3; U.dessinerHalo(ctx, U.halo("#FFE2B8"), X, Y, r * 1.6, r); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      const m1 = -((t * W * .004) % L.merW) + off(5), m2 = -((t * W * .007) % L.merW) + off(7);
      ctx.drawImage(L.mer1, m1, MER - H * .07, L.merW, H * .24); ctx.drawImage(L.mer1, m1 + L.merW, MER - H * .07, L.merW, H * .24);
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .4; U.dessinerHalo(ctx, U.halo("#FFD890"), sx, MER, W * .4, H * .07); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(L.mer2, m2, MER + H * .02, L.merW, H * .3); ctx.drawImage(L.mer2, m2 + L.merW, MER + H * .02, L.merW, H * .3);
      for (const p of dust) { if (!calme) { p.x -= p.v * vent * (p.z + .3); p.y += Math.sin(t * .5 + p.p) * .08; if (p.x < -4) p.x = W + 4; }
        const v = Math.sin(t * p.s + p.p), near = 1 - U.clamp(Math.hypot(p.x - sx, p.y - sy) / (W * .6), 0, 1), X = p.x + px * p.z * 8;
        if (v > .7) U.scintille(ctx, X, p.y, .8 + (v - .7) * (4 + near * 8) * (p.z + .4), (v - .7) * 3.3 * (.4 + near), near > .3 ? "rgba(255,226,160,1)" : "rgba(255,246,236,1)");
        else { ctx.fillStyle = `rgba(255,240,220,${.1 + near * .22})`; ctx.fillRect(X, p.y, .9, .9); } }
      const fo = off(16);
      ctx.drawImage(L.fore, fo - W * .08, 0, W * 1.16, H);
      if (drapeau) { const d = drapeau, X = d.x + fo, n = 14, ext = Math.min(1.15, .55 + vent * .6);
        const pt = (k, e) => { const wv = Math.sin(t * 5 - k * 5) * d.h * .15 * k + Math.sin(t * 3.1 - k * 3) * d.h * .06 * k; return [X + k * d.w * ext, d.y + e * d.h + wv + k * d.h * .06 * (1.2 - ext)]; };
        ctx.beginPath(); for (let i = 0; i <= n; i++) { const p = pt(i / n, 0); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } for (let i = n; i >= 0; i--) { const p = pt(i / n, 1); ctx.lineTo(p[0], p[1]); } ctx.closePath();
        const g = ctx.createLinearGradient(X, d.y, X + d.w, d.y); g.addColorStop(0, "#C8942E"); g.addColorStop(.5, "#F4CC5E"); g.addColorStop(1, "#D8A23C"); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip(); for (let i = 1; i < n; i++) { const a = pt(i / n, 0), b = pt(i / n, 1), sh = Math.cos(t * 5 - i / n * 5); ctx.strokeStyle = sh > 0 ? `rgba(255,246,200,${sh * .3})` : `rgba(90,50,10,${-sh * .28})`; ctx.lineWidth = d.w / n * 1.3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } ctx.restore();
        const c = pt(.42, .5); ctx.fillStyle = "rgba(255,250,232,.92)"; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? d.h * .1 : d.h * .24; ctx.lineTo(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
      for (const s of glints) { const v = Math.sin(t * s.s + s.p); if (v < .82) continue; U.scintille(ctx, s.x + fo, s.y, 1 + (v - .82) * 14, (v - .82) * 5, "rgba(255,240,210,1)"); }
      U.dessinerNeige(ctx, flakes, t, W, H, -vent, px, calme, (X, Y) => { const dd = Math.hypot(X - sx, Y - sy), r = H * .6; if (dd < r) { const k = 1 - dd / r; return ["255," + Math.round(255 - 30 * k) + "," + Math.round(255 - 90 * k), 1 + k * 2]; } return null; });
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(20,8,30,.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw };
  };
})();
