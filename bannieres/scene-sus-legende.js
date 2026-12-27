/*
 * Banniere de rang SUS LEGENDE : coeur de glace rouge qui bat, couronne de givre doree. INTERACTIVE (plusieurs gestes).
 * Vide pourpre avec nebuleuse qui tourne lentement et etoiles, coeur taille comme une gemme (facettes rouges,
 * veines dorees qui s'allument), battement « boum-boum » avec halo, rayons et ondes de choc, couronne d'eclats de
 * glace et d'or qui tourne en 3D au-dessus du coeur, braises et flocons aspires en spirale, sol miroir de glace
 * avec reflet et veines lumineuses ou court chaque battement, givre dore qui envahit les bords a chaque pulsation.
 * Interactions :
 *  - approcher la souris du coeur : il bat plus vite et brille plus fort, il se tourne vers toi ;
 *  - bouger la souris : traine de braises ;
 *  - cliquer sur le coeur : « pulsation legendaire » (eclair, onde geante, la couronne explose puis se reforme, pluie d'or) ;
 *  - cliquer ailleurs : une fleur de givre pousse a cet endroit puis vole en eclats ;
 *  - maintenir appuye ailleurs : un rayon d'energie relie le coeur au curseur et se charge ; en relachant, explosion.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes["sus-legende"] = function (U) {
    let W, H, D, tel, R, HX, HY, HR, FL;
    let L = {}, stars = [], braises = [], ondes = [], fleurs = [], eclats = [], ors = [], eclats2 = [], veinesSol = [], pulsSol = [], couronne = [], traine = [];
    let mx = -1e4, my = -1e4, mon = 0, ph = 0, env = 0, legende = 0, charge = null, flash = 0, tiltX = 0, tiltY = 0, givre = .3;

    const trace = (x, pts, deja) => pts.forEach((p, i) => (i || deja) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
    function brisee(rr, a, b, rough, prof) {
      if (prof <= 0) return [a, b];
      const mx2 = (a[0] + b[0]) / 2, my2 = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, d = (rr() - .5) * l * rough;
      const m = [mx2 + nx * d, my2 + ny * d]; return brisee(rr, a, m, rough, prof - 1).slice(0, -1).concat(brisee(rr, m, b, rough, prof - 1));
    }
    /* contour de coeur normalise (rayon ~1) */
    function coeurPts(n) { const p = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); p.push([x / 17, y / 17 + .12]); } return p; }
    const dansCoeur = (x, y) => { const p = L.contour; let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

    /* coeur taille en gemme : sprite pre-calcule */
    function spriteCoeur(rad) {
      const sz = rad * 2.6, [c, x] = U.mk(sz, sz, D), o = sz / 2, N = 28, out = coeurPts(N), rr = U.rng(77);
      const P = (q, k) => [o + q[0] * rad * k, o + q[1] * rad * k];
      const ctr = [o - rad * .08, o - rad * .02], mid = out.map((q, i) => [o + q[0] * rad * (.56 + (rr() - .5) * .08), o + q[1] * rad * (.56 + (rr() - .5) * .08)]);
      const lum = [-.6, -.8]; // lumiere en haut a gauche
      const facette = (pts) => { const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3 - o, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3 - o, l = Math.hypot(cx, cy) || 1;
        let k = (cx / l * lum[0] + cy / l * lum[1]) * .5 + .5; k = U.clamp(k * .8 + (rr() - .5) * .35, 0, 1);
        const g = x.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); g.addColorStop(0, U.mix("#3A0008", "#FF2A44", k)); g.addColorStop(1, U.mix("#600010", "#FF7A8C", k * .9));
        x.fillStyle = g; x.beginPath(); trace(x, pts); x.closePath(); x.fill(); x.strokeStyle = `rgba(255,${150 + k * 90},${150 + k * 70},${.15 + k * .3})`; x.lineWidth = .8; x.stroke(); };
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; facette([ctr, mid[i], mid[j]]); facette([mid[i], P(out[i], 1), P(out[j], 1)]); facette([mid[i], P(out[j], 1), mid[j]]); }
      // reflet blanc et contour
      x.save(); x.beginPath(); trace(x, out.map(q => P(q, 1))); x.closePath(); x.clip();
      let g = x.createRadialGradient(o - rad * .4, o - rad * .45, 0, o - rad * .4, o - rad * .45, rad * .7); g.addColorStop(0, "rgba(255,220,226,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, sz, sz);
      g = x.createRadialGradient(o, o + rad * .3, rad * .2, o, o, rad * 1.1); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(60,0,12,.3)"); x.fillStyle = g; x.fillRect(0, 0, sz, sz);
      x.restore();
      x.strokeStyle = "rgba(255,220,170,.85)"; x.lineWidth = Math.max(1, rad * .02); x.lineJoin = "round"; x.beginPath(); trace(x, out.map(q => P(q, 1))); x.closePath(); x.stroke();
      // veines (fissures) dorees : memorisees pour les faire briller a chaque battement
      const veines = []; for (let i = 0; i < 9; i++) { const a = rr() * 6.283, end = [Math.cos(a) * .75, Math.sin(a) * .7 + .05]; const pts = brisee(rr, [-.08, -.02], end, .35, 4); veines.push(pts.filter(q => dansCoeur(q[0], q[1]))); }
      x.strokeStyle = "rgba(255,200,120,.35)"; x.lineWidth = Math.max(.7, rad * .01); veines.forEach(v => { if (v.length < 2) return; x.beginPath(); trace(x, v.map(q => P(q, 1))); x.stroke(); });
      return { c, sz, veines };
    }
    function eclat(x, len, wd, a) { // eclat de couronne (cristal), pointe vers le haut dans le repere local
      const g = x.createLinearGradient(-wd, 0, wd, 0); g.addColorStop(0, `rgba(150,96,24,${a})`); g.addColorStop(.4, `rgba(240,196,96,${a})`); g.addColorStop(.55, `rgba(255,246,214,${a})`); g.addColorStop(1, `rgba(196,140,52,${a})`);
      x.fillStyle = g; x.beginPath(); x.moveTo(0, -len); x.lineTo(wd, -len * .25); x.lineTo(wd * .55, 0); x.lineTo(-wd * .55, 0); x.lineTo(-wd, -len * .3); x.closePath(); x.fill();
      x.strokeStyle = `rgba(255,250,235,${a * .8})`; x.lineWidth = .7; x.beginPath(); x.moveTo(0, -len); x.lineTo(wd * .1, 0); x.stroke();
    }
    function fleur(x, y, taille) { // fleur de givre a 6 branches (segments pre-calcules)
      const segs = [], rr = Math.random; const br = (X, Y, a, l, dp, t0) => { if (dp <= 0 || l < 1.5) return; const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l; segs.push([X, Y, X2, Y2, t0, t0 + l / taille, dp]);
        for (let j = 1; j <= 2; j++) { const k = j / 3, bx = X + (X2 - X) * k, by = Y + (Y2 - Y) * k, tt = t0 + l * k / taille; br(bx, by, a + 1.05, l * .42, dp - 1, tt); br(bx, by, a - 1.05, l * .42, dp - 1, tt); }
        br(X2, Y2, a, l * .5, dp - 1, t0 + l / taille); };
      const a0 = rr() * 6.283; for (let i = 0; i < 6; i++) br(x, y, a0 + i * Math.PI / 3, taille * .55, 4, 0);
      fleurs.push({ x, y, segs, a: 0, taille });
    }
    function burst(x, y, n, fort) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = H * (.2 + Math.random() * (fort ? 1.2 : .6)); ors.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - H * .1, a: 0, life: .8 + Math.random() * 1, rouge: Math.random() < .4, r: 1 + Math.random() * 2 }); } }
    function pulsationLegendaire() { legende = 1; flash = 1; givre = 1; ondes.push({ x: HX, y: HY, a: 0, fort: 1 }); burst(HX, HY, 120, true); couronne.forEach(c => { c.vole = 1; c.vr = (Math.random() - .5) * 8; }); }
    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; charge = null; return; }
      const dx = x - mx, dy = y - my; mx = x; my = y; mon = 1;
      if (type === "move" && Math.hypot(dx, dy) > 2 && traine.length < 140) traine.push({ x, y, vx: -dx * .5 + (Math.random() - .5) * H * .05, vy: -dy * .5 - H * .04, a: 0, life: .7 + Math.random() * .5 });
      if (type === "down") { if (dansCoeur((x - HX) / HR, (y - HY) / HR)) pulsationLegendaire(); else charge = { x, y, t0: performance.now() / 1000 }; }
      if (type === "up" && charge) { const d = performance.now() / 1000 - charge.t0; if (d < .3) fleur(x, y, H * .12); else { const k = Math.min(1, d / 2); fleur(x, y, H * (.15 + k * .15)); ondes.push({ x, y, a: 0, fort: .4 + k * .6 }); burst(x, y, Math.round(30 + k * 70), k > .6); flash = Math.max(flash, .3 + k * .5); givre = Math.min(1, givre + k * .5); } charge = null; }
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(1999);
      HX = W * (tel ? .8 : .86); HY = H * (tel ? .3 : .4); HR = H * (tel ? .15 : .19); FL = H * (tel ? .84 : .8);
      stars = []; braises = []; ondes = []; fleurs = []; ors = []; couronne = []; traine = []; pulsSol = []; veinesSol = [];
      L.contour = coeurPts(64);
      /* fond : vide pourpre + nebuleuse (tourne autour du coeur) */
      let [c, x] = U.mk(W, H, D), g = x.createRadialGradient(HX, HY, 0, HX, HY, W * 1.1);
      g.addColorStop(0, "#3A0A1E"); g.addColorStop(.25, "#1E0614"); g.addColorStop(.6, "#0C030C"); g.addColorStop(1, "#040106"); x.fillStyle = g; x.fillRect(0, 0, W, H); L.fond = c;
      const NR = Math.ceil(Math.hypot(W, H) * 2.2);[c, x] = U.mk(NR, NR, 1); const n0 = NR / 2;
      for (let i = 0; i < 160; i++) { const a = R() * 6.283, rr = NR * (.05 + Math.pow(R(), .7) * .45), sp = a + rr / NR * 6, X = n0 + Math.cos(sp) * rr, Y = n0 + Math.sin(sp) * rr * .8, rad = H * (.06 + R() * .16), col = R() < .55 ? "200,30,60" : R() < .6 ? "230,170,70" : "120,30,120";
        const gg = x.createRadialGradient(X, Y, 0, X, Y, rad); gg.addColorStop(0, `rgba(${col},${.04 + R() * .06})`); gg.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gg; x.fillRect(X - rad, Y - rad, rad * 2, rad * 2); }
      for (let i = 0; i < 1600; i++) { const a = R() * 6.283, rr = NR * Math.pow(R(), .6) * .5, sp = a + rr / NR * 6; x.fillStyle = `rgba(255,${200 + R() * 55},${200 + R() * 55},${.15 + R() * .4})`; x.fillRect(n0 + Math.cos(sp) * rr, n0 + Math.sin(sp) * rr * .8, 1, 1); }
      L.neb = c; L.nr = NR;
      for (let i = 0; i < 220; i++) stars.push({ x: R() * W, y: R() * FL, r: R() < .06 ? 1.5 : R() * 1 + .3, p: R() * 9, s: .5 + R() * 2 });
      /* coeur + couronne */
      L.coeur = spriteCoeur(HR);
      for (let i = 0; i < 16; i++) couronne.push({ a: i / 16 * 6.283, len: HR * (.22 + (i % 2 ? .08 : .22) + R() * .06), wd: HR * (.06 + R() * .03), vole: 0, off: 0, rot: 0, vr: 0 });
      /* sol miroir : veines rayonnantes */
      for (let i = 0; i < 18; i++) { const k = (i + .5) / 18, ex = U.lerp(-W * .2, W * 1.2, k) + (R() - .5) * W * .05; veinesSol.push(brisee(R, [HX + (R() - .5) * HR * .3, FL + 2], [ex, H + 4], .12, 4)); }
      [c, x] = U.mk(W, H - FL, D); g = x.createLinearGradient(0, 0, 0, H - FL); g.addColorStop(0, "rgba(40,6,18,.3)"); g.addColorStop(1, "rgba(10,2,8,.78)"); x.fillStyle = g; x.fillRect(0, 0, W, H - FL);
      x.strokeStyle = "rgba(255,180,190,.06)"; x.lineWidth = 1; for (let i = 0; i < 14; i++) { const y = Math.pow(i / 14, 1.6) * (H - FL); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
      veinesSol.forEach(v => { x.strokeStyle = "rgba(255,120,140,.12)"; x.lineWidth = 1; x.beginPath(); trace(x, v.map(p => [p[0], p[1] - FL])); x.stroke(); });
      L.sol = c;
      /* givre des bords (fractal, dore) */
      [c, x] = U.mk(W, H, D); x.lineCap = "round"; const rr2 = U.rng(5);
      const br = (X, Y, a, l, dp) => { if (dp <= 0 || l < 1.5) return; const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l; x.strokeStyle = `rgba(255,236,200,${.18 + dp * .08})`; x.lineWidth = Math.max(.35, dp * .3); x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke();
        for (let j = 1; j <= 3; j++) { const k = j / 4, bx = X + (X2 - X) * k, by = Y + (Y2 - Y) * k; br(bx, by, a + 1.05, l * .36 * (1 - k * .3), dp - 1); br(bx, by, a - 1.05, l * .36 * (1 - k * .3), dp - 1); } br(X2, Y2, a + (rr2() - .5) * .5, l * .6, dp - 1); };
      [[0, 0, 0, Math.PI / 2], [W, 0, Math.PI / 2, Math.PI], [0, H, -Math.PI / 2, 0], [W, H, Math.PI, Math.PI * 1.5]].forEach(([cx, cy, a0, a1]) => { for (let i = 0; i < 7; i++) br(cx, cy, a0 + (a1 - a0) * (i + .5) / 7 + (rr2() - .5) * .15, H * (.16 + rr2() * .14), 5);
        const q = x.createRadialGradient(cx, cy, 0, cx, cy, H * .55); q.addColorStop(0, "rgba(255,230,200,.3)"); q.addColorStop(1, "rgba(255,230,200,0)"); x.fillStyle = q; x.fillRect(0, 0, W, H); });
      L.givre = c;
      for (let i = 0; i < (tel ? 120 : 220); i++) braises.push(nouvelleBraise(true));
      L.orbite = []; for (let i = 0; i < (tel ? 9 : 16); i++) { const n = 5 + Math.floor(R() * 3), pts = []; for (let j = 0; j < n; j++) { const a = j / n * 6.283 + (R() - .5) * .6, r = .5 + R() * .5; pts.push([Math.cos(a) * r, Math.sin(a) * r * (1.4 + R())]); }
        L.orbite.push({ pts, a: R() * 6.283, v: (.03 + R() * .05) * (R() < .5 ? 1 : -1), rx: W * (.25 + R() * .55), ry: H * (.12 + R() * .3), s: H * (.012 + R() * .03), rot: R() * 6, vr: (R() - .5) * .8, z: R() }); }
    }
    function nouvelleBraise(init) { const a = Math.random() * 6.283, r = HR * (1.2 + Math.random() * 4.5) * (init ? Math.random() * .8 + .3 : 1); return { a, r, v: .2 + Math.random() * .6, z: Math.random(), col: Math.random() < .5 ? "255,190,110" : Math.random() < .6 ? "255,90,110" : "255,255,255" }; }

    function draw(ctx, t, dt, px, py, calme) {
      // rythme cardiaque : plus rapide quand la souris est pres du coeur
      const dm = mon ? Math.hypot(mx - HX, my - HY) / (HR * 4) : 9, proche = U.clamp(1 - dm, 0, 1), periode = U.lerp(1.25, .5, proche) * (charge ? .7 : 1);
      if (!calme) { const avant = ph; ph = (ph + dt / periode) % 1; if (ph < avant) { ondes.push({ x: HX, y: HY, a: 0, fort: .35 + proche * .4 }); pulsSol.push({ a: 0 }); givre = Math.min(1, givre + .12); } }
      const gau = (v, m, s) => Math.exp(-((v - m) ** 2) / (2 * s * s));
      env = calme ? .4 : gau(ph, .06, .035) + .6 * gau(ph, .27, .04);
      if (!calme) { legende *= Math.pow(.15, dt); flash *= Math.pow(.03, dt); givre += (.3 - givre) * Math.min(1, dt * .5); }
      const tx = mon ? U.clamp((mx - HX) / W * 2, -1, 1) : Math.sin(t * .3) * .3, ty = mon ? U.clamp((my - HY) / H * 2, -1, 1) : Math.cos(t * .25) * .2; tiltX += (tx - tiltX) * .05; tiltY += (ty - tiltY) * .05;
      const off = n => px * n + Math.sin(t * .05) * n * .3;
      ctx.drawImage(L.fond, 0, 0, W, H);
      ctx.save(); ctx.translate(HX + off(1), HY); ctx.rotate(t * .015); ctx.globalAlpha = .9 + env * .1; ctx.drawImage(L.neb, -L.nr / 2, -L.nr / 2, L.nr, L.nr); ctx.restore(); ctx.globalAlpha = 1;
      for (const s of stars) { const a = .3 + .6 * (.5 + .5 * Math.sin(t * s.s + s.p)); ctx.fillStyle = `rgba(255,236,230,${a})`; ctx.beginPath(); ctx.arc(s.x - px * 2, s.y - py, s.r * .6, 0, 7); ctx.fill(); }
      // eclats de glace en orbite (s'eclairent quand leur face regarde le coeur)
      for (const o of L.orbite) { if (!calme) { o.a += dt * o.v * (1 + legende * 6); o.rot += dt * o.vr; } const X = HX + Math.cos(o.a) * o.rx + px * o.z * 10, Y = HY + Math.sin(o.a) * o.ry, sc2 = o.s * (.6 + o.z * .7) * (1 + env * .05), fl = .5 + .5 * Math.cos(o.rot * 2 - o.a);
        ctx.save(); ctx.translate(X, Y); ctx.rotate(o.rot); ctx.scale(sc2, sc2); const gg = ctx.createLinearGradient(-1, -1, 1, 1); gg.addColorStop(0, `rgba(255,${120 + fl * 100},${130 + fl * 90},${.35 + o.z * .4})`); gg.addColorStop(1, `rgba(90,10,30,${.4 + o.z * .4})`);
        ctx.fillStyle = gg; ctx.beginPath(); trace(ctx, o.pts); ctx.closePath(); ctx.fill(); ctx.strokeStyle = `rgba(255,220,200,${.3 + fl * .5})`; ctx.lineWidth = 1.2 / sc2; ctx.stroke(); ctx.restore();
        if (fl > .9) { ctx.globalCompositeOperation = "lighter"; U.scintille(ctx, X, Y, sc2 * 1.5, (fl - .9) * 8, "rgba(255,230,210,1)"); ctx.globalCompositeOperation = "source-over"; } }
      const hx = HX + off(6), hy = HY, sc = 1 + env * .07 + legende * .15, R2 = HR * sc;
      // rayons qui tournent depuis le coeur
      ctx.globalCompositeOperation = "lighter";
      const rg = ctx.createRadialGradient(hx, hy, 0, hx, hy, W * .9); rg.addColorStop(0, `rgba(255,120,120,${.22 + env * .2 + legende * .4})`); rg.addColorStop(.4, "rgba(255,170,90,.06)"); rg.addColorStop(1, "rgba(255,170,90,0)"); ctx.fillStyle = rg;
      for (let i = 0; i < 14; i++) { const a0 = i / 14 * 6.283 + t * .06, wa = .04 + .03 * U.nz(i * 3 + t * .2); for (const [m, aa] of [[.5, .5], [1.3, .3]]) { ctx.globalAlpha = aa * (.5 + .5 * U.nz(i * 7 + t * .3)); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a0 - wa * m) * W, hy + Math.sin(a0 - wa * m) * W); ctx.lineTo(hx + Math.cos(a0 + wa * m) * W, hy + Math.sin(a0 + wa * m) * W); ctx.closePath(); ctx.fill(); } }
      ctx.globalAlpha = .55 + env * .45 + legende; U.dessinerHalo(ctx, U.halo("#FF3048"), hx, hy, R2 * 3.2); ctx.globalAlpha = .4 + env * .3; U.dessinerHalo(ctx, U.halo("#FFB070"), hx, hy, R2 * 1.8); ctx.globalAlpha = 1;
      // braises aspirees en spirale (derriere)
      const drawBraise = (b, front) => { const X = hx + Math.cos(b.a) * b.r, Y = hy + Math.sin(b.a) * b.r * .45; if ((Math.sin(b.a) > 0) !== front) return; const k = U.clamp(1 - b.r / (HR * 5), 0, 1);
        ctx.fillStyle = `rgba(${b.col},${(.3 + k * .6) * (front ? 1 : .55)})`; ctx.beginPath(); ctx.arc(X, Y, .6 + b.z * 1.4 * (front ? 1 : .7), 0, 7); ctx.fill(); };
      for (const b of braises) { if (!calme) { b.a += dt * b.v * (HR * 2 / b.r) * (1 + proche + legende * 3); b.r -= dt * HR * (.12 + env * .25 + legende * 1.5) * b.v; if (mon) { /* legere attraction vers le curseur */ } if (b.r < HR * .75) Object.assign(b, nouvelleBraise(false)); } drawBraise(b, false); }
      ctx.globalCompositeOperation = "source-over";
      // couronne : eclats de l'arriere
      const crY = hy - R2 * .62, crRx = R2 * .72, crRy = R2 * .17, rotC = t * .35;
      const dessinerCouronne = (devant) => { for (const c of couronne) { const a = c.a + rotC, s = Math.sin(a); if ((s > 0) !== devant) continue;
        if (!calme) { if (c.vole) { c.off += dt * H * 1.6 * c.vole; c.vole *= Math.pow(.2, dt); c.rot += c.vr * dt; if (c.vole < .02) c.vole = 0; } else { c.off *= Math.pow(.02, dt); c.rot *= Math.pow(.05, dt); } }
        const X = hx + Math.cos(a) * crRx * (1 + c.off / H), Y = crY + s * crRy - c.off * .6 * (1 - Math.abs(Math.cos(a))) + (env * -R2 * .04), dep = (s + 1) / 2;
        ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.cos(a) * .35 + c.rot); const k = .75 + dep * .25; ctx.scale(k * (.6 + .4 * Math.abs(Math.cos(a))) + .4 * (1 - Math.abs(Math.cos(a))), k); eclat(ctx, c.len, c.wd, devant ? 1 : .55); ctx.restore(); } };
      dessinerCouronne(false);
      // anneau d'or de la couronne
      ctx.strokeStyle = `rgba(255,214,140,${.35 + env * .3})`; ctx.lineWidth = Math.max(1, R2 * .03); ctx.beginPath(); ctx.ellipse(hx, crY, crRx, crRy, 0, Math.PI, 0); ctx.stroke();
      // le coeur (bat, se penche vers la souris)
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(tiltX * .12); ctx.scale(sc * (1 - Math.abs(tiltX) * .06), sc * (1 - Math.abs(tiltY) * .04)); const cz = L.coeur;
      ctx.drawImage(cz.c, -cz.sz / 2 + tiltX * HR * .04, -cz.sz / 2 + tiltY * HR * .03, cz.sz, cz.sz);
      // veines qui s'allument a chaque battement + coeur lumineux
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      cz.veines.forEach((v, i) => { if (v.length < 2) return; const a = U.clamp(env * 1.3 + legende - i * .02, 0, 1); ctx.strokeStyle = `rgba(255,210,130,${a * .9})`; ctx.lineWidth = Math.max(.8, HR * .018); ctx.beginPath(); trace(ctx, v.map(q => [q[0] * HR, q[1] * HR])); ctx.stroke(); });
      ctx.globalAlpha = Math.min(1, .2 + env * .45 + legende); U.dessinerHalo(ctx, U.halo("#FF8060", 1), -HR * .08, 0, HR * (.35 + env * .2)); ctx.globalAlpha = 1;
      // reflet qui glisse sur les facettes
      ctx.save(); ctx.beginPath(); trace(ctx, L.contour.map(q => [q[0] * HR, q[1] * HR])); ctx.closePath(); ctx.clip(); { const fg = ctx.createRadialGradient(-HR * .1, HR * .05, 0, 0, 0, HR * 1.1); fg.addColorStop(0, `rgba(255,70,80,${.35 + env * .4 + legende * .4})`); fg.addColorStop(.6, `rgba(200,10,40,${.25 + env * .2})`); fg.addColorStop(1, "rgba(120,0,20,0)"); ctx.fillStyle = fg; ctx.fillRect(-HR * 1.3, -HR * 1.3, HR * 2.6, HR * 2.6); } const sw = ((t * .25) % 2 - 1) * HR * 2; const sg = ctx.createLinearGradient(sw - HR * .3, -HR, sw + HR * .3, HR); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(.5, "rgba(255,240,240,.28)"); sg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = sg; ctx.fillRect(-HR * 1.3, -HR * 1.3, HR * 2.6, HR * 2.6); ctx.restore();
      ctx.restore(); ctx.globalCompositeOperation = "source-over";
      dessinerCouronne(true);
      ctx.strokeStyle = `rgba(255,230,170,${.5 + env * .4})`; ctx.lineWidth = Math.max(1.2, R2 * .035); ctx.beginPath(); ctx.ellipse(hx, crY, crRx, crRy, 0, 0, Math.PI); ctx.stroke();
      ctx.globalCompositeOperation = "lighter"; for (const b of braises) drawBraise(b, true); ctx.globalCompositeOperation = "source-over";
      // rayon d'energie en charge (maintenir appuye)
      if (charge && mon) { const k = Math.min(1, (performance.now() / 1000 - charge.t0) / 2), pts = brisee(Math.random, [hx, hy], [mx, my], .12 + k * .1, 5);
        ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";
        for (const [m, col] of [[10, `rgba(255,60,80,${.12 + k * .15})`], [4, `rgba(255,170,110,${.3 + k * .3})`], [1.4, `rgba(255,250,240,${.7 + k * .3})`]]) { ctx.strokeStyle = col; ctx.lineWidth = m * (.4 + k); ctx.beginPath(); trace(ctx, pts); ctx.stroke(); }
        ctx.globalAlpha = .5 + k * .5; U.dessinerHalo(ctx, U.halo("#FF6070"), mx, my, H * (.04 + k * .1)); U.dessinerHalo(ctx, U.halo("#FFF0E0", 1), mx, my, H * (.01 + k * .03)); ctx.globalAlpha = 1;
        if (Math.random() < .5) ors.push({ x: mx + (Math.random() - .5) * H * .15, y: my + (Math.random() - .5) * H * .15, vx: 0, vy: 0, a: 0, life: .4, rouge: true, r: 1, aspire: [mx, my] });
        ctx.globalCompositeOperation = "source-over"; }
      // ondes de choc
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; if (!calme) o.a += dt * (o.fort > .9 ? .7 : 1); if (o.a > 1.4) { ondes.splice(i, 1); continue; } const k = o.a / 1.4, r = HR * .9 + k * W * (.35 + o.fort * .6);
        ctx.strokeStyle = `rgba(255,${120 + 100 * k},${110 + 60 * k},${(1 - k) * .55 * o.fort})`; ctx.lineWidth = (1 - k) * (2 + o.fort * 5) + .5; ctx.beginPath(); ctx.ellipse(o.x + off(6), o.y, r, r * .8, 0, 0, 7); ctx.stroke(); }
      // sol miroir : reflet + veines ou court le battement
      const cv = ctx.canvas, LH = H - FL;
      for (let y = 0; y < LH; y += 2) { const sy = FL - y * 1.3 - 2; if (sy < 0) break; const wv = Math.sin(y * .2 + t * 1.2) * (.4 + y * .03); ctx.drawImage(cv, 0, Math.floor(sy * D), cv.width, Math.ceil(2 * D), wv, FL + y, W, 2); }
      ctx.drawImage(L.sol, 0, FL, W, LH);
      ctx.strokeStyle = `rgba(255,200,180,${.35 + env * .3})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, FL + .5); ctx.lineTo(W, FL + .5); ctx.stroke();
      ctx.globalCompositeOperation = "lighter";
      for (let i = pulsSol.length - 1; i >= 0; i--) { const p = pulsSol[i]; if (!calme) p.a += dt * .9; if (p.a > 1) { pulsSol.splice(i, 1); continue; }
        veinesSol.forEach(v => { const idx = Math.min(v.length - 1, Math.floor(p.a * (v.length - 1))), q = v[idx]; ctx.globalAlpha = (1 - p.a) * .9; U.dessinerHalo(ctx, U.halo("#FF7080", 1), q[0] + off(6) * (1 - p.a), q[1], H * .012 + p.a * H * .01);
          ctx.strokeStyle = `rgba(255,130,140,${(1 - p.a) * .5})`; ctx.lineWidth = 1.2; ctx.beginPath(); trace(ctx, v.slice(Math.max(0, idx - 3), idx + 1)); ctx.stroke(); }); }
      ctx.globalAlpha = .35 + env * .3; U.dessinerHalo(ctx, U.halo("#FF4058"), hx, FL + LH * .15, R2 * 2, LH * .3); ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      // fleurs de givre (poussent puis volent en eclats)
      ctx.lineCap = "round";
      for (let i = fleurs.length - 1; i >= 0; i--) { const f = fleurs[i]; if (!calme) f.a += dt; const g2 = Math.min(1, f.a / .9);
        if (f.a > 3.2) { for (let j = 0; j < 26; j++) { const a = Math.random() * 6.283, v = H * (.2 + Math.random() * .5); eclats.push({ x: f.x + Math.cos(a) * f.taille * .3 * Math.random(), y: f.y + Math.sin(a) * f.taille * .3 * Math.random(), vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 0, rot: Math.random() * 6, vr: (Math.random() - .5) * 12, s: H * (.004 + Math.random() * .01) }); } fleurs.splice(i, 1); continue; }
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .5 * g2; U.dessinerHalo(ctx, U.halo("#FFD8B0"), f.x, f.y, f.taille * .7); ctx.globalAlpha = 1;
        for (const s of f.segs) { if (g2 < s[4]) continue; const k = U.clamp((g2 - s[4]) / Math.max(.001, s[5] - s[4]), 0, 1); ctx.strokeStyle = `rgba(255,${235 + s[6] * 5},${215 + s[6] * 8},${.5 + s[6] * .12})`; ctx.lineWidth = Math.max(.5, s[6] * .45); ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[0] + (s[2] - s[0]) * k, s[1] + (s[3] - s[1]) * k); ctx.stroke(); }
        ctx.globalCompositeOperation = "source-over"; }
      for (let i = eclats.length - 1; i >= 0; i--) { const e = eclats[i]; if (!calme) { e.a += dt; e.vy += H * .9 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vr * dt; } if (e.a > 1.2) { eclats.splice(i, 1); continue; }
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.globalAlpha = 1 - e.a / 1.2; ctx.fillStyle = "#FFE8D8"; ctx.beginPath(); ctx.moveTo(0, -e.s); ctx.lineTo(e.s * .5, 0); ctx.lineTo(0, e.s * .7); ctx.lineTo(-e.s * .5, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.globalAlpha = 1;
      // pluie d'or, etincelles, traine de braises
      ctx.globalCompositeOperation = "lighter";
      for (let i = ors.length - 1; i >= 0; i--) { const p = ors[i]; if (!calme) { p.a += dt; if (p.aspire) { p.x += (p.aspire[0] - p.x) * dt * 8; p.y += (p.aspire[1] - p.y) * dt * 8; } else { p.vy += H * .5 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; } } if (p.a > p.life) { ors.splice(i, 1); continue; }
        const k = 1 - p.a / p.life; U.scintille(ctx, p.x, p.y, p.r * (1 + k * 2.5), k, p.rouge ? "rgba(255,110,130,1)" : "rgba(255,220,140,1)"); }
      for (let i = traine.length - 1; i >= 0; i--) { const p = traine[i]; if (!calme) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; } if (p.a > p.life) { traine.splice(i, 1); continue; } const k = 1 - p.a / p.life;
        ctx.fillStyle = `rgba(255,${150 + k * 80},${100 + k * 60},${k})`; ctx.beginPath(); ctx.arc(p.x, p.y, .6 + k * 1.8, 0, 7); ctx.fill(); }
      if (mon) { ctx.globalAlpha = .25 + proche * .3; U.dessinerHalo(ctx, U.halo("#FF5068"), mx, my, H * (.04 + proche * .04)); ctx.globalAlpha = 1; }
      // givre dore qui envahit les bords a chaque pulsation
      ctx.globalAlpha = U.clamp(givre, 0, 1) * (.55 + env * .3); ctx.drawImage(L.givre, 0, 0, W, H); ctx.globalAlpha = 1;
      if (flash > .02) { ctx.fillStyle = `rgba(255,220,200,${flash * .35})`; ctx.fillRect(0, 0, W, H); }
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(6,0,4,.5)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
