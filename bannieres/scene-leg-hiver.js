/*
 * Banniere LEGENDAIRE « Hiver sans fin » (gagner 10 parties d'affilee) — dessinee en code (v2).
 * Nuit eternelle : grande lune-horloge lumineuse (cadran grave, aiguilles qui reculent), aurore, nebuleuses,
 * engrenages d'or qui tournent dans le ciel, chaine de glace eclairee par la lune, aiguilles de cristal, lac miroir
 * qui reflete tout (ondule), montres a gousset gelees qui flottent (pres / loin), grand sablier orne : plateaux d'or
 * en relief, colonnes de glace torsadees, cristaux, neige LUMINEUSE qui REMONTE ; la neige de la scene monte aussi.
 * Le sablier se retourne tout seul quand il se vide (hiver sans fin).
 * Personnage Among Us : image optionnelle images/legendaire-hiver-perso.webp (fond vert enleve automatiquement),
 * assis sur le plateau du haut ; sans image, un sceau de givre lumineux occupe la place.
 * Interactions : clic sur le sablier = il se retourne (la neige change de sens partout) ; maintenir appuye = le temps
 * se fige (tout s'arrete, givre) puis repart avec un eclat ; clic sur une montre = elle s'emballe et sonne ;
 * clic ailleurs = onde temporelle ; survol = la neige tourbillonne autour du curseur.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  const PERSO = "images/legendaire-hiver-perso.webp";
  let perso = null, persoPret = false;
  // reperes dans l'image du personnage (1376 x 1227) : pieds au centre, horloge du baton, visiere
  const PIEDS = [760, 1195], HORLOGE = [282, 228, 95], VISIERE_P = [665, 335, 120, 70];
  function chargerPerso() {
    if (persoPret || perso === false || perso) return;
    perso = new Image(); perso.onerror = () => { perso = false; };
    perso.onload = () => { try { const w = perso.naturalWidth, h = perso.naturalHeight, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(perso, 0, 0); const d = x.getImageData(0, 0, w, h), p = d.data;
      let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = (y * w + X) * 4, r = p[i], g = p[i + 1], b = p[i + 2], m = Math.max(r, b), vert = g - m;
        const bord = y < 14 || y > h - 14 || X < 10 || X > w - 10;
        if (bord && r > 200 && g > 200 && b > 200) { p[i + 3] = 0; continue; } // bande blanche de la capture
        if (vert > 45 && g > 80) p[i + 3] = 0; else if (vert > 12) { p[i + 3] = Math.round(p[i + 3] * (1 - (vert - 12) / 33)); p[i + 1] = m; }
        if (p[i + 3] > 20) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      x.putImageData(d, 0, 0);
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1, cc = document.createElement("canvas"); cc.width = cw; cc.height = ch; cc.getContext("2d").drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch);
      perso.det = cc; perso.ox = x0; perso.oy = y0; persoPret = true; } catch (e) { perso = false; } };
    perso.src = (S.base || "") + PERSO;
  }

  S.scenes["leg-hiver"] = function (U) {
    let W, H, D, tel, R, HX, HY, HH, HZ, MX, MY, MR;
    let L = {}, montres = [], flocons = [], ondes = [], eclats = [], traine = [], flux = [], stars = [], orbite = [], roues = [], aurore = [], glints = [];
    let mx = -1e4, my = -1e4, mon = 0, T = 0, ts = 1, gel = 0, appui = null, pT = .12, pB = .88, mode = -1, flip = null, eclatGel = 0;
    const trace = (x, pts, deja) => pts.forEach((p, i) => (i || deja) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));

    /* bulbes du sablier (repere local, hauteur h, centre au col) */
    function bulbes(x, h) { const w = .23 * h, n = .02 * h;
      x.moveTo(-w, -.42 * h); x.bezierCurveTo(-w * 1.12, -.15 * h, -n * 2.6, -.07 * h, -n, 0); x.bezierCurveTo(-n * 2.6, .07 * h, -w * 1.12, .15 * h, -w, .42 * h);
      x.lineTo(w, .42 * h); x.bezierCurveTo(w * 1.12, .15 * h, n * 2.6, .07 * h, n, 0); x.bezierCurveTo(n * 2.6, -.07 * h, w * 1.12, -.15 * h, w, -.42 * h); x.closePath(); }
    function or(x, y0, y1) { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#FFF6D2"); g.addColorStop(.35, "#F0C870"); g.addColorStop(.6, "#B8862E"); g.addColorStop(1, "#5A3C10"); return g; }
    /* plateau d'or vu legerement de dessus (cylindre aplati + moulures + gemmes + cristaux) */
    function plateau(x, y, h, bas) { const w = .34 * h, ep = .05 * h, ry = .035 * h;
      x.fillStyle = or(x, y - ep / 2, y + ep / 2); x.beginPath(); x.ellipse(0, y + ep / 2, w, ry, 0, 0, Math.PI); x.lineTo(-w, y - ep / 2); x.ellipse(0, y - ep / 2, w, ry, 0, Math.PI, 0, true); x.closePath(); x.fill();
      x.strokeStyle = "rgba(90,60,16,.6)"; x.lineWidth = Math.max(.6, h * .003); for (let k = 0; k < 2; k++) { x.beginPath(); x.ellipse(0, y - ep / 2 + ep * (.35 + k * .3), w, ry, 0, 0, Math.PI); x.stroke(); }
      const gd = x.createRadialGradient(-w * .3, y - ep / 2 - ry * .3, 0, 0, y - ep / 2, w); gd.addColorStop(0, "#FFF8DC"); gd.addColorStop(.6, "#E6B85A"); gd.addColorStop(1, "#9A6E22"); x.fillStyle = gd; x.beginPath(); x.ellipse(0, y - ep / 2, w, ry, 0, 0, 7); x.fill();
      x.strokeStyle = "rgba(255,250,225,.85)"; x.lineWidth = Math.max(.8, h * .004); x.beginPath(); x.ellipse(0, y - ep / 2, w * .96, ry * .9, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
      x.strokeStyle = "rgba(120,80,20,.55)"; x.lineWidth = Math.max(.6, h * .003); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.beginPath(); x.moveTo(-Math.cos(a) * w * .35, y - ep / 2 - Math.sin(a) * ry * .7); x.lineTo(Math.cos(a) * w * .35, y - ep / 2 + Math.sin(a) * ry * .7); x.stroke(); }
      for (let i = -2; i <= 2; i++) { const gx = i * w * .38, gy = y + ep * .05; x.fillStyle = i % 2 ? "#FF5A6A" : "#7FD8FF"; x.beginPath(); x.ellipse(gx, gy, h * .009, h * .011, 0, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.arc(gx - h * .003, gy - h * .004, h * .003, 0, 7); x.fill(); }
      [-1, 1].forEach(q => { for (let k = 0; k < 3; k++) { const bx = q * (w * .95 - k * w * .07), l = h * (.03 + k * .012), base = bas ? y + ep * .45 : y - ep * .45, tip = bas ? base + l : base - l;
        const g = x.createLinearGradient(bx - l * .2, 0, bx + l * .2, 0); g.addColorStop(0, "#5A8AC8"); g.addColorStop(.5, "#EAF6FF"); g.addColorStop(1, "#7AA6DA"); x.fillStyle = g; x.beginPath(); x.moveTo(bx - l * .18, base); x.lineTo(bx + q * l * .1, tip); x.lineTo(bx + l * .18, base); x.closePath(); x.fill(); } });
    }
    function cadreSablier(h) {
      const sw = h * .9, sh = h * 1.25, [c, x] = U.mk(sw, sh, D); x.translate(sw / 2, sh / 2);
      const colonne = (xx, a, sombre) => { const r = h * .022, y0 = -.45 * h, y1 = .45 * h; const g = x.createLinearGradient(xx - r, 0, xx + r, 0); g.addColorStop(0, sombre ? "#1E3A64" : "#2E5A96"); g.addColorStop(.5, sombre ? "#8AB4DC" : "#F0FAFF"); g.addColorStop(1, sombre ? "#2A4A78" : "#5A8AC8"); x.globalAlpha = a; x.fillStyle = g; x.fillRect(xx - r, y0, r * 2, y1 - y0);
        x.strokeStyle = sombre ? "rgba(255,255,255,.25)" : "rgba(255,255,255,.6)"; x.lineWidth = Math.max(.6, h * .004); for (let i = 0; i < 12; i++) { const y = y0 + i * (y1 - y0) / 12; x.beginPath(); x.moveTo(xx - r, y); x.quadraticCurveTo(xx, y + h * .02, xx + r, y + h * .045); x.stroke(); }
        x.fillStyle = or(x, -h * .02, h * .02); [-.25, 0, .25].forEach(k => x.fillRect(xx - r * 1.35, k * h - h * .008, r * 2.7, h * .016)); x.globalAlpha = 1; };
      colonne(0, .45, true);
      x.beginPath(); bulbes(x, h); const g = x.createLinearGradient(-.25 * h, 0, .25 * h, 0); g.addColorStop(0, "rgba(140,200,255,.28)"); g.addColorStop(.35, "rgba(220,240,255,.06)"); g.addColorStop(.7, "rgba(200,230,255,.04)"); g.addColorStop(1, "rgba(140,200,255,.24)"); x.fillStyle = g; x.fill();
      x.strokeStyle = "rgba(225,245,255,.85)"; x.lineWidth = Math.max(1.2, h * .006); x.stroke();
      colonne(-.3 * h, 1, false); colonne(.3 * h, 1, false);
      plateau(x, -.47 * h, h, false); plateau(x, .47 * h, h, true);
      return { c, w: sw, h: sh };
    }
    function verreDevant(h) {
      const sw = h * .9, sh = h * 1.25, [c, x] = U.mk(sw, sh, D); x.translate(sw / 2, sh / 2);
      x.save(); x.beginPath(); bulbes(x, h); x.clip(); x.lineCap = "round";
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = h * .016; x.beginPath(); x.moveTo(-.16 * h, -.37 * h); x.quadraticCurveTo(-.2 * h, -.2 * h, -.07 * h, -.08 * h); x.stroke(); x.beginPath(); x.moveTo(-.16 * h, .37 * h); x.quadraticCurveTo(-.2 * h, .22 * h, -.09 * h, .11 * h); x.stroke();
      x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = h * .008; x.beginPath(); x.moveTo(.15 * h, -.34 * h); x.quadraticCurveTo(.19 * h, -.22 * h, .13 * h, -.14 * h); x.stroke(); x.beginPath(); x.moveTo(.15 * h, .34 * h); x.quadraticCurveTo(.19 * h, .22 * h, .13 * h, .15 * h); x.stroke();
      x.restore(); return { c, w: sw, h: sh };
    }
    function montre(r) {
      const [c, cx] = U.mk(r * 2.6, r * 2.6, D), o = r * 1.3;
      cx.fillStyle = or(cx, o - r, o + r); cx.beginPath(); cx.arc(o, o, r * 1.08, 0, 7); cx.fill(); cx.strokeStyle = "rgba(255,248,220,.8)"; cx.lineWidth = r * .05; cx.beginPath(); cx.arc(o, o, r * 1.02, Math.PI * 1.1, Math.PI * 1.7); cx.stroke();
      cx.fillStyle = or(cx, o - r * 1.4, o - r); cx.fillRect(o - r * .12, o - r * 1.32, r * .24, r * .26); cx.strokeStyle = "#C89A3E"; cx.lineWidth = r * .08; cx.beginPath(); cx.arc(o, o - r * 1.4, r * .18, 0, 7); cx.stroke();
      let g = cx.createRadialGradient(o, o, 0, o, o, r); g.addColorStop(0, "#FAFDFF"); g.addColorStop(1, "#BED6EE"); cx.fillStyle = g; cx.beginPath(); cx.arc(o, o, r * .88, 0, 7); cx.fill();
      cx.fillStyle = "#33415E"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 3 ? .08 : .17; cx.save(); cx.translate(o + Math.cos(a) * r * .73, o + Math.sin(a) * r * .73); cx.rotate(a); cx.fillRect(-r * l / 2, -r * .022, r * l, r * .044); cx.restore(); }
      cx.save(); cx.beginPath(); cx.arc(o, o, r * .88, 0, 7); cx.clip(); cx.strokeStyle = "rgba(255,255,255,.55)"; cx.lineWidth = r * .022; const rr = U.rng(Math.floor(r * 997));
      const br = (X, Y, a, l, dp) => { if (dp <= 0) return; const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X2, Y2); cx.stroke(); br(X2, Y2, a + .6, l * .55, dp - 1); br(X2, Y2, a - .6, l * .55, dp - 1); };
      for (let i = 0; i < 5; i++) { const a = rr() * 6.283; br(o + Math.cos(a) * r * .88, o + Math.sin(a) * r * .88, a + Math.PI + (rr() - .5) * .6, r * .32, 3); }
      g = cx.createLinearGradient(o - r, o - r, o + r, o + r); g.addColorStop(0, "rgba(255,255,255,.4)"); g.addColorStop(.45, "rgba(255,255,255,0)"); cx.fillStyle = g; cx.fillRect(0, 0, r * 2.6, r * 2.6); cx.restore();
      return { c, s: r * 2.6 };
    }
    function roue(r, n) { const [gc, gx] = U.mk(r * 2.4, r * 2.4, D), o = r * 1.2;
      gx.beginPath(); for (let i = 0; i < n * 2; i++) { const a0 = i / (n * 2) * 6.283, a1 = (i + 1) / (n * 2) * 6.283, rr = i % 2 ? r * .86 : r; gx.lineTo(o + Math.cos(a0 + .02) * rr, o + Math.sin(a0 + .02) * rr); gx.lineTo(o + Math.cos(a1 - .02) * rr, o + Math.sin(a1 - .02) * rr); } gx.closePath();
      gx.arc(o, o, r * .7, 0, 7, true); gx.fillStyle = or(gx, o - r, o + r); gx.fill("evenodd");
      gx.fillStyle = or(gx, o - r * .3, o + r * .3); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; gx.save(); gx.translate(o, o); gx.rotate(a); gx.fillRect(r * .18, -r * .05, r * .54, r * .1); gx.restore(); }
      gx.beginPath(); gx.arc(o, o, r * .2, 0, 7); gx.fill(); gx.fillStyle = "#3A2A10"; gx.beginPath(); gx.arc(o, o, r * .07, 0, 7); gx.fill();
      gx.strokeStyle = "rgba(255,248,220,.55)"; gx.lineWidth = Math.max(1, r * .02); gx.beginPath(); gx.arc(o, o, r * .76, Math.PI * 1.05, Math.PI * 1.7); gx.stroke();
      return { c: gc, s: r * 2.4 }; }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(8888);
      HX = W * (tel ? .72 : .83); HY = H * (tel ? .52 : .5); HH = H * (tel ? .6 : .78); HZ = H * (tel ? .68 : .63);
      MX = HX - W * (tel ? .02 : .06); MY = H * (tel ? .3 : .34); MR = H * (tel ? .2 : .27);
      montres = []; flocons = []; ondes = []; eclats = []; traine = []; flux = []; glints = [];
      let [c, x] = U.mk(W, H, D), g = x.createLinearGradient(0, 0, 0, HZ);
      g.addColorStop(0, "#030616"); g.addColorStop(.4, "#0B1A3E"); g.addColorStop(.75, "#1C4066"); g.addColorStop(1, "#4F86A4"); x.fillStyle = g; x.fillRect(0, 0, W, HZ + 2);
      g = x.createLinearGradient(0, HZ - H * .12, 0, HZ); g.addColorStop(0, "rgba(255,170,200,0)"); g.addColorStop(1, "rgba(255,190,210,.22)"); x.fillStyle = g; x.fillRect(0, HZ - H * .12, W, H * .12);
      for (let i = 0; i < 26; i++) { const X = R() * W, Y = R() * HZ * .7, rr = H * (.08 + R() * .16), col = R() < .5 ? "120,90,220" : "60,180,200"; const gg = x.createRadialGradient(X, Y, 0, X, Y, rr); gg.addColorStop(0, `rgba(${col},${.05 + R() * .05})`); gg.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gg; x.fillRect(X - rr, Y - rr, rr * 2, rr * 2); }
      // le ciel seul est mis a part (les etoiles, l'aurore et les engrenages passent entre le ciel et la lune)
      { const [cc, cx2] = U.mk(W, H, D); cx2.setTransform(1, 0, 0, 1, 0, 0); cx2.drawImage(c, 0, 0); L.ciel = cc; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(D, 0, 0, D, 0, 0); }
      // lune-horloge
      U.dessinerHalo(x, U.halo("#BFE6FF"), MX, MY, MR * 3.2); x.globalAlpha = .7; U.dessinerHalo(x, U.halo("#EAF7FF"), MX, MY, MR * 1.6); x.globalAlpha = 1;
      g = x.createRadialGradient(MX - MR * .3, MY - MR * .3, MR * .1, MX, MY, MR); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.7, "#E2F0FA"); g.addColorStop(1, "#A8C4DC"); x.fillStyle = g; x.beginPath(); x.arc(MX, MY, MR, 0, 7); x.fill();
      x.save(); x.beginPath(); x.arc(MX, MY, MR, 0, 7); x.clip();
      [[-.3, -.2, .3], [.25, .1, .22], [-.05, .35, .18], [.35, -.35, .14], [-.45, .25, .12]].forEach(([a, b, s]) => { const gg = x.createRadialGradient(MX + a * MR, MY + b * MR, 0, MX + a * MR, MY + b * MR, s * MR); gg.addColorStop(0, "rgba(120,150,180,.22)"); gg.addColorStop(1, "rgba(120,150,180,0)"); x.fillStyle = gg; x.fillRect(MX - MR, MY - MR, MR * 2, MR * 2); });
      x.strokeStyle = "rgba(70,100,140,.45)"; x.lineWidth = Math.max(1, MR * .02); x.beginPath(); x.arc(MX, MY, MR * .9, 0, 7); x.stroke(); x.beginPath(); x.arc(MX, MY, MR * .78, 0, 7); x.stroke();
      for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, l = i % 5 ? .04 : .1; x.lineWidth = i % 5 ? Math.max(.6, MR * .008) : Math.max(1.2, MR * .025); x.beginPath(); x.moveTo(MX + Math.cos(a) * MR * (.9 - l), MY + Math.sin(a) * MR * (.9 - l)); x.lineTo(MX + Math.cos(a) * MR * .9, MY + Math.sin(a) * MR * .9); x.stroke(); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - Math.PI / 2, rr2 = MR * .66; x.fillStyle = "rgba(70,100,140,.4)"; x.save(); x.translate(MX + Math.cos(a) * rr2, MY + Math.sin(a) * rr2); x.rotate(a + Math.PI / 2); const n = (i % 3) + 1; for (let k = 0; k < n; k++) x.fillRect((k - (n - 1) / 2) * MR * .035 - MR * .008, -MR * .04, MR * .016, MR * .08); x.restore(); }
      x.restore();
      // chaine de glace eclairee par la lune
      const chaine = (base, amp, f, sd, c1, c2, rim) => { const P = []; for (let X = 0; X <= W; X += 3) P.push([X, base - amp * (.55 * U.rid(X / W * f + sd) + .45 * U.fbm(X / W * f * 2.4 + sd))]);
        x.beginPath(); x.moveTo(0, HZ + 2); trace(x, P, true); x.lineTo(W, HZ + 2); x.closePath(); const gg = x.createLinearGradient(0, base - amp, 0, HZ); gg.addColorStop(0, c1); gg.addColorStop(1, c2); x.fillStyle = gg; x.fill();
        x.save(); x.clip(); for (let i = 1; i < P.length; i++) { const sl = P[i][1] - P[i - 1][1], toward = (P[i][0] - MX) * sl < 0; if (Math.abs(sl) < .05) continue; x.fillStyle = toward ? `rgba(220,245,255,${Math.min(.35, Math.abs(sl) * .12)})` : `rgba(10,20,50,${Math.min(.35, Math.abs(sl) * .1)})`; x.fillRect(P[i][0], P[i][1], 3, HZ - P[i][1]); } x.restore();
        x.strokeStyle = rim; x.lineWidth = 1; x.beginPath(); trace(x, P.map(p => [p[0], p[1] + .5])); x.stroke(); };
      chaine(HZ, H * .2, 3.5, 2.2, "#7EA4C8", "#A8CCDE", "rgba(235,250,255,.6)"); chaine(HZ, H * .11, 6.5, 8.1, "#335A84", "#6E98B6", "rgba(220,245,255,.45)");
      const cristal = (bx, by, hh, ww) => { const g2 = x.createLinearGradient(bx - ww, 0, bx + ww, 0); g2.addColorStop(0, "#2C5A92"); g2.addColorStop(.45, "#D8F0FF"); g2.addColorStop(1, "#5A8ACA"); x.fillStyle = g2; x.beginPath(); x.moveTo(bx - ww, by); x.lineTo(bx - ww * .3, by - hh * .92); x.lineTo(bx, by - hh); x.lineTo(bx + ww * .4, by - hh * .9); x.lineTo(bx + ww, by); x.closePath(); x.fill(); x.strokeStyle = "rgba(255,255,255,.65)"; x.lineWidth = 1; x.beginPath(); x.moveTo(bx, by - hh); x.lineTo(bx - ww * .1, by); x.stroke(); glints.push([bx, by - hh * .9]); };
      for (let i = 0; i < (tel ? 10 : 18); i++) { const k = R(); if (k > .55 && k < .95) continue; const hh = H * (.04 + R() * .09); cristal(W * k, HZ + 1, hh, hh * (.12 + R() * .1)); }
      L.fond = c;
      stars = []; for (let i = 0; i < 200; i++) { const y = Math.pow(R(), 1.4) * HZ * .9; stars.push({ x: R() * W, y, r: R() < .07 ? 1.4 : R() * .9 + .3, p: R() * 9, s: .5 + R() * 2 }); }
      aurore = []; for (let i = 0; i < 110; i++) aurore.push({ u: i / 110, ph: R() * 9 });
      [c, x] = U.mk(W, H, D);
      const congere = (x0, x1, yb, amp, sd) => { const P = []; for (let X = x0; X <= x1; X += 3) { const k2 = (X - x0) / (x1 - x0); P.push([X, yb - amp * Math.sin(k2 * Math.PI) * (.7 + .3 * U.fbm(k2 * 4 + sd))]); } x.beginPath(); trace(x, P); x.lineTo(x1, H + 2); x.lineTo(x0, H + 2); x.closePath(); const gg = x.createLinearGradient(0, yb - amp, 0, H); gg.addColorStop(0, "#EAF6FF"); gg.addColorStop(.5, "#A8C6E4"); gg.addColorStop(1, "#5A7CA8"); x.fillStyle = gg; x.fill(); x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 1.2; x.beginPath(); trace(x, P.map(p => [p[0], p[1] + .6])); x.stroke(); for (let i = 0; i < 14; i++) { const p = P[Math.floor(R() * P.length)]; glints.push([p[0], p[1] + R() * H * .05]); } };
      congere(-W * .05, W * .3, H * 1.02, H * .1, 2); congere(W * .86, W * 1.05, H * 1.02, H * .08, 6);
      const grand = (bx, by, hh, ww, lean) => { const g2 = x.createLinearGradient(bx - ww, 0, bx + ww, 0); g2.addColorStop(0, "#1E4478"); g2.addColorStop(.45, "#D4EEFF"); g2.addColorStop(1, "#3E6EAE"); x.fillStyle = g2; x.beginPath(); x.moveTo(bx - ww, by); x.lineTo(bx + lean - ww * .2, by - hh * .9); x.lineTo(bx + lean, by - hh); x.lineTo(bx + lean + ww * .25, by - hh * .88); x.lineTo(bx + ww, by); x.closePath(); x.fill(); x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 1; x.beginPath(); x.moveTo(bx + lean, by - hh); x.lineTo(bx, by); x.stroke(); glints.push([bx + lean, by - hh * .9]); };
      [[.015, .32, .045, .01], [.06, .2, .03, -.005], [.1, .12, .02, .004], [.97, .26, .04, -.01], [.995, .4, .045, .005]].forEach(([k2, hh, ww, l]) => grand(W * k2, H * 1.02, H * hh, W * ww * (tel ? 1.5 : 1), W * l));
      L.premier = c;
      L.sab = cadreSablier(HH); L.verre = verreDevant(HH);
      const pos = tel ? [[.1, .18, .045, 1], [.32, .1, .03, .7], [.55, .16, .028, .7], [.14, .55, .028, .8]] : [[.07, .2, .05, 1], [.21, .1, .034, .8], [.47, .1, .028, .65], [.6, .28, .03, .7], [.14, .63, .03, .9], [.58, .84, .026, .7]];
      pos.forEach(([u, v, r, z]) => { const sp = montre(H * r * 1.4); montres.push({ x: W * u, y: H * v, r: H * r * 1.4, sp, a: R() * 6, va: (R() - .5) * .4, ph: R() * 6, h: R() * 12, m: R() * 60, emb: 0, z }); });
      roues = (tel ? [[.62, .26, .26, 16, 1], [.94, .66, .16, 11, -1.6]] : [[.64, .26, .3, 18, 1], [.97, .7, .18, 12, -1.6], [.48, .82, .12, 10, -2.2]]).map(([u, v, r, n, sp]) => ({ x: W * u, y: H * v, sp, ...roue(H * r, n) }));
      orbite = []; for (let i = 0; i < 46; i++) orbite.push({ a: R() * 6.283, r: .3 + R() * .26, h: (R() - .5) * .9, v: .3 + R() * .6, s: .5 + R() * 2 });
      flocons = []; for (let i = 0; i < (tel ? 150 : 260); i++) flocons.push({ x: R() * W, y: R() * H, z: R(), ph: R() * 9 });
      chargerPerso();
    }

    function pointeur(type, x, y) {
      if (type === "leave") { mon = 0; mx = my = -1e4; appui = null; return; }
      const dx = x - mx, dy = y - my; mx = x; my = y; mon = 1;
      if (type === "move" && Math.hypot(dx, dy) > 2 && traine.length < 140) traine.push({ x, y, vx: -dx * .3, vy: -dy * .3 - H * .03, a: 0, life: .6 + Math.random() * .5 });
      if (type === "down") appui = { t0: performance.now() / 1000, x, y };
      if (type === "up" && appui) { const d2 = performance.now() / 1000 - appui.t0;
        if (d2 < .3) { const surSab = Math.abs(x - HX) < HH * .34 && Math.abs(y - HY) < HH * .55, m = montres.find(mo => Math.hypot(x - mo.x, y - mo.y) < mo.r * 1.1);
          if (surSab) retourner(false); else if (m) { m.emb = 1; ondes.push({ x: m.x, y: m.y, a: 0, petit: true }); } else ondes.push({ x, y, a: 0 }); }
        else if (gel > .3) { eclatGel = 1; for (let i = 0; i < 46; i++) { const an = Math.random() * 6.283, v = H * (.3 + Math.random() * .8); eclats.push({ x: W * .5 + (Math.random() - .5) * W * .9, y: H * .5 + (Math.random() - .5) * H * .9, vx: Math.cos(an) * v, vy: Math.sin(an) * v, a: 0, rot: Math.random() * 6, vr: (Math.random() - .5) * 10, s: H * (.008 + Math.random() * .016) }); } }
        appui = null; }
    }
    function retourner(auto) { if (flip) return; flip = { a: 0, auto }; if (!auto) mode = -mode; }

    function draw(ctx, t, dt, px, py, calme) {
      if (!calme) { const veut = appui && performance.now() / 1000 - appui.t0 > .3 ? 0 : 1; ts += (veut - ts) * Math.min(1, dt * (veut ? 6 : 2)); gel += ((1 - ts) - gel) * Math.min(1, dt * 3); eclatGel *= Math.pow(.05, dt); }
      const tdt = calme ? 0 : dt * ts; T += tdt; const Tt = calme ? 18 : T;
      const off = n => px * n + Math.sin(Tt * .05) * n * .3;
      let rot = 0; if (flip) { if (!calme) flip.a += tdt; const k2 = Math.min(1, flip.a); rot = U.ease(k2) * Math.PI; if (k2 >= 1) { if (flip.auto) { const tmp = pT; pT = pB; pB = tmp; } flip = null; rot = 0; } }
      if (!calme && !flip) { const f = tdt * .028; if (mode < 0) { const q = Math.min(pB, f); pB -= q; pT += q; if (pB <= .001) retourner(true); } else { const q = Math.min(pT, f); pT -= q; pB += q; if (pT <= .001) retourner(true); } }
      ctx.drawImage(L.ciel, off(1), 0, W, H);
      for (const s of stars) { const a = .3 + .65 * (.5 + .5 * Math.sin(Tt * s.s + s.p)); ctx.fillStyle = `rgba(230,248,255,${a})`; ctx.beginPath(); ctx.arc(s.x - px * 2, s.y - py, s.r * .6, 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = "lighter";
      for (const a of aurore) { const X = a.u * W + off(1) * .5, base = H * (.2 + .07 * Math.sin(a.u * 5 + Tt * .15)), hgt = H * (.17 + .1 * U.nz(a.u * 6 + Tt * .2)), al = (.07 + .15 * U.nz(a.u * 14 + Tt * .4 + a.ph)) * (1 - gel * .7) * (1 - Math.max(0, 1 - Math.abs(X - MX) / (MR * 1.6)) * .6);
        const g2 = ctx.createLinearGradient(0, base - hgt, 0, base + hgt * .3); g2.addColorStop(0, "rgba(150,110,255,0)"); g2.addColorStop(.55, `rgba(110,255,210,${al})`); g2.addColorStop(1, `rgba(160,110,255,${al * .4})`); ctx.fillStyle = g2; ctx.fillRect(X, base - hgt, W / 110 + 1, hgt * 1.3); }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = .38; for (const r of roues) { ctx.save(); ctx.translate(r.x + off(2), r.y); ctx.rotate(Tt * .06 * r.sp); ctx.drawImage(r.c, -r.s / 2, -r.s / 2, r.s, r.s); ctx.restore(); } ctx.globalAlpha = 1;
      // lune-horloge et chaine de glace par-dessus les engrenages, lueur + aiguilles qui reculent
      ctx.drawImage(L.fond, off(1), 0, W, H);
      const lx = MX + off(1), ly = MY;
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .18 + .08 * Math.sin(Tt * .5); U.dessinerHalo(ctx, U.halo("#DDF2FF"), lx, ly, MR * 2.2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.save(); ctx.translate(lx, ly); ctx.strokeStyle = "rgba(60,90,130,.6)"; ctx.lineCap = "round"; ctx.lineWidth = MR * .035; const ah = -Tt * .05 - .8, am = -Tt * .6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ah) * MR * .45, Math.sin(ah) * MR * .45); ctx.stroke(); ctx.lineWidth = MR * .022; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(am) * MR * .7, Math.sin(am) * MR * .7); ctx.stroke(); ctx.fillStyle = "rgba(60,90,130,.7)"; ctx.beginPath(); ctx.arc(0, 0, MR * .04, 0, 7); ctx.fill(); ctx.restore();
      const dessMontre = m => { const X = m.x + off(3) * m.z, Y = m.y + Math.cos(Tt * .25 + m.ph) * H * .015;
        if (m.emb > .05) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = m.emb * .6; U.dessinerHalo(ctx, U.halo("#FFE6A0"), X, Y, m.r * 3); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
        ctx.save(); ctx.globalAlpha = .6 + m.z * .4; ctx.translate(X, Y); ctx.rotate(Math.sin(m.a) * .4 + (m.emb > .05 ? Math.sin(Tt * 40) * .08 * m.emb : 0)); ctx.drawImage(m.sp.c, -m.sp.s / 2, -m.sp.s / 2, m.sp.s, m.sp.s);
        ctx.strokeStyle = "#26304A"; ctx.lineCap = "round"; const hm = (m.m / 60) * 6.283 - Math.PI / 2, hh = ((m.h + m.m / 60) / 12) * 6.283 - Math.PI / 2; ctx.lineWidth = m.r * .08; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hh) * m.r * .45, Math.sin(hh) * m.r * .45); ctx.stroke(); ctx.lineWidth = m.r * .05; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hm) * m.r * .7, Math.sin(hm) * m.r * .7); ctx.stroke(); ctx.fillStyle = "#D9AE55"; ctx.beginPath(); ctx.arc(0, 0, m.r * .07, 0, 7); ctx.fill(); ctx.restore(); };
      for (const m of montres) { if (!calme) { m.a += m.va * tdt; m.emb *= Math.pow(.3, dt); m.m -= tdt * .4 + (m.emb > .05 ? dt * m.emb * 60 : 0); } }
      montres.filter(m => m.z < .85).forEach(dessMontre);
      // lac miroir : reflet ondule de tout ce qui est au-dessus de l'horizon
      const cv = ctx.canvas, LH = H - HZ;
      for (let y = 0; y < LH; y += 2) { const sy0 = HZ - y * 1.05 - 2; if (sy0 < 0) break; const wv = Math.sin(y * .25 + Tt * 1.4) * (.5 + y * .04); ctx.drawImage(cv, 0, Math.floor(sy0 * D), cv.width, Math.ceil(2 * D), wv, HZ + y, W, 2); }
      let g = ctx.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, "rgba(20,50,90,.35)"); g.addColorStop(1, "rgba(6,14,34,.8)"); ctx.fillStyle = g; ctx.fillRect(0, HZ, W, LH);
      ctx.strokeStyle = "rgba(220,245,255,.3)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, HZ + .5); ctx.lineTo(W, HZ + .5); ctx.stroke();
      ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 20; i++) { const k2 = (i * .618) % 1, y = HZ + LH * k2 * .9 + 2, v = Math.sin(Tt * (1.2 + k2 * 2) + i * 2.3); if (v < .45) continue; const X = lx + Math.sin(i * 7.7) * MR * (.4 + k2), rw = (v - .45) * (4 + k2 * 10); ctx.fillStyle = `rgba(230,248,255,${(v - .45) * 1.1})`; ctx.fillRect(X - rw, y, rw * 2, 1); } ctx.globalCompositeOperation = "source-over";
      // sablier
      const sx = HX + off(5), sy = HY;
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .32 + .1 * Math.sin(Tt * .8); U.dessinerHalo(ctx, U.halo("#BFEAFF"), sx, sy, HH * .72); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot);
      ctx.drawImage(L.sab.c, -L.sab.w / 2, -L.sab.h / 2, L.sab.w, L.sab.h);
      ctx.save(); ctx.beginPath(); bulbes(ctx, HH); ctx.clip();
      const hb = HH * .42, nb = HH * .02;
      const neigeGrad = (y0, y1) => { const gg = ctx.createLinearGradient(0, y0, 0, y1); gg.addColorStop(0, "#A8D4F4"); gg.addColorStop(.6, "#E8F6FF"); gg.addColorStop(1, "#FFFFFF"); return gg; };
      const tasBas = niv => { if (niv <= .002) return; const hgt = hb * .92 * Math.pow(niv, .8); ctx.fillStyle = neigeGrad(hb, hb - hgt); ctx.beginPath(); ctx.moveTo(-HH * .3, hb); ctx.lineTo(HH * .3, hb); ctx.lineTo(HH * .3, hb - hgt * .7); ctx.quadraticCurveTo(0, hb - hgt * 1.3, -HH * .3, hb - hgt * .7); ctx.closePath(); ctx.fill(); };
      const tasHaut = niv => { if (niv <= .002) return; const hgt = hb * .92 * Math.pow(niv, .8); if (mode < 0) { ctx.fillStyle = neigeGrad(-hb, -hb + hgt); ctx.beginPath(); ctx.moveTo(-HH * .3, -hb); ctx.lineTo(HH * .3, -hb); ctx.lineTo(HH * .3, -hb + hgt * .7); ctx.quadraticCurveTo(0, -hb + hgt * 1.3, -HH * .3, -hb + hgt * .7); ctx.closePath(); ctx.fill(); }
        else { ctx.fillStyle = neigeGrad(0, -hgt); ctx.beginPath(); ctx.moveTo(-HH * .3, 0); ctx.lineTo(HH * .3, 0); ctx.lineTo(HH * .3, -hgt * .9); ctx.quadraticCurveTo(0, -hgt * .6, -HH * .3, -hgt * .9); ctx.closePath(); ctx.fill(); } };
      tasHaut(pT); tasBas(pB);
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .35 + .1 * Math.sin(Tt * 2); U.dessinerHalo(ctx, U.halo("#9ADCFF"), 0, mode < 0 ? -hb * .7 : hb * .7, HH * .2); U.dessinerHalo(ctx, U.halo("#9ADCFF"), 0, mode < 0 ? hb * .7 : -hb * .3, HH * .14); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      const srcOk = mode < 0 ? pB > .002 : pT > .002;
      if (srcOk && !flip && !calme && ts > .05) for (let i = 0; i < 3; i++) flux.push({ x: (Math.random() - .5) * nb * 1.4, y: mode < 0 ? hb * .25 : -hb * .1, v: HH * (.35 + Math.random() * .25) * mode });
      ctx.fillStyle = "rgba(255,255,255,.95)";
      for (let i = flux.length - 1; i >= 0; i--) { const f = flux[i]; if (!calme) { f.y += f.v * tdt; f.x += Math.sin(f.y * .1) * .2 * ts; } const lim = mode < 0 ? -hb * (1 - .9 * Math.pow(pT, .8)) : hb * (1 - .9 * Math.pow(pB, .8)); if ((f.v < 0 && f.y < lim) || (f.v > 0 && f.y > lim) || Math.abs(f.y) > hb) { flux.splice(i, 1); continue; } const spread = Math.abs(f.y) < hb * .08 ? 1 : 1 + Math.abs(f.y) / hb * 2; ctx.fillRect(f.x * spread - .7, f.y, 1.4, 1.4); }
      if (srcOk && !flip) { ctx.globalCompositeOperation = "lighter"; const gg = ctx.createLinearGradient(0, -hb * .5, 0, hb * .5); gg.addColorStop(0, "rgba(200,240,255,0)"); gg.addColorStop(.5, "rgba(220,248,255,.7)"); gg.addColorStop(1, "rgba(200,240,255,0)"); ctx.fillStyle = gg; ctx.fillRect(-nb * .5, -hb * .5, nb, hb); ctx.globalCompositeOperation = "source-over"; }
      ctx.restore();
      ctx.drawImage(L.verre.c, -L.verre.w / 2, -L.verre.h / 2, L.verre.w, L.verre.h);
      ctx.restore();
      ctx.globalCompositeOperation = "lighter";
      for (const o of orbite) { if (!calme) o.a += tdt * o.v; const X = sx + Math.cos(o.a) * HH * o.r * 1.2, Y = sy + o.h * HH * .5 + Math.sin(o.a) * HH * .06, devant = Math.sin(o.a) > 0, v = .5 + .5 * Math.sin(Tt * o.s + o.a * 3); U.scintille(ctx, X, Y, (devant ? 1.6 : .9) + v * 2, (devant ? .9 : .4) * v, "rgba(200,240,255,1)"); }
      for (let i = 0; i < 12; i++) { const v = Math.sin(Tt * (1.5 + i * .3) + i * 2); if (v < .7) continue; const hautT = i % 2, niv = hautT ? pT : pB; if (niv < .05) continue; const X = sx + (((i * .37) % 1) - .5) * HH * .3, Y = sy + (hautT ? -1 : 1) * HH * (.42 - .3 * Math.pow(niv, .8) * ((i * .61) % 1)); U.scintille(ctx, X, Y, 1 + (v - .7) * 8, (v - .7) * 3, "rgba(255,255,255,1)"); }
      ctx.globalCompositeOperation = "source-over";
      const hop = flip ? Math.sin(Math.min(1, flip.a) * Math.PI) : 0, topY = sy - HH * .5 - hop * HH * .25;
      if (persoPret && perso.det) { // Maitre du temps debout sur la glace devant le sablier ; horloge du baton animee
        const dh = perso.det.height, kk = H * (tel ? .4 : .62) / dh, pw = perso.det.width * kk, ph = dh * kk, gx = W * (tel ? .77 : .685), gy = H * (tel ? .97 : .95) - hop * H * .06, px0 = gx - (PIEDS[0] - perso.ox) * kk, py0 = gy - (PIEDS[1] - perso.oy) * kk;
        const P2 = (ix, iy) => [px0 + (ix - perso.ox) * kk, py0 + (iy - perso.oy) * kk];
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .25; U.dessinerHalo(ctx, U.halo("#BFEAFF"), gx, gy - ph * .45, ph * .55); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(perso.det, px0, py0, pw, ph);
        const hc = P2(HORLOGE[0], HORLOGE[1]), hr = HORLOGE[2] * kk, puls = (flip ? 1 : 0) + .35 + .2 * Math.sin(Tt * 2.2);
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.min(1, puls * (1 - gel * .8)); U.dessinerHalo(ctx, U.halo("#FFE6A0"), hc[0], hc[1], hr * (2.2 + (flip ? 1.5 : 0))); U.dessinerHalo(ctx, U.halo("#FFF6D8", 1), hc[0], hc[1], hr * .5); ctx.globalAlpha = 1;
        // aiguille lumineuse qui tourne (s'arrete quand le temps est fige, s'emballe au retournement)
        ctx.strokeStyle = `rgba(255,240,190,${.8 * (1 - gel * .5)})`; ctx.lineWidth = Math.max(1, hr * .06); ctx.lineCap = "round"; const ag = Tt * (flip ? 12 : 1.2); ctx.beginPath(); ctx.moveTo(hc[0], hc[1]); ctx.lineTo(hc[0] + Math.cos(ag) * hr * .7, hc[1] + Math.sin(ag) * hr * .7); ctx.stroke();
        if (Math.sin(Tt * 1.3) > .9) U.scintille(ctx, hc[0] + hr * .5, hc[1] - hr * .5, hr * .4, (Math.sin(Tt * 1.3) - .9) * 9, "rgba(255,250,230,1)");
        ctx.globalCompositeOperation = "source-over";
        // reflet qui passe sur la visiere
        const vcy = ((Tt + 1) % 6) / 6; if (vcy < .22) { const u = vcy / .22, v = P2(VISIERE_P[0], VISIERE_P[1]), vw = VISIERE_P[2] * kk, vh = VISIERE_P[3] * kk; ctx.save(); ctx.beginPath(); ctx.ellipse(v[0], v[1], vw, vh, 0, 0, 7); ctx.clip(); const sxx = v[0] - vw * 1.4 + u * vw * 2.8, gg = ctx.createLinearGradient(sxx - vw * .3, 0, sxx + vw * .3, 0); gg.addColorStop(0, "rgba(255,255,255,0)"); gg.addColorStop(.5, "rgba(255,255,255,.55)"); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; ctx.fillRect(v[0] - vw, v[1] - vh, vw * 2, vh * 2); ctx.restore(); } }
      else { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .55 + .2 * Math.sin(Tt * 1.5); U.dessinerHalo(ctx, U.halo("#BFEAFF"), sx, topY - HH * .08, HH * .14); ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(235,250,255,.9)"; ctx.lineWidth = Math.max(1, HH * .006); ctx.lineCap = "round"; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Tt * .2, l = HH * .07; ctx.beginPath(); ctx.moveTo(sx, topY - HH * .08); ctx.lineTo(sx + Math.cos(a) * l, topY - HH * .08 + Math.sin(a) * l); ctx.stroke(); for (const q of [.5, .75]) { const bx = sx + Math.cos(a) * l * q, by = topY - HH * .08 + Math.sin(a) * l * q; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + .7) * l * .2, by + Math.sin(a + .7) * l * .2); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - .7) * l * .2, by + Math.sin(a - .7) * l * .2); ctx.stroke(); } }
        ctx.globalCompositeOperation = "source-over"; }
      for (const f of flocons) { if (!calme) { f.y += mode * H * (.03 + f.z * .08) * tdt; f.x += Math.sin(Tt * .7 + f.ph) * .15 * ts;
          if (mon) { const dx = f.x - mx, dy = f.y - my, d = Math.hypot(dx, dy); if (d < H * .18 && d > 1) { const k2 = (1 - d / (H * .18)) * tdt * H * 1.2; f.x += -dy / d * k2; f.y += dx / d * k2; } }
          if (f.y < -5) { f.y = H + 5; f.x = Math.random() * W; } if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } }
        ctx.fillStyle = `rgba(240,250,255,${.35 + f.z * .5})`; ctx.beginPath(); ctx.arc(f.x + px * f.z * 8, f.y, .5 + f.z * 1.5, 0, 7); ctx.fill(); }
      ctx.drawImage(L.premier, off(14), 0, W, H);
      montres.filter(m => m.z >= .85).forEach(dessMontre);
      ctx.globalCompositeOperation = "lighter"; glints.forEach((p, i) => { const v = Math.sin(Tt * (1 + i % 5 * .4) + i * 2.1); if (v > .8) U.scintille(ctx, p[0] + off(10), p[1], 1 + (v - .8) * 12, (v - .8) * 4.5, "rgba(230,248,255,1)"); }); ctx.globalCompositeOperation = "source-over";
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; if (!calme) o.a += dt; const life = o.petit ? .9 : 1.4; if (o.a > life) { ondes.splice(i, 1); continue; } const k2 = o.a / life, r = k2 * (o.petit ? H * .25 : W * .45);
        ctx.strokeStyle = `rgba(200,240,255,${(1 - k2) * .7})`; ctx.lineWidth = (1 - k2) * 4 + .5; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 7); ctx.stroke(); ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(o.x, o.y, r * .8, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      if (gel > .02) { ctx.save(); ctx.globalAlpha = gel; const gg = ctx.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, W * .7); gg.addColorStop(0, "rgba(180,230,255,0)"); gg.addColorStop(1, "rgba(200,240,255,.6)"); ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(240,252,255,.75)"; ctx.lineWidth = 1; const rr = U.rng(99); const br = (X, Y, a, l, dp) => { if (dp <= 0 || l < 2) return; const X2 = X + Math.cos(a) * l * gel, Y2 = Y + Math.sin(a) * l * gel; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X2, Y2); ctx.stroke(); br(X2, Y2, a + .55, l * .55, dp - 1); br(X2, Y2, a - .55, l * .55, dp - 1); br(X2, Y2, a + (rr() - .5) * .3, l * .7, dp - 1); };
        [[0, 0, .8], [W, 0, 2.3], [0, H, -.8], [W, H, -2.3]].forEach(([cx, cy, a]) => { for (let i = 0; i < 4; i++) br(cx, cy, a + (i - 1.5) * .3, H * .18, 5); }); ctx.restore(); }
      if (eclatGel > .02) { ctx.fillStyle = `rgba(230,250,255,${eclatGel * .5})`; ctx.fillRect(0, 0, W, H); }
      for (let i = eclats.length - 1; i >= 0; i--) { const e = eclats[i]; if (!calme) { e.a += dt; e.vy += H * .8 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vr * dt; } if (e.a > 1.1) { eclats.splice(i, 1); continue; } ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.globalAlpha = 1 - e.a / 1.1; ctx.fillStyle = "rgba(230,248,255,.9)"; ctx.beginPath(); ctx.moveTo(0, -e.s); ctx.lineTo(e.s * .6, 0); ctx.lineTo(0, e.s * .8); ctx.lineTo(-e.s * .6, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "lighter";
      for (let i = traine.length - 1; i >= 0; i--) { const p = traine[i]; if (!calme) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; } if (p.a > p.life) { traine.splice(i, 1); continue; } const k2 = 1 - p.a / p.life; U.scintille(ctx, p.x, p.y, .8 + k2 * 2.2, k2 * .9, "rgba(210,245,255,1)"); }
      ctx.globalCompositeOperation = "source-over";
      g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,6,18,.45)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw, pointeur };
  };
})();
