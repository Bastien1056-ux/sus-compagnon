/*
 * Banniere EXCLUSIVE TOP 3 DE LA BETA : le Laboratoire cryogenique (illustration generee par l'utilisateur,
 * images/champions-beta-labo.jpg, 1868 x 1241, capture a coins arrondis : on rogne les bords).
 * Un scientifique crewmate « fabrique » les 3 champions de la beta dans des cuves : argent (2e), or (1er), bronze (3e).
 * Les pseudos sont graves sur des plaques metalliques posees sur les couvercles des cuves (dessinees en code,
 * donc toujours nettes, et changeables : o.champions = [1er, 2e, 3e]).
 * La cuve de celui qui porte la banniere (o.pseudo) brille plus fort et sa plaque s'illumine.
 * Animations : les champions flottent, bulles qui montent, lueur des cuves qui respire, reflets qui glissent sur le verre,
 * aureole d'Ano qui scintille, yeux de QueeN qui brillent, ecrans du pupitre (oscilloscope, balayage, voyants),
 * lunettes du scientifique, etoiles et lune dans le hublot, gouttes qui tombent des couvercles, brume au sol.
 * Interactions : survol d'une cuve = elle s'eclaire et bouillonne ; clic sur une cuve = decharge electrique ;
 * clic sur le pupitre ou le scientifique = arcs electriques entre les 3 cuves ; clic dans le hublot = etoile filante ;
 * maintiens appuye = « reveil » (les cuves bouillonnent, la lumiere vacille, puis grand flash) ; ailleurs = givre.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const IMG = { src: "images/champions-beta-labo.jpg", cx: 14, cy: 8, cw: 1846, ch: 1225 };
  let image = null, pret = false; const attente = [];
  function charger(cb) { if (pret) return cb(); attente.push(cb); if (image) return; image = new Image(); image.onload = () => { pret = true; attente.splice(0).forEach(f => f()); }; image.src = (S.base || "") + IMG.src; }

  // Reperes dans l'image d'origine (pixels). Ordre des cuves de gauche a droite : argent (2e), or (1er), bronze (3e).
  const CUVES = [
    { place: 2, metal: "argent", x0: 628, x1: 893, y0: 255, y1: 812, perso: [628, 388, 890, 792], plaque: [760, 219, 262], liq: "#CFE4FF", vif: "#EAF4FF" },
    { place: 1, metal: "or", x0: 972, x1: 1300, y0: 225, y1: 925, perso: [982, 338, 1272, 886], plaque: [1135, 173, 290], liq: "#FFC94A", vif: "#FFF0B0" },
    { place: 3, metal: "bronze", x0: 1398, x1: 1768, y0: 215, y1: 945, perso: [1426, 378, 1712, 866], plaque: [1588, 150, 320], liq: "#FF9E5A", vif: "#FFD9B0" }
  ];
  const METAL = {
    argent: { g: ["#FFFFFF", "#D2DEEE", "#8E9DB5"], bord: "#B4C4DC", lueur: "#CFE4FF" },
    or: { g: ["#FFF7CF", "#F4C95A", "#B4832A"], bord: "#E2B550", lueur: "#FFD36A" },
    bronze: { g: ["#FFE3C8", "#E59C5F", "#9A592B"], bord: "#D38C57", lueur: "#FFB27A" }
  };
  const AUREOLE = [1123, 366, 80, 19], ANNEAU = [1085, 535, 18], YEUX = [[1508, 510], [1568, 510]];
  const LUNE = [230, 255, 42], CIEL = [12, 60, 392, 470], LUNETTES = [465, 735, 28];
  const ECRAN_A = [434, 832, 542, 926], ECRAN_B = [558, 850, 698, 952], CLAVIER = [730, 882, 784, 900];
  const PUPITRE = [60, 640, 930, 1225], SOL_Y = 965;
  const DEFAUT = ["Ano", "Oropo", "QueeNGaZa"]; // top 3 de la beta : 1er, 2e, 3e

  S.scenes["champions-beta"] = function (U, opt) {
    opt = opt || {};
    const noms = (Array.isArray(opt.champions) && opt.champions.length === 3 ? opt.champions : DEFAUT).map(n => String(n || "").slice(0, 24));
    const nomDe = c => noms[c.place - 1];
    const porteur = String(opt.pseudo || "").trim().toLowerCase();
    let W, H, D, tel, R, x0, iw, k;
    let L = {}, sprites = [], bulles = [], etoiles = [], gouttes = [], brume = [], arcs = [], givre = [], filantes = [], eclats = [];
    let mx = -1e4, my = -1e4, survol = -1, appui = 0, appuiT = 0, reveil = 0, flash = 0, panne = 0, glitch = 0;
    const lum = [0, 0, 0], secousse = [0, 0, 0];
    const P = (ix, iy, o) => [x0 + (ix - IMG.cx) * k + (o || 0), (iy - IMG.cy) * k];
    const I = (x, y) => [(x - x0) / k + IMG.cx, y / k + IMG.cy]; // ecran -> image
    const estPorteur = c => porteur && nomDe(c).toLowerCase() === porteur;

    /* ---------- fond fixe : prolongement a gauche + image + plaques gravees ---------- */
    function plaque(x, c) {
      const m = METAL[c.metal], nom = nomDe(c); if (!nom) return;
      const [cx, cy] = P(c.plaque[0], c.plaque[1]), maxW = c.plaque[2] * k, h = 54 * k, sag = 3 * k;
      let fs = 37 * k; x.font = `800 ${fs}px Sora, "Bahnschrift SemiBold", "Segoe UI", sans-serif`;
      let tw = x.measureText(nom).width; const lim = maxW - 44 * k; if (tw > lim) { fs *= lim / tw; x.font = `800 ${fs}px Sora, "Bahnschrift SemiBold", "Segoe UI", sans-serif`; tw = x.measureText(nom).width; }
      const w = Math.min(maxW, Math.max(120 * k, tw + 46 * k)), l = cx - w / 2, r = cx + w / 2, t = cy - h / 2, b = cy + h / 2, rr = 7 * k;
      // forme legerement bombee (la plaque epouse le cylindre)
      const forme = () => { x.beginPath(); x.moveTo(l + rr, t); x.quadraticCurveTo(cx, t + sag * 2, r - rr, t); x.quadraticCurveTo(r, t, r, t + rr); x.lineTo(r, b - rr); x.quadraticCurveTo(r, b, r - rr, b);
        x.quadraticCurveTo(cx, b + sag * 2, l + rr, b); x.quadraticCurveTo(l, b, l, b - rr); x.lineTo(l, t + rr); x.quadraticCurveTo(l, t, l + rr, t); x.closePath(); };
      x.save();
      x.shadowColor = "rgba(0,0,0,.65)"; x.shadowBlur = 8 * k; x.shadowOffsetY = 3 * k;
      const g = x.createLinearGradient(0, t, 0, b); g.addColorStop(0, "#3C4453"); g.addColorStop(.45, "#1E232D"); g.addColorStop(1, "#0D1016");
      forme(); x.fillStyle = g; x.fill(); x.shadowColor = "transparent";
      // metal brosse : fines stries horizontales
      x.save(); forme(); x.clip(); x.globalAlpha = .07; x.fillStyle = "#FFFFFF";
      for (let i = 0; i < 14; i++) x.fillRect(l, t + (i + .5) * h / 14, w, .6 * k);
      x.globalAlpha = 1; const re = x.createLinearGradient(0, t, 0, t + h * .5); re.addColorStop(0, "rgba(255,255,255,.18)"); re.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = re; x.fillRect(l, t, w, h * .5); x.restore();
      // liseres : bord en metal de la cuve + filet interieur
      forme(); x.lineWidth = 2.2 * k; x.strokeStyle = m.bord; x.stroke();
      x.save(); x.translate(cx, cy); x.scale((w - 9 * k) / w, (h - 9 * k) / h); x.translate(-cx, -cy); forme(); x.restore(); x.lineWidth = .9 * k; x.strokeStyle = "rgba(255,255,255,.16)"; x.stroke();
      // rivets
      for (const [ux, uy] of [[l + 10 * k, t + 10 * k + sag * .6], [r - 10 * k, t + 10 * k + sag * .6], [l + 10 * k, b - 10 * k + sag * .6], [r - 10 * k, b - 10 * k + sag * .6]]) {
        const rg = x.createRadialGradient(ux - 1 * k, uy - 1 * k, 0, ux, uy, 3.4 * k); rg.addColorStop(0, "#F2F5FA"); rg.addColorStop(.5, m.bord); rg.addColorStop(1, "#2A2F38");
        x.fillStyle = rg; x.beginPath(); x.arc(ux, uy, 3.2 * k, 0, 7); x.fill(); }
      // pseudo grave : ombre creusee + reflet, lettres posees sur l'arc de la plaque
      x.textBaseline = "middle"; x.textAlign = "left";
      const lettres = [...nom], esp = fs * .02; let tot = 0; const lg = lettres.map(ch => { const v = x.measureText(ch).width; tot += v + esp; return v; }); tot -= esp;
      const ecrire = (dy, style) => { let px = cx - tot / 2; lettres.forEach((ch, i) => { const mid = px + lg[i] / 2, u = (mid - cx) / (w / 2), yy = cy + sag * (1 - u * u) + dy + fs * .04;
        x.save(); x.translate(mid, yy); x.rotate(-u * sag * 2 / w * 2.2); x.fillStyle = style; x.fillText(ch, -lg[i] / 2, 0); x.restore(); px += lg[i] + esp; }); };
      ecrire(-1.1 * k, "rgba(0,0,0,.85)");
      ecrire(1.1 * k, "rgba(255,255,255,.22)");
      const tg = x.createLinearGradient(0, cy - fs * .5, 0, cy + fs * .55); tg.addColorStop(0, m.g[0]); tg.addColorStop(.5, m.g[1]); tg.addColorStop(1, m.g[2]);
      ecrire(0, tg);
      // givre sur l'arete superieure
      const Rg = U.rng(c.place * 977);
      for (let i = 0; i < 26; i++) { const u = Rg(), px = l + u * w, py = t + sag * 2 * (1 - Math.pow(2 * u - 1, 2)) * .5 + Rg() * 3 * k;
        x.fillStyle = `rgba(225,238,255,${.25 + Rg() * .45})`; x.beginPath(); x.arc(px, py, (.6 + Rg() * 1.6) * k, 0, 7); x.fill(); }
      x.restore();
      c.pl = { l, r, t, b, cx, cy, w, h, sag };
    }

    function composer() {
      const [c, x] = U.mk(W, H, D); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
      x.fillStyle = "#070B16"; x.fillRect(0, 0, W, H);
      if (x0 > 0) {
        // prolongement a gauche : le bord du labo etire, flou et assombri (pas de miroir : il dupliquerait une cuve)
        const [tc, tx] = U.mk(Math.max(1, x0), H, 1); tx.drawImage(image, IMG.cx, IMG.cy, 150, IMG.ch, 0, 0, Math.max(1, x0), H);
        try { x.filter = `blur(${Math.round(H * .035)}px)`; } catch (e) { }
        x.drawImage(tc, -H * .05, -H * .05, x0 + H * .1, H * 1.1); x.filter = "none";
        const g = x.createLinearGradient(0, 0, x0, 0); g.addColorStop(0, "rgba(4,7,16,.72)"); g.addColorStop(1, "rgba(4,7,16,.35)"); x.fillStyle = g; x.fillRect(0, 0, x0, H);
      }
      x.drawImage(image, IMG.cx, IMG.cy, IMG.cw, IMG.ch, x0, 0, iw, H);
      if (x0 > 0) { const s = H * .22, g = x.createLinearGradient(x0, 0, x0 + s, 0); g.addColorStop(0, "rgba(6,9,20,.75)"); g.addColorStop(1, "rgba(6,9,20,0)"); x.fillStyle = g; x.fillRect(x0 - 1, 0, s, H); }
      for (const cv of CUVES) plaque(x, cv);
      L.base = c;
      // sprites des champions (pour les faire flotter) : decoupe adoucie en ovale + fondu vers les parois de la cuve
      sprites = CUVES.map(cv => {
        const [a, b, e, f] = cv.perso, mxc = (a + e) / 2, myc = (b + f) / 2, rx = (e - a) / 2 * 1.45, ry = (f - b) / 2 * 1.32;
        const sx0 = Math.max(cv.x0 - 4, mxc - rx), sx1 = Math.min(cv.x1 + 4, mxc + rx), sy0 = Math.max(cv.y0, myc - ry), sy1 = Math.min(cv.y1, myc + ry);
        const [p0x, p0y] = P(sx0, sy0), sw = (sx1 - sx0) * k, sh = (sy1 - sy0) * k;
        const [sc, sxx] = U.mk(sw, sh, D); sxx.drawImage(image, sx0, sy0, sx1 - sx0, sy1 - sy0, 0, 0, sw, sh);
        sxx.globalCompositeOperation = "destination-in";
        const ocx = (mxc - sx0) * k, ocy = (myc - sy0) * k; sxx.save(); sxx.translate(ocx, ocy); sxx.scale(1, ry / rx);
        const rg = sxx.createRadialGradient(0, 0, 0, 0, 0, rx * k); rg.addColorStop(0, "#000"); rg.addColorStop(.74, "#000"); rg.addColorStop(1, "rgba(0,0,0,0)");
        sxx.fillStyle = rg; sxx.fillRect(-rx * k, -rx * k, rx * 2 * k, rx * 2 * k); sxx.restore();
        const fd = 26 * k, lg = sxx.createLinearGradient(0, 0, sw, 0); lg.addColorStop(0, "rgba(0,0,0,0)"); lg.addColorStop(Math.min(.45, fd / sw), "#000"); lg.addColorStop(Math.max(.55, 1 - fd / sw), "#000"); lg.addColorStop(1, "rgba(0,0,0,0)");
        sxx.fillStyle = lg; sxx.fillRect(0, 0, sw, sh); sxx.globalCompositeOperation = "source-over";
        return { c: sc, x: p0x, y: p0y, w: sw, h: sh };
      });
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(20261231);
      iw = H * IMG.cw / IMG.ch; k = iw / IMG.cw;
      x0 = tel ? Math.min(0, W * .5 - (1180 - IMG.cx) * k) : Math.max(0, W - iw);
      bulles = []; for (const [i, cv] of CUVES.entries()) for (let j = 0; j < (tel ? 16 : 26); j++) bulles.push(nouvelleBulle(i, cv, true));
      etoiles = []; for (let i = 0; i < 46; i++) { const ix = CIEL[0] + R() * (CIEL[2] - CIEL[0]), iy = CIEL[1] + R() * (CIEL[3] - CIEL[1]); if (Math.hypot(ix - LUNE[0], iy - LUNE[1]) < LUNE[2] * 1.5) continue; etoiles.push({ ix, iy, p: R() * 9, s: .5 + R() * 1.8 }); }
      gouttes = []; brume = []; for (let i = 0; i < 7; i++) brume.push({ u: R(), v: R(), s: .4 + R() * .6, p: R() * 9 });
      arcs = []; givre = []; filantes = []; eclats = [];
      L.base = null; sprites = [];
      charger(() => composer());
    }
    function nouvelleBulle(i, cv, init) {
      const u = R(); return { i, u, y: init ? cv.y0 + R() * (cv.y1 - cv.y0) : cv.y1 - R() * 30, r: 2 + Math.pow(R(), 2) * 7, v: 38 + R() * 60, p: R() * 9, a: .4 + R() * .6 };
    }
    function cuveSous(x, y) { const [ix, iy] = I(x, y); for (let i = 0; i < CUVES.length; i++) { const c = CUVES[i]; if (ix > c.x0 - 10 && ix < c.x1 + 10 && iy > c.plaque[1] - 40 && iy < c.y1 + 40) return i; } return -1; }
    function dans(r, x, y) { const [ix, iy] = I(x, y); return ix > r[0] && ix < r[2] && iy > r[1] && iy < r[3]; }

    // eclair : ligne brisee entre deux points (coordonnees image), regeneree a chaque frame
    function arc(a, b, vie, coul, larg) { arcs.push({ a, b, vie, t: 0, coul, larg: larg || 1 }); }
    function decharge(i) {
      const c = CUVES[i]; lum[i] = 2.4; secousse[i] = 1;
      for (let j = 0; j < 3; j++) { const xa = c.x0 + 20 + R() * (c.x1 - c.x0 - 40); arc([xa, c.plaque[1] + 30], [c.x0 + 20 + R() * (c.x1 - c.x0 - 40), c.y0 + 120 + R() * (c.y1 - c.y0 - 200)], .35 + j * .12, c.vif, 1.2); }
      for (let j = 0; j < 40; j++) bulles.push(Object.assign(nouvelleBulle(i, c, false), { y: c.y1 - R() * 160, v: 160 + R() * 220, r: 1.5 + R() * 5, eph: 1 }));
    }
    function tesla() {
      glitch = 1; for (let i = 0; i < 3; i++) lum[i] = Math.max(lum[i], 1.6);
      const top = CUVES.map(c => [c.plaque[0], c.plaque[1] - 30]);
      for (let j = 0; j < 4; j++) setTimeout(() => { arc(top[0], top[1], .3, "#CFE8FF", 1.4); arc(top[1], top[2], .3, "#FFE6A8", 1.4); if (j % 2) arc([620, 840], top[0], .25, "#9FE6FF", 1); }, j * 160);
    }
    function etoileFilante(x, y) { const [ix, iy] = I(x, y); filantes.push({ ix, iy, vx: -260 - R() * 120, vy: 120 + R() * 60, t: 0 }); }

    function pointeur(type, x, y) {
      if (type === "leave") { mx = my = -1e4; survol = -1; appui = 0; return; }
      mx = x; my = y; survol = cuveSous(x, y);
      if (type === "down") { appui = 1; appuiT = 0; return; }
      if (type !== "up" || !appui) return;
      appui = 0; if (appuiT > .7) return; // l'appui long a deja lance le reveil
      if (survol >= 0) decharge(survol);
      else if (dans(PUPITRE, x, y)) tesla();
      else if (dans(CIEL, x, y)) etoileFilante(x, y);
      else for (let j = 0; j < 26; j++) { const a = Math.random() * 6.283, v = H * (.08 + Math.random() * .3); givre.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vie: .6 + Math.random() * .6 }); }
    }

    function draw(ctx, t, dt, px, py, calme) {
      if (!L.base) { if (pret) composer(); else { ctx.fillStyle = "#070B16"; ctx.fillRect(0, 0, W, H); return; } }
      const o = px * 3;
      // appui long : reveil des champions
      if (appui && !calme) { appuiT += dt; if (appuiT > .7 && reveil === 0) { reveil = .001; } }
      if (reveil > 0 && !calme) { reveil += dt; if (reveil > 2.2 && reveil - dt <= 2.2) { flash = 1; for (let i = 0; i < 3; i++) { lum[i] = 3; secousse[i] = 1.2; } } if (reveil > 3.4) reveil = 0; }
      const boue = reveil > 0 && reveil < 2.2 ? reveil / 2.2 : 0; // montee en puissance
      if (!calme) { flash *= Math.pow(.12, dt); glitch *= Math.pow(.2, dt); panne = Math.max(0, panne - dt);
        if (boue > .3 && Math.random() < dt * 6 * boue) panne = .06 + Math.random() * .08;
        else if (Math.random() < dt * .03) panne = .05; // petite baisse de tension de temps en temps
        for (let i = 0; i < 3; i++) { const cible = (survol === i ? 1 : 0) + boue * 1.2; lum[i] += (cible - lum[i]) * Math.min(1, dt * (lum[i] > cible ? 1.6 : 4)); secousse[i] *= Math.pow(.15, dt); } }

      ctx.drawImage(L.base, o - 3, 0, W + 6, H);
      // champions qui flottent (le fond reste en place, seul le personnage ondule doucement)
      sprites.forEach((s, i) => { const ph = i * 2.1, sec = secousse[i]; const dy = (Math.sin(t * .85 + ph) * 4.5 + Math.sin(t * 2.3 + ph) * .8) * k + (calme ? 0 : Math.sin(t * 40) * sec * 2.5 * k);
        const dx = Math.sin(t * .55 + ph * 1.7) * 1.4 * k + (calme ? 0 : Math.cos(t * 37) * sec * 2 * k); ctx.drawImage(s.c, s.x + o + dx, s.y + dy, s.w, s.h); });

      ctx.globalCompositeOperation = "lighter";
      // lueur des cuves + reflet qui glisse sur le verre
      CUVES.forEach((c, i) => {
        const p = estPorteur(c), [ax, ay] = P(c.x0, c.y0, o), [bx, by] = P(c.x1, c.y1, o), cxm = (ax + bx) / 2, cym = (ay + by) / 2, tw = bx - ax;
        const resp = .5 + .5 * Math.sin(t * (p ? 1.4 : .9) + i * 1.9), a = (p ? .2 : .1) + resp * (p ? .12 : .06) + lum[i] * .14;
        ctx.globalAlpha = Math.min(.9, a); U.dessinerHalo(ctx, U.halo(c.liq), cxm, cym, tw * 1.05, (by - ay) * .62);
        ctx.globalAlpha = Math.min(1, a * .9); U.dessinerHalo(ctx, U.halo(c.vif), cxm, by - (by - ay) * .08, tw * .55, tw * .16);
        ctx.save(); ctx.beginPath(); ctx.rect(ax, ay, tw, by - ay); ctx.clip();
        const cyc = ((t * .11 + i * .31) % 1), sx = ax - tw * .3 + cyc * tw * 1.6, g = ctx.createLinearGradient(sx - tw * .09, 0, sx + tw * .09, 0);
        g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(255,255,255,${.07 + lum[i] * .05})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(ax, ay, tw, by - ay);
        ctx.restore();
        if (p) { // halo descendant sur la cuve du porteur
          const [lx, ly] = P(c.plaque[0], c.plaque[1] - 60, o), g2 = ctx.createLinearGradient(0, ly, 0, by); g2.addColorStop(0, U.rgba(c.liq, .16 + resp * .08)); g2.addColorStop(1, U.rgba(c.liq, 0));
          ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(lx - tw * .12, ly); ctx.lineTo(lx + tw * .12, ly); ctx.lineTo(bx + tw * .05, by); ctx.lineTo(ax - tw * .05, by); ctx.closePath(); ctx.fill(); }
      });
      ctx.globalAlpha = 1;
      // bulles
      for (let n = bulles.length - 1; n >= 0; n--) {
        const b = bulles[n], c = CUVES[b.i], fort = 1 + lum[b.i] * 1.6;
        if (!calme) { b.y -= b.v * dt * (b.eph ? 1 : fort); b.p += dt; }
        if (b.y < c.y0 + 8) { if (b.eph) { bulles.splice(n, 1); continue; } Object.assign(b, nouvelleBulle(b.i, c, false)); }
        const marge = 14 + b.r, ix = c.x0 + marge + b.u * (c.x1 - c.x0 - marge * 2) + Math.sin(b.p * 2.2 + b.u * 9) * 5, [x, y] = P(ix, b.y, o), r = b.r * k;
        const bord = 1 - Math.pow(2 * b.u - 1, 4) * .6;
        ctx.globalAlpha = b.a * bord * .75; ctx.strokeStyle = U.rgba(c.vif, .8); ctx.lineWidth = Math.max(.6, r * .28); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(x - r * .35, y - r * .35, Math.max(.5, r * .28), 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // aureole d'Ano : lueur + eclat qui fait le tour ; anneau qui brille ; yeux de QueeN
      { const [hx, hy] = P(AUREOLE[0], AUREOLE[1], o), hrx = AUREOLE[2] * k, hry = AUREOLE[3] * k, s1 = secousse[1] * 2.5 * k;
        ctx.globalAlpha = .26 + .14 * Math.sin(t * 1.7) + lum[1] * .12; U.dessinerHalo(ctx, U.halo("#FFE7A0"), hx, hy + Math.sin(t * .85 + 2.1) * 4.5 * k + s1, hrx * 1.5, hry * 3);
        const a = t * 1.3; U.scintille(ctx, hx + Math.cos(a) * hrx, hy + Math.sin(a) * hry + Math.sin(t * .85 + 2.1) * 4.5 * k, hrx * .22, .55 + .3 * Math.sin(t * 3), "rgba(255,250,220,1)");
        const rc = (t % 5.5) / 5.5; if (rc < .14) { const [rx, ry] = P(ANNEAU[0], ANNEAU[1], o); U.scintille(ctx, rx + ANNEAU[2] * .5 * k, ry - ANNEAU[2] * .4 * k + Math.sin(t * .85 + 2.1) * 4.5 * k, ANNEAU[2] * 1.4 * k * Math.sin(rc / .14 * Math.PI), Math.sin(rc / .14 * Math.PI), "rgba(255,246,210,1)"); }
        const yv = .3 + .25 * Math.sin(t * 2.4) + lum[2] * .2; YEUX.forEach(([ex, ey]) => { const [x, y] = P(ex, ey, o); ctx.globalAlpha = Math.max(0, yv); U.dessinerHalo(ctx, U.halo("#3FFFE0"), x, y + Math.sin(t * .85 + 4.2) * 4.5 * k, 26 * k, 16 * k); });
        ctx.globalAlpha = 1; }
      // plaques : reflet qui balaie le metal + lettres qui s'illuminent pour le porteur
      CUVES.forEach((c, i) => { const pl = c.pl; if (!pl) return; const p = estPorteur(c), m = METAL[c.metal], ox = o;
        if (p || lum[i] > .2) { ctx.globalAlpha = Math.min(1, (p ? .3 + .18 * Math.sin(t * 2) : 0) + lum[i] * .25); U.dessinerHalo(ctx, U.halo(m.lueur), pl.cx + ox, pl.cy + pl.sag, pl.w * .62, pl.h * 1.1); ctx.globalAlpha = 1; }
        const per = p ? 4 : 7.5, cy = ((t + i * 2.3) % per) / per; if (cy < .22) { const u = cy / .22, sx = pl.l + ox - pl.w * .2 + u * pl.w * 1.4;
          ctx.save(); ctx.beginPath(); ctx.rect(pl.l + ox, pl.t - pl.sag, pl.w, pl.h + pl.sag * 3); ctx.clip(); const g = ctx.createLinearGradient(sx - pl.h * .6, 0, sx + pl.h * .6, 0);
          g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(255,255,255,${p ? .34 : .2})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.transform(1, 0, -.35, 1, pl.cy * .35, 0); ctx.fillRect(pl.l + ox - pl.h, pl.t - pl.sag, pl.w + pl.h * 2, pl.h + pl.sag * 3); ctx.restore(); } });
      // pupitre : oscilloscope, balayage, voyants ; lunettes du scientifique
      { const [a0, a1] = P(ECRAN_B[0], ECRAN_B[1], o), [b0, b1] = P(ECRAN_B[2], ECRAN_B[3], o), ew = b0 - a0, eh = b1 - a1, gl = glitch + boue * .6;
        ctx.save(); ctx.beginPath(); ctx.rect(a0, a1, ew, eh); ctx.clip(); ctx.strokeStyle = `rgba(120,240,255,${.55 + gl * .3})`; ctx.lineWidth = Math.max(.8, 1.6 * k); ctx.beginPath();
        for (let j = 0; j <= 40; j++) { const u = j / 40, xx = a0 + u * ew, env = Math.exp(-Math.pow((u - ((t * .35) % 1.4 - .2)) * 5, 2)), yy = a1 + eh * .52 + Math.sin(u * 38 + t * 9) * eh * (.05 + env * .28 + gl * .2 * Math.random()); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke(); ctx.restore();
        const [c0, c1] = P(ECRAN_A[0], ECRAN_A[1], o), [d0, d1] = P(ECRAN_A[2], ECRAN_A[3], o), sy = c1 + ((t * .5) % 1) * (d1 - c1);
        ctx.save(); ctx.beginPath(); ctx.rect(c0, c1, d0 - c0, d1 - c1); ctx.clip(); const g = ctx.createLinearGradient(0, sy - 6 * k, 0, sy + 6 * k); g.addColorStop(0, "rgba(120,230,255,0)"); g.addColorStop(.5, `rgba(150,240,255,${.35 + gl * .4})`); g.addColorStop(1, "rgba(120,230,255,0)");
        ctx.fillStyle = g; ctx.fillRect(c0, sy - 6 * k, d0 - c0, 12 * k); if (gl > .2) { ctx.fillStyle = `rgba(160,240,255,${gl * .25})`; for (let j = 0; j < 4; j++) ctx.fillRect(c0, c1 + Math.random() * (d1 - c1), d0 - c0, 2 * k); } ctx.restore();
        for (let j = 0; j < 8; j++) { const on = U.nz(t * (1.5 + gl * 6) + j * 7.3) > .55; if (!on) continue; const [vx, vy] = P(CLAVIER[0] + (j % 4 + .5) * (CLAVIER[2] - CLAVIER[0]) / 4, CLAVIER[1] + (Math.floor(j / 4) + .5) * (CLAVIER[3] - CLAVIER[1]) / 2, o); ctx.globalAlpha = .5; U.dessinerHalo(ctx, U.halo("#FFB04A"), vx, vy, 9 * k); }
        ctx.globalAlpha = 1;
        const lc = ((t + 1.5) % 6) / 6; if (lc < .12) { const [lx, ly] = P(LUNETTES[0], LUNETTES[1], o); U.scintille(ctx, lx - LUNETTES[2] * .3 * k, ly - LUNETTES[2] * .3 * k, LUNETTES[2] * 1.2 * k * Math.sin(lc / .12 * Math.PI), Math.sin(lc / .12 * Math.PI), "rgba(230,248,255,1)"); } }
      // hublot : etoiles et lune
      for (const e of etoiles) { const v = Math.sin(t * e.s + e.p); if (v < .55) continue; const [x, y] = P(e.ix, e.iy, o); U.scintille(ctx, x, y, .7 + (v - .55) * 6, (v - .55) * 2.2, "rgba(225,236,255,1)"); }
      { const [lx, ly] = P(LUNE[0], LUNE[1], o); ctx.globalAlpha = .16 + .05 * Math.sin(t * .5); U.dessinerHalo(ctx, U.halo("#CFE0FF"), lx, ly, LUNE[2] * 3 * k); ctx.globalAlpha = 1; }
      for (let n = filantes.length - 1; n >= 0; n--) { const f = filantes[n]; if (!calme) { f.t += dt; f.ix += f.vx * dt; f.iy += f.vy * dt; } if (f.t > 1.1 || f.ix < CIEL[0] || f.iy > CIEL[3]) { filantes.splice(n, 1); continue; }
        const [x, y] = P(f.ix, f.iy, o), [x2, y2] = P(f.ix - f.vx * .18, f.iy - f.vy * .18, o), g = ctx.createLinearGradient(x, y, x2, y2); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(180,210,255,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); U.dessinerHalo(ctx, U.halo("#FFFFFF", 1), x, y, 4); }
      // arcs electriques
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let n = arcs.length - 1; n >= 0; n--) { const a = arcs[n]; if (!calme) a.t += dt; if (a.t > a.vie) { arcs.splice(n, 1); continue; } const kk = 1 - a.t / a.vie, [x1, y1] = P(a.a[0], a.a[1], o), [x2, y2] = P(a.b[0], a.b[1], o), seg = 12, L2 = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L2, ny = (x2 - x1) / L2;
        const pts = []; for (let j = 0; j <= seg; j++) { const u = j / seg, off = (j === 0 || j === seg) ? 0 : (Math.random() - .5) * L2 * .14 * Math.sin(u * Math.PI); pts.push([x1 + (x2 - x1) * u + nx * off, y1 + (y2 - y1) * u + ny * off]); }
        for (const [lw, al] of [[5 * a.larg, .18], [1.6 * a.larg, .9]]) { ctx.strokeStyle = U.rgba(a.coul, al * kk); ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
        ctx.globalAlpha = kk * .6; U.dessinerHalo(ctx, U.halo(a.coul), x2, y2, H * .05); U.dessinerHalo(ctx, U.halo(a.coul), x1, y1, H * .04); ctx.globalAlpha = 1; }
      // reveil : arcs aleatoires qui courent sur les cuves
      if (boue > .2 && !calme && Math.random() < dt * 10 * boue) { const i = Math.floor(Math.random() * 3), c = CUVES[i]; arc([c.x0 + Math.random() * (c.x1 - c.x0), c.y0 + Math.random() * 200], [c.x0 + Math.random() * (c.x1 - c.x0), c.y0 + 250 + Math.random() * (c.y1 - c.y0 - 250)], .18, c.vif, .9); }
      if (boue > 0 && !calme) for (let i = 0; i < 3; i++) if (Math.random() < dt * 30 * boue) bulles.push(Object.assign(nouvelleBulle(i, CUVES[i], false), { v: 120 + Math.random() * 200, eph: 1 }));
      // givre (clic dans le vide) et eclats
      for (let n = givre.length - 1; n >= 0; n--) { const g = givre[n]; if (!calme) { g.t += dt; g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= .93; g.vy *= .93; } if (g.t > g.vie) { givre.splice(n, 1); continue; } U.scintille(ctx, g.x, g.y, 1 + (1 - g.t / g.vie) * 3, 1 - g.t / g.vie, "rgba(200,232,255,1)"); }
      ctx.globalCompositeOperation = "source-over";
      // gouttes qui tombent des couvercles
      if (!calme && Math.random() < dt * 1.2) { const c = CUVES[Math.floor(Math.random() * 3)]; gouttes.push({ ix: c.x0 + 10 + Math.random() * (c.x1 - c.x0 - 20), iy: c.plaque[1] + 34 + Math.random() * 10, v: 0, t: 0 }); }
      for (let n = gouttes.length - 1; n >= 0; n--) { const g = gouttes[n]; if (!calme) { g.t += dt; if (g.t > .5) { g.v += 900 * dt; g.iy += g.v * dt; } } if (g.t > 1.4) { gouttes.splice(n, 1); continue; }
        const [x, y] = P(g.ix, g.iy, o), r = 2.2 * k + .6; ctx.fillStyle = `rgba(215,235,255,${.75 * Math.min(1, (1.4 - g.t) * 3)})`; ctx.beginPath(); ctx.ellipse(x, y, r * .8, r * (g.t > .5 ? 1.6 : 1.1), 0, 0, 7); ctx.fill(); }
      // brume au sol
      { const [, fy] = P(0, SOL_Y); for (const b of brume) { if (!calme) b.u += dt * .012 * b.s; const xx = ((b.u % 1.3) - .15) * W, yy = fy + (H - fy) * (.2 + b.v * .7), r = H * (.18 + b.s * .14);
        ctx.globalAlpha = .07 + .04 * Math.sin(t * .4 + b.p); U.dessinerHalo(ctx, U.halo("#B8CCE8"), xx, yy, r * 1.8, r * .35); } ctx.globalAlpha = 1; }
      // baisse de tension / flash du reveil
      if (panne > 0) { ctx.fillStyle = `rgba(2,4,10,${.35 + boue * .2})`; ctx.fillRect(0, 0, W, H); }
      if (flash > .01) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(255,236,190,${flash * .55})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over"; }
      const g = ctx.createRadialGradient(W * .6, H * .5, H * .35, W * .55, H * .5, W * .78); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,3,10,.42)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
