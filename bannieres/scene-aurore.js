/*
 * Banniere de base de la saison 1 : « Aurore Grand Froid » (tous ceux qui jouent la saison).
 * Portage dans le moteur commun (SusBanS1) de la maquette validee le 26/12/2026 (banniere-aurore-grand-froid.html) :
 * nuit polaire, aurore aux couleurs du rang, lune, etoile filante, montagnes enneigees, sapins, lac gele avec reflet,
 * neige sur 3 plans, givre dans les coins, parallaxe. Tout en code.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const AU = {
    "Cuivre": ["#FFB47A", "#FF8A5A", "#B04D6B"], "Bronze": ["#FFD09A", "#FF9F5A", "#B05A4D"],
    "Argent": ["#DDEBFF", "#9FD3FF", "#8A9BFF"], "Or": ["#B8FF8C", "#FFE07A", "#FF8F5A"],
    "Platine": ["#6CFFE0", "#4FCFC2", "#5A8BFF"], "Diamant": ["#6CFFC4", "#38CFFF", "#8A6BFF"],
    "Maître": ["#E08BFF", "#B06BFF", "#5A6BFF"], "Grand Maître": ["#FF8B9B", "#FF4D5E", "#B04DFF"],
    "Sus Légende": ["#FFD27A", "#FF5A78", "#B04DFF"],
  };
  // sans rang (pas encore classe) : aurore verte et bleue classique
  const AU_DEFAUT = ["#7CFFB0", "#38D0FF", "#7A6BFF"];

  S.scenes.aurore = function (U, o) {
    const { fbm, rid, rgba } = U;
    const pal = (o && o.rang && AU[o.rang.nom]) || AU_DEFAUT;
    let rnd = 1; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    let W = 0, H = 0, D = 1, HZ = 0, L = {}, strips = [], snow = [], stars = [], shoot = null, nextShoot = 3;

    function mountain(x, w, base, amp, f, seed, c1, c2, snowA, haze, sl) {
      const P = []; for (let i = 0; i <= w + 2; i++) { const u = i / w; P.push([i, base - amp * (.55 * rid(u * f + seed) + .3 * rid(u * f * 2.3 + seed * 3) + .15 * fbm(u * f * 6 + seed))]); }
      x.save(); x.beginPath(); x.moveTo(0, HZ + 1); P.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(w + 2, HZ + 1); x.closePath();
      const g = x.createLinearGradient(0, base - amp, 0, HZ); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fill(); x.clip();
      const Sl = P.map((p, i) => { let a = 0, n = 0; for (let k = -5; k <= 5; k++) { const j = i + k; if (j > 0 && j < P.length) { a += P[j][1] - P[j - 1][1]; n++; } } return a / n; });
      for (let i = 0; i < P.length; i++) { const a = Math.max(-1, Math.min(1, Sl[i] * 1.1)); x.fillStyle = a > 0 ? `rgba(160,195,240,${a * .2})` : `rgba(0,4,14,${-a * .38})`; x.fillRect(P[i][0], P[i][1], 1, HZ - P[i][1]); }
      const line = base - amp * sl; x.beginPath(); x.moveTo(P[0][0], P[0][1]); P.forEach(p => x.lineTo(p[0], p[1]));
      for (let i = P.length - 1; i >= 0; i--) { const y = P[i][1]; const dep = Math.max(0, line - y) * 1.25 + (fbm(i * .04 + seed) - .35) * amp * .22; x.lineTo(P[i][0], y + Math.max(0, dep)); }
      x.closePath(); const sg = x.createLinearGradient(0, base - amp, 0, line + amp * .1); sg.addColorStop(0, `rgba(246,250,255,${snowA})`); sg.addColorStop(1, `rgba(200,220,248,${snowA * .55})`); x.fillStyle = sg; x.fill();
      for (let i = 0; i < P.length; i++) { const a = Math.max(-1, Math.min(1, Sl[i] * 1.1)); if (a < 0) { x.fillStyle = `rgba(10,22,48,${-a * .4})`; x.fillRect(P[i][0], P[i][1], 1, Math.max(0, line - P[i][1]) * .7 + amp * .08); } }
      const hg = x.createLinearGradient(0, base - amp, 0, HZ); hg.addColorStop(0, "rgba(60,90,140,0)"); hg.addColorStop(1, `rgba(70,100,150,${haze})`); x.fillStyle = hg; x.fillRect(0, 0, w + 2, HZ + 2);
      x.restore();
    }
    function pine(x, cx, b, h) {
      x.fillStyle = "#06101C"; x.fillRect(cx - h * .025, b - h * .12, h * .05, h * .12);
      for (let i = 0; i < 6; i++) {
        const k = i / 6, w = h * .5 * (1 - k * .78), y = b - h * .1 - h * k * .8;
        x.fillStyle = "#06101C"; x.beginPath(); x.moveTo(cx - w / 2, y); x.quadraticCurveTo(cx, y + h * .04, cx + w / 2, y); x.lineTo(cx, y - h * .3); x.closePath(); x.fill();
        x.fillStyle = "rgba(214,230,252,.62)"; x.beginPath(); x.moveTo(cx - w * .44, y - h * .012); x.quadraticCurveTo(cx - w * .1, y - h * .05, cx + w * .12, y - h * .07); x.lineTo(cx, y - h * .29); x.closePath(); x.fill();
      }
    }
    function frost(x, w, h) {
      const br = (X, Y, a, l, dp) => {
        if (dp <= 0 || l < 1.5) return; const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l; x.lineWidth = dp * .28; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke();
        for (let j = 1; j <= 3; j++) { const t = j / 4, bx = X + (X2 - X) * t, by = Y + (Y2 - Y) * t; br(bx, by, a + 1.05, l * .38 * (1 - t * .4), dp - 1); br(bx, by, a - 1.05, l * .38 * (1 - t * .4), dp - 1); }
        br(X2, Y2, a + (R() - .5) * .5, l * .62, dp - 1);
      };
      x.strokeStyle = "rgba(225,240,255,.3)"; x.lineCap = "round"; rnd = 7;
      for (let i = 0; i < 6; i++) br(0, 0, .12 + i * .25 + (R() - .5) * .12, h * (.14 + R() * .12), 4);
      for (let i = 0; i < 6; i++) br(w, h, Math.PI + .12 + i * .25 + (R() - .5) * .12, h * (.12 + R() * .1), 4);
      [[0, 0], [w, h]].forEach(([cx, cy]) => { const q = x.createRadialGradient(cx, cy, 0, cx, cy, h * .5); q.addColorStop(0, "rgba(230,242,255,.35)"); q.addColorStop(1, "rgba(230,242,255,0)"); x.fillStyle = q; x.fillRect(0, 0, w, h); });
      const m2 = document.createElement("canvas"); m2.width = x.canvas.width; m2.height = x.canvas.height; const mx2 = m2.getContext("2d"); mx2.setTransform(D, 0, 0, D, 0, 0); mx2.globalCompositeOperation = "lighter";
      [[0, 0], [w, h]].forEach(([cx, cy]) => { const m = mx2.createRadialGradient(cx, cy, 0, cx, cy, h * .55); m.addColorStop(0, "rgba(0,0,0,.95)"); m.addColorStop(1, "rgba(0,0,0,0)"); mx2.fillStyle = m; mx2.fillRect(0, 0, w, h); });
      x.globalCompositeOperation = "destination-in"; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(m2, 0, 0); x.setTransform(D, 0, 0, D, 0, 0); x.globalCompositeOperation = "source-over";
    }

    function build(ctx, w, h, d) {
      W = w; H = h; D = d; HZ = H * .7; shoot = null; nextShoot = 3;
      const mk = (a, b) => U.mk(a, b, D);
      const PW = W * 1.08;
      let [c, x] = mk(PW, HZ + 2); mountain(x, PW, HZ * .8, H * .3, 3.2, 11.3, "#2A4268", "#1A2A48", .85, .5, .5); L.far = c;
      [c, x] = mk(PW, HZ + 2); mountain(x, PW, HZ * .95, H * .25, 4.6, 3.7, "#1A2B48", "#0D1A2E", .95, .35, .45); L.mid = c;
      [c, x] = mk(PW, H); rnd = 42; x.fillStyle = "rgba(200,220,245,.25)"; x.fillRect(0, HZ - 1, PW, 2);
      for (let i = -4; i < PW; i += 4 + R() * 9) { const u = i / PW, edge = Math.min(u, 1 - u); if (edge > .26) continue; pine(x, i, HZ + 1.5, H * (.07 + R() * .07) * (1 + (.26 - Math.min(edge, .26)) * 3.2)); }
      L.pines = c;
      [c, x] = mk(W, H); rnd = 5;
      const dg = x.createLinearGradient(0, H * .82, 0, H); dg.addColorStop(0, "#C9D9EE"); dg.addColorStop(1, "#7F95B6");
      x.fillStyle = dg; x.beginPath(); x.moveTo(0, H * .8); x.bezierCurveTo(W * .1, H * .82, W * .2, H * .92, W * .34, H); x.lineTo(0, H); x.fill();
      x.beginPath(); x.moveTo(W, H * .84); x.bezierCurveTo(W * .9, H * .86, W * .8, H * .95, W * .7, H); x.lineTo(W, H); x.fill();
      x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.moveTo(0, H * .8); x.bezierCurveTo(W * .1, H * .82, W * .2, H * .92, W * .34, H); x.lineTo(W * .33, H); x.bezierCurveTo(W * .2, H * .93, W * .1, H * .835, 0, H * .815); x.fill();
      for (let i = 0; i < 5; i++) pine(x, W * (.005 + i * .035) + R() * 6, H * (.84 + i * .03), H * (.34 - i * .04));
      for (let i = 0; i < 3; i++) pine(x, W * (.985 - i * .04) - R() * 6, H * (.87 + i * .03), H * (.28 - i * .04));
      L.fore = c;
      [c, x] = mk(W, H); frost(x, W, H); L.frost = c;
      [c, x] = mk(H * .5, H * .5);
      const mr = H * .06, mc = H * .25;
      let g = x.createRadialGradient(mc, mc, 0, mc, mc, mc); g.addColorStop(0, "rgba(210,228,255,.42)"); g.addColorStop(.25, "rgba(190,215,255,.16)"); g.addColorStop(1, "rgba(190,215,255,0)"); x.fillStyle = g; x.fillRect(0, 0, mc * 2, mc * 2);
      g = x.createRadialGradient(mc - mr * .3, mc - mr * .3, mr * .1, mc, mc, mr); g.addColorStop(0, "#FFFEF6"); g.addColorStop(.7, "#E9EEF6"); g.addColorStop(1, "#C4CFE0"); x.fillStyle = g; x.beginPath(); x.arc(mc, mc, mr, 0, 7); x.fill();
      x.fillStyle = "rgba(120,135,165,.16)"; [[-.3, -.2, .22], [.25, .15, .3], [.1, -.38, .14], [-.2, .35, .16]].forEach(([a, b, s]) => { x.beginPath(); x.arc(mc + a * mr, mc + b * mr, s * mr, 0, 7); x.fill(); });
      L.moon = c;
      strips = [0, 1].map(() => {
        const s = document.createElement("canvas"); s.width = 1; s.height = 200; const sx = s.getContext("2d"), sg = sx.createLinearGradient(0, 200, 0, 0);
        sg.addColorStop(0, rgba(pal[0], 0)); sg.addColorStop(.04, rgba(pal[0], .95)); sg.addColorStop(.14, rgba(pal[0], .55)); sg.addColorStop(.4, rgba(pal[1], .32)); sg.addColorStop(.72, rgba(pal[2], .14)); sg.addColorStop(1, rgba(pal[2], 0));
        sx.fillStyle = sg; sx.fillRect(0, 0, 1, 200); return s;
      });
      L.aw = Math.ceil(W / 3); L.ah = Math.ceil(H / 3); L.ac = document.createElement("canvas"); L.ac.width = L.aw; L.ac.height = L.ah; L.ax = L.ac.getContext("2d");
      rnd = 99; stars = []; for (let i = 0; i < 190; i++) stars.push({ x: R() * W, y: R() * HZ * .95, r: R() < .08 ? 1.6 : R() * 1.1 + .25, p: R() * 6, s: .6 + R() * 2 });
      snow = U.neige(R, W, H, [150, 60, 10]);
    }
    function aurora(ctx, t) {
      const ax = L.ax, AW = L.aw, AH = L.ah; ax.clearRect(0, 0, AW, AH); ax.globalCompositeOperation = "lighter";
      [0, 1].forEach(k => {
        const s = strips[k];
        for (let x = 0; x < AW; x++) {
          const u = x / AW;
          const y = AH * (.34 + .09 * k) + Math.sin(u * 4.2 + t * .13 + k * 2) * AH * .07 + (fbm(u * 2.6 + t * .045 + k * 9) - .5) * AH * .2;
          const h = AH * (.2 + .32 * fbm(u * 3.4 - t * .07 + k * 21));
          const a = (.22 + .78 * Math.pow(fbm(u * 18 + t * .25 + k * 5), 1.8)) * (k ? .6 : 1) * (.55 + .45 * Math.sin(u * 3 + t * .3 + k));
          ax.globalAlpha = Math.max(0, Math.min(1, a)); ax.drawImage(s, 0, 0, 1, 200, x, y - h, 1, h * 1.08);
        }
      });
      ax.globalAlpha = 1; ax.globalCompositeOperation = "source-over";
      ctx.globalCompositeOperation = "lighter"; ctx.drawImage(L.ac, 0, 0, W, H); ctx.globalAlpha = .75; ctx.drawImage(L.ac, 0, -H * .01, W, H * 1.02); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    function draw(ctx, t, dt, px, py, calme) {
      if (!W) return;
      const cv = ctx.canvas;
      let g = ctx.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, "#02040C"); g.addColorStop(.55, "#08142A"); g.addColorStop(1, "#1B2E50"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 1);
      stars.forEach(s => {
        ctx.fillStyle = `rgba(235,242,255,${.35 + .55 * (.5 + .5 * Math.sin(t * s.s + s.p))})`; const X = s.x - px * 2, Y = s.y - py;
        if (s.r > 1.4) { ctx.fillRect(X - 2, Y - .3, 4, .6); ctx.fillRect(X - .3, Y - 2, .6, 4); }
        ctx.beginPath(); ctx.arc(X, Y, s.r * .6, 0, 7); ctx.fill();
      });
      const mx = W * .84 - px * 3, my = H * .2 - py * 2; ctx.drawImage(L.moon, mx - H * .25, my - H * .25, H * .5, H * .5);
      if (!calme) {
        if (!shoot && t > nextShoot) { shoot = { x: W * (.15 + Math.random() * .5), y: H * (.05 + Math.random() * .15), l: 0 }; nextShoot = t + 5 + Math.random() * 6; }
        if (shoot) {
          shoot.l += .018; const k = shoot.l, X = shoot.x + k * W * .35, Y = shoot.y + k * H * .18;
          const sg = ctx.createLinearGradient(X, Y, X - W * .08, Y - H * .04); sg.addColorStop(0, `rgba(255,255,255,${.9 * (1 - k)})`); sg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = sg; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - W * .08, Y - H * .04); ctx.stroke(); if (k >= 1) shoot = null;
        }
      }
      aurora(ctx, t);
      const off = n => -W * .04 + px * n + Math.sin(t * .05) * n * .4;
      ctx.drawImage(L.far, off(4), 0, W * 1.08, HZ + 2); ctx.drawImage(L.mid, off(8), 0, W * 1.08, HZ + 2);
      ctx.fillStyle = "rgba(170,200,240,.10)"; ctx.fillRect(0, HZ - H * .03, W, H * .03);
      ctx.drawImage(L.pines, off(14), 0, W * 1.08, H);
      // lac gele : reflet ondule de ce qui vient d'etre dessine au-dessus de l'horizon
      const LH = H - HZ;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let y = 0; y < LH; y += 2) {
        const sy = HZ - y - 2; if (sy < 0) break;
        const w = Math.sin(y * .22 + t * 1.6) * (.6 + y * .05) + Math.sin(y * .07 - t * .9) * 1.2;
        ctx.drawImage(cv, 0, Math.round(sy * D), Math.round(W * D), Math.round(2 * D), Math.round(w * D), Math.round((HZ + y) * D), Math.round(W * D), Math.round(2 * D));
      }
      ctx.restore();
      g = ctx.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, "rgba(10,22,44,.25)"); g.addColorStop(1, "rgba(4,10,22,.72)"); ctx.fillStyle = g; ctx.fillRect(0, HZ, W, LH);
      ctx.fillStyle = "rgba(200,225,255,.035)"; for (let i = 0; i < 6; i++) ctx.fillRect(0, HZ + LH * (.15 + i * .14), W, .8);
      for (let i = 0; i < 16; i++) { const y = HZ + 3 + i * i * LH / 300, w = (6 + i * 2.2) * (.55 + .45 * Math.sin(t * 3 + i * 1.7)); ctx.fillStyle = `rgba(240,246,255,${.5 - i * .025})`; ctx.fillRect(mx - w / 2 + Math.sin(t * 2 + i) * 2, y, w, 1.1); }
      for (let i = 0; i < 3; i++) { const X = ((t * (6 + i * 3) + i * W * .4) % (W * 1.6)) - W * .3; g = ctx.createRadialGradient(X, HZ - H * .01, 0, X, HZ - H * .01, W * .28); g.addColorStop(0, "rgba(190,210,240,.13)"); g.addColorStop(1, "rgba(190,210,240,0)"); ctx.fillStyle = g; ctx.fillRect(X - W * .3, HZ - H * .12, W * .6, H * .2); }
      ctx.drawImage(L.fore, px * 18, 0, W, H);
      U.dessinerNeige(ctx, snow, t, W, H, Math.sin(t * .35) * .5 + .25, px, calme);
      ctx.globalAlpha = .85 + .15 * Math.sin(t * .8); ctx.drawImage(L.frost, 0, 0, W, H); ctx.globalAlpha = 1;
    }
    return { build, draw };
  };
})();
