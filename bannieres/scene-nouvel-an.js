/*
 * Banniere « Nouvel An » (debloquee le 31 decembre) — dessinee en code.
 * Nuit d'hiver : ciel violet profond, etoiles, montagnes enneigees, village aux fenetres allumees, lac gele qui
 * reflete tout ; un grand « 2026 » dore. Compte a rebours 3-2-1, le 6 eclate en etincelles qui se reforment en 7,
 * final de feux d'artifice, « 2027 » brille… puis la boucle recommence.
 * Feux d'artifice varies : pivoine, anneau, saule dore, croisette, scintillant, coeur. Des crewmates regardent le
 * spectacle depuis la neige (l'un porte un chapeau de fete).
 * Interactions :
 *  - survol : un cierge magique suit la souris ;
 *  - clic dans le ciel : une fusee part et eclate a cet endroit ;
 *  - maintenir appuye : bouquet en rafale ; en relachant, grande gerbe doree ;
 *  - clic sur l'annee : passage immediat a 2027 (ou, sur 2027, elle eclate en confettis et se reforme) ;
 *  - clic sur un crewmate : il saute de joie et lance des confettis.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const COULEURS = ["#FFD36E", "#FF5A5A", "#5CE1FF", "#B07CFF", "#7CFF9A", "#FF8AD8", "#FFFFFF"];
  const CYCLE = 17, T_PULS = [2.2, 3.2, 4.2], T_BRISE = 5.0, T_FORME = 6.7, T_FIN = 15.6;

  S.scenes["nouvel-an"] = function (U) {
    let W, H, D, tel, R, L = {}, NX, NY, NS, cyc = 0;
    let fusees = [], parts = [], halos = [], confettis = [], etincelles = [], morph = [], crews = [], etoiles = [], fenetres = [];
    let prochain = 0, appui = null, mx = -1e4, my = -1e4, sur = false, rebours = null, glyphes = null, policePrete = false;

    // ---------- decor fixe ----------
    function decor() {
      const [c, x] = U.mk(W, H, D), HZ = H * .74;
      const g = x.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, "#040716"); g.addColorStop(.55, "#120E36"); g.addColorStop(1, "#2C1A52"); x.fillStyle = g; x.fillRect(0, 0, W, HZ);
      x.globalCompositeOperation = "lighter"; x.globalAlpha = .35; U.dessinerHalo(x, U.halo("#7A3CC8"), W * .7, HZ, W * .6, H * .35); x.globalAlpha = .2; U.dessinerHalo(x, U.halo("#3050C8"), W * .2, HZ, W * .5, H * .3); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
      // voie lactee legere
      for (let i = 0; i < 260; i++) { const u = R(), X = W * u, Y = H * (.05 + .25 * u) + (R() - .5) * H * .12; x.fillStyle = `rgba(220,210,255,${R() * .25})`; x.fillRect(X, Y, 1, 1); }
      // montagnes (deux plans)
      const mont = (base, amp, f, col, neige, seed) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, HZ); for (let i = 0; i <= 80; i++) { const X = W * i / 80, h = U.rid(i * f + seed) * .7 + U.fbm(i * f * 2 + seed) * .5; x.lineTo(X, base - amp * h); } x.lineTo(W, HZ); x.closePath(); x.fill();
        x.fillStyle = neige; x.beginPath(); for (let i = 0; i <= 80; i++) { const X = W * i / 80, h = U.rid(i * f + seed) * .7 + U.fbm(i * f * 2 + seed) * .5, y = base - amp * h; i ? x.lineTo(X, y) : x.moveTo(X, y); } for (let i = 80; i >= 0; i--) { const X = W * i / 80, h = U.rid(i * f + seed) * .7 + U.fbm(i * f * 2 + seed) * .5; x.lineTo(X, base - amp * h + amp * h * .22); } x.closePath(); x.fill(); };
      mont(HZ - H * .04, H * .26, .11, "#1B1840", "rgba(190,180,235,.35)", 3);
      mont(HZ, H * .16, .19, "#120F2C", "rgba(210,205,245,.45)", 17);
      // village : maisons aux toits enneiges, fenetres allumees
      fenetres = [];
      for (let i = 0; i < 26; i++) { const X = W * (.04 + i * .037 + R() * .01), w = H * (.05 + R() * .04), h = H * (.04 + R() * .05), y = HZ;
        x.fillStyle = "#0B0A20"; x.fillRect(X, y - h, w, h); x.beginPath(); x.moveTo(X - w * .1, y - h); x.lineTo(X + w / 2, y - h - w * .45); x.lineTo(X + w * 1.1, y - h); x.closePath(); x.fill();
        x.fillStyle = "rgba(235,240,255,.75)"; x.beginPath(); x.moveTo(X - w * .1, y - h); x.lineTo(X + w / 2, y - h - w * .45); x.lineTo(X + w * 1.1, y - h); x.lineTo(X + w * .95, y - h + w * .06); x.lineTo(X + w / 2, y - h - w * .32); x.lineTo(X + w * .05, y - h + w * .06); x.closePath(); x.fill();
        for (let j = 0; j < 2; j++) if (R() < .75) fenetres.push({ x: X + w * (.22 + j * .38), y: y - h * .62, w: w * .2, h: h * .3, ph: R() * 7 }); }
      // lac gele
      const gl = x.createLinearGradient(0, HZ, 0, H); gl.addColorStop(0, "#1C1640"); gl.addColorStop(1, "#06081A"); x.fillStyle = gl; x.fillRect(0, HZ, W, H - HZ);
      x.strokeStyle = "rgba(200,210,255,.08)"; x.lineWidth = 1; for (let i = 0; i < 18; i++) { const y = HZ + (H - HZ) * Math.pow(R(), 1.5), X = R() * W; x.beginPath(); x.moveTo(X, y); x.lineTo(X + W * (.05 + R() * .15), y + (R() - .5) * 2); x.stroke(); }
      L.decor = c; L.HZ = HZ;
      // butte de neige des crewmates (devant)
      const [cn, xn] = U.mk(W, H, D); if (!tel) { const b0 = W * .58; xn.fillStyle = "#E8EEFF"; xn.beginPath(); xn.moveTo(b0, H); for (let i = 0; i <= 30; i++) { const X = U.lerp(b0, W, i / 30), y = H * (.9 - .05 * Math.sin(i / 30 * Math.PI) - .015 * U.fbm(i * .5)); xn.lineTo(X, y); } xn.lineTo(W, H); xn.closePath(); xn.fill();
        const gs = xn.createLinearGradient(0, H * .84, 0, H); gs.addColorStop(0, "rgba(150,140,220,.0)"); gs.addColorStop(1, "rgba(90,80,170,.55)"); xn.globalCompositeOperation = "source-atop"; xn.fillStyle = gs; xn.fillRect(b0, H * .8, W - b0, H * .2); xn.globalCompositeOperation = "source-over"; }
      L.neige = cn;
      const [cv, xv] = U.mk(W, H, D), cxT = tel ? W * .5 : W * .3, cyT = tel ? H * .4 : H * .5, gv = xv.createRadialGradient(cxT, cyT, 0, cxT, cyT, W * (tel ? .6 : .4)); gv.addColorStop(0, "rgba(4,4,16,.45)"); gv.addColorStop(.6, "rgba(4,4,16,.2)"); gv.addColorStop(1, "rgba(4,4,16,0)"); xv.fillStyle = gv; xv.fillRect(0, 0, W, H); L.voile = cv;
      [L.F, L.fx] = U.mk(W, H, D); [L.T, L.tx] = U.mk(W, H, D);
    }

    // ---------- l'annee : sprites dores + points des chiffres 6 et 7 ----------
    function police(px) { return `800 ${px}px Sora, system-ui, sans-serif`; }
    function spriteTexte(txt, sz) {
      const m = document.createElement("canvas").getContext("2d"); m.font = police(sz); const w = Math.ceil(m.measureText(txt).width + sz * .5), h = Math.ceil(sz * 1.5);
      const [c, x] = U.mk(w, h, D); x.font = police(sz); x.textAlign = "center"; x.textBaseline = "middle";
      x.shadowColor = "rgba(255,190,80,.75)"; x.shadowBlur = sz * .22; x.fillStyle = "#FFD36E"; x.fillText(txt, w / 2, h / 2); x.shadowBlur = 0;
      const g = x.createLinearGradient(0, h * .18, 0, h * .82); g.addColorStop(0, "#FFF7D6"); g.addColorStop(.45, "#FFD25C"); g.addColorStop(.75, "#E59A22"); g.addColorStop(1, "#B8701A"); x.fillStyle = g; x.fillText(txt, w / 2, h / 2);
      x.lineWidth = Math.max(1, sz * .018); x.strokeStyle = "rgba(255,250,230,.6)"; x.strokeText(txt, w / 2, h / 2);
      return { c, w, h };
    }
    function points(ch, sz, n) {
      const s = Math.ceil(sz * 1.4), c = document.createElement("canvas"); c.width = s; c.height = s; const x = c.getContext("2d"); x.font = police(sz); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.fillText(ch, s / 2, s / 2);
      const d = x.getImageData(0, 0, s, s).data, pts = [], pas = Math.max(2, Math.round(sz / 28));
      for (let y = 0; y < s; y += pas) for (let X = 0; X < s; X += pas) if (d[(y * s + X) * 4 + 3] > 128) pts.push([X - s / 2, y - s / 2]);
      for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
      const out = []; for (let i = 0; i < n; i++) out.push(pts[i % Math.max(1, pts.length)] || [0, 0]); return out;
    }
    function preparerAnnee() {
      const m = document.createElement("canvas").getContext("2d"); m.font = police(NS);
      const wTot = m.measureText("2026").width, w3 = m.measureText("202").width, wd = m.measureText("6").width;
      glyphes = { pre: spriteTexte("202", NS), six: spriteTexte("6", NS), sept: spriteTexte("7", NS), xPre: NX - wTot / 2 + w3 / 2, xDig: NX - wTot / 2 + w3 + wd / 2, wTot,
        p6: points("6", NS, 240), p7: points("7", NS, 240) };
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(2027);
      NS = tel ? H * .14 : H * .25; NX = tel ? W * .7 : W * .81; NY = tel ? H * .875 : H * .36;
      fusees = []; parts = []; halos = []; confettis = []; etincelles = []; morph = []; appui = null; rebours = null; prochain = 0; cyc = 0;
      etoiles = []; for (let i = 0; i < 90; i++) etoiles.push({ x: R() * W, y: R() * H * .6, r: .4 + R() * 1.2, ph: R() * 7, v: .5 + R() * 2 });
      decor();
      crews = tel ? [] : [{ x: .655, c: "#E52A2A", d: "#7A0838", chap: "#FF5AA8" }, { x: .745, c: "#5CFFE6", d: "#1E95B0", echarpe: "#FF6A4A" }, { x: .835, c: "#FFF36A", d: "#C38823", chap: "#7C6BFF" }, { x: .925, c: "#6CF552", d: "#15A742", cierge: true }].map((c, i) => ({ ...c, x: W * c.x, y: H * (.905 - .05 * Math.sin((c.x - .58) / .42 * Math.PI)), s: H * .12, saut: 0, ph: i * 1.3 }));
      policePrete = false; preparerAnnee();
      if (document.fonts && document.fonts.load) document.fonts.load(police(40)).then(() => { if (!policePrete) { policePrete = true; preparerAnnee(); } }).catch(() => {});
    }

    // ---------- feux d'artifice ----------
    function lancer(tx, ty, type, col) {
      const x0 = tx + (Math.random() - .5) * W * .05, y0 = H * .98, dur = .9 + Math.random() * .35;
      fusees.push({ x: x0, y: y0, tx, ty, a: 0, dur, type: type || choisir(), col: col || COULEURS[Math.floor(Math.random() * COULEURS.length)] });
    }
    function choisir() { const r = Math.random(); return r < .3 ? "pivoine" : r < .45 ? "anneau" : r < .62 ? "saule" : r < .74 ? "croisette" : r < .9 ? "scintille" : "coeur"; }
    function eclater(x, y, type, col, gros) {
      const v = H * (gros ? 1.05 : .75) * (.85 + Math.random() * .3), col2 = COULEURS[Math.floor(Math.random() * COULEURS.length)];
      halos.push({ x, y, a: 0, r: H * (gros ? .5 : .32), col }); L.dernier = { col, v: 1 };
      const P = (an, sp, o) => parts.push(Object.assign({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, a: 0, life: 1.5 + Math.random() * .6, col, drag: 1.6, g: .35, queue: .045, w: 1.6 }, o));
      if (type === "pivoine") { const n = gros ? 140 : 90; for (let i = 0; i < n; i++) { const an = Math.random() * 6.283, sp = v * Math.sqrt(Math.random()) ; P(an, sp, { col: i % 3 ? col : col2 }); } }
      else if (type === "anneau") { const n = 70, tilt = Math.random() * 3, e = .35 + Math.random() * .5; for (let i = 0; i < n; i++) { const an = i / n * 6.283, cx2 = Math.cos(an), cy2 = Math.sin(an) * e, rx = cx2 * Math.cos(tilt) - cy2 * Math.sin(tilt), ry = cx2 * Math.sin(tilt) + cy2 * Math.cos(tilt); parts.push({ x, y, vx: rx * v, vy: ry * v, a: 0, life: 1.6, col, drag: 1.5, g: .3, queue: .04, w: 1.8 }); } for (let i = 0; i < 25; i++) P(Math.random() * 6.283, v * .25 * Math.random(), { col: col2, life: 1.1 }); }
      else if (type === "saule") { const n = gros ? 120 : 80; for (let i = 0; i < n; i++) P(Math.random() * 6.283, v * (.5 + Math.random() * .6), { col: "#FFC860", life: 2.6 + Math.random() * .8, drag: 2.2, g: .55, queue: .16, w: 1.3, saule: true }); }
      else if (type === "croisette") { for (let i = 0; i < 14; i++) P(i / 14 * 6.283, v * .8, { col, life: .65, drag: 1.2, queue: .06, w: 2, croise: true }); }
      else if (type === "scintille") { for (let i = 0; i < 100; i++) P(Math.random() * 6.283, v * Math.sqrt(Math.random()), { col: "#F4F0FF", life: 1.8 + Math.random() * .6, strobe: Math.random() * 7, queue: .02, w: 1.4 }); }
      else { const n = 70; for (let i = 0; i < n; i++) { const t2 = i / n * 6.283, hx = 16 * Math.pow(Math.sin(t2), 3), hy = -(13 * Math.cos(t2) - 5 * Math.cos(2 * t2) - 2 * Math.cos(3 * t2) - Math.cos(4 * t2)); parts.push({ x, y, vx: hx / 17 * v, vy: hy / 17 * v, a: 0, life: 1.5, col: "#FF6FB5", drag: 1.8, g: .2, queue: .04, w: 1.8 }); } }
    }
    function finale() { const xs = tel ? [.15, .35, .5, .65, .85] : [.5, .6, .68, .76, .84, .92, .97]; xs.forEach((u, i) => setTimeout(() => lancer(W * u, H * (.12 + Math.random() * .2), i % 2 ? "pivoine" : "anneau"), i * 110)); setTimeout(() => eclater(NX, NY - NS * .9, "saule", "#FFC860", true), 350); crews.forEach((c, i) => setTimeout(() => sauter(c), i * 90)); }
    function sauter(c) { c.saut = 1; for (let i = 0; i < 26; i++) { const an = -Math.PI / 2 + (Math.random() - .5) * 1.8, v = H * (.4 + Math.random() * .5); confettis.push({ x: c.x, y: c.y - c.s, vx: Math.cos(an) * v, vy: Math.sin(an) * v, rot: Math.random() * 6, vr: (Math.random() - .5) * 12, col: COULEURS[Math.floor(Math.random() * 6)], a: 0, life: 2 + Math.random(), w: 2 + Math.random() * 2 }); } }

    // ---------- l'annee : phases ----------
    function etat() { // 0 : 2026 ; 1 : transformation ; 2 : 2027 ; 3 : retour
      if (cyc < T_BRISE) return 0; if (cyc < T_FORME) return 1; if (cyc < T_FIN) return 2; return 3;
    }
    function demarrerMorph() {
      const g = glyphes; morph = g.p6.map((p, i) => { const an = Math.random() * 6.283, sp = NS * (.8 + Math.random() * 1.6); return { x: g.xDig + p[0], y: NY + p[1], vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - NS * .4, hx: g.xDig + g.p7[i][0], hy: NY + g.p7[i][1], col: Math.random() < .7 ? "#FFD36E" : "#FFF4D0" }; });
      halos.push({ x: g.xDig, y: NY, a: 0, r: NS * 1.6, col: "#FFE3A0" });
    }
    function dessinerAnnee(ctx, t, dt, calme) {
      const g = glyphes; if (!g) return; const e = calme ? 2 : etat();
      let sc = 1; for (const tp of T_PULS) { const d = cyc - tp; if (d > 0 && d < .4) sc = 1 + .07 * Math.sin(d / .4 * Math.PI); }
      const dessine = (sp, x, al, s) => { const ss = (s || 1) * sc; ctx.globalAlpha = al; ctx.drawImage(sp.c, x - sp.w * ss / 2, NY - sp.h * ss / 2, sp.w * ss, sp.h * ss); ctx.globalAlpha = 1; };
      // halo chaud derriere l'annee
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .18 + .06 * Math.sin(t * 1.5) + (e === 2 && cyc - T_FORME < 1.5 ? .25 * (1 - (cyc - T_FORME) / 1.5) : 0); U.dessinerHalo(ctx, U.halo("#FFB850"), NX, NY, g.wTot * .75, NS * .9); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      const xp = NX + (g.xPre - NX) * sc, xd = NX + (g.xDig - NX) * sc;
      if (e === 3) { const u = (cyc - T_FIN) / (CYCLE - T_FIN); dessine(g.pre, xp, 1); dessine(g.sept, xd, 1 - u); dessine(g.six, xd, u); }
      else { dessine(g.pre, xp, 1); if (e === 0) dessine(g.six, xd, 1); else if (e === 2) { const u = Math.min(1, (cyc - T_FORME) / .35); dessine(g.sept, xd, u, 1 + .25 * (1 - u)); } }
      // reflet qui balaie l'annee
      { const u = ((t * .22) % 1.8) - .4, T = L.tx; if (u > 0 && u < 1) { T.setTransform(1, 0, 0, 1, 0, 0); T.clearRect(0, 0, L.T.width, L.T.height); T.setTransform(D, 0, 0, D, 0, 0);
          const sp = e === 0 || e === 3 ? g.six : g.sept; T.drawImage(g.pre.c, xp - g.pre.w / 2, NY - g.pre.h / 2, g.pre.w, g.pre.h); if (e !== 1) T.drawImage(sp.c, xd - sp.w / 2, NY - sp.h / 2, sp.w, sp.h);
          T.globalCompositeOperation = "source-in"; const bx = NX - g.wTot * .6 + u * g.wTot * 1.2, gg = T.createLinearGradient(bx - NS * .3, NY - NS, bx + NS * .3, NY + NS); gg.addColorStop(0, "rgba(255,255,255,0)"); gg.addColorStop(.5, "rgba(255,255,240,.75)"); gg.addColorStop(1, "rgba(255,255,255,0)"); T.fillStyle = gg; T.fillRect(0, 0, W, H); T.globalCompositeOperation = "source-over";
          ctx.globalCompositeOperation = "lighter"; ctx.drawImage(L.T, 0, 0, W, H); ctx.globalCompositeOperation = "source-over"; } }
      // compte a rebours 3-2-1 au-dessus de l'annee
      if (e === 0 && !calme) T_PULS.forEach((tp, i) => { const d = cyc - tp; if (d < 0 || d > .9) return; const u = d / .9; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = police(NS * (.32 + u * .12)); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = "rgba(255,210,120,.9)"; ctx.shadowBlur = NS * .12; ctx.fillText(String(3 - i), xd, NY - NS * (.72 + u * .25)); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        if (d < .05) halos.push({ x: xd, y: NY, a: 0, r: NS * .9, col: "#FFD88A" }); });
      // etincelles du chiffre qui se transforme
      if (e === 1 && morph.length) { const u = (cyc - T_BRISE) / (T_FORME - T_BRISE); ctx.globalCompositeOperation = "lighter";
        for (const p of morph) { if (!calme) { if (u < .3) { p.vx *= Math.pow(.2, dt); p.vy = p.vy * Math.pow(.2, dt) + NS * .5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } else { const k2 = Math.min(1, (u - .3) / .7), f = 3 + k2 * 10; const ang = Math.atan2(p.y - NY, p.x - g.xDig) + 1.5 * dt * (1 - k2); p.x += (p.hx - p.x) * Math.min(1, f * dt) + Math.cos(ang) * NS * .2 * dt * (1 - k2); p.y += (p.hy - p.y) * Math.min(1, f * dt) + Math.sin(ang) * NS * .2 * dt * (1 - k2); } }
          ctx.fillStyle = p.col; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(p.x, p.y, NS * .018, 0, 7); ctx.fill(); ctx.globalAlpha = .25; U.dessinerHalo(ctx, U.halo("#FFC860"), p.x, p.y, NS * .05); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
    }

    // ---------- crewmates ----------
    function crewmate(ctx, c, t) {
      const s = c.s, j = c.saut > 0 ? Math.sin(c.saut * Math.PI) * s * .6 : 0, bob = c.saut > 0 ? 0 : Math.sin(t * 2.2 + c.ph) * s * .012, x = c.x, y = c.y - j, w = s * .68, ol = "#150F2A", lw = Math.max(1.2, s * .045);
      const ecrase = c.saut > 0 && c.saut < .12 ? 1 - c.saut / .12 : 0, sy = 1 - ecrase * .12, sx2 = 1 + ecrase * .1;
      // ombre au sol (retrecit pendant le saut)
      ctx.fillStyle = `rgba(40,30,110,${.35 * (1 - j / (s * .7))})`; ctx.beginPath(); ctx.ellipse(x, c.y + 1, w * .62 * (1 - j / (s * 1.4)), s * .055, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(x, y + bob); ctx.scale(sx2, sy); ctx.lineJoin = "round"; ctx.lineCap = "round";
      const corps = () => { ctx.beginPath(); ctx.moveTo(-w * .5, -s * .3); ctx.lineTo(-w * .5, -s * .66); ctx.bezierCurveTo(-w * .5, -s * 1.02, w * .5, -s * 1.02, w * .5, -s * .66); ctx.lineTo(w * .5, -s * .12);
        ctx.quadraticCurveTo(w * .5, 0, w * .36, 0); ctx.lineTo(w * .14, 0); ctx.quadraticCurveTo(w * .04, 0, w * .04, -s * .1); ctx.lineTo(w * .04, -s * .14); ctx.lineTo(-w * .08, -s * .14); ctx.lineTo(-w * .08, -s * .1); ctx.quadraticCurveTo(-w * .08, 0, -w * .18, 0); ctx.lineTo(-w * .38, 0); ctx.quadraticCurveTo(-w * .5, 0, -w * .5, -s * .12); ctx.closePath(); };
      // sac a dos
      ctx.fillStyle = c.d; ctx.strokeStyle = ol; ctx.lineWidth = lw; ctx.beginPath(); ctx.roundRect(-w * .72, -s * .74, w * .32, s * .48, w * .12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.roundRect(-w * .68, -s * .7, w * .1, s * .36, w * .05); ctx.fill();
      // corps : degrade, ombre propre, liseré de lumiere des feux en haut
      const g = ctx.createLinearGradient(0, -s, 0, 0); g.addColorStop(0, c.c); g.addColorStop(1, c.d); ctx.fillStyle = g; corps(); ctx.fill();
      ctx.save(); corps(); ctx.clip(); ctx.fillStyle = "rgba(10,5,40,.28)"; ctx.beginPath(); ctx.ellipse(-w * .55, -s * .4, w * .38, s * .7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(10,5,40,.22)"; ctx.fillRect(-w, -s * .16, w * 2, s * .2);
      ctx.strokeStyle = "rgba(255,240,220,.45)"; ctx.lineWidth = s * .05; ctx.beginPath(); ctx.ellipse(w * .05, -s * .66, w * .42, s * .3, 0, Math.PI * 1.1, Math.PI * 1.75); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = ol; ctx.lineWidth = lw; corps(); ctx.stroke();
      // echarpe
      if (c.echarpe) { ctx.fillStyle = c.echarpe; ctx.strokeStyle = ol; ctx.lineWidth = lw * .8; ctx.beginPath(); ctx.moveTo(-w * .52, -s * .44); ctx.quadraticCurveTo(0, -s * .36, w * .52, -s * .46); ctx.lineTo(w * .52, -s * .36); ctx.quadraticCurveTo(0, -s * .26, -w * .52, -s * .34); ctx.closePath(); ctx.fill(); ctx.stroke();
        const fl = Math.sin(t * 5 + c.ph) * s * .03; ctx.beginPath(); ctx.moveTo(-w * .38, -s * .32); ctx.lineTo(-w * .62 + fl, -s * .1); ctx.lineTo(-w * .46 + fl, -s * .08); ctx.lineTo(-w * .26, -s * .3); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = s * .02; for (let i = 0; i < 3; i++) { const u = -.3 + i * .3; ctx.beginPath(); ctx.moveTo(w * u, -s * .43); ctx.lineTo(w * u, -s * .33); ctx.stroke(); } }
      // visiere : verre bleute, cerclage sombre, reflets (dont la couleur du dernier feu)
      const vx2 = w * .2, vy2 = -s * .68, vrx = w * .34, vry = s * .12;
      ctx.fillStyle = ol; ctx.beginPath(); ctx.ellipse(vx2, vy2, vrx + lw * .9, vry + lw * .9, -.05, 0, 7); ctx.fill();
      const gv = ctx.createLinearGradient(0, vy2 - vry, 0, vy2 + vry); gv.addColorStop(0, "#E4F8FF"); gv.addColorStop(.45, "#9ADBF2"); gv.addColorStop(1, "#3F8FB0"); ctx.fillStyle = gv; ctx.beginPath(); ctx.ellipse(vx2, vy2, vrx, vry, -.05, 0, 7); ctx.fill();
      if (L.dernier) { ctx.save(); ctx.beginPath(); ctx.ellipse(vx2, vy2, vrx, vry, -.05, 0, 7); ctx.clip(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .45 * L.dernier.v; U.dessinerHalo(ctx, U.halo(L.dernier.col), vx2 + vrx * .3, vy2 - vry * .3, vrx * .9); ctx.restore(); }
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.ellipse(vx2 - vrx * .2, vy2 - vry * .42, vrx * .42, vry * .24, -.05, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(vx2 + vrx * .55, vy2 - vry * .35, vry * .14, 0, 7); ctx.fill();
      // chapeau de fete
      if (c.chap) { const hx = -w * .02, hy = -s * .93; ctx.save(); ctx.translate(hx, hy); ctx.rotate(-.18); const gc = ctx.createLinearGradient(-w * .2, 0, w * .2, 0); gc.addColorStop(0, c.chap); gc.addColorStop(1, "#FFFFFF"); ctx.fillStyle = gc; ctx.strokeStyle = ol; ctx.lineWidth = lw * .8;
        ctx.beginPath(); ctx.moveTo(-w * .2, 0); ctx.lineTo(0, -s * .38); ctx.lineTo(w * .2, 0); ctx.quadraticCurveTo(0, s * .05, -w * .2, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFE36E"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-w * .06 + i * w * .06, -s * (.08 + i * .09), s * .022, 0, 7); ctx.fill(); }
        const pp = Math.sin(t * 6 + c.ph) * s * .01; ctx.fillStyle = "#FFF4C0"; ctx.beginPath(); ctx.arc(0, -s * .4 + pp, s * .055, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
      // cierge magique tenu contre lui
      if (c.cierge) { const bx = w * .55, by = -s * .3, tx = w * .95, ty = -s * .78; ctx.strokeStyle = "#9A8E80"; ctx.lineWidth = s * .03; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke(); c.bout = [tx, ty]; }
      ctx.restore();
      if (c.cierge && c.bout) { const X = x + c.bout[0] * sx2, Y = y + bob + c.bout[1] * sy; ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .7 + .3 * Math.random(); U.dessinerHalo(ctx, U.halo("#FFE2A0"), X, Y, s * .22); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        for (let q = 0; q < 2; q++) { const an = Math.random() * 6.283, v = H * (.08 + Math.random() * .2); etincelles.push({ x: X, y: Y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, a: 0, life: .2 + Math.random() * .25, col: Math.random() < .5 ? "#FFE6A8" : "#FFFFFF", r: .7 }); } }
    }

    // ---------- pointeur ----------
    function surAnnee(x, y) { return glyphes && Math.abs(x - NX) < glyphes.wTot * .55 && Math.abs(y - NY) < NS * .55; }
    function surCrew(x, y) { return crews.find(c => Math.abs(x - c.x) < c.s * .45 && y < c.y + 4 && y > c.y - c.s * 1.05); }
    function pointeur(type, x, y, ev) {
      const cible = ev && ev.currentTarget;
      if (type === "leave") { sur = false; mx = my = -1e4; if (cible) cible.style.cursor = ""; if (appui && appui.rafale) eclater(W * (tel ? .5 : .7), H * .25, "saule", "#FFC860", true); appui = null; return; }
      if (type === "move") { mx = x; my = y; sur = true; if (cible) cible.style.cursor = surAnnee(x, y) || surCrew(x, y) ? "pointer" : ""; return; }
      if (type === "down") { appui = { t0: performance.now() / 1000, x, y, rafale: false, prochain: 0 }; return; }
      if (type === "up" && appui) { const a = appui; appui = null;
        if (a.rafale) { eclater(x, Math.min(y, H * .5), "saule", "#FFC860", true); eclater(x, Math.min(y, H * .5), "pivoine", "#FFD36E", true); return; }
        if (performance.now() / 1000 - a.t0 > .35) return;
        const c = surCrew(x, y); if (c) { sauter(c); return; }
        if (surAnnee(x, y)) { const e = etat(); if (e === 0) { cyc = T_BRISE - .01; } else if (e === 2) { cyc = T_FIN + .001; for (let i = 0; i < 60; i++) { const an = Math.random() * 6.283, v = H * (.3 + Math.random() * .6); confettis.push({ x: NX + (Math.random() - .5) * glyphes.wTot, y: NY, vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .3, rot: Math.random() * 6, vr: (Math.random() - .5) * 12, col: COULEURS[Math.floor(Math.random() * 6)], a: 0, life: 2.2, w: 2 + Math.random() * 2 }); } } return; }
        lancer(x, Math.min(y, L.HZ - H * .05)); }
    }

    // ---------- dessin ----------
    function draw(ctx, t, dt, px, py, calme) {
      const st = calme ? 0 : dt, avant = cyc;
      if (!calme) { cyc += dt; if (cyc >= CYCLE) { cyc -= CYCLE; } }
      if (!calme && avant < T_BRISE && cyc >= T_BRISE) demarrerMorph();
      if (!calme && avant < T_FORME - .7 && cyc >= T_FORME - .7) finale();
      if (!calme && avant > cyc) morph = [];
      // tirs automatiques
      if (!calme) { prochain -= dt; if (prochain <= 0) { prochain = .55 + Math.random() * 1.1; const u = tel ? Math.random() : (Math.random() < .75 ? .45 + Math.random() * .53 : Math.random() * .45); lancer(W * u, H * (.08 + Math.random() * .3)); } }
      if (appui && !calme && performance.now() / 1000 - appui.t0 > .35) { appui.rafale = true; appui.prochain -= dt; if (appui.prochain <= 0) { appui.prochain = .14; lancer(appui.x + (Math.random() - .5) * W * .3, H * (.08 + Math.random() * .3)); } }

      ctx.drawImage(L.decor, 0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const s of etoiles) { const v = .5 + .5 * Math.sin(t * s.v + s.ph); ctx.globalAlpha = .2 + .6 * v; ctx.fillStyle = "#EEE8FF"; ctx.beginPath(); ctx.arc(s.x + px * 2, s.y, s.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (const f of fenetres) { const v = .65 + .35 * U.nz(t * 1.5 + f.ph * 3); ctx.fillStyle = `rgba(255,200,110,${v})`; ctx.fillRect(f.x, f.y, f.w, f.h); ctx.globalAlpha = .25 * v; U.dessinerHalo(ctx, U.halo("#FFB860"), f.x + f.w / 2, f.y + f.h / 2, f.w * 3); ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = "source-over";

      // feux : calque F
      const F = L.fx; F.setTransform(1, 0, 0, 1, 0, 0); F.clearRect(0, 0, L.F.width, L.F.height); F.setTransform(D, 0, 0, D, 0, 0); F.globalCompositeOperation = "lighter"; F.lineCap = "round";
      for (let i = halos.length - 1; i >= 0; i--) { const h = halos[i]; h.a += st; if (h.a > .6) { halos.splice(i, 1); continue; } F.globalAlpha = (1 - h.a / .6) * .55; U.dessinerHalo(F, U.halo(h.col), h.x, h.y, h.r * (.5 + h.a)); }
      F.globalAlpha = 1;
      for (let i = fusees.length - 1; i >= 0; i--) { const f = fusees[i]; f.a += st; const u = Math.min(1, f.a / f.dur), e = 1 - Math.pow(1 - u, 2.2), X = U.lerp(f.x, f.tx, e) + Math.sin(f.a * 18) * 1.2, Y = U.lerp(f.y, f.ty, e);
        if (!calme && Math.random() < .9) etincelles.push({ x: X, y: Y, vx: (Math.random() - .5) * H * .06, vy: H * (.05 + Math.random() * .1), a: 0, life: .45, col: "#FFD9A0", r: .9 });
        F.fillStyle = "#FFF4DA"; F.beginPath(); F.arc(X, Y, 1.6, 0, 7); F.fill(); F.globalAlpha = .4; U.dessinerHalo(F, U.halo("#FFD9A0"), X, Y, H * .02); F.globalAlpha = 1;
        if (u >= 1) { fusees.splice(i, 1); eclater(f.tx, f.ty, f.type, f.col); } }
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.a += st; if (p.a > p.life) { if (p.croise) for (let q = 0; q < 4; q++) { const an = q / 4 * 6.283 + Math.random(); parts.push({ x: p.x, y: p.y, vx: Math.cos(an) * H * .3, vy: Math.sin(an) * H * .3, a: 0, life: .8, col: "#FFFFFF", drag: 1.5, g: .35, queue: .04, w: 1.3 }); } parts.splice(i, 1); continue; }
        if (!calme) { const dr = Math.exp(-p.drag * st); p.vx *= dr; p.vy = p.vy * dr + H * p.g * st; p.x += p.vx * st; p.y += p.vy * st; }
        const kk = 1 - p.a / p.life; let al = Math.min(1, kk * 1.6); if (p.strobe != null) al *= Math.sin(t * 30 + p.strobe) > 0 ? 1 : .15;
        const qx = p.x - p.vx * p.queue, qy = p.y - p.vy * p.queue; F.strokeStyle = U.rgba(p.col, al * (p.saule ? .7 : .9)); F.lineWidth = p.w * (.5 + kk * .7); F.beginPath(); F.moveTo(qx, qy); F.lineTo(p.x, p.y); F.stroke();
        if (kk > .4 && !p.saule) { F.globalAlpha = al * .25; U.dessinerHalo(F, U.halo(p.col), p.x, p.y, H * .018); F.globalAlpha = 1; } }
      for (let i = etincelles.length - 1; i >= 0; i--) { const s = etincelles[i]; s.a += st; if (s.a > s.life) { etincelles.splice(i, 1); continue; } if (!calme) { s.vy += H * .6 * st; s.x += s.vx * st; s.y += s.vy * st; } const kk = 1 - s.a / s.life; F.fillStyle = U.rgba(s.col, kk); F.beginPath(); F.arc(s.x, s.y, s.r * (.5 + kk), 0, 7); F.fill(); }
      // cierge magique sous la souris
      if (sur && !calme) { for (let q = 0; q < 4; q++) { const an = Math.random() * 6.283, v = H * (.1 + Math.random() * .35); etincelles.push({ x: mx, y: my, vx: Math.cos(an) * v, vy: Math.sin(an) * v, a: 0, life: .25 + Math.random() * .3, col: Math.random() < .5 ? "#FFE6A8" : "#FFFFFF", r: .8 }); } F.globalAlpha = .5; U.dessinerHalo(F, U.halo("#FFE2A0"), mx, my, H * .05); F.globalAlpha = 1; }
      F.globalCompositeOperation = "source-over";
      ctx.globalCompositeOperation = "lighter"; ctx.drawImage(L.F, 0, 0, W, H);
      // reflet du ciel dans le lac gele (ondule)
      { const HZ = L.HZ, hh = H - HZ; ctx.save(); ctx.beginPath(); ctx.rect(0, HZ, W, hh); ctx.clip(); ctx.globalAlpha = .32; const n = 18;
        for (let i = 0; i < n; i++) { const y0 = HZ + hh * i / n, y1 = HZ + hh * (i + 1) / n, s0 = HZ - (y1 - HZ) * 1.15, s1 = HZ - (y0 - HZ) * 1.15, dx = Math.sin(t * 1.3 + i * .9) * 2.5;
          ctx.save(); ctx.translate(0, y0 + y1); ctx.scale(1, -1); ctx.drawImage(L.F, 0, Math.max(0, s0) * D, L.F.width, Math.max(.5, (s1 - Math.max(0, s0))) * D, dx, y0, W, y1 - y0 + .5); ctx.restore(); }
        ctx.globalAlpha = 1; ctx.restore(); }
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(L.voile, 0, 0, W, H);
      // l'annee (+ son reflet)
      dessinerAnnee(ctx, t, st, calme);
      if (glyphes) { const HZ = L.HZ; if (NY + NS * .6 < HZ) { ctx.save(); ctx.beginPath(); ctx.rect(0, HZ, W, H - HZ); ctx.clip(); ctx.globalAlpha = .18; ctx.translate(0, HZ * 2); ctx.scale(1, -1); const e = calme ? 2 : etat(); ctx.drawImage(glyphes.pre.c, glyphes.xPre - glyphes.pre.w / 2, NY - glyphes.pre.h / 2, glyphes.pre.w, glyphes.pre.h); const sp = e === 0 ? glyphes.six : e === 1 ? null : glyphes.sept; if (sp) ctx.drawImage(sp.c, glyphes.xDig - sp.w / 2, NY - sp.h / 2, sp.w, sp.h); ctx.restore(); } }
      // butte de neige + crewmates
      ctx.drawImage(L.neige, 0, 0, W, H);
      if (L.dernier && !calme) L.dernier.v = Math.max(0, L.dernier.v - dt * .8);
      for (const c of crews) { if (c.saut > 0 && !calme) { c.saut += dt * 1.6; if (c.saut >= 1) c.saut = 0; } crewmate(ctx, c, t); }
      // confettis
      for (let i = confettis.length - 1; i >= 0; i--) { const c = confettis[i]; c.a += st; if (c.a > c.life || c.y > H + 10) { confettis.splice(i, 1); continue; } if (!calme) { c.vx *= Math.pow(.4, st); c.vy = c.vy * Math.pow(.4, st) + H * .45 * st; c.x += c.vx * st + Math.sin(t * 4 + c.rot) * .4; c.y += c.vy * st; c.rot += c.vr * st; }
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.scale(1, Math.cos(c.rot * 2)); ctx.globalAlpha = Math.min(1, (1 - c.a / c.life) * 2); ctx.fillStyle = c.col; ctx.fillRect(-c.w, -c.w * .5, c.w * 2, c.w); ctx.restore(); }
      ctx.globalAlpha = 1;
      const gv = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(1, "rgba(2,2,12,.35)"); ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
