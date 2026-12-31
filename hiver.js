/*
 * Sus Compagnon - decor d'hiver de la saison 1 « Grand Froid » (demande de l'utilisateur, 26/12/2026).
 * Le fond du site NE CHANGE PAS : on pose seulement par-dessus, avec peu d'opacite :
 *  - un voile d'hiver dessine en code : aurore boreale en rideaux en haut, montagnes enneigees sur plusieurs plans et sapins en bas, givre leger dans les coins ;
 *  - de la neige qui tombe doucement (petits flocons, quelques gros flous), sous la barre du haut et les fenetres ;
 *  - de temps en temps (toutes les 3 a 5 min), une grosse TEMPETE DE NEIGE d'environ 14 s (apercu rapide : ?tempete=1).
 * Actif de la sortie de la 1.0 (31/12/2026) a la fin de la saison 1 (31 janvier 2027, heure de Paris), ou avec ?hiver=1 pour l'apercu.
 * « Réduire les animations » : voile seul, pas de neige. Lien « Neige : oui / non » en bas de page (memorise).
 */
(function () {
  "use strict";
  var DEBUT = "2026-12-31", FIN = "2027-01-31"; // 31/12 : la neige commence avec la sortie de la 1.0 (demande de l'utilisateur)
  function jourParis() {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  var force = /[?&]hiver=1\b/.test(location.search);
  var jour = jourParis();
  if (!force && (jour < DEBUT || jour > FIN)) return;

  var CLE = "sus-neige";
  function lire() { try { return localStorage.getItem(CLE); } catch (e) { return null; } }
  function ecrire(v) { try { localStorage.setItem(CLE, v); } catch (e) { /* navigation privee */ } }
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------------- voile d'hiver (fixe, derriere le contenu)
  // Dessine en code (canvas) : aurore boreale en rideaux qui ondulent en haut, montagnes enneigees sur 3 plans en bas,
  // givre leger dans les coins. Le tout avec peu d'opacite : le fond du site reste visible dessous.
  var css = ""
    + ".hiver-voile{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}"
    + ".hiver-neige{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15}"
    + ".hiver-lien{background:none;border:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;padding:0}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var fr = function (x) { return x - Math.floor(x); };
  var h1 = function (i) { return fr(Math.sin(i * 127.1 + 311.7) * 43758.5453); };
  var nz = function (x) { var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i) + (h1(i + 1) - h1(i)) * u; };
  var fbm = function (x) { return nz(x) * .5 + nz(x * 2.03 + 7) * .25 + nz(x * 4.01 + 13) * .125 + nz(x * 8.1 + 29) * .0625; };
  var rid = function (x) { return 1 - Math.abs(2 * nz(x) - 1); };

  var voile = document.createElement("canvas");
  voile.className = "hiver-voile";
  voile.setAttribute("aria-hidden", "true");
  document.body.insertBefore(voile, document.body.firstChild);
  var vx = voile.getContext("2d"), VW = 0, VH = 0, VD = 1, MONTS = null, GIVRE = null, AUR = null, AX = null, AW = 0, AH = 0, BANDES = [], vraf = 0, vderniere = 0;

  function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.ceil(w * VD); c.height = Math.ceil(h * VD); var x = c.getContext("2d"); x.setTransform(VD, 0, 0, VD, 0, 0); return [c, x]; }

  // une chaine de montagnes : cretes, faces eclairees / ombre, neige sur les sommets, brume au pied
  function chaine(x, w, base, amp, f, seed, c1, c2, neige, brume, ligne, bas) {
    var P = [], i;
    for (i = 0; i <= w + 2; i++) { var u = i / w; P.push([i, base - amp * (.55 * rid(u * f + seed) + .3 * rid(u * f * 2.3 + seed * 3) + .15 * fbm(u * f * 6 + seed))]); }
    x.save(); x.beginPath(); x.moveTo(0, bas); for (i = 0; i < P.length; i++) x.lineTo(P[i][0], P[i][1]); x.lineTo(w + 2, bas); x.closePath();
    var g = x.createLinearGradient(0, base - amp, 0, bas); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fill(); x.clip();
    var S = P.map(function (p, i) { var a = 0, n = 0; for (var k = -5; k <= 5; k++) { var j = i + k; if (j > 0 && j < P.length) { a += P[j][1] - P[j - 1][1]; n++; } } return a / n; });
    for (i = 0; i < P.length; i++) { var a = Math.max(-1, Math.min(1, S[i] * 1.1)); x.fillStyle = a > 0 ? "rgba(160,195,240," + (a * .22) + ")" : "rgba(0,4,14," + (-a * .4) + ")"; x.fillRect(P[i][0], P[i][1], 1, bas - P[i][1]); }
    var lim = base - amp * ligne; x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (i = 0; i < P.length; i++) x.lineTo(P[i][0], P[i][1]);
    for (i = P.length - 1; i >= 0; i--) { var y = P[i][1], dep = Math.max(0, lim - y) * 1.25 + (fbm(i * .04 + seed) - .35) * amp * .22; x.lineTo(P[i][0], y + Math.max(0, dep)); }
    x.closePath(); var sg = x.createLinearGradient(0, base - amp, 0, lim + amp * .1); sg.addColorStop(0, "rgba(246,250,255," + neige + ")"); sg.addColorStop(1, "rgba(200,220,248," + (neige * .5) + ")"); x.fillStyle = sg; x.fill();
    for (i = 0; i < P.length; i++) { var b = Math.max(-1, Math.min(1, S[i] * 1.1)); if (b < 0) { x.fillStyle = "rgba(10,22,48," + (-b * .42) + ")"; x.fillRect(P[i][0], P[i][1], 1, Math.max(0, lim - P[i][1]) * .7 + amp * .08); } }
    var hg = x.createLinearGradient(0, base - amp, 0, bas); hg.addColorStop(0, "rgba(60,90,140,0)"); hg.addColorStop(1, "rgba(70,100,150," + brume + ")"); x.fillStyle = hg; x.fillRect(0, 0, w + 2, bas);
    x.restore();
  }
  function sapin(x, cx, b, h) {
    x.fillStyle = "#06101C"; x.fillRect(cx - h * .025, b - h * .12, h * .05, h * .12);
    for (var i = 0; i < 6; i++) { var k = i / 6, w = h * .5 * (1 - k * .78), y = b - h * .1 - h * k * .8;
      x.fillStyle = "#06101C"; x.beginPath(); x.moveTo(cx - w / 2, y); x.quadraticCurveTo(cx, y + h * .04, cx + w / 2, y); x.lineTo(cx, y - h * .3); x.closePath(); x.fill();
      x.fillStyle = "rgba(214,230,252,.6)"; x.beginPath(); x.moveTo(cx - w * .44, y - h * .012); x.quadraticCurveTo(cx - w * .1, y - h * .05, cx + w * .12, y - h * .07); x.lineTo(cx, y - h * .29); x.closePath(); x.fill(); }
  }

  function construire() {
    VD = Math.min(window.devicePixelRatio || 1, 2); VW = innerWidth; VH = innerHeight;
    voile.width = VW * VD; voile.height = VH * VD; vx.setTransform(VD, 0, 0, VD, 0, 0);
    // montagnes : bande du bas (environ 34 % de la hauteur, 240 px minimum), fondue vers le haut
    var MH = Math.max(240, Math.min(420, VH * .34)), r = mk(VW, MH), x = r[1], top = MH * .05, bas = MH;
    chaine(x, VW, MH * .62, MH * .5, Math.max(2.2, VW / 520), 11.3, "#2A4268", "#1A2A48", .9, .45, .5, bas);
    chaine(x, VW, MH * .8, MH * .42, Math.max(3, VW / 380), 3.7, "#1A2B48", "#0D1A2E", .95, .35, .45, bas);
    var s = 42, R = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (var i = -4; i < VW; i += 5 + R() * 10) { var u = i / VW, bord = Math.min(u, 1 - u); if (bord > .22) continue; sapin(x, i, MH * .99, MH * (.12 + R() * .12) * (1 + (.22 - bord) * 3)); }
    var fade = x.createLinearGradient(0, 0, 0, MH * .45); fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(1, "rgba(0,0,0,0)");
    x.globalCompositeOperation = "destination-out"; x.fillStyle = fade; x.fillRect(0, 0, VW, MH * .45); x.globalCompositeOperation = "source-over";
    MONTS = { c: r[0], h: MH };
    // givre dans les coins
    r = mk(VW, VH); x = r[1];
    [[0, 0], [VW, 0], [0, VH], [VW, VH]].forEach(function (p) { var g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], Math.min(VW, VH) * .45); g.addColorStop(0, "rgba(210,232,255,.10)"); g.addColorStop(1, "rgba(210,232,255,0)"); x.fillStyle = g; x.fillRect(0, 0, VW, VH); });
    GIVRE = r[0];
    // aurore : dessinee en petit puis agrandie (flou naturel, leger pour le processeur)
    AW = Math.ceil(VW / 4); AH = Math.ceil(VH / 4); AUR = document.createElement("canvas"); AUR.width = AW; AUR.height = AH; AX = AUR.getContext("2d");
    var couleurs = [["#6CFFC4", "#38CFFF", "#8A6BFF"], ["#9CFFD8", "#5AB8FF", "#B06BFF"]];
    BANDES = couleurs.map(function (p) {
      var b = document.createElement("canvas"); b.width = 1; b.height = 200; var bx = b.getContext("2d"), g = bx.createLinearGradient(0, 200, 0, 0);
      var c = function (h, a) { var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; };
      g.addColorStop(0, c(p[0], 0)); g.addColorStop(.05, c(p[0], .9)); g.addColorStop(.16, c(p[0], .5)); g.addColorStop(.45, c(p[1], .28)); g.addColorStop(.75, c(p[2], .12)); g.addColorStop(1, c(p[2], 0));
      bx.fillStyle = g; bx.fillRect(0, 0, 1, 200); return b;
    });
    dessinerVoile(performance.now(), true);
  }

  function dessinerVoile(ms, force) {
    // 20 images par seconde suffisent pour une aurore lente (economie de batterie)
    if (!force && ms - vderniere < 50) { if (!calme) vraf = requestAnimationFrame(dessinerVoile); return; }
    vderniere = ms;
    var t = ms / 1000;
    vx.clearRect(0, 0, VW, VH);
    // aurore en haut de l'ecran
    AX.clearRect(0, 0, AW, AH); AX.globalCompositeOperation = "lighter";
    for (var k = 0; k < 2; k++) {
      for (var i = 0; i < AW; i++) {
        var u = i / AW;
        var y = AH * (.2 + .07 * k) + Math.sin(u * 3.6 + t * .1 + k * 2) * AH * .05 + (fbm(u * 2.4 + t * .035 + k * 9) - .5) * AH * .12;
        var h = AH * (.12 + .2 * fbm(u * 3.2 - t * .05 + k * 21));
        var a = (.2 + .8 * Math.pow(fbm(u * 16 + t * .18 + k * 5), 1.8)) * (k ? .55 : 1) * (.5 + .5 * Math.sin(u * 2.6 + t * .22 + k));
        AX.globalAlpha = Math.max(0, Math.min(1, a)); AX.drawImage(BANDES[k], 0, 0, 1, 200, i, y - h, 1, h * 1.1);
      }
    }
    AX.globalAlpha = 1; AX.globalCompositeOperation = "source-over";
    vx.globalAlpha = .55; vx.globalCompositeOperation = "lighter"; vx.drawImage(AUR, 0, 0, VW, VH); vx.globalCompositeOperation = "source-over";
    // montagnes en bas, givre dans les coins
    vx.globalAlpha = .42; vx.drawImage(MONTS.c, 0, VH - MONTS.h, VW, MONTS.h);
    vx.globalAlpha = 1; vx.drawImage(GIVRE, 0, 0, VW, VH);
    if (!calme && !document.hidden) vraf = requestAnimationFrame(dessinerVoile);
  }
  var vtimer = 0;
  addEventListener("resize", function () { clearTimeout(vtimer); vtimer = setTimeout(construire, 150); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !calme) { cancelAnimationFrame(vraf); vraf = requestAnimationFrame(dessinerVoile); } });
  construire();

  // ---------------------------------------------------------------- neige
  var cv = null, ctx = null, W = 0, H = 0, D = 1, flocons = [], raf = 0, actif = false;
  function creerFlocons() {
    var n = Math.round(Math.min(110, Math.max(35, W * H / 16000)));
    flocons = [];
    for (var i = 0; i < n; i++) {
      var gros = Math.random() < .07;
      flocons.push({ x: Math.random() * W, y: Math.random() * H, r: gros ? 2.4 + Math.random() * 2 : .6 + Math.random() * 1.5,
        v: gros ? .7 + Math.random() * .5 : .25 + Math.random() * .55, o: gros ? .18 + Math.random() * .12 : .25 + Math.random() * .4,
        ph: Math.random() * 7, gros: gros });
    }
  }
  // ---- grosse tempete de neige de temps en temps (1re apres 1 a 2 min, puis toutes les 3 a 5 min, environ 14 s)
  // apercu : ?tempete=1 -> 1re tempete apres 5 s, puis toutes les 40 s
  var apercuTempete = /[?&]tempete=1(&|$)/.test(location.search);
  var rafale = [], tDebut = 0, tProchaine = 0, DUREE = 14;
  function creerRafale() {
    var n = Math.round(Math.min(420, Math.max(160, W * H / 4500)));
    rafale = [];
    for (var i = 0; i < n; i++) rafale.push({ x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 2.2, v: 2 + Math.random() * 3, o: .35 + Math.random() * .45, ph: Math.random() * 7 });
  }
  function planifier(t, premiere) {
    tProchaine = t + (apercuTempete ? (premiere ? 5 : 40) : (premiere ? 60 + Math.random() * 60 : 180 + Math.random() * 120));
  }
  // force de la tempete (0 a 1) : monte en 3 s, tient, redescend en 4 s
  function forceTempete(t) {
    if (!tDebut) return 0;
    var e = t - tDebut;
    if (e >= DUREE) { tDebut = 0; planifier(t, false); return 0; }
    var monte = Math.min(1, e / 3), descend = Math.min(1, (DUREE - e) / 4);
    var f = Math.min(monte, descend);
    return f * f * (3 - 2 * f);
  }
  function taille() {
    if (!cv) return;
    D = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * D; cv.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0);
    creerFlocons();
    creerRafale();
  }
  function dessiner() {
    if (!actif) return;
    var t = performance.now() / 1000; // horloge de la page (pas l'heure de l'image : fiable partout)
    if (!tProchaine) planifier(t, true);
    if (!tDebut && t >= tProchaine) tDebut = t;
    var s = forceTempete(t);
    var vent = Math.sin(t * .2) * .35 + .15 + s * (5 + Math.sin(t * 1.7) * 1.5); // rafales de vent pendant la tempete
    ctx.clearRect(0, 0, W, H);
    // voile blanc de la tempete (leger : le texte reste lisible)
    if (s > 0) { ctx.fillStyle = "rgba(225,238,255," + (s * .09) + ")"; ctx.fillRect(0, 0, W, H); }
    for (var i = 0; i < flocons.length; i++) {
      var f = flocons[i];
      f.y += f.v * (1 + s * 1.5); f.x += vent * (f.gros ? 1.4 : 1) + Math.sin(t * .8 + f.ph) * .25;
      if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
      if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
      if (f.gros) {
        var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
        g.addColorStop(0, "rgba(235,244,255," + f.o + ")"); g.addColorStop(1, "rgba(235,244,255,0)");
        ctx.fillStyle = g; ctx.fillRect(f.x - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
      } else {
        ctx.fillStyle = "rgba(240,246,255," + f.o + ")";
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * .6, 0, 7); ctx.fill();
      }
    }
    // flocons de la tempete : de plus en plus nombreux, emportes par le vent (petites trainees)
    if (s > 0) {
      var n = Math.floor(rafale.length * s);
      ctx.lineCap = "round";
      for (var k = 0; k < n; k++) {
        var q = rafale[k];
        var vx = vent * (1.6 + q.r * .4), vy = q.v * (1 + s);
        q.x += vx; q.y += vy + Math.sin(t * 3 + q.ph) * .4;
        if (q.y > H + 10) { q.y = -10; q.x = Math.random() * W * 1.3 - W * .3; }
        if (q.x > W + 20) { q.x = -20; q.y = Math.random() * H; } else if (q.x < -20) q.x = W + 20;
        ctx.strokeStyle = "rgba(245,250,255," + (q.o * s) + ")";
        ctx.lineWidth = q.r;
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - vx * 2.2, q.y - vy * 1.2); ctx.stroke();
      }
    }
    raf = requestAnimationFrame(dessiner);
  }
  function demarrer() {
    if (calme || actif) return;
    if (!cv) {
      cv = document.createElement("canvas");
      cv.className = "hiver-neige";
      cv.setAttribute("aria-hidden", "true");
      document.body.appendChild(cv);
      ctx = cv.getContext("2d");
      addEventListener("resize", taille);
    }
    cv.style.display = "";
    taille();
    actif = true;
    raf = requestAnimationFrame(dessiner);
  }
  function arreter() {
    actif = false;
    cancelAnimationFrame(raf);
    if (cv) { ctx.clearRect(0, 0, W, H); cv.style.display = "none"; }
  }
  // onglet cache : la neige s'arrete (batterie des telephones)
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) arreter();
    else if (lire() !== "non") demarrer();
  });

  // lien « Neige : oui / non » en bas de page
  function lien() {
    var foot = document.querySelector("footer");
    if (!foot || calme) return;
    var p = document.createElement("div");
    p.style.marginTop = "6px";
    var b = document.createElement("button");
    b.className = "hiver-lien";
    function maj() { b.textContent = "Neige de la saison : " + (lire() === "non" ? "non" : "oui"); }
    b.addEventListener("click", function () {
      if (lire() === "non") { ecrire("oui"); demarrer(); } else { ecrire("non"); arreter(); }
      maj();
    });
    maj();
    p.appendChild(b);
    foot.appendChild(p);
  }

  if (lire() !== "non") demarrer();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lien); else lien();
})();
