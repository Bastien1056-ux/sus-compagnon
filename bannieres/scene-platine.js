/*
 * Banniere de rang PLATINE : glacier bleu et brume (niveau de realisation superieur).
 * Aube froide turquoise, soleil voile, montagnes a facettes encadrant une langue glaciaire (crevasses en arcs,
 * moraines), front de glace en seracs translucides (faces turquoise, fentes qui luisent de l'interieur,
 * caustiques de lumiere qui ondulent dans la glace), fjord aux eaux sombres avec reflet ondule, icebergs qui
 * tanguent (partie immergee visible par transparence), velage : un bloc se detache, tombe, gerbe d'eau,
 * ondes et nuage de brume ; nappes de brume sur plusieurs plans, rayons de soleil, phoque sur un floe qui
 * releve la tete, sternes arctiques, poussiere de diamant, rochers givres au premier plan.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes.platine = function (U) {
    let W, H, D, tel, R, WL, SX, SY;
    let L = {}, flakes = [], dust = [], bergs = [], mist = [], fentes = [], chute = null, splash = [], ondes = [], terns = null, phoque = null, glints = [];
    let nextChute = 6, nextTerns = 5, vent = 0;

    const trace = (x, pts, deja) => pts.forEach((p, i) => (i || deja) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
    function brisee(a, b, rough, prof) {
      if (prof <= 0) return [a, b];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, d = (R() - .5) * l * rough;
      const m = [mx + nx * d, my + ny * d]; return brisee(a, m, rough, prof - 1).slice(0, -1).concat(brisee(m, b, rough, prof - 1));
    }
    function pic(x, cx, base, h, wl, wr, o) {
      const Sm = [cx, base - h], BL = [cx - wl, base + 2], BR = [cx + wr, base + 2];
      const gauche = brisee(BL, Sm, .2, 5), droite = brisee(Sm, BR, .2, 5), arete = brisee(Sm, [cx + wr * (.12 + R() * .2), base + 2], .16, 5);
      x.save(); x.beginPath(); trace(x, gauche); trace(x, droite.slice(1), true); x.closePath(); x.clip();
      let g = x.createLinearGradient(0, Sm[1], 0, base); g.addColorStop(0, o.omb1); g.addColorStop(1, o.omb2); x.fillStyle = g; x.fillRect(BL[0] - 2, Sm[1] - 2, wl + wr + 4, h + 6);
      x.beginPath(); trace(x, arete); trace(x, droite.slice().reverse(), true); x.closePath(); g = x.createLinearGradient(cx, Sm[1], cx + wr, base); g.addColorStop(0, o.lum1); g.addColorStop(1, o.lum2); x.fillStyle = g; x.fill();
      for (let k = 0; k < 6; k++) { const i = 3 + Math.floor(R() * (arete.length - 8)), p = arete[i], cote = R() < .5 ? -1 : 1, l = (base - p[1]) * (.4 + R() * .5), br = brisee(p, [p[0] + cote * l * (.4 + R() * .5), Math.min(base, p[1] + l)], .2, 3);
        x.strokeStyle = cote > 0 ? U.rgba(o.liser, .35) : U.rgba(o.creux, .45); x.lineWidth = Math.max(.6, h * .006); x.beginPath(); trace(x, br); x.stroke(); }
      const ns = base - h * (1 - o.neige), lim = []; for (let i = 0; i <= 26; i++) { const k = i / 26, X = BL[0] + (wl + wr) * k; lim.push([X, ns + (R() - .5) * h * .16 + Math.sin(k * 19) * h * .04 + (Math.abs(X - cx) / Math.max(wl, wr)) * h * .1]); }
      x.beginPath(); x.moveTo(BL[0] - 2, Sm[1] - 4); x.lineTo(BR[0] + 2, Sm[1] - 4); trace(x, lim.slice().reverse(), true); x.closePath(); x.save(); x.clip();
      g = x.createLinearGradient(0, Sm[1], 0, ns + h * .1); g.addColorStop(0, o.nO1); g.addColorStop(1, o.nO2); x.fillStyle = g; x.fillRect(BL[0] - 2, Sm[1] - 4, wl + wr + 4, h);
      x.beginPath(); trace(x, arete); trace(x, droite.slice().reverse(), true); x.closePath(); g = x.createLinearGradient(cx, Sm[1], cx + wr * .6, ns); g.addColorStop(0, o.nL1); g.addColorStop(1, o.nL2); x.fillStyle = g; x.fill();
      for (let k = 0; k < 12; k++) { const p = lim[1 + Math.floor(R() * 24)], l = h * (.04 + R() * .12); x.fillStyle = p[0] > cx ? o.nL2 : o.nO2; x.beginPath(); x.moveTo(p[0] - l * .14, p[1] - 1); x.lineTo(p[0] + l * .14, p[1] - 1); x.lineTo(p[0] + l * .04, p[1] + l); x.closePath(); x.fill(); }
      x.restore();
      g = x.createLinearGradient(0, base - h * .45, 0, base); g.addColorStop(0, U.rgba(o.brume, 0)); g.addColorStop(1, U.rgba(o.brume, o.brumeA)); x.fillStyle = g; x.fillRect(BL[0] - 2, base - h * .45, wl + wr + 4, h * .45 + 4);
      x.restore();
      x.lineJoin = "round"; x.strokeStyle = U.rgba(o.liser, .85); x.lineWidth = Math.max(.8, h * .007); x.beginPath(); trace(x, droite.slice(0, Math.floor(droite.length * .65))); x.stroke();
    }
    /* bande de brume tuilable */
    function bande(col, a, seed) { const BW = W * 1.6, [bc, bx] = U.mk(BW, H * .16, D), rr = U.rng(seed);
      for (let i = 0; i < 46; i++) { const X = BW * i / 46, r = H * (.03 + .045 * U.fbm(i * .27 + seed)), al = a * (.35 + .65 * U.fbm(i * .19 + seed * 2));
        for (const dc of [-BW, 0, BW]) { bx.save(); bx.translate(X + dc, H * .08 + (rr() - .5) * H * .02); bx.scale(2.8, 1); const g = bx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, U.rgba(col, al)); g.addColorStop(1, U.rgba(col, 0)); bx.fillStyle = g; bx.fillRect(-r, -r, r * 2, r * 2); bx.restore(); } }
      return bc; }
    /* iceberg : sprite emerge + partie immergee */
    function iceberg(w, h) {
      const [c, x] = U.mk(w * 1.6, h * 3.2, D), cx = w * .8, wl = h * 1.05;
      // partie immergee (plus large, translucide)
      const sous = brisee([cx - w * .7, wl], [cx + w * .72, wl], .08, 3).concat([[cx + w * .55, wl + h * 1.3], [cx + w * .1, wl + h * 1.9], [cx - w * .45, wl + h * 1.5]]);
      x.beginPath(); trace(x, sous); x.closePath(); let g = x.createLinearGradient(0, wl, 0, wl + h * 1.9); g.addColorStop(0, "rgba(120,230,228,.45)"); g.addColorStop(1, "rgba(40,140,160,0)"); x.fillStyle = g; x.fill();
      // partie emergee a facettes
      const top = [[cx - w * .5, wl], [cx - w * .42, wl - h * .55], [cx - w * .15, wl - h * .82], [cx + w * .08, wl - h * 1.0], [cx + w * .32, wl - h * .62], [cx + w * .5, wl - h * .4], [cx + w * .55, wl]];
      x.beginPath(); trace(x, top); x.closePath(); g = x.createLinearGradient(cx - w * .5, 0, cx + w * .55, 0); g.addColorStop(0, "#5FC2CC"); g.addColorStop(.45, "#BFF0F0"); g.addColorStop(1, "#F2FFFF"); x.fillStyle = g; x.fill();
      x.fillStyle = "rgba(20,110,130,.35)"; x.beginPath(); x.moveTo(top[1][0], top[1][1]); x.lineTo(top[3][0], top[3][1]); x.lineTo(cx - w * .05, wl); x.lineTo(top[0][0], top[0][1]); x.closePath(); x.fill();
      x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.moveTo(top[2][0], top[2][1]); x.lineTo(top[3][0], top[3][1]); x.lineTo(top[4][0], top[4][1]); x.lineTo(top[3][0] - w * .05, top[3][1] + h * .15); x.closePath(); x.fill();
      x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 1; x.beginPath(); x.moveTo(cx - w * .52, wl - .5); x.lineTo(cx + w * .57, wl - .5); x.stroke();
      return { c, w: w * 1.6, h: h * 3.2, wl, cx };
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(5113);
      WL = H * (tel ? .8 : .76); SX = W * (tel ? .84 : .9); SY = H * (tel ? .14 : .15);
      flakes = []; dust = []; bergs = []; fentes = []; splash = []; ondes = []; glints = []; chute = null; terns = null;
      /* ciel d'aube froide */
      let [c, x] = U.mk(W, WL + 2, D), g = x.createLinearGradient(0, 0, 0, WL);
      g.addColorStop(0, "#081A2E"); g.addColorStop(.3, "#163E58"); g.addColorStop(.6, "#4C8E9E"); g.addColorStop(.85, "#A8D8D2"); g.addColorStop(1, "#E2F4EC"); x.fillStyle = g; x.fillRect(0, 0, W, WL + 2);
      g = x.createRadialGradient(SX, SY, 0, SX, SY, W * .45); g.addColorStop(0, "rgba(255,250,228,.9)"); g.addColorStop(.08, "rgba(240,250,230,.45)"); g.addColorStop(.35, "rgba(170,230,220,.15)"); g.addColorStop(1, "rgba(170,230,220,0)"); x.fillStyle = g; x.fillRect(0, 0, W, WL);
      U.dessinerHalo(x, U.halo("#FFFBEA", 1), SX, SY, H * .05);
      for (let k = 0; k < 7; k++) { const cy = H * (.06 + R() * .26), cx = R() * W, len = W * (.25 + R() * .4), th = H * (.006 + R() * .01);
        for (let i = 0; i < 20; i++) { const X = cx + len * (i / 19 - .5), rr = len * .09 * (1 - Math.pow(Math.abs(i / 19 - .5) * 2, 2) * .8); x.save(); x.translate(X, cy + (U.fbm(i * .3 + k) - .5) * th * 2); x.scale(1, th / rr * 1.5);
          const gg = x.createRadialGradient(0, rr * .2, 0, 0, 0, rr); gg.addColorStop(0, "rgba(210,240,236,.32)"); gg.addColorStop(1, "rgba(210,240,236,0)"); x.fillStyle = gg; x.beginPath(); x.arc(0, 0, rr, 0, 7); x.fill(); x.restore(); } }
      L.sky = c;
      L.stars = []; for (let i = 0; i < 60; i++) { const y = Math.pow(R(), 2) * H * .28; L.stars.push({ x: R() * W, y, r: R() * .9 + .2, p: R() * 6, s: .4 + R() * 1.6, a: (1 - y / (H * .28)) * .8 * (Math.abs(R() * W - SX) > W * .2 ? 1 : .3) }); }
      /* montagnes qui encadrent la vallee glaciaire */
      const PW = W * 1.1, OF = W * .05, base = H * (tel ? .62 : .58);
      const loin = { omb1: "#5E8A9A", omb2: "#7EA8B0", lum1: "#CDE8E6", lum2: "#A8CCCC", liser: "#F4FFFC", creux: "#4C7486", neige: .55, nO1: "#C4DCE2", nO2: "#A8C6D0", nL1: "#FFFFFF", nL2: "#DCF0EE", brume: "#C8E8E2", brumeA: .85 };
      const pres = { omb1: "#1E3646", omb2: "#2A4A58", lum1: "#8EB8BE", lum2: "#4E7A86", liser: "#E8FFFC", creux: "#0E2230", neige: .5, nO1: "#9EBCCC", nO2: "#7C9CB0", nL1: "#FFFFFF", nL2: "#CDEAEA", brume: "#9ED0D0", brumeA: .7 };
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      (tel ? [[.5, .16, .16, .14], [.3, .12, .12, .1], [.7, .13, .12, .12]] : [[.45, .2, .12, .1], [.34, .14, .1, .08], [.56, .15, .09, .1], [.2, .1, .1, .1], [.9, .12, .1, .1]]).forEach(([k, hh, wl, wr]) => pic(x, W * k, base - H * .03, H * hh, W * wl, W * wr, loin));
      L.far = c;
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      (tel ? [[.08, .34, .2, .16], [.92, .38, .16, .22]] : [[.08, .4, .14, .14], [.27, .28, .1, .1], [.68, .3, .1, .1], [.9, .44, .14, .16]]).forEach(([k, hh, wl, wr]) => pic(x, W * k, base + H * .03, H * hh, W * wl, W * wr, pres));
      L.mid = c;
      /* langue glaciaire : du fond de la vallee jusqu'au front */
      const CT = WL - H * (tel ? .11 : .13);
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      const vx = W * (tel ? .5 : .45), vy = base - H * .06, vw = W * .05;
      const bordG = brisee([vx - vw, vy], [-W * .06, CT + H * .02], .05, 5), bordD = brisee([vx + vw, vy], [W * 1.06, CT + H * .02], .05, 5);
      x.beginPath(); trace(x, bordG); trace(x, bordD.slice().reverse(), true); x.closePath();
      g = x.createLinearGradient(0, vy, 0, CT); g.addColorStop(0, "#CFE6EC"); g.addColorStop(.5, "#E6F6F8"); g.addColorStop(1, "#F4FCFC"); x.fillStyle = g; x.fill();
      x.save(); x.clip();
      // crevasses transverses en arcs (ogives), de plus en plus larges vers l'avant
      for (let i = 0; i < 22; i++) { const k = Math.pow(i / 22, 1.5), y = U.lerp(vy, CT, k), half = U.lerp(vw, W * .62, k), cx = U.lerp(vx, W * .5, k);
        const bow = H * (.006 + k * .03), wd = 1 + k * H * .006;
        x.strokeStyle = `rgba(20,96,128,${.25 + k * .35})`; x.lineWidth = wd; x.beginPath();
        const segs = 3 + Math.floor(R() * 3); for (let s = 0; s < segs; s++) { const a = -1 + (s + R() * .3) * 2 / segs, b = a + 2 / segs * (.5 + R() * .4); x.moveTo(cx + half * a, y + bow * (1 - a * a)); x.quadraticCurveTo(cx + half * (a + b) / 2, y + bow * (1 - ((a + b) / 2) ** 2) + bow * .4, cx + half * b, y + bow * (1 - b * b)); }
        x.stroke(); x.strokeStyle = `rgba(255,255,255,${.4 + k * .3})`; x.lineWidth = Math.max(.6, wd * .5); x.save(); x.translate(0, -wd * .9); x.stroke(); x.restore(); }
      // moraines laterales et mediane
      [[-1, .9], [1, .9], [0, .5]].forEach(([s, al]) => { x.strokeStyle = `rgba(40,50,60,${al * .35})`; x.lineWidth = H * .006; x.beginPath();
        for (let i = 0; i <= 30; i++) { const k = i / 30, y = U.lerp(vy, CT + H * .02, Math.pow(k, 1.2)), half = U.lerp(vw, W * .62, Math.pow(k, 1.2)) * (s ? .86 : 0), cx = U.lerp(vx, W * .5, Math.pow(k, 1.2)) + s * half + (U.fbm(k * 5 + s) - .5) * W * .01; i ? x.lineTo(cx, y) : x.moveTo(cx, y); } x.stroke(); });
      g = x.createLinearGradient(0, vy, 0, vy + H * .1); g.addColorStop(0, "rgba(170,210,215,.7)"); g.addColorStop(1, "rgba(170,210,215,0)"); x.fillStyle = g; x.fillRect(-OF, vy - 4, PW, H * .12);
      x.restore();
      L.glacier = c;
      /* front de glace : blocs de seracs anguleux a facettes */
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      const cliff = new Path2D(), cols = [], blocs = [];
      let X = -W * .06;
      while (X < W * 1.06) {
        const k = X / W, bw = W * (.03 + R() * .055), tall = (k < .22 || k > .62) ? 1 : .5;
        const base = CT - H * (.01 + R() * .06) * tall - (k > .62 ? H * .035 : 0);
        // sommet casse : 3 a 4 points, souvent incline
        const tilt = (R() - .5) * H * .05 * tall, nb = 2 + Math.floor(R() * 2), top = [[X, base + tilt * .5 + H * .01 * R()]];
        for (let i = 1; i <= nb; i++) { const u = i / (nb + 1); top.push([X + bw * (u + (R() - .5) * .15), base - tilt * (u - .5) - H * (.005 + R() * .035) * tall]); }
        top.push([X + bw, base - tilt * .5 + H * .01 * R()]);
        blocs.push({ x0: X, x1: X + bw, top }); cols.push({ x0: X, x1: X + bw, top: Math.min(...top.map(p => p[1])) });
        X += bw * (.94 + R() * .04);
      }
      L.cols = cols;
      cliff.moveTo(blocs[0].x0, WL + 2); blocs.forEach(b => b.top.forEach(p => cliff.lineTo(p[0], p[1]))); cliff.lineTo(blocs[blocs.length - 1].x1, WL + 2); cliff.closePath();
      const FACE = ["#1C6C84", "#3E9CB0", "#86D2DA", "#D8F6F6"];
      x.save(); x.clip(cliff);
      blocs.forEach((b, bi) => {
        // facettes : chaque sommet descend jusqu'a l'eau en une arete un peu oblique
        const ar = b.top.map((p, i) => [p, [p[0] + (R() - .5) * (b.x1 - b.x0) * .3 + (i === 0 ? 0 : i === b.top.length - 1 ? 0 : 0), WL + 2]]);
        for (let i = 0; i < ar.length - 1; i++) {
          const a = ar[i], bb = ar[i + 1], dx = bb[0][0] - a[0][0], dy = bb[0][1] - a[0][1];
          // orientation : pente descendante vers la droite = face au soleil (plus claire)
          let lvl = 1 + (dy > 0 ? 1 : 0) + (i === ar.length - 2 ? 1 : 0) - (i === 0 ? 1 : 0); lvl = U.clamp(lvl + (R() < .2 ? -1 : 0), 0, 3);
          const g2 = x.createLinearGradient(0, Math.min(a[0][1], bb[0][1]), 0, WL); g2.addColorStop(0, FACE[lvl]); g2.addColorStop(.7, FACE[Math.max(0, lvl - 1)]); g2.addColorStop(1, "#0E4A60");
          x.fillStyle = g2; x.beginPath(); x.moveTo(a[0][0], a[0][1]); x.lineTo(bb[0][0], bb[0][1]); x.lineTo(bb[1][0], bb[1][1]); x.lineTo(a[1][0], a[1][1]); x.closePath(); x.fill();
          // striures verticales et couches
          x.save(); x.clip(); const fw = Math.abs(dx) + 2;
          for (let j = 0; j < 4; j++) { const sx = a[0][0] + fw * R(); x.strokeStyle = R() < .5 ? "rgba(255,255,255,.18)" : "rgba(8,60,80,.22)"; x.lineWidth = .7; x.beginPath(); x.moveTo(sx, a[0][1]); x.lineTo(sx + (R() - .5) * fw * .3, WL); x.stroke(); }
          x.fillStyle = "rgba(255,255,255,.07)"; for (let j = 0; j < 3; j++) x.fillRect(a[0][0] - 2, U.lerp(a[0][1], WL, .3 + j * .2 + R() * .05), fw + 4, 1 + R() * 1.5);
          // fissures en zigzag
          if (R() < .4) { const p0 = [a[0][0] + fw * (.3 + R() * .4), U.lerp(a[0][1], WL, .1 + R() * .2)], fz = brisee(p0, [p0[0] + (R() - .5) * fw * .4, U.lerp(a[0][1], WL, .6 + R() * .3)], .3, 3);
            x.strokeStyle = "rgba(6,44,64,.55)"; x.lineWidth = 1; x.beginPath(); trace(x, fz); x.stroke(); x.strokeStyle = "rgba(220,255,255,.35)"; x.beginPath(); trace(x, fz.map(p => [p[0] + 1, p[1]])); x.stroke(); }
          x.restore();
          // arete claire entre deux facettes
          x.strokeStyle = lvl >= 2 ? "rgba(240,255,255,.55)" : "rgba(10,60,80,.35)"; x.lineWidth = .8; x.beginPath(); x.moveTo(bb[0][0], bb[0][1]); x.lineTo(bb[1][0], bb[1][1]); x.stroke();
        }
        // fente profonde entre deux blocs (lueur interieure)
        if (bi && R() < .6) { const fx = b.x0, fy = b.top[0][1] + H * .01, fw2 = (b.x1 - b.x0) * .12; const fg = x.createLinearGradient(fx - fw2, 0, fx + fw2, 0); fg.addColorStop(0, "rgba(6,50,72,0)"); fg.addColorStop(.5, "rgba(4,40,62,.9)"); fg.addColorStop(1, "rgba(6,50,72,0)");
          x.fillStyle = fg; x.beginPath(); x.moveTo(fx - fw2, fy); x.lineTo(fx + fw2, fy); x.lineTo(fx + fw2 * .4, WL); x.lineTo(fx - fw2 * .4, WL); x.closePath(); x.fill(); fentes.push({ x: fx, y0: fy, ph: R() * 9 }); }
      });
      const gb = x.createLinearGradient(0, CT - H * .1, 0, WL); gb.addColorStop(0, "rgba(10,60,80,0)"); gb.addColorStop(.65, "rgba(10,60,80,.12)"); gb.addColorStop(1, "rgba(4,36,54,.55)"); x.fillStyle = gb; x.fillRect(-OF, CT - H * .14, PW, WL - CT + H * .17);
      x.restore();
      // neige sur les sommets des blocs (suit les aretes)
      blocs.forEach(b => { x.fillStyle = "#F6FEFF"; x.beginPath(); b.top.forEach((p, i) => i ? x.lineTo(p[0], p[1] - H * .004) : x.moveTo(p[0], p[1] - H * .004));
        for (let i = b.top.length - 1; i >= 0; i--) { const p = b.top[i]; x.lineTo(p[0], p[1] + H * (.006 + R() * .012)); } x.closePath(); x.fill();
        x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = Math.max(.7, H * .002); x.beginPath(); b.top.forEach((p, i) => i ? x.lineTo(p[0], p[1] - H * .004) : x.moveTo(p[0], p[1] - H * .004)); x.stroke(); });
      for (let i = 0; i < 80; i++) { const bx = -W * .05 + R() * W * 1.1, bw = H * (.004 + R() * .012); x.fillStyle = R() < .5 ? "#DFF8F8" : "#9ADCE0"; x.beginPath(); x.ellipse(bx, WL - bw * .2, bw, bw * .45, 0, 0, 7); x.fill(); }
      L.cliff = c; L.cliffPath = cliff;
      /* brume */
      mist = [{ c: bande("#E8FAF6", .7, 3), y: base - H * .02, v: 4, n: 3 }, { c: bande("#DDF4F2", .6, 7), y: CT - H * .01, v: 8, n: 6 }, { c: bande("#E6F8F6", .8, 11), y: WL - H * .015, v: 12, n: 8 }, { c: bande("#D0EEEC", .3, 17), y: WL + H * .1, v: 18, n: 12 }];
      /* icebergs */
      const bl = tel ? [[.18, .86, .07], [.62, .9, .05]] : [[.12, .84, .06], [.36, .9, .045], [.58, .82, .035]];
      bl.forEach(([k, yy, s]) => { const b = iceberg(W * s * 1.4, H * s * 1.1); bergs.push({ ...b, x: W * k, y: H * yy, ph: R() * 6 }); });
      /* phoque sur un floe */
      phoque = { x: W * (tel ? .8 : .83), y: H * (tel ? .94 : .92), s: H * (tel ? .085 : .1), ph: R() * 12 };
      /* premier plan : rochers givres a gauche */
      [c, x] = U.mk(W * 1.16, H, D); x.translate(W * .08, 0);
      const roche = (cx, by, rw, rh) => { const pts = brisee([cx - rw, by], [cx - rw * .3, by - rh], .25, 3).concat(brisee([cx - rw * .3, by - rh], [cx + rw * .4, by - rh * .8], .2, 3).slice(1), brisee([cx + rw * .4, by - rh * .8], [cx + rw, by], .25, 3).slice(1));
        x.beginPath(); trace(x, pts); x.lineTo(cx + rw, H + 2); x.lineTo(cx - rw, H + 2); x.closePath(); let gg = x.createLinearGradient(cx - rw, 0, cx + rw, 0); gg.addColorStop(0, "#0C1A24"); gg.addColorStop(.6, "#1E3442"); gg.addColorStop(1, "#3E6070"); x.fillStyle = gg; x.fill();
        x.save(); x.clip(); x.fillStyle = "rgba(200,240,240,.18)"; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(cx + (R() - .3) * rw, by - rh * R(), rw * .3, rh * .04, -.4, 0, 7); x.fill(); } x.restore();
        x.fillStyle = "#EAF8FA"; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1] - rh * .04); for (let i = pts.length - 1; i >= 0; i--) x.lineTo(pts[i][0], pts[i][1] + rh * (.05 + .06 * U.fbm(i * .4))); x.closePath(); x.fill();
        for (let i = 0; i < 7; i++) { const p = pts[Math.floor(pts.length * (.15 + R() * .7))], l = rh * (.06 + R() * .14), gw = Math.max(.8, rh * .02); gg = x.createLinearGradient(0, p[1], 0, p[1] + l); gg.addColorStop(0, "rgba(230,250,255,.95)"); gg.addColorStop(1, "rgba(160,230,240,.1)"); x.fillStyle = gg; x.beginPath(); x.moveTo(p[0] - gw, p[1] + rh * .06); x.lineTo(p[0] + gw, p[1] + rh * .06); x.lineTo(p[0], p[1] + rh * .06 + l); x.closePath(); x.fill(); }
        for (let i = 0; i < 10; i++) { const p = pts[Math.floor(R() * pts.length)]; glints.push({ x: p[0], y: p[1], p: R() * 9, s: 1 + R() * 2.5 }); } };
      if (tel) roche(W * .04, H * 1.02, W * .14, H * .16); else { roche(W * .02, H * 1.03, W * .1, H * .2); roche(W * .16, H * 1.02, W * .06, H * .09); }
      L.fore = c;
      for (let i = 0; i < (tel ? 50 : 90); i++) dust.push({ x: R() * W, y: R() * H * .9, z: R(), p: R() * 9, s: 1 + R() * 3, v: .05 + R() * .2 });
      flakes = U.neige(R, W, H, tel ? [40, 14, 3] : [70, 26, 5]);
      L.CT = CT;
    }

    function dessinerPhoque(ctx, ox, t) {
      const p = phoque, s = p.s, bob = Math.sin(t * .6 + p.ph) * s * .04, X = p.x + ox, Y = p.y + bob;
      // floe
      ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(t * .5 + p.ph) * .015);
      ctx.fillStyle = "rgba(120,220,220,.3)"; ctx.beginPath(); ctx.ellipse(0, s * .14, s * 1.6, s * .2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#7CCFD6"; ctx.beginPath(); ctx.moveTo(-s * 1.4, 0); ctx.lineTo(s * 1.45, -s * .02); ctx.lineTo(s * 1.38, s * .1); ctx.lineTo(-s * 1.32, s * .12); ctx.closePath(); ctx.fill();
      const fg = ctx.createLinearGradient(0, -s * .2, 0, 0); fg.addColorStop(0, "#FFFFFF"); fg.addColorStop(1, "#D4F2F4"); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-s * 1.42, 0); ctx.quadraticCurveTo(-s * .5, -s * .14, s * .4, -s * .1); ctx.quadraticCurveTo(s * 1.2, -s * .12, s * 1.46, -s * .02); ctx.closePath(); ctx.fill();
      // phoque : releve la tete de temps en temps
      const cyc = (t + p.ph) % 12, up = cyc < 7 ? 0 : cyc < 8 ? U.ease(cyc - 7) : cyc < 10.5 ? 1 : cyc < 11.5 ? 1 - U.ease(cyc - 10.5) : 0;
      const look = up > .9 ? Math.sin((cyc - 8) * 1.5) * .15 : 0;
      ctx.fillStyle = "rgba(20,60,80,.35)"; ctx.beginPath(); ctx.ellipse(-s * .05, -s * .07, s * .7, s * .06, 0, 0, 7); ctx.fill();
      const bg = ctx.createLinearGradient(0, -s * .45, 0, -s * .05); bg.addColorStop(0, "#5C6A74"); bg.addColorStop(1, "#9AA8AE"); ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(s * .7, -s * .1); ctx.bezierCurveTo(s * .5, -s * .02, -s * .4, -s * .02, -s * .7, -s * .12); ctx.lineTo(-s * .85, -s * .24); ctx.lineTo(-s * .62, -s * .2);
      ctx.bezierCurveTo(-s * .3, -s * .42, s * .25, -s * .44, s * .5, -s * .28 - up * s * .05); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(40,50,58,.35)"; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-s * .4 + i * s * .1, -s * .3 + Math.sin(i * 2) * s * .05, s * .018, 0, 7); ctx.fill(); }
      ctx.save(); ctx.translate(s * .52, -s * .27); ctx.rotate(-up * .7 + look); ctx.fillStyle = "#6C7A84"; ctx.beginPath(); ctx.ellipse(s * .12, 0, s * .17, s * .12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#1A1C22"; ctx.beginPath(); ctx.arc(s * .16, -s * .03, s * .03, 0, 7); ctx.arc(s * .27, s * .01, s * .022, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s * .155, -s * .04, s * .009, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(230,240,240,.6)"; ctx.lineWidth = .5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s * .27, s * .03); ctx.lineTo(s * .38, s * (.0 + i * .03)); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = "#56646E"; ctx.beginPath(); ctx.ellipse(s * .2, -s * .08, s * .12, s * .04, .5, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(220,250,255,.6)"; ctx.lineWidth = Math.max(.6, s * .015); ctx.beginPath(); ctx.moveTo(-s * .5, -s * .33); ctx.bezierCurveTo(-s * .2, -s * .43, s * .2, -s * .43, s * .45, -s * .3); ctx.stroke();
      ctx.restore();
    }

    function draw(ctx, t, dt, px, py, calme) {
      vent = .5 + Math.sin(t * .22) * .3 + U.nz(t * .4) * .3;
      const off = n => px * n + Math.sin(t * .05) * n * .3, OF = W * .05, CT = L.CT;
      ctx.drawImage(L.sky, -px, -py * .4, W, WL + 2);
      for (const s of L.stars) { const a = s.a * (.3 + .6 * (.5 + .5 * Math.sin(t * s.s + s.p))); ctx.fillStyle = `rgba(230,250,250,${a})`; ctx.beginPath(); ctx.arc(s.x - px * 2, s.y - py, s.r * .6, 0, 7); ctx.fill(); }
      const sx = SX - px * 2, sy = SY - py;
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .5 + .1 * Math.sin(t * .5); U.dessinerHalo(ctx, U.halo("#F2FFF4"), sx, sy, H * .3); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      // sternes arctiques
      if (!calme && !terns && t > nextTerns) { terns = { t0: t, dir: Math.random() < .5 ? 1 : -1, y: H * (.14 + Math.random() * .16) }; }
      if (terns) { const k = (t - terns.t0) / 11, bx = terns.dir > 0 ? -W * .1 + k * W * 1.3 : W * 1.1 - k * W * 1.3;
        [[0, 0], [-W * .04, H * .025]].forEach(([dx, dy], i) => { const X = bx + dx * terns.dir, Y = terns.y + dy + Math.sin(t * 2 + i) * H * .008, s = H * .018, f = Math.sin(t * 11 + i * 2);
          ctx.strokeStyle = "rgba(240,250,250,.9)"; ctx.lineWidth = Math.max(.9, s * .16); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(X - s, Y - f * s * .55); ctx.quadraticCurveTo(X - s * .35, Y - s * .25, X, Y); ctx.quadraticCurveTo(X + s * .35, Y - s * .25, X + s, Y - f * s * .55); ctx.stroke();
          ctx.fillStyle = "#1A2028"; ctx.beginPath(); ctx.arc(X + terns.dir * s * .12, Y - s * .03, s * .07, 0, 7); ctx.fill(); });
        if (k > 1.1) { terns = null; nextTerns = t + 14 + Math.random() * 10; } }
      ctx.drawImage(L.far, off(2) - OF, 0, W * 1.1, H);
      const m0 = mist[0]; let mo = -((t * m0.v) % (W * 1.6)) + off(m0.n); ctx.drawImage(m0.c, mo, m0.y - H * .08, W * 1.6, H * .16); ctx.drawImage(m0.c, mo + W * 1.6, m0.y - H * .08, W * 1.6, H * .16);
      ctx.drawImage(L.mid, off(4) - OF, 0, W * 1.1, H);
      ctx.drawImage(L.glacier, off(5) - OF, 0, W * 1.1, H);
      // rayons de soleil dans la brume
      ctx.globalCompositeOperation = "lighter";
      const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, W * .8); rg.addColorStop(0, "rgba(230,255,245,.28)"); rg.addColorStop(1, "rgba(230,255,245,0)"); ctx.fillStyle = rg;
      for (let i = 0; i < 9; i++) { const a0 = Math.PI * (.58 + i * .05) + Math.sin(t * .05 + i) * .02, wa = .02 + .02 * U.nz(i * 3 + t * .08), al = .2 + .8 * U.nz(i * 4.7 + t * .12);
        for (const [m, aa] of [[.5, .12], [1.2, .08], [2.4, .045]]) { ctx.globalAlpha = al * aa; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a0 - wa * m) * W, sy + Math.sin(a0 - wa * m) * W); ctx.lineTo(sx + Math.cos(a0 + wa * m) * W, sy + Math.sin(a0 + wa * m) * W); ctx.closePath(); ctx.fill(); } }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      const m1 = mist[1]; mo = -((t * m1.v) % (W * 1.6)) + off(m1.n); ctx.drawImage(m1.c, mo, m1.y - H * .08, W * 1.6, H * .16); ctx.drawImage(m1.c, mo + W * 1.6, m1.y - H * .08, W * 1.6, H * .16);
      // front de glace + caustiques + fentes qui luisent
      const co = off(7);
      ctx.drawImage(L.cliff, co - OF, 0, W * 1.1, H);
      ctx.save(); ctx.translate(co, 0); ctx.clip(L.cliffPath);
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      for (let i = 0; i < 16; i++) { const y0 = CT - H * .08 + i * (WL - CT + H * .08) / 16, amp = H * (.004 + (i % 4) * .002), f = .02 + (i % 5) * .006, sp = .6 + (i % 3) * .35;
        ctx.strokeStyle = `rgba(200,255,255,${.05 + .05 * Math.sin(t * .7 + i)})`; ctx.lineWidth = 1.2 + (i % 3) * .8; ctx.beginPath();
        for (let X = -OF; X <= W + OF; X += 6) { const y = y0 + Math.sin(X * f + t * sp + i) * amp + Math.sin(X * f * 2.3 - t * sp * 1.3) * amp * .6; X === -OF ? ctx.moveTo(X, y) : ctx.lineTo(X, y); } ctx.stroke(); }
      const sw = ((t * .07) % 1.6 - .3) * W; const sg = ctx.createLinearGradient(sw, 0, sw + W * .15, 0); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(.5, "rgba(220,255,255,.14)"); sg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = sg; ctx.fillRect(-OF, CT - H * .12, W + OF * 2, H * .3);
      for (const f of fentes) { const a = .25 + .2 * Math.sin(t * .9 + f.ph); ctx.globalAlpha = a; U.dessinerHalo(ctx, U.halo("#5FF2F0"), f.x, (f.y0 + WL) / 2, H * .02, (WL - f.y0) * .55); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.restore();
      // velage : un bloc se detache et tombe
      if (!calme && !chute && t > nextChute) { const cands = L.cols.filter(c => (c.x0 / W > .62 || c.x0 / W < .2) && c.x1 - c.x0 > W * .022); const cl = cands[Math.floor(Math.random() * cands.length)];
        if (cl) { const bw = (cl.x1 - cl.x0) * .9, bh = H * (.03 + Math.random() * .025); chute = { x: (cl.x0 + cl.x1) / 2, y: cl.top + bh * .5, w: bw, h: bh, vy: 0, rot: 0, vr: (Math.random() - .5) * 1.2, t0: t, etat: 0 }; } nextChute = t + 12 + Math.random() * 8; }
      if (chute) { const c = chute; if (!calme) { if (c.etat === 0 && t - c.t0 > .6) c.etat = 1; if (c.etat === 1) { c.vy += H * 1.1 * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
          if (c.y > WL) { c.etat = 2; for (let i = 0; i < 40; i++) splash.push({ x: c.x + (Math.random() - .5) * c.w, y: WL, vx: (Math.random() - .5) * H * .4, vy: -H * (.3 + Math.random() * .6), a: 0, r: .6 + Math.random() * 1.8 });
            ondes.push({ x: c.x, a: 0, w: c.w }); mistPuff = { x: c.x, a: 0 }; } } }
        if (c.etat < 2) { ctx.save(); ctx.translate(c.x + co, c.y); ctx.rotate(c.rot); const sh = c.etat === 0 ? Math.sin(t * 60) * H * .001 : 0;
          const gg = ctx.createLinearGradient(-c.w / 2, 0, c.w / 2, 0); gg.addColorStop(0, "#3A9EB0"); gg.addColorStop(.6, "#C4F2F2"); gg.addColorStop(1, "#F2FFFF"); ctx.fillStyle = gg;
          ctx.beginPath(); ctx.moveTo(-c.w / 2 + sh, -c.h / 2); ctx.lineTo(c.w * .3, -c.h * .6); ctx.lineTo(c.w / 2, c.h * .1); ctx.lineTo(c.w * .35, c.h / 2); ctx.lineTo(-c.w * .4, c.h * .45); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#F8FFFF"; ctx.fillRect(-c.w / 2, -c.h * .62, c.w * .8, c.h * .14); ctx.restore(); }
        else if (t - c.t0 > 6) chute = null; }
      // eau du fjord : reflet ondule (copie des lignes au-dessus), teinte, scintillement
      const LH = H - WL, cv = ctx.canvas;
      for (let y = 0; y < LH; y += 2) { const sy2 = WL - y * .9 - 2; if (sy2 < 0) break; const wv = Math.sin(y * .25 + t * 1.5) * (.6 + y * .06) + Math.sin(y * .09 - t * .8) * 1.4; ctx.drawImage(cv, 0, Math.floor(sy2 * D), cv.width, Math.ceil(2 * D), wv, WL + y, W, 2); }
      let g = ctx.createLinearGradient(0, WL, 0, H); g.addColorStop(0, "rgba(10,60,76,.6)"); g.addColorStop(1, "rgba(4,24,36,.9)"); ctx.fillStyle = g; ctx.fillRect(0, WL, W, LH);
      ctx.fillStyle = "rgba(200,245,245,.05)"; for (let i = 0; i < 8; i++) { const y = WL + LH * (.1 + i * .11); ctx.fillRect(0, y + Math.sin(t + i) * 1.5, W, .8); }
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 26; i++) { const k = (i * .618) % 1, y = WL + LH * k * .9 + 2, v = Math.sin(t * (1.5 + k * 3) + i * 2.3); if (v < .4) continue; const X = sx + Math.sin(i * 7.7) * W * .05 * (1 + k * 2) + co * .3, r = (v - .4) * (3 + k * 10); ctx.fillStyle = `rgba(240,255,250,${(v - .4) * 1.2})`; ctx.fillRect(X - r, y, r * 2, 1 + k); }
      ctx.globalCompositeOperation = "source-over";
      const m2 = mist[2]; mo = -((t * m2.v) % (W * 1.6)) + off(m2.n); ctx.drawImage(m2.c, mo, m2.y - H * .08, W * 1.6, H * .16); ctx.drawImage(m2.c, mo + W * 1.6, m2.y - H * .08, W * 1.6, H * .16);
      // gerbe, ondes et brume du velage
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; if (!calme) o.a += dt; if (o.a > 3) { ondes.splice(i, 1); continue; }
        for (let r = 0; r < 3; r++) { const k = o.a - r * .35; if (k <= 0) continue; const rx = o.w * .5 + k * H * .12, ry = rx * .14; ctx.strokeStyle = `rgba(220,255,255,${.5 * (1 - k / 3)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(o.x + co, WL + 2, rx, ry, 0, 0, 7); ctx.stroke(); } }
      if (typeof mistPuff !== "undefined" && mistPuff) { if (!calme) mistPuff.a += dt; const k = mistPuff.a / 3; if (k > 1) mistPuff = null; else { ctx.globalAlpha = .5 * (1 - k); U.dessinerHalo(ctx, U.halo("#F0FFFC"), mistPuff.x + co, WL - H * .03 - k * H * .04, H * (.05 + k * .12), H * (.03 + k * .06)); ctx.globalAlpha = 1; } }
      for (let i = splash.length - 1; i >= 0; i--) { const p = splash[i]; if (!calme) { p.a += dt; p.vy += H * 1.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.y > WL + 2 && p.a > .2) { splash.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(235,255,255,${.9 - p.a * .5})`; ctx.beginPath(); ctx.arc(p.x + co, p.y, p.r, 0, 7); ctx.fill(); }
      // icebergs qui tanguent (+ reflet)
      const bo = off(10);
      for (const b of bergs) { const bob = Math.sin(t * .55 + b.ph) * H * .004, rot = Math.sin(t * .4 + b.ph) * .025, X = b.x + bo, Y = b.y + bob;
        ctx.save(); ctx.translate(X, Y); ctx.rotate(rot); ctx.drawImage(b.c, -b.cx, -b.wl, b.w, b.h); ctx.restore();
        ctx.save(); ctx.globalAlpha = .22; ctx.translate(X, Y); ctx.scale(1, -.6); ctx.beginPath(); ctx.rect(-b.cx, -b.wl, b.w, b.wl); ctx.clip(); ctx.drawImage(b.c, -b.cx, -b.wl, b.w, b.h); ctx.restore();
        ctx.strokeStyle = `rgba(230,255,255,${.35 + .15 * Math.sin(t * 1.3 + b.ph)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(X, Y + 1, b.w * .4, b.w * .03, 0, 0, Math.PI); ctx.stroke(); }
      dessinerPhoque(ctx, off(12), t);
      const m3 = mist[3]; mo = -((t * m3.v) % (W * 1.6)) + off(m3.n); ctx.drawImage(m3.c, mo, m3.y - H * .08, W * 1.6, H * .16); ctx.drawImage(m3.c, mo + W * 1.6, m3.y - H * .08, W * 1.6, H * .16);
      // poussiere de diamant
      for (const p of dust) { if (!calme) { p.x -= p.v * vent * (p.z + .3); p.y += Math.sin(t * .4 + p.p) * .06; if (p.x < -4) p.x = W + 4; }
        const v = Math.sin(t * p.s + p.p), near = 1 - U.clamp(Math.hypot(p.x - sx, p.y - sy) / (W * .6), 0, 1), X = p.x + px * p.z * 8;
        if (v > .72) U.scintille(ctx, X, p.y, .8 + (v - .72) * (4 + near * 8) * (p.z + .4), (v - .72) * 3.4 * (.4 + near), "rgba(230,255,252,1)");
        else { ctx.fillStyle = `rgba(230,255,252,${.08 + near * .2})`; ctx.fillRect(X, p.y, .9, .9); } }
      const fo = off(18); ctx.drawImage(L.fore, fo - W * .08, 0, W * 1.16, H);
      for (const s of glints) { const v = Math.sin(t * s.s + s.p); if (v < .8) continue; U.scintille(ctx, s.x + fo, s.y, 1 + (v - .8) * 14, (v - .8) * 5, "rgba(230,255,255,1)"); }
      U.dessinerNeige(ctx, flakes, t, W, H, -vent * .6, px, calme);
      g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,14,22,.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    let mistPuff = null;
    return { build, draw };
  };
})();
