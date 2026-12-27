/*
 * Banniere LEGENDAIRE « Ere glaciaire » (gagner 50 parties) — version illustree : image de l'utilisateur
 * (crewmate rouge prisonnier d'un bloc de glace, la main tendue, nuit de lune ; images/ere-glaciaire-1.webp, 1869 x 1288).
 * Image a droite ; a gauche, le vrai decor (apres la lune, avant le bloc) prolonge : etire en douceur puis reflete.
 * Le bloc vit : la glace respire (refraction), une lueur la traverse, des eclats scintillent sur les aretes,
 * une faible lueur rouge bat comme un coeur, reflet sur la visiere ; reflets sur le lac, brume, etoiles, neige.
 * « Ecran qui gele » (repris et ameliore) : le givre pousse depuis les coins et les bords, reste, puis fond en
 * coulant (gouttes) ; on peut l'essuyer en passant la souris dessus, il regele doucement.
 * Interactions :
 *  - clic sur le bloc : la glace se fissure ; au 5e coup elle eclate (eclats, onde, flash)… puis regele aussitot ;
 *  - clic sur la main : il frappe de l'interieur (toc toc toc : ondes, coeur rouge qui s'emballe, petites fissures) ;
 *  - maintenir appuye : on rechauffe la glace (lueur doree, gouttes, vapeur, le givre fond) ; a fond, le froid
 *    contre-attaque : souffle glace, l'ecran entier gele d'un coup ;
 *  - clic ailleurs : etoile filante dans le ciel, fleur de givre sur la glace.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const IMG = { src: "images/ere-glaciaire-1.webp", cx: 14, cy: 80, cw: 1845, ch: 1040 };
  let image = null, pret = false; const attente = [];
  function charger(cb) { if (pret) return cb(); attente.push(cb); if (image) return; image = new Image(); image.onload = () => { pret = true; attente.splice(0).forEach(f => f()); }; image.src = (S.base || "") + IMG.src; }
  const BLOC = [[806, 206], [1000, 150], [1360, 105], [1530, 200], [1600, 420], [1655, 700], [1650, 920], [1520, 1085], [1100, 1100], [880, 1095], [775, 980], [758, 700], [762, 430]];
  const VISIERE = [1102, 496, 120, 92, -.15], MAIN = [1290, 560, 95], CORPS = [1153, 715], LAC = [260, 870, 760, 1080], HORIZON = 806;
  const BORD = 740, DEBUT = 240; // le decor prolonge a gauche : colonnes DEBUT..BORD (apres la lune, avant le bloc)
  const SIG = (d, w0) => d - d * d / (4 * w0);

  S.scenes["leg-ere"] = function (U) {
    let W, H, D, tel, R, k, vx, sF, L = {};
    let neige = [], etoiles = [], brume = [], eclatsBloc = [];
    let fissures = [], coups = 0, eclats = [], poussiere = [], anneaux = [], filantes = [], fleurs = [], gouttes = [], vapeur = [], toc = null;
    let chaleur = 0, appui = null, survol = null, flash = 0, secousse = 0, regel = 0, coeur = 0;
    let givre = { mode: "pousse", u: 0, a: 1, force: 0 }, mx = -1e4, my = -1e4;
    const P = (ix, iy) => [vx + (ix - IMG.cx) * k, (iy - IMG.cy) * k];
    const versImage = (x, y) => { const X = (x - W / 2) / sF + W / 2, Y = (y - H / 2) / sF + H / 2; return [(X - vx) / k + IMG.cx, Y / k + IMG.cy]; };
    function dansBloc(ix, iy) { let c = false; for (let i = 0, j = BLOC.length - 1; i < BLOC.length; j = i++) { const [xi, yi] = BLOC[i], [xj, yj] = BLOC[j]; if ((yi > iy) !== (yj > iy) && ix < (xj - xi) * (iy - yi) / (yj - yi) + xi) c = !c; } return c; }
    function cheminBloc(ctx) { ctx.beginPath(); BLOC.forEach(([ix, iy], i) => { const p = P(ix, iy); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }

    // ---------- fond : image + vrai decor prolonge a gauche ----------
    function composer() {
      const [c, x] = U.mk(W, H, D); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.fillStyle = "#070C1A"; x.fillRect(0, 0, W, H);
      const X = vx + (BORD - IMG.cx) * k, sy = IMG.cy, sh = IMG.ch;
      x.drawImage(image, BORD, sy, IMG.cx + IMG.cw - BORD, sh, X, 0, (IMG.cx + IMG.cw - BORD) * k, H);
      if (X > 0) { const larg = BORD - DEBUT, lk = larg * k, w0 = lk / .75, n = 16; let xr = X;
        for (let i = 0; i < n; i++) { const d0 = w0 * i / n, d1 = w0 * (i + 1) / n, s0 = BORD - SIG(d1, w0) / k, s1 = BORD - SIG(d0, w0) / k; x.drawImage(image, s0, sy, Math.max(.5, s1 - s0), sh, xr - d1, 0, d1 - d0 + .5, H); }
        xr -= w0; let mir = true;
        while (xr > 0) { const w = lk * 2, dl = xr - w; if (mir) { x.save(); x.translate(dl + xr, 0); x.scale(-1, 1); x.drawImage(image, DEBUT, sy, larg, sh, dl - .3, 0, w + .6, H); x.restore(); } else x.drawImage(image, DEBUT, sy, larg, sh, dl - .3, 0, w + .6, H); xr = dl; mir = !mir; } }
      L.base = c;
      const [cv, xv] = U.mk(W, H, D), cxT = tel ? W * .5 : W * .3, cyT = tel ? H * .4 : H * .5, g = xv.createRadialGradient(cxT, cyT, 0, cxT, cyT, W * (tel ? .6 : .4));
      g.addColorStop(0, "rgba(3,6,16,.55)"); g.addColorStop(.6, "rgba(3,6,16,.25)"); g.addColorStop(1, "rgba(3,6,16,0)"); xv.fillStyle = g; xv.fillRect(0, 0, W, H);
      if (!tel) { const gl = xv.createLinearGradient(0, 0, W * .5, 0); gl.addColorStop(0, "rgba(3,6,16,.4)"); gl.addColorStop(1, "rgba(3,6,16,0)"); xv.fillStyle = gl; xv.fillRect(0, 0, W * .5, H); }
      L.voile = cv; preparerGivre();
    }

    // ---------- givre (texture + points de depart) ----------
    function preparerGivre() {
      const [fr, f] = U.mk(W, H, D); let seed = 11; const Rg = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      [[0, 0], [W, 0], [0, H], [W, H]].forEach(([cx, cy]) => { const g = f.createRadialGradient(cx, cy, 0, cx, cy, H * .95); g.addColorStop(0, "rgba(228,242,255,.6)"); g.addColorStop(.45, "rgba(205,230,255,.2)"); g.addColorStop(1, "rgba(205,230,255,0)"); f.fillStyle = g; f.fillRect(0, 0, W, H); });
      const eg = f.createLinearGradient(0, 0, 0, H); eg.addColorStop(0, "rgba(220,238,255,.25)"); eg.addColorStop(.18, "rgba(220,238,255,0)"); eg.addColorStop(.82, "rgba(220,238,255,0)"); eg.addColorStop(1, "rgba(220,238,255,.28)"); f.fillStyle = eg; f.fillRect(0, 0, W, H);
      f.lineCap = "round";
      const br = (X, Y, a, l, dp) => { if (dp <= 0 || l < 1.2) return; const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l;
        f.strokeStyle = `rgba(242,249,255,${.22 + dp * .1})`; f.lineWidth = Math.max(.35, dp * .34); f.beginPath(); f.moveTo(X, Y); f.lineTo(X2, Y2); f.stroke();
        for (let j = 1; j <= 3; j++) { const t = j / 4, bx = X + (X2 - X) * t, by = Y + (Y2 - Y) * t, ll = l * .36 * (1 - t * .35); br(bx, by, a + 1.05, ll, dp - 1); br(bx, by, a - 1.05, ll, dp - 1); }
        br(X2, Y2, a + (Rg() - .5) * .6, l * .6, dp - 1); };
      const graines = [];
      const coin = (cx, cy, a0, a1, n, len) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n + (Rg() - .5) * .15; br(cx, cy, a, len * (.7 + Rg() * .6), 5); } graines.push([cx, cy, len * 1.7]); };
      coin(0, 0, 0, Math.PI / 2, 8, H * .34); coin(W, 0, Math.PI / 2, Math.PI, 8, H * .32); coin(0, H, -Math.PI / 2, 0, 7, H * .28); coin(W, H, Math.PI, 1.5 * Math.PI, 9, H * .36);
      for (let i = 0; i < 10; i++) { const X = W * (.1 + Rg() * .8), Y = W * (.1 + Rg() * .8);
        for (let q = 0; q < 2 + Math.floor(Rg() * 2); q++) br(X, 0, Math.PI / 2 + (Rg() - .5) * 1.3, H * (.06 + Rg() * .1), 4); graines.push([X, 0, H * (.17 + Rg() * .1)]);
        for (let q = 0; q < 2 + Math.floor(Rg() * 2); q++) br(Y, H, -Math.PI / 2 + (Rg() - .5) * 1.3, H * (.06 + Rg() * .1), 4); graines.push([Y, H, H * (.17 + Rg() * .1)]); }
      for (let i = 0; i < 3; i++) { const Y = H * (.2 + i * .3); br(W, Y, Math.PI + (Rg() - .5) * .6, H * .14, 4); graines.push([W, Y, H * .26]); br(0, Y + H * .1, (Rg() - .5) * .6, H * .12, 4); graines.push([0, Y + H * .1, H * .22]); }
      // etoiles de givre (petits flocons a 6 branches)
      for (let i = 0; i < 50; i++) { const e = Rg() < .5, X = e ? Rg() * W : (Rg() < .5 ? Rg() * W * .2 : W - Rg() * W * .25), Y = e ? (Rg() < .5 ? Rg() * H * .15 : H - Rg() * H * .15) : Rg() * H, s = 1 + Rg() * 2.4;
        f.strokeStyle = "rgba(245,250,255,.6)"; f.lineWidth = .5; for (let q = 0; q < 3; q++) { const a = q * Math.PI / 3; f.beginPath(); f.moveTo(X - Math.cos(a) * s, Y - Math.sin(a) * s); f.lineTo(X + Math.cos(a) * s, Y + Math.sin(a) * s); f.stroke(); } }
      L.fr = fr; L.graines = graines; [L.mk, L.mkx] = U.mk(W, H, D); [L.essuie, L.ex] = U.mk(W, H, D);
    }
    function dessinerGivre(ctx, t, dt, calme) {
      const G = givre; if (!calme) {
        if (G.mode === "pousse") { G.u = Math.min(1, G.u + dt / 11); G.a = 1; if (G.u >= 1) { G.mode = "tient"; G.t = 0; } }
        else if (G.mode === "tient") { G.t += dt; if (G.t > (G.force ? 5 : 6)) { G.mode = "fond"; G.t = 0; G.force = 0; } }
        else if (G.mode === "fond") { G.t += dt * (1 + chaleur * 3); const u = G.t / 5; G.u = Math.max(0, 1 - u); G.a = 1 - u * .5; if (u >= 1) { G.mode = "repos"; G.t = 0; G.u = 0; } }
        else if (G.mode === "repos") { G.t += dt; if (G.t > 2.5) { G.mode = "pousse"; G.u = 0; } }
        if (chaleur > .1 && (G.mode === "pousse" || G.mode === "tient")) { G.mode = "fond"; G.t = (1 - G.u) * 5; }
      }
      const g = calme ? 1 : (G.mode === "pousse" ? U.ease(G.u) : G.u); if (g <= .01) return;
      const M = L.mkx; M.setTransform(1, 0, 0, 1, 0, 0); M.clearRect(0, 0, L.mk.width, L.mk.height); M.setTransform(D, 0, 0, D, 0, 0); M.globalCompositeOperation = "lighter";
      L.graines.forEach(([sx, sy, rad], i) => { const rr = rad * g * (1 + .06 * Math.sin(t * 1.4 + i)); if (rr < 1) return; const m = M.createRadialGradient(sx, sy, 0, sx, sy, rr); m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(.5, "rgba(0,0,0,.78)"); m.addColorStop(1, "rgba(0,0,0,0)"); M.fillStyle = m; M.fillRect(sx - rr, sy - rr, rr * 2, rr * 2); });
      M.globalCompositeOperation = "source-in"; M.setTransform(1, 0, 0, 1, 0, 0); M.drawImage(L.fr, 0, 0); M.drawImage(L.fr, 0, 0);
      // essuyage a la souris
      M.globalCompositeOperation = "destination-out"; M.drawImage(L.essuie, 0, 0); M.setTransform(D, 0, 0, D, 0, 0); M.globalCompositeOperation = "source-over";
      ctx.globalAlpha = (calme ? 1 : G.a) * .9; ctx.drawImage(L.mk, 0, 0, W, H); ctx.globalAlpha = 1;
      // scintillements sur le front du givre
      if (!calme && G.mode === "pousse") { ctx.globalCompositeOperation = "lighter"; L.graines.forEach(([sx, sy, rad], i) => { const rr = rad * g; for (let q = 0; q < 3; q++) { const a = (i * 7 + q * 2.1 + t * 1.1) % 6.283, X = sx + Math.cos(a) * rr * .9, Y = sy + Math.sin(a) * rr * .9; if (X < 0 || Y < 0 || X > W || Y > H) continue; U.scintille(ctx, X, Y, 1.5 + Math.sin(t * 6 + i + q) * 1.2 + 1, .8, "rgba(235,248,255,1)"); } }); ctx.globalCompositeOperation = "source-over"; }
      // en fondant, le givre coule (gouttes qui glissent)
      if (!calme && G.mode === "fond" && Math.random() < .5 + chaleur) { const gr = L.graines[Math.floor(Math.random() * L.graines.length)], a = Math.random() * 6.283, rr = gr[2] * g * Math.random(); const X = gr[0] + Math.cos(a) * rr, Y = gr[1] + Math.sin(a) * rr * .6; if (X > 0 && X < W && Y > 0 && Y < H * .9) gouttes.push({ x: X, y: Y, v: H * (.05 + Math.random() * .12), l: 0, r: .8 + Math.random() * 1.2, a: 0, life: 1.5 + Math.random() }); }
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(4242); sF = (W + 10) / W;
      k = H / IMG.ch; vx = tel ? Math.min(0, W * .8 - (1150 - IMG.cx) * k) : W - IMG.cw * k;
      fissures = []; coups = 0; eclats = []; poussiere = []; anneaux = []; filantes = []; fleurs = []; gouttes = []; vapeur = []; toc = null; chaleur = 0; appui = null; flash = 0; secousse = 0; regel = 0; coeur = 0;
      givre = { mode: "pousse", u: .35, a: 1, force: 0 };
      neige = U.neige(R, W, H, tel ? [50, 18, 3] : [90, 32, 6]);
      etoiles = []; for (let i = 0; i < 70; i++) etoiles.push({ x: R() * W, y: R() * H * .5, ph: R() * 7, v: .6 + R() * 2.2, r: .5 + R() * 1.2 });
      brume = []; for (let i = 0; i < 12; i++) brume.push({ x: R() * W, y: H * (.72 + R() * .25), r: H * (.15 + R() * .2), v: 3 + R() * 6, ph: R() * 7 });
      eclatsBloc = []; for (let i = 0; i < 30; i++) { let ix, iy, n = 0; do { ix = 760 + R() * 900; iy = 110 + R() * 990; n++; } while (!dansBloc(ix, iy) && n < 40); eclatsBloc.push({ ix, iy, ph: R() * 7, v: .7 + R() * 2 }); }
      L.base = null; charger(() => composer());
    }

    // ---------- actions ----------
    function fissurer(ix, iy, n, l0) {
      const segs = []; const pousse = (x, y, a, l, dp) => { if (dp <= 0 || l < 6) return; let X = x, Y = y; const pas = 4 + Math.floor(Math.random() * 3), pts = [[X, Y]];
        for (let i = 0; i < pas; i++) { a += (Math.random() - .5) * .7; X += Math.cos(a) * l / pas; Y += Math.sin(a) * l / pas; if (!dansBloc(X, Y)) break; pts.push([X, Y]); if (Math.random() < .35) pousse(X, Y, a + (Math.random() < .5 ? 1 : -1) * (.5 + Math.random() * .6), l * .5, dp - 1); }
        segs.push({ pts, w: dp }); };
      for (let i = 0; i < n; i++) pousse(ix, iy, Math.random() * 6.283, l0 * (.7 + Math.random() * .6), 3);
      fissures.push({ segs, a: 0, ix, iy });
    }
    function briser() { // le bloc eclate… puis regele
      const c = P(CORPS[0], CORPS[1] - 100); flash = 1; secousse = 1; regel = 2.2; coeur = 1;
      for (let i = 0; i < 4; i++) anneaux.push({ x: c[0], y: c[1], a: -i * .1, d: 1.1, col: "210,240,255", l: 3.5 - i * .5, rm: W * .9 });
      for (let i = 0; i < 70; i++) { let ix, iy, n = 0; do { ix = 760 + Math.random() * 900; iy = 110 + Math.random() * 990; n++; } while (!dansBloc(ix, iy) && n < 30); const p = P(ix, iy), an = Math.atan2(p[1] - c[1], p[0] - c[0]) + (Math.random() - .5) * .8, v = H * (.5 + Math.random() * 1.1), s = H * (.012 + Math.random() * .035);
        eclats.push({ x: p[0], y: p[1], vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .3, rot: Math.random() * 6, vr: (Math.random() - .5) * 10, s, f: [Math.random(), Math.random(), Math.random()], a: 0, life: 1.4 + Math.random() * .8 }); }
      for (let i = 0; i < 120; i++) { const an = Math.random() * 6.283, v = H * (.2 + Math.random() * .9); poussiere.push({ x: c[0] + (Math.random() - .5) * H * .3, y: c[1] + (Math.random() - .5) * H * .4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, a: 0, life: .8 + Math.random() * .8, r: .7 + Math.random() * 2 }); }
    }
    function frapper() { toc = { a: 0, n: 0 }; coeur = Math.max(coeur, .8); }
    function contreAttaque() { // le froid reprend le dessus : l'ecran gele d'un coup
      chaleur = 0; flash = .7; regel = 2; givre = { mode: "tient", u: 1, a: 1, force: 1, t: 0 }; L.ex.setTransform(1, 0, 0, 1, 0, 0); L.ex.clearRect(0, 0, L.essuie.width, L.essuie.height); L.ex.setTransform(D, 0, 0, D, 0, 0);
      const c = P(CORPS[0], CORPS[1]); for (let i = 0; i < 3; i++) anneaux.push({ x: c[0], y: c[1], a: -i * .12, d: 1, col: "200,235,255", l: 3, rm: W * 1.1 });
      for (let i = 0; i < 40; i++) { const an = Math.random() * 6.283, v = H * (.5 + Math.random() * .8); fleurs.push({ x: c[0], y: c[1], vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: H * (.012 + Math.random() * .02), rot: Math.random() * 6, a: 0, life: 1.3 + Math.random() * .6, vol: true }); }
    }
    function filante(x, y) { const an = Math.PI * (.72 + Math.random() * .12); filantes.push({ x, y, vx: Math.cos(an) * H * 1.6, vy: Math.sin(an) * H * 1.6, a: 0, life: .9 }); }

    // ---------- pointeur ----------
    function quiEst(x, y) { const [ix, iy] = versImage(x, y); if (Math.hypot(ix - MAIN[0], iy - MAIN[1]) < MAIN[2]) return { t: "main", ix, iy }; if (dansBloc(ix, iy)) return { t: "bloc", ix, iy }; return { t: iy < HORIZON ? "ciel" : "sol", ix, iy }; }
    function pointeur(type, x, y, ev) {
      const cible = ev && ev.currentTarget;
      if (type === "leave") { survol = null; mx = my = -1e4; if (cible) cible.style.cursor = ""; appui = null; return; }
      if (type === "move") { const dx = x - mx, dy = y - my; mx = x; my = y; survol = quiEst(x, y); if (cible) cible.style.cursor = survol.t === "bloc" || survol.t === "main" ? "pointer" : "";
        if (L.ex && Math.hypot(dx, dy) < 200) { const g = L.ex.createRadialGradient(x, y, 0, x, y, H * .11); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); L.ex.fillStyle = g; L.ex.fillRect(x - H * .11, y - H * .11, H * .22, H * .22); }
        return; }
      if (type === "down") { appui = { t0: performance.now() / 1000, x, y }; return; }
      if (type === "up" && appui) { const d2 = performance.now() / 1000 - appui.t0; appui = null; if (d2 > .35) return;
        const q = quiEst(x, y);
        if (q.t === "main") frapper();
        else if (q.t === "bloc") { if (regel > 0) return; coups++; fissurer(q.ix, q.iy, 4 + coups, 110 + coups * 30); const p = P(q.ix, q.iy); for (let i = 0; i < 14; i++) { const an = Math.random() * 6.283, v = H * (.1 + Math.random() * .3); poussiere.push({ x: p[0], y: p[1], vx: Math.cos(an) * v, vy: Math.sin(an) * v - H * .1, a: 0, life: .6, r: .7 + Math.random() * 1.5 }); } anneaux.push({ x: p[0], y: p[1], a: 0, d: .5, col: "220,245,255", l: 2, rm: H * .2 }); secousse = Math.max(secousse, .3);
          if (coups >= 5) { coups = 0; briser(); } }
        else if (q.t === "ciel") filante(x, y);
        else fleurs.push({ x, y, r: H * .07, rot: Math.random() * 6, a: 0, life: 1.6 }); }
    }

    // ---------- dessin ----------
    function draw(ctx, t, dt, px, py, calme) {
      if (!L.base) { if (pret) composer(); else { ctx.fillStyle = "#070C1A"; ctx.fillRect(0, 0, W, H); return; } }
      const st = calme ? 0 : dt;
      flash = Math.max(0, flash - st * 1.6); secousse *= Math.pow(.03, st); coeur = Math.max(0, coeur - st * .5);
      if (regel > 0) { regel -= st; if (regel <= 0) { regel = 0; fissures = []; } }
      if (appui && !calme && performance.now() / 1000 - appui.t0 > .35) { chaleur = Math.min(1, chaleur + st / 2.2); if (chaleur >= 1) { contreAttaque(); appui = null; } } else chaleur = Math.max(0, chaleur - st * .8);
      // l'essuyage regele doucement
      if (!calme && L.ex) { L.ex.globalCompositeOperation = "destination-out"; L.ex.fillStyle = `rgba(0,0,0,${Math.min(1, st * .45)})`; L.ex.fillRect(0, 0, W, H); L.ex.globalCompositeOperation = "source-over"; }

      const sk = calme ? 0 : secousse * H * .012, o = (calme ? 0 : px * 3) + (Math.random() - .5) * sk, oy = (Math.random() - .5) * sk;
      ctx.save(); ctx.translate(W / 2 + o, H / 2 + oy); ctx.scale(sF, sF); ctx.translate(-W / 2, -H / 2);
      ctx.drawImage(L.base, 0, 0, W, H);
      // la glace respire : refraction legere a l'interieur du bloc
      if (!calme) { ctx.save(); cheminBloc(ctx); ctx.clip(); const b0 = P(750, 100), b1 = P(1660, 1100), sw = 3; for (let X = b0[0]; X < b1[0]; X += sw) { const ix = (X - vx) / k + IMG.cx, dy = (Math.sin(ix * .02 + t * 1.1) * 1.6 + Math.sin(ix * .047 - t * .7) * .8) * k * 2; ctx.drawImage(L.base, X * D, b0[1] * D, sw * D, (b1[1] - b0[1]) * D, X, b0[1] + dy, sw + .4, b1[1] - b0[1]); } ctx.restore(); }
      ctx.globalCompositeOperation = "lighter";
      // lueur bleue interieure, battement rouge (il est toujours vivant)
      { const c = P(1200, 620); ctx.globalAlpha = .12 + .06 * Math.sin(t * 1.2) + chaleur * .1; U.dessinerHalo(ctx, U.halo("#7CCBFF"), c[0], c[1], H * .55, H * .6); }
      { const per = (t % 3.2) / 3.2, bat = Math.exp(-Math.pow((per - .1) / .04, 2)) + .6 * Math.exp(-Math.pow((per - .22) / .04, 2)), b = P(CORPS[0], CORPS[1]); ctx.globalAlpha = Math.min(1, .1 * bat + coeur * (.25 + .25 * Math.abs(Math.sin(t * 9)))); U.dessinerHalo(ctx, U.halo("#FF3A3A"), b[0], b[1], H * .3, H * .36); }
      ctx.globalAlpha = 1;
      // lueur qui traverse le bloc + eclats sur les aretes
      ctx.save(); cheminBloc(ctx); ctx.clip(); { const b0 = P(760, 110), b1 = P(1660, 1100), u = ((t * .13) % 1.6) - .3, sx = U.lerp(b0[0], b1[0], u), g = ctx.createLinearGradient(sx - H * .15, b0[1], sx + H * .15, b0[1] + H * .35);
        g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(215,240,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(b0[0], b0[1], b1[0] - b0[0], b1[1] - b0[1]); } ctx.restore();
      for (const e of eclatsBloc) { const v = Math.sin(t * e.v + e.ph); if (v < .82) continue; const a = (v - .82) * 5.5, p = P(e.ix, e.iy); U.scintille(ctx, p[0], p[1], H * .025 * a + 1, a, "rgba(235,248,255,1)"); }
      // reflet sur la visiere
      { const cyc = ((t + 1.5) % 6.5) / 6.5; if (cyc < .2) { const u = cyc / .2, c = P(VISIERE[0], VISIERE[1]), vw = VISIERE[2] * k, vh = VISIERE[3] * k; ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(VISIERE[4]); ctx.beginPath(); ctx.ellipse(0, 0, vw, vh, 0, 0, 7); ctx.clip(); const sx = -vw * 1.4 + u * vw * 2.8, gg = ctx.createLinearGradient(sx - vw * .3, 0, sx + vw * .3, 0); gg.addColorStop(0, "rgba(255,255,255,0)"); gg.addColorStop(.5, "rgba(230,245,255,.5)"); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; ctx.fillRect(-vw, -vh, vw * 2, vh * 2); ctx.restore(); } }
      // survol du bloc / de la main
      if (survol && (survol.t === "bloc" || survol.t === "main") && !calme) { const c = survol.t === "main" ? P(MAIN[0], MAIN[1]) : P(1200, 600); ctx.globalAlpha = .08 + .03 * Math.sin(t * 4); U.dessinerHalo(ctx, U.halo(survol.t === "main" ? "#FF8080" : "#CFEFFF"), c[0], c[1], survol.t === "main" ? H * .12 : H * .5); ctx.globalAlpha = 1; }
      // reflets du lac, etoiles
      for (let i = 0; i < 18; i++) { const ix = U.lerp(LAC[0], LAC[2], (i * .618) % 1), iy = U.lerp(LAC[1], LAC[3], (i * .37) % 1), v = Math.sin(t * (1 + i % 4 * .45) + i * 2.3); if (v < .5) continue; const p = P(ix, iy), rw = (v - .5) * H * .05; ctx.fillStyle = `rgba(200,225,255,${(v - .5) * 1.1})`; ctx.fillRect(p[0] - rw, p[1], rw * 2, 1); }
      for (const s of etoiles) { const v = Math.sin(t * s.v + s.ph); if (v < .6) continue; const a = (v - .6) * 2.5; U.scintille(ctx, s.x, s.y, s.r * 2.5 * a + .8, a, "rgba(235,245,255,1)"); }
      // fissures
      for (const f of fissures) { if (!calme) f.a += st; const ap = Math.min(1, f.a / .15), rg = regel > 0 ? Math.max(0, (regel - .4) / 1.8) : 1;
        for (const s of f.segs) { ctx.strokeStyle = `rgba(150,215,255,${.35 * ap * rg})`; ctx.lineWidth = s.w * 2.2; ctx.lineJoin = "round"; ctx.beginPath(); s.pts.forEach(([ix, iy], i) => { const p = P(ix, iy); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke();
          ctx.strokeStyle = `rgba(245,252,255,${.9 * ap * rg})`; ctx.lineWidth = Math.max(.6, s.w * .45); ctx.stroke(); }
        if (regel > 0 && rg < 1 && rg > 0) { const p = P(f.ix, f.iy); U.scintille(ctx, p[0], p[1], H * .03 * rg, rg, "rgba(225,245,255,1)"); } }
      // toc toc toc
      if (toc) { if (!calme) toc.a += st; const m = P(MAIN[0], MAIN[1]); while (toc.n < 3 && toc.a > toc.n * .28) { toc.n++; anneaux.push({ x: m[0], y: m[1], a: 0, d: .7, col: "255,200,200", l: 2.2, rm: H * .35 }); secousse = Math.max(secousse, .25); if (toc.n === 3) fissurer(MAIN[0] + 40, MAIN[1] - 40, 3, 70); } if (toc.a > 1.2) toc = null; }
      // chaleur (maintien) : lueur doree, gouttes et vapeur
      if (chaleur > 0) { const c = appui ? [appui.x, appui.y] : P(1200, 600), b = P(1200, 640); ctx.globalAlpha = Math.min(1, chaleur * .85); U.dessinerHalo(ctx, U.halo("#FF9A40"), b[0], b[1], H * (.3 + chaleur * .35), H * (.35 + chaleur * .35)); ctx.globalAlpha = chaleur * .35; U.dessinerHalo(ctx, U.halo("#FFE0A0", 1), b[0], b[1], H * (.12 + chaleur * .1)); ctx.globalAlpha = chaleur * .6; U.dessinerHalo(ctx, U.halo("#FFD9A0"), (c[0] - W / 2) / sF + W / 2, (c[1] - H / 2) / sF + H / 2, H * .12); ctx.globalAlpha = 1;
        if (!calme) { if (Math.random() < chaleur * .8) { const ix = 820 + Math.random() * 780, p = P(ix, 1080); gouttes.push({ x: p[0], y: p[1], v: H * (.3 + Math.random() * .3), l: 0, r: 1 + Math.random() * 1.3, a: 0, life: .7, eau: true }); }
          if (Math.random() < chaleur * .7) { const p = P(800 + Math.random() * 850, 120 + Math.random() * 200); vapeur.push({ x: p[0], y: p[1], r: H * (.04 + Math.random() * .05), a: 0, life: 1.6 + Math.random(), vx: (Math.random() - .5) * H * .05 }); } } }
      for (let i = vapeur.length - 1; i >= 0; i--) { const v = vapeur[i]; v.a += st; if (v.a > v.life) { vapeur.splice(i, 1); continue; } v.y -= H * .1 * st; v.x += v.vx * st; const u = v.a / v.life; ctx.globalAlpha = Math.sin(u * Math.PI) * .18; U.dessinerHalo(ctx, U.halo("#EAF4FF"), v.x, v.y, v.r * (1 + u)); }
      ctx.globalAlpha = 1;
      // brume qui glisse sur la glace
      for (const b of brume) { if (!calme) { b.x += b.v * st; if (b.x - b.r > W) b.x = -b.r; } ctx.globalAlpha = .06 + .03 * Math.sin(t * .4 + b.ph); U.dessinerHalo(ctx, U.halo("#BCD8F5"), b.x, b.y, b.r * 1.8, b.r * .5); }
      ctx.globalAlpha = 1;
      // anneaux
      for (let i = anneaux.length - 1; i >= 0; i--) { const a = anneaux[i]; a.a += st; if (a.a > a.d) { anneaux.splice(i, 1); continue; } if (a.a < 0) continue; const u = a.a / a.d, r = U.ease(u) * a.rm; ctx.strokeStyle = `rgba(${a.col},${(1 - u) * .8})`; ctx.lineWidth = a.l * (1 - u * .5); ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, 7); ctx.stroke(); ctx.strokeStyle = `rgba(${a.col},${(1 - u) * .2})`; ctx.lineWidth = a.l * 5 * (1 - u); ctx.beginPath(); ctx.arc(a.x, a.y, r * .97, 0, 7); ctx.stroke(); }
      // etoiles filantes
      for (let i = filantes.length - 1; i >= 0; i--) { const f = filantes[i]; f.a += st; if (f.a > f.life) { filantes.splice(i, 1); continue; } f.x += f.vx * st; f.y += f.vy * st; const a = Math.sin(f.a / f.life * Math.PI), l = H * .22, n = Math.hypot(f.vx, f.vy), g = ctx.createLinearGradient(f.x, f.y, f.x - f.vx / n * l, f.y - f.vy / n * l); g.addColorStop(0, `rgba(235,245,255,${a})`); g.addColorStop(1, "rgba(235,245,255,0)"); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx / n * l, f.y - f.vy / n * l); ctx.stroke(); U.scintille(ctx, f.x, f.y, H * .025 * a, a, "rgba(245,250,255,1)"); }
      ctx.globalCompositeOperation = "source-over";
      // eclats de glace du bloc brise
      for (let i = eclats.length - 1; i >= 0; i--) { const e = eclats[i]; e.a += st; if (e.a > e.life || e.y > H + 40) { eclats.splice(i, 1); continue; } if (!calme) { e.vy += H * 1.6 * st; e.x += e.vx * st; e.y += e.vy * st; e.rot += e.vr * st; } const kk = 1 - e.a / e.life;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.globalAlpha = Math.min(1, kk * 1.4); const g = ctx.createLinearGradient(-e.s, -e.s, e.s, e.s); g.addColorStop(0, "rgba(240,250,255,.95)"); g.addColorStop(.5, "rgba(150,205,245,.75)"); g.addColorStop(1, "rgba(90,150,210,.6)"); ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, -e.s); ctx.lineTo(e.s * (.5 + e.f[0] * .6), e.s * (.2 + e.f[1] * .5)); ctx.lineTo(-e.s * (.4 + e.f[2] * .5), e.s * .7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = .7; ctx.stroke(); ctx.restore(); }
      ctx.globalAlpha = 1;
      // poussiere de glace, fleurs de givre, gouttes
      for (let i = poussiere.length - 1; i >= 0; i--) { const p = poussiere[i]; p.a += st; if (p.a > p.life) { poussiere.splice(i, 1); continue; } if (!calme) { p.vx *= Math.pow(.3, st); p.vy = p.vy * Math.pow(.3, st) + H * .3 * st; p.x += p.vx * st; p.y += p.vy * st; } const kk = 1 - p.a / p.life; ctx.fillStyle = `rgba(235,248,255,${kk * .9})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.6 + kk * .6), 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = "lighter";
      for (let i = fleurs.length - 1; i >= 0; i--) { const f = fleurs[i]; f.a += st; if (f.a > f.life) { fleurs.splice(i, 1); continue; } const u = f.a / f.life;
        if (f.vol) { if (!calme) { f.vx *= Math.pow(.3, st); f.vy *= Math.pow(.3, st); f.x += f.vx * st; f.y += f.vy * st; } flocon(ctx, f.x, f.y, f.r, f.rot + u * 2, 1 - u); continue; }
        const r = f.r * U.ease(Math.min(1, u * 2.2)), al = u < .5 ? 1 : 1 - (u - .5) * 2; ctx.globalAlpha = al * .3; U.dessinerHalo(ctx, U.halo("#BFEAFF"), f.x, f.y, r * 1.6); ctx.globalAlpha = 1; flocon(ctx, f.x, f.y, r, f.rot + u * .5, al); flocon(ctx, f.x, f.y, r * .5, f.rot + Math.PI / 6 - u * .5, al * .8); }
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.restore();
      ctx.drawImage(L.voile, 0, 0, W, H);
      // ecran qui gele
      dessinerGivre(ctx, t, st, calme);
      for (let i = gouttes.length - 1; i >= 0; i--) { const g = gouttes[i]; g.a += st; if (g.a > g.life || g.y > H + 10) { gouttes.splice(i, 1); continue; } if (!calme) { g.v += H * (g.eau ? 1.5 : .15) * st; g.y += g.v * st; g.l = Math.min(H * (g.eau ? .03 : .08), g.l + g.v * st); } const kk = 1 - g.a / g.life;
        const gr = ctx.createLinearGradient(g.x, g.y - g.l, g.x, g.y); gr.addColorStop(0, "rgba(220,240,255,0)"); gr.addColorStop(1, `rgba(230,245,255,${.55 * kk})`); ctx.strokeStyle = gr; ctx.lineWidth = g.r; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(g.x, g.y - g.l); ctx.lineTo(g.x, g.y); ctx.stroke(); ctx.fillStyle = `rgba(240,250,255,${.75 * kk})`; ctx.beginPath(); ctx.arc(g.x, g.y, g.r * .9, 0, 7); ctx.fill(); }
      if (flash > 0) { ctx.fillStyle = `rgba(225,242,255,${flash * .3})`; ctx.fillRect(0, 0, W, H); }
      U.dessinerNeige(ctx, neige, t, W, H, .3 + secousse, px, calme);
      const gv = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(1, "rgba(3,5,14,.35)"); ctx.fillStyle = gv; ctx.fillRect(0, 0, W, H);
    }
    function flocon(ctx, x, y, r, rot, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = `rgba(225,245,255,${a})`; ctx.lineWidth = Math.max(.7, r * .08); ctx.lineCap = "round"; ctx.beginPath();
      for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.moveTo(0, 0); ctx.lineTo(0, -r); for (const u of [.45, .72]) { ctx.moveTo(0, -r * u); ctx.lineTo(r * .22 * (1.1 - u), -r * (u + .14)); ctx.moveTo(0, -r * u); ctx.lineTo(-r * .22 * (1.1 - u), -r * (u + .14)); } }
      ctx.stroke(); ctx.restore();
    }
    return { build, draw, pointeur };
  };
})();
