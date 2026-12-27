/*
 * Banniere LEGENDAIRE « Avalanche » — version illustree (image generee par l'utilisateur :
 * imposteur en Pere Noel qui surfe sur une avalanche, images/legendaire-avalanche.webp, 1866 x 1250 ;
 * on rogne les bords). Image a droite, prolongee a gauche par son reflet en miroir.
 * Animations : gerbe de poudreuse qui jaillit derriere la planche (il file vraiment), nuages de l'avalanche qui
 * gonflent le long du front, traits de vitesse sur la pente, soleil couchant, lumieres du village et reflets du lac,
 * reflet sur la visiere, eclat sur le flocon de la planche, neige.
 * Interactions :
 *  - MAINTENIR APPUYE : la montagne gronde (l'image tremble de plus en plus, des paquets de neige tombent, les nuages
 *    grossissent) ; en relachant (ou au bout de 2,5 s), une vague de neige deferle et balaie toute la banniere ;
 *  - clic rapide : une boule de neige nait a cet endroit et devale la pente en grossissant, puis eclate ;
 *  - survol : poudreuse derriere le curseur.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const IMG = { src: "images/legendaire-avalanche.webp", cx: 8, cy: 6, cw: 1846, ch: 1236 };
  let image = null, pret = false; const attente = [];
  function charger(cb) { if (pret) return cb(); attente.push(cb); if (image) return; image = new Image(); image.onload = () => { pret = true; attente.splice(0).forEach(f => f()); }; image.src = (S.base || "") + IMG.src; }
  const SOLEIL = [125, 532, 34], VISIERE = [1245, 532, 72, 36], PLANCHE = [1140, 835], QUEUE = [1395, 840];
  const FRONT = [[640, 1080], [760, 880], [900, 640], [1020, 470], [1180, 330], [1350, 200], [1520, 90]];
  const VILLAGE = [[160, 930], [230, 900], [300, 870], [360, 905], [420, 860], [470, 820], [520, 790], [200, 960], [130, 940]];
  const LAC = [330, 700, 600, 780], PENTE = [-.82, .57]; // direction de la pente (vers le bas a gauche)

  S.scenes["leg-avalanche"] = function (U) {
    let W, H, D, tel, R, x0, iw, k;
    let L = {}, gerbe = [], nuages = [], traits = [], boules = [], chute = [], poudre = [], traine = [], neige = [], vague = null;
    let mx = -1e4, my = -1e4, mon = 0, appui = null, gronde = 0;
    const P = (ix, iy, o) => [x0 + (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k];
    const PM = (ix, iy, o) => [x0 - (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k];

    function composer() {
      const [c, x] = U.mk(W, H, D); x.imageSmoothingEnabled = true; x.fillStyle = "#1A2040"; x.fillRect(0, 0, W, H);
      x.drawImage(image, IMG.cx, IMG.cy, IMG.cw, IMG.ch, x0, 0, iw, H);
      if (x0 > 0) { const mw = Math.min(x0, iw); x.save(); x.translate(x0, 0); x.scale(-1, 1); x.drawImage(image, IMG.cx, IMG.cy, mw / k, IMG.ch, 0, 0, mw, H); x.restore(); }
      const cxT = tel ? W * .5 : W * .36, g = x.createRadialGradient(cxT, H * .48, 0, cxT, H * .48, W * (tel ? .55 : .42)); g.addColorStop(0, "rgba(8,8,26,.45)"); g.addColorStop(.6, "rgba(8,8,26,.2)"); g.addColorStop(1, "rgba(8,8,26,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      L.base = c;
    }
    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(5555);
      iw = H * IMG.cw / IMG.ch; k = iw / IMG.cw;
      x0 = tel ? Math.min(0, W * .74 - (1320 - IMG.cx) * k) : Math.max(0, W - iw);
      gerbe = []; boules = []; chute = []; poudre = []; traine = []; vague = null; appui = null;
      nuages = []; for (let i = 0; i < 22; i++) { const s = R(), j = Math.floor(s * (FRONT.length - 1)), u = s * (FRONT.length - 1) - j, a = FRONT[j], b = FRONT[j + 1]; nuages.push({ ix: U.lerp(a[0], b[0], u) + R() * 120, iy: U.lerp(a[1], b[1], u) - R() * 60, r: 60 + R() * 90, ph: R() * 6, v: .3 + R() * .4 }); }
      for (let i = 0; i < 10; i++) nuages.push({ ix: 1350 + R() * 500, iy: 40 + R() * 380, r: 80 + R() * 110, ph: R() * 6, v: .2 + R() * .3 });
      traits = []; for (let i = 0; i < 18; i++) traits.push({ u: R(), v: R(), l: .05 + R() * .08, s: .6 + R() * .8 });
      neige = U.neige(R, W, H, tel ? [50, 18, 3] : [90, 32, 6]);
      L.base = null; charger(() => composer());
    }
    function deferler() { vague = { a: 0 }; appui = null; gronde = 0; }
    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; if (appui && performance.now() / 1000 - appui.t0 > .35) deferler(); appui = null; return; }
      const dx = x - mx, dy = y - my; mx = x; my = y; mon = 1;
      if (type === "move" && Math.hypot(dx, dy) > 2 && traine.length < 140) traine.push({ x, y, vx: -dx * .3 + (Math.random() - .5) * H * .04, vy: -dy * .3 - H * .03, a: 0, life: .6 + Math.random() * .5 });
      if (type === "down") appui = { t0: performance.now() / 1000, x, y };
      if (type === "up" && appui) { const d2 = performance.now() / 1000 - appui.t0; if (d2 < .35) boules.push({ x, y, r: H * .01, a: 0, rot: 0 }); else deferler(); appui = null; }
    }

    function draw(ctx, t, dt, px, py, calme) {
      if (!L.base) { if (pret) composer(); else { ctx.fillStyle = "#1A2040"; ctx.fillRect(0, 0, W, H); return; } }
      // grondement pendant l'appui
      if (appui && !calme) { gronde = Math.min(1, (performance.now() / 1000 - appui.t0 - .35) / 2.1); if (gronde < 0) gronde = 0; if (gronde >= 1) deferler(); } else if (!calme) gronde *= Math.pow(.05, dt);
      const sk = calme ? 0 : gronde * H * .012, ox = (Math.random() - .5) * sk, oy = (Math.random() - .5) * sk;
      const o = px * 4 + Math.sin(t * .05) * 1.2 + ox;
      ctx.drawImage(L.base, o - 6, oy - 4, W + 12, H + 8);
      ctx.globalCompositeOperation = "lighter";
      // soleil, lumieres du village, lac
      for (const F of x0 > 0 ? [P, PM] : [P]) { const s = F(SOLEIL[0], SOLEIL[1], o); if (s[0] > -200 && s[0] < W + 200) { ctx.globalAlpha = .22 + .07 * Math.sin(t * .6); U.dessinerHalo(ctx, U.halo("#FFB070"), s[0], s[1] + oy, SOLEIL[2] * k * 6); ctx.globalAlpha = 1; }
        VILLAGE.forEach(([ix, iy], i) => { const p = F(ix, iy, o); if (p[0] < -10 || p[0] > W + 10) return; const v = .5 + .5 * U.nz(t * 1.3 + i * 3); ctx.globalAlpha = .35 * v; U.dessinerHalo(ctx, U.halo("#FFC070"), p[0], p[1] + oy, H * .02); });
        for (let i = 0; i < 14; i++) { const ix = U.lerp(LAC[0], LAC[2], (i * .618) % 1), iy = U.lerp(LAC[1], LAC[3], (i * .37) % 1), v = Math.sin(t * (1.2 + i % 4 * .5) + i * 2.3); if (v < .5) continue; const p = F(ix, iy, o), rw = (v - .5) * 12 * k * 3; ctx.globalAlpha = 1; ctx.fillStyle = `rgba(255,210,190,${(v - .5) * 1.1})`; ctx.fillRect(p[0] - rw, p[1] + oy, rw * 2, 1); } }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      // nuages de l'avalanche qui gonflent le long du front
      for (const n of nuages) { const p = P(n.ix + Math.sin(t * n.v + n.ph) * 30, n.iy + Math.cos(t * n.v * .8 + n.ph) * 15, o), r = n.r * k * (1 + .12 * Math.sin(t * n.v * 1.3 + n.ph) + gronde * .5);
        ctx.globalAlpha = .1 + .06 * Math.sin(t * n.v + n.ph) + gronde * .2; U.dessinerHalo(ctx, U.halo("#F4F6FF"), p[0], p[1] + oy, r); }
      ctx.globalAlpha = 1;
      // traits de vitesse sur la pente (vers le bas a gauche)
      ctx.lineCap = "round";
      for (const tr of traits) { if (!calme) { tr.u -= dt * .35 * tr.s; if (tr.u < -.2) { tr.u = 1.1; tr.v = Math.random(); } } const ix = 500 + tr.u * 1300, iy = 1150 - tr.u * 900 + (tr.v - .5) * 500, p = P(ix, iy, o), l = tr.l * W;
        ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p[0], p[1] + oy); ctx.lineTo(p[0] - PENTE[0] * l, p[1] - PENTE[1] * l + oy); ctx.stroke(); }
      // gerbe de poudreuse derriere la planche (il file vers le bas a gauche)
      const q = P(QUEUE[0], QUEUE[1], o);
      if (!calme) for (let i = 0; i < 4; i++) gerbe.push({ x: q[0] + (Math.random() - .5) * H * .05, y: q[1] + oy + (Math.random() - .5) * H * .02, vx: H * (.25 + Math.random() * .5), vy: -H * (.2 + Math.random() * .45), a: 0, life: .6 + Math.random() * .6, r: 1 + Math.random() * 2.5 });
      for (let i = gerbe.length - 1; i >= 0; i--) { const p = gerbe[i]; if (!calme) { p.a += dt; p.vy += H * .6 * dt; p.vx *= .97; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.a > p.life) { gerbe.splice(i, 1); continue; } const kk = 1 - p.a / p.life; ctx.fillStyle = `rgba(255,255,255,${kk * .85})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.7 + (1 - kk)), 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = "lighter";
      // visiere + flocon de la planche
      const vcy = ((t + 1) % 5.5) / 5.5; if (vcy < .22) { const u = vcy / .22, v = P(VISIERE[0], VISIERE[1], o), vw = VISIERE[2] * k, vh = VISIERE[3] * k; ctx.save(); ctx.beginPath(); ctx.ellipse(v[0], v[1] + oy, vw, vh, 0, 0, 7); ctx.clip(); const sx = v[0] - vw * 1.4 + u * vw * 2.8, g = ctx.createLinearGradient(sx - vw * .3, 0, sx + vw * .3, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,240,230,.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(v[0] - vw, v[1] - vh + oy, vw * 2, vh * 2); ctx.restore(); }
      const pl = P(PLANCHE[0], PLANCHE[1], o), sv = Math.sin(t * 1.7); if (sv > .85) U.scintille(ctx, pl[0], pl[1] + oy, H * .02 * (sv - .85) * 7, (sv - .85) * 6, "rgba(255,240,240,1)");
      ctx.globalCompositeOperation = "source-over";
      // paquets de neige qui tombent pendant le grondement
      if (gronde > .1 && !calme && Math.random() < gronde * .8) chute.push({ x: W * (.55 + Math.random() * .45), y: -H * .05, vx: -H * (.2 + Math.random() * .3), vy: H * (.3 + Math.random() * .4), r: H * (.006 + Math.random() * .014), a: 0 });
      for (let i = chute.length - 1; i >= 0; i--) { const c = chute[i]; if (!calme) { c.a += dt; c.vy += H * 1.2 * dt; c.x += c.vx * dt; c.y += c.vy * dt; } if (c.y > H + 20) { chute.splice(i, 1); continue; } const g = ctx.createRadialGradient(c.x - c.r * .3, c.y - c.r * .3, 0, c.x, c.y, c.r); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#B8C4E0"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill(); }
      // boules de neige qui devalent la pente en grossissant
      for (let i = boules.length - 1; i >= 0; i--) { const b = boules[i]; if (!calme) { b.a += dt; const v = H * (.25 + b.a * .5); b.x += PENTE[0] * v * dt; b.y += PENTE[1] * v * dt; b.r = Math.min(H * .07, b.r + H * .03 * dt); b.rot += v * dt / b.r; if (Math.random() < .6) poudre.push({ x: b.x + (Math.random() - .5) * b.r, y: b.y + b.r * .8, vx: (Math.random() - .5) * H * .1, vy: -H * .05, a: 0, life: .5, r: 1 + Math.random() * 2 }); }
        if (b.a > 1.8 || b.x < -b.r || b.y > H + b.r) { for (let j = 0; j < 40; j++) { const an = Math.random() * 6.283, vv = H * (.2 + Math.random() * .5); poudre.push({ x: b.x, y: b.y, vx: Math.cos(an) * vv, vy: Math.sin(an) * vv - H * .2, a: 0, life: .7 + Math.random() * .4, r: 1 + Math.random() * 3 }); } boules.splice(i, 1); continue; }
        ctx.fillStyle = "rgba(20,24,60,.2)"; ctx.beginPath(); ctx.ellipse(b.x + b.r * .2, b.y + b.r * .9, b.r, b.r * .3, 0, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(b.x - b.r * .35, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.7, "#E4EAF6"); g.addColorStop(1, "#9AA8CC"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.clip(); ctx.strokeStyle = "rgba(150,165,205,.5)"; ctx.lineWidth = Math.max(.8, b.r * .08); for (let j = 0; j < 3; j++) { const a = b.rot + j * 2.1; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * Math.abs(Math.cos(a)) + .5, b.r, 0, 0, 7); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = "rgba(255,200,180,.45)"; ctx.beginPath(); ctx.arc(b.x + b.r * .35, b.y - b.r * .35, b.r * .25, 0, 7); ctx.fill(); }
      for (let i = poudre.length - 1; i >= 0; i--) { const p = poudre[i]; if (!calme) { p.a += dt; p.vy += H * .6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.a > p.life) { poudre.splice(i, 1); continue; } const kk = 1 - p.a / p.life; ctx.fillStyle = `rgba(255,255,255,${kk * .85})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.7 + (1 - kk)), 0, 7); ctx.fill(); }
      // vague de neige qui deferle de droite a gauche
      if (vague) { if (!calme) vague.a += dt; const k2 = vague.a / 2.2; if (k2 > 1) vague = null; else {
        const fx = W * (1.25 - k2 * 1.9); // front de la vague
        for (let i = 0; i < 26; i++) { const yy = H * (i / 25) * 1.1 - H * .05, wob = Math.sin(i * 1.7 + vague.a * 6) * W * .03, X = fx + wob + Math.abs(i / 25 - .7) * W * .12, r = H * (.18 + .1 * Math.sin(i * 2.3 + vague.a * 4));
          ctx.globalAlpha = .9; U.dessinerHalo(ctx, U.halo("#FFFFFF"), X, yy, r * 1.4, r); ctx.globalAlpha = .55; U.dessinerHalo(ctx, U.halo("#E8EEFF"), X + W * .12, yy, r * 1.8, r * 1.2); }
        { const al = Math.min(.92, (1 - k2) * 1.3), gw = ctx.createLinearGradient(fx - W * .02, 0, fx + W * .32, 0); gw.addColorStop(0, "rgba(244,247,255,0)"); gw.addColorStop(.45, `rgba(244,247,255,${al * .7})`); gw.addColorStop(1, `rgba(244,247,255,${al})`); ctx.globalAlpha = 1; ctx.fillStyle = gw; const f0 = Math.max(0, fx - W * .02); if (f0 < W) ctx.fillRect(f0, 0, W - f0, H); }
        if (!calme) for (let i = 0; i < 6; i++) poudre.push({ x: fx + (Math.random() - .3) * W * .1, y: Math.random() * H, vx: -H * (.5 + Math.random()), vy: -H * Math.random() * .3, a: 0, life: .6, r: 1.5 + Math.random() * 3 });
        ctx.globalAlpha = 1; } }
      // poudreuse derriere le curseur
      for (let i = traine.length - 1; i >= 0; i--) { const p = traine[i]; if (!calme) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; } if (p.a > p.life) { traine.splice(i, 1); continue; } const kk = 1 - p.a / p.life; ctx.fillStyle = `rgba(255,255,255,${kk * .8})`; ctx.beginPath(); ctx.arc(p.x, p.y, .8 + kk * 1.8, 0, 7); ctx.fill(); }
      U.dessinerNeige(ctx, neige, t, W, H, -.6 - gronde, px, calme);
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(6,6,20,.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
