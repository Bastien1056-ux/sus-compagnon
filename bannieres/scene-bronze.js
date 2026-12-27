/*
 * Banniere de rang BRONZE : foret de sapins au crepuscule.
 * Soleil couchant couleur bronze qui perce entre les arbres (rayons qui bougent lentement),
 * 5 plans de foret qui s'eloignent dans la brume, brume qui derive entre les plans,
 * clairiere enneigee avec longues ombres bleues des sapins, cerf qui broute puis releve la tete,
 * traces de sabots, vol d'oiseaux, paquets de neige qui tombent des branches, tronc couche enneige,
 * neige qui tombe (doree pres du soleil), scintillements.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes.bronze = function (U) {
    let W, H, D, tel, R, HZ, GT, SX, SY;
    let L = {}, flakes = [], glints = [], tips = [], clumps = [], birds = null, cerf = null, mist = [];
    let nextClump = 3, nextBirds = 4, vent = 0;

    /* ---------- sapins ---------- */
    // silhouette simple pour les plans lointains
    function silhouette(x, cx, b, h, col, neige, R) {
      const n = 5 + Math.floor(R() * 2); x.fillStyle = col; x.beginPath(); x.moveTo(cx, b - h);
      for (let i = 1; i <= n; i++) { const k = i / n, w = h * .2 * (.35 + k * .75); x.lineTo(cx + w, b - h + h * k * .92); x.lineTo(cx + w * .35, b - h + h * k * .92 - h * .03); }
      x.lineTo(cx + h * .03, b); x.lineTo(cx - h * .03, b);
      for (let i = n; i >= 1; i--) { const k = i / n, w = h * .2 * (.35 + k * .75); x.lineTo(cx - w * .35, b - h + h * k * .92 - h * .03); x.lineTo(cx - w, b - h + h * k * .92); }
      x.closePath(); x.fill();
      if (neige) { x.fillStyle = neige; for (let i = 1; i <= n; i++) { const k = i / n, w = h * .2 * (.35 + k * .75), y = b - h + h * k * .92 - h * .03;
        x.beginPath(); x.moveTo(cx - w * .7, y + h * .015); x.quadraticCurveTo(cx, y - h * .05, cx + w * .55, y + h * .01); x.lineTo(cx, y - h * .1); x.closePath(); x.fill(); } }
    }
    // sapin detaille : etages de branches tombantes, neige bosselee, liseré de lumiere cote soleil
    function sapin(x, cx, b, h, p, tipsOut) {
      const n = Math.max(6, Math.round(7 + h / (H * .08))), lean = (R() - .5) * h * .02, side = cx < SX ? 1 : -1; // cote eclaire = vers le soleil
      const tg = x.createLinearGradient(cx - h * .03, 0, cx + h * .03, 0); tg.addColorStop(0, p.tronc); tg.addColorStop(1, p.troncC);
      x.fillStyle = tg; x.beginPath(); x.moveTo(cx - h * .028, b + h * .02); x.lineTo(cx - h * .012, b - h * .5); x.lineTo(cx + h * .012, b - h * .5); x.lineTo(cx + h * .028, b + h * .02); x.fill();
      // etages du bas vers le haut : chaque etage superieur recouvre le haut du suivant (jupe de branches)
      for (let i = n - 1; i >= 0; i--) {
        const k = i / (n - 1), w = h * (.07 + .27 * Math.pow(k, .85)) * (.92 + R() * .16), ty = b - h * .1 - h * .82 * (1 - k), sk = h * (.17 + .05 * k), top = ty - sk, c = cx + lean * (1 - k);
        const tipL = [c - w, ty + sk * .1], tipR = [c + w, ty + sk * .1], nb = 3 + Math.floor(w / (H * .025));
        const jupe = () => { x.beginPath(); x.moveTo(c, top);
          x.bezierCurveTo(c - w * .2, top + sk * .3, c - w * .7, ty - sk * .2, tipL[0], tipL[1]);
          for (let j = 1; j <= nb; j++) { const u = j / nb, X = tipL[0] + (tipR[0] - tipL[0]) * u, Y = ty + sk * .1 * (1 - Math.sin(u * Math.PI)) + sk * .04 * Math.sin(u * Math.PI), Xm = X - (tipR[0] - tipL[0]) / nb * .5;
            x.quadraticCurveTo(Xm, Y - sk * .2, X, Y); }
          x.bezierCurveTo(c + w * .7, ty - sk * .2, c + w * .2, top + sk * .3, c, top); x.closePath(); };
        jupe(); const bg = x.createLinearGradient(c - w * side, 0, c + w * side, 0); bg.addColorStop(0, p.bois); bg.addColorStop(.7, p.bois); bg.addColorStop(1, "#3E2C3C"); x.fillStyle = bg; x.fill();
        x.save(); jupe(); x.clip();
        // aiguilles : petits traits vers le bas
        x.strokeStyle = p.aig; x.lineWidth = Math.max(.5, h * .0035);
        for (let j = 0; j < nb * 5; j++) { const uu = R() * 2 - 1, X = c + uu * w * .95, Y = ty - sk * .35 * (1 - Math.abs(uu)) + R() * sk * .35; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + uu * h * .012, Y + h * .018); x.stroke(); }
        // ombre sous la neige de l'etage du dessus
        x.fillStyle = "rgba(0,0,0,.28)"; x.fillRect(c - w, top, w * 2, sk * .25);
        x.restore();
        // liseré chaud cote soleil
        x.strokeStyle = p.rim; x.lineWidth = Math.max(.7, h * .0035); x.beginPath();
        if (side > 0) { x.moveTo(c + w * .25, top + sk * .4); x.bezierCurveTo(c + w * .55, ty - sk * .2, c + w * .8, ty - sk * .05, tipR[0], tipR[1]); }
        else { x.moveTo(c - w * .25, top + sk * .4); x.bezierCurveTo(c - w * .55, ty - sk * .2, c - w * .8, ty - sk * .05, tipL[0], tipL[1]); }
        x.stroke();
        // neige posee sur le dessus de l'etage, bord inferieur festonne
        const sg = x.createLinearGradient(c - w, 0, c + w, 0);
        if (side > 0) { sg.addColorStop(0, p.neigeO); sg.addColorStop(.5, p.neige); sg.addColorStop(1, p.neigeC); } else { sg.addColorStop(0, p.neigeC); sg.addColorStop(.5, p.neige); sg.addColorStop(1, p.neigeO); }
        x.fillStyle = sg; x.beginPath();
        const yl = ty - sk * .12, yr = ty - sk * .15;
        x.moveTo(c - w * .82, yl); x.bezierCurveTo(c - w * .55, ty - sk * .45, c - w * .2, top + sk * .2, c, top + sk * .04);
        x.bezierCurveTo(c + w * .2, top + sk * .2, c + w * .55, ty - sk * .45, c + w * .8, yr);
        const nd = 4 + Math.floor(w / (H * .03));
        for (let j = 1; j <= nd; j++) { const u = j / nd, X = U.lerp(c + w * .8, c - w * .82, u), Y = U.lerp(yr, yl, u) - sk * .22 * Math.sin(u * Math.PI);
          x.quadraticCurveTo(X + w * .9 / nd, Y + sk * (.08 + R() * .1), X, Y); }
        x.closePath(); x.fill();
        x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = Math.max(.6, h * .004); x.beginPath(); x.moveTo(c - w * .5, ty - sk * .42); x.bezierCurveTo(c - w * .2, top + sk * .25, c + w * .2, top + sk * .25, c + w * .5, ty - sk * .42); x.stroke();
        if (tipsOut && R() < .6) tipsOut.push(R() < .5 ? tipL : tipR);
      }
      x.fillStyle = p.neige; x.beginPath(); x.ellipse(cx + lean, b - h + h * .05, h * .014, h * .02, 0, 0, 7); x.fill();
    }
    const PAL = (bois, aig, rim, neige, neigeO, neigeC) => ({ bois, aig, rim, neige, neigeO, neigeC, tronc: "#120C14", troncC: "#3A2420" });

    /* ---------- cerf (dessine a chaque image : la tete bouge) ---------- */
    function dessinerCerf(ctx, ox, t, dt, calme) {
      const c = cerf, S2 = c.L, X0 = c.x + ox, Y0 = c.y;
      // cycle : broute (tete basse) puis releve la tete, regarde, souffle de la buee, rebaisse
      const cyc = (t + c.ph) % 15; let up;
      if (cyc < 6) up = 0; else if (cyc < 7.2) up = U.ease((cyc - 6) / 1.2); else if (cyc < 12) up = 1; else if (cyc < 13.2) up = 1 - U.ease((cyc - 12) / 1.2); else up = 0;
      const graze = up < .3 ? Math.sin(t * 6) * .05 * (1 - up / .3) : 0, look = up > .9 ? Math.sin((cyc - 7.2) * .9) * .08 : 0;
      const col = "#1D1220", loin = "#120A15", rim = "rgba(255,206,150,.9)";
      const P = (x, y) => [X0 + x * S2, Y0 + y * S2];
      const path = (pts) => { ctx.beginPath(); ctx.moveTo(...P(...pts[0])); for (let i = 1; i < pts.length - 1; i++) { const a = P(...pts[i]), b = P(...pts[i + 1]); ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.lineTo(...P(...pts[pts.length - 1])); ctx.closePath(); };
      // ombre
      ctx.fillStyle = "rgba(40,38,96,.32)"; ctx.beginPath(); ctx.ellipse(X0 + S2 * .02, Y0 + S2 * .01, S2 * .62, S2 * .06, 0, 0, 7); ctx.fill();
      // pattes du cote lointain (plus sombres, decalees)
      ctx.fillStyle = loin;
      path([[.3, -.5], [.36, -.36], [.42, -.26], [.41, 0], [.36, 0], [.35, -.22], [.3, -.36], [.24, -.48]]);ctx.fill();
      path([[-.22, -.5], [-.2, -.3], [-.21, 0], [-.26, 0], [-.27, -.3], [-.3, -.48]]); ctx.fill();
      // corps + pattes proches (une seule silhouette)
      ctx.fillStyle = col;
      path([[-.36, -.93], [-.1, -.9], [.2, -.92], [.44, -.9], [.53, -.84], [.56, -.72], [.5, -.56], [.45, -.42], [.49, -.3], [.47, 0], [.41, 0], [.41, -.24], [.36, -.38], [.3, -.52],
        [.05, -.5], [-.2, -.52], [-.27, -.45], [-.29, -.25], [-.29, 0], [-.35, 0], [-.36, -.28], [-.38, -.46], [-.49, -.6], [-.52, -.74], [-.46, -.88]]);
      ctx.fill();
      // sabots et queue claire
      ctx.fillStyle = "#0C0710"; [[.44, 0], [-.32, 0]].forEach(([hx]) => { const p = P(hx, -.02); ctx.fillRect(p[0] - S2 * .03, p[1] - S2 * .01, S2 * .06, S2 * .03); });
      ctx.fillStyle = "#EADFD0"; ctx.beginPath(); const tq = P(.54, -.82); ctx.ellipse(tq[0], tq[1], S2 * .03, S2 * .055, -.4, 0, 7); ctx.fill();
      // cou
      const a = U.lerp(2.25, -2.1, up) + graze + look * .5, base = P(-.42, -.82), nl = S2 * U.lerp(.5, .42, up);
      const nx = Math.cos(a), ny = Math.sin(a), pxn = -ny, pyn = nx, hx = base[0] + nx * nl, hy = base[1] + ny * nl;
      ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(base[0] + pxn * S2 * .14, base[1] + pyn * S2 * .14); ctx.quadraticCurveTo(base[0] + nx * nl * .5 + pxn * S2 * .09, base[1] + ny * nl * .5 + pyn * S2 * .09, hx + pxn * S2 * .055, hy + pyn * S2 * .055);
      ctx.lineTo(hx - pxn * S2 * .055, hy - pyn * S2 * .055); ctx.quadraticCurveTo(base[0] + nx * nl * .5 - pxn * S2 * .1, base[1] + ny * nl * .5 - pyn * S2 * .1, base[0] - pxn * S2 * .16, base[1] - pyn * S2 * .16); ctx.closePath(); ctx.fill();
      // tete : repere avance f (museau) / haut h
      const ha = U.lerp(Math.PI / 2 + .45, Math.PI + .3, up) + look, f = [Math.cos(ha), Math.sin(ha)], hv = [-Math.sin(ha), Math.cos(ha)];
      const Q = (lx, ly) => [hx + (f[0] * lx + hv[0] * ly) * S2, hy + (f[1] * lx + hv[1] * ly) * S2];
      const tete = [[-.05, .05], [.04, .085], [.13, .065], [.24, .035], [.3, .005], [.29, -.025], [.22, -.045], [.11, -.06], [0, -.06], [-.06, -.02]];
      ctx.beginPath(); ctx.moveTo(...Q(...tete[0])); for (let i = 1; i < tete.length; i++) { const p0 = Q(...tete[i]), p1 = Q(...tete[(i + 1) % tete.length]); ctx.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); } ctx.closePath(); ctx.fill();
      // oreilles (l'une frissonne de temps en temps)
      const tw = Math.sin(t * 2.3 + c.ph) > .985 ? .05 : 0;
      [[0, 1], [-.03, .7]].forEach(([dx, al]) => { ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(...Q(dx + .01, .06)); ctx.quadraticCurveTo(...Q(dx - .03, .19 + tw), ...Q(dx - .12, .17 + tw)); ctx.quadraticCurveTo(...Q(dx - .06, .1), ...Q(dx - .02, .05)); ctx.fill(); });
      ctx.globalAlpha = 1;
      // bois (deux ramures, la lointaine plus sombre)
      ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineJoin = "round";
      const ramure = (dx, k, al) => { ctx.globalAlpha = al; ctx.lineWidth = Math.max(.9, S2 * .022 * k);
        const B = [[.04, .08], [.03, .19], [-.03, .29], [-.02, .4]];
        ctx.beginPath(); ctx.moveTo(...Q(B[0][0] + dx, B[0][1])); ctx.bezierCurveTo(...Q(B[1][0] + dx, B[1][1] * k), ...Q(B[2][0] + dx, B[2][1] * k), ...Q(B[3][0] + dx, B[3][1] * k)); ctx.stroke();
        ctx.lineWidth = Math.max(.7, S2 * .016 * k);
        [[[.035, .17], [.11, .22]], [[0, .26], [.07, .33]], [[-.03, .33], [-.1, .4]], [[.02, .12], [.08, .12]]].forEach(([p0, p1]) => { ctx.beginPath(); ctx.moveTo(...Q(p0[0] + dx, p0[1] * k)); ctx.lineTo(...Q(p1[0] + dx, p1[1] * k)); ctx.stroke(); });
      };
      ramure(-.035, .85, .75); ramure(0, 1, 1); ctx.globalAlpha = 1;
      // liseré de lumiere (contre-jour) sur le dos, la nuque et la tete
      ctx.strokeStyle = rim; ctx.lineWidth = Math.max(.8, S2 * .016);
      ctx.beginPath(); ctx.moveTo(...P(-.34, -.935)); ctx.quadraticCurveTo(...P(.1, -.93), ...P(.44, -.905)); ctx.quadraticCurveTo(...P(.52, -.86), ...P(.55, -.76)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(base[0] + pxn * S2 * .14 * Math.sign(pyn || 1) * -1 * 0 + nx * 0, base[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(...Q(-.04, .07)); ctx.quadraticCurveTo(...Q(.1, .085), ...Q(.24, .04)); ctx.stroke();
      // buee qui sort du museau quand il a la tete levee
      if (!c.buee) c.buee = [];
      if (!calme && up > .9 && Math.random() < dt * 1.4) { const m = Q(.31, -.01); c.buee.push({ x: m[0] - ox, y: m[1], a: 0, dx: f[0] }); }
      for (let i = c.buee.length - 1; i >= 0; i--) { const b = c.buee[i]; if (!calme) b.a += dt; if (b.a > 1.6) { c.buee.splice(i, 1); continue; } const k = b.a / 1.6, r = S2 * (.03 + k * .14);
        ctx.globalAlpha = .45 * (1 - k); U.dessinerHalo(ctx, U.halo("#F4ECF2"), b.x + ox + b.dx * k * S2 * .25, b.y - k * S2 * .1, r); }
      ctx.globalAlpha = 1;
    }


    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(4021);
      HZ = H * (tel ? .66 : .6); GT = H * (tel ? .74 : .7); SX = W * (tel ? .74 : .845); SY = HZ - H * .015;
      flakes = []; glints = []; tips = []; clumps = []; birds = null; mist = [];
      /* ciel */
      let [c, x] = U.mk(W, GT, D), g = x.createLinearGradient(0, 0, 0, GT);
      g.addColorStop(0, "#151B38"); g.addColorStop(.28, "#2E2E52"); g.addColorStop(.52, "#6A4656"); g.addColorStop(.72, "#C2734E"); g.addColorStop(.86, "#EFA764"); g.addColorStop(1, "#FAD39A");
      x.fillStyle = g; x.fillRect(0, 0, W, GT);
      g = x.createRadialGradient(SX, SY, 0, SX, SY, W * .7); g.addColorStop(0, "rgba(255,226,160,.9)"); g.addColorStop(.12, "rgba(255,190,110,.45)"); g.addColorStop(.4, "rgba(230,130,80,.15)"); g.addColorStop(1, "rgba(230,130,80,0)"); x.fillStyle = g; x.fillRect(0, 0, W, GT);
      // soleil
      const sr = H * .06; U.dessinerHalo(x, U.halo("#FFE7B4"), SX, SY, sr * 4); g = x.createRadialGradient(SX, SY, 0, SX, SY, sr); g.addColorStop(0, "#FFFBEA"); g.addColorStop(.7, "#FFE8B0"); g.addColorStop(1, "rgba(255,214,150,.0)"); x.fillStyle = g; x.beginPath(); x.arc(SX, SY, sr, 0, 7); x.fill();
      // fines bandes de nuages dores
      for (let k = 0; k < 7; k++) { const cy = H * (.16 + R() * .3), cx = R() * W, len = W * (.18 + R() * .3), th = H * (.006 + R() * .008); const warm = U.clamp(cy / (H * .45), 0, 1);
        for (let i = 0; i < 14; i++) { const X = cx + len * (i / 13 - .5), rr = len * .12 * (1 - Math.abs(i / 13 - .5)); x.save(); x.translate(X, cy + Math.sin(i + k) * th); x.scale(1, th / rr * 1.4); const gg = x.createRadialGradient(0, 0, 0, 0, 0, rr); gg.addColorStop(0, U.mix("#7A5A7A", "#FFC890", warm, .35)); gg.addColorStop(1, U.mix("#7A5A7A", "#FFC890", warm, 0)); x.fillStyle = gg; x.beginPath(); x.arc(0, 0, rr, 0, 7); x.fill(); x.restore(); } }
      L.sky = c;
      const stars = []; for (let i = 0; i < 70; i++) { const y = Math.pow(R(), 2) * H * .3; stars.push({ x: R() * W, y, r: R() * .9 + .2, p: R() * 6, s: .5 + R() * 2, a: (1 - y / (H * .3)) * (1 - Math.max(0, 1 - Math.abs(R() * W - SX) / W)) }); } L.stars = stars;
      /* plans de foret, du plus loin au plus proche */
      const PW = W * 1.12, OF = W * .06;
      const plan = (base, hmin, hmax, densite, col, neige, trou, crete) => {
        const [cc, xx] = U.mk(PW, H, D); xx.translate(OF, 0);
        if (crete) { xx.fillStyle = col; xx.beginPath(); xx.moveTo(-OF, H); for (let X = -OF; X <= W + OF; X += 3) xx.lineTo(X, base - H * crete * U.fbm(X / W * 2.5 + base)); xx.lineTo(W + OF, H); xx.closePath(); xx.fill(); }
        for (let X = -OF; X < W + OF; X += densite * (.5 + R())) { if (trou && X > trou[0] && X < trou[1] && R() > trou[2]) continue; const hh = hmin + R() * (hmax - hmin); silhouette(xx, X, base + R() * H * .01 + (crete ? -H * crete * U.fbm(X / W * 2.5 + base) * .6 : 0), hh, col, neige, R); }
        return cc;
      };
      L.p0 = plan(HZ + H * .01, H * .03, H * .05, W * .006, "#B9806E", null, null, .05);
      L.p1 = plan(HZ + H * .04, H * .05, H * .09, W * .01, "#8A5A62", "rgba(230,190,170,.35)", null, .03);
      L.p2 = plan(GT + H * .005, H * .09, H * .15, W * .016, "#5A3E54", "rgba(220,190,190,.45)", tel ? null : [W * .45, W * .8, .6], .0);
      // sol de la clairiere avec longues ombres vers le spectateur
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      const gy = X => GT + Math.sin(X / W * 5) * H * .006 + (U.fbm(X / W * 3) - .5) * H * .015;
      x.beginPath(); x.moveTo(-OF, H); for (let X = -OF; X <= W + OF; X += 3) x.lineTo(X, gy(X)); x.lineTo(W + OF, H); x.closePath();
      g = x.createLinearGradient(0, GT, 0, H); g.addColorStop(0, "#C7A9A8"); g.addColorStop(.35, "#9E91B6"); g.addColorStop(1, "#6C6CA2"); x.fillStyle = g; x.fill();
      x.save(); x.clip();
      g = x.createRadialGradient(SX, GT, 0, SX, GT, W * .55); g.addColorStop(0, "rgba(255,214,160,.75)"); g.addColorStop(.3, "rgba(255,180,130,.3)"); g.addColorStop(1, "rgba(255,180,130,0)");
      x.save(); x.translate(SX, GT); x.scale(1, .35); x.translate(-SX, -GT); x.fillStyle = g; x.fillRect(-OF, GT - W * .6, W + 2 * OF, W * 1.2); x.restore();
      L.ombres = [];
      for (let i = 0; i < 160; i++) { x.fillStyle = R() < .5 ? "rgba(255,255,255,.14)" : "rgba(50,50,110,.1)"; x.fillRect(-OF + R() * PW, GT + R() * (H - GT), 1, 1); }
      x.restore();
      x.strokeStyle = "rgba(255,226,190,.7)"; x.lineWidth = 1; x.beginPath(); for (let X = -OF; X <= W + OF; X += 3) X === -OF ? x.moveTo(X, gy(X) + .5) : x.lineTo(X, gy(X) + .5); x.stroke();
      L.sol = c; L.gy = gy;
      // plan 3 (bord de clairiere) et plan 4 (grands sapins) avec leurs ombres
      const ombre = (xx, bx, by, hh) => { const dx = bx - SX, dy = by - (GT - H * .02), dl = Math.hypot(dx, dy) || 1, len = hh * 2.4, wd = hh * .14;
        const ex = bx + dx / dl * len, ey = by + dy / dl * len, nx = -dy / dl, ny = dx / dl;
        const og = xx.createLinearGradient(bx, by, ex, ey); og.addColorStop(0, "rgba(46,44,100,.62)"); og.addColorStop(1, "rgba(46,44,100,0)"); xx.fillStyle = og;
        xx.beginPath(); xx.moveTo(bx + nx * wd * .4, by + ny * wd * .4); xx.lineTo(ex + nx * wd * 1.4, ey + ny * wd * 1.4); xx.lineTo(ex - nx * wd * 1.4, ey - ny * wd * 1.4); xx.lineTo(bx - nx * wd * .4, by - ny * wd * .4); xx.closePath(); xx.fill(); };
      const p3 = PAL("#2A1F35", "rgba(70,50,80,.5)", "rgba(255,196,140,.75)", "#C9B4C2", "#8E86B0", "#FFD9B4");
      const p4 = PAL("#170F1E", "rgba(50,36,60,.6)", "rgba(255,190,130,.5)", "#CFC0D2", "#8A84B2", "#FFDDB8");
      const arbres = (bmin, bmax, hmin, hmax, pas, trou, pal, tipsOut) => {
        const [cc, xx] = U.mk(PW, H, D); xx.translate(OF, 0); const list = [];
        for (let X = -OF; X < W + OF; X += pas * (.6 + R() * .8)) { if (trou && X > trou[0] && X < trou[1]) continue; list.push([X, bmin + R() * (bmax - bmin), hmin + R() * (hmax - hmin)]); }
        list.sort((a, b) => a[1] - b[1]);
        list.forEach(([X, b, hh]) => ombre(xx, X, b, hh));
        list.forEach(([X, b, hh]) => { xx.globalAlpha = .6; U.dessinerHalo(xx, U.halo("#2A2860"), X, b, hh * .14, hh * .03); xx.globalAlpha = 1; sapin(xx, X, b, hh, pal, tipsOut); });
        return cc;
      };
      L.p3 = arbres(GT + H * .01, GT + H * .04, H * .16, H * .26, W * .045, tel ? [W * .22, W * .78] : [W * .3, W * .86], p3);
      L.p3t = []; L.p4 = arbres(GT + H * .1, GT + H * .16, H * .34, H * .5, W * .07, tel ? [W * .14, W * .86] : [W * .16, W * .9], p4, L.p3t);
      // brume : bandes qui derivent
      const bande = (col, a) => { const BW = W * 1.6, [bc, bx] = U.mk(BW, H * .12, D);
        for (let i = 0; i < 40; i++) { const X = BW * i / 40, rr = H * (.025 + .035 * U.fbm(i * .3 + a * 9)), al = a * (.4 + .6 * U.fbm(i * .21 + a * 3));
          for (const dc of [-BW, 0, BW]) { bx.save(); bx.translate(X + dc, H * .06); bx.scale(2.6, 1); const gg = bx.createRadialGradient(0, 0, 0, 0, 0, rr); gg.addColorStop(0, U.rgba(col, al)); gg.addColorStop(1, U.rgba(col, 0)); bx.fillStyle = gg; bx.fillRect(-rr, -rr, rr * 2, rr * 2); bx.restore(); } }
        return bc; };
      mist = [{ c: bande("#F0B89A", .18), y: HZ - H * .02, v: 4, n: 2 }, { c: bande("#D8A8B0", .16), y: GT - H * .05, v: 7, n: 4 }, { c: bande("#C8B4D8", .12), y: GT + H * .02, v: 11, n: 6 }];
      // premier plan : congere, tronc couche, grands sapins des bords
      [c, x] = U.mk(W * 1.16, H, D); x.translate(W * .08, 0);
      const bank = (x0, x1, yb, amp, seed) => { x.beginPath(); x.moveTo(x0, H + 2); for (let X = x0; X <= x1; X += 2) { const k = (X - x0) / (x1 - x0); x.lineTo(X, yb - amp * Math.sin(k * Math.PI) * (.7 + .3 * U.fbm(k * 4 + seed))); } x.lineTo(x1, H + 2); x.closePath();
        const gg = x.createLinearGradient(0, yb - amp, 0, H); gg.addColorStop(0, "#E2CCCB"); gg.addColorStop(.45, "#A8A0C8"); gg.addColorStop(1, "#6A6AA0"); x.fillStyle = gg; x.fill();
        x.strokeStyle = "rgba(255,232,206,.8)"; x.lineWidth = 1.2; x.beginPath(); for (let X = x0; X <= x1; X += 2) { const k = (X - x0) / (x1 - x0), y = yb - amp * Math.sin(k * Math.PI) * (.7 + .3 * U.fbm(k * 4 + seed)) + .7; X === x0 ? x.moveTo(X, y) : x.lineTo(X, y); } x.stroke();
        for (let i = 0; i < 20; i++) { const k = .05 + R() * .9; glints.push({ x: x0 + (x1 - x0) * k, y: yb - amp * Math.sin(k * Math.PI) * .7 + R() * (H - yb + amp * .3), p: R() * 9, s: .8 + R() * 2.4, z: 2 }); } };
      bank(-W * .1, W * .3, H * 1.0, H * .07, 3); bank(W * .74, W * 1.1, H * 1.0, H * .09, 8);
      // tronc couche, couvert de neige
      const lx = tel ? W * .66 : W * .74, ly = H * .955, ll = tel ? W * .26 : W * .16, lr = H * .028;
      x.save(); x.translate(lx, ly); x.rotate(-.06);
      g = x.createLinearGradient(0, -lr, 0, lr); g.addColorStop(0, "#5A3A2C"); g.addColorStop(.5, "#3A2420"); g.addColorStop(1, "#1A1014"); x.fillStyle = g; x.beginPath(); x.roundRect(-ll / 2, -lr, ll, lr * 2, lr); x.fill();
      x.strokeStyle = "rgba(0,0,0,.3)"; x.lineWidth = 1; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(-ll / 2 + ll * (i + R()) / 6, -lr * .2); x.lineTo(-ll / 2 + ll * (i + R()) / 6 + ll * .05, lr * .5); x.stroke(); }
      x.fillStyle = "#F0E2DE"; x.beginPath(); x.ellipse(-ll / 2, 0, lr * .55, lr, 0, 0, 7); x.fill(); x.strokeStyle = "#B08070"; x.beginPath(); x.ellipse(-ll / 2, 0, lr * .3, lr * .55, 0, 0, 7); x.stroke();
      x.fillStyle = "#EBDCDD"; x.beginPath(); x.moveTo(-ll / 2, -lr * .6); for (let i = 0; i <= 10; i++) x.lineTo(-ll / 2 + ll * i / 10, -lr * (1.25 + .25 * Math.sin(i * 1.7))); x.lineTo(ll / 2, -lr * .5); x.quadraticCurveTo(0, -lr * .75, -ll / 2, -lr * .6); x.fill();
      x.fillStyle = "rgba(255,226,196,.6)"; x.fillRect(-ll * .3, -lr * 1.35, ll * .6, 1.2);
      x.restore();
      const fp = PAL("#0E0914", "rgba(40,28,48,.7)", "rgba(0,0,0,0)", "#D6C8D8", "#8A84B4", "#FFE0BC");
      const bords = tel ? [[-.06, 1.03, .78], [1.06, 1.02, .8]] : [[-.04, 1.04, 1.05], [.06, 1.01, .7], [.95, 1.02, .82], [1.04, 1.05, 1.1]];
      L.ft = []; bords.forEach(([k, b, hh]) => sapin(x, W * k, H * b, H * hh, fp, L.ft));
      L.fore = c;
      // traces de sabots jusqu'au cerf
      const cx = tel ? W * .4 : W * .6, cy = GT + H * (tel ? .07 : .085);
      cerf = { x: cx, y: cy, L: H * (tel ? .11 : .13), ph: R() * 14 };
      [c, x] = U.mk(PW, H, D); x.translate(OF, 0);
      for (let i = 1; i < 16; i++) { const k = i / 16, X = cx + cerf.L * .6 + k * W * .3, Y = cy + k * k * H * .12 + Math.sin(i) * H * .004, s = H * .004 * (1 + k * 1.5);
        x.fillStyle = "rgba(60,54,110,.45)"; x.beginPath(); x.ellipse(X, Y + (i % 2 ? s * 1.5 : -s * 1.5), s, s * .5, 0, 0, 7); x.fill(); }
      L.traces = c;
      for (let i = 0; i < 20; i++) glints.push({ x: R() * W, y: GT + R() * (H - GT) * .8, p: R() * 9, s: .8 + R() * 2.4, z: 1 });
      flakes = U.neige(R, W, H, tel ? [80, 34, 6] : [150, 60, 10]);
    }

    function draw(ctx, t, dt, px, py, calme) {
      vent = Math.sin(t * .2) * .4 + U.nz(t * .35) * .5;
      const off = n => px * n + Math.sin(t * .05) * n * .3, OF = W * .06;
      ctx.drawImage(L.sky, 0, 0, W, GT);
      for (const s of L.stars) { const a = s.a * (.3 + .6 * (.5 + .5 * Math.sin(t * s.s + s.p))); if (a < .03) continue; ctx.fillStyle = `rgba(255,240,226,${a})`; ctx.beginPath(); ctx.arc(s.x - px * 2, s.y - py, s.r * .6, 0, 7); ctx.fill(); }
      // oiseaux
      if (!calme && !birds && t > nextBirds) { const n = 5 + Math.floor(Math.random() * 4), dir = Math.random() < .5 ? 1 : -1; birds = { t0: t, dir, y: H * (.12 + Math.random() * .2), list: [] };
        for (let i = 0; i < n; i++) birds.list.push({ dx: -i * W * .025 * (1 + Math.random() * .3), dy: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * H * .02 + Math.random() * H * .01, ph: Math.random() * 6, s: .8 + Math.random() * .4 }); }
      if (birds) { const k = (t - birds.t0) / 16, bx = birds.dir > 0 ? -W * .1 + k * W * 1.4 : W * 1.1 - k * W * 1.4;
        ctx.strokeStyle = "rgba(30,20,36,.85)"; ctx.lineCap = "round"; ctx.lineJoin = "round";
        for (const b of birds.list) { const X = bx + b.dx * birds.dir, Y = birds.y + b.dy + Math.sin(t * 1.2 + b.ph) * H * .006, s = H * .012 * b.s, f = Math.sin(t * 9 + b.ph);
          ctx.lineWidth = Math.max(.8, s * .18); ctx.beginPath(); ctx.moveTo(X - s, Y - f * s * .6); ctx.quadraticCurveTo(X - s * .4, Y - s * .2 - f * s * .2, X, Y); ctx.quadraticCurveTo(X + s * .4, Y - s * .2 - f * s * .2, X + s, Y - f * s * .6); ctx.stroke(); }
        if (k > 1.1) { birds = null; nextBirds = t + 12 + Math.random() * 10; } }
      ctx.drawImage(L.p0, off(2) - OF, 0, W * 1.12, H);
      // rayons du soleil couchant (derriere les plans proches)
      ctx.globalCompositeOperation = "lighter";
      const rg = ctx.createRadialGradient(SX, SY, 0, SX, SY, W * .65); rg.addColorStop(0, "rgba(255,214,150,.42)"); rg.addColorStop(.3, "rgba(255,190,120,.14)"); rg.addColorStop(1, "rgba(255,190,120,0)"); ctx.fillStyle = rg;
      for (let i = 0; i < 15; i++) { const a0 = Math.PI * (1.03 + i * .067) + Math.sin(t * .07 + i * 1.7) * .025, wa = .012 + .016 * U.nz(i * 3.3 + t * .1), al = .2 + .8 * U.nz(i * 7.1 + t * .16);
        for (const [m, aa] of [[.5, .17], [1.1, .12], [2.2, .07]]) { ctx.globalAlpha = al * aa; ctx.beginPath(); ctx.moveTo(SX, SY); ctx.lineTo(SX + Math.cos(a0 - wa * m) * W, SY + Math.sin(a0 - wa * m) * W); ctx.lineTo(SX + Math.cos(a0 + wa * m) * W, SY + Math.sin(a0 + wa * m) * W); ctx.closePath(); ctx.fill(); } }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      const m0 = mist[0]; let mo = -((t * m0.v) % (W * 1.6)) + off(m0.n); ctx.drawImage(m0.c, mo, m0.y - H * .06, W * 1.6, H * .12); ctx.drawImage(m0.c, mo + W * 1.6, m0.y - H * .06, W * 1.6, H * .12);
      ctx.drawImage(L.p1, off(3) - OF, 0, W * 1.12, H);
      ctx.drawImage(L.p2, off(4) - OF, 0, W * 1.12, H);
      const m1 = mist[1]; mo = -((t * m1.v) % (W * 1.6)) + off(m1.n); ctx.drawImage(m1.c, mo, m1.y - H * .06, W * 1.6, H * .12); ctx.drawImage(m1.c, mo + W * 1.6, m1.y - H * .06, W * 1.6, H * .12);
      const so = off(6); ctx.drawImage(L.sol, so - OF, 0, W * 1.12, H); ctx.drawImage(L.traces, so - OF, 0, W * 1.12, H);
      ctx.drawImage(L.p3, off(7) - OF, 0, W * 1.12, H);
      dessinerCerf(ctx, so, t, dt, calme);
      const m2 = mist[2]; mo = -((t * m2.v) % (W * 1.6)) + off(m2.n); ctx.drawImage(m2.c, mo, m2.y - H * .06, W * 1.6, H * .12); ctx.drawImage(m2.c, mo + W * 1.6, m2.y - H * .06, W * 1.6, H * .12);
      const p4o = off(11); ctx.drawImage(L.p4, p4o - OF, 0, W * 1.12, H);
      const fo = off(18); ctx.drawImage(L.fore, fo - W * .08, 0, W * 1.16, H);
      // paquets de neige qui tombent des branches
      const sources = [].concat(L.p3t.map(p => [p[0], p[1], 11]), L.ft.map(p => [p[0], p[1], 18]));
      if (!calme && t > nextClump && sources.length) { const s = sources[Math.floor(Math.random() * sources.length)]; nextClump = t + 2.5 + Math.random() * 4;
        for (let i = 0; i < 22; i++) clumps.push({ x: s[0] + (Math.random() - .5) * H * .02, y: s[1], vx: (Math.random() - .5) * 14 + vent * 8, vy: Math.random() * 10, a: -Math.random() * .2, n: s[2], r: .5 + Math.random() * 1.6, life: 1.2 + Math.random() * .8 }); }
      for (let i = clumps.length - 1; i >= 0; i--) { const p = clumps[i]; if (!calme) { p.a += dt; if (p.a > 0) { p.vy += 80 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; } }
        if (p.a > p.life || p.y > H + 4) { clumps.splice(i, 1); continue; } if (p.a < 0) continue; const o = off(p.n);
        ctx.fillStyle = `rgba(255,246,240,${.9 * (1 - p.a / p.life)})`; ctx.beginPath(); ctx.arc(p.x + o, p.y, p.r, 0, 7); ctx.fill(); }
      for (const s of glints) { const v = Math.sin(t * s.s + s.p); if (v < .82) continue; U.scintille(ctx, s.x + (s.z === 2 ? fo : so), s.y, (s.z === 2 ? 1 : .6) + (v - .82) * (s.z === 2 ? 14 : 8), (v - .82) * 5, "rgba(255,240,220,1)"); }
      U.dessinerNeige(ctx, flakes, t, W, H, vent, px, calme, (X, Y) => { const dx = X - SX, dy = Y - SY, d = Math.hypot(dx, dy), r = H * .55; if (d < r) { const k = 1 - d / r; return ["255," + Math.round(255 - 40 * k) + "," + Math.round(255 - 100 * k), 1 + k * 1.8]; } return null; });
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(10,4,14,.38)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw };
  };
})();
