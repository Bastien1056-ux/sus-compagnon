/*
 * Banniere de rang CUIVRE : village enneige a l'heure bleue, lumieres cuivrees.
 * Ciel de crepuscule (lueur cuivre a l'horizon), croissant de lune, nuages eclaires par dessous,
 * collines avec lumieres de hameaux lointains, village de chalets sur deux plans (fenetres qui vacillent,
 * fumee des cheminees, glacons), tour de l'horloge (vraie heure de Paris), guirlande cuivree,
 * reverberes, chemin avec traces de pas, bonhomme de neige a l'echarpe cuivre,
 * neige sur 3 plans teintee pres des lumieres, paquets de neige qui glissent des toits, scintillements.
 */
(function () {
  "use strict";
  const S = globalThis.SusBanS1 || (globalThis.SusBanS1 = { scenes: {} });
  S.scenes.cuivre = function (U) {
    let W, H, D, tel, R, HZ, u, ROWS;
    let L = {}, stars = [], wins = [], chims = [], lamps = [], garl = null, flakes = [], glints = [], eaves = [], slides = [], clock = null, hameaux = [], echarpe = null;
    let nextSlide = 6, vent = 0;
    const CU = "#FF9A4D", AMB = "#FFC27A", CHAUD = "#FFDFA8";

    /* ---------- petits outils de dessin ---------- */
    function lisse(x, pts, deja) { // courbe douce passant pres des points
      if (!deja) x.moveTo(pts[0][0], pts[0][1]); else x.lineTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; x.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
      const l = pts[pts.length - 1]; x.lineTo(l[0], l[1]);
    }
    function bois(x, X, Y, w, h, sombre) {
      const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, sombre ? "#2F2333" : "#3C2B37"); g.addColorStop(1, sombre ? "#1E1725" : "#261B28");
      x.fillStyle = g; x.fillRect(X, Y, w, h);
      x.fillStyle = "rgba(0,0,0,.24)"; for (let y = Y + u * .06; y < Y + h; y += u * .06) x.fillRect(X, y, w, Math.max(.6, u * .006));
      const r = x.createLinearGradient(X, 0, X + w, 0); r.addColorStop(0, "rgba(20,20,60,.18)"); r.addColorStop(.55, "rgba(0,0,0,0)"); r.addColorStop(1, "rgba(255,160,110,.09)"); x.fillStyle = r; x.fillRect(X, Y, w, h);
    }
    function fenetre(x, cx, cy, ww, wh, on, rond) {
      x.fillStyle = "#170F14"; if (rond) { x.beginPath(); x.arc(cx, cy, ww * .64, 0, 7); x.fill(); } else x.fillRect(cx - ww / 2 - ww * .13, cy - wh / 2 - ww * .13, ww * 1.26, wh + ww * .26);
      x.save(); x.beginPath(); if (rond) x.arc(cx, cy, ww * .5, 0, 7); else x.rect(cx - ww / 2, cy - wh / 2, ww, wh); x.clip();
      if (on) {
        const g = x.createRadialGradient(cx, cy + wh * .15, 0, cx, cy, Math.max(ww, wh) * .8); g.addColorStop(0, "#FFF2CC"); g.addColorStop(.45, "#FFC274"); g.addColorStop(1, "#C25C28"); x.fillStyle = g; x.fillRect(cx - ww, cy - wh, ww * 2, wh * 2);
        if (!rond) { x.fillStyle = "rgba(118,34,24,.8)";
          x.beginPath(); x.moveTo(cx - ww / 2, cy - wh / 2); x.lineTo(cx - ww * .16, cy - wh / 2); x.quadraticCurveTo(cx - ww * .32, cy, cx - ww / 2, cy + wh * .22); x.fill();
          x.beginPath(); x.moveTo(cx + ww / 2, cy - wh / 2); x.lineTo(cx + ww * .16, cy - wh / 2); x.quadraticCurveTo(cx + ww * .32, cy, cx + ww / 2, cy + wh * .22); x.fill();
          x.fillStyle = "rgba(60,30,20,.55)"; x.fillRect(cx - ww * .2, cy + wh * .3, ww * .4, wh * .2); } // silhouette d'un objet sur le rebord
      } else {
        const g = x.createLinearGradient(cx - ww / 2, cy - wh / 2, cx + ww / 2, cy + wh / 2); g.addColorStop(0, "#2B3566"); g.addColorStop(1, "#131936"); x.fillStyle = g; x.fillRect(cx - ww, cy - wh, ww * 2, wh * 2);
        x.fillStyle = "rgba(210,215,255,.14)"; x.beginPath(); x.moveTo(cx - ww / 2, cy + wh * .1); x.lineTo(cx, cy - wh / 2); x.lineTo(cx + ww * .22, cy - wh / 2); x.lineTo(cx - ww / 2, cy + wh * .42); x.fill();
      }
      x.restore();
      x.fillStyle = "#170F14";
      if (rond) { x.fillRect(cx - ww * .5, cy - .5, ww, 1); x.fillRect(cx - .5, cy - ww * .5, 1, ww); }
      else {
        const b = Math.max(1, ww * .08); x.fillRect(cx - ww / 2, cy - b / 2, ww, b); x.fillRect(cx - b / 2, cy - wh / 2, b, wh);
        x.fillStyle = "#E2E1F4"; x.beginPath(); x.moveTo(cx - ww * .74, cy + wh / 2 + ww * .15); x.quadraticCurveTo(cx - ww * .2, cy + wh / 2 - ww * .1, cx + ww * .1, cy + wh / 2 - ww * .02); x.quadraticCurveTo(cx + ww * .5, cy + wh / 2 - ww * .07, cx + ww * .74, cy + wh / 2 + ww * .15); x.lineTo(cx + ww * .7, cy + wh / 2 + ww * .22); x.lineTo(cx - ww * .7, cy + wh / 2 + ww * .22); x.fill();
        x.fillStyle = "rgba(255,210,170,.35)"; x.fillRect(cx - ww * .6, cy + wh / 2 + ww * .02, ww * 1.2, ww * .05);
      }
    }
    function glacons(x, x0, x1, y, n, lmax) {
      for (let i = 0; i < n; i++) {
        const X = x0 + (x1 - x0) * (i + R() * .8) / n, l = lmax * (.2 + Math.pow(R(), 1.5) * .8), w = Math.max(.6, lmax * .12);
        const g = x.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, "rgba(236,240,255,.95)"); g.addColorStop(.6, "rgba(200,215,255,.6)"); g.addColorStop(1, "rgba(190,210,255,.05)");
        x.fillStyle = g; x.beginPath(); x.moveTo(X - w, y); x.quadraticCurveTo(X - w * .2, y + l * .5, X, y + l); x.quadraticCurveTo(X + w * .2, y + l * .5, X + w, y); x.closePath(); x.fill();
        x.fillStyle = "rgba(255,255,255,.7)"; x.fillRect(X - w * .45, y + l * .05, Math.max(.4, w * .3), l * .45);
      }
    }
    function cheminee(x, X, Y, cw, ch) {
      const g = x.createLinearGradient(X, 0, X + cw, 0); g.addColorStop(0, "#29191F"); g.addColorStop(1, "#4A2A2C"); x.fillStyle = g; x.fillRect(X, Y, cw, ch);
      x.fillStyle = "rgba(0,0,0,.28)"; for (let y = Y + cw * .3, k = 0; y < Y + ch; y += cw * .3, k++) { x.fillRect(X, y, cw, .7); x.fillRect(X + (k % 2 ? cw * .5 : cw * .2), y - cw * .3, .7, cw * .3); }
      x.fillStyle = "#1A1014"; x.fillRect(X - cw * .12, Y - cw * .12, cw * 1.24, cw * .2);
      x.fillStyle = "#E6E5F7"; x.beginPath(); x.moveTo(X - cw * .2, Y - cw * .06); x.quadraticCurveTo(X - cw * .1, Y - cw * .42, X + cw * .5, Y - cw * .4); x.quadraticCurveTo(X + cw * 1.15, Y - cw * .38, X + cw * 1.2, Y - cw * .06); x.closePath(); x.fill();
    }
    /* chape de neige epaisse et bosselee sur un pan de toit (de l'avant-toit P jusqu'au faite A) */
    function chape(x, P, A, th, eclaire) {
      const dx = A[0] - P[0], dy = A[1] - P[1], len = Math.hypot(dx, dy); let nx = dy / len, ny = -dx / len; if (ny > 0) { nx = -nx; ny = -ny; }
      const N = 14, top = [], bot = [], ph = R() * 10;
      for (let i = 0; i <= N; i++) { const k = i / N, bx = P[0] + dx * k, by = P[1] + dy * k;
        const bump = th * (.16 * Math.sin(k * 11 + ph) + .1 * Math.sin(k * 23 + ph * 2)), tk = th * (1.05 - .25 * k) + bump;
        top.push([bx + nx * tk, by + ny * tk]); bot.push([bx - nx * th * .16, by - ny * th * .16]); }
      x.beginPath(); lisse(x, top); lisse(x, bot.slice().reverse(), true); x.closePath();
      const mb = bot[N >> 1], mt = top[N >> 1], g = x.createLinearGradient(mb[0], mb[1], mt[0], mt[1]);
      g.addColorStop(0, "#9495C6"); g.addColorStop(.35, "#D3D3EE"); g.addColorStop(1, "#FBFAFF"); x.fillStyle = g; x.fill();
      x.fillStyle = eclaire ? "rgba(255,190,140,.2)" : "rgba(50,50,120,.14)"; x.fill();
      x.strokeStyle = eclaire ? "rgba(255,236,215,.95)" : "rgba(255,255,255,.75)"; x.lineWidth = Math.max(.7, th * .13); x.lineCap = "round";
      x.beginPath(); lisse(x, top.slice(1)); x.stroke();
      // bourrelet qui pend au bord du toit
      const e = bot[0], ex = e[0] + nx * th * .35, ey = e[1] + ny * th * .35 + th * .12, g2 = x.createLinearGradient(0, ey - th * .4, 0, ey + th * .4); g2.addColorStop(0, "#E6E5F6"); g2.addColorStop(1, "#9FA0CE");
      x.fillStyle = g2; x.beginPath(); x.ellipse(ex, ey, th * .5, th * .36, Math.atan2(dy, dx) * .5, 0, 7); x.fill();
      return [nx, ny];
    }
    function porte(x, cx, b, pw, ph, glow, row) {
      x.fillStyle = "#170F14"; x.fillRect(cx - pw / 2 - pw * .1, b - ph - pw * .1, pw * 1.2, ph + pw * .1);
      const g = x.createLinearGradient(0, b - ph, 0, b); g.addColorStop(0, "#5C3626"); g.addColorStop(1, "#3A2018"); x.fillStyle = g; x.fillRect(cx - pw / 2, b - ph, pw, ph);
      x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(cx - pw * .02, b - ph, pw * .04, ph);
      x.fillStyle = "#FFD28A"; x.fillRect(cx - pw * .32, b - ph * .92, pw * .64, ph * .16);
      x.strokeStyle = "#20402C"; x.lineWidth = Math.max(1, pw * .13); x.beginPath(); x.arc(cx, b - ph * .56, pw * .2, 0, 7); x.stroke();
      x.fillStyle = "#D8743A"; x.beginPath(); x.arc(cx, b - ph * .37, Math.max(.8, pw * .07), 0, 7); x.fill();
      x.fillStyle = "#E2E1F4"; x.beginPath(); x.ellipse(cx, b + ph * .02, pw * .9, ph * .08, 0, Math.PI, 0); x.fill();
      glow.push([cx, b - ph * .82, u * .2, row]);
    }
    function fenetres(x, m, glow) {
      const { X, b, w, hw, s } = m, top = b - hw;
      m.fen.forEach(f => { const cy = top + hw * f[2], ww = u * .16 * s, wh = u * .2 * s; fenetre(x, X + w * f[0], cy, ww, wh, f[1]); if (f[1]) glow.push([X + w * f[0], cy, u * .34 * s, m.row]); });
      if (m.porte != null) porte(x, X + w * m.porte, b, u * .15 * s, u * .3 * s, glow, m.row);
    }
    /* maison avec pignon de face */
    function maisonA(x, m, glow) {
      const { X, b, w, hw, hr, s } = m, o = w * .1, top = b - hw;
      if (m.chem) { const f = m.chem, cw = u * .1 * s, sy = top - hr * (f < .5 ? 2 * f : 2 * (1 - f)), cy = sy - u * .26 * s;
        cheminee(x, X + w * f - cw / 2, cy, cw, u * .4 * s); chims.push({ x: X + w * f, y: cy - cw * .3, s, row: m.row, ph: R() * 10 }); }
      bois(x, X, top, w, hw);
      x.save(); x.beginPath(); x.moveTo(X, top + .5); x.lineTo(X + w / 2, top - hr); x.lineTo(X + w, top + .5); x.closePath(); x.clip(); bois(x, X, top - hr, w, hr + 1, true);
      x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(X, top - hr, w, hr * .25); x.restore();
      x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(X, top, w, u * .03 * s);
      x.strokeStyle = "#1A0F15"; x.lineWidth = u * .05 * s; x.lineJoin = "round"; x.beginPath(); x.moveTo(X - o, top + o * .55); x.lineTo(X + w / 2, top - hr - o * .45); x.lineTo(X + w + o, top + o * .55); x.stroke();
      const th = u * .13 * s, E1 = [X - o, top + o * .55], A = [X + w / 2, top - hr - o * .45], E2 = [X + w + o, top + o * .55];
      if (m.oeil) { fenetre(x, X + w / 2, top - hr * .4, u * .1 * s, 0, m.oeil > 0, true); if (m.oeil > 0) glow.push([X + w / 2, top - hr * .4, u * .2 * s, m.row]); }
      fenetres(x, m, glow);
      glacons(x, E1[0] + o * .3, X + w * .22, top + o * .5, 3, u * .16 * s); glacons(x, X + w * .78, E2[0] - o * .3, top + o * .5, 3, u * .16 * s);
      chape(x, E1, A, th, false); chape(x, E2, A, th, true);
      const g = x.createRadialGradient(A[0] + th * .1, A[1] - th * .8, 0, A[0], A[1] - th * .5, th * .9); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#C9C9E8");
      x.fillStyle = g; x.beginPath(); x.ellipse(A[0], A[1] - th * .55, th * .8, th * .62, 0, 0, 7); x.fill();
      eaves.push([E1[0], E2[0], top + o * .55, m.row]);
    }
    /* maison avec toit de cote : grand pan de neige visible */
    function maisonB(x, m, glow) {
      const { X, b, w, hw, hr, s } = m, o = w * .08, top = b - hw, rt = top - hr * .7, ins = w * .14;
      bois(x, X, top, w, hw);
      if (m.chem) { const cw = u * .1 * s, cy = rt - u * .24 * s; cheminee(x, X + w * m.chem - cw / 2, cy, cw, u * .36 * s); chims.push({ x: X + w * m.chem, y: cy - cw * .3, s, row: m.row, ph: R() * 10 }); }
      x.fillStyle = "#1A0F15"; x.beginPath(); x.moveTo(X - o, top + u * .025 * s); x.lineTo(X + w + o, top + u * .025 * s); x.lineTo(X + w + o - ins, rt); x.lineTo(X - o + ins, rt); x.closePath(); x.fill();
      const g = x.createLinearGradient(0, rt, 0, top); g.addColorStop(0, "#F4F3FC"); g.addColorStop(.65, "#CDCDE8"); g.addColorStop(1, "#A2A3D0");
      x.fillStyle = g; x.beginPath(); x.moveTo(X - o - u * .03 * s, top);
      x.lineTo(X - o + ins - u * .03 * s, rt - u * .03 * s); x.quadraticCurveTo(X - o + ins, rt - u * .1 * s, X + w * .3, rt - u * .085 * s);
      x.quadraticCurveTo(X + w * .55, rt - u * .07 * s, X + w * .75, rt - u * .095 * s); x.quadraticCurveTo(X + w + o - ins, rt - u * .1 * s, X + w + o - ins + u * .03 * s, rt - u * .03 * s);
      x.lineTo(X + w + o + u * .03 * s, top);
      const nb = 7; for (let i = nb; i > 0; i--) { const xa = X - o - u * .03 * s + (w + 2 * o + u * .06 * s) * i / nb, xb = X - o - u * .03 * s + (w + 2 * o + u * .06 * s) * (i - 1) / nb; x.quadraticCurveTo((xa + xb) / 2, top + u * .08 * s * (.6 + R() * .7), xb, top + u * .015 * s); }
      x.closePath(); x.fill();
      const wg = x.createLinearGradient(X, 0, X + w, 0); wg.addColorStop(0, "rgba(70,76,150,.2)"); wg.addColorStop(.55, "rgba(255,190,150,0)"); wg.addColorStop(1, "rgba(255,180,130,.24)"); x.fillStyle = wg; x.fill();
      // ondulations douces dans la neige du toit
      x.save(); x.clip(); x.strokeStyle = "rgba(120,120,180,.18)"; x.lineWidth = Math.max(.6, u * .012 * s);
      for (let i = 1; i < 4; i++) { const y = rt + (top - rt) * i / 4; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + w * .5, y - u * .03 * s * (R() + .3), X + w, y + u * .01 * s); x.stroke(); }
      x.restore();
      x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = Math.max(.8, u * .02 * s); x.lineCap = "round"; x.beginPath(); x.moveTo(X - o + ins, rt - u * .06 * s); x.quadraticCurveTo(X + w / 2, rt - u * .11 * s, X + w + o - ins, rt - u * .06 * s); x.stroke();
      fenetres(x, m, glow);
      glacons(x, X - o * .5, X + w + o * .5, top + u * .06 * s, Math.round(5 + w / u * 3), u * .17 * s);
      eaves.push([X - o, X + w + o, top + u * .06 * s, m.row]);
    }
    /* tour de l'horloge */
    function tour(x, X, b, s, glow) {
      const tw = u * .52 * s, th = u * 1.5 * s, top = b - th;
      bois(x, X, top, tw, th, true);
      x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(X, top + th * .45, tw, u * .025 * s); x.fillRect(X, top + th * .75, tw, u * .025 * s);
      fenetre(x, X + tw / 2, top + th * .62, u * .12 * s, u * .16 * s, true); glow.push([X + tw / 2, top + th * .62, u * .26 * s, 0]);
      const cr = tw * .34, ccx = X + tw / 2, ccy = top + tw * .55;
      x.fillStyle = "#170F14"; x.beginPath(); x.arc(ccx, ccy, cr * 1.2, 0, 7); x.fill();
      x.strokeStyle = "#B87333"; x.lineWidth = Math.max(.8, cr * .1); x.beginPath(); x.arc(ccx, ccy, cr * 1.1, 0, 7); x.stroke();
      const g = x.createRadialGradient(ccx, ccy, 0, ccx, ccy, cr); g.addColorStop(0, "#FFF5DA"); g.addColorStop(.7, "#FFD28E"); g.addColorStop(1, "#D88A44"); x.fillStyle = g; x.beginPath(); x.arc(ccx, ccy, cr, 0, 7); x.fill();
      x.fillStyle = "#5A3020"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 3 ? .9 : 1.6; x.save(); x.translate(ccx + Math.cos(a) * cr * .8, ccy + Math.sin(a) * cr * .8); x.rotate(a); x.fillRect(-l * .6, -.5, l * 1.2, 1); x.restore(); }
      clock = { x: ccx, y: ccy, r: cr }; glow.push([ccx, ccy, cr * 3.4, 0]);
      const by = top - tw * .72; bois(x, X + tw * .06, by, tw * .88, tw * .74, true);
      [.3, .7].forEach(k => {
        x.fillStyle = "#170F14"; x.beginPath(); x.moveTo(X + tw * (k - .12), by + tw * .64); x.lineTo(X + tw * (k - .12), by + tw * .3); x.arc(X + tw * k, by + tw * .3, tw * .12, Math.PI, 0); x.lineTo(X + tw * (k + .12), by + tw * .64); x.fill();
        x.fillStyle = "#FFC274"; x.beginPath(); x.moveTo(X + tw * (k - .08), by + tw * .62); x.lineTo(X + tw * (k - .08), by + tw * .32); x.arc(X + tw * k, by + tw * .32, tw * .08, Math.PI, 0); x.lineTo(X + tw * (k + .08), by + tw * .62); x.fill();
        glow.push([X + tw * k, by + tw * .46, tw * .55, 0]);
      });
      x.fillStyle = "#1A0F15"; x.fillRect(X - tw * .04, by + tw * .66, tw * 1.08, tw * .1);
      x.fillStyle = "#E4E3F6"; x.beginPath(); x.ellipse(X + tw / 2, by + tw * .66, tw * .6, tw * .07, 0, Math.PI, 0); x.fill();
      glacons(x, X, X + tw, by + tw * .76, 4, u * .12 * s);
      const sy = by - tw * 1.2;
      x.fillStyle = "#1A0F15"; x.beginPath(); x.moveTo(X - tw * .1, by + tw * .02); x.lineTo(X + tw / 2, sy); x.lineTo(X + tw * 1.1, by + tw * .02); x.closePath(); x.fill();
      x.fillStyle = "#D9D8EF"; x.beginPath(); x.moveTo(X - tw * .12, by + tw * .05); x.lineTo(X + tw / 2, sy - tw * .03); x.lineTo(X + tw * .6, by - tw * .25); x.quadraticCurveTo(X + tw * .25, by - tw * .05, X - tw * .12, by + tw * .05); x.fill();
      x.fillStyle = "rgba(255,214,180,.55)"; x.beginPath(); x.moveTo(X + tw / 2, sy - tw * .03); x.lineTo(X + tw * 1.12, by + tw * .05); x.lineTo(X + tw * .9, by + tw * .04); x.closePath(); x.fill();
      x.strokeStyle = "#B87333"; x.lineWidth = Math.max(1, tw * .045); x.beginPath(); x.moveTo(X + tw / 2, sy); x.lineTo(X + tw / 2, sy - tw * .38); x.stroke();
      x.beginPath(); x.moveTo(X + tw * .5, sy - tw * .3); x.lineTo(X + tw * .82, sy - tw * .3); x.lineTo(X + tw * .74, sy - tw * .22); x.stroke();
      x.fillStyle = "#E3A066"; x.beginPath(); x.arc(X + tw / 2, sy - tw * .42, Math.max(1.2, tw * .06), 0, 7); x.fill();
      eaves.push([X - tw * .1, X + tw * 1.1, by + tw * .02, 0]);
      return tw;
    }
    /* sol enneige qui recouvre le pied d'une rangee (profil doux + derives + grain) */
    function sol(x, y0, amp, seed, c1, c2) {
      const x0 = -W * .1, x1 = W * 1.2, Y = X => { const k = (X - x0) / (x1 - x0); return y0 + (U.fbm(k * 5 + seed) - .5) * amp + Math.sin(k * 3 + seed) * amp * .25; };
      x.beginPath(); x.moveTo(x0, H + 2); for (let X = x0; X <= x1; X += 3) x.lineTo(X, Y(X)); x.lineTo(x1, H + 2); x.closePath();
      const g = x.createLinearGradient(0, y0 - amp, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fill();
      x.save(); x.clip();
      const sg = x.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, "rgba(40,40,100,.18)"); sg.addColorStop(.6, "rgba(40,40,100,0)"); sg.addColorStop(1, "rgba(255,180,130,.12)"); x.fillStyle = sg; x.fillRect(x0, y0 - amp, x1 - x0, H);
      for (let i = 0; i < 18; i++) { const cx = x0 + R() * (x1 - x0), cy = y0 + amp * .4 + R() * (H - y0), rw = u * (.6 + R() * 1.6), rh = rw * .08;
        x.strokeStyle = "rgba(255,240,236,.16)"; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy, rw, rh, 0, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
        x.strokeStyle = "rgba(50,50,110,.14)"; x.beginPath(); x.ellipse(cx, cy + 1.5, rw, rh, 0, Math.PI * .1, Math.PI * .9); x.stroke(); }
      for (let i = 0; i < 380; i++) { x.fillStyle = R() < .5 ? "rgba(255,255,255,.12)" : "rgba(40,40,100,.1)"; x.fillRect(x0 + R() * (x1 - x0), y0 + R() * (H - y0), 1, 1); }
      x.restore();
      x.strokeStyle = "rgba(255,236,226,.55)"; x.lineWidth = 1.1; x.beginPath(); for (let X = x0; X <= x1; X += 3) X === x0 ? x.moveTo(X, Y(X) + .6) : x.lineTo(X, Y(X) + .6); x.stroke();
    }
    function bonhomme(x, cx, b, h) {
      x.fillStyle = "rgba(30,26,70,.35)"; x.beginPath(); x.ellipse(cx - h * .12, b, h * .42, h * .07, 0, 0, 7); x.fill();
      [[.0, .3], [.42, .22], [.74, .16]].forEach(([k, r], i) => { const y = b - h * k - h * r * .85, rr = h * r;
        const g = x.createRadialGradient(cx + rr * .35, y - rr * .4, rr * .1, cx, y, rr * 1.05); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.6, "#D5D4EE"); g.addColorStop(1, "#8E8EC2");
        x.fillStyle = g; x.beginPath(); x.arc(cx, y, rr, 0, 7); x.fill();
        if (i === 1) { x.fillStyle = "#1A1218"; [-.3, .05, .4].forEach(v => { x.beginPath(); x.arc(cx + rr * .05, y + rr * v, rr * .07, 0, 7); x.fill(); }); }
        if (i === 2) { x.fillStyle = "#1A1218"; x.beginPath(); x.arc(cx - rr * .22, y - rr * .15, rr * .09, 0, 7); x.arc(cx + rr * .3, y - rr * .15, rr * .09, 0, 7); x.fill();
          x.fillStyle = "#E8742E"; x.beginPath(); x.moveTo(cx + rr * .02, y + rr * .02); x.lineTo(cx + rr * .62, y + rr * .16); x.lineTo(cx + rr * .02, y + rr * .22); x.fill();
          x.fillStyle = "#1A1218"; for (let k = -2; k <= 2; k++) { x.beginPath(); x.arc(cx + k * rr * .17, y + rr * .45 + Math.abs(k) * -rr * .05, rr * .05, 0, 7); x.fill(); }
          // bonnet
          x.fillStyle = "#7A3A24"; x.beginPath(); x.ellipse(cx, y - rr * .72, rr * .82, rr * .2, -.05, 0, 7); x.fill();
          x.fillStyle = "#B8622F"; x.beginPath(); x.moveTo(cx - rr * .7, y - rr * .75); x.quadraticCurveTo(cx - rr * .1, y - rr * 1.9, cx + rr * .7, y - rr * .8); x.closePath(); x.fill();
          x.fillStyle = "#F2E6DA"; x.beginPath(); x.arc(cx + rr * .1, y - rr * 1.45, rr * .2, 0, 7); x.fill(); }
      });
      // echarpe cuivree (le pan qui flotte est anime)
      const ny = b - h * .74 + h * .16 * .2;
      x.fillStyle = "#B8622F"; x.beginPath(); x.ellipse(cx, ny + h * .02, h * .2, h * .055, .08, 0, 7); x.fill();
      x.fillStyle = "rgba(255,200,150,.4)"; x.fillRect(cx - h * .14, ny + h * .005, h * .28, h * .012);
      echarpe = { x: cx - h * .1, y: ny + h * .04, l: h * .26, w: h * .07 };
      // bras en branches
      x.strokeStyle = "#2A1A16"; x.lineWidth = Math.max(1, h * .02); x.lineCap = "round";
      const yb = b - h * .42 - h * .22 * .85;
      x.beginPath(); x.moveTo(cx - h * .18, yb); x.lineTo(cx - h * .42, yb - h * .18); x.moveTo(cx - h * .34, yb - h * .12); x.lineTo(cx - h * .38, yb - h * .2); x.stroke();
      x.beginPath(); x.moveTo(cx + h * .18, yb); x.lineTo(cx + h * .4, yb - h * .05); x.moveTo(cx + h * .32, yb - h * .03); x.lineTo(cx + h * .38, yb - h * .12); x.stroke();
    }

    /* ---------- village sur deux plans ---------- */
    function village() {
      L.rows = [];
      ROWS.forEach((rw, ri) => {
        const [c, x] = U.mk(W * 1.1, H, D); x.translate(W * .05, 0); const glow = [], ombres = [];
        let X = rw.xa, tourFaite = false;
        while (X < W * 1.04) {
          const s = rw.s * (.92 + R() * .16);
          if (!ri && !tourFaite && X > rw.tour - u * .3) { const tw = tour(x, X, rw.b, rw.s * 1.1, glow); ombres.push([X, tw, rw.b]); X += tw + u * .14 * rw.s; tourFaite = true; continue; }
          const deux = (!tel && X > W * .79) || (tel && ri === 0 && R() < .4) ? R() < .65 : false;
          const w = u * (1 + R() * .5) * s, hw = u * (deux ? 1.02 + R() * .12 : .6 + R() * .14) * s, type = R() < .5 ? "A" : "B";
          const nf = w > u * 1.22 * s ? 2 : 1, fen = [], etages = deux ? [.3, .7] : [.46];
          etages.forEach((fy, ei) => { for (let i = 0; i < nf; i++) fen.push([nf === 1 ? (ei === etages.length - 1 && ri ? (R() < .5 ? .28 : .72) : .5) : (i ? .75 : .25), R() < (ei ? .8 : .7), fy]); });
          const m = { X, b: rw.b + (R() - .5) * u * .05, w, hw, hr: w * (type === "A" ? .48 + R() * .12 : .55), s, row: ri, fen, chem: R() < .8 ? .22 + R() * .5 : 0, oeil: type === "A" && R() < .6 ? (R() < .75 ? 1 : -1) : 0 };
          if (nf === 1 && ri) { const last = fen[fen.length - 1]; m.porte = last[0] < .5 ? .72 : .28; }
          (type === "A" ? maisonA : maisonB)(x, m, glow); ombres.push([X, w, m.b]);
          if (ri && !garl && X > rw.xa + u * .6 && !deux) garl = { x0: X + w * 1.04, y0: m.b - hw - u * .01, row: 1, deja: 1 };
          else if (ri && garl && garl.deja === 1) { garl.x1 = X - w * .04; garl.y1 = m.b - hw - u * .01; garl.deja = 2; }
          X += w + u * (.2 + R() * .25) * s;
        }
        sol(x, rw.b + u * .03 * rw.s, u * .08 * rw.s, ri * 7 + 3, ri ? "#BDBBDD" : "#9493C3", ri ? "#7473AC" : "#64649A");
        if (!ri && !tel) { // bosquets de sapins dans le champ (cote avatar)
          [[.17, 4], [.3, 3], [.41, 5]].forEach(([k, n]) => { const pins = [];
            for (let i = 0; i < n; i++) pins.push([W * k + (R() - .5) * u * 1.1, rw.b + u * (.12 + R() * .28), u * (.4 + R() * .45)]);
            pins.sort((a, b) => a[1] - b[1]).forEach(([px0, pb, ph]) => { x.globalAlpha = .55; U.dessinerHalo(x, U.halo("#252566"), px0 + ph * .1, pb, ph * .35, ph * .06); x.globalAlpha = 1;
              U.sapin(x, px0, pb, ph, R, { bois: "#1A1C40", neige: "rgba(206,204,236,.8)", ombre: "rgba(100,100,160,.45)", etages: 6 }); }); });
        }
        // ombres portees douces (lumiere du couchant derriere a droite) + occlusion au pied des murs
        x.save(); x.globalCompositeOperation = "source-atop";
        ombres.forEach(([ox, ow, ob]) => { x.globalAlpha = .55; U.dessinerHalo(x, U.halo("#252566"), ox + ow * .35, ob + u * .05 * rw.s, ow * .8, u * .12 * rw.s); });
        x.restore();
        x.globalCompositeOperation = "lighter";
        glow.forEach(g => { if (g[1] < rw.b - u * .7 * rw.s) return; x.globalAlpha = .55; U.dessinerHalo(x, U.halo("#FFB45C"), g[0], rw.b + u * .1 * rw.s, g[2] * 1.5, g[2] * .32); });
        x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
        if (!ri) { x.save(); x.globalCompositeOperation = "source-atop"; const hg = x.createLinearGradient(0, rw.b - u * 2, 0, rw.b + u * .3); hg.addColorStop(0, "rgba(90,80,140,.28)"); hg.addColorStop(1, "rgba(110,90,150,.38)"); x.fillStyle = hg; x.fillRect(-W * .05, 0, W * 1.1, H); x.restore(); }
        glow.forEach(g => wins.push({ x: g[0], y: g[1], r: g[2], row: g[3], ph: R() * 50, sp: .6 + R() * .9, off: 0, nt: 4 + R() * 20 }));
        L.rows.push(c);
      });
      if (garl && (garl.deja !== 2 || garl.x1 - garl.x0 < u * .3)) garl = null;
    }

    function build(ctx, w, h, d, t) {
      W = w; H = h; D = d; tel = t; R = U.rng(1307);
      HZ = H * (tel ? .7 : .62); u = H * (tel ? .13 : .17);
      ROWS = tel ? [{ b: H * .79, s: .62, xa: -W * .02, tour: W * .7 }, { b: H * .915, s: .95, xa: -W * .06 }]
        : [{ b: H * .69, s: .62, xa: W * .5, tour: W * .865 }, { b: H * .83, s: 1, xa: W * .46 }];
      stars = []; wins = []; chims = []; lamps = []; garl = null; eaves = []; slides = []; glints = []; clock = null; hameaux = []; echarpe = null;
      /* ciel */
      const SH = HZ + H * .12;
      let [c, x] = U.mk(W, SH, D);
      let g = x.createLinearGradient(0, 0, 0, SH);
      g.addColorStop(0, "#050820"); g.addColorStop(.3, "#101843"); g.addColorStop(.58, "#30285A"); g.addColorStop(.78, "#7A4A60"); g.addColorStop(.91, "#C8764E"); g.addColorStop(1, "#EFA05E");
      x.fillStyle = g; x.fillRect(0, 0, W, SH);
      const sx = tel ? W * .62 : W * .82; g = x.createRadialGradient(sx, HZ, 0, sx, HZ, W * .6); g.addColorStop(0, "rgba(255,172,92,.55)"); g.addColorStop(.35, "rgba(235,120,90,.18)"); g.addColorStop(1, "rgba(230,120,90,0)"); x.fillStyle = g; x.fillRect(0, 0, W, SH);
      L.sky = c; L.sh = SH;
      // croissant de lune (disque moins un disque decale)
      const mr = H * .042; [c, x] = U.mk(mr * 12, mr * 12, D); const m0 = mr * 6;
      U.dessinerHalo(x, U.halo("#FFE6C4"), m0, m0, mr * 6); x.globalAlpha = .6; U.dessinerHalo(x, U.halo("#FFF0D8"), m0, m0, mr * 2.2); x.globalAlpha = 1;
      const [mc, mx2] = U.mk(mr * 12, mr * 12, D); g = mx2.createRadialGradient(m0 - mr * .3, m0 - mr * .2, mr * .1, m0, m0, mr); g.addColorStop(0, "#FFFBEE"); g.addColorStop(1, "#F6DDB4");
      mx2.fillStyle = g; mx2.beginPath(); mx2.arc(m0, m0, mr, 0, 7); mx2.fill(); mx2.globalCompositeOperation = "destination-out"; mx2.beginPath(); mx2.arc(m0 + mr * .48, m0 - mr * .26, mr * .92, 0, 7); mx2.fill();
      x.drawImage(mc, 0, 0, mr * 12, mr * 12); L.moon = c; L.mr = mr;
      for (let i = 0; i < 180; i++) { const y = Math.pow(R(), 1.5) * HZ * .82; stars.push({ x: R() * W, y, r: R() < .07 ? 1.5 : R() * 1 + .25, p: R() * 6, s: .5 + R() * 2, a: 1 - y / (HZ * .82) }); }
      /* nuages eclaires par dessous */
      const CW = W * 1.6;[c, x] = U.mk(CW, H * .6, D);
      for (let k = 0; k < 6; k++) {
        const cy = H * (.08 + R() * .32), cx0 = R() * CW, len = W * (.25 + R() * .35), th = H * (.018 + R() * .024);
        const [a, ax] = U.mk(CW, H * .6, D);
        for (let i = 0; i < 28; i++) { const tt = i / 27, X = cx0 + len * tt, Y = cy + Math.sin(tt * 3 + k) * th * .8 + (R() - .5) * th, rx = th * (2 + R() * 3) * (1 - Math.abs(tt - .5)), ry = th * (.6 + R() * .5);
          for (const dc of [0, -CW]) { ax.save(); ax.translate(X + dc, Y); ax.scale(1, ry / rx); const gg = ax.createRadialGradient(0, 0, 0, 0, 0, rx); gg.addColorStop(0, "rgba(255,255,255,.55)"); gg.addColorStop(1, "rgba(255,255,255,0)"); ax.fillStyle = gg; ax.beginPath(); ax.arc(0, 0, rx, 0, 7); ax.fill(); ax.restore(); } }
        ax.globalCompositeOperation = "source-atop"; const cg = ax.createLinearGradient(0, cy - th * 2, 0, cy + th * 1.4);
        const warm = U.clamp(.3 + .7 * (cy / (H * .4)), 0, 1); cg.addColorStop(0, "rgba(50,42,90,1)"); cg.addColorStop(.55, U.mix("#563C6E", "#9A5A62", warm)); cg.addColorStop(1, U.mix("#C07060", "#FFB07A", warm));
        ax.fillStyle = cg; ax.fillRect(0, 0, CW, H * .6); x.drawImage(a, 0, 0, CW, H * .6);
      }
      L.clouds = c; L.cw = CW;
      /* collines lointaines (bord eclaire cuivre) puis proches avec foret */
      const PW = W * 1.1;
      [c, x] = U.mk(PW, H, D);
      const far = X => HZ - H * (.05 + .11 * U.fbm(X / PW * 2.2 + 4.1));
      x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= PW; X += 2) x.lineTo(X, far(X)); x.lineTo(PW, H); x.closePath();
      g = x.createLinearGradient(0, HZ - H * .16, 0, HZ + H * .05); g.addColorStop(0, "#615C8C"); g.addColorStop(1, "#48477C"); x.fillStyle = g; x.fill();
      x.save(); x.clip(); g = x.createLinearGradient(0, HZ - H * .2, 0, HZ + H * .06); g.addColorStop(0, "rgba(255,160,110,0)"); g.addColorStop(1, "rgba(255,160,110,.24)"); x.fillStyle = g; x.fillRect(0, 0, PW, H); x.restore();
      x.strokeStyle = "rgba(255,200,155,.6)"; x.lineWidth = 1; x.beginPath(); for (let X = 0; X <= PW; X += 2) X ? x.lineTo(X, far(X) + .5) : x.moveTo(X, far(X) + .5); x.stroke();
      L.far = c;
      [c, x] = U.mk(PW, H, D);
      const ridge = X => HZ + H * .03 - H * (.03 + .09 * U.fbm(X / PW * 3.1 + 9.7));
      x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= PW; X += 2) x.lineTo(X, ridge(X)); x.lineTo(PW, H); x.closePath();
      g = x.createLinearGradient(0, HZ - H * .1, 0, ROWS[0].b); g.addColorStop(0, "#4C4B82"); g.addColorStop(1, "#35346C"); x.fillStyle = g; x.fill();
      x.save(); x.clip();
      for (let X = 0; X < PW; X += 1) { const sl = ridge(X + 3) - ridge(X - 3); x.fillStyle = sl > 0 ? `rgba(255,180,130,${Math.min(.22, sl * .04)})` : `rgba(10,10,40,${Math.min(.3, -sl * .05)})`; x.fillRect(X, ridge(X), 1, H * .2); }
      x.restore();
      for (let X = 0; X < PW; X += 3 + R() * 5) { if (U.nz(X / PW * 6) < .45) continue; const hh = H * (.025 + R() * .03); U.sapin(x, X, ridge(X) + hh * .3, hh, R, { bois: "#242652", neige: "rgba(175,172,218,.6)", ombre: "rgba(80,80,140,.4)", etages: 4 }); }
      L.mid = c;
      // hameaux lointains : petites lumieres sur les collines
      for (let k = 0; k < (tel ? 2 : 3); k++) { const cx = PW * (tel ? .15 + k * .5 : .08 + k * .2 + R() * .05), n = 3 + Math.floor(R() * 4);
        for (let i = 0; i < n; i++) { const X = cx + (R() - .5) * W * .05; hameaux.push({ x: X - W * .05, y: ridge(X) + H * (.008 + R() * .02), ph: R() * 9, sp: .5 + R() }); } }
      /* village */
      village();
      /* chemin + reverberes */
      const fr = ROWS[1].b;
      const p0 = tel ? [W * .52, H * 1.03] : [W * .64, H * 1.03], p1 = tel ? [W * .6, fr + u * .1] : [W * .73, fr + u * .1];
      const path = k => { const q = 1 - k; return [q * q * p0[0] + 2 * q * k * (p0[0] + W * .07) + k * k * p1[0], q * q * p0[1] + 2 * q * k * (fr + (H - fr) * .45) + k * k * p1[1]]; };
      const hwp = k => U.lerp(W * (tel ? .09 : .06), u * .1, Math.pow(k, .7));
      [c, x] = U.mk(W * 1.1, H, D); x.translate(W * .05, 0);
      x.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40, p = path(k); i ? x.lineTo(p[0] - hwp(k), p[1]) : x.moveTo(p[0] - hwp(k), p[1]); }
      for (let i = 40; i >= 0; i--) { const k = i / 40, p = path(k); x.lineTo(p[0] + hwp(k), p[1]); } x.closePath();
      g = x.createLinearGradient(0, p1[1], 0, H); g.addColorStop(0, "rgba(72,62,112,.35)"); g.addColorStop(1, "rgba(62,56,106,.5)"); x.fillStyle = g; x.fill();
      x.save(); x.clip(); x.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 160; i++) x.fillRect(p0[0] - W * .12 + R() * W * .24, p1[1] + R() * (H - p1[1]), 1, 1); x.restore();
      x.strokeStyle = "rgba(255,255,255,.4)"; x.lineWidth = 1; x.stroke();
      for (let i = 2; i < 38; i++) { const k = i / 40, p = path(k), sz = U.lerp(W * (tel ? .009 : .006), u * .014, k), side = i % 2 ? -1 : 1;
        x.fillStyle = "rgba(38,34,78,.5)"; x.beginPath(); x.ellipse(p[0] + side * sz * 1.7, p[1], sz, sz * .55, 0, 0, 7); x.fill();
        x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.ellipse(p[0] + side * sz * 1.7, p[1] - sz * .45, sz * .9, sz * .25, 0, 0, Math.PI, true); x.fill(); }
      L.path = c;
      (tel ? [[.3, -1], [.72, 1]] : [[.3, -1], [.66, 1]]).forEach(([k, side]) => { const p = path(k), sc = U.lerp(1.05, .62, k) * (tel ? .9 : 1); lamps.push({ x: p[0] + side * (hwp(k) + u * .14 * sc), b: p[1], h: u * 1.0 * sc, s: sc, ph: R() * 9 }); });
      [c, x] = U.mk(W * 1.1, H, D); x.translate(W * .05, 0);
      lamps.forEach(l => {
        const pw = Math.max(1.3, u * .035 * l.s), top = l.b - l.h, lw = u * .12 * l.s;
        x.fillStyle = "rgba(20,14,40,.35)"; x.beginPath(); x.ellipse(l.x - l.h * .1, l.b, l.h * .2, l.h * .035, 0, 0, 7); x.fill();
        const pg = x.createLinearGradient(l.x - pw, 0, l.x + pw, 0); pg.addColorStop(0, "#120C14"); pg.addColorStop(1, "#3A2A30"); x.fillStyle = pg; x.fillRect(l.x - pw / 2, top, pw, l.h);
        x.fillStyle = "#1A1218"; x.fillRect(l.x - pw * 1.7, l.b - pw * 2.4, pw * 3.4, pw * 2.4); x.fillRect(l.x - pw, top + l.h * .25, pw * 2, pw * .8);
        x.fillStyle = "#E2E1F4"; x.beginPath(); x.ellipse(l.x, l.b - pw * 2.4, pw * 1.9, pw * .6, 0, Math.PI, 0); x.fill();
        x.fillStyle = "#1A1218"; x.fillRect(l.x - lw * .55, top - lw * .1, lw * 1.1, lw * .16);
        const lg = x.createLinearGradient(0, top - lw * 1.3, 0, top); lg.addColorStop(0, "#FFF6DC"); lg.addColorStop(1, "#FFB463"); x.fillStyle = lg;
        x.beginPath(); x.moveTo(l.x - lw * .4, top - lw * .1); x.lineTo(l.x - lw * .52, top - lw * 1.15); x.lineTo(l.x + lw * .52, top - lw * 1.15); x.lineTo(l.x + lw * .4, top - lw * .1); x.closePath(); x.fill();
        x.strokeStyle = "#1A1218"; x.lineWidth = Math.max(.8, pw * .5); x.stroke(); x.beginPath(); x.moveTo(l.x, top - lw * .1); x.lineTo(l.x, top - lw * 1.15); x.stroke();
        x.fillStyle = "#1A1218"; x.beginPath(); x.moveTo(l.x - lw * .72, top - lw * 1.12); x.lineTo(l.x, top - lw * 1.62); x.lineTo(l.x + lw * .72, top - lw * 1.12); x.fill();
        x.fillStyle = "#E6E5F7"; x.beginPath(); x.moveTo(l.x - lw * .8, top - lw * 1.1); x.quadraticCurveTo(l.x - lw * .3, top - lw * 1.75, l.x, top - lw * 1.7); x.quadraticCurveTo(l.x + lw * .5, top - lw * 1.65, l.x + lw * .8, top - lw * 1.1); x.closePath(); x.fill();
        l.ly = top - lw * .62; l.lw = lw;
      });
      L.lamps = c;
      /* premier plan : congeres, barriere, bonhomme de neige, sapins */
      [c, x] = U.mk(W * 1.14, H, D); x.translate(W * .07, 0);
      const bank = (x0, x1, yb, amp, seed) => { x.beginPath(); x.moveTo(x0, H + 2); for (let X = x0; X <= x1; X += 2) { const k = (X - x0) / (x1 - x0), e = Math.sin(k * Math.PI); x.lineTo(X, yb - amp * e * (.7 + .3 * U.fbm(k * 4 + seed))); } x.lineTo(x1, H + 2); x.closePath();
        const gg = x.createLinearGradient(0, yb - amp, 0, H); gg.addColorStop(0, "#D8D6F0"); gg.addColorStop(.5, "#A6A5D0"); gg.addColorStop(1, "#6E6EA2"); x.fillStyle = gg; x.fill();
        x.save(); x.clip(); const sg = x.createLinearGradient(x0, 0, x1, 0); sg.addColorStop(0, "rgba(60,60,120,.35)"); sg.addColorStop(.6, "rgba(60,60,120,0)"); sg.addColorStop(1, "rgba(255,190,150,.2)"); x.fillStyle = sg; x.fillRect(x0, yb - amp, x1 - x0, H);
        for (let i = 0; i < 160; i++) { x.fillStyle = R() < .5 ? "rgba(255,255,255,.18)" : "rgba(40,40,100,.12)"; x.fillRect(x0 + R() * (x1 - x0), yb - amp + R() * (H - yb + amp), 1, 1); }
        x.restore();
        x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 1.2; x.beginPath(); for (let X = x0; X <= x1; X += 2) { const k = (X - x0) / (x1 - x0), e = Math.sin(k * Math.PI), y = yb - amp * e * (.7 + .3 * U.fbm(k * 4 + seed)) + .7; X === x0 ? x.moveTo(X, y) : x.lineTo(X, y); } x.stroke();
        for (let i = 0; i < 24; i++) { const k = .05 + R() * .9, X = x0 + (x1 - x0) * k, top = yb - amp * Math.sin(k * Math.PI) * (.7 + .3 * U.fbm(k * 4 + seed)); glints.push({ x: X, y: top + R() * (H - top) * .7 + 2, p: R() * 9, s: .8 + R() * 2.4 }); } };
      if (tel) { bank(-W * .1, W * .34, H * 1.0, H * .1, 2); bank(W * .8, W * 1.1, H * 1.01, H * .08, 5); }
      else { bank(-W * .08, W * .42, H * .99, H * .1, 2); bank(W * .9, W * 1.1, H * 1.0, H * .07, 5); }
      for (let i = 0; i < 14; i++) glints.push({ x: R() * W, y: ROWS[1].b + R() * (H - ROWS[1].b), p: R() * 9, s: .8 + R() * 2.4, loin: 1 });
      // barriere
      const fx0 = tel ? W * .76 : W * .855, fx1 = W * 1.06, fy0 = H * (tel ? .99 : .955), fy1 = H * (tel ? .95 : .9), fu = u * (tel ? 1.1 : .85);
      const fy = X => U.lerp(fy0, fy1, (X - fx0) / (fx1 - fx0));
      [.35, .66].forEach(k => { x.strokeStyle = "#241820"; x.lineWidth = fu * .045; x.beginPath(); x.moveTo(fx0, fy(fx0) - fu * .5 * k); x.lineTo(fx1, fy(fx1) - fu * .5 * k); x.stroke();
        x.strokeStyle = "rgba(228,228,246,.92)"; x.lineWidth = fu * .025; x.beginPath(); x.moveTo(fx0, fy(fx0) - fu * .5 * k - fu * .03); x.lineTo(fx1, fy(fx1) - fu * .5 * k - fu * .03); x.stroke(); });
      for (let X = fx0; X <= fx1; X += fu * .42) { const y = fy(X), ph = fu * .62; const pg = x.createLinearGradient(X - fu * .035, 0, X + fu * .035, 0); pg.addColorStop(0, "#1E141C"); pg.addColorStop(1, "#3A2830"); x.fillStyle = pg; x.fillRect(X - fu * .035, y - ph, fu * .07, ph + fu * .1);
        x.fillStyle = "#E4E3F6"; x.beginPath(); x.ellipse(X, y - ph, fu * .058, fu * .035, 0, Math.PI, 0); x.fill(); x.fillRect(X - fu * .058, y - ph, fu * .116, fu * .022); }
      // bonhomme de neige (clin d'oeil au role de la saison)
      if (tel) bonhomme(x, W * .87, H * .985, H * .13); else bonhomme(x, W * .815, H * .975, H * .15);
      // sapins des bords
      const ps = tel ? [[-.02, 1.05, .5], [.06, 1.0, .34], [.98, 1.03, .48], [1.05, 1.0, .6]] : [[-.03, 1.04, .8], [.035, 1.0, .6], [.085, .985, .4], [.99, 1.02, .68], [1.05, 1.0, .92]];
      ps.forEach(([k, b, hh]) => U.sapin(x, W * k, H * b, H * hh, R, { bois: "#0B0C1E", neige: "rgba(216,214,242,.84)", ombre: "rgba(120,118,176,.5)", etages: 8 }));
      L.fore = c;
      flakes = U.neige(R, W, H, tel ? [90, 40, 8] : [170, 70, 13]);
      [c, x] = U.mk(64, 64, 1); g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(205,195,220,.6)"); g.addColorStop(.55, "rgba(175,165,200,.22)"); g.addColorStop(1, "rgba(170,160,195,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); L.puff = c;
      chims.forEach(ch => { ch.parts = []; for (let i = 0; i < 20; i++) ch.parts.push(nouvelleFumee(R() * 7)); });
    }
    function nouvelleFumee(age) { return { a: age || 0, life: 5.5 + Math.random() * 3, dx: (Math.random() - .5) * .3, sz: .7 + Math.random() * .6 }; }

    function draw(ctx, t, dt, px, py, calme) {
      vent = Math.sin(t * .23) * .5 + U.nz(t * .4) * .6 - .1;
      const off = n => px * n + Math.sin(t * .05) * n * .3;
      ctx.drawImage(L.sky, 0, 0, W, L.sh);
      for (const s of stars) { const a = s.a * (.3 + .6 * (.5 + .5 * Math.sin(t * s.s + s.p))); const X = s.x - px * 2, Y = s.y - py; ctx.fillStyle = `rgba(255,244,230,${a})`;
        if (s.r > 1.3) { ctx.fillRect(X - 2, Y - .3, 4, .6); ctx.fillRect(X - .3, Y - 2, .6, 4); } ctx.beginPath(); ctx.arc(X, Y, s.r * .6, 0, 7); ctx.fill(); }
      const mr = L.mr, mxp = (tel ? W * .84 : W * .9) - px * 3, myp = H * .15 - py * 2; ctx.drawImage(L.moon, mxp - mr * 6, myp - mr * 6, mr * 12, mr * 12);
      const cx = -((t * W * .006) % L.cw) + px * 2; ctx.drawImage(L.clouds, cx, 0, L.cw, H * .6); ctx.drawImage(L.clouds, cx + L.cw, 0, L.cw, H * .6);
      ctx.drawImage(L.far, off(3) - W * .05, 0, W * 1.1, H);
      const mo = off(5); ctx.drawImage(L.mid, mo - W * .05, 0, W * 1.1, H);
      ctx.globalCompositeOperation = "lighter";
      for (const hm of hameaux) { const a = .55 + .45 * U.nz(t * hm.sp + hm.ph); ctx.globalAlpha = a * .7; U.dessinerHalo(ctx, U.halo(AMB), hm.x + mo, hm.y, u * .09); ctx.globalAlpha = a; U.dessinerHalo(ctx, U.halo(CHAUD, 1), hm.x + mo, hm.y, u * .025); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      let g = ctx.createLinearGradient(0, ROWS[0].b - u * 1.2, 0, ROWS[0].b); g.addColorStop(0, "rgba(160,120,170,0)"); g.addColorStop(1, "rgba(180,130,170,.2)"); ctx.fillStyle = g; ctx.fillRect(0, ROWS[0].b - u * 1.2, W, u * 1.2);
      for (let r = 0; r < 2; r++) {
        const o = off(r ? 9 : 7);
        ctx.drawImage(L.rows[r], o - W * .05, 0, W * 1.1, H);
        for (const ch of chims) { if (ch.row !== r) continue;
          for (const p of ch.parts) { if (!calme) p.a += dt; if (p.a > p.life) Object.assign(p, nouvelleFumee()); const k = p.a / p.life;
            const X = ch.x + o + (vent * 1.2 + p.dx) * k * u * 2.4 * ch.s + Math.sin(p.a * 1.3 + ch.ph) * u * .06 * ch.s, Y = ch.y - k * u * 1.7 * ch.s, sz = u * (.06 + k * .44) * ch.s * p.sz;
            ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, k * 1.4)) * .6 * (1 - k * .5); ctx.drawImage(L.puff, X - sz, Y - sz, sz * 2, sz * 2); }
          ctx.globalAlpha = 1; }
        ctx.globalCompositeOperation = "lighter";
        for (const w of wins) { if (w.row !== r) continue;
          if (!calme) { w.nt -= dt; if (w.nt < 0) { w.off = w.off ? 0 : (Math.random() < .25 ? 1 : 0); w.nt = w.off ? 2 + Math.random() * 4 : 6 + Math.random() * 25; } }
          const f = (.72 + .28 * U.nz(t * w.sp * 2.2 + w.ph)) * (1 - w.off * .75);
          ctx.globalAlpha = .5 * f; U.dessinerHalo(ctx, U.halo(AMB), w.x + o, w.y, w.r);
          ctx.globalAlpha = .32 * f; U.dessinerHalo(ctx, U.halo(CHAUD, 1), w.x + o, w.y, w.r * .3); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        if (r === 0 && clock) { const pa = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); const hh = pa.getHours() % 12 + pa.getMinutes() / 60, mm = pa.getMinutes() + pa.getSeconds() / 60;
          ctx.strokeStyle = "#3A1C10"; ctx.lineCap = "round"; const X = clock.x + o, Y = clock.y;
          [[hh / 12, .5, 1.4], [mm / 60, .78, 1]].forEach(([k, l, lw]) => { const a = k * Math.PI * 2 - Math.PI / 2; ctx.lineWidth = Math.max(.8, clock.r * .12 * lw); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(a) * clock.r * l, Y + Math.sin(a) * clock.r * l); ctx.stroke(); });
          ctx.fillStyle = "#3A1C10"; ctx.beginPath(); ctx.arc(X, Y, Math.max(.8, clock.r * .1), 0, 7); ctx.fill(); }
        if (!calme && r === 1 && t > nextSlide && eaves.length) { const e = eaves[Math.floor(Math.random() * eaves.length)]; nextSlide = t + 5 + Math.random() * 7; const X = U.lerp(e[0], e[1], .2 + Math.random() * .6);
          for (let i = 0; i < 18; i++) slides.push({ x: X + (Math.random() - .5) * u * .25, y: e[2], vx: (Math.random() - .5) * 9 + vent * 6, vy: Math.random() * 6, a: Math.random() * -.3, row: e[3], r: .5 + Math.random() * 1.4 }); }
        for (let i = slides.length - 1; i >= 0; i--) { const p = slides[i]; if (p.row !== r) continue; if (!calme) { p.a += dt; if (p.a > 0) { p.vy += 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } }
          if (p.a > 1.5 || p.y > ROWS[p.row].b + u * .1) { slides.splice(i, 1); continue; } if (p.a < 0) continue; ctx.fillStyle = `rgba(242,242,255,${.9 * (1 - p.a / 1.5)})`; ctx.beginPath(); ctx.arc(p.x + o, p.y, p.r, 0, 7); ctx.fill(); }
        if (r === 1 && garl) { const n = Math.max(6, Math.round((garl.x1 - garl.x0) / (u * .085))), sag = u * .2 + Math.sin(t * .8) * u * .012;
          const pt = k => [U.lerp(garl.x0, garl.x1, k) + o, U.lerp(garl.y0, garl.y1, k) + Math.sin(Math.PI * k) * sag];
          ctx.strokeStyle = "rgba(20,14,20,.9)"; ctx.lineWidth = .8; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const p = pt(i / 30); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
          ctx.globalCompositeOperation = "lighter";
          for (let i = 1; i < n; i++) { const p = pt(i / n), chase = .5 + .5 * Math.sin(t * 2.4 - i * .9), col = i % 3 === 0 ? "#FFE2B0" : i % 3 === 1 ? CU : "#FFB25C";
            ctx.globalAlpha = .35 + .65 * chase; U.dessinerHalo(ctx, U.halo(col), p[0], p[1] + 1.5, u * .07); U.dessinerHalo(ctx, U.halo(col, 1), p[0], p[1] + 1.5, u * .022); }
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
      }
      ctx.drawImage(L.path, off(11) - W * .05, 0, W * 1.1, H);
      const lo = off(12);
      ctx.globalCompositeOperation = "lighter";
      for (const l of lamps) { l.br = .85 + .1 * Math.sin(t * 1.7 + l.ph) + .05 * U.nz(t * 6 + l.ph); ctx.globalAlpha = .55 * l.br; U.dessinerHalo(ctx, U.halo(CU), l.x + lo, l.b, l.h * .8, l.h * .17); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(L.lamps, lo - W * .05, 0, W * 1.1, H);
      ctx.globalCompositeOperation = "lighter";
      for (const l of lamps) { ctx.globalAlpha = .55 * l.br; U.dessinerHalo(ctx, U.halo(CU), l.x + lo, l.ly, l.h * .7); ctx.globalAlpha = .85 * l.br; U.dessinerHalo(ctx, U.halo(CHAUD, 1), l.x + lo, l.ly, l.lw * 1.4); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      const fo = off(18);
      ctx.drawImage(L.fore, fo - W * .07, 0, W * 1.14, H);
      if (echarpe) { const e = echarpe, X = e.x + fo; ctx.fillStyle = "#A9552A"; ctx.beginPath(); ctx.moveTo(X, e.y - e.w * .3);
        const sw = k => Math.sin(t * 3 + k * 4) * e.w * .35 * k + vent * e.w * .6 * k;
        for (let i = 1; i <= 8; i++) { const k = i / 8; ctx.lineTo(X - e.w * .2 - sw(k) * .6 - k * e.l * .25, e.y + k * e.l); }
        for (let i = 8; i >= 0; i--) { const k = i / 8; ctx.lineTo(X + e.w * .6 - sw(k) * .6 - k * e.l * .25, e.y + k * e.l); } ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,200,150,.45)"; for (let i = 1; i < 3; i++) { const k = i / 3; ctx.fillRect(X - e.w * .2 - sw(k) * .6 - k * e.l * .25, e.y + k * e.l, e.w * .8, 1); } }
      for (const s of glints) { const v = Math.sin(t * s.s + s.p); if (v < .82) continue; U.scintille(ctx, s.x + (s.loin ? off(9) : fo), s.y, (s.loin ? .6 : 1) + (v - .82) * (s.loin ? 8 : 14), (v - .82) * 5); }
      U.dessinerNeige(ctx, flakes, t, W, H, vent, px, calme, (X, Y) => {
        for (const l of lamps) { const dx = X - (l.x + lo), dy = Y - l.ly, d2 = dx * dx + dy * dy, r = l.h * .55; if (d2 < r * r) { const k = 1 - Math.sqrt(d2) / r; return ["255," + Math.round(255 - 50 * k) + "," + Math.round(255 - 120 * k), 1 + k * 1.6]; } }
        return null;
      });
      g = ctx.createRadialGradient(W * .5, H * .5, H * .3, W * .5, H * .5, W * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(4,4,16,.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    return { build, draw };
  };
})();
