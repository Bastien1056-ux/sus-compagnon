/*
 * Banniere de rang MAITRE : blizzard et eclairs violets (orage de neige), INTERACTIVE.
 * Nuages d'orage violets qui roulent et s'illuminent de l'interieur, eclairs ramifies (halo + coeur blanc),
 * le paysage (aiguilles rocheuses, aretes, obelisque de glace aux runes) n'apparait vraiment qu'a la lueur
 * des eclairs, secousse a l'impact, etincelles, onde de choc qui repousse la neige, neige chassee a
 * l'horizontale en trainees, rafales et neige arrachee aux congeres.
 * Interaction : la neige tourbillonne autour de la souris (ou du doigt) avec de petites decharges
 * electriques ; un clic / une touche fait tomber un eclair a cet endroit.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes.maitre = function (U) {
    let W, H, D, tel, R, HZ;
    let L = {}, neige = [], bolts = [], sparks = [], ondes = [], crepit = [], spin = [], cibles = [], runes = [], obel = null, flashNuage = [];
    let mx = -1e4, my = -1e4, mon = 0, nextBolt = 2, nextCrepit = 0, nextCloud = 1, flash = 0, choc = 0, vent = 1;

    const trace = (x, pts, deja) => pts.forEach((p, i) => (i || deja) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
    function brisee(rr, a, b, rough, prof) {
      if (prof <= 0) return [a, b];
      const mx2 = (a[0] + b[0]) / 2, my2 = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, d = (rr() - .5) * l * rough;
      const m = [mx2 + nx * d, my2 + ny * d]; return brisee(rr, a, m, rough, prof - 1).slice(0, -1).concat(brisee(rr, m, b, rough, prof - 1));
    }
    /* paysage en deux versions identiques : sombre (orage) et eclairee (lueur d'eclair) */
    function paysage(x, lit, couche) {
      const rr = U.rng(couche * 101 + 7), col = lit ? { roc: "#7A58B8", roc2: "#4A2E80", nei: "#F0E6FF", nei2: "#B8A0F0", rim: "rgba(255,250,255,.95)" } : { roc: "#150C28", roc2: "#0C0618", nei: "#3A2E66", nei2: "#241A48", rim: "rgba(150,110,230,.25)" };
      if (couche === 0) { // aiguilles lointaines
        const n = tel ? 7 : 12; for (let i = 0; i < n; i++) { const cx = W * (i + .3 + rr() * .4) / n, h = H * (.08 + rr() * .16) * (Math.abs(cx / W - .5) > .2 ? 1.25 : .7), wl = h * (.25 + rr() * .3), wr = h * (.25 + rr() * .3), base = HZ;
          const gL = brisee(rr, [cx - wl, base + 2], [cx, base - h], .25, 4), gR = brisee(rr, [cx, base - h], [cx + wr, base + 2], .25, 4);
          x.beginPath(); trace(x, gL); trace(x, gR.slice(1), true); x.closePath(); let g = x.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, col.roc); g.addColorStop(1, col.roc2); x.fillStyle = g; x.fill();
          x.save(); x.clip(); x.fillStyle = col.nei2; x.beginPath(); trace(x, gR); x.lineTo(cx + wr * .2, base); x.closePath(); x.globalAlpha = .5; x.fill(); x.globalAlpha = 1;
          x.fillStyle = col.nei; x.beginPath(); x.moveTo(cx - wl, base - h * .55); trace(x, gL.filter(p => p[1] < base - h * .5), true); trace(x, gR.filter(p => p[1] < base - h * .5), true); x.lineTo(cx + wr, base - h * .5); for (let k = 0; k < 6; k++) x.lineTo(cx + wr - (wl + wr) * (k + 1) / 7, base - h * (.45 + rr() * .2)); x.closePath(); x.fill(); x.restore();
          x.strokeStyle = col.rim; x.lineWidth = lit ? 1.4 : .8; x.beginPath(); trace(x, gL.slice(Math.floor(gL.length * .4))); trace(x, gR.slice(0, Math.floor(gR.length * .5)), true); x.stroke();
          if (!lit) cibles.push([cx, base - h]); }
        x.fillStyle = lit ? "#5A3E90" : "#100820"; x.fillRect(0, HZ, W, H - HZ);
      }
      if (couche === 1) { // arete avec l'obelisque
        const pts = []; for (let i = 0; i <= 60; i++) { const k = i / 60; pts.push([W * (-.05 + 1.1 * k), H * (tel ? .78 : .74) - Math.sin(k * Math.PI * 1.1 + .2) * H * .06 - (k > .7 ? (k - .7) * H * .25 : 0) + (U.fbm(k * 7 + 3) - .5) * H * .04]); }
        x.beginPath(); trace(x, pts); x.lineTo(W * 1.05, H + 2); x.lineTo(-W * .05, H + 2); x.closePath(); let g = x.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, col.nei); g.addColorStop(1, col.nei2); x.fillStyle = g; x.fill();
        x.save(); x.clip();
        // ombre douce sous la crete + vagues de neige (sastrugi)
        g = x.createLinearGradient(0, H * .62, 0, H); g.addColorStop(0, lit ? "rgba(255,255,255,.25)" : "rgba(80,60,140,.15)"); g.addColorStop(.35, "rgba(0,0,0,0)"); g.addColorStop(1, lit ? "rgba(40,20,90,.45)" : "rgba(0,0,10,.4)"); x.fillStyle = g; x.fillRect(-W * .05, H * .55, W * 1.1, H * .5);
        for (let i = 0; i < 34; i++) { const cx = rr() * W, cy = H * (.76 + rr() * .22), ww = W * (.03 + rr() * .09);
          x.strokeStyle = lit ? "rgba(255,255,255,.45)" : "rgba(120,100,200,.18)"; x.lineWidth = 1; x.beginPath(); x.moveTo(cx - ww / 2, cy); x.quadraticCurveTo(cx, cy - H * .012, cx + ww / 2, cy + H * .004); x.stroke();
          x.strokeStyle = lit ? "rgba(60,30,120,.35)" : "rgba(0,0,10,.25)"; x.beginPath(); x.moveTo(cx - ww / 2, cy + 1.5); x.quadraticCurveTo(cx, cy - H * .008, cx + ww / 2, cy + H * .006); x.stroke(); }
        // affleurements rocheux enneiges
        for (let i = 0; i < (tel ? 3 : 5); i++) { const p = pts[Math.floor((.08 + rr() * .55) * pts.length)], rw = H * (.04 + rr() * .05), rh = rw * (.7 + rr() * .6), by = p[1] + rh * .7;
          const sil = brisee(rr, [p[0] - rw, by], [p[0] - rw * .2, by - rh], .3, 3).concat(brisee(rr, [p[0] - rw * .2, by - rh], [p[0] + rw * .5, by - rh * .75], .25, 2).slice(1), brisee(rr, [p[0] + rw * .5, by - rh * .75], [p[0] + rw, by], .3, 3).slice(1));
          x.fillStyle = lit ? "#5A3C96" : "#0E0820"; x.beginPath(); trace(x, sil); x.closePath(); x.fill();
          x.fillStyle = lit ? "#8C6CCC" : "#1A1034"; x.beginPath(); trace(x, sil.slice(Math.floor(sil.length * .45))); x.lineTo(p[0] + rw * .1, by); x.closePath(); x.fill();
          x.fillStyle = col.nei; x.beginPath(); trace(x, sil.slice(2, -2)); for (let k = sil.length - 3; k >= 2; k--) x.lineTo(sil[k][0], sil[k][1] + rh * (.08 + .1 * rr())); x.closePath(); x.fill();
          x.strokeStyle = col.rim; x.lineWidth = lit ? 1.3 : .7; x.beginPath(); trace(x, sil.slice(Math.floor(sil.length * .3), Math.floor(sil.length * .75))); x.stroke(); }
        x.restore();
        x.strokeStyle = col.rim; x.lineWidth = lit ? 1.6 : .9; x.beginPath(); trace(x, pts); x.stroke();
        if (!lit) for (let i = 4; i < pts.length; i += 6) cibles.push(pts[i]);
        // obelisque de glace
        const ox = W * (tel ? .84 : .86), oi = Math.round((ox / W + .05) / 1.1 * 60), ob = pts[oi][1] + H * .01, oh = H * (tel ? .36 : .42), ow = H * .045;
        const P = [[ox - ow, ob], [ox - ow * .7, ob - oh * .88], [ox, ob - oh], [ox + ow * .7, ob - oh * .88], [ox + ow, ob]];
        x.beginPath(); trace(x, P); x.closePath(); g = x.createLinearGradient(ox - ow, 0, ox + ow, 0);
        if (lit) { g.addColorStop(0, "#8A64D8"); g.addColorStop(.5, "#E4D4FF"); g.addColorStop(1, "#B898F4"); } else { g.addColorStop(0, "#1A1036"); g.addColorStop(.5, "#3A2470"); g.addColorStop(1, "#24164A"); }
        x.fillStyle = g; x.fill(); x.strokeStyle = lit ? "rgba(255,255,255,.9)" : "rgba(170,130,255,.35)"; x.lineWidth = 1; x.stroke();
        x.beginPath(); x.moveTo(ox, ob - oh); x.lineTo(ox + ow * .05, ob); x.strokeStyle = lit ? "rgba(255,255,255,.6)" : "rgba(170,130,255,.2)"; x.stroke();
        x.fillStyle = col.nei; x.beginPath(); x.ellipse(ox, ob, ow * 1.8, ow * .4, 0, Math.PI, 0); x.fill();
        if (!lit) { obel = { x: ox, top: ob - oh, base: ob, w: ow }; runes = []; for (let i = 0; i < 6; i++) runes.push({ y: ob - oh * (.18 + i * .12), g: Math.floor(rr() * 6), e: 0, ph: rr() * 9 }); }
      }
      if (couche === 2) { // congeres du premier plan
        const bank = (x0, x1, yb, amp, sd) => { const pts = []; for (let X = x0; X <= x1; X += 3) { const k = (X - x0) / (x1 - x0); pts.push([X, yb - amp * Math.sin(k * Math.PI) * (.7 + .3 * U.fbm(k * 4 + sd))]); }
          x.beginPath(); trace(x, pts); x.lineTo(x1, H + 2); x.lineTo(x0, H + 2); x.closePath(); const g = x.createLinearGradient(0, yb - amp, 0, H); g.addColorStop(0, col.nei); g.addColorStop(1, col.nei2); x.fillStyle = g; x.fill();
          x.strokeStyle = col.rim; x.lineWidth = lit ? 1.6 : .8; x.beginPath(); trace(x, pts); x.stroke();
          if (!lit) for (let i = 4; i < pts.length - 4; i += 8) spin.push({ x: pts[i][0], y: pts[i][1] }); };
        bank(-W * .1, W * .34, H * 1.01, H * .1, 2); bank(W * .66, W * 1.1, H * 1.01, H * .09, 7);
        // arbre mort tordu (revele par les eclairs)
        const ax = W * (tel ? .16 : .2), ay = H * .97, ah = H * (tel ? .32 : .4);
        const branche = (X, Y, a, l, wd, dp) => { if (dp <= 0 || l < H * .01) return; const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l, cX = (X + X2) / 2 + Math.cos(a + 1.57) * l * .15, cY = (Y + Y2) / 2 + Math.sin(a + 1.57) * l * .15;
          x.strokeStyle = lit ? "#3A2460" : "#06030C"; x.lineWidth = Math.max(.6, wd); x.lineCap = "round"; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(cX, cY, X2, Y2); x.stroke();
          if (lit && wd > 1.5) { x.strokeStyle = "rgba(240,230,255,.7)"; x.lineWidth = Math.max(.5, wd * .3); x.beginPath(); x.moveTo(X, Y - wd * .3); x.quadraticCurveTo(cX, cY - wd * .3, X2, Y2 - wd * .3); x.stroke(); }
          const n = dp > 3 ? 3 : 2; for (let j = 0; j < n; j++) branche(X2, Y2, a + (rr() - .5) * 1.4 - .15, l * (.55 + rr() * .25), wd * .62, dp - 1); };
        branche(ax, ay, -Math.PI / 2 + .1, ah * .38, H * .02, 6);
      }
    }
    /* nuages d'orage tuilables (basse resolution = doux) */
    function nuages(seed, a) { const k = 3, cw = W * 1.6, ch = H * .55, c = document.createElement("canvas"); c.width = Math.ceil(cw / k); c.height = Math.ceil(ch / k); const x = c.getContext("2d"), rr = U.rng(seed), w = c.width, h = c.height;
      for (let i = 0; i < 160; i++) { const X = rr() * w, Y = h * (.05 + Math.pow(rr(), 1.4) * .75), r = h * (.08 + rr() * .2);
        for (const dc of [-w, 0, w]) { const g = x.createRadialGradient(X + dc, Y + r * .3, 0, X + dc, Y, r); g.addColorStop(0, `rgba(${60 + rr() * 30},${30 + rr() * 20},${110 + rr() * 40},${a})`); g.addColorStop(.6, `rgba(30,16,64,${a * .6})`); g.addColorStop(1, "rgba(20,10,44,0)"); x.fillStyle = g; x.beginPath(); x.ellipse(X + dc, Y, r * 1.8, r, 0, 0, 7); x.fill(); } }
      return c; }
    /* eclair ramifie */
    function eclair(x0, y0, x1, y1, w, prof, segs) {
      const rr = Math.random, pts = brisee(rr, [x0, y0], [x1, y1], .3, prof);
      for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w * (1 - i / pts.length * .5)]);
      if (prof > 3) for (let i = 2; i < pts.length - 2; i++) if (rr() < .14) { const p = pts[i], l = Math.hypot(x1 - x0, y1 - y0) * (.15 + rr() * .3), a = Math.atan2(y1 - y0, x1 - x0) + (rr() - .5) * 1.6; eclair(p[0], p[1], p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, w * .45, prof - 2, segs); }
      return segs;
    }
    function frapper(x1, y1, fort, sol) {
      const x0 = x1 + (Math.random() - .5) * W * .2, segs = eclair(x0, -H * .02, x1, y1, H * (fort ? .006 : .004), 7, []);
      bolts.push({ segs, t0: performance.now() / 1000, dur: .45, fort });
      flash = Math.max(flash, fort ? 1 : .7); choc = fort ? 1 : .5;
      if (sol) { for (let i = 0; i < 36; i++) { const a = -Math.PI * Math.random(), v = H * (.2 + Math.random() * .6); sparks.push({ x: x1, y: y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 0, life: .5 + Math.random() * .6 }); }
        ondes.push({ x: x1, y: y1, a: 0 }); flashNuage.push({ x: x0, y: H * .12, a: 0 });
        if (obel && Math.abs(x1 - obel.x) < obel.w * 3 && y1 < obel.base) runes.forEach(r => r.e = 1); }
    }
    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; return; }
      mx = x; my = y; mon = 1;
      if (type === "down") frapper(x, y, true, true);
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(2711); HZ = H * (tel ? .68 : .64);
      cibles = []; spin = []; bolts = []; sparks = []; ondes = []; crepit = []; flashNuage = [];
      let [c, x] = U.mk(W, H, D), g = x.createLinearGradient(0, 0, 0, HZ);
      g.addColorStop(0, "#07040F"); g.addColorStop(.45, "#1A0E36"); g.addColorStop(1, "#3E2270"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      g = x.createRadialGradient(W * .5, HZ, 0, W * .5, HZ, W * .6); g.addColorStop(0, "rgba(140,80,220,.3)"); g.addColorStop(1, "rgba(140,80,220,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      L.sky = c;
      L.cA = nuages(11, .55); L.cB = nuages(29, .45); L.cw = W * 1.6;
      [L.p0, L.p0l, L.p1, L.p1l, L.p2, L.p2l] = [0, 0, 1, 1, 2, 2].map((k, i) => { const [cc, xx] = U.mk(W, H, D); paysage(xx, i % 2 === 1, k); return cc; });
      neige = []; const n = tel ? 260 : 520; for (let i = 0; i < n; i++) neige.push({ x: R() * W, y: R() * H, z: R(), vx: 0, vy: 0, ph: R() * 9 });
    }

    function draw(ctx, t, dt, px, py, calme) {
      vent = 1 + Math.sin(t * .3) * .35 + Math.max(0, U.nz(t * .5) - .5) * 2.2;
      // eclairs automatiques et lueurs dans les nuages
      if (!calme && t > nextBolt) { const r = Math.random(); if (r < .35 && obel) frapper(obel.x, obel.top, true, true); else if (r < .8) { const c = cibles[Math.floor(Math.random() * cibles.length)]; if (c) frapper(c[0], c[1], false, true); } else { const segs = eclair(W * Math.random(), H * (.08 + Math.random() * .1), W * Math.random(), H * (.1 + Math.random() * .15), H * .003, 6, []); bolts.push({ segs, t0: t, dur: .35 }); flash = Math.max(flash, .4); } nextBolt = t + 2.5 + Math.random() * 4.5; }
      if (!calme && t > nextCloud) { flashNuage.push({ x: W * Math.random(), y: H * (.05 + Math.random() * .25), a: 0 }); nextCloud = t + .6 + Math.random() * 2; }
      if (!calme) { flash *= Math.pow(.02, dt); choc *= Math.pow(.004, dt); }
      const sk = calme ? 0 : choc * H * .01, sx = (Math.random() - .5) * sk, sy = (Math.random() - .5) * sk;
      const off = n => px * n + Math.sin(t * .05) * n * .3 + sx;
      const amb = calme ? .35 : .1 + flash * .75;
      ctx.drawImage(L.sky, 0, sy, W, H);
      // nuages qui roulent + lueurs internes
      const ca = -((t * W * .012) % L.cw) + off(1), cb = -((t * W * .022) % L.cw) + off(2);
      ctx.drawImage(L.cA, ca, sy - H * .05, L.cw, H * .55); ctx.drawImage(L.cA, ca + L.cw, sy - H * .05, L.cw, H * .55);
      ctx.globalCompositeOperation = "lighter";
      for (let i = flashNuage.length - 1; i >= 0; i--) { const f = flashNuage[i]; if (!calme) f.a += dt; if (f.a > .5) { flashNuage.splice(i, 1); continue; } const k = f.a / .5, v = (k < .2 ? k / .2 : 1 - (k - .2) / .8) * (.6 + .4 * Math.sin(f.a * 60));
        ctx.globalAlpha = v * .55; U.dessinerHalo(ctx, U.halo("#C49AFF"), f.x, f.y + sy, W * .18, H * .16); }
      ctx.globalAlpha = flash * .5; U.dessinerHalo(ctx, U.halo("#D8C0FF"), W * .5, H * .1, W * .8, H * .4); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(L.cB, cb, sy, L.cw, H * .5); ctx.drawImage(L.cB, cb + L.cw, sy, L.cw, H * .5);
      // eclairs (derriere le paysage proche)
      const now = t;
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i], k = (performance.now() / 1000 - b.t0) / b.dur; if (k > 1) { bolts.splice(i, 1); continue; }
        const v = k < .15 ? 1 : k < .22 ? .15 : k < .35 ? .9 : 1 - (k - .35) / .65; if (v <= 0) continue;
        for (const [m, col] of [[7, `rgba(140,80,255,${.12 * v})`], [3, `rgba(190,140,255,${.4 * v})`], [1, `rgba(255,248,255,${.95 * v})`]]) { ctx.strokeStyle = col; ctx.beginPath();
          for (const s of b.segs) { ctx.lineWidth = Math.max(.6, s[4] * m); ctx.moveTo(s[0] + sx, s[1] + sy); ctx.lineTo(s[2] + sx, s[3] + sy); } ctx.stroke(); } }
      ctx.globalCompositeOperation = "source-over";
      // paysage : version sombre + version eclairee selon la lueur
      const couches = [[L.p0, L.p0l, 3], [L.p1, L.p1l, 7], [L.p2, L.p2l, 14]];
      couches.forEach(([dk, lt, n], ci) => { const o = off(n); ctx.drawImage(dk, o, sy, W, H); ctx.globalAlpha = Math.min(1, amb * (ci === 0 ? .8 : 1)); ctx.drawImage(lt, o, sy, W, H); ctx.globalAlpha = 1;
        if (ci === 1 && obel) { // runes de l'obelisque
          ctx.globalCompositeOperation = "lighter";
          for (const r of runes) { if (!calme) r.e *= Math.pow(.25, dt); const e = .25 + .15 * Math.sin(t * 1.5 + r.ph) + r.e, X = obel.x + o, Y = r.y + sy, s = obel.w * .5;
            ctx.strokeStyle = `rgba(220,180,255,${Math.min(1, e)})`; ctx.lineWidth = Math.max(.8, s * .16); ctx.beginPath();
            const G = [[[0, -1], [0, 1], [.7, -.3]], [[-.6, -1], [.6, 1], [-.6, 1]], [[0, -1], [.7, 0], [0, 1], [-.7, 0], [0, -1]], [[-.6, -1], [-.6, 1], [.6, -.2]], [[-.6, .8], [0, -1], [.6, .8]], [[0, -1], [0, 1], [-.6, -.4], [.6, -.4]]][r.g];
            G.forEach((p, i) => i ? ctx.lineTo(X + p[0] * s, Y + p[1] * s) : ctx.moveTo(X + p[0] * s, Y + p[1] * s)); ctx.stroke();
            ctx.globalAlpha = Math.min(1, e) * .6; U.dessinerHalo(ctx, U.halo("#B47CFF"), X, Y, s * 3); ctx.globalAlpha = 1; }
          ctx.globalAlpha = .2 + runes[0].e * .6; U.dessinerHalo(ctx, U.halo("#C8A0FF"), obel.x + o, obel.top + sy, obel.w * 4); ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over"; } });
      // etincelles + ondes de choc
      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; if (!calme) { p.a += dt; p.vy += H * 1.4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } if (p.a > p.life) { sparks.splice(i, 1); continue; } const k = 1 - p.a / p.life;
        ctx.strokeStyle = `rgba(230,200,255,${k})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .02, p.y - p.vy * .02); ctx.stroke(); }
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; if (!calme) o.a += dt; if (o.a > 1.2) { ondes.splice(i, 1); continue; } const k = o.a / 1.2, r = k * H * .5;
        ctx.strokeStyle = `rgba(200,160,255,${.5 * (1 - k)})`; ctx.lineWidth = 2 * (1 - k) + .5; ctx.beginPath(); ctx.ellipse(o.x, o.y, r, r * .35, 0, 0, 7); ctx.stroke();
        ctx.globalAlpha = (1 - k) * .8; U.dessinerHalo(ctx, U.halo("#E8D8FF"), o.x, o.y, H * .08 * (1 + k)); ctx.globalAlpha = 1; }
      // petites decharges autour de la souris
      if (mon && !calme && t > nextCrepit) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, l = H * (.04 + Math.random() * .07); crepit.push({ segs: eclair(mx, my, mx + Math.cos(a) * l, my + Math.sin(a) * l, H * .0018, 4, []), a: 0 }); } nextCrepit = t + .35 + Math.random() * .6; }
      for (let i = crepit.length - 1; i >= 0; i--) { const c = crepit[i]; if (!calme) c.a += dt; if (c.a > .16) { crepit.splice(i, 1); continue; } const v = 1 - c.a / .16;
        for (const [m, col] of [[4, `rgba(160,100,255,${.25 * v})`], [1, `rgba(250,240,255,${.9 * v})`]]) { ctx.strokeStyle = col; ctx.beginPath(); for (const s of c.segs) { ctx.lineWidth = Math.max(.5, s[4] * m); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); } ctx.stroke(); } }
      if (mon) { ctx.globalAlpha = .35 + .1 * Math.sin(t * 20); U.dessinerHalo(ctx, U.halo("#B080FF"), mx, my, H * .06); ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = "source-over";
      // neige chassee a l'horizontale (trainees), tourbillon autour de la souris, repoussee par les ondes
      const lum = .55 + flash * .45;
      ctx.lineCap = "round";
      for (const p of neige) {
        const sp = H * (.25 + p.z * .9) * vent;
        let ax = sp - p.vx, ay = (H * .08 * (1 + p.z) + Math.sin(t * 2 + p.ph) * H * .05) - p.vy;
        if (mon) { const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy, r = H * .22; if (d2 < r * r) { const d = Math.sqrt(d2) + 1, f = (1 - d / r); ax += (-dy / d * H * 2.2 + dx / d * H * .4) * f * 3; ay += (dx / d * H * 2.2 + dy / d * H * .4) * f * 3; } }
        for (const o of ondes) { const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) + 1, rr = o.a / 1.2 * H * .5; if (Math.abs(d - rr) < H * .06) { ax += dx / d * H * 12 * (1 - o.a / 1.2); ay += dy / d * H * 12 * (1 - o.a / 1.2); } }
        if (!calme) { p.vx += ax * Math.min(1, dt * 3); p.vy += ay * Math.min(1, dt * 3); p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x > W + 20) { p.x = -20; p.y = Math.random() * H; p.vx = sp; p.vy = 0; } if (p.x < -30) p.x = W + 10; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; } if (p.y < -20) p.y = H + 5; }
        const l = Math.min(H * .08, Math.hypot(p.vx, p.vy) * .035 * (.4 + p.z)), a = (.25 + p.z * .55) * lum;
        ctx.strokeStyle = `rgba(${235 + flash * 20},${225 + flash * 30},255,${a})`; ctx.lineWidth = .6 + p.z * 1.6;
        const vn = Math.hypot(p.vx, p.vy) || 1; ctx.beginPath(); ctx.moveTo(p.x + px * p.z * 8, p.y); ctx.lineTo(p.x + px * p.z * 8 - p.vx / vn * l, p.y - p.vy / vn * l); ctx.stroke(); }
      // neige arrachee aux congeres
      const fo = off(14);
      for (const s of spin) { const k = ((t * .8 + s.x * .013) % 1), X = s.x + fo + k * H * .3 * vent, Y = s.y - Math.sin(k * Math.PI) * H * .03; ctx.globalAlpha = (1 - k) * .35; U.dessinerHalo(ctx, U.halo("#E6DCFF"), X, Y, H * .04 * (1 + k), H * .015 * (1 + k)); }
      ctx.globalAlpha = 1;
      // eclat global + vignette
      if (flash > .02) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(170,130,255,${flash * .12})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over"; }
      const g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(4,0,12,${.5 - flash * .2})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
