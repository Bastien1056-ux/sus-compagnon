/*
 * Banniere CHAMPION TOP 2 : l'Epee de givre — version illustree (image generee par l'utilisateur,
 * images/champion-2-epee.webp, 1882 x 1281, capture avec coins arrondis : on rogne les bords).
 * Image a droite, prolongee a gauche par son reflet en miroir (net). Animations par-dessus :
 * aurore dont les rayons ondulent, lune qui respire, etoiles, reflets de lune sur le lac, lanternes bleues qui
 * vacillent, runes du socle et des tours qui pulsent, coeur du bloc de glace qui luit, brume qui derive au pied du
 * bloc, eclat qui descend le long de la lame, gemme de la garde, reflet sur la visiere, neige.
 * Interactions :
 *  - MAINTENIR APPUYE sur l'epee / le bloc / le personnage : l'epee tremble, la glace se fissure, les runes
 *    s'allument, l'aurore s'embrase ; au bout de ~1,6 s le bloc explose (eclats, onde, colonne de lumiere vers le
 *    ciel, aurore en feu quelques secondes). Relache trop tot : les fissures se referment.
 *  - survol : les lanternes proches s'embrasent, givre qui scintille derriere le curseur ;
 *  - clic dans le ciel : une etoile filante traverse l'aurore ; clic au sol : gerbe d'eclats de glace.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const IMG = { src: "images/champion-2-epee.webp", cx: 22, cy: 22, cw: 1838, ch: 1230 };
  let image = null, pret = false; const attente = [];
  function charger(cb) { if (pret) return cb(); attente.push(cb); if (image) return; image = new Image(); image.onload = () => { pret = true; attente.splice(0).forEach(f => f()); }; image.src = (S.base || "") + IMG.src; }
  // reperes dans l'image d'origine
  const LANTERNES = [[128, 712, 26], [1765, 885, 34], [345, 932, 16]];
  const RUNES = [[1110, 1085, 30], [945, 1078, 22], [1290, 1082, 22], [1790, 300, 26], [1688, 412, 18], [1690, 540, 16]];
  const LUNE = [165, 450, 72], GARDE = [1150, 465], POMMEAU = [1150, 300], ENTREE = [1150, 800], BLOC = [975, 730, 1245, 975], VISIERE = [1330, 515, 44, 22];
  const LAC = [380, 800, 600, 1000], AURORE = [[470, 360], [540, 230], [640, 170], [760, 260], [820, 380], [760, 470], [880, 440], [1000, 300], [1120, 180], [1260, 110], [1420, 90], [1580, 70]];
  const ZONE_EPEE = [960, 280, 1520, 1000], SOL_Y = 1040;

  S.scenes["champion-2"] = function (U) {
    let W, H, D, tel, R, x0, iw, k;
    let L = {}, lanternes = [], givre = [], eclats = [], ondes = [], filantes = [], etoiles = [], neige = [], brume = [], fissures = [], gerbes = [];
    let mx = -1e4, my = -1e4, mon = 0, charge = null, feu = 0, colonne = 0, chargeNiv = 0;
    const P = (ix, iy, o) => [x0 + (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k];
    const PM = (ix, iy, o) => [x0 - (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k];

    function composer() {
      const [c, x] = U.mk(W, H, D); x.imageSmoothingEnabled = true; x.fillStyle = "#0A1430"; x.fillRect(0, 0, W, H);
      x.drawImage(image, IMG.cx, IMG.cy, IMG.cw, IMG.ch, x0, 0, iw, H);
      if (x0 > 0) { const mw = Math.min(x0, iw); x.save(); x.translate(x0, 0); x.scale(-1, 1); x.drawImage(image, IMG.cx, IMG.cy, mw / k, IMG.ch, 0, 0, mw, H); x.restore();
        const g = x.createLinearGradient(0, 0, x0, 0); g.addColorStop(0, "rgba(4,8,24,.38)"); g.addColorStop(.75, "rgba(4,8,24,.22)"); g.addColorStop(1, "rgba(4,8,24,0)"); x.fillStyle = g; x.fillRect(0, 0, x0, H); }
      L.base = c;
    }
    function nouvellesFissures() { // fissures a partir du point d'entree de la lame, dans le bloc
      fissures = []; const rr = U.rng(Math.floor(Math.random() * 1e6));
      const br = (X, Y, a, l, dp, t0) => { if (dp <= 0 || l < 8) return; const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l; fissures.push([X, Y, X2, Y2, t0, dp]); for (let j = 0; j < 2; j++) if (rr() < .7) br(X2, Y2, a + (rr() - .5) * 1.4, l * (.55 + rr() * .2), dp - 1, t0 + .18); };
      for (let i = 0; i < 7; i++) { const a = Math.PI * (.05 + i / 6 * .9) + (rr() - .5) * .3; br(ENTREE[0], ENTREE[1] + 20, a, 60 + rr() * 50, 4, i * .04); }
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(2222);
      iw = H * IMG.cw / IMG.ch; k = iw / IMG.cw;
      x0 = tel ? Math.min(0, W * .8 - (1250 - IMG.cx) * k) : Math.max(0, W - iw);
      lanternes = []; LANTERNES.forEach(([a, b, r]) => { lanternes.push({ ix: a, iy: b, r, ph: R() * 9, lum: 1, m: false }); if (x0 > 0 && x0 - (a - IMG.cx) * k > -r * k) lanternes.push({ ix: a, iy: b, r, ph: R() * 9, lum: 1, m: true }); });
      givre = []; eclats = []; ondes = []; filantes = []; gerbes = []; fissures = []; charge = null;
      etoiles = []; for (let i = 0; i < 50; i++) etoiles.push({ ix: 40 + R() * 1700, iy: 30 + R() * 280, p: R() * 9, s: .6 + R() * 2 });
      brume = []; for (let i = 0; i < 10; i++) brume.push({ ix: 880 + R() * 520, iy: 760 + R() * 220, r: 60 + R() * 90, v: .2 + R() * .5, ph: R() * 9 });
      neige = U.neige(R, W, H, tel ? [50, 18, 3] : [90, 30, 5]);
      L.base = null; charger(() => composer());
    }
    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; charge = null; return; }
      const dx = x - mx, dy = y - my; mx = x; my = y; mon = 1;
      if (type === "move" && Math.hypot(dx, dy) > 2 && givre.length < 150) givre.push({ x, y, vx: -dx * .3 + (Math.random() - .5) * H * .04, vy: -dy * .3 + (Math.random() - .5) * H * .04, a: 0, life: .7 + Math.random() * .5 });
      const a = P(ZONE_EPEE[0], ZONE_EPEE[1]), b = P(ZONE_EPEE[2], ZONE_EPEE[3]), surEpee = x > a[0] && x < b[0] && y > a[1] && y < b[1];
      if (type === "down") { if (surEpee && colonne < .05) { charge = { t0: performance.now() / 1000 }; nouvellesFissures(); } else if (y < P(0, 620)[1]) filantes.push({ x: x - W * .15, y: y - H * .05, vx: W * .9, vy: H * .25, a: 0 }); else for (let i = 0; i < 30; i++) { const an = -Math.PI * Math.random(), v = H * (.2 + Math.random() * .5); gerbes.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, a: 0, life: .7 + Math.random() * .5 }); } }
      if (type === "up" && charge) charge = null;
    }
    function exploser() {
      const c = P((BLOC[0] + BLOC[2]) / 2, (BLOC[1] + BLOC[3]) / 2);
      for (let i = 0; i < 46; i++) { const an = Math.random() * 6.283, v = H * (.3 + Math.random() * .9); eclats.push({ x: c[0] + (Math.random() - .5) * H * .1, y: c[1] + (Math.random() - .5) * H * .08, vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .4, rot: Math.random() * 6, vr: (Math.random() - .5) * 14, s: H * (.008 + Math.random() * .02), a: 0, life: 1.4 + Math.random() * .8, pts: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, (_, j, arr) => { const aa = j / 5 * 6.283 + Math.random() * .5, rr = .5 + Math.random() * .5; return [Math.cos(aa) * rr, Math.sin(aa) * rr]; }) }); }
      ondes.push({ x: c[0], y: c[1], a: 0 }); colonne = 1; feu = 1; fissures = []; charge = null;
    }

    function draw(ctx, t, dt, px, py, calme) {
      if (!L.base) { if (pret) composer(); else { ctx.fillStyle = "#0A1430"; ctx.fillRect(0, 0, W, H); return; } }
      const o = px * 4 + Math.sin(t * .05) * 1.2;
      // charge en cours
      if (charge) { chargeNiv = Math.min(1, (performance.now() / 1000 - charge.t0) / 1.6); if (chargeNiv >= 1 && !calme) exploser(); } else if (!calme) chargeNiv = Math.max(0, chargeNiv - dt * 1.5);
      if (!calme) { feu *= Math.pow(.35, dt); colonne *= Math.pow(.3, dt); }
      const tremble = charge ? (Math.random() - .5) * H * .006 * chargeNiv : 0;
      ctx.drawImage(L.base, o - 4, 0, W + 8, H);
      ctx.globalCompositeOperation = "lighter";
      // aurore : rayons qui ondulent le long du ruban
      const boost = .55 + chargeNiv * .8 + feu * 1.4;
      for (let i = 0; i < AURORE.length - 1; i++) { const a = AURORE[i], b = AURORE[i + 1]; for (let j = 0; j < 10; j++) { const u = j / 10, ix = U.lerp(a[0], b[0], u), iy = U.lerp(a[1], b[1], u), n = U.nz(t * .6 + (i * 10 + j) * .37), al = (.03 + n * .09) * boost;
        const p = P(ix + Math.sin(t * .5 + i + j * .3) * 8, iy, o), hgt = (120 + 80 * U.nz(t * .3 + i * 3 + j)) * k; const g = ctx.createLinearGradient(0, p[1] - hgt, 0, p[1] + hgt * .15); g.addColorStop(0, "rgba(140,255,220,0)"); g.addColorStop(.7, `rgba(150,255,225,${al})`); g.addColorStop(1, `rgba(180,200,255,${al * .6})`);
        ctx.fillStyle = g; ctx.fillRect(p[0] - 2.5 * k * 4, p[1] - hgt, 5 * k * 4, hgt * 1.15); } }
      if (feu > .02) { ctx.globalAlpha = feu * .5; U.dessinerHalo(ctx, U.halo("#9CFFE0"), P(1000, 250, o)[0], P(1000, 250)[1], W * .5, H * .3); ctx.globalAlpha = 1; }
      // lune, etoiles, lac
      for (const F of x0 > 0 ? [P, PM] : [P]) { const l = F(LUNE[0], LUNE[1], o); if (l[0] < -100 || l[0] > W + 100) continue; ctx.globalAlpha = .25 + .1 * Math.sin(t * .6); U.dessinerHalo(ctx, U.halo("#DCE8FF"), l[0], l[1], LUNE[2] * k * 3); ctx.globalAlpha = 1;
        for (let i = 0; i < 16; i++) { const ix = U.lerp(LAC[0], LAC[2], (i * .618) % 1), iy = U.lerp(LAC[1], LAC[3], (i * .37) % 1), v = Math.sin(t * (1.2 + i % 4 * .5) + i * 2.3); if (v < .5) continue; const p = F(ix, iy, o); ctx.fillStyle = `rgba(230,240,255,${(v - .5) * 1.2})`; const rw = (v - .5) * 12 * k * 4; ctx.fillRect(p[0] - rw, p[1], rw * 2, 1); } }
      for (const e of etoiles) { const v = Math.sin(t * e.s + e.p); if (v < .7) continue; for (const F of x0 > 0 ? [P, PM] : [P]) { const p = F(e.ix, e.iy, o); if (p[0] < -4 || p[0] > W + 4) continue; U.scintille(ctx, p[0], p[1], .8 + (v - .7) * 8, (v - .7) * 3, "rgba(230,245,255,1)"); } }
      // lanternes
      for (const ln of lanternes) { const p = (ln.m ? PM : P)(ln.ix, ln.iy, o), r = ln.r * k, near = mon ? U.clamp(1 - Math.hypot(p[0] - mx, p[1] - my) / (H * .28), 0, 1) : 0;
        ln.lum += ((1 + near * 1.2 + feu) - ln.lum) * .1; const fl = ln.lum * (.8 + .2 * U.nz(t * 7 + ln.ph));
        ctx.globalAlpha = .25 * fl; U.dessinerHalo(ctx, U.halo("#5AB0FF"), p[0], p[1], r * 5); ctx.globalAlpha = .5 * fl; U.dessinerHalo(ctx, U.halo("#BFE6FF", 1), p[0], p[1], r * 1.2); }
      ctx.globalAlpha = 1;
      // runes qui pulsent (plus fort pendant la charge)
      RUNES.forEach(([ix, iy, r], i) => { const p = P(ix, iy, o), a = .25 + .2 * Math.sin(t * 1.4 + i) + chargeNiv * .8 + feu; ctx.globalAlpha = Math.min(1, a); U.dessinerHalo(ctx, U.halo("#6CD8FF"), p[0], p[1], r * k * 2.2); });
      ctx.globalAlpha = 1;
      // coeur du bloc de glace + brume au pied
      const bc = P((BLOC[0] + BLOC[2]) / 2, (BLOC[1] + BLOC[3]) / 2 + 20, o), bw = (BLOC[2] - BLOC[0]) * k;
      ctx.globalAlpha = .25 + .15 * Math.sin(t * 1.1) + chargeNiv * .7; U.dessinerHalo(ctx, U.halo("#8EE6FF"), bc[0] + tremble, bc[1], bw * .7); ctx.globalAlpha = 1;
      for (const b of brume) { const X = b.ix + Math.sin(t * b.v + b.ph) * 60, p = P(X, b.iy, o); ctx.globalAlpha = .12 + .06 * Math.sin(t * .7 + b.ph); U.dessinerHalo(ctx, U.halo("#E6F4FF"), p[0], p[1], b.r * k * 1.6, b.r * k * .7); }
      ctx.globalAlpha = 1;
      // fissures qui s'ouvrent pendant la charge (lueur cyan)
      if (fissures.length && chargeNiv > 0) { ctx.save(); const a2 = P(BLOC[0] - 20, BLOC[1] - 10), b2 = P(BLOC[2] + 20, BLOC[3] + 10); ctx.beginPath(); ctx.rect(a2[0] + o, a2[1], b2[0] - a2[0], b2[1] - a2[1]); ctx.clip(); ctx.lineCap = "round";
        for (const f of fissures) { const kk = U.clamp((chargeNiv * 1.2 - f[4]) / .35, 0, 1); if (kk <= 0) continue; const p1 = P(f[0], f[1], o + tremble), p2 = P(U.lerp(f[0], f[2], kk), U.lerp(f[1], f[3], kk), o + tremble);
          ctx.strokeStyle = `rgba(120,230,255,${.35 * kk})`; ctx.lineWidth = f[5] * 1.6; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); ctx.strokeStyle = `rgba(240,252,255,${.9 * kk})`; ctx.lineWidth = Math.max(.6, f[5] * .45); ctx.stroke(); }
        ctx.restore(); }
      // epee : eclat qui descend la lame, gemme de la garde ; tremble pendant la charge
      const gd = P(GARDE[0], GARDE[1], o + tremble), en = P(ENTREE[0], ENTREE[1], o + tremble), pm = P(POMMEAU[0], POMMEAU[1], o + tremble);
      ctx.globalAlpha = .35 + .25 * Math.sin(t * 2) + chargeNiv * .6 + feu; U.dessinerHalo(ctx, U.halo("#7FD8FF"), gd[0], gd[1], H * .045); U.dessinerHalo(ctx, U.halo("#BFEFFF"), pm[0], pm[1], H * .025); ctx.globalAlpha = 1;
      const cyc = (t % 3.8) / 3.8; if (cyc < .35 || chargeNiv > 0) { const u = chargeNiv > 0 ? (t * 2.5) % 1 : cyc / .35, X = U.lerp(gd[0], en[0], u), Y = U.lerp(gd[1] + H * .03, en[1], u); U.scintille(ctx, X, Y, H * .02 * (1 + chargeNiv), Math.sin(u * Math.PI), "rgba(235,250,255,1)"); }
      if (chargeNiv > 0) { ctx.globalAlpha = chargeNiv * .6; U.dessinerHalo(ctx, U.halo("#BFF0FF"), U.lerp(gd[0], en[0], .5), U.lerp(gd[1], en[1], .5), H * .12, H * .25); ctx.globalAlpha = 1;
        // givre aspire vers l'epee
        if (!calme && Math.random() < .7) { const an = Math.random() * 6.283, d0 = H * (.15 + Math.random() * .15); givre.push({ x: en[0] + Math.cos(an) * d0, y: en[1] - H * .1 + Math.sin(an) * d0, vx: -Math.cos(an) * H * .5, vy: -Math.sin(an) * H * .5, a: 0, life: .35 }); } }
      // visiere
      const vcy = ((t + 1.5) % 6) / 6; if (vcy < .22) { const u = vcy / .22, v = P(VISIERE[0], VISIERE[1], o), vw = VISIERE[2] * k, vh = VISIERE[3] * k; ctx.save(); ctx.beginPath(); ctx.ellipse(v[0], v[1], vw, vh, 0, 0, 7); ctx.clip(); const sx = v[0] - vw * 1.4 + u * vw * 2.8, g = ctx.createLinearGradient(sx - vw * .3, 0, sx + vw * .3, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(v[0] - vw, v[1] - vh, vw * 2, vh * 2); ctx.restore(); }
      // colonne de lumiere apres l'explosion
      if (colonne > .02) { const g = ctx.createLinearGradient(0, 0, 0, en[1]); g.addColorStop(0, `rgba(170,255,240,${colonne * .1})`); g.addColorStop(1, `rgba(220,250,255,${colonne * .55})`); ctx.fillStyle = g; const cw = H * (.05 + (1 - colonne) * .05); ctx.fillRect(en[0] - cw, 0, cw * 2, en[1]);
        ctx.globalAlpha = colonne * .8; U.dessinerHalo(ctx, U.halo("#E8FCFF"), en[0], en[1], H * .35); ctx.globalAlpha = 1; }
      // onde + eclats du bloc
      for (let i = ondes.length - 1; i >= 0; i--) { const od = ondes[i]; if (!calme) od.a += dt; if (od.a > 1.3) { ondes.splice(i, 1); continue; } const kk = od.a / 1.3, r = kk * W * .7; ctx.strokeStyle = `rgba(170,240,255,${(1 - kk) * .7})`; ctx.lineWidth = (1 - kk) * 6 + .5; ctx.beginPath(); ctx.ellipse(od.x + o, od.y, r, r * .35, 0, 0, 7); ctx.stroke(); }
      ctx.globalCompositeOperation = "source-over";
      for (let i = eclats.length - 1; i >= 0; i--) { const e = eclats[i]; if (!calme) { e.a += dt; e.vy += H * 1.2 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vr * dt; } if (e.a > e.life) { eclats.splice(i, 1); continue; }
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.scale(e.s, e.s); ctx.globalAlpha = Math.min(1, (e.life - e.a) * 2); const g = ctx.createLinearGradient(-1, -1, 1, 1); g.addColorStop(0, "rgba(240,252,255,.95)"); g.addColorStop(1, "rgba(90,190,230,.85)"); ctx.fillStyle = g; ctx.beginPath(); e.pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1.2 / e.s; ctx.stroke(); ctx.restore(); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "lighter";
      // etoiles filantes (clic dans le ciel)
      for (let i = filantes.length - 1; i >= 0; i--) { const f = filantes[i]; if (!calme) { f.a += dt; f.x += f.vx * dt; f.y += f.vy * dt; } if (f.a > .9) { filantes.splice(i, 1); continue; } const al = Math.sin(f.a / .9 * Math.PI), g = ctx.createLinearGradient(f.x, f.y, f.x - f.vx * .12, f.y - f.vy * .12); g.addColorStop(0, `rgba(240,255,250,${al})`); g.addColorStop(1, "rgba(150,255,220,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * .12, f.y - f.vy * .12); ctx.stroke(); ctx.globalAlpha = al; U.dessinerHalo(ctx, U.halo("#FFFFFF", 1), f.x, f.y, H * .012); ctx.globalAlpha = 1; }
      // gerbes de glace (clic au sol) + givre du curseur
      for (let i = gerbes.length - 1; i >= 0; i--) { const p = gerbes[i]; if (!calme) { p.a += dt; p.vy += H * 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.a > p.life) { gerbes.splice(i, 1); continue; } const kk = 1 - p.a / p.life; U.scintille(ctx, p.x, p.y, 1 + kk * 2.5, kk, "rgba(200,240,255,1)"); }
      for (let i = givre.length - 1; i >= 0; i--) { const p = givre[i]; if (!calme) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; } if (p.a > p.life) { givre.splice(i, 1); continue; } const kk = 1 - p.a / p.life; U.scintille(ctx, p.x, p.y, .8 + kk * 2.2, kk * .9, "rgba(220,245,255,1)"); }
      ctx.globalCompositeOperation = "source-over";
      U.dessinerNeige(ctx, neige, t, W, H, .25, px, calme);
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,4,14,.4)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
