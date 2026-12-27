/*
 * Banniere CHAMPION TOP 1 : la salle du Trone de glace — version illustree (image generee par l'utilisateur,
 * images/champion-1-trone.webp, 1869 x 1274, capture avec coins arrondis : on rogne les bords).
 * L'image est posee a droite ; a gauche elle est prolongee par son reflet en miroir (net, sans raccord visible).
 * Animations par-dessus : flammes bleues des torches qui vacillent, verriere qui respire et rayons de lumiere,
 * poussiere d'or dans les rayons, etoiles qui scintillent dans la voute, eclat qui glisse sur la couronne,
 * gemme rouge qui pulse, reflet qui passe sur la visiere, reflets qui ondulent sur le sol de glace, neige fine.
 * Interactions : survol = les torches proches s'embrasent + poussiere d'or derriere le curseur ;
 * clic sur le personnage / la couronne = sacre royal (eclair dore, onde, feu d'artifice, pluie de confettis d'or) ;
 * clic ailleurs = fusee de glace qui eclate en gerbe.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const IMG = { src: "images/champion-1-trone.webp", cx: 22, cy: 18, cw: 1825, ch: 1222 };
  let image = null, pret = false; const attente = [];
  function charger(cb) { if (pret) return cb(); attente.push(cb); if (image) return; image = new Image(); image.onload = () => { pret = true; attente.splice(0).forEach(f => f()); }; image.src = (S.base || "") + IMG.src; }
  // reperes dans l'image (pixels de l'image d'origine)
  const TORCHES = [[135, 385, 60], [630, 612, 28], [940, 632, 32], [1693, 592, 38], [1008, 832, 13], [1495, 832, 13], [688, 832, 11], [455, 728, 9]];
  const FENETRE = [1350, 290, 300], COURONNE = [1262, 600, 62], GEMME = [1255, 598], VISIERE = [1240, 690, 46, 20], SOL_Y = 940;
  const ZONE_ROI = [1110, 530, 1400, 900];

  S.scenes["champion-1"] = function (U) {
    let W, H, D, tel, R, x0, iw, k, ctxRef = null;
    let L = {}, torches = [], poussiere = [], dust = [], fusees = [], gerbes = [], ondes = [], confettis = [], etoiles = [], neige = [];
    let mx = -1e4, my = -1e4, mon = 0, sacre = 0, rebuild = null;
    const P = (ix, iy, o) => [x0 + (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k];
    const PM = (ix, iy, o) => [x0 - (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k]; // meme point dans la partie miroir

    function composer() {
      const [c, x] = U.mk(W, H, D); x.imageSmoothingEnabled = true;
      x.fillStyle = "#081030"; x.fillRect(0, 0, W, H);
      // image nette a droite
      x.drawImage(image, IMG.cx, IMG.cy, IMG.cw, IMG.ch, x0, 0, iw, H);
      // a gauche : la meme image reflechie en miroir (raccord parfait sur le bord), pas de flou
      if (x0 > 0) { const mw = Math.min(x0, iw), sw = mw / k;
        x.save(); x.translate(x0, 0); x.scale(-1, 1); x.drawImage(image, IMG.cx, IMG.cy, sw, IMG.ch, 0, 0, mw, H); x.restore();
        if (x0 > iw) { x.fillStyle = "#081030"; x.fillRect(0, 0, x0 - iw, H); }
        // voile sombre leger sur la partie miroir pour la lisibilite du texte
        const g = x.createLinearGradient(0, 0, x0, 0); g.addColorStop(0, "rgba(4,8,24,.38)"); g.addColorStop(.75, "rgba(4,8,24,.22)"); g.addColorStop(1, "rgba(4,8,24,0)"); x.fillStyle = g; x.fillRect(0, 0, x0, H); }
      L.base = c;
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(424242); ctxRef = ctx;
      iw = H * IMG.cw / IMG.ch; k = iw / IMG.cw;
      x0 = tel ? Math.min(0, W * .84 - (VISIERE[0] - IMG.cx) * k) : Math.max(0, W - iw);
      torches = TORCHES.map(([a, b, r], i) => ({ ix: a, iy: b, r, ph: R() * 9, lum: 1, i, m: false }));
      if (x0 > 0) TORCHES.forEach(([a, b, r], i) => { if (x0 - (a - IMG.cx) * k > -r * k) torches.push({ ix: a, iy: b, r, ph: R() * 9, lum: 1, i, m: true }); });
      poussiere = []; fusees = []; gerbes = []; ondes = []; confettis = [];
      dust = []; for (let i = 0; i < 80; i++) dust.push({ u: R(), v: R(), p: R() * 9, s: .5 + R() * 2, z: R() });
      etoiles = []; for (let i = 0; i < 40; i++) etoiles.push({ ix: 250 + R() * 900, iy: 40 + R() * 300, p: R() * 9, s: .6 + R() * 2 });
      neige = U.neige(R, W, H, tel ? [40, 14, 2] : [70, 24, 4]);
      L.base = null;
      charger(() => { composer(); });
    }
    function fusee(x, y) { fusees.push({ x, y, vx: (Math.random() - .5) * H * .15, vy: -H * (1.1 + Math.random() * .4), cible: Math.max(H * .08, y - H * (.35 + Math.random() * .25)), coul: Math.random() < .5 ? "or" : "glace" }); }
    function eclater(x, y, coul, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = H * (.25 + Math.random() * .55); gerbes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 0, life: 1 + Math.random() * .8, coul: coul === "mix" ? (Math.random() < .5 ? "or" : "glace") : coul, crep: Math.random() < .3 }); } }
    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; return; }
      const dx = x - mx, dy = y - my; mx = x; my = y; mon = 1;
      if (type === "move" && Math.hypot(dx, dy) > 2 && poussiere.length < 150) for (let i = 0; i < 2; i++) poussiere.push({ x, y, vx: -dx * .4 + (Math.random() - .5) * H * .05, vy: -dy * .4 + (Math.random() - .5) * H * .05, a: 0, life: .7 + Math.random() * .6 });
      if (type !== "down") return;
      const a = P(ZONE_ROI[0], ZONE_ROI[1]), b = P(ZONE_ROI[2], ZONE_ROI[3]);
      if (x > a[0] && x < b[0] && y > a[1] && y < b[1]) {
        sacre = 1; const c = P(COURONNE[0], COURONNE[1]); ondes.push({ x: c[0], y: c[1], a: 0 }); eclater(c[0], c[1], "or", 110);
        for (let i = 0; i < 5; i++) setTimeout(() => fusee(W * (.4 + Math.random() * .55), H * .95), i * 220);
        for (let i = 0; i < 120; i++) confettis.push({ x: W * (.3 + Math.random() * .7), y: -Math.random() * H * .5, vx: (Math.random() - .5) * H * .1, vy: H * (.15 + Math.random() * .2), rot: Math.random() * 6, vr: (Math.random() - .5) * 10, a: 0, life: 3 + Math.random() * 2, c: ["#FFD36A", "#FFF2C0", "#E8A93A", "#FF5A6A", "#9FD8FF"][Math.floor(Math.random() * 5)], s: H * (.006 + Math.random() * .008) });
      } else fusee(x, y);
    }

    function draw(ctx, t, dt, px, py, calme) {
      if (!L.base) { if (pret) composer(); else { ctx.fillStyle = "#081030"; ctx.fillRect(0, 0, W, H); return; } }
      const o = px * 4 + Math.sin(t * .05) * 1.2;
      ctx.drawImage(L.base, o - 4, 0, W + 8, H);
      if (!calme) sacre *= Math.pow(.25, dt);
      ctx.globalCompositeOperation = "lighter";
      // verriere qui respire + rayons + poussiere d'or
      const f = P(FENETRE[0], FENETRE[1], o), fr = FENETRE[2] * k;
      ctx.globalAlpha = .18 + .08 * Math.sin(t * .7) + sacre * .3; U.dessinerHalo(ctx, U.halo("#DCEBFF"), f[0], f[1], fr * 1.4); ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) { const a0 = 2.45 + i * .1 + Math.sin(t * .2 + i) * .03, l = H * 1.2, wa = .035 + .02 * Math.sin(t * .5 + i * 2), al = .07 + .05 * U.nz(t * .4 + i * 3);
        const g = ctx.createRadialGradient(f[0], f[1], fr * .3, f[0], f[1], l); g.addColorStop(0, `rgba(230,240,255,${al * 2})`); g.addColorStop(1, "rgba(230,240,255,0)"); ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[0] + Math.cos(a0 - wa) * l, f[1] + Math.sin(a0 - wa) * l); ctx.lineTo(f[0] + Math.cos(a0 + wa) * l, f[1] + Math.sin(a0 + wa) * l); ctx.closePath(); ctx.fill(); }
      for (const d of dust) { if (!calme) { d.v += .0008 * (1 + d.z); d.u += Math.sin(t * .3 + d.p) * .0004; if (d.v > 1) d.v = 0; }
        const p = P(1180 - d.v * 600 + (d.u - .5) * 300, 320 + d.v * 520, o), v = Math.sin(t * d.s + d.p); if (v > .45) U.scintille(ctx, p[0], p[1], .6 + (v - .45) * 4 * (.5 + d.z), (v - .45) * 1.6, "rgba(255,226,160,1)"); }
      for (const e of etoiles) { const v = Math.sin(t * e.s + e.p); if (v < .7) continue; for (const F2 of x0 > 0 ? [P, PM] : [P]) { const p = F2(e.ix, e.iy, o); if (p[0] < -4 || p[0] > W + 4) continue; U.scintille(ctx, p[0], p[1], .8 + (v - .7) * 8, (v - .7) * 3, "rgba(255,236,200,1)"); } }
      // torches : flammes bleues qui vacillent (s'embrasent pres du curseur)
      for (const tc of torches) { const p = (tc.m ? PM : P)(tc.ix, tc.iy, o), r = tc.r * k, near = mon ? U.clamp(1 - Math.hypot(p[0] - mx, p[1] - my) / (H * .28), 0, 1) : 0;
        tc.lum += ((1 + near * 1.2 + sacre * .6) - tc.lum) * .1; const fl = tc.lum * (.8 + .2 * U.nz(t * 7 + tc.ph) + .08 * Math.sin(t * 23 + tc.ph));
        ctx.globalAlpha = .22 * fl; U.dessinerHalo(ctx, U.halo("#4A9CFF"), p[0], p[1], r * 5 * (1 + near * .5)); ctx.globalAlpha = .45 * fl; U.dessinerHalo(ctx, U.halo("#7CC4FF"), p[0], p[1] - r * .2, r * 1.8);
        ctx.globalAlpha = Math.min(1, .55 * fl); U.dessinerHalo(ctx, U.halo("#E8F6FF", 1), p[0], p[1] - r * .1, r * .7);
        // langues de flamme
        for (let j = 0; j < 3; j++) { const sw = Math.sin(t * (8 + j * 2) + tc.ph + j) * r * .35, fh = r * (1.5 + .4 * Math.sin(t * 6 + j + tc.ph)) * (1 + near * .5), fw = r * (.55 - j * .12);
          const g = ctx.createRadialGradient(p[0] + sw, p[1] - fh * .5, 0, p[0], p[1] - fh * .4, fh); g.addColorStop(0, `rgba(210,240,255,${.35 * fl})`); g.addColorStop(1, "rgba(60,140,255,0)"); ctx.fillStyle = g; ctx.globalAlpha = 1;
          ctx.beginPath(); ctx.moveTo(p[0] - fw, p[1] + r * .2); ctx.quadraticCurveTo(p[0] - fw * .8 + sw, p[1] - fh * .5, p[0] + sw * 1.4, p[1] - fh); ctx.quadraticCurveTo(p[0] + fw * .8 + sw, p[1] - fh * .5, p[0] + fw, p[1] + r * .2); ctx.closePath(); ctx.fill(); }
        // etincelles qui montent
        if (!calme && Math.random() < dt * (2 + near * 8) * (r / (40 * k) + .3)) gerbes.push({ x: p[0] + (Math.random() - .5) * r, y: p[1] - r * .5, vx: (Math.random() - .5) * H * .04, vy: -H * (.08 + Math.random() * .12), a: 0, life: .8 + Math.random() * .6, coul: "glace", petit: 1 }); }
      ctx.globalAlpha = 1;
      // couronne : eclat qui glisse + gemme qui pulse ; visiere : reflet qui passe
      const c = P(COURONNE[0], COURONNE[1], o), cw = COURONNE[2] * k, g1 = P(GEMME[0], GEMME[1], o);
      ctx.globalAlpha = .25 + .2 * Math.sin(t * 2.2) + sacre; U.dessinerHalo(ctx, U.halo("#FF4A5C"), g1[0], g1[1], cw * .35); ctx.globalAlpha = .22 + sacre * .8; U.dessinerHalo(ctx, U.halo("#FFD890"), c[0], c[1], cw * 1.6); ctx.globalAlpha = 1;
      const cyc = (t % 4.5) / 4.5; if (cyc < .3) { const u = cyc / .3; U.scintille(ctx, c[0] - cw * .8 + u * cw * 1.6, c[1] - cw * .25 + Math.sin(u * Math.PI) * -cw * .15, cw * (.2 + Math.sin(u * Math.PI) * .25), Math.sin(u * Math.PI), "rgba(255,250,225,1)"); }
      const vcy = ((t + 2) % 6.5) / 6.5; if (vcy < .22) { const u = vcy / .22, v = P(VISIERE[0], VISIERE[1], o), vw = VISIERE[2] * k, vh = VISIERE[3] * k;
        ctx.save(); ctx.beginPath(); ctx.ellipse(v[0], v[1], vw, vh, 0, 0, 7); ctx.clip(); const sx = v[0] - vw * 1.4 + u * vw * 2.8, g = ctx.createLinearGradient(sx - vw * .3, 0, sx + vw * .3, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(v[0] - vw, v[1] - vh, vw * 2, vh * 2); ctx.restore(); }
      // reflets qui ondulent sur le sol de glace
      const sy = P(0, SOL_Y)[1]; ctx.save(); ctx.beginPath(); ctx.rect(0, sy, W, H - sy); ctx.clip();
      for (let i = 0; i < 6; i++) { const y = sy + (H - sy) * ((i + .5) / 6) + Math.sin(t * .8 + i) * H * .006, X = ((t * (12 + i * 5) + i * 300) % (W * 1.4)) - W * .2; const g = ctx.createRadialGradient(X, y, 0, X, y, W * .12); g.addColorStop(0, "rgba(180,220,255,.12)"); g.addColorStop(1, "rgba(180,220,255,0)"); ctx.fillStyle = g; ctx.save(); ctx.translate(X, y); ctx.scale(1, .12); ctx.translate(-X, -y); ctx.fillRect(X - W * .12, y - W * .12, W * .24, W * .24); ctx.restore(); }
      for (let i = 0; i < 44; i++) { const ix = 60 + (i * 211) % 1700, iy = SOL_Y + 20 + (i * 97) % 280, v = Math.sin(t * (1 + i % 5 * .4) + i * 2.1); if (v < .75) continue; const p = (i % 3 === 0 && x0 > 0 ? PM : P)(ix, iy, o); if (p[0] < -4 || p[0] > W + 4) continue; U.scintille(ctx, p[0], p[1], 1 + (v - .75) * 10, (v - .75) * 4, i % 3 ? "rgba(200,230,255,1)" : "rgba(255,220,150,1)"); }
      ctx.restore();
      // onde du sacre
      for (let i = ondes.length - 1; i >= 0; i--) { const od = ondes[i]; if (!calme) od.a += dt; if (od.a > 1.5) { ondes.splice(i, 1); continue; } const kk = od.a / 1.5, r = kk * W * .8;
        ctx.strokeStyle = `rgba(255,214,140,${(1 - kk) * .7})`; ctx.lineWidth = (1 - kk) * 6 + .5; ctx.beginPath(); ctx.ellipse(od.x, od.y, r, r * .55, 0, 0, 7); ctx.stroke(); }
      if (sacre > .02) { ctx.globalAlpha = sacre * .5; U.dessinerHalo(ctx, U.halo("#FFE6A8"), c[0], c[1], H * .6); ctx.globalAlpha = 1; }
      // fusees, gerbes, etincelles
      ctx.lineCap = "round";
      for (let i = fusees.length - 1; i >= 0; i--) { const fz = fusees[i]; if (!calme) { fz.x += fz.vx * dt; fz.y += fz.vy * dt; fz.vy += H * .4 * dt; } ctx.strokeStyle = fz.coul === "or" ? "rgba(255,210,120,.9)" : "rgba(160,220,255,.9)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(fz.x, fz.y); ctx.lineTo(fz.x - fz.vx * .04, fz.y - fz.vy * .04); ctx.stroke(); U.dessinerHalo(ctx, U.halo("#FFFFFF", 1), fz.x, fz.y, H * .01);
        if (fz.y <= fz.cible || fz.vy > 0) { eclater(fz.x, fz.y, fz.coul, 60); fusees.splice(i, 1); } }
      for (let i = gerbes.length - 1; i >= 0; i--) { const p = gerbes[i]; if (!calme) { p.a += dt; p.vy += H * (p.petit ? -.02 : .35) * dt; p.vx *= .985; p.vy *= .985; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.a > p.life) { gerbes.splice(i, 1); continue; } const kk = 1 - p.a / p.life, col = p.coul === "or" ? "255,210,120" : "170,225,255";
        if (p.petit) { ctx.fillStyle = `rgba(${col},${kk * .9})`; ctx.fillRect(p.x, p.y, 1.2, 1.2); continue; }
        ctx.strokeStyle = `rgba(${col},${kk})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); ctx.stroke(); if (p.crep && kk < .5 && Math.random() < .3) U.scintille(ctx, p.x, p.y, 2 + Math.random() * 2, kk * 2, "rgba(255,255,255,1)"); }
      for (let i = poussiere.length - 1; i >= 0; i--) { const p = poussiere[i]; if (!calme) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; p.vy += H * .08 * dt; } if (p.a > p.life) { poussiere.splice(i, 1); continue; } const kk = 1 - p.a / p.life; U.scintille(ctx, p.x, p.y, .8 + kk * 2.4, kk * .9, "rgba(255,222,150,1)"); }
      ctx.globalCompositeOperation = "source-over";
      // confettis d'or du sacre
      for (let i = confettis.length - 1; i >= 0; i--) { const q = confettis[i]; if (!calme) { q.a += dt; q.x += (q.vx + Math.sin(q.a * 3 + q.rot) * H * .05) * dt; q.y += q.vy * dt; q.rot += q.vr * dt; } if (q.a > q.life || q.y > H + 10) { confettis.splice(i, 1); continue; }
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.scale(1, Math.abs(Math.cos(q.a * 5 + q.rot))); ctx.globalAlpha = Math.min(1, (q.life - q.a)); ctx.fillStyle = q.c; ctx.fillRect(-q.s, -q.s * .5, q.s * 2, q.s); ctx.restore(); }
      ctx.globalAlpha = 1;
      U.dessinerNeige(ctx, neige, t, W, H, .2, px, calme);
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,2,12,.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
