/*
 * Banniere CHAMPION TOP 3 : le Bouclier gele — version illustree (image generee par l'utilisateur,
 * images/champion-3-bouclier.webp, 1884 x 1284, capture avec bords blancs : on rogne).
 * Image a droite, prolongee a gauche par son reflet en miroir (net), voile sombre derriere le texte (image claire).
 * Animations : soleil couchant qui respire + rayons, reflets du soleil sur le lac, drapeau qui ondule vraiment
 * (l'image est deformee en bandes), grande torche et petites lumieres qui vacillent avec braises, eclat qui
 * fait le tour du bouclier, reflet sur la visiere, poudreuse qui vole, neige ; boules de neige lancees de temps
 * en temps depuis la gauche qui s'ecrasent sur le bouclier.
 * Interactions : clic = une boule de neige part de l'endroit vise et s'ecrase sur le bouclier (poudre, etincelles
 * de bronze, eclats qui rebondissent) ; maintenir appuye = rafale de boules ; clic sur le bouclier = coup de
 * bouclier (onde doree, toutes les boules en vol eclatent) ; survol = la torche s'embrase, flocons derriere le curseur.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const IMG = { src: "images/champion-3-bouclier.webp", cx: 14, cy: 30, cw: 1856, ch: 1236 };
  let image = null, pret = false; const attente = [];
  function charger(cb) { if (pret) return cb(); attente.push(cb); if (image) return; image = new Image(); image.onload = () => { pret = true; attente.splice(0).forEach(f => f()); }; image.src = (S.base || "") + IMG.src; }
  // reperes dans l'image d'origine
  const BOUCLIER = [1105, 812, 128, 225], BOSSE = [1085, 805], VISIERE = [1292, 627, 48, 36], SOLEIL = [362, 612, 60];
  const FEUX = [[1785, 690, 46], [1625, 295, 18], [632, 845, 12], [942, 500, 10], [62, 772, 8], [225, 792, 8], [450, 832, 8], [495, 1028, 7], [770, 520, 6]];
  const DRAPEAU = [1248, 125, 1590, 585], LAC = [300, 990, 470, 1160];

  S.scenes["champion-3"] = function (U) {
    let W, H, D, tel, R, x0, iw, k;
    let L = {}, feux = [], boules = [], poudre = [], eclats = [], ondes = [], flocons = [], braises = [], neige = [];
    let mx = -1e4, my = -1e4, mon = 0, appui = null, prochaineAuto = 2, prochaineRafale = 0, coup = 0, eclatBouclier = 0;
    const P = (ix, iy, o) => [x0 + (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k];
    const PM = (ix, iy, o) => [x0 - (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k];

    function composer() {
      const [c, x] = U.mk(W, H, D); x.imageSmoothingEnabled = true; x.fillStyle = "#1A2238"; x.fillRect(0, 0, W, H);
      x.drawImage(image, IMG.cx, IMG.cy, IMG.cw, IMG.ch, x0, 0, iw, H);
      if (x0 > 0) { const mw = Math.min(x0, iw); x.save(); x.translate(x0, 0); x.scale(-1, 1); x.drawImage(image, IMG.cx, IMG.cy, mw / k, IMG.ch, 0, 0, mw, H); x.restore(); }
      // voile sombre derriere le texte (l'image est claire)
      const cxT = tel ? W * .5 : W * .36, g = x.createRadialGradient(cxT, H * .48, 0, cxT, H * .48, W * (tel ? .55 : .42)); g.addColorStop(0, "rgba(6,8,22,.5)"); g.addColorStop(.6, "rgba(6,8,22,.25)"); g.addColorStop(1, "rgba(6,8,22,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (x0 > 0) { const g2 = x.createLinearGradient(0, 0, x0, 0); g2.addColorStop(0, "rgba(6,8,22,.3)"); g2.addColorStop(1, "rgba(6,8,22,0)"); x.fillStyle = g2; x.fillRect(0, 0, x0, H); }
      L.base = c;
      // bande du drapeau (pour la faire onduler)
      const fw = (DRAPEAU[2] - DRAPEAU[0]) * k, fh = (DRAPEAU[3] - DRAPEAU[1]) * k, [fc, fx] = U.mk(fw, fh, D); fx.drawImage(image, DRAPEAU[0], DRAPEAU[1], DRAPEAU[2] - DRAPEAU[0], DRAPEAU[3] - DRAPEAU[1], 0, 0, fw, fh); L.drapeau = fc; L.fw = fw; L.fh = fh;
    }
    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(3333);
      iw = H * IMG.cw / IMG.ch; k = iw / IMG.cw;
      x0 = tel ? Math.min(0, W * .84 - (1300 - IMG.cx) * k) : Math.max(0, W - iw);
      feux = []; FEUX.forEach(([a, b, r]) => { feux.push({ ix: a, iy: b, r, ph: R() * 9, lum: 1, m: false }); if (x0 > 0 && x0 - (a - IMG.cx) * k > -r * k) feux.push({ ix: a, iy: b, r, ph: R() * 9, lum: 1, m: true }); });
      boules = []; poudre = []; eclats = []; ondes = []; flocons = []; braises = []; appui = null;
      neige = U.neige(R, W, H, tel ? [40, 14, 2] : [70, 24, 4]);
      L.base = null; charger(() => composer());
    }
    function cible() { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * .75; return [BOUCLIER[0] + Math.cos(a) * BOUCLIER[2] * r, BOUCLIER[1] + Math.sin(a) * BOUCLIER[3] * r]; }
    function lancer(x, y) { const [ix, iy] = cible(); boules.push({ x0: x, y0: y, ix, iy, a: 0, dur: .45 + Math.random() * .15, h: H * (.08 + Math.random() * .1), r0: H * (.012 + Math.random() * .006) }); }
    function impact(x, y, fort) {
      for (let i = 0; i < (fort ? 40 : 26); i++) { const an = Math.PI * (.6 + Math.random() * .8) + (Math.random() - .5), v = H * (.15 + Math.random() * .45); poudre.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .05, a: 0, life: .5 + Math.random() * .5, r: 1 + Math.random() * 2.5 }); }
      for (let i = 0; i < 5; i++) { const an = Math.PI * (.75 + Math.random() * .5), v = H * (.3 + Math.random() * .4); eclats.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .25, a: 0, life: 1, s: H * (.005 + Math.random() * .007), rot: 0, vr: (Math.random() - .5) * 12 }); }
      for (let i = 0; i < 8; i++) { const an = Math.random() * 6.283, v = H * (.1 + Math.random() * .3); braises.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, a: 0, life: .4 + Math.random() * .3, or: true }); }
      eclatBouclier = Math.min(1, eclatBouclier + .5);
    }
    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; appui = null; return; }
      const dx = x - mx, dy = y - my; mx = x; my = y; mon = 1;
      if (type === "move" && Math.hypot(dx, dy) > 2 && flocons.length < 140) flocons.push({ x, y, vx: -dx * .3 + (Math.random() - .5) * H * .04, vy: -dy * .3 + (Math.random() - .5) * H * .04, a: 0, life: .7 + Math.random() * .5 });
      if (type === "down") {
        const c = P(BOUCLIER[0], BOUCLIER[1]), surB = ((x - c[0]) / (BOUCLIER[2] * k)) ** 2 + ((y - c[1]) / (BOUCLIER[3] * k)) ** 2 < 1;
        if (surB) { coup = 1; ondes.push({ x: c[0], y: c[1], a: 0 }); boules.forEach(b => { const p = posBoule(b, 0); impact(p[0], p[1], false); }); boules = []; for (let i = 0; i < 40; i++) { const an = Math.random() * 6.283, v = H * (.2 + Math.random() * .6); poudre.push({ x: c[0], y: c[1], vx: Math.cos(an) * v, vy: Math.sin(an) * v, a: 0, life: .7 + Math.random() * .5, r: 1 + Math.random() * 3 }); } }
        else { lancer(x, y); appui = { t0: performance.now() / 1000 }; }
      }
      if (type === "up") appui = null;
    }
    function posBoule(b, o) { const u = Math.min(1, b.a / b.dur), cx = U.lerp(b.x0, P(b.ix, b.iy, o)[0], u), cy = U.lerp(b.y0, P(b.ix, b.iy)[1], u) - Math.sin(u * Math.PI) * b.h; return [cx, cy, u]; }

    function draw(ctx, t, dt, px, py, calme) {
      if (!L.base) { if (pret) composer(); else { ctx.fillStyle = "#1A2238"; ctx.fillRect(0, 0, W, H); return; } }
      const o = px * 4 + Math.sin(t * .05) * 1.2;
      ctx.drawImage(L.base, o - 4, 0, W + 8, H);
      // drapeau qui ondule : bandes verticales decalees (plus d'amplitude loin du mat)
      { const d0 = P(DRAPEAU[0], DRAPEAU[1], o), n = 46, sw = L.fw / n, sx = L.drapeau.width / n;
        for (let i = 0; i < n; i++) { const u = i / n, dyy = Math.sin(t * 3.2 - u * 6) * u * H * .012 + Math.sin(t * 1.7 - u * 3) * u * H * .006;
          ctx.drawImage(L.drapeau, i * sx, 0, sx + 1, L.drapeau.height, d0[0] + i * sw, d0[1] + dyy, sw + .6, L.fh); } }
      if (!calme) { coup *= Math.pow(.2, dt); eclatBouclier *= Math.pow(.1, dt); }
      ctx.globalCompositeOperation = "lighter";
      // soleil + rayons + reflets sur le lac
      for (const F of x0 > 0 ? [P, PM] : [P]) { const s = F(SOLEIL[0], SOLEIL[1], o); if (s[0] < -200 || s[0] > W + 200) continue;
        ctx.globalAlpha = .18 + .06 * Math.sin(t * .6); U.dessinerHalo(ctx, U.halo("#FFD49A"), s[0], s[1], SOLEIL[2] * k * 4); ctx.globalAlpha = 1;
        for (let i = 0; i < 7; i++) { const a0 = i / 7 * 6.283 + t * .03, l = H * .7, wa = .05; const g = ctx.createRadialGradient(s[0], s[1], 0, s[0], s[1], l); g.addColorStop(0, `rgba(255,214,150,${.045 + .03 * U.nz(t * .4 + i)})`); g.addColorStop(1, "rgba(255,214,150,0)"); ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[0] + Math.cos(a0 - wa) * l, s[1] + Math.sin(a0 - wa) * l); ctx.lineTo(s[0] + Math.cos(a0 + wa) * l, s[1] + Math.sin(a0 + wa) * l); ctx.closePath(); ctx.fill(); }
        for (let i = 0; i < 18; i++) { const ix = U.lerp(LAC[0], LAC[2], (i * .618) % 1), iy = U.lerp(LAC[1], LAC[3], (i * .41) % 1), v = Math.sin(t * (1.3 + i % 4 * .5) + i * 2.1); if (v < .45) continue; const p = F(ix, iy, o), rw = (v - .45) * 14 * k * 3; ctx.fillStyle = `rgba(255,230,180,${(v - .45) * 1.3})`; ctx.fillRect(p[0] - rw, p[1], rw * 2, 1.2); } }
      // torche et lumieres des chateaux (+ braises)
      for (const f of feux) { const p = (f.m ? PM : P)(f.ix, f.iy, o), r = f.r * k, near = mon ? U.clamp(1 - Math.hypot(p[0] - mx, p[1] - my) / (H * .28), 0, 1) : 0;
        f.lum += ((1 + near * 1.2) - f.lum) * .1; const fl = f.lum * (.75 + .25 * U.nz(t * 8 + f.ph) + .08 * Math.sin(t * 21 + f.ph));
        ctx.globalAlpha = .28 * fl; U.dessinerHalo(ctx, U.halo("#FF9A40"), p[0], p[1], r * 5 * (1 + near * .5)); ctx.globalAlpha = .5 * fl; U.dessinerHalo(ctx, U.halo("#FFE0A0", 1), p[0], p[1], r * 1.1);
        if (f.r > 15 && !calme && Math.random() < dt * (6 + near * 14) * (f.r / 46)) braises.push({ x: p[0] + (Math.random() - .5) * r, y: p[1] - r * .4, vx: (Math.random() - .5) * H * .06, vy: -H * (.1 + Math.random() * .15), a: 0, life: .8 + Math.random() * .8 }); }
      ctx.globalAlpha = 1;
      // eclat qui fait le tour du bouclier + lueur des impacts + reflet sur la visiere
      const bc = P(BOUCLIER[0], BOUCLIER[1], o), brx = BOUCLIER[2] * k, bry = BOUCLIER[3] * k;
      const ang = (t * .8) % 6.283; U.scintille(ctx, bc[0] + Math.cos(ang) * brx * .95, bc[1] + Math.sin(ang) * bry * .95, H * .018, .5 + .5 * Math.sin(t * 3), "rgba(255,226,170,1)");
      const bs = P(BOSSE[0], BOSSE[1], o); ctx.globalAlpha = .2 + .15 * Math.sin(t * 1.6) + coup * .8 + eclatBouclier * .4; U.dessinerHalo(ctx, U.halo("#FFC870"), bs[0], bs[1], brx * (.6 + coup * 1.5)); ctx.globalAlpha = 1;
      const vcy = ((t + 1) % 6) / 6; if (vcy < .22) { const u = vcy / .22, v = P(VISIERE[0], VISIERE[1], o), vw = VISIERE[2] * k, vh = VISIERE[3] * k; ctx.save(); ctx.beginPath(); ctx.ellipse(v[0], v[1], vw, vh, 0, 0, 7); ctx.clip(); const sx = v[0] - vw * 1.4 + u * vw * 2.8, g = ctx.createLinearGradient(sx - vw * .3, 0, sx + vw * .3, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(v[0] - vw, v[1] - vh, vw * 2, vh * 2); ctx.restore(); }
      // onde du coup de bouclier
      for (let i = ondes.length - 1; i >= 0; i--) { const od = ondes[i]; if (!calme) od.a += dt; if (od.a > 1.1) { ondes.splice(i, 1); continue; } const kk = od.a / 1.1, r = kk * W * .55; ctx.strokeStyle = `rgba(255,210,140,${(1 - kk) * .75})`; ctx.lineWidth = (1 - kk) * 6 + .5; ctx.beginPath(); ctx.ellipse(od.x + o, od.y, r, r * .6, 0, 0, 7); ctx.stroke(); }
      ctx.globalCompositeOperation = "source-over";
      // boules de neige : lancers automatiques, rafale si on maintient appuye
      if (!calme && t > prochaineAuto) { lancer(-H * .05, H * (.2 + Math.random() * .5)); prochaineAuto = t + 2.5 + Math.random() * 3; }
      if (appui && !calme && t > prochaineRafale && performance.now() / 1000 - appui.t0 > .3) { lancer(mx + (Math.random() - .5) * H * .04, my + (Math.random() - .5) * H * .04); prochaineRafale = t + .14; }
      for (let i = boules.length - 1; i >= 0; i--) { const b = boules[i]; if (!calme) b.a += dt; const [X, Y, u] = posBoule(b, o); if (u >= 1) { impact(X, Y, false); boules.splice(i, 1); continue; }
        const r = b.r0 * (1.3 - u * .4); ctx.fillStyle = "rgba(20,30,60,.18)"; ctx.beginPath(); ctx.ellipse(X + r * .3, Y + r * .4, r, r * .9, 0, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.7, "#E8EEF8"); g.addColorStop(1, "#A8B8D4"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,220,170,.45)"; ctx.beginPath(); ctx.arc(X + r * .35, Y - r * .3, r * .3, 0, 7); ctx.fill();
        if (Math.random() < .5) poudre.push({ x: X, y: Y, vx: (Math.random() - .5) * H * .03, vy: H * .02, a: 0, life: .3, r: .8 }); }
      // poudre, eclats de glace, braises
      for (let i = poudre.length - 1; i >= 0; i--) { const p = poudre[i]; if (!calme) { p.a += dt; p.vy += H * .7 * dt; p.vx *= .96; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.a > p.life) { poudre.splice(i, 1); continue; } const kk = 1 - p.a / p.life; ctx.fillStyle = `rgba(255,255,255,${kk * .9})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.6 + (1 - kk) * .8), 0, 7); ctx.fill(); }
      for (let i = eclats.length - 1; i >= 0; i--) { const e = eclats[i]; if (!calme) { e.a += dt; e.vy += H * 1.3 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vr * dt; } if (e.a > e.life) { eclats.splice(i, 1); continue; }
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.globalAlpha = 1 - e.a / e.life; ctx.fillStyle = "rgba(225,240,255,.95)"; ctx.beginPath(); ctx.moveTo(0, -e.s); ctx.lineTo(e.s * .6, 0); ctx.lineTo(0, e.s * .8); ctx.lineTo(-e.s * .6, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "lighter";
      for (let i = braises.length - 1; i >= 0; i--) { const p = braises[i]; if (!calme) { p.a += dt; p.x += p.vx * dt + Math.sin(p.a * 6) * .3; p.y += p.vy * dt; } if (p.a > p.life) { braises.splice(i, 1); continue; } const kk = 1 - p.a / p.life; ctx.fillStyle = p.or ? `rgba(255,214,140,${kk})` : `rgba(255,${150 + kk * 80},60,${kk})`; ctx.beginPath(); ctx.arc(p.x, p.y, .7 + kk * 1.3, 0, 7); ctx.fill(); }
      for (let i = flocons.length - 1; i >= 0; i--) { const p = flocons[i]; if (!calme) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; } if (p.a > p.life) { flocons.splice(i, 1); continue; } const kk = 1 - p.a / p.life; U.scintille(ctx, p.x, p.y, .8 + kk * 2.2, kk * .9, "rgba(255,240,220,1)"); }
      ctx.globalCompositeOperation = "source-over";
      U.dessinerNeige(ctx, neige, t, W, H, .35, px, calme);
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(8,6,14,.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
