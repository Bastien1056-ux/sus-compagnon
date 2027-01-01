/*
 * Sus Compagnon - code de la page (index.html).
 * Charge apres config.js, ranked.js (moteur Ranked partage) et rangs.js (emblemes).
 * Les donnees viennent de l'API Sus Launcher et sont remises au bon format par SusRanked.prepare avant tout affichage.
 */
(function () {
  "use strict";
  SusRangs.installer(); // emblemes des rangs (rangs.js)
  const C = { crew: "#58a6ff", modcrew: "#3dbe8b", solo: "#ffa31a", imp: "#ff4d5e", modimp: "#c42a4e", neutral: "#b8bed0", plain: "#cfd5e6", pink: "#ff6eb4" };
  const CAMPS = ["Coéquipier", "Imposteur", "Solo", "Neutre"];
  const MIN_TASK = 120; // temps pour finir ses taches : sous 2 min, ignore (partie de test a 2 taches)
  const IMP_MODS = SusRanked.IMP_MODS; // liste dans partage/ranked.js
  // Toutes les couleurs du jeu (nom tel que le jeu l'enregistre en francais, couleur exacte du jeu)
  const PALETTE = [["ROUGE", "#C61111"], ["BLEU", "#132ED2"], ["VERT", "#11802D"], ["ROSE", "#EE54BB"], ["ORANGE", "#F07D0D"],
    ["JAUNE", "#F6F657"], ["NOIR", "#3F474E"], ["BLANC", "#D7E1F1"], ["VIOLET", "#6B2FBC"], ["MARRON", "#71491E"],
    ["CYAN", "#38FFDD"], ["CITRON", "#50F039"], ["BORDEAUX", "#5F1D2E"], ["CHAIR", "#ECC0D3"], ["BANANE", "#F0E7A8"],
    ["GRIS", "#758593"], ["BRONZÉ", "#918877"], ["CORAIL", "#D76464"]];

  const campColor = c => c === "Imposteur" ? C.imp : c === "Solo" ? C.solo : c === "Neutre" ? C.neutral : C.crew;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const pct = (n, d) => d > 0 ? n / d : null;
  const fmtPct = v => v == null ? "–" : Math.round(v * 100) + " %";
  const fmtTime = s => s == null ? "–" : Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
  const fmtNum = v => v == null ? "–" : v.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const pl = (n, one, many) => n + " " + (n > 1 ? many : one);
  const cap = s => { s = String(s || "?"); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); };
  const fmtDate = iso => { const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); };
  const fmtDay = iso => { const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString("fr-FR"); };
  const inc = (o, k, n) => { o[k] = (o[k] || 0) + (n == null ? 1 : n); };
  const maxEntry = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0] || null;

  // Anciennes parties : role du mod de la partie precedente colle a un joueur -> nettoye par partage/ranked.js
  const clean = SusRanked.clean;

  function roleColor(j) {
    if (j.amoureux) return C.pink;
    if (j.roleMod) return j.camp === "Solo" ? C.solo : j.camp === "Imposteur" ? C.modimp : j.camp === "Neutre" ? C.neutral : C.modcrew;
    if (j.camp === "Imposteur") return j.infecte ? C.modimp : C.imp;
    return j.special ? (j.maire ? C.modcrew : C.crew) : C.plain;
  }
  function roleKey(j) { return j.roleMod || j.role || (j.camp === "Imposteur" ? "Imposteur" : "Coéquipier"); }
  function roleLabel(j) {
    const parts = [roleKey(j)];
    if (j.infecte) parts.push("Infecté");
    if (j.maire && j.roleMod !== "Maire") parts.push("Maire");
    if (j.amoureux) parts.push("♥ amoureux");
    return parts.join(" · ");
  }
  const modifText = j => j.modif ? ` <span class="muted small">· ${esc(j.modif)}</span>` : "";
  const taskTime = j => j.camp === "Coéquipier" && !j.infecte && j.taches && j.taches.finiesA != null && j.taches.finiesA >= MIN_TASK ? j.taches.finiesA : null;

  // ---------------------------------------------------------------- RANKED : saisons d'un mois, points par partie
  // Le calcul est dans partage/ranked.js (SusRanked), le meme que sur le serveur. Ici : seulement l'affichage.
  const { RANKS, PLACEMENT, WIN_PTS, LOSS_PTS, ENTRY_COST, LOSS_STREAK_FROM, NEG_RESETS,
          rankOf, seasonKey, streakMul, lossMul, t1Victim, badGame, gamePoints, rulesAt } = SusRanked;
  const badge = (r, extra, size) => `<span class="badge" style="--rc:${r.color}">${SusRangs.icone(r.name, size || 20)}${esc(r.name)}${extra || ""}</span>`;
  /** Avatar rond dans la couleur du joueur dans le jeu. */
  const avatar = (name, hex, cls) => `<span class="av ${cls || ""}" style="--pc:${esc(hex || "#888")}">${esc(String(name || "?").charAt(0).toUpperCase())}</span>`;
  /** Dernieres parties : V (victoire) / D (defaite). */
  const formHtml = list => `<span class="form">${list.map(w => `<span class="${w ? "w" : "l"}">${w ? "V" : "D"}</span>`).join("")}</span>`;
  /** Nom d'une saison : "Décembre 2026" (beta, un classement par mois), nom donne dans l'espace admin, ou "Intersaison". */
  const seasonName = key => SusRanked.seasonInfo(key).nom;
  /** Etiquette courte de la periode : nom de la saison admin, "Saison bêta" (mois d'avant la 1re saison) ou "Intersaison". */
  const seasonTag = key => { const i = SusRanked.seasonInfo(key); return i.type === "saison" ? i.nom : i.type === "mois" ? "Saison bêta" : "Intersaison"; };
  /** Ligne d'accroche : "Saison bêta · Décembre 2026", "Saison 1" ou "Intersaison". */
  const seasonKicker = key => SusRanked.seasonInfo(key).type === "mois" ? "Saison bêta · " + seasonName(key) : seasonTag(key);
  const pointsTip = gp => gp.detail.map(([t, v]) => `${t} ${v >= 0 ? "+" : ""}${v}`).concat(gp.mults.map(([t, m]) => `${t} ×${String(m).replace(".", ",")}`)).join(" · ");

  /** Resultats de toutes les saisons (voir SusRanked.computeAll) : RESULTS ("idPartie|uid"), SEASONS, RESET_LOG. */
  const RESULTS = new Map();
  let SEASONS = new Map();
  const RESET_LOG = new Map(); // uid -> [{ date, gain }] pour le resume personnel
  function computeAll(games) {
    const out = SusRanked.computeAll(games);
    RESULTS.clear(); for (const [k, v] of out.results) RESULTS.set(k, v);
    RESET_LOG.clear(); for (const [k, v] of out.resetLog) RESET_LOG.set(k, v);
    SEASONS = out.seasons;
  }
  const computeSeason = key => SusRanked.computeSeason(SEASONS, key);
  /** Cellule "points ranked" d'une partie : vide si la partie n'etait pas classee. */
  function pointsCell(g, j) {
    const gp = RESULTS.get(g.id + "|" + j.uid);
    if (!gp) return `<td class="muted" title="Partie non classée">–</td>`;
    return `<td class="${gp.total >= 0 ? "win" : "loss"}" title="${esc(pointsTip(gp))}">${gp.total >= 0 ? "+" : ""}${gp.total}</td>`;
  }

  // ---------------------------------------------------------------- calculs
  function newStats() {
    const s = { games: 0, wins: 0, kills: 0, impKills: 0, camps: {}, taskTimes: [], vp: 0, vg: 0, skips: 0, votesAll: 0,
                d1: 0, d2: 0, sab: [], alive: 0, aliveDen: 0, jt: 0, jo: 0 };
    for (const c of CAMPS) s.camps[c] = { g: 0, w: 0 };
    return s;
  }
  function addStats(s, j) {
    s.games++; if (j.gagne) s.wins++;
    const camp = s.camps[j.camp] || (s.camps[j.camp] = { g: 0, w: 0 });
    camp.g++; if (j.gagne) camp.w++;
    s.kills += j.kills || 0;
    if (j.camp === "Imposteur") s.impKills += j.kills || 0;
    if (j.camp === "Coéquipier" && !j.infecte) {
      if (j.votes) { s.vp += j.votes.joueurs || 0; s.vg += j.votes.bons || 0; }
      if (j.sabotages && j.sabotages.vus > 0) s.sab.push(j.sabotages.repares / j.sabotages.vus);
    }
    const t = taskTime(j); if (t != null) s.taskTimes.push(t);
    if (j.votes) { s.skips += j.votes.passer || 0; s.votesAll += (j.votes.joueurs || 0) + (j.votes.passer || 0); }
    if (j.mort) { if (j.mort.tour === 1) s.d1++; else if (j.mort.tour === 2) s.d2++; }
    if (!j.deco) { s.aliveDen++; if (!j.mort) s.alive++; }
    if (j.juge) { s.jt += j.juge.essais || 0; s.jo += j.juge.reussis || 0; }
  }
  function finishStats(s) {
    const ig = s.camps["Imposteur"].g;
    return Object.assign(s, {
      winPct: pct(s.wins, s.games),
      crewPct: pct(s.camps["Coéquipier"].w, s.camps["Coéquipier"].g),
      impPct: pct(s.camps["Imposteur"].w, ig),
      soloPct: pct(s.camps["Solo"].w, s.camps["Solo"].g),
      neutralPct: pct(s.camps["Neutre"].w, s.camps["Neutre"].g),
      votePct: pct(s.vg, s.vp), skipPct: pct(s.skips, s.votesAll), judgePct: pct(s.jo, s.jt),
      d1Pct: pct(s.d1, s.games), d2Pct: pct(s.d2, s.games), alivePct: pct(s.alive, s.aliveDen),
      sabPct: s.sab.length ? avg(s.sab) : null, impKPG: ig ? s.impKills / ig : null,
      taskAvg: avg(s.taskTimes), taskBest: s.taskTimes.length ? Math.min(...s.taskTimes) : null,
    });
  }

  const prepare = SusRanked.prepare; // tri par date + nettoyage (partage/ranked.js)

  function build(games) {
    const P = new Map(), roles = new Map(), maps = new Map(), colors = new Map(), mods = new Map();
    const campWins = { crew: 0, imp: 0, solo: 0 }, judgeAll = { t: 0, ok: 0 }, couples = { games: 0, wins: 0 };
    for (const [name, hex] of PALETTE) colors.set(hex, Object.assign(newStats(), { name: cap(name), hex }));

    for (const g of games) {
      if (campWins[g.camp] != null) campWins[g.camp]++;
      const m = maps.get(g.carte) || { n: 0, crew: 0, imp: 0, solo: 0, duree: [] };
      m.n++; if (m[g.camp] != null) m[g.camp]++; m.duree.push(g.duree || 0); maps.set(g.carte, m);
      let firstT = null;
      for (const j of g.joueurs) if (j.mort && j.mort.t != null && (firstT == null || j.mort.t < firstT)) firstT = j.mort.t;
      const imps = g.joueurs.filter(j => j.camp === "Imposteur" && !j.infecte);
      const lovers = g.joueurs.filter(j => j.amoureux);
      if (lovers.length) { couples.games++; if (lovers.some(j => j.gagne)) couples.wins++; }

      for (const j of g.joueurs) {
        let p = P.get(j.uid);
        if (!p) {
          p = Object.assign(newStats(), { uid: j.uid, name: j.nom, names: {}, colors: {}, withRole: 0, roles: {},
                killed: 0, ejected: 0, first: 0, survT: [], survR: [], v2: 0, reports: 0, buttons: 0,
                killedBy: {}, victims: {}, duos: {}, maps: {}, mods: {}, lover: 0, loverWins: 0, bestKills: null, history: [] });
          P.set(j.uid, p);
        }
        p.name = j.nom;
        inc(p.names, j.nom);
        const col = p.colors[j.couleur] || (p.colors[j.couleur] = { n: 0, hex: j.hex });
        col.n++; col.hex = j.hex;
        addStats(p, j);
        if (j.mort) {
          if (j.mort.cause === "tué") p.killed++; else if (j.mort.cause === "éjecté") p.ejected++;
          if (j.mort.t === firstT) p.first++;
        }
        if (!j.deco) {
          const t = j.mort ? j.mort.t : g.duree;
          if (t != null) { p.survT.push(t); if (g.duree > 0) p.survR.push(Math.min(1, t / g.duree)); }
        }
        if ((g.v || 1) >= 2) { p.v2++; p.reports += j.signalements || 0; p.buttons += j.urgences || 0; }
        if (j.special) p.withRole++;
        if (j.amoureux) { p.lover++; if (j.gagne) p.loverWins++; }
        if (j.modif) {
          const pm = p.mods[j.modif] || (p.mods[j.modif] = { n: 0, w: 0 }); pm.n++; if (j.gagne) pm.w++;
          const gm = mods.get(j.modif) || { n: 0, w: 0, kills: 0 }; gm.n++; if (j.gagne) gm.w++; gm.kills += j.kills || 0; mods.set(j.modif, gm);
        }
        if ((j.kills || 0) > 0 && (!p.bestKills || j.kills > p.bestKills.n)) p.bestKills = { n: j.kills, date: g.date };
        const mp = p.maps[g.carte] || (p.maps[g.carte] = { g: 0, w: 0 }); mp.g++; if (j.gagne) mp.w++;
        if (j.camp === "Imposteur" && !j.infecte)
          for (const o of imps) if (o.uid !== j.uid) { const d = p.duos[o.uid] || (p.duos[o.uid] = { g: 0, w: 0 }); d.g++; if (j.gagne) d.w++; }
        const rk = roleLabel(j);
        const pr = p.roles[rk] || (p.roles[rk] = Object.assign(newStats(), { color: roleColor(j) }));
        addStats(pr, j);
        p.history.push({ g, j });

        const hex = String(j.hex || "").toUpperCase();
        if (!colors.has(hex)) colors.set(hex, Object.assign(newStats(), { name: cap(j.couleur), hex: j.hex || "#888" }));
        addStats(colors.get(hex), j);

        const keys = [];
        if (j.special && (j.roleMod || j.role)) keys.push([roleKey(j), j.amoureux ? (j.roleMod ? (j.camp === "Solo" ? C.solo : j.camp === "Neutre" ? C.neutral : j.camp === "Imposteur" ? C.modimp : C.modcrew) : C.crew) : roleColor(j), j.camp]);
        if (j.maire && j.roleMod !== "Maire") keys.push(["Maire", C.modcrew, "Coéquipier"]);
        if (j.infecte) keys.push(["Infecté", C.modimp, "Imposteur"]);
        for (const [k, color, cp] of keys) {
          const r = roles.get(k) || { n: 0, w: 0, color, camp: cp, kills: 0 };
          r.n++; if (j.gagne) r.w++; r.kills += j.kills || 0; roles.set(k, r);
        }
        if (j.juge) { judgeAll.t += j.juge.essais || 0; judgeAll.ok += j.juge.reussis || 0; }
      }
    }
    for (const g of games)
      for (const j of g.joueurs) {
        if (!j.mort || !j.mort.par || j.mort.par === j.uid) continue;
        const victim = P.get(j.uid), killer = P.get(j.mort.par);
        if (victim) inc(victim.killedBy, j.mort.par);
        if (killer) inc(killer.victims, j.uid);
      }

    const players = [...P.values()].map(p => {
      finishStats(p);
      const fav = Object.entries(p.colors).sort((a, b) => b[1].n - a[1].n)[0];
      let cur = 0, curLoss = 0, best = 0, run = 0;
      for (const { j } of p.history) { if (j.gagne) { run++; best = Math.max(best, run); } else run = 0; }
      for (let i = p.history.length - 1; i >= 0 && p.history[i].j.gagne; i--) cur++;
      if (!cur) for (let i = p.history.length - 1; i >= 0 && !p.history[i].j.gagne; i--) curLoss++;
      const mapList = Object.entries(p.maps);
      const favMap = mapList.slice().sort((a, b) => b[1].g - a[1].g)[0];
      const bestMap = mapList.filter(([, m]) => m.g >= 2).sort((a, b) => (b[1].w / b[1].g - a[1].w / a[1].g) || b[1].g - a[1].g)[0];
      const duo = Object.entries(p.duos).sort((a, b) => (b[1].w - a[1].w) || (b[1].w / b[1].g - a[1].w / a[1].g) || b[1].g - a[1].g)[0];
      for (const r of Object.values(p.roles)) finishStats(r);
      return Object.assign(p, {
        fav: fav ? { name: cap(fav[0]), hex: fav[1].hex, n: fav[1].n } : { name: "?", hex: "#888", n: 0 },
        firstPct: pct(p.first, p.games), rolePct: pct(p.withRole, p.games),
        survAvg: avg(p.survT), survRatio: avg(p.survR),
        streak: { cur, curLoss, best },
        favMap: favMap ? { name: favMap[0], g: favMap[1].g } : null,
        bestMap: bestMap ? { name: bestMap[0], g: bestMap[1].g, w: bestMap[1].w } : null,
        nemesis: maxEntry(p.killedBy), victim: maxEntry(p.victims),
        duo: duo ? { uid: duo[0], g: duo[1].g, w: duo[1].w } : null,
      });
    });
    const byUid = new Map(players.map(p => [p.uid, p]));
    const colorList = [...colors.values()].map(finishStats);
    return { games, players, byUid, roles, maps, campWins, colors: colorList, judgeAll, mods, couples };
  }

  // ---------------------------------------------------------------- tableaux triables
  function sortRows(rows, cols, st) {
    const col = cols.find(c => c.k === st.key) || cols[1];
    return rows.slice().sort((a, b) => {
      const va = col.v(a), vb = col.v(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      const r = va < vb ? -1 : va > vb ? 1 : 0;
      return st.asc ? r : -r;
    });
  }
  function tableHtml(id, cols, rows, st, rowAttr) {
    return `<div class="scroll"><table id="${id}"><thead><tr>${cols.map(c =>
      `<th data-k="${c.k}" title="${esc(c.tip || "")}" class="${c.k === st.key ? "sorted" + (st.asc ? " asc" : "") : ""}">${c.t}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r => `<tr${rowAttr ? rowAttr(r) : ""}>${cols.map(c => `<td>${c.d(r)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function bindSort(id, cols, st, rerender) {
    document.querySelectorAll(`#${id} th`).forEach(th => th.addEventListener("click", () => {
      const k = th.dataset.k, col = cols.find(c => c.k === k);
      if (st.key === k) st.asc = !st.asc; else { st.key = k; st.asc = !!col.asc; }
      rerender();
    }));
  }
  // Vues de colonnes (2.0.2 : tableaux plus epures ; toutes les colonnes restent accessibles par les vues)
  function viewSeg(id, views, cur) {
    return `<div class="seg" id="${id}">${Object.entries(views).map(([k, v]) =>
      `<button data-v="${k}" class="${k === cur ? "on" : ""}">${esc(v.t)}</button>`).join("")}</div>`;
  }
  function colsFor(cols, views, cur) {
    const keep = new Set(["name", "games"].concat((views[cur] || Object.values(views)[0]).k));
    return cols.filter(c => keep.has(c.k));
  }
  function bindSeg(id, onPick) {
    const el = document.getElementById(id);
    if (el) el.querySelectorAll("button").forEach(b => b.addEventListener("click", () => onPick(b.dataset.v)));
  }
  const withN = (v, n) => fmtPct(v) + (n ? ` <span class="muted">(${n})</span>` : "");
  const nameOf = uid => { const p = S.byUid.get(uid); return p ? p.name : "?"; };
  const who = uid => { const p = S.byUid.get(uid); return p ? `<span class="dot" style="background:${esc(p.fav.hex)}"></span>${nomJ(uid, p.name)}` : "?"; };

  // ---------------------------------------------------------------- onglet Joueurs
  let S = null, ALL = [], tab = "accueil", search = "", minGames = 0, minRank = 3, period = "mois", seasonSel = null;
  const PS = { key: "games", asc: false }, CS = { key: "games", asc: false };
  const main = document.getElementById("main");
  const head = document.getElementById("pagehead"); // titre de la page + sous-onglets (voir renderHead)
  const SEASON_CACHE = new Map();
  const seasonFor = key => { if (!SEASON_CACHE.has(key)) SEASON_CACHE.set(key, computeSeason(key)); return SEASON_CACHE.get(key); };
  const currentSeason = () => seasonKey(new Date().toISOString());

  const COLS = [
    { k: "name", t: "Joueur", v: p => p.name.toLowerCase(), d: p => `<span class="dot" style="background:${esc(p.fav.hex)}"></span>${nomJ(p.uid, p.name)}`, asc: true },
    { k: "games", t: "Parties", v: p => p.games, d: p => p.games },
    { k: "winPct", t: "Victoires", v: p => p.winPct, d: p => fmtPct(p.winPct), tip: "Victoires / parties" },
    { k: "crewPct", t: "Victoires coéq.", v: p => p.crewPct, d: p => withN(p.crewPct, p.camps["Coéquipier"].g), tip: "Victoires en coéquipier (nombre de parties)" },
    { k: "impPct", t: "Victoires impo", v: p => p.impPct, d: p => withN(p.impPct, p.camps["Imposteur"].g), tip: "Victoires en imposteur, infecté compris (nombre de parties)" },
    { k: "soloPct", t: "Victoires solo", v: p => p.soloPct, d: p => withN(p.soloPct, p.camps["Solo"].g), tip: "Victoires avec un rôle solo (nombre de parties)" },
    { k: "neutralPct", t: "Victoires neutre", v: p => p.neutralPct, d: p => withN(p.neutralPct, p.camps["Neutre"].g), tip: "Victoires avec un rôle neutre (nombre de parties)" },
    { k: "kills", t: "Kills", v: p => p.kills, d: p => p.kills },
    { k: "votePct", t: "Bons votes", v: p => p.votePct, d: p => fmtPct(p.votePct), tip: "Votes sur un imposteur / votes sur un joueur (en coéquipier, sans « passer »)" },
    { k: "judgePct", t: "Juge réussi", v: p => p.judgePct, d: p => p.jt ? withN(p.judgePct, p.jt) : "–", tip: "Jugements réussis / jugements (nombre)" },
    { k: "alivePct", t: "Fini vivant", v: p => p.alivePct, d: p => fmtPct(p.alivePct), tip: "Parties finies vivant" },
    { k: "d1Pct", t: "Mort T1", v: p => p.d1Pct, d: p => fmtPct(p.d1Pct), tip: "Parties où il est mort avant la 1re réunion (tué) ou éjecté à la 1re" },
    { k: "d2Pct", t: "Mort T2", v: p => p.d2Pct, d: p => fmtPct(p.d2Pct), tip: "Parties où il est mort pendant la 2e manche" },
    { k: "sabPct", t: "Sabotages réparés", v: p => p.sabPct, d: p => fmtPct(p.sabPct), tip: "Moyenne par partie : sabotages qu'il a aidé à réparer / sabotages vus vivant (en coéquipier)" },
    { k: "rolePct", t: "Avec rôle", v: p => p.rolePct, d: p => fmtPct(p.rolePct), tip: "Parties avec un rôle spécial (du jeu ou du mod)" },
    { k: "taskAvg", t: "Tâches (moy.)", v: p => p.taskAvg, d: p => fmtTime(p.taskAvg), tip: "Temps moyen pour finir toutes ses tâches (les temps sous 2 min ne comptent pas)", asc: true },
    { k: "taskBest", t: "Record tâches", v: p => p.taskBest, d: p => fmtTime(p.taskBest), tip: "Meilleur temps pour finir toutes ses tâches (les temps sous 2 min ne comptent pas)", asc: true },
  ];

  const PVIEWS = {
    essentiel: { t: "Essentiel", k: ["winPct", "kills", "votePct", "alivePct", "taskBest"] },
    camps: { t: "Camps", k: ["winPct", "crewPct", "impPct", "soloPct", "neutralPct", "rolePct"] },
    survie: { t: "Survie", k: ["alivePct", "d1Pct", "d2Pct"] },
    votes: { t: "Votes et Juge", k: ["votePct", "judgePct"] },
    taches: { t: "Tâches et sabotages", k: ["taskAvg", "taskBest", "sabPct"] },
  };
  let pview = "essentiel";

  function renderPlayers() {
    const g = S.games.length, cw = S.campWins;
    const cols = colsFor(COLS, PVIEWS, pview);
    let html = `<div class="kpis">
      <div class="kpi"><b>${g}</b><span>parties</span></div>
      <div class="kpi"><b>${S.players.length}</b><span>joueurs</span></div>
      <div class="kpi"><b style="color:${C.crew}">${fmtPct(pct(cw.crew, g))}</b><span>victoires des coéquipiers</span></div>
      <div class="kpi"><b style="color:${C.imp}">${fmtPct(pct(cw.imp, g))}</b><span>victoires des imposteurs</span></div>
      <div class="kpi"><b style="color:${C.solo}">${fmtPct(pct(cw.solo, g))}</b><span>victoires solo (et couple)</span></div>
    </div>
    <div class="tools">
      <input id="q" type="search" placeholder="Chercher un pseudo" value="${esc(search)}">
      <select id="min">
        ${[0, 3, 5, 10, 20].map(n => `<option value="${n}" ${n === minGames ? "selected" : ""}>${n ? n + " parties ou plus" : "Tous les joueurs"}</option>`).join("")}
      </select>
      ${viewSeg("pview", PVIEWS, pview)}
    </div>`;
    const list = S.players.filter(p => p.games >= minGames && (!search || p.name.toLowerCase().includes(search) ||
                                       Object.keys(p.names).some(n => n.toLowerCase().includes(search))));
    if (!list.length) html += `<div class="empty">Aucun joueur ne correspond.</div>`;
    else html += tableHtml("ptable", cols, sortRows(list, COLS, PS), PS, p => ` class="click" data-uid="${esc(p.uid)}"`)
      + `<div class="note-line">Toutes les parties (classées et amicales). Clique sur un joueur pour sa fiche, sur une colonne pour trier.</div>`;
    main.innerHTML = html;
    const q = document.getElementById("q");
    q.addEventListener("input", () => { search = q.value.trim().toLowerCase(); const pos = q.selectionStart; renderPlayers(); const q2 = document.getElementById("q"); q2.focus(); q2.setSelectionRange(pos, pos); });
    document.getElementById("min").addEventListener("change", e => { minGames = +e.target.value; renderPlayers(); });
    bindSeg("pview", v => {
      pview = v;
      if (!colsFor(COLS, PVIEWS, pview).some(c => c.k === PS.key)) { PS.key = "games"; PS.asc = false; }
      renderPlayers();
    });
    bindSort("ptable", cols, PS, renderPlayers);
    bindOpen(main);
  }
  function bindOpen(root, open) {
    root.querySelectorAll("[data-uid]").forEach(el => el.addEventListener("click", () => (open || openPlayer)(el.dataset.uid)));
  }

  function barRow(label, color, w, g, extra) {
    const v = pct(w, g);
    return `<div class="row"><span><span class="dot" style="background:${color}"></span>${esc(label)}</span>
      <span>${fmtPct(v)} <span class="muted">· ${w}/${g}${extra || ""}</span></span></div>
      <div class="bar"><i style="width:${v == null ? 0 : Math.round(v * 100)}%;background:${color}"></i></div>`;
  }
  const tile = (value, label) => `<div class="tile"><b title="${esc(String(value).replace(/<[^>]*>/g, ""))}">${value}</b><span>${label}</span></div>`;
  function mortText(j) {
    if (!j.mort) return j.deco ? "déco" : "vivant";
    const by = j.mort.par && j.mort.par !== j.uid ? " par " + esc(nameOf(j.mort.par)) : "";
    return "T" + j.mort.tour + " (" + esc(j.mort.cause) + by + ")";
  }
  function judgeText(j) {
    if (!j.juge || !j.juge.essais) return "";
    const t = j.juge.essais === 1 ? (j.juge.reussis ? "jugement réussi" : "jugement raté") : `${j.juge.reussis}/${j.juge.essais} jugements réussis`;
    return ` <span class="${j.juge.reussis ? "win" : "loss"} small">· ${t}</span>`;
  }
  const tasksText = j => j.camp === "Imposteur" ? "–" : (j.taches ? j.taches.faites + "/" + j.taches.total + (j.taches.finiesA != null ? " · " + fmtTime(j.taches.finiesA) : "") : "–");

  // ---------------------------------------------------------------- resume ranked personnel (10 dernieres parties classees)
  const signed = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v);
  const fmtMul = m => "×" + String(m).replace(".", ",");
  const chip = (text, cls) => `<span class="chip ${cls || ""}">${esc(text)}</span>`;
  function rankedRecap(p) {
    const items = p.history.filter(h => RESULTS.has(h.g.id + "|" + p.uid)).slice(-10)
      .map(h => ({ date: h.g.date, g: h.g, j: h.j, gp: RESULTS.get(h.g.id + "|" + p.uid) }));
    if (!items.length) return `<div class="muted">Aucune partie classée pour l'instant : les points apparaîtront ici après sa première partie classée.</div>`;
    const from = items[0].date;
    const resets = (RESET_LOG.get(p.uid) || []).filter(r => r.date >= from).map(r => ({ date: r.date, reset: r.gain }));
    const totals = items.map(x => x.gp.total);
    const won = totals.filter(t => t > 0).reduce((s, t) => s + t, 0), lost = totals.filter(t => t < 0).reduce((s, t) => s + t, 0);
    const wins = items.filter(x => x.j.gagne).length;
    const sum = totals.reduce((s, t) => s + t, 0);
    const cls = v => v > 0 ? "win" : v < 0 ? "loss" : "num";
    const tiles = `<div class="tiles">
      ${tile(`<span class="${cls(sum)}">${signed(sum)}</span>`, `bilan sur ${pl(items.length, "partie classée", "parties classées")}`)}
      ${tile(`<span class="${cls(won)}">${signed(won)}</span>`, "points gagnés")}${tile(`<span class="${cls(lost)}">${signed(lost)}</span>`, "points perdus")}
      ${tile(`${wins} / ${items.length - wins}`, "victoires / défaites")}
      ${tile(`<span class="${cls(Math.max(...totals))}">${signed(Math.max(...totals))}</span>`, "meilleure partie")}
      ${tile(`<span class="${cls(Math.min(...totals))}">${signed(Math.min(...totals))}</span>`, "pire partie")}</div>`;
    const rows = items.concat(resets).sort((a, b) => (a.date < b.date ? 1 : -1)).map(x => {
      if (x.reset != null) return `<div class="pg reset"><div class="pg-head"><span>${esc(fmtDate(x.date))}</span><span>Remise à 0 des points négatifs (décision du host)</span><span class="tot win">${signed(x.reset)}</span></div></div>`;
      const { g, j, gp } = x;
      const sub = gp.detail.reduce((s, d) => s + d[1], 0);
      const chips = gp.detail.map(([t, v]) => chip(`${t} ${signed(v)}`, cls(v)))
        .concat(gp.mults.length ? [chip(`Sous-total ${signed(sub)}`, "")].concat(gp.mults.map(([t, m]) => chip(`${t} ${fmtMul(m)}`, "mul"))) : []);
      return `<div class="pg"><div class="pg-head">
          <span class="muted">${esc(fmtDate(g.date))}</span><span>${esc(g.carte || "")}</span>
          <span style="color:${roleColor(j)}">${esc(roleLabel(j))}</span>
          <span class="${j.gagne ? "win" : "loss"}">${j.gagne ? "Victoire" : "Défaite"}</span>
          <span class="tot ${cls(gp.total)}">${signed(gp.total)}</span>
          <span class="muted small">→ ${gp.after} pts</span></div>
        <div class="pg-chips">${chips.join("")}</div></div>`;
    }).join("");
    return tiles + `<div class="pts-list">${rows}</div>`;
  }

  // ---------------------------------------------------------------- fiche joueur (toutes les parties, sans le ranked)
  const SHEET_TABS = { resume: { t: "Résumé" }, details: { t: "Stats détaillées" }, roles: { t: "Rôles et cartes" }, parties: { t: "Dernières parties" } };

  // ---------------------------------------------------------------- 1.0 : succes de la saison 1 (partage/succes.js)
  // Visibles sur le profil des joueurs LIES (et dans « Mon joueur »). ?succes=apercu : calcul sur toutes les parties (avant la saison).
  const SUCCES_APERCU = /[?&]succes=apercu(&|$)/.test(location.search);
  const succesDe = uid => window.SusSucces ? SusSucces.calculer(ALL, uid, SUCCES_APERCU ? { tout: true } : undefined) : [];
  // 27/12 (utilisateur) : rien avant le 1er janvier (la liste cite les nouveaux roles, gardes secrets jusqu'a la sortie)
  const succesOuverts = () => !!window.SusSucces && (SUCCES_APERCU || SusSucces.jourParis(new Date()) >= SusSucces.SAISON.debut);
  const succesVisibles = uid => succesOuverts() && (LIES.has(uid) || SUCCES_APERCU);
  function succesResume(list) {
    const parR = SusSucces.RARETES.map(r => { const l = list.filter(a => a.rarete === r.id); return `<span class="sc-pill" style="--rc:${r.couleur}">${esc(r.nom)} ${l.filter(a => a.fait).length}/${l.length}</span>`; }).join("");
    return `<div class="sc-resume"><div class="sc-total"><b>${list.filter(a => a.fait).length}</b><span>/ ${list.length} succès</span></div><div class="sc-pills">${parR}</div></div>`;
  }
  function succesHtml(uid) {
    const list = succesDe(uid);
    const avant = !SUCCES_APERCU && SusSucces.jourParis(new Date()) < SusSucces.SAISON.debut;
    const fini = SusSucces.jourParis(new Date()) > SusSucces.SAISON.fin;
    const note = SUCCES_APERCU ? "Aperçu : calculé sur toutes les parties enregistrées (pendant la saison, seules les parties de janvier comptent)."
      : avant ? "Les succès de la Saison 1 se débloquent du 1er au 31 janvier, en partie classée comme en amicale. Rendez-vous le 1er janvier !"
      : fini ? "La Saison 1 est terminée : les succès ne se débloquent plus. Ceux qui sont gagnés restent en souvenir."
      : "Saison 1 · Grand Froid : du 1er au 31 janvier, en partie classée comme en amicale. Les succès se calculent tout seuls à partir des parties.";
    const recomp = a => a.rarete === "epique" ? "Titre « " + a.titre + " »" : a.id === "maitre-du-grand-froid" ? "Bannière exclusive + titre unique" : a.rarete === "legendaire" ? "Bannière animée exclusive" : "";
    return `${succesResume(list)}<div class="note-line" style="margin-top:8px">${esc(note)}</div>
      ${SusSucces.RARETES.map(r => `<h3 style="color:${r.couleur}">${esc(r.nom)}s</h3><div class="sc-grid">${list.filter(a => a.rarete === r.id).map(a => {
        const pct = Math.round(100 * a.valeur / Math.max(1, a.objectif));
        return `<div class="sc-card${a.fait ? " fait" : ""}" style="--rc:${r.couleur}">
          <div class="sc-top"><span class="sc-ico" aria-hidden="true">${a.fait ? "✦" : "❄"}</span><b>${esc(a.nom)}</b></div>
          <div class="sc-txt">${esc(a.texte)}</div>
          ${recomp(a) ? `<div class="sc-rec">Récompense : ${esc(recomp(a))}</div>` : ""}
          <div class="sc-bar"><i style="width:${pct}%"></i></div>
          <div class="sc-val">${a.fait ? "Débloqué" : `${a.valeur} / ${a.objectif}`}</div></div>`;
      }).join("")}</div>`).join("")}`;
  }
  // ---------------------------------------------------------------- 1.0 : bannieres de profil de la saison 1 (partage/bannieres.js)
  // Tout le monde peut en avoir une : Aurore (une partie de la saison), rang final et champions (fin de saison), legendaires
  // (succes, joueurs lies). Les joueurs lies la choisissent dans « Mon joueur » ; sinon, la plus rare s'affiche toute seule.
  // ?bannieres=apercu : comme si la saison etait finie, sur les parties et le classement actuels (pour tester avant janvier).
  const BAN_APERCU = /[?&]bannieres=apercu(&|$)/.test(location.search);
  let BANNIERES = {}; // uid -> banniere choisie (joueurs lies), venue de /donnees
  let banInst = null, banJeton = 0;
  function banStop() { banJeton++; if (banInst) { try { banInst.detruire(); } catch (e) { /* deja retiree */ } banInst = null; } }
  function bannieresDe(uid) {
    const p = S && S.byUid.get(uid);
    if (!window.SusBannieres || !window.SusSucces || !p) return new Set();
    const B = SusBannieres;
    const fini = BAN_APERCU || SusSucces.jourParis(new Date()) > B.SAISON.fin;
    const cle = BAN_APERCU ? currentSeason() : seasonKey(B.SAISON.milieu);
    return B.debloquees({
      uid,
      joue: p.history.some(h => BAN_APERCU || SusSucces.dansSaison(h.g)),
      lie: LIES.has(uid) || BAN_APERCU, jour: BAN_APERCU ? B.SAISON.fin : SusSucces.jourParis(new Date()),
      succes: LIES.has(uid) || BAN_APERCU ? SusSucces.calculer(ALL, uid, BAN_APERCU ? { tout: true } : undefined) : null,
      final: fini ? B.finalDe(seasonFor(cle), uid) : null,
      saisonFinie: fini,
    });
  }
  const banAffichee = uid => window.SusBannieres ? SusBannieres.choisir(bannieresDe(uid), BANNIERES[uid]) : null;
  /** Textes poses sur la banniere : pseudo, titre equipe, rang de la saison en cours, rang de la saison passee. */
  function banOpts(uid) {
    const p = S.byUid.get(uid), cur = currentSeason();
    const sp = seasonFor(cur).find(x => x.uid === uid);
    const avant = [...SEASONS.keys()].filter(k => k < cur && ["saison", "mois"].includes(SusRanked.seasonInfo(k).type)).sort();
    const kp = avant[avant.length - 1];
    const pp = kp ? seasonFor(kp).find(x => x.uid === uid && x.placed) : null;
    return {
      pseudo: p ? p.name : "?", titre: TITRES[uid] || "", couleur: p ? p.fav.hex : "#888",
      couleurPseudo: COULEURS_P[uid] || null, titreObj: titreObj(uid), // 1.0 : habillage du pseudo et badge du titre
      rang: sp && sp.placed ? { nom: sp.rank.name, pts: sp.pts + " pts" } : null,
      passe: pp ? { saison: SusRanked.seasonInfo(kp).type === "mois" ? "Bêta" : SusRanked.seasonInfo(kp).nom, nom: pp.rank.name } : null,
    };
  }
  /** 1.0 : sur la banniere, pseudo aux couleurs de son rang (anime pour Maitre et plus) et titre en badge. */
  function habillerBanniere(el, opts) {
    if (!window.SusPseudos || !opts) return;
    const ps = el.querySelector(".sb1-pseudo"), tt = el.querySelector(".sb1-titre");
    if (ps && opts.couleurPseudo) SusPseudos.habiller(ps, opts.pseudo, opts.couleurPseudo);
    if (tt && opts.titreObj) { tt.classList.add("sb1-titre-badge"); tt.innerHTML = SusPseudos.badgeTitre(opts.titreObj, "m"); }
  }
  async function banMonter(el, id, opts) {
    banStop();
    const jeton = banJeton;
    try {
      const inst = await SusBannieres.monter(el, id, opts);
      if (jeton !== banJeton) { if (inst) inst.detruire(); return; }
      banInst = inst;
      habillerBanniere(el, opts);
    } catch (e) { console.warn("bannière :", e.message); el.innerHTML = `<div class="ban-err">Bannière indisponible pour le moment.</div>`; }
  }

  // 31/12 : bannieres en FOND du podium (animees) et des lignes du classement (image fixe, calculee une fois par banniere).
  let fondsInst = [];
  function fondsStop() { for (const i of fondsInst) { try { i.detruire(); } catch (e) { /* deja retiree */ } } fondsInst = []; }
  const FONDS_IMG = new Map(); // "id|rang" -> Promise<url d'image | null>
  function fondImage(id, rang) {
    const cle = id + "|" + (rang || "");
    if (FONDS_IMG.has(cle)) return FONDS_IMG.get(cle);
    const pr = (async () => {
      const hote = document.createElement("div");
      hote.style.cssText = "position:fixed;left:-12000px;top:0;width:920px;pointer-events:none";
      hote.setAttribute("aria-hidden", "true");
      document.body.appendChild(hote);
      try {
        const inst = await SusBannieres.monter(hote, id, { pseudo: "", titre: "", rang: rang ? { nom: rang, pts: "" } : null, fixe: true });
        await new Promise(r => setTimeout(r, 2700)); // images de la scene chargees (le moteur redessine a 250 / 900 / 2500 ms)
        const cv = hote.querySelector("canvas"), url = cv ? cv.toDataURL("image/jpeg", .82) : null;
        if (inst) inst.detruire();
        return url;
      } catch (e) { return null; } finally { hote.remove(); }
    })();
    FONDS_IMG.set(cle, pr);
    return pr;
  }
  /** Podium : banniere animee derriere chaque carte ; classement : bandeau fixe dans la ligne. */
  function poserFonds(racine) {
    fondsStop();
    if (!window.SusBannieres || !racine) return;
    racine.querySelectorAll(".pod[data-uid]").forEach(async el => {
      const uid = el.dataset.uid, id = banAffichee(uid); if (!id) return;
      const zone = document.createElement("div"); zone.className = "pod-ban"; zone.setAttribute("aria-hidden", "true");
      el.prepend(zone); el.classList.add("has-ban");
      try { const o = banOpts(uid); const inst = await SusBannieres.monter(zone, id, Object.assign({}, o, { titre: "", titreObj: null })); if (inst) fondsInst.push(inst); }
      catch (e) { zone.remove(); el.classList.remove("has-ban"); }
    });
    racine.querySelectorAll(".ranktable tr[data-uid]").forEach(tr => {
      const uid = tr.dataset.uid, id = banAffichee(uid); if (!id) return;
      const o = banOpts(uid);
      fondImage(id, o.rang ? o.rang.nom : null).then(url => { if (!url || !tr.isConnected) return; tr.style.setProperty("--ban", `url("${url}")`); tr.classList.add("ban-ligne"); calerLigne(tr); });
    });
    racine.querySelectorAll(".top-line[data-uid]").forEach(el => { // top 5 de l'accueil
      const uid = el.dataset.uid, id = banAffichee(uid); if (!id) return;
      const o = banOpts(uid);
      fondImage(id, o.rang ? o.rang.nom : null).then(url => { if (!url || !el.isConnected) return; el.style.setProperty("--ban", `url("${url}")`); el.classList.add("ban-ligne"); });
    });
    // le fond d'une ligne de tableau se peint case par case : chaque case recoit la meme image, decalee de sa position
    const table = racine.querySelector(".ranktable");
    if (table && window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!table.isConnected) return ro.disconnect(); table.querySelectorAll("tr.ban-ligne").forEach(calerLigne); }); ro.observe(table); }
  }
  function calerLigne(tr) {
    tr.style.setProperty("--bw", tr.offsetWidth + "px");
    for (const td of tr.cells) td.style.setProperty("--bx", -td.offsetLeft + "px");
  }

  let sheetTab = "resume";
  const campBars = p => `
    ${barRow("Coéquipier", C.crew, p.camps["Coéquipier"].w, p.camps["Coéquipier"].g)}
    ${barRow("Imposteur", C.imp, p.camps["Imposteur"].w, p.camps["Imposteur"].g)}
    ${barRow("Solo", C.solo, p.camps["Solo"].w, p.camps["Solo"].g)}
    ${barRow("Neutre", C.neutral, p.camps["Neutre"].w, p.camps["Neutre"].g)}`;
  const streakTile = st => tile(st.cur ? pl(st.cur, "victoire", "victoires") : st.curLoss ? `<span class="loss">${pl(st.curLoss, "défaite", "défaites")}</span>` : "–", "série en cours");
  function showSheet(html) {
    banStop(); // 1.0 : arrete l'animation de la banniere de la fiche precedente
    const modal = document.getElementById("modal");
    document.getElementById("sheet").classList.remove("small"); // fiche de role (17/12) : plus etroite
    document.getElementById("sheet").innerHTML = html;
    modal.classList.add("open");
    document.getElementById("close").addEventListener("click", closeModal);
  }

  function openPlayer(uid, keepTab) {
    const p = S.byUid.get(uid);
    if (!p) return;
    if (!keepTab) { sheetTab = "resume"; document.getElementById("modal").scrollTop = 0; }
    const otherNames = Object.keys(p.names).filter(n => n !== p.name);
    const colors = Object.entries(p.colors).sort((a, b) => b[1].n - a[1].n);
    const roles = Object.entries(p.roles).sort((a, b) => b[1].games - a[1].games);
    const maps = Object.entries(p.maps).sort((a, b) => b[1].g - a[1].g);
    const pmods = Object.entries(p.mods).sort((a, b) => b[1].n - a[1].n);
    const recent = p.history.slice(-12).reverse();
    const hasRanked = p.history.some(h => RESULTS.has(h.g.id + "|" + uid));
    const v2note = p.v2 ? `Corps, réunions, Juge et « qui a tué qui » : sur ${pl(p.v2, "partie enregistrée", "parties enregistrées")} depuis la version 1.17.1 du mod.`
                        : "Corps, réunions, Juge et « qui a tué qui » : enregistrés à partir de la version 1.17.1 du mod.";
    const st = p.streak;
    let pane;
    if (sheetTab === "details") pane = `
      <h3>Jeu</h3><div class="tiles">
        ${tile(fmtNum(p.impKPG), "kills par partie en imposteur")}${tile(fmtPct(p.rolePct), "parties avec rôle")}
        ${tile(p.killed, "fois tué")}${tile(p.ejected, "fois éjecté")}
        ${tile(p.lover ? `${p.loverWins}/${p.lover}` : "–", "en couple (victoires / fois)")}</div>
      <h3>Survie</h3><div class="tiles">
        ${tile(fmtPct(p.firstPct), "premier mort de la partie")}${tile(fmtPct(p.d1Pct), "mort au tour 1")}${tile(fmtPct(p.d2Pct), "mort au tour 2")}
        ${tile(fmtTime(p.survAvg), "temps de survie moyen")}${tile(fmtPct(p.survRatio), "de la partie passée vivant (moy.)")}</div>
      <h3>Votes, réunions et Juge</h3><div class="tiles">
        ${tile(fmtPct(p.skipPct), "votes « passer »")}
        ${tile(p.jt ? fmtPct(p.judgePct) + ` <span class="muted small">${p.jo}/${p.jt}</span>` : "–", "jugements réussis (Juge)")}
        ${tile(p.v2 ? p.reports : "–", "corps signalés")}${tile(p.v2 ? p.buttons : "–", "réunions d'urgence lancées")}</div>
      <div class="note-line">${v2note}</div>
      <h3>Tâches et sabotages</h3><div class="tiles">
        ${tile(fmtTime(p.taskAvg), "tâches finies en (moy.)")}${tile(fmtTime(p.taskBest), "record des tâches")}
        ${tile(fmtPct(p.sabPct), "sabotages réparés (moy.)")}</div>`;
    else if (sheetTab === "roles") pane = `
      <div class="tiles" style="margin-top:14px">
        ${tile(p.favMap ? esc(p.favMap.name) : "–", "carte préférée" + (p.favMap ? " (" + pl(p.favMap.g, "partie", "parties") + ")" : ""))}
        ${tile(p.bestMap ? esc(p.bestMap.name) : "–", "meilleure carte" + (p.bestMap ? " (" + fmtPct(pct(p.bestMap.w, p.bestMap.g)) + " de victoires)" : " (2 parties min.)"))}</div>
      <h2>Ses rôles</h2>
      <div class="scroll"><table class="plain"><thead><tr><th>Rôle</th><th>Parties</th><th>Victoires</th><th>Kills</th><th>Fini vivant</th><th>Bons votes</th><th>Tâches (moy.)</th><th>Juge réussi</th></tr></thead><tbody>
        ${roles.map(([k, r]) => `<tr><td><span class="dot" style="background:${r.color}"></span>${esc(k)}</td><td>${r.games}</td>
          <td>${fmtPct(r.winPct)} <span class="muted">(${r.wins})</span></td><td>${r.kills}</td><td>${fmtPct(r.alivePct)}</td>
          <td>${fmtPct(r.votePct)}</td><td>${fmtTime(r.taskAvg)}</td><td>${r.jt ? withN(r.judgePct, r.jt) : "–"}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="grid2" style="margin-top:14px">
        <div class="card"><h2>Cartes</h2>
          ${maps.map(([k, m]) => `<div class="row"><span>${esc(k)}</span><span>${pl(m.g, "partie", "parties")} <span class="muted">· ${fmtPct(pct(m.w, m.g))} de victoires</span></span></div>`).join("")}</div>
        <div class="card"><h2>Couleurs</h2>
          ${colors.map(([k, c]) => `<div class="row"><span><span class="dot" style="background:${esc(c.hex)}"></span>${esc(cap(k))}</span><span>${c.n}</span></div>`).join("")}</div>
        <div class="card"><h2>Modificateurs</h2>
          ${pmods.length ? pmods.map(([k, m]) => `<div class="row"><span>${esc(k)}</span><span>${pl(m.n, "partie", "parties")} <span class="muted">· ${fmtPct(pct(m.w, m.n))} de victoires</span></span></div>`).join("")
                         : `<div class="muted">Jamais eu de modificateur (depuis la 2.0 du mod).</div>`}</div>
      </div>`;
    else if (sheetTab === "parties") pane = `
      <div class="scroll" style="margin-top:14px"><table class="plain"><thead><tr><th>Date</th><th>Carte</th><th>Rôle</th><th>Résultat</th><th>Kills</th><th>Mort</th><th>Tâches</th></tr></thead><tbody>
        ${recent.map(({ g, j }) => `<tr><td>${esc(fmtDate(g.date))}</td><td>${esc(g.carte)}</td>
          <td><span style="color:${roleColor(j)}">${esc(roleLabel(j))}</span>${modifText(j)}${judgeText(j)}</td>
          <td class="${j.gagne ? "win" : "loss"}">${j.gagne ? "Victoire" : "Défaite"}</td>
          <td>${j.kills || 0}</td><td>${mortText(j)}</td><td>${tasksText(j)}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="note-line">Ses ${recent.length} dernières parties, classées et amicales.${hasRanked ? " Les points ranked sont dans sa fiche ranked." : ""}</div>`;
    else if (sheetTab === "succes" && succesVisibles(uid)) pane = `<div style="margin-top:14px">${succesHtml(uid)}</div>`;
    else pane = `
      <div class="tiles" style="margin-top:14px">
        ${tile(p.games, "parties")}${tile(fmtPct(p.winPct), "victoires")}${tile(p.kills, "kills")}
        ${tile(fmtPct(p.alivePct), "parties finies vivant")}${tile(fmtPct(p.votePct), "bons votes (coéquipier)")}
        ${streakTile(st)}${tile(st.best ? pl(st.best, "victoire", "victoires") : "–", "meilleure série")}
        ${tile(p.bestKills ? pl(p.bestKills.n, "kill", "kills") : "–", "record de kills en une partie" + (p.bestKills ? " (" + fmtDay(p.bestKills.date) + ")" : ""))}</div>
      <div class="grid2" style="margin-top:14px">
        <div class="card"><h2>Victoires par camp</h2>${campBars(p)}</div>
        <div class="card"><h2>Rivalités</h2>
          <div class="row"><span>Bête noire <span class="muted small">(l'a tué le plus)</span></span>
            <span>${p.nemesis ? who(p.nemesis[0]) + ` <span class="muted">· ${pl(p.nemesis[1], "fois", "fois")}</span>` : `<span class="muted">personne</span>`}</span></div>
          <div class="row"><span>Victime préférée</span>
            <span>${p.victim ? who(p.victim[0]) + ` <span class="muted">· ${pl(p.victim[1], "fois", "fois")}</span>` : `<span class="muted">personne</span>`}</span></div>
          <div class="row"><span>Meilleur duo d'imposteurs</span>
            <span>${p.duo ? who(p.duo.uid) + ` <span class="muted">· ${p.duo.w}/${p.duo.g} victoires</span>` : `<span class="muted">jamais imposteur à deux</span>`}</span></div>
        </div>
      </div>`;
    const sousTitre = `Couleur préférée : ${esc(p.fav.name)} (${pl(p.fav.n, "partie", "parties")})${otherNames.length ? " · aussi appelé " + otherNames.map(esc).join(", ") : ""}`;
    const boutons = `<span style="margin-left:auto;display:flex;gap:8px">${hasRanked ? `<button class="linkbtn" id="toRanked">Fiche ranked</button>` : ""}<button class="close" id="close" style="margin-left:0">Fermer</button></span>`;
    const banId = banAffichee(uid); // 1.0 : banniere de profil (saison 1)
    showSheet(`
      ${banId ? `<header class="ban-top"><h1 class="ban-h1">${esc(p.name)}</h1>${boutons}</header>
        <div class="ban-zone" id="pban"></div><div class="sub ban-sub">${sousTitre}</div>`
      : `<header><span class="dot big" style="background:${esc(p.fav.hex)}"></span>
        <div><h1 style="font-size:22px">${nomJ(p.uid, p.name)}${titreJ(p.uid, "m")}</h1>
        <div class="sub">${sousTitre}</div></div>
        ${boutons}</header>`}
      ${viewSeg("stab", succesVisibles(uid) ? Object.assign({}, SHEET_TABS, { succes: { t: "Succès" } }) : SHEET_TABS, sheetTab)}
      <div class="pane">${pane}</div>`);
    bindSeg("stab", v => { sheetTab = v; openPlayer(uid, true); });
    if (banId) banMonter(document.getElementById("pban"), banId, banOpts(uid));
    const tr = document.getElementById("toRanked");
    if (tr) tr.addEventListener("click", () => openRanked(uid));
  }
  function closeModal() { banStop(); document.getElementById("modal").classList.remove("open"); }
  document.getElementById("modal").addEventListener("click", e => { if (e.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

  // ---------------------------------------------------------------- onglet Ranked (seulement les parties CLASSEES)
  const RANKED_TABS = { classement: { t: "Classement" }, stats: { t: "Stats ranked" }, regles: { t: "Règles des points" } };
  let rankedTab = "classement";
  const RANKED_BUILD = new Map(); // saison -> stats (build) des seules parties classees de la saison
  const rankedBuild = key => {
    if (!RANKED_BUILD.has(key)) RANKED_BUILD.set(key, build(ALL.filter(g => g.ranked === true && seasonKey(g.date) === key)));
    return RANKED_BUILD.get(key);
  };
  function rankedPoints(rp, uid) {
    const totals = rp ? rp.history.map(h => RESULTS.get(h.g.id + "|" + uid)).filter(Boolean).map(x => x.total) : [];
    return { avg: totals.length ? avg(totals) : null, best: totals.length ? Math.max(...totals) : null, worst: totals.length ? Math.min(...totals) : null };
  }
  const RCOLS = [
    { k: "name", t: "Joueur", v: r => r.name.toLowerCase(), d: r => `<span class="dot" style="background:${esc(r.hex)}"></span>${nomJ(r.uid, r.name)}`, asc: true },
    { k: "pts", t: "Points", v: r => r.pts, d: r => `<b>${r.pts}</b>` },
    { k: "rank", t: "Rang", v: r => r.pts, d: r => r.placed ? badge(r.rank) : `<span class="muted small">placement ${r.sgames}/${PLACEMENT}</span>` },
    { k: "games", t: "Parties", v: r => r.games, d: r => r.games },
    { k: "winPct", t: "Victoires", v: r => r.winPct, d: r => fmtPct(r.winPct) },
    { k: "crewPct", t: "Victoires coéq.", v: r => r.crewPct, d: r => withN(r.crewPct, r.camps["Coéquipier"].g) },
    { k: "impPct", t: "Victoires impo", v: r => r.impPct, d: r => withN(r.impPct, r.camps["Imposteur"].g) },
    { k: "soloPct", t: "Victoires solo", v: r => r.soloPct, d: r => withN(r.soloPct, r.camps["Solo"].g) },
    { k: "kills", t: "Kills", v: r => r.kills, d: r => r.kills },
    { k: "votePct", t: "Bons votes", v: r => r.votePct, d: r => fmtPct(r.votePct) },
    { k: "alivePct", t: "Fini vivant", v: r => r.alivePct, d: r => fmtPct(r.alivePct) },
    { k: "avgPts", t: "Points / partie", v: r => r.avgPts, d: r => r.avgPts == null ? "–" : signed(Math.round(r.avgPts)) },
    { k: "bestPts", t: "Meilleure partie", v: r => r.bestPts, d: r => r.bestPts == null ? "–" : signed(r.bestPts) },
  ];
  const RVIEWS = {
    essentiel: { t: "Essentiel", k: ["pts", "rank", "winPct", "kills", "avgPts"] },
    camps: { t: "Camps", k: ["winPct", "crewPct", "impPct", "soloPct"] },
    jeu: { t: "Jeu", k: ["kills", "votePct", "alivePct", "bestPts"] },
  };
  let rview = "essentiel";
  const RS = { key: "pts", asc: false };
  function rankedRows(key) {
    const rb = rankedBuild(key);
    return seasonFor(key).map(sp => {
      const rp = rb.byUid.get(sp.uid);
      if (!rp) return null;
      const pts = rankedPoints(rp, sp.uid);
      return Object.assign({}, rp, { name: sp.name, hex: sp.hex, pts: sp.pts, rank: sp.rank, placed: sp.placed, sgames: sp.games, avgPts: pts.avg, bestPts: pts.best });
    }).filter(Boolean);
  }
  // 27/12/2026 : valeurs lues dans le moteur (regles de la beta jusqu'au 31/12, puis de la saison 1)
  const RULES_HTML = (RU = rulesAt(new Date().toISOString()), ns = n => (n < 0 ? "−" + -n : "+" + n)) => `
        <div class="card"><h2>Comment on gagne des points</h2>
          <div class="note">Seules les parties CLASSÉES comptent (réglage du host). Les points peuvent être négatifs (rang Cuivre). Classé après ${PLACEMENT} parties.</div>
          <div class="row"><span>Victoire en coéquipier</span><span class="win">${ns(RU.win["Coéquipier"])}</span></div>
          <div class="row"><span>Victoire en imposteur / couple</span><span class="win">${ns(RU.win["Imposteur"])}</span></div>
          <div class="row"><span>Victoire solo</span><span class="win">${ns(RU.win["Solo"])}</span></div>
          <div class="row"><span>Victoire neutre (objectif rempli)</span><span class="win">${ns(RU.win["Neutre"])}</span></div>
          <div class="row"><span>Victoire alors qu'il est mort</span><span class="win">moitié</span></div>
          <div class="row"><span>Défaite en coéquipier</span><span class="loss">${ns(RU.loss["Coéquipier"])}</span></div>
          ${RU.loss["Solo"] === RU.loss["Imposteur"]
            ? `<div class="row"><span>Défaite (imposteur, solo, neutre, couple)</span><span class="loss">${ns(RU.loss["Imposteur"])}</span></div>`
            : `<div class="row"><span>Défaite en imposteur / couple</span><span class="loss">${ns(RU.loss["Imposteur"])}</span></div>
          <div class="row"><span>Défaite en solo / neutre</span><span class="loss">${ns(RU.loss["Solo"])}</span></div>`}
          <div class="row"><span>Tué au 1er tour (avant la 1re réunion) et défaite</span><span>aucune perte</span></div>
          <div class="row"><span>Par kill</span><span class="win">+3</span></div>
          <div class="row"><span>Par bon vote / vote sur un innocent (coéquipier)</span><span>+2 / −2</span></div>
          <div class="row"><span>La moitié de ses tâches finies</span><span class="win">+5</span></div>
          <div class="row"><span>Toutes ses tâches finies (en plus)</span><span class="win">+5</span></div>
          <div class="row"><span>Vivant à la fin</span><span class="win">+2</span></div>
          ${RU.objectif ? `<div class="row"><span>Solo / neutre : défaite mais la moitié de son objectif remplie (Joueur de flûte, Tango, Vautour, Yéti, Collectionneur, Parieur)</span><span class="win">+${RU.objectif}</span></div>` : ""}
          <div class="row"><span>Jugement réussi / raté (Juge)</span><span>+4 / −2</span></div>
          <div class="row"><span>Quitter la partie</span><span class="loss">−10</span></div>
          ${RU.cost["Maître"] === RU.cost["Grand Maître"]
            ? `<div class="row"><span>Coût de lancement : Platine / Diamant / Maître et plus</span><span class="loss">−${RU.cost["Platine"]} / −${RU.cost["Diamant"]} / −${RU.cost["Maître"]}</span></div>`
            : `<div class="row"><span>Coût de lancement : Platine / Diamant / Maître / Grand Maître et plus</span><span class="loss">−${RU.cost["Platine"]} / −${RU.cost["Diamant"]} / −${RU.cost["Maître"]} / −${RU.cost["Grand Maître"]}</span></div>`}
          <h3>Multiplicateurs (sur le total de la partie)</h3>
          <div class="row"><span>Série de victoires : 2 / 3 / 5 / 10 et plus</span><span class="win">×1,2 / ×1,5 / ×2 / ×${RU.serie10}</span></div>
          <div class="row"><span>Série de défaites, à partir du rang Or : 3 / 5 défaites de suite et plus</span><span class="loss">perte ×1,5 / ×2</span></div>
          <div class="row"><span>Mauvaise partie : imposteur sans kill, coéquipier sans tâche ou qui ne vote que des innocents, solo / neutre éjecté au 1er tour</span><span class="loss">perte ×2</span></div>
          ${SusRanked.VANILLA_COEF && SusRanked.parisDay(new Date()) >= SusRanked.S1_DEBUT ? `<div class="row"><span>Ranked vanilla (partie sans rôles du mod) : points de la partie, série de victoires au maximum ×${SusRanked.VANILLA_SERIE_MAX}</span><span>×${String(SusRanked.VANILLA_COEF).replace(".", ",")}</span></div>` : ""}
          <div class="note">Tué au 1er tour : la partie ne casse pas ta série de victoires et ne compte pas dans une série de défaites.</div>
          <div class="note">Le 16 décembre 2026, les joueurs en points négatifs ont été remis à 0 (décision du host).</div>
        </div>`;

  function renderRanked() {
    const seasons = [...new Set(ALL.filter(g => g.ranked === true).map(g => seasonKey(g.date)))].sort().reverse();
    const cur = currentSeason();
    if (!seasons.includes(cur)) seasons.unshift(cur);
    if (!seasonSel || !seasons.includes(seasonSel)) seasonSel = cur;
    renderHead(); // le titre affiche la saison choisie
    const list = seasonFor(seasonSel), placed = list.filter(p => p.placed), unplaced = list.filter(p => !p.placed);
    const daysLeft = daysToSeasonEnd();
    const champions = seasons.filter(k => k < cur && k !== "2026-12").map(k => ({ k, top: seasonFor(k).find(p => p.placed) })).filter(x => x.top);
    const rb = rankedBuild(seasonSel);
    const formOf = uid => { const rp = rb.byUid.get(uid); return rp ? rp.history.slice(-5).map(h => !!h.j.gagne) : []; };
    const wrHtml = p => { const v = pct(p.wins, p.games); return `<b class="${v >= .5 ? "win" : "loss"}" style="font-family:Manrope">${fmtPct(v)}</b>`; };
    const progress = p => {
      const next = SusRanked.nextRank(p.pts), prev = p.rank;
      const prog = !next ? 1 : prev.min === -Infinity ? (p.pts + 50) / 100 : (p.pts - prev.min) / (next.min - prev.min);
      const txt = next ? `${next.min - p.pts} pts avant ${esc(next.name)}` : p.rank.ladder ? "Rang maximum" : `Top ${SusRanked.LEGEND_TOP} pour Sus Légende`;
      return { prog: Math.max(0.03, Math.min(1, prog)), txt };
    };
    const pod = (p, i) => !p ? "<div></div>" : `<article class="pod ${i === 0 ? "first" : ""}" style="--rc:${p.rank.color}" data-uid="${esc(p.uid)}">
        <div class="pod-top"><span class="place">#${i + 1}</span>${SusRangs.icone(p.rank.name, i === 0 ? 76 : 62)}</div>
        <div class="pod-player">${avatar(p.name, p.hex, "lg")}<div style="min-width:0"><div class="pod-name">${nomJ(p.uid, p.name)}</div>${TITRES[p.uid] ? `<div class="pod-titre">${titreJ(p.uid)}</div>` : ""}<div class="pod-rank">${esc(p.rank.name)}</div></div></div>
        <div class="pod-pts">${p.pts}<small>pts</small></div>
        <div class="pod-foot"><span>${pl(p.games, "partie", "parties")} · ${wrHtml(p)}</span>${formHtml(formOf(p.uid))}</div></article>`;
    const row = (p, i) => {
      const pr = progress(p);
      return `<tr class="click" data-uid="${esc(p.uid)}">
        <td class="pos">${i + 1}</td>
        <td class="left"><span class="who">${avatar(p.name, p.hex, "sm")}${nomJ(p.uid, p.name)}${titreJ(p.uid)}</span></td>
        <td class="left">${badge(p.rank)}</td>
        <td class="left"><div class="ptsbar"><b>${p.pts}</b><div class="bar"><i style="width:${Math.round(pr.prog * 100)}%;background:${p.rank.color}"></i></div><span>${pr.txt}</span></div></td>
        <td>${p.games}</td><td>${wrHtml(p)}</td><td>${formHtml(formOf(p.uid))}</td>
        <td><span class="delta ${p.last > 0 ? "win" : p.last < 0 ? "loss" : "muted"}">${p.last > 0 ? "+" : ""}${p.last}</span></td></tr>`;
    };
    let pane;
    if (rankedTab === "stats") {
      const rows = rankedRows(seasonSel), cols = colsFor(RCOLS, RVIEWS, rview);
      pane = rows.length
        ? `<div class="tools">${viewSeg("rview", RVIEWS, rview)}</div>
           ${tableHtml("rtable", cols, sortRows(rows, RCOLS, RS), RS, r => ` class="click" data-uid="${esc(r.uid)}"`)}
           <div class="note-line">Seulement les parties classées de ${esc(seasonName(seasonSel).toLowerCase())}. Clique sur un joueur pour sa fiche ranked.</div>`
        : `<div class="empty">Aucune partie classée en ${esc(seasonName(seasonSel).toLowerCase())}.</div>`;
    } else if (rankedTab === "regles") {
      pane = RULES_HTML();
    } else {
      pane = (placed.length
        ? `<section class="podium">${pod(placed[1], 1)}${pod(placed[0], 0)}${pod(placed[2], 2)}</section>
           <div class="scroll"><table class="plain ranktable"><thead><tr><th>#</th><th class="left">Joueur</th><th class="left">Rang</th><th class="left">Points</th><th>Parties</th><th>Victoires</th><th>Forme</th><th>Dernière</th></tr></thead>
           <tbody>${placed.map(row).join("")}</tbody></table></div>`
        : `<div class="empty">Personne n'est encore classé cette saison : il faut ${PLACEMENT} parties classées. Le host active ou coupe les parties classées dans la tablette du mod (F8 → Partie).</div>`)
      + (unplaced.length ? `<h3>En placement (moins de ${PLACEMENT} parties)</h3><div class="card">${unplaced.map(p =>
          `<div class="row click" data-uid="${esc(p.uid)}"><span class="who">${avatar(p.name, p.hex, "sm")}${nomJ(p.uid, p.name)}${titreJ(p.uid)}</span><span class="muted">${p.games}/${PLACEMENT} parties · ${p.pts} pts</span></div>`).join("")}</div>` : "")
      + `<h3>Champions des saisons passées</h3><div class="card">${champions.length ? champions.map(c => `<div class="row click champ" data-uid="${esc(c.top.uid)}"><span class="who"><span class="rk rk1" style="margin:0">1</span>${avatar(c.top.name, c.top.hex, "sm")}${nomJ(c.top.uid, c.top.name)}</span>
            <span>${badge(c.top.rank)} <span class="muted">· ${esc(seasonName(c.k))} · ${c.top.pts} pts</span></span></div>`).join("")
          : `<div class="muted">Le premier champion sera connu à la fin de la saison en cours.${cur !== "2026-12" ? " La saison bêta a son propre podium." : ""}</div>`}</div>`;
    }
    const counts = {};
    for (const p of placed) counts[p.rank.name] = (counts[p.rank.name] || 0) + 1;
    // 31/12 (host) : a partir de la Saison 1, le podium officiel de la beta reste affiche sur le cote
    const BT = (window.SusBannieres && SusBannieres.BETA_TOP3) || {};
    const betaList = cur !== "2026-12" ? seasonFor("2026-12") : [];
    const betaPod = Object.keys(BT).sort((a, b) => BT[a] - BT[b]).map(uid => betaList.find(p => p.uid === uid)).filter(Boolean);
    const betaCard = betaPod.length ? `<div class="card"><h3>Podium de la saison bêta</h3>${betaPod.map((p, i) => `<div class="row click champ" data-uid="${esc(p.uid)}"><span class="who"><span class="rk rk${i + 1}" style="margin:0">${i + 1}</span>${avatar(p.name, p.hex, "sm")}${nomJ(p.uid, p.name)}</span><span>${badge(p.rank)} <span class="muted">· ${p.pts} pts</span></span></div>`).join("")}</div>` : "";
    const side = `
      ${betaCard}
      ${promoCard("Héberge tes propres parties classées", "Sus Launcher installera le mod et le préréglage Ranked de la saison en un clic.")}
      <div class="card"><h3>Paliers</h3>${RANKS.slice().reverse().map(r => `<div class="tier" style="--rc:${r.color}">${SusRangs.icone(r.name, 26)}<span class="n">${esc(r.name)}</span>
          <span class="t">${r.ladder ? `top ${SusRanked.LEGEND_TOP} · ${SusRanked.LEGEND_MIN}+` : r.min === -Infinity ? "moins de 50" : r.min + "+"}</span><span class="c">${counts[r.name] || ""}</span></div>`).join("")}</div>
      <div class="card"><h3>${esc(seasonName(seasonSel))}</h3>
        <div class="stat-row"><span>Parties classées</span><b>${rb.games.length}</b></div>
        <div class="stat-row"><span>Joueurs classés</span><b>${placed.length}</b></div>
        <div class="stat-row"><span>En placement</span><b>${unplaced.length}</b></div>
        <div class="stat-row"><span>${seasonSel === cur ? "Fin de saison" : "Saison"}</span><b>${seasonSel === cur ? (daysLeft == null ? "pas de date" : "dans " + pl(daysLeft, "jour", "jours")) : "terminée"}</b></div></div>`;
    main.innerHTML = `
      <div class="toolbar">
        <select id="season" aria-label="Saison">${seasons.map(k => `<option value="${k}" ${k === seasonSel ? "selected" : ""}>${esc(seasonName(k))}${k === cur ? " (en cours)" : ""}</option>`).join("")}</select>
        ${viewSeg("rtab", RANKED_TABS, rankedTab)}
        <span class="grow">Parties classées uniquement${SusRanked.seasonInfo(seasonSel).type === "mois" ? ` · <span style="color:var(--gold)">bêta</span> : les règles des points peuvent encore changer` : ""}</span>
      </div>
      <div class="layout-side"><div class="col-main">${pane}</div><aside class="col-side">${side}</aside></div>`;
    poserFonds(main); // 31/12 : bannieres du podium et du classement
    document.getElementById("season").addEventListener("change", e => { seasonSel = e.target.value; renderRanked(); });
    bindSeg("rtab", v => { rankedTab = v; renderRanked(); });
    bindSeg("rview", v => {
      rview = v;
      if (!colsFor(RCOLS, RVIEWS, rview).some(c => c.k === RS.key)) { RS.key = "pts"; RS.asc = false; }
      renderRanked();
    });
    if (document.getElementById("rtable")) bindSort("rtable", colsFor(RCOLS, RVIEWS, rview), RS, renderRanked);
    bindOpen(main, openRanked);
    bindLauncher(main);
  }

  /** Carte "Progression" de la fiche ranked : place dans la saison, barre vers le rang suivant, placement. */
  function progressCard(key, sp) {
    if (!sp) return `<div class="muted">Pas encore de partie classée cette saison.</div>`;
    if (!sp.placed) return `<div class="row"><span>Placement</span><span>${sp.games}/${PLACEMENT} parties</span></div>
      <div class="note-line">Encore ${pl(PLACEMENT - sp.games, "partie classée", "parties classées")} pour apparaître dans le classement.</div>`;
    const placed = seasonFor(key).filter(p => p.placed);
    const place = placed.findIndex(p => p.uid === sp.uid) + 1;
    const next = SusRanked.nextRank(sp.pts), prev = sp.rank;
    const prog = !next ? 1 : prev.min === -Infinity ? Math.max(0.03, Math.min(1, (sp.pts + 50) / 100)) : (sp.pts - prev.min) / (next.min - prev.min);
    return `<div class="row"><span>Place dans la saison</span><span><b>${place}${place === 1 ? "er" : "e"}</b> <span class="muted">sur ${placed.length}</span></span></div>
      <div class="row"><span>Rang</span><span>${badge(prev)}</span></div>
      <div class="bar" style="margin-top:10px"><i style="width:${Math.round(Math.min(1, prog) * 100)}%;background:${prev.color}"></i></div>
      <div class="note-line">${next ? `Encore ${next.min - sp.pts} pts pour ${esc(next.name)}` : prev.ladder ? "Rang maximum atteint" : `Être dans le top ${SusRanked.LEGEND_TOP} pour Sus Légende`}</div>`;
  }

  /** Fiche RANKED d'un joueur : seulement ses parties classees (saison choisie dans l'onglet Ranked). */
  function openRanked(uid) {
    document.getElementById("modal").scrollTop = 0;
    const key = seasonSel || currentSeason();
    const general = S.byUid.get(uid);
    const sp = seasonFor(key).find(x => x.uid === uid);
    const rp = rankedBuild(key).byUid.get(uid);
    const raw = SEASONS.get(key) ? SEASONS.get(key).get(uid) : null;
    const name = sp ? sp.name : general ? general.name : "?";
    const hex = sp ? sp.hex : general ? general.fav.hex : "#888";
    const pts = rankedPoints(rp, uid);
    const next = sp ? SusRanked.nextRank(sp.pts) : null;
    const status = !sp ? `<span class="muted small">Aucune partie classée en ${esc(seasonName(key).toLowerCase())}</span>`
      : sp.placed ? badge(sp.rank, ` · ${sp.pts} pts`) : `<span class="muted small">Placement : ${sp.games}/${PLACEMENT} parties · ${sp.pts} pts</span>`;
    const cls = v => v == null ? "num" : v > 0 ? "win" : v < 0 ? "loss" : "num";
    const streak = !raw ? "–" : raw.winStreak > 0 ? pl(raw.winStreak, "victoire", "victoires")
      : raw.lossStreak > 0 ? `<span class="loss">${pl(raw.lossStreak, "défaite", "défaites")}</span>` : "–";
    const sousR = `Fiche ranked · ${esc(seasonName(key))}${sp && next ? ` · encore ${next.min - sp.pts} pts pour ${esc(next.name)}` : sp ? (sp.rank.ladder ? " · rang maximum" : ` · top ${SusRanked.LEGEND_TOP} pour Sus Légende`) : ""}`;
    const boutonsR = `<span style="margin-left:auto;display:flex;gap:8px">${general ? `<button class="linkbtn" id="toPlayer">Fiche complète</button>` : ""}<button class="close" id="close" style="margin-left:0">Fermer</button></span>`;
    const banR = banAffichee(uid); // 31/12 : banniere en haut de la fiche ranked, comme sur le profil
    showSheet(`
      ${banR ? `<header class="ban-top"><h1 class="ban-h1">${esc(name)}</h1>${boutonsR}</header>
        <div class="ban-zone ban-courte" id="pban"></div><div class="sub ban-sub">${sousR}</div>`
      : `<header><span class="dot big" style="background:${esc(hex)}"></span>
        <div><h1 style="font-size:22px">${nomJ(uid, name)}${titreJ(uid, "m")} ${status}</h1>
        <div class="sub">${sousR}</div></div>
        ${boutonsR}</header>`}
      ${rp ? `<div class="tiles" style="margin-top:16px">
        ${tile(`<span class="${cls(sp ? sp.pts : null)}">${sp ? sp.pts : "–"}</span>`, "points de la saison")}
        ${tile(rp.games, "parties classées")}${tile(fmtPct(rp.winPct), "victoires")}${tile(rp.kills, "kills")}
        ${tile(fmtPct(rp.votePct), "bons votes (coéquipier)")}
        ${tile(`<span class="${cls(pts.avg)}">${pts.avg == null ? "–" : signed(Math.round(pts.avg))}</span>`, "points par partie (moy.)")}
        ${tile(streak, "série en cours")}</div>
      <div class="grid2" style="margin-top:14px">
        <div class="card"><h2>Progression</h2>${progressCard(key, sp)}</div>
        <div class="card"><h2>Victoires par camp (classées)</h2>${campBars(rp)}</div></div>`
      : `<div class="empty" style="margin-top:16px">Pas de partie classée cette saison.</div>`}
      <h2>Ses 10 dernières parties classées</h2>
      ${general ? rankedRecap(general) : ""}`);
    if (banR) banMonter(document.getElementById("pban"), banR, banOpts(uid));
    const tp = document.getElementById("toPlayer");
    if (tp) tp.addEventListener("click", () => openPlayer(uid));
  }
  // ---------------------------------------------------------------- onglet Classements (periode : mois, semaine, tout)
  function periodGames() {
    if (period === "tout") return ALL;
    const now = new Date();
    let from;
    if (period === "mois") from = new Date(now.getFullYear(), now.getMonth(), 1);
    else { from = new Date(now); const day = (now.getDay() + 6) % 7; from.setDate(now.getDate() - day); from.setHours(0, 0, 0, 0); }
    return ALL.filter(g => new Date(g.date) >= from);
  }
  function rankRows(list, detail) {
    if (!list.length) return `<div class="muted">Personne n'a encore assez de parties sur cette période.</div>`;
    return list.map((p, i) => `<div class="row click" data-uid="${esc(p.uid)}"><span><span class="rk rk${i + 1}">${i + 1}</span>
      <span class="dot" style="background:${esc(p.fav.hex)}"></span>${nomJ(p.uid, p.name)}</span><span>${detail(p)}</span></div>`).join("");
  }
  function renderRanks() {
    const P = build(periodGames());
    const imp = P.players.filter(p => p.camps["Imposteur"].g >= minRank)
      .sort((a, b) => (b.impPct - a.impPct) || (b.camps["Imposteur"].g - a.camps["Imposteur"].g) || ((b.impKPG || 0) - (a.impKPG || 0))).slice(0, 5);
    const crew = P.players.filter(p => p.camps["Coéquipier"].g >= minRank)
      .sort((a, b) => (b.crewPct - a.crewPct) || (b.camps["Coéquipier"].g - a.camps["Coéquipier"].g) || ((b.votePct || 0) - (a.votePct || 0))).slice(0, 5);
    const fast = P.players.filter(p => p.taskBest != null).sort((a, b) => a.taskBest - b.taskBest).slice(0, 3);
    const killers = P.players.filter(p => p.bestKills).sort((a, b) => b.bestKills.n - a.bestKills.n).slice(0, 3);
    const streaks = P.players.filter(p => p.streak.best > 0).sort((a, b) => b.streak.best - a.streak.best).slice(0, 3);
    const judges = P.players.filter(p => p.jt >= 2).sort((a, b) => (b.judgePct - a.judgePct) || (b.jt - a.jt)).slice(0, 3);
    const labels = { mois: "ce mois-ci", semaine: "cette semaine", tout: "depuis le début" };
    main.innerHTML = `
      <div class="tools">
        <select id="period">${[["mois", "Ce mois-ci"], ["semaine", "Cette semaine"], ["tout", "Depuis le début"]].map(([v, t]) => `<option value="${v}" ${v === period ? "selected" : ""}>${t}</option>`).join("")}</select>
        <select id="minrank">${[1, 3, 5, 10].map(n => `<option value="${n}" ${n === minRank ? "selected" : ""}>Au moins ${pl(n, "partie", "parties")} dans le camp</option>`).join("")}</select>
        <span class="hint">${pl(P.games.length, "partie", "parties")} ${labels[period]} · clique sur un joueur pour sa fiche</span>
      </div>
      <div class="grid2">
        <div class="card"><h2 style="color:${C.imp}">Top 5 imposteurs</h2>
          <div class="note">Classés par % de victoires en imposteur. À égalité : le plus de parties, puis le plus de kills par partie.</div>
          ${rankRows(imp, p => `${fmtPct(p.impPct)} <span class="muted">· ${p.camps["Imposteur"].w}/${p.camps["Imposteur"].g} · ${fmtNum(p.impKPG)} kill/partie</span>`)}
        </div>
        <div class="card"><h2 style="color:${C.crew}">Top 5 coéquipiers</h2>
          <div class="note">Classés par % de victoires en coéquipier. À égalité : le plus de parties, puis le plus de bons votes.</div>
          ${rankRows(crew, p => `${fmtPct(p.crewPct)} <span class="muted">· ${p.camps["Coéquipier"].w}/${p.camps["Coéquipier"].g} · bons votes ${fmtPct(p.votePct)}</span>`)}
        </div>
      </div>
      <h2>Records ${labels[period]}</h2>
      <div class="grid2">
        <div class="card"><h2>Tâches les plus rapides</h2>${rankRows(fast, p => fmtTime(p.taskBest))}</div>
        <div class="card"><h2>Le plus de kills en une partie</h2>${rankRows(killers, p => pl(p.bestKills.n, "kill", "kills") + ` <span class="muted">· ${fmtDay(p.bestKills.date)}</span>`)}</div>
        <div class="card"><h2>Plus longue série de victoires</h2>${rankRows(streaks, p => pl(p.streak.best, "victoire", "victoires"))}</div>
        <div class="card"><h2>Meilleurs juges</h2><div class="note">Au moins 2 jugements.</div>
          ${judges.length ? rankRows(judges, p => `${fmtPct(p.judgePct)} <span class="muted">· ${p.jo}/${p.jt}</span>`) : `<div class="muted">Pas encore assez de jugements enregistrés.</div>`}</div>
      </div>`;
    document.getElementById("period").addEventListener("change", e => { period = e.target.value; renderRanks(); });
    document.getElementById("minrank").addEventListener("change", e => { minRank = +e.target.value; renderRanks(); });
    bindOpen(main);
  }

  // ---------------------------------------------------------------- onglet Couleurs
  const CCOLS = [
    { k: "name", t: "Couleur", v: c => c.name.toLowerCase(), d: c => `<span class="dot" style="background:${esc(c.hex)}"></span>${esc(c.name)}`, asc: true },
    { k: "games", t: "Parties", v: c => c.games, d: c => c.games },
    { k: "winPct", t: "Victoires", v: c => c.winPct, d: c => fmtPct(c.winPct) },
    { k: "crewPct", t: "Victoires coéq.", v: c => c.crewPct, d: c => withN(c.crewPct, c.camps["Coéquipier"].g) },
    { k: "impPct", t: "Victoires impo", v: c => c.impPct, d: c => withN(c.impPct, c.camps["Imposteur"].g) },
    { k: "soloPct", t: "Victoires solo", v: c => c.soloPct, d: c => withN(c.soloPct, c.camps["Solo"].g) },
    { k: "neutralPct", t: "Victoires neutre", v: c => c.neutralPct, d: c => withN(c.neutralPct, c.camps["Neutre"].g) },
    { k: "votePct", t: "Bons votes", v: c => c.votePct, d: c => fmtPct(c.votePct) },
    { k: "kills", t: "Kills", v: c => c.kills, d: c => c.kills },
    { k: "impKPG", t: "Kills / partie impo", v: c => c.impKPG, d: c => fmtNum(c.impKPG) },
    { k: "alivePct", t: "Fini vivant", v: c => c.alivePct, d: c => fmtPct(c.alivePct) },
    { k: "d1Pct", t: "Mort T1", v: c => c.d1Pct, d: c => fmtPct(c.d1Pct) },
    { k: "sabPct", t: "Sabotages réparés", v: c => c.sabPct, d: c => fmtPct(c.sabPct) },
    { k: "taskAvg", t: "Tâches (moy.)", v: c => c.taskAvg, d: c => fmtTime(c.taskAvg), asc: true },
    { k: "judgePct", t: "Juge réussi", v: c => c.judgePct, d: c => c.jt ? withN(c.judgePct, c.jt) : "–" },
  ];
  const CVIEWS = {
    essentiel: { t: "Essentiel", k: ["winPct", "kills", "votePct", "alivePct"] },
    camps: { t: "Camps", k: ["winPct", "crewPct", "impPct", "soloPct", "neutralPct"] },
    jeu: { t: "Kills et survie", k: ["kills", "impKPG", "alivePct", "d1Pct"] },
    taches: { t: "Tâches et Juge", k: ["taskAvg", "sabPct", "judgePct"] },
  };
  let cview = "essentiel";
  function renderColors() {
    const played = S.colors.filter(c => c.games > 0);
    const most = played.slice().sort((a, b) => b.games - a.games)[0];
    const bestWin = played.filter(c => c.games >= 5).sort((a, b) => b.winPct - a.winPct)[0];
    const bestImp = played.filter(c => c.camps["Imposteur"].g >= 3).sort((a, b) => b.impPct - a.impPct)[0];
    const bestVote = played.filter(c => c.vp >= 5).sort((a, b) => b.votePct - a.votePct)[0];
    const k = (c, v, label) => `<div class="kpi"><b>${c ? `<span class="dot" style="background:${esc(c.hex)}"></span>${esc(c.name)}` : "–"}</b><span>${label}${c ? " · " + v(c) : ""}</span></div>`;
    main.innerHTML = `<div class="kpis">
        ${k(most, c => pl(c.games, "partie", "parties"), "la plus jouée")}
        ${k(bestWin, c => fmtPct(c.winPct), "gagne le plus (5 parties min.)")}
        ${k(bestImp, c => fmtPct(c.impPct), "meilleure en imposteur (3 parties min.)")}
        ${k(bestVote, c => fmtPct(c.votePct), "vote le mieux")}
      </div>
      <div class="tools">${viewSeg("cview", CVIEWS, cview)}<span class="hint">Les ${S.colors.length} couleurs du jeu · clique sur une colonne pour trier</span></div>
      ${tableHtml("ctable", colsFor(CCOLS, CVIEWS, cview), sortRows(S.colors, CCOLS, CS), CS)}`;
    bindSeg("cview", v => {
      cview = v;
      if (!colsFor(CCOLS, CVIEWS, cview).some(c => c.k === CS.key)) { CS.key = "games"; CS.asc = false; }
      renderColors();
    });
    bindSort("ctable", colsFor(CCOLS, CVIEWS, cview), CS, renderColors);
  }

  // ---------------------------------------------------------------- onglet Roles
  function renderRoles() {
    const g = S.games.length, cw = S.campWins, ja = S.judgeAll;
    const roles = [...S.roles.entries()].sort((a, b) => b[1].n - a[1].n);
    const solos = roles.filter(([, r]) => r.camp === "Solo");
    const neutrals = roles.filter(([, r]) => r.camp === "Neutre");
    const mods = [...S.mods.entries()].sort((a, b) => b[1].n - a[1].n);
    const maps = [...S.maps.entries()].sort((a, b) => b[1].n - a[1].n);
    main.innerHTML = `
      <div class="grid2">
        <div class="card"><h2>Qui gagne ?</h2>
          ${barRow("Coéquipiers", C.crew, cw.crew, g)}
          ${barRow("Imposteurs", C.imp, cw.imp, g)}
          ${barRow("Rôles solo (et couple)", C.solo, cw.solo, g)}
        </div>
        <div class="card"><h2>Rôles solo</h2>
          ${solos.length ? solos.map(([k, r]) => barRow(k, C.solo, r.w, r.n, " parties gagnées")).join("") : `<div class="muted">Aucun rôle solo joué pour l'instant.</div>`}
        </div>
        <div class="card"><h2>Rôles neutres</h2>
          <div class="note">Ils gagnent EN PLUS du camp gagnant quand leur objectif est rempli.</div>
          ${neutrals.length ? neutrals.map(([k, r]) => barRow(k, C.neutral, r.w, r.n, " objectifs remplis")).join("") : `<div class="muted">Aucun rôle neutre joué pour l'instant (depuis la 2.0 du mod).</div>`}
        </div>
        <div class="card"><h2>Couples et Juge</h2>
          ${S.couples.games ? barRow("Couples qui ont gagné", C.pink, S.couples.wins, S.couples.games) : `<div class="muted">Aucun couple formé pour l'instant.</div>`}
          ${ja.t ? barRow("Jugements réussis", C.crew, ja.ok, ja.t) : `<div class="muted" style="margin-top:8px">Pas encore de jugement enregistré.</div>`}
        </div>
      </div>
      <h2>Rôles spéciaux</h2>
      ${roles.length ? `<div class="scroll"><table class="plain"><thead><tr><th>Rôle</th><th>Camp</th><th>Fois joué</th><th>Victoires</th><th>Kills</th></tr></thead><tbody>
        ${roles.map(([k, r]) => `<tr><td><span class="dot" style="background:${r.color}"></span>${esc(k)}</td>
          <td><span class="tag" style="color:${campColor(r.camp)}">${esc(r.camp)}</span></td><td>${r.n}</td><td>${fmtPct(pct(r.w, r.n))}</td><td>${r.kills}</td></tr>`).join("")}
      </tbody></table></div>` : `<div class="empty">Aucun rôle spécial joué pour l'instant.</div>`}
      <h2>Modificateurs</h2>
      ${mods.length ? `<div class="scroll"><table class="plain"><thead><tr><th>Modificateur</th><th>Fois tiré</th><th>Victoires</th><th>Kills</th></tr></thead><tbody>
        ${mods.map(([k, m]) => `<tr><td>${esc(k)}</td><td>${m.n}</td><td>${fmtPct(pct(m.w, m.n))}</td><td>${m.kills}</td></tr>`).join("")}
      </tbody></table></div>` : `<div class="empty">Aucun modificateur tiré pour l'instant (depuis la 2.0 du mod).</div>`}
      <h2>Cartes</h2>
      ${maps.length ? `<div class="scroll"><table class="plain"><thead><tr><th>Carte</th><th>Parties</th><th>Victoires coéq.</th><th>Victoires impo</th><th>Victoires solo</th><th>Durée moyenne</th></tr></thead><tbody>
        ${maps.map(([k, m]) => `<tr><td>${esc(k)}</td><td>${m.n}</td><td>${fmtPct(pct(m.crew, m.n))}</td><td>${fmtPct(pct(m.imp, m.n))}</td><td>${fmtPct(pct(m.solo, m.n))}</td><td>${fmtTime(avg(m.duree))}</td></tr>`).join("")}
      </tbody></table></div>` : ""}`;
  }

  // ---------------------------------------------------------------- onglet Parties
  function renderGames() {
    const list = S.games.slice().reverse();
    main.innerHTML = list.map((g, i) => {
      const color = g.camp === "imp" ? C.imp : g.camp === "solo" ? C.solo : C.crew;
      return `<div class="game" id="g${i}" style="--wc:${color}"><button>
        <span class="when">${esc(fmtDate(g.date))}</span>
        <span>${esc(g.carte)}</span>
        <span class="muted">${fmtTime(g.duree)} · ${g.joueurs.length} joueurs${g.sansImpo ? " · sans imposteur" : ""}</span>
        ${g.ranked === true ? `<span class="tag ranked" title="Partie classée : les points sont dans l'onglet Ranked">classée</span>` : ""}
        ${g.prereglage && g.prereglage.lettre ? `<span class="tag" title="Préréglage Ranked tiré au sort pour cette partie${g.prereglage.nom ? " : " + esc(g.prereglage.nom) : ""}">préréglage ${esc(g.prereglage.lettre)}</span>` : ""}
        <span class="tag" style="color:${color};margin-left:auto">${esc(g.gagnant)}</span><svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="det"><div class="scroll"><table class="plain"><thead><tr><th>Joueur</th><th>Rôle</th><th>Résultat</th><th>Kills</th><th>Mort</th><th>Tâches</th><th>Bons votes</th></tr></thead><tbody>
          ${g.joueurs.slice().sort((a, b) => (b.gagne - a.gagne) || a.nom.localeCompare(b.nom)).map(j => `<tr>
            <td><span class="dot" style="background:${esc(j.hex)}"></span>${esc(j.nom)}</td>
            <td><span style="color:${roleColor(j)}">${esc(roleLabel(j))}</span>${modifText(j)}${judgeText(j)}</td>
            <td class="${j.gagne ? "win" : "loss"}">${j.gagne ? "Victoire" : "Défaite"}</td>
            <td>${j.kills || 0}</td>
            <td>${mortText(j)}</td>
            <td>${tasksText(j)}</td>
            <td>${j.votes && j.votes.joueurs ? j.votes.bons + "/" + j.votes.joueurs : "–"}</td></tr>`).join("")}
        </tbody></table></div></div></div>`;
    }).join("") || `<div class="empty">Pas encore de partie.</div>`;
    main.querySelectorAll(".game > button").forEach(b => b.addEventListener("click", () => b.parentElement.classList.toggle("open")));
  }

  // ---------------------------------------------------------------- 1.0 : saison 1 « Grand Froid » (3 nouveaux rôles)
  // Visibles dans le guide depuis la sortie de la 1.0 (31/12/2026, heure de Paris), ou avec ?hiver=1 pour l'aperçu.
  const SAISON1 = (() => {
    if (/[?&]hiver=1(&|$)/.test(location.search)) return true;
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()) >= "2026-12-31"; }
    catch (e) { return new Date().toISOString().slice(0, 10) >= "2026-12-31"; }
  })();
  const S1_ROLES = {
    crew: ["Bonhomme de neige", "La première attaque contre lui échoue (kill, morsure du Vampire ou dévoration du Yéti, mais pas l'explosion du Kamikaze) : seul son attaquant voit un bouclier. Mais il fond : un peu plus tard, au hasard entre 10 et 15 secondes, il devient plus lent (20 % de vitesse en moins) jusqu'à la fin de la partie et reçoit un message. Ce délai empêche de deviner qui était à côté de lui au moment de l'attaque. Si c'est le Pingouin qui l'attaque, il fond tout de suite. La deuxième attaque le tue normalement.", true],
    solo: ["Yéti", "Pour le jeu, il est Ingénieur : il peut utiliser les bouches d'aération. Quand il SORT d'une bouche, il dévore le joueur le plus proche à portée (longue portée, sans mur entre eux, jamais un imposteur) : la victime disparaît dans la neige et son corps ne peut pas être trouvé. Une dévoration toutes les 25 secondes (la première après 15 secondes). À 3 joueurs dévorés, il gagne seul. S'il est éjecté, ou si un autre camp gagne avant (par exemple quand tous les imposteurs sont morts), il perd. La Tempête de neige et le Souffle polaire ne lui font rien. Pour la victoire des imposteurs, il compte comme un joueur à éliminer.", true],
    imp: ["Souffle polaire", "Deux fois par manche, quand il ENTRE dans une bouche d'aération, il lance un souffle polaire : pendant 8 secondes, tous les joueurs qui ne sont pas imposteurs voient beaucoup moins loin (25 % de leur vision) et avancent 15 % moins vite. Pendant son souffle, il court 10 % plus vite. Entre deux souffles, 30 secondes d'attente après la fin du premier. Personne n'est prévenu, sauf le Souffle polaire lui-même quand son souffle s'arrête. Le Yéti n'est pas touché. La vision ne descend jamais plus bas que quand les lumières sont coupées : le souffle ne s'ajoute ni au Brouillard ni au sabotage des lumières.", true],
  };

  // ---------------------------------------------------------------- onglet Rôles (17/12) : chaque rôle en bref, SANS les réglages
  // (pas de chiffres : le host peut tout régler ; les valeurs sont dans le menu F8 du mod)
  const GUIDE = [
    { id: "crew", title: "Rôles coéquipiers", color: C.modcrew, intro: "Ils gagnent avec les équipiers. Leur rôle secret leur est donné en message privé au début de la partie.", roles: [
      ["Maire", "Son vote compte double, une fois qu'il a fait quelques tâches (avant, il compte normalement). Il est élu en secret par tout le monde à la première réunion d'urgence (personne n'est éjecté ce jour-là), ou il reçoit le rôle dès le début de la partie."],
      ["Jumeaux", "Deux coéquipiers sont jumeaux sans savoir qui est l'autre. Si l'un meurt, l'autre est prévenu tout de suite, puis reçoit en privé à la réunion le moment exact de sa mort. S'il vote contre son jumeau, son vote est annulé et il peut revoter. Quand les deux ont fait une bonne partie de leurs tâches, ils découvrent qui est l'autre."],
      ["Enquêteur", "Dès le début de la partie, chaque corps qu'il signale lui donne un indice au hasard sur le tueur. Quand il a fini une bonne partie de ses tâches, il devient Enquêteur de génie : il apprend où se trouve chaque nouveau cadavre, et une liste de suspects (dont le tueur) pour chaque corps qu'il signale."],
      ["Montreur d'ours", "À chaque réunion, il apprend en privé s'il a croisé un imposteur de près pendant la manche."],
      ["Espion", "Les imposteurs le voient en rouge, comme l'un des leurs, de quoi semer le doute. Ils peuvent quand même le tuer, mais les pouvoirs des rôles imposteurs ne marchent pas sur lui (par exemple, le Grimeur ne bloque pas le signalement de son corps). S'il y a des modificateurs dans la partie, il en reçoit toujours un positif."],
      ["Shérif", "Il tire en caressant son familier à côté d'un joueur. S'il vise un imposteur, celui-ci meurt ; s'il se trompe, c'est le Shérif qui meurt. Ses tirs sont limités."],
      ["Voyante", "En réunion, elle vote pour un joueur (son vote est annulé, elle peut revoter) et reçoit en privé deux rôles : le vrai et un autre au hasard. Si le joueur est imposteur ou solo, l'autre rôle est toujours un rôle coéquipier. Ses visions sont limitées, se débloquent avec ses tâches (la 1re après 5 tâches faites et la 2e après 10) et ne marchent pas si les communications sont sabotées. Certaines parties, elle est bavarde : elle apprend alors son camp, et tout le monde entend trois rôles possibles pour le joueur regardé, dont le vrai."],
      ["Traqueur", "En réunion, il vote pour un joueur (son vote est annulé, il peut revoter). Pendant la manche suivante, il voit dans quelle salle se trouve ce joueur, puis il reçoit tout son trajet à la réunion d'après. Deux fois par partie."],
      ["Mentaliste", "Coéquipier. Pendant une réunion, il vote pour deux joueurs l'un après l'autre (ses votes sont annulés) et apprend en privé s'ils sont du même camp. Il peut voter pour lui-même pour comparer quelqu'un à lui."],
      ["Mécanicien", "Coéquipier. Il court 20 % plus vite tant qu'un sabotage est actif. Les communications sont réparées dès qu'il se met sur leur console, et le réacteur (laboratoire, crash) dès qu'il pose la main sur une des deux consoles."],
      ["Petite fille", "Elle lit les chats secrets des imposteurs et du couple, sans savoir qui parle. À chaque réunion, elle vote pour un joueur (son vote est annulé, elle peut revoter) et voit en privé pour qui ce joueur vote. Quand les lumières sont coupées, elle court plus vite."],
    ]},
    { id: "neutral", title: "Rôles neutres", color: C.neutral, intro: "Ils gagnent EN PLUS du camp gagnant, quel qu'il soit, si leur objectif est rempli.", roles: [
      ["Survivant", "Il gagne avec les gagnants s'il est encore en vie à la fin. Ses tâches aident les coéquipiers. Pour le jeu, il est Ingénieur : son bouton vent lui fait enfiler un gilet (il ressort tout de suite de la vent), qui le protège d'un kill pendant quelques secondes. Il a un gilet au départ, un de plus à la moitié de ses tâches et un de plus quand il les a toutes faites."],
      ["Collectionneur", "Neutre. Il collectionne les votes contre lui : quand il en a reçu assez au total sur la partie (pas le sien), il gagne avec les gagnants à la fin, même s'il est mort. En couple, tout le couple gagne alors avec lui. Il a 8 tâches (elles n'aident pas les équipiers) : à 4 tâches finies, puis quand elles sont toutes finies, il gagne un vote double. S'il vote pour lui-même, les votes reçus à cette réunion comptent double (1 vote = 2, 4 votes = 8)."],
      ["Parieur", "Chaque fois qu'il vote pour un imposteur en réunion, il gagne un point. Avec assez de points, il a gagné son pari : il gagne avec les gagnants, même s'il est mort. Il a des tâches (qui n'aident pas les équipiers) : à la moitié, puis quand il les a toutes faites, il gagne un vote en plus pour la réunion suivante : il vote, puis revote (la même personne ou une autre). Chaque imposteur différent visé dans une réunion lui rapporte un point."],
      ["Avocat", "Il reçoit un client, un coéquipier ou un rôle solo (sans connaître son rôle), qu'il voit en jaune. Si son client est vivant à la fin, l'Avocat gagne avec les gagnants. Il a des tâches : quand il les a toutes faites, il peut protéger son client à une réunion en votant pour lui (son vote est annulé, il peut revoter) : les votes contre son client ne comptent pas. Si le client meurt, l'Avocat devient simple coéquipier."],
    ]},
    { id: "solo", title: "Rôles solo", color: C.solo, intro: "Ils gagnent SEULS : la partie s'arrête dès que l'un d'eux réussit. Ils n'ont pas de tâches (sauf le Task-man, et une seule pour le Joueur de flûte).", roles: [
      ["Task-man", "Il a plus de tâches que les autres, mais une seule tâche longue : le reste en tâches courtes et communes. S'il les finit toutes en restant en vie, il gagne seul. Chaque tâche finie le rend 2 % plus rapide."],
      ["Joueur de flûte", "Il charme les joueurs en restant immobile à côté d'eux, ou en votant pour eux en réunion. Quand tout le monde est charmé (les morts comptent), il gagne seul. Quand il en a charmé beaucoup, la liste des charmés est annoncée à tous. Il peut voter pour lui-même pour se mettre dans cette liste et bluffer : ce vote se voit comme un vote normal, mais il ne compte pas. Il a une tâche : quand il l'a finie, à UNE réunion de son choix, son premier vote donne une flûte puis s'annule, et il revote pour donner une deuxième flûte."],
      ["Bouffon", "Il gagne seul s'il se fait éjecter par un vote ; son vote contre lui-même s'affiche, mais il ne compte pas. Quand il ne reste plus beaucoup de joueurs, il devient coéquipier. S'il y a des modificateurs dans la partie, il a de grandes chances d'en recevoir un négatif."],
      ["Ange déchu", "Il reçoit une cible, en violet pour lui. Si elle est éjectée en réunion pendant qu'il est en vie, il gagne seul. Si sa cible meurt autrement, ou quand il reste peu de joueurs, il devient coéquipier."],
      ["Cupidon et couple", "Cupidon choisit deux amoureux en restant immobile à côté d'eux (ou le couple est tiré au hasard). Les amoureux se voient en rose. Si l'un meurt, l'autre meurt aussi (si l'un est éjecté, l'autre meurt sans laisser de corps). Ils gagnent ensemble s'ils sont les derniers en vie ; tant que Cupidon est vivant, ils doivent gagner à trois avec lui. Cupidon gagne avec le couple, même s'il est mort. À la première réunion après la formation du couple, Cupidon apprend les rôles des deux amoureux. Sans Cupidon, deux amoureux du même camp gagnent aussi avec leur camp. En réunion, Cupidon peut protéger un amoureux de l'éjection en votant pour lui (ça ne marche pas à tous les coups)."],
      ["Vautour", "Solo. Quand il signale un corps, il le mange : pas de réunion, et plus personne ne peut le signaler. S'il mange 3 corps en restant en vie, il gagne seul. Il est prévenu quelques secondes après chaque mort, puis apprend 5 secondes plus tard dans quelle salle est le corps."],
      ["Tango", "Il connaît les imposteurs (en rouge pour lui). S'il reste collé à eux assez longtemps au total, en restant en vie, il gagne seul. S'il n'y a plus d'imposteur en vie, il devient coéquipier."],
      ["Martyr", "S'il se fait tuer par un imposteur au début de la partie, il gagne seul. Éjecté, il perd. S'il survit trop longtemps, il devient coéquipier."],
    ]},
    { id: "imp", title: "Rôles imposteurs", color: C.modimp, intro: "Ils jouent avec les imposteurs, avec un pouvoir en plus.", roles: [
      ["Virus", "Quand il est le dernier imposteur en vie (et qu'il reste assez de coéquipiers), son kill infecte sa cible au lieu de la tuer : l'infecté rejoint les imposteurs et tue en caressant son familier."],
      ["Déménageur", "Ses premiers kills envoient le corps de la victime ailleurs sur la carte."],
      ["Serial killer", "Son cooldown de kill commence plus long (25 secondes), puis baisse à chaque kill, sans jamais descendre sous 14 secondes."],
      ["Blackout", "Les sabotages qu'il lance sont plus forts : lumières impossibles à réparer pendant un moment, lumières qui baissent pendant le réacteur. Quand il sabote les communications, un joueur au hasard (jamais un imposteur) est téléporté sur lui, et il peut le tuer tout de suite. Tant qu'un sabotage est actif, il court plus vite."],
      ["Vampire", "Son kill est une morsure : la victime ne meurt pas tout de suite, mais quelques secondes plus tard, là où elle se trouve."],
      ["Grimeur", "Il passe pour un coéquipier auprès du Montreur d'ours et de la Voyante, et le corps de ses victimes ne peut pas être signalé pendant un moment. Tant qu'il est en vie, il peut aussi grimer son allié imposteur auprès d'eux, et cacher ses kills à l'Enquêteur de génie (ni alerte du cadavre, ni suspects). Une fois par partie, il peut voter pour un joueur pour le GRIMER (son vote est annulé, il peut revoter) : ce joueur passe pour un imposteur auprès de la Voyante, de l'Enquêteur de génie et du Montreur d'ours, dès le vote et jusqu'à la fin de la réunion suivante."],
      ["Montagnard", "Imposteur. Son bouton Disparaître pose un piège invisible à ses pieds (il ne disparaît pas, aucun menu) (2 pièges). Un joueur qui marche dessus est immobilisé 5 secondes et le Montagnard est prévenu. S'il le tue pendant ce temps, il récupère son piège."],
      ["Kamikaze", "Imposteur. Son bouton Disparaître déclenche tout de suite une explosion (il ne disparaît pas, et aucun menu ne s'ouvre) : tous les joueurs autour de lui meurent (même les imposteurs), et lui aussi. En Ranked, chaque mort de l'explosion compte comme un de ses kills, et sa mort ne lui fait pas perdre de points."],
      ["Pingouin", "Son premier appui sur Tuer enlève sa cible : elle est collée à lui et le suit partout, à la vue de tous. Il réappuie sur Tuer pour la tuer où il veut, quand il veut (sans attendre). S'il attend trop, elle meurt d'elle-même ; si une réunion commence avant, elle est relâchée vivante."],
    ]},
  ];
  if (SAISON1) for (const g of GUIDE) if (S1_ROLES[g.id]) g.roles.unshift(S1_ROLES[g.id]); // 1.0 : en tête de leur camp
  /** Description d'un role du guide (sondage des roles, 21/12/2026). Le Juge est un role du jeu, pas du mod. */
  const aideRole = nom => { if (nom === "Juge") return "Rôle d'Among Us (réglé dans les options du jeu, pas par le mod)."; for (const g of GUIDE) for (const [n, d] of g.roles) if (n === nom) return d; return ""; };
  const MODIFIERS = [
    ["Rapide / Lent", "Il court plus vite (125 %) ou moins vite (75 %)."],
    ["Torche / Myope", "Il voit plus loin (150 %) ou moins loin (60 %)."],
    ["Lampiste", "Il voit presque normalement pendant le sabotage des lumières."],
    ["Coriace", "Le premier kill sur lui échoue (une fois)."],
    ["Appât", "Celui qui le tue signale son corps tout de suite."],
    ["Contagieux", "Celui qui le tue a un cooldown de kill doublé."],
    ["Paresseux", "Il a environ moitié moins de tâches."],
    ["Bras long", "Imposteur : sa distance de kill est plus longue."],
    ["Inuit", "Pendant la Tempête de neige, il n'est pas ralenti et ne meurt pas de froid : dehors, il court même 10 % plus vite."],
    ["Givré", "S'il meurt, son tueur est ralenti de 15 % pendant 10 secondes. S'il est éjecté, tous ceux qui ont voté contre lui le sont."],
    ["Père Noël", "À chaque réunion, il vote pour un joueur (son vote est annulé, il peut revoter) : ce joueur reçoit un modificateur au hasard en cadeau, s'il n'en a pas déjà un."],
  ];
  const MODES = [
    ["Normal", "Chaque rôle a sa chance d'être tiré (ou un nombre fixe de rôles par camp, si le host l'a choisi)."],
    ["Chaos", "Tous les rôles activés sont tirés : presque tout le monde a un rôle."],
    ["Tous contre un", "Un seul imposteur, mais plus fort : cooldown réduit, longue distance de kill, meilleure vision."],
    ["Soirée solos", "Aucun imposteur : seulement des rôles solo et neutres, tous tirés."],
  ];
  const EVENTS = [
    ["Brouillard", "Pendant une manche, tout le monde voit moins loin (jamais moins que quand les lumières sont coupées : il ne s'ajoute ni au sabotage ni au Souffle polaire)."],
    ["Sprint", "Pendant une manche, tout le monde court plus vite."],
    ["Bouton cassé", "Pendant une manche, pas de réunion d'urgence (les corps se signalent toujours)."],
    ["Votes à découvert", "À cette réunion, les votes ne sont pas anonymes."],
    ["Panne générale", "Les lumières sautent juste après la réunion."],
    ["Lune de sang", "Pendant une manche, quand les lumières sont coupées, les imposteurs tuent plus vite (cooldown de kill à 50 %) et courent plus vite (130 %)."],
    ["Grand mélange", "Pendant une manche, si les communications sont sabotées, tout le monde échange de couleur, de tenue et de pseudo."],
    ["Tempête de neige", "Pendant une manche, dehors (pas dans les couloirs), tout le monde avance 10 % moins vite, et au bout de 30 secondes dehors sans rentrer, on meurt de froid. Seulement sur les cartes avec un extérieur (Polus, Airship...)."],
  ];
  const COMMANDS = [
    ["/info nom-du-rôle", "L'explication d'un rôle ou d'un modificateur, en privé (ex. /info bouffon). /info seul : la liste des rôles activés."],
    ["/roles", "Vivant : la composition de la partie (juste les rôles). Mort : qui a quel rôle."],
    ["/taches", "Mort : tes tâches se valident pour aider ton équipe."],
    ["/resume", "Au lobby : le résumé de la dernière partie."],
    ["/prereglage", "Le préréglage Ranked de la prochaine partie (A, B ou C) et ses rôles."],
    ["/cmd impo message", "Chat secret des imposteurs (avec l'infecté du Virus et l'Espion, qui ne voit pas qui parle). Personne d'autre ne le voit. Avec BetterVanilla : /w NomDuHost impo message."],
    ["/cmd couple message", "Chat secret du couple et de son Cupidon. Avec BetterVanilla : /w NomDuHost couple message."],
    ["!ranked (host)", "Le host active ou coupe les parties classées. Activées : SusMod applique le préréglage tiré au sort et l'annonce dans le chat."],
  ];
  const roleCards = (list, color) => `<div class="guide-roles">${list.map(([n, t]) => `<div class="role" style="--c:${color}"><b>${esc(n)}</b><p>${esc(t)}</p></div>`).join("")}</div>`;
  // Reglages de chaque role (menu F8 du mod) : [nom du reglage, valeur par defaut, ce qu'on peut choisir]
  const OUI_NON = "oui ou non";
  const ROLE_SETTINGS = {
    "Maire": [["Élection secrète à la 1re réunion d'urgence", "oui", OUI_NON],
      ["Tâches à faire avant que le vote double compte", "3", "de 0 à 10 (0 = tout de suite)"]],
    "Jumeaux": [["Alerte quand son jumeau meurt", "oui", OUI_NON], ["Moment exact de sa mort, en privé à la réunion", "oui", OUI_NON],
      ["Alerte et vote annulé s'il vote contre son jumeau", "oui", OUI_NON], ["Révélation du pseudo de l'autre", "oui", OUI_NON],
      ["Tâches à finir pour la révélation", "70 %", "de 10 à 100 %"]],
    "Enquêteur": [["Tâches à finir avant l'enquête", "0 % (dès le début)", "de 0 à 100 %"], ["Enquêteur de génie", "oui", OUI_NON],
      ["Tâches à finir avant le génie", "70 %", "de 0 à 100 %"], ["Position d'un cadavre : délai maximum", "10 s", "de 1 à 30 s"],
      ["Nombre de suspects par corps signalé", "3", "de 2 à 5"]],
    "Montreur d'ours": [["Distance pour « croiser » un imposteur", "3", "de 1 à 6 (distance de kill : courte 1, moyenne 2, longue 2,5)"],
      ["Dire aussi combien d'imposteurs il a croisés", "non", OUI_NON], ["Pause sans détection au début et après chaque réunion", "10 s", "de 0 à 30 s"]],
    "Shérif": [["Tirs par partie", "2", "de 1 à 5"], ["Délai entre deux tirs (et après chaque réunion)", "25 s", "de 5 à 90 s"],
      ["Un tir sur un rôle solo le tue aussi", "non", OUI_NON + " (non : le Shérif meurt)"]],
    "Voyante": [["Visions par partie (une par réunion)", "2", "de 1 à 5"],
      ["Tâches par vision (la 1re après ce nombre de tâches faites, la 2e après le double)", "5", "de 0 à 10 (0 = tout de suite)"],
      ["Chance d'être bavarde (tirée à chaque partie)", "0 %", "de 0 à 100 %"]],
    "Montagnard": [["Pièges", "2", "de 1 à 5"], ["Immobilisé pendant", "5 s", "de 2 à 15 s"], ["Taille du piège", "0,6", "de 0,3 à 1,5"]],
    "Kamikaze": [["Rayon de l'explosion", "2,5", "de 0,5 à 5 (kill courte 1, moyenne 1,8, longue 2,5)"],
      ["Délai avant de pouvoir exploser (début de partie et après chaque réunion)", "15 s", "de 0 à 60 s"]],
    "Mentaliste": [["Comparaisons par partie", "une par réunion", "de 1 à 10, ou sans limite"]],
    "Mécanicien": [["Vitesse pendant un sabotage", "+20 %", "de 0 à 50 %"], ["Coms réparées en s'y mettant", "oui", OUI_NON], ["Réacteur réparé d'une main", "oui", OUI_NON]],
    "Petite fille": [["Lit les chats secrets (sans pseudos)", "oui", OUI_NON], ["Vote sur un joueur = voit son vote", "oui", OUI_NON], ["Vitesse quand les lumières sont coupées", "+15 %", "de 0 à 50 %"]],
    "Survivant": [["Gilet avec le bouton vent (Ingénieur)", "oui", OUI_NON], ["Durée d'un gilet", "10 s", "de 3 à 30 s"], ["Gilets au départ", "1", "de 0 à 5"], ["+1 gilet à la moitié / à la fin des tâches", "oui / oui", OUI_NON]],
    "Collectionneur": [["Votes reçus pour gagner (toute la partie)", "6", "de 1 à 20"], ["Tâches", "8", "de 0 à 10"], ["Vote double à (puis quand toutes sont finies)", "4 tâches", "de 1 à 10"]],
    "Parieur": [["Bons votes pour gagner son pari", "3", "de 1 à 6"], ["Tâches (vote en plus à la moitié et à la fin)", "8", "de 0 à 15"]],
    "Avocat": [["Tâches (protection quand toutes faites)", "5", "de 0 à 15"], ["Protections par partie", "1", "de 0 à 5"]],
    "Task-man": [["Tâches en plus de celles des coéquipiers", "3", "de 1 à 10"], ["Dont tâches longues", "1", "de 0 à 3"], ["Vitesse en plus à chaque tâche finie", "+2 %", "de 0 à 10 %"]],
    "Joueur de flûte": [["Flûte en restant immobile près d'un joueur", "oui", OUI_NON], ["Temps immobile à côté du joueur", "3 s", "de 1 à 10 s"],
      ["Charmer tout le groupe autour de lui", "non", OUI_NON + " (non : seulement le plus proche)"], ["Délai entre deux flûtes", "13 s", "de 5 à 120 s"],
      ["Flûte avec son vote (et auto-charme : vote sur lui affiché, pas compté)", "oui", OUI_NON], ["Liste des charmés annoncée à partir de", "50 % de charmés", "de 0 à 100 %"], ["Tâches (finies : double flûte à une réunion)", "1", "de 0 à 10"]],
    "Bouffon": [["Devient coéquipier quand il reste", "4 joueurs", "de 0 à 10 (0 = jamais)"], ["Tâches reçues quand il devient coéquipier", "0", "de 0 à 5"],
      ["Gagne quand même s'il est éjecté par le Juge", "non", OUI_NON],
      ["Chance de recevoir un modificateur négatif (si les modificateurs sont actifs)", "75 %", "de 0 à 100 %"]],
    "Ange déchu": [["Devient coéquipier quand il reste", "4 joueurs", "de 0 à 10 (0 = jamais)"], ["Tâches reçues quand il devient coéquipier", "0", "de 0 à 5"]],
    "Cupidon et couple": [["Couple tiré au hasard à la place de Cupidon", "0 %", "de 0 à 100 %"], ["Couple tiré au hasard dans les parties sans Cupidon", "0 %", "de 0 à 100 %"],
      ["Temps immobile pour choisir un amoureux", "3 s", "de 1 à 10 s"], ["Bouclier (voter pour un amoureux)", "oui", OUI_NON], ["Boucliers par partie", "1", "de 1 à 3"],
      ["Chance que le bouclier marche", "50 %", "de 10 à 100 %"], ["Tâches reçues quand Cupidon devient coéquipier", "0", "de 0 à 5"],
      ["Amoureux éjecté : l'autre meurt sans laisser de corps", "oui", OUI_NON + " (non : son corps apparaît à la table de réunion)"]],
    "Vautour": [["Corps à manger pour gagner", "3", "de 1 à 8"], ["Alerte de mort après", "5 s", "de 0 à 30 s"], ["Salle du corps après l'alerte", "5 s", "de 0 à 30 s"]],
    "Traqueur": [["Traques par partie", "2", "de 0 à 10 (0 = sans limite)"]],
    "Tango": [["Temps de danse pour gagner (au total)", "1 min 30", "de 30 s à 5 min"], ["Portée de danse", "2", "de 1 à 6 (kill courte 1, moyenne 1,8, longue 2,5)"], ["Bonus de vitesse quand il va vers un imposteur", "5 %", "de 0 à 30 %"]],
    "Martyr": [["Doit être tué avant la réunion n°", "2", "de 1 à 5"]],
    "Virus": [["Coéquipiers vivants minimum pour infecter", "6", "de 1 à 15"], ["Annoncer l'infection à tous (sans le nom)", "oui", OUI_NON]],
    "Déménageur": [["Corps déménagés par partie", "1", "de 1 à 3"]],
    "Serial killer": [["Cooldown de kill au départ", "25 s", "de 5 à 90 s"], ["Baisse à chaque kill", "3 s", "de 1 à 15 s"],
      ["Nombre de baisses maximum", "4", "de 1 à 10"], ["Cooldown minimum", "14 s", "de 1 à 60 s"]],
    "Blackout": [["Lumières impossibles à réparer pendant", "5 s", "de 0 à 30 s"], ["Vitesse pendant un sabotage", "+10 %", "de 0 à 50 %"],
      ["Coms : un joueur téléporté sur lui, kill tout de suite", "oui", OUI_NON],
      ["Réacteur : les lumières baissent petit à petit", "oui", OUI_NON]],
    "Vampire": [["Mort de la victime après la morsure", "10 s", "de 3 à 30 s"]],
    // 1.0 : saison 1 « Grand Froid »
    "Bonhomme de neige": [["Vitesse perdue quand il fond", "20 %", "de 5 à 50 %"], ["Ralenti après l'attaque : au plus tôt", "10 s", "de 0 à 60 s"],
      ["Ralenti après l'attaque : au plus tard", "15 s", "de 0 à 60 s"]],
    "Souffle polaire": [["Durée du souffle", "8 s", "de 3 à 20 s"], ["Vision des joueurs touchés", "25 % de la normale", "de 10 à 90 %"],
      ["Vitesse des joueurs touchés", "85 % de la normale", "de 50 à 100 %"], ["Vitesse du souffleur pendant son souffle", "+10 %", "de 0 à 50 %"]],
    "Yéti": [["Dévorations pour gagner", "3", "de 1 à 6"], ["Première dévoration après", "15 s", "de 0 à 60 s"], ["Délai entre deux dévorations", "25 s", "de 10 à 120 s"],
      ["Portée de dévoration", "2,5 (longue)", "de 1 à 4 (kill courte 1, moyenne 1,8, longue 2,5)"]],
    "Grimeur": [["Corps impossible à signaler pendant", "10 s", "de 0 à 30 s"], ["Grimer un joueur par vote", "oui, une fois par partie", "de 0 à 5 fois"], ["Durée du grimage", "jusqu'à la fin de la réunion suivante", "jusqu'à 3 réunions"],
      ["Son allié passe aussi pour un coéquipier (Voyante, Montreur d'ours)", "50 %", "de 0 à 100 % (tant que le Grimeur est en vie)"],
      ["Kill caché à l'Enquêteur de génie (ni cadavre, ni suspects)", "50 %", "de 0 à 100 %"]],
    "Pingouin": [["Temps maximum de transport", "10 s", "de 5 à 30 s"],
      ["À la fin du temps, la victime meurt", "oui", OUI_NON + " (non : elle est relâchée et son cooldown repart)"],
      ["Sa vitesse quand il porte quelqu'un", "100 %", "de 50 à 100 %"]],
  };
  const ROLE_NOTES = {
    "Maire": "Il existe aussi un rôle « Maire dès le début », tiré comme les autres rôles (désactivé par défaut) : ces parties-là, pas d'élection.",
    "Petite fille": "Jamais donnée au host (le jeu ne permet pas de lui montrer les votes).",
    "Yéti": "Le temps passé dans les bouches d'aération et le délai entre deux passages sont ceux des Ingénieurs, réglés dans les options du jeu.",
    "Souffle polaire": "Deux fois par manche = deux fois entre deux réunions, avec 30 secondes d'attente après la fin du premier souffle. La vision ne descend jamais plus bas que quand les lumières sont coupées.",
    "Pingouin": "Son 2e appui sur Tuer doit venir au moins 2 secondes après le premier (limite de BetterVanilla).",
  };
  function openRoleSheet(campId, name) {
    const camp = GUIDE.find(c => c.id === campId);
    const role = camp && camp.roles.find(r => r[0] === name);
    if (!role) return;
    const sets = ROLE_SETTINGS[name] || [];
    showSheet(`<header><span class="dot big" style="background:${camp.color}"></span><h2 style="margin:0">${esc(name)}</h2>
        <span class="tag" style="color:${camp.color}">${esc(camp.title)}</span><button class="close" id="close">Fermer</button></header>
      <p style="margin:14px 0 0">${esc(role[1])}</p>
      <h3>Réglages possibles</h3>
      ${sets.length ? `<div class="set-list">${sets.map(([label, def, range]) => `<div class="set"><b>${esc(label)}</b>
        <div class="val">Par défaut : <em>${esc(def)}</em> · réglable : ${esc(range)}</div></div>`).join("")}</div>`
        : `<div class="muted">Pas de réglage particulier pour ce rôle.</div>`}
      ${ROLE_NOTES[name] ? `<div class="note-line">${esc(ROLE_NOTES[name])}</div>` : ""}
      <div class="note-line">Comme tous les rôles, le host choisit s'il est activé et sa chance d'être tiré dans une partie (50 % par défaut).
        Il règle tout dans le menu du mod (touche F8) ; en partie, tape <b>/info</b> suivi du nom du rôle pour avoir les valeurs du moment.</div>`);
    document.getElementById("sheet").classList.add("small");
  }

  function bindGuideNav() {
    main.querySelectorAll(".guide-nav a").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      const t = document.querySelector(a.getAttribute("href"));
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }
  // Onglet Roles : une tablette par role, en bref
  function renderGuide() {
    main.innerHTML = `
      <div class="card"><h2>Les rôles du mod en bref</h2>
        <p style="margin:0">Dans nos parties, le host utilise le mod <b>SusMod</b> : en plus des rôles du jeu, certains joueurs reçoivent un <b>rôle secret</b>
        (message privé au début de la partie, et son nom au-dessus de leur tête). Il y a quatre camps : les <b>coéquipiers</b>, les <b>imposteurs</b>,
        les <b>solos</b> (qui gagnent seuls) et les <b>neutres</b> (qui gagnent en plus des gagnants). Pas besoin d'installer quoi que ce soit : tout passe par le host.
        Les temps, nombres et pourcentages de chaque rôle sont réglés par le host ; en partie, tape <b>/info</b> suivi du nom du rôle pour avoir le détail.</p>
      </div>
      ${SAISON1 ? `<div class="card s1-card" style="margin-top:14px"><h2>Saison 1 · Grand Froid : 3 nouveaux rôles</h2>
        <p style="margin:0">Un rôle par camp pour l'hiver : le <b>Bonhomme de neige</b> (coéquipier), le <b>Souffle polaire</b> (imposteur) et le <b>Yéti</b> (solo).
        Ils sont en tête de leur camp ci-dessous, avec l'étiquette « Nouveau ». Pendant la saison, la <b>Tempête de neige</b> et le modificateur <b>Inuit</b> sont aussi de la partie.</p></div>` : ""}
      <div class="guide-nav" style="margin-top:14px">${GUIDE.map(c => `<a href="#g-${c.id}">${esc(c.title)}</a>`).join("")}</div>
      ${GUIDE.map(c => `<h2 id="g-${c.id}" style="color:${c.color}">${esc(c.title)}</h2><div class="camp-intro">${esc(c.intro)}</div>
        <div class="guide-roles">${c.roles.map(([n, t, nv]) => `<button class="role" style="--c:${c.color}" data-camp="${c.id}" data-role="${esc(n)}">
          <b>${esc(n)}${nv ? ` <span class="role-new">Nouveau · Saison 1</span>` : ""}</b><span class="txt">${esc(t)}</span><span class="more">Voir les réglages ›</span></button>`).join("")}</div>`).join("")}`;
    bindGuideNav();
    main.querySelectorAll("button.role").forEach(b => b.addEventListener("click", () => openRoleSheet(b.dataset.camp, b.dataset.role)));
  }
  // Rotation Ranked (21/12/2026) : prereglages de la saison, tires au sort pour chaque partie classee (donnees /donnees)
  let ROTATION = [];
  // Titres de lobby (25/12/2026) : uid -> titre EQUIPE des joueurs lies (public). Affiche a cote du pseudo.
  let TITRES = {};
  let LIES = new Set(); // 1.0 : joueurs lies (leurs succes de saison sont visibles sur leur profil)
  // 1.0 : style des titres (SusPseudos.styleTitre) et couleur du pseudo par rang (memes couleurs qu'en jeu, sans surlignage)
  let TITRES_ID = {}, COULEURS_P = {};
  const titreObj = uid => TITRES[uid] ? { id: TITRES_ID[uid] || "", nom: TITRES[uid] } : null;
  /** Titre equipe en badge (taille "" : tableaux, "m" : profil, "l" : inventaire). */
  const titreJ = (uid, taille) => { const t = titreObj(uid); if (!t) return "";
    return window.SusPseudos ? SusPseudos.badgeTitre(t, taille) : `<span class="titre-j">${esc(t.nom)}</span>`; };
  /** Pseudo dans la couleur choisie par le joueur (rang debloque), sinon texte normal. */
  const nomJ = (uid, nom) => window.SusPseudos && COULEURS_P[uid] ? SusPseudos.htmlPseudo(nom, COULEURS_P[uid]) : esc(nom);
  const jolieSection = s => s.replace(/^Role/, "").replace(/^Mod(?=[A-Z])/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
  function rotationHtml() {
    if (!ROTATION.length) return "";
    const total = ROTATION.filter(p => p.lettre !== "V").reduce((s, p) => s + (p.poids || 1), 0); // V (Ranked vanilla) n'est jamais tire au sort
    return `<h2 id="g-rotation">Préréglages Ranked</h2><div class="camp-intro">${ROTATION.length > 1
        ? `Pour chaque partie classée, un de ces préréglages est tiré au sort (jamais deux fois de suite le même chez un host). Le host n'a rien à régler : SusMod l'applique tout seul et l'annonce dans le chat. En partie, tape /prereglage pour savoir lequel est tiré.`
        : `Le préréglage des parties classées. Le host n'a rien à régler : SusMod l'applique tout seul.`}</div>
      <div class="guide-roles">${ROTATION.map(p => `<div class="role" style="--c:var(--gold, #D6B46E)"><b>Préréglage ${esc(p.lettre)} · ${esc(p.nom)}</b>
        <p>${p.lettre === "V" ? `Ranked vanilla : jamais tiré au sort, le host le choisit (!ranked vanilla ou sa tablette F8). Même classement.<br>` : ROTATION.length > 1 ? `Sort environ ${Math.round((p.poids || 1) * 100 / total)} % du temps.<br>` : ""}Rôles du mod : ${p.mod && p.mod.length ? esc(p.mod.map(jolieSection).join(", ")) : "aucun"}.<br>Rôles du jeu : ${p.jeu && p.jeu.length ? esc(p.jeu.join(", ")) : "aucun"}.</p></div>`).join("")}</div>`;
  }
  // Onglet Parametres divers : tout le reste du mod (modificateurs, modes, evenements, commandes)
  function renderParams() {
    main.innerHTML = `
      <div class="card"><h2>Paramètres divers</h2>
        <p style="margin:0">Tout ce que le mod ajoute en plus des rôles : les modificateurs, les modes de jeu, les évènements et les commandes du chat.
        Les valeurs indiquées sont celles par défaut ; le host peut les régler.</p>
      </div>
      <div class="guide-nav" style="margin-top:14px">${ROTATION.length ? `<a href="#g-rotation">Préréglages Ranked</a>` : ""}<a href="#g-mods">Modificateurs</a><a href="#g-modes">Modes de jeu</a><a href="#g-events">Évènements</a><a href="#g-cmds">Commandes du chat</a></div>
      ${rotationHtml()}
      <h2 id="g-mods">Modificateurs</h2><div class="camp-intro">Un bonus ou un malus donné EN PLUS du rôle (au plus trois par partie, un par joueur).
        L'Espion en reçoit toujours un positif et le Bouffon souvent un négatif. Un coéquipier sans rôle a trois fois plus de chances
        de recevoir un modificateur négatif, et un imposteur sans rôle trois fois plus de chances d'en recevoir un positif.</div>
      ${roleCards(MODIFIERS, C.pink)}
      <h2 id="g-modes">Modes de jeu</h2><div class="camp-intro">Choisis par le host avant la partie, annoncés à tous au début.</div>
      ${roleCards(MODES, "#8b6cff")}
      <h2 id="g-events">Évènements de partie</h2><div class="camp-intro">Si le host les active : à certaines réunions, un évènement est annoncé à tous.</div>
      ${roleCards(EVENTS, "#5fd4c4")}
      <h2 id="g-cmds">Commandes du chat</h2><div class="camp-intro">À taper dans le chat ; la réponse arrive en message privé.</div>
      ${roleCards(COMMANDS, "#c9d1e0")}`;
    bindGuideNav();
  }

  // Patch notes (17/12) : la plus recente en haut. A completer a chaque version du mod ou du site.
  const MOD_VERSION = "0.7";
  // Vide pour l'instant (choix du joueur, 17/12). Format d'une entree, la plus recente en haut :
  // { d: "17/12/2026", v: "2.0.6", k: "mod" (ou "site"), t: "Titre", items: ["Changement 1", "Changement 2"] }
  // Patch notes : ecrits et publies depuis l'espace admin (table patch_notes), recus avec /donnees (20/12/2026).
  // Format interne : { d: "17/12/2026", v: version, k: "mod" | "site" | "launcher", t: titre, sections: [{ h, c, items }] }.
  let PATCH_NOTES = [];
  const PATCH_TYPES = { mod: "Mod", site: "Site", launcher: "Launcher" };
  function setPatchNotes(list) {
    PATCH_NOTES = (Array.isArray(list) ? list : []).filter(p => p && typeof p.titre === "string" && Array.isArray(p.sections)).map(p => ({
      d: /^\d{4}-\d{2}-\d{2}$/.test(p.jour || "") ? p.jour.slice(8, 10) + "/" + p.jour.slice(5, 7) + "/" + p.jour.slice(0, 4) : String(p.jour || ""),
      v: p.version || "", k: PATCH_TYPES[p.type] ? p.type : "mod", t: p.titre,
      sections: p.sections.filter(x => x && Array.isArray(x.items)).map(x => ({ h: String(x.h || ""), c: String(x.c || ""), items: x.items.map(String) })),
    }));
  }
  const patchLabel = p => PATCH_TYPES[p.k] + (p.v ? " " + p.v : "");
  const patchColor = p => p.k === "site" ? "var(--gold)" : p.k === "launcher" ? "var(--modcrew)" : "var(--crew)";
  function renderPatch() {
    if (!PATCH_NOTES.length) {
      main.innerHTML = `<div class="empty">Pas encore de patch notes.<br>Les prochaines nouveautés du mod et du site apparaîtront ici.</div>`;
      return;
    }
    main.innerHTML = `
      <div class="patches">${PATCH_NOTES.map(p => `<div class="patch ${p.k}">
        <div class="patch-head"><span class="tag" style="color:${patchColor(p)}">${esc(patchLabel(p))}</span>
          <b>${esc(p.t)}</b><span class="muted small when">${esc(p.d)}</span></div>
        ${p.sections.map(s => `${s.h ? `<h4 class="patch-sec ${esc(s.c)}">${esc(s.h)}</h4>` : ""}
          <ul>${s.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`).join("")}</div>`).join("")}</div>`;
  }

  // ---------------------------------------------------------------- navigation (refonte 18/12) : 7 entrees, sous-onglets pour Statistiques et Guide
  const STATS_SUB = { classements: { t: "Tops et records" }, couleurs: { t: "Couleurs" }, roles: { t: "Camps et rôles" } };
  const GUIDE_SUB = { guide: { t: "Rôles" }, params: { t: "Paramètres divers" } };
  let statsSub = "classements", guideSub = "guide";
  const groupOf = t => STATS_SUB[t] ? "stats" : GUIDE_SUB[t] ? "guide" : t;
  /** Jours avant la fin de la saison en cours (heure de Paris), ou null s'il n'y a pas de date de fin (intersaison sans saison prevue). */
  const daysToSeasonEnd = () => { const i = SusRanked.seasonInfo(currentSeason()); return i.finIso ? Math.max(0, Math.ceil((Date.parse(i.finIso) - Date.now()) / 86400000)) : null; };
  const seasonEndText = () => { const d = daysToSeasonEnd(); return d == null ? "pas de date de fin" : "fin de saison dans " + pl(d, "jour", "jours"); };
  const PAGES = {
    ranked: () => ({ crumb: `Ranked · <b>${esc(seasonTag(seasonSel || currentSeason()))}</b>`, title: `Classement · <em>${esc(seasonName(seasonSel || currentSeason()))}</em>`,
      sub: `Seules les parties classées comptent · ${seasonEndText()}` }),
    joueurs: () => ({ crumb: "Statistiques", title: "Joueurs", sub: "Toutes les parties, classées et amicales. Clique sur un joueur pour sa fiche." }),
    parties: () => ({ crumb: "Historique", title: "Parties", sub: "De la plus récente à la plus ancienne. Clique sur une partie pour le détail." }),
    stats: () => ({ crumb: "Statistiques", title: esc(STATS_SUB[tab].t), sub: "Records, couleurs, camps et rôles sur toutes les parties.", seg: viewSeg("subnav", STATS_SUB, tab) }),
    guide: () => ({ crumb: "Guide du mod", title: esc(GUIDE_SUB[tab].t), sub: "Tout ce que le mod SusMod ajoute au jeu.", seg: viewSeg("subnav", GUIDE_SUB, tab) }),
    sondage: () => ({ crumb: "Sondage", title: "Les rôles du <em>Ranked</em>", sub: "Ton rôle préféré et celui que tu aimes le moins, parmi les rôles des préréglages Ranked A, B et C." }),
    lobbies: () => ({ crumb: "Ranked", title: "Lobbies ouverts", sub: "Les lobbies Ranked hébergés en ce moment avec Sus Launcher. Le code est réservé aux joueurs connectés." }),
    patch: () => ({ crumb: "Nouveautés", title: "Patch notes", sub: `Mod SusMod, site et launcher, du plus récent au plus ancien · version du mod : ${esc(MOD_VERSION)}` }),
  };
  function renderHead() {
    const g = groupOf(tab);
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === g));
    if (!PAGES[g]) { head.innerHTML = ""; return; } // accueil : la page a sa propre banniere
    const p = PAGES[g]();
    head.innerHTML = `<div class="crumbs">${p.crumb}</div>
      <div class="pagehead-row"><div><h1>${p.title}</h1>${p.sub ? `<p>${p.sub}</p>` : ""}</div>${p.seg || ""}</div>`;
    bindSeg("subnav", v => { tab = v; if (STATS_SUB[v]) statsSub = v; else guideSub = v; render(); });
  }
  function go(t) {
    tab = t === "stats" ? statsSub : t === "guide" ? guideSub : t;
    render();
    window.scrollTo({ top: 0 });
  }
  const bindGo = root => root.querySelectorAll("[data-go]").forEach(el => el.addEventListener("click", e => { e.preventDefault(); go(el.dataset.go); }));
  const promoCard = (title, text) => `<div class="card promo"><div class="kicker">Nouveau</div><h4>${esc(title)}</h4><p>${esc(text)}</p><a class="btn btn-gold" href="#" data-launcher>Télécharger le launcher</a></div>`;
  // Sus Launcher (20/12/2026) : fichier publie avec le site (telechargement/SusLauncher.exe), version lue dans config.json.
  const LAUNCHER_FICHIER = "telechargement/SusLauncher.exe";
  function launcherInfo() {
    showSheet(`<header><h2 style="margin:0">Sus Launcher</h2><button class="close" id="close">Fermer</button></header>
      <p class="muted" style="margin:14px 0 16px">Pour héberger des parties Ranked depuis ton PC. Le launcher installe BepInEx et le mod SusMod en un clic, garde SusMod à jour tout seul et lance le jeu.</p>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px">
        <a class="btn btn-gold" href="${LAUNCHER_FICHIER}" download>Télécharger pour Windows</a>
        <span class="muted" id="launcher-version" style="font-size:12.5px">Windows 10 et 11 · gratuit</span>
      </div>
      <ol style="margin:18px 0 12px;padding-left:20px;line-height:1.6;color:var(--muted)">
        <li>Il faut Among Us sur PC, version <b style="color:var(--text)">Steam</b> ou <b style="color:var(--text)">Epic Games</b> (pas la version Microsoft Store / Xbox).</li>
        <li>Ouvre <b style="color:var(--text)">SusLauncher.exe</b>. Si Windows affiche « Windows a protégé votre ordinateur », clique sur <b style="color:var(--text)">Informations complémentaires</b> puis <b style="color:var(--text)">Exécuter quand même</b> : le launcher n'a pas de certificat payant.</li>
        <li>Clique sur <b style="color:var(--text)">Installer</b> (BepInEx puis SusMod). Tu as déjà BetterVanilla ? Aucun souci : SusMod s'installe à côté.</li>
        <li>Sur la ligne <b style="color:var(--text)">Host</b>, choisis ton nom de host et clique sur <b style="color:var(--text)">Inscrire mon host</b> : ta clé est créée toute seule et tes parties comptent au Ranked.</li>
        <li>Clique sur <b style="color:var(--text)">Jouer</b>.</li>
      </ol>
      <p class="muted" style="margin:0 0 10px">Les autres joueurs (téléphone, console, PC) n'ont besoin de rien : le jeu normal suffit, et Sus Compagnon pour suivre leur rang.</p>
      <p class="muted" style="margin:0;font-size:11px;opacity:.7">This mod is not affiliated with Among Us or Innersloth LLC, and the content contained therein is not endorsed or otherwise sponsored by Innersloth LLC. Portions of the materials contained herein are property of Innersloth LLC. © Innersloth LLC.</p>`);
    document.getElementById("sheet").classList.add("small");
    fetch("config.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(c => {
      const v = c && c.launcher && typeof c.launcher.version === "string" ? c.launcher.version : null;
      const el = document.getElementById("launcher-version");
      if (v && el && /^[0-9.]+$/.test(v)) el.textContent = `Version ${v} · Windows 10 et 11 · gratuit`;
    }).catch(() => {});
  }
  const bindLauncher = root => root.querySelectorAll("[data-launcher]").forEach(el => el.addEventListener("click", e => { e.preventDefault(); launcherInfo(); }));

  // ---------------------------------------------------------------- accueil (refonte 18/12)
  function renderHome() {
    const cur = currentSeason(), placed = seasonFor(cur).filter(p => p.placed);
    const g = S.games.length, cw = S.campWins, ranked = ALL.filter(x => x.ranked === true).length;
    const campOf = x => x.camp === "imp" ? C.imp : x.camp === "solo" ? C.solo : C.crew;
    // 01/01 : compteurs de la saison en cours (le total reste dans « Victoires par camp »)
    const saisonP = ALL.filter(x => seasonKey(x.date) === cur), saisonCl = saisonP.filter(x => x.ranked === true).length;
    const saisonJ = new Set(saisonP.flatMap(x => x.joueurs.map(j => j.uid || j.nom))).size;
    const recent = S.games.slice(-6).reverse();
    const patch = PATCH_NOTES.length ? PATCH_NOTES[0] : null;
    main.innerHTML = `
    <section class="hero">
      <div>
        <div class="kicker">${esc(seasonKicker(cur))}</div>
        <h1>Ton rang. Tes stats.<br><em>Chaque partie compte.</em></h1>
        <p>Les parties hébergées avec le mod SusMod sont enregistrées ici. Les parties classées font grimper ton rang, de Cuivre jusqu'à Sus Légende.</p>
        <div class="hero-cta"><button class="btn btn-gold" data-go="ranked">Voir le classement</button><button class="btn btn-ghost" data-go="joueurs">Tous les joueurs</button></div>
        <div class="hero-stats">
          <div><b>${saisonP.length}</b><span>parties</span></div><div><b>${saisonCl}</b><span>classées</span></div>
          <div><b>${saisonJ}</b><span>joueurs</span></div><div><b>${daysToSeasonEnd() == null ? "–" : daysToSeasonEnd() + " j"}</b><span>fin de saison</span></div>
        </div>
      </div>
      <div class="hero-card">
        <div class="hero-card-head"><span>Top de la saison</span><button class="linkbtn" data-go="ranked">Classement complet</button></div>
        ${placed.length ? placed.slice(0, 5).map((p, i) => `<div class="top-line" data-uid="${esc(p.uid)}" style="--rc:${p.rank.color}">
            <span class="rk ${i < 3 ? "rk" + (i + 1) : ""}" style="margin:0">${i + 1}</span>${SusRangs.icone(p.rank.name, 36)}
            <span class="nm">${nomJ(p.uid, p.name)}<small>${esc(p.rank.name)}</small></span><span class="pts">${p.pts}<small>pts</small></span></div>`).join("")
          : `<div class="muted" style="padding:10px">Personne n'est encore classé cette saison : il faut ${PLACEMENT} parties classées.</div>`}
      </div>
    </section>
    <div class="home-grid">
      <div class="home-col">
        <section class="card"><div class="card-head"><h2>Dernières parties</h2><button data-go="parties">Tout voir ›</button></div>
          ${recent.length ? recent.map(x => `<div class="mini-game" style="--wc:${campOf(x)}" data-go="parties"><i></i>
            <div><div class="mg-map">${esc(x.carte)} ${x.ranked === true ? `<span class="tag ranked">classée</span>` : ""}</div>
            <div class="mg-sub">${esc(fmtDate(x.date))} · ${x.joueurs.length} joueurs · ${fmtTime(x.duree)}</div></div>
            <span class="tag" style="color:${campOf(x)}">${esc(x.gagnant)}</span></div>`).join("") : `<div class="muted">Pas encore de partie.</div>`}
        </section>
      </div>
      <div class="home-col">
        <div id="home-sondage"></div>
        <div id="home-lobbies"></div>
        <section class="card"><h2 style="margin-top:0">Victoires par camp</h2>
          ${[["Coéquipiers", cw.crew, C.crew], ["Imposteurs", cw.imp, C.imp], ["Solos et couples", cw.solo, C.solo]].map(([t, n, c]) =>
            `<div class="camp-line"><div><span>${t}</span><span style="color:${c}">${fmtPct(pct(n, g))}</span></div><div class="bar"><i style="width:${Math.round(100 * (pct(n, g) || 0))}%;background:${c}"></i></div></div>`).join("")}
          <div class="note-line">Sur les ${g} parties enregistrées.</div>
        </section>
        ${patch ? `<section class="card"><div class="card-head"><h2>Dernier patch</h2><button data-go="patch">Patch notes ›</button></div>
          <div class="muted small">${esc(patch.d)} · ${esc(patchLabel(patch))}</div>
          <div style="font-family:Sora;font-weight:600;margin-top:4px">${esc(patch.t)}</div></section>` : ""}
        ${promoCard("Sus Launcher", "Héberge tes propres parties classées : le launcher installe SusMod en un clic et le garde à jour.")}
      </div>
    </div>`;
    bindGo(main);
    bindOpen(main, openRanked);
    bindLauncher(main);
    poserFonds(main); // 31/12 : bannieres derriere le top 5 de l'accueil
    // 01/01/2027 (host) : onglet et carte Sondage masques jusqu'au prochain sondage (mi ou fin janvier). Remettre cette ligne + le bouton dans index.html.
    if (false && window.SusSondage) SusSondage.homeCard(document.getElementById("home-sondage"), () => go("sondage"));
    if (window.SusLobbies) SusLobbies.homeCard(document.getElementById("home-lobbies"), () => go("lobbies"));
  }

  function render() {
    renderHead();
    if (tab === "accueil" && S && S.games.length) { renderHome(); return; }
    if (tab === "guide") { renderGuide(); return; }
    if (tab === "params") { renderParams(); return; }
    if (tab === "patch") { renderPatch(); return; }
    if (tab === "lobbies") { if (window.SusLobbies) SusLobbies.render(main); else main.innerHTML = `<div class="empty">Lobbies indisponibles.</div>`; return; }
    if (tab === "sondage") { if (window.SusSondage) SusSondage.render(main, { aide: aideRole, go }); else main.innerHTML = `<div class="empty">Sondage indisponible.</div>`; return; }
    if (!S.games.length) {
      main.innerHTML = `<div class="empty">Pas encore de partie enregistrée.<br>Joue une partie en tant que host avec le mod : elle apparaîtra ici.</div>`;
      return;
    }
    if (tab === "roles") renderRoles();
    else if (tab === "parties") renderGames();
    else if (tab === "classements") renderRanks();
    else if (tab === "ranked") renderRanked();
    else if (tab === "couleurs") renderColors();
    else renderPlayers();
  }

  document.getElementById("tabs").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    tab = b.dataset.tab === "stats" ? statsSub : b.dataset.tab === "guide" ? guideSub : b.dataset.tab;
    if (S) render();
  });
  document.getElementById("logo").addEventListener("click", () => { if (S) go("accueil"); });
  bindLauncher(document.querySelector(".topbar"));
  document.getElementById("launcher-btn").setAttribute("data-launcher", "");
  document.getElementById("launcher-btn").addEventListener("click", e => { e.preventDefault(); launcherInfo(); });
  // ---------------------------------------------------------------- joueur lie (liaison SANS compte, 21/12/2026)
  // Plus de connexion Discord / e-mail (refus des moderateurs). Le joueur tape /cmd lier en jeu, recoit un code en prive
  // et l'entre ici : ce navigateur se souvient de son joueur (appareil.js). Il voit alors son rang et les codes des lobbies.
  const loginBtn = document.getElementById("login");
  const APP = window.SusAppareil;
  const sheetSmall = () => document.getElementById("sheet").classList.add("small");
  const sheetHead = t => `<header><h2 style="margin:0">${esc(t)}</h2><button class="close" id="close">Fermer</button></header>`;
  const authMsg = (txt, ok) => { const el = document.getElementById("auth-msg"); if (el) { el.textContent = txt || ""; el.className = "auth-msg" + (ok ? " ok" : ""); } };
  function majBouton() {
    loginBtn.textContent = APP && APP.lie() ? "Mon joueur" : "Lier mon joueur";
    loginBtn.title = "";
  }

  function openLier(erreur) {
    showSheet(`${sheetHead("Lier mon joueur")}
      <p class="muted" style="margin:14px 0 4px">Relie ce navigateur à ton joueur dans Among Us : ton rang, ton profil, et les codes des lobbies Ranked ouverts. Pas de compte, pas d'e-mail.</p>
      <ol class="acc-steps">
        <li>Rejoins un lobby hébergé avec <b>SusMod</b>.</li>
        <li>Tape dans le chat : <code>/cmd lier</code>. Avec BetterVanilla : <code>!lier</code>, ou <code>/w ${esc("NomDuHost")} lier</code>.</li>
        <li>SusMod t'envoie en privé un code de 6 lettres. Entre-le ici dans les 15 minutes.</li>
      </ol>
      <form class="auth-form" id="lier-form" novalidate>
        <input type="text" id="lier-code" maxlength="9" placeholder="Code reçu en jeu (ex. KBPZQX)" autocomplete="off" autocapitalize="characters" spellcheck="false" required>
        <button class="btn btn-gold" type="submit">Lier</button>
      </form>
      <p class="auth-msg" id="auth-msg" role="status"></p>
      <p class="muted" style="font-size:12px;margin:14px 0 0">À faire une fois sur chaque appareil (téléphone, PC). Ton joueur est reconnu par ton code ami : changer de pseudo ne casse pas la liaison. <a href="vie-privee.html">Vie privée</a></p>`);
    sheetSmall();
    if (erreur) authMsg(erreur);
    if (!APP || !APP.configure()) { authMsg("La liaison n'est pas disponible pour le moment."); return; }
    const champ = document.getElementById("lier-code");
    champ.focus();
    document.getElementById("lier-form").addEventListener("submit", async e => {
      e.preventDefault();
      authMsg("Vérification…", true);
      try { await APP.lier(champ.value); majBouton(); openMonJoueur(); }
      catch (err) { authMsg(err.message); }
    });
  }

  /** Bloc "Mon joueur" : rang de la saison en cours si le joueur lie a des parties classees. */
  function blocJoueur(j) {
    const p = S && S.byUid.get(j.uid);
    const nom = p ? p.name : (j.nom || "Joueur");
    const rk = S ? seasonFor(currentSeason()).find(x => x.uid === j.uid) : null;
    const rangTxt = rk ? `${badge(rk.rank)} <span class="muted">${rk.pts} points${rk.placed ? "" : " · en placement"}</span>` : `<span class="muted">Pas encore de partie classée cette saison.</span>`;
    return `<div class="acc-player">
        ${avatar(nom, p ? p.fav.hex : "#888", "big")}
        <div><div class="acc-name">${esc(nom)}</div><div class="acc-rank">${rangTxt}</div>
        <div class="muted" style="font-size:12px;margin-top:4px">Lié le ${esc(fmtDate(j.lie_le))}${p ? ` · ${pl(p.games, "partie", "parties")}` : ""}</div></div>
      </div>
      <div class="acc-actions">
        ${p ? `<button class="btn btn-gold" id="acc-profil">Voir mon profil</button>` : ""}
        ${rk ? `<button class="btn" id="acc-rang">Voir mon rang</button>` : ""}
      </div>`;
  }

  // ---------------------------------------------------------------- inventaire (titres et couleurs de lobby, 25/12/2026)
  // Titre choisi parmi l'inventaire (pas de texte libre) + couleur du pseudo = rang de la saison passee (se gagne en jouant).
  // Les deux s'affichent dans les lobbys SusMod, avant le lancement de la partie ; le titre equipe est aussi public sur le site.
  const ORIGINES_TITRE = { beta: "Bêta", admin: "Donné par l'admin", saison: "Récompense de saison", evenement: "Événement", succes: "Succès de saison" };
  // 1.0 : apercu « comme dans le lobby » (texte du jeu : degrade lettre par lettre, surlignage) et sur le site
  function apercuLobby(nom, titre, idCouleur) {
    const jeu = window.SusPseudos ? SusPseudos.apercuJeu(nom, idCouleur, titre) : esc(nom);
    const site = window.SusPseudos ? `${SusPseudos.htmlPseudo(nom, idCouleur)}${titre ? SusPseudos.badgeTitre(titre) : ""}` : esc(nom);
    return `<div class="inv-apercus">
        <div class="inv-apercu" aria-label="Aperçu dans le lobby"><div class="inv-apercu-lbl">Dans le lobby</div><div class="inv-apercu-ligne aj">${jeu}</div></div>
        <div class="inv-apercu inv-apercu-site" aria-label="Aperçu sur le site"><div class="inv-apercu-lbl">Sur le site</div><div class="inv-apercu-ligne">${site}</div></div>
      </div>`;
  }
  /** 31/12 : banniere pas encore debloquee = design cache (carte givree avec cadenas, nom et facon de la gagner). */
  const banCachee = b => `<div class="ban-zone ban-cache" role="img" aria-label="Bannière cachée"><div class="ban-cache-in"><span class="ban-cache-ico" aria-hidden="true">🔒</span><b>Design caché</b><span>Débloque « ${esc(b.nom)} » pour la découvrir.</span></div></div>`;
  /** 1.0 : choix de la couleur du pseudo parmi celles debloquees (rang final des saisons terminees). */
  function choixCouleurs(nom, info) {
    const P = window.SusPseudos; if (!P) return "";
    const debl = info && Array.isArray(info.debloquees) ? info.debloquees.filter(id => P.couleur(id)) : [];
    if (!debl.length) return `<p class="muted inv-note">Aucune couleur pour l'instant : finis une saison classé (au moins ${PLACEMENT} parties classées) et tu débloques la couleur de ton rang final, et celles des rangs en dessous. Les mois de bêta comptent.</p>`;
    const choisie = info.choisie && debl.includes(info.choisie) ? info.choisie : null;
    const affichee = info.affichee === undefined ? P.effective(debl, choisie) : info.affichee;
    const carte = c => { const ok = debl.includes(c.id), on = ok && (c.id === "blanc" ? affichee === null : c.id === affichee);
      return `<button class="coul-carte${on ? " on" : ""}${ok ? "" : " lock"}" ${ok ? `data-couleur="${esc(c.id)}"` : "disabled"} title="${ok ? "" : "Finis une saison " + esc(c.nom) + " ou plus haut"}">
        <span class="coul-nom">${c.id === "blanc" || !ok ? esc(nom) : P.htmlPseudo(nom, c.id)}</span><span class="coul-rang">${ok ? "" : `<span aria-hidden="true">🔒 </span>`}${esc(c.nom)}${on ? " · portée" : ""}</span></button>`; };
    return `<div class="coul-grille">${P.COULEURS.map(carte).join("")}</div>
      ${choisie ? `<button class="btn btn-ghost coul-auto" data-couleur="" style="margin-top:10px">Choix automatique (la plus haute)</button>` : `<p class="muted inv-note">Choix automatique : ta couleur la plus haute.</p>`}`;
  }
  async function chargerInventaire(j) {
    const box = document.getElementById("inv");
    if (!box) return;
    let d;
    try { d = await APP.inventaire(); }
    catch (e) { box.innerHTML = `<h3>Inventaire</h3><p class="muted">${esc(e.message)}</p>`; rendreBannieres(j, null); return; }
    if (!document.body.contains(box)) return; // panneau ferme entre-temps
    rendreBannieres(j, d.banniere); // 1.0
    const p = S && S.byUid.get(j.uid);
    const nom = p ? p.name : (j.nom || "Joueur");
    const actuel = d.titres.find(t => t.id === d.equipe);
    const cartes = d.titres.map(t => `<div class="inv-carte${t.id === d.equipe ? " on" : ""}">
        <div class="inv-carte-txt"><div class="inv-carte-nom">${window.SusPseudos ? SusPseudos.badgeTitre(t, "l") : esc(t.nom)}</div>
          ${t.description ? `<div class="inv-carte-desc">${esc(t.description)}</div>` : ""}
          <div class="inv-carte-meta">${esc(ORIGINES_TITRE[t.origine] || "")} · obtenu le ${esc(new Date(t.obtenu_le).toLocaleDateString("fr-FR"))}</div></div>
        ${t.id === d.equipe ? `<span class="inv-equipe">Équipé</span>` : `<button class="btn btn-gold inv-btn" data-titre="${esc(t.id)}">Équiper</button>`}
      </div>`).join("");
    const betaInfo = !d.titres.some(t => t.id === "beta-testeur") && !d.saisonPassee && d.beta
      ? `<p class="muted inv-note">Bêta testeur : ${d.beta.parties} / ${d.beta.minimum} parties jouées pendant la bêta.</p>` : "";
    box.innerHTML = `<h3>Inventaire</h3>
      ${apercuLobby(nom, actuel || null, d.pseudo ? d.pseudo.affichee : null)}
      <p class="muted inv-note">Visible par tous les joueurs dans les lobbys SusMod, avant le lancement de la partie, et partout sur le site.</p>
      <div class="inv-lbl" style="margin-top:14px">Couleur du pseudo</div>
      ${choixCouleurs(nom, d.pseudo)}
      <div class="inv-lbl" style="margin-top:14px">Mes titres</div>
      ${d.titres.length ? `<div class="inv-cartes">${cartes}</div>
        ${d.equipe ? `<button class="btn btn-ghost inv-btn" data-titre="" style="margin-top:10px">N'afficher aucun titre</button>` : ""}`
        : `<p class="muted">Aucun titre pour le moment. Joue en Ranked et participe aux événements pour en débloquer.</p>`}
      ${betaInfo}
      ${succesOuverts() ? `<div class="inv-lbl" style="margin-top:18px">Succès de la saison</div>${succesResume(succesDe(j.uid))}
        <button class="btn btn-ghost" id="inv-succes" style="margin-top:10px">Voir mes succès</button>` : ""}`;
    const bs = document.getElementById("inv-succes");
    if (bs) bs.addEventListener("click", () => { LIES.add(j.uid); sheetTab = "succes"; openPlayer(j.uid, true); });
    box.querySelectorAll("[data-couleur]").forEach(b => b.addEventListener("click", async () => {
      box.querySelectorAll("[data-couleur]").forEach(x => { x.disabled = true; });
      try {
        const r = await APP.equiperCouleur(b.dataset.couleur || null);
        if (r && r.affichee !== undefined) { if (r.affichee) COULEURS_P[j.uid] = r.affichee; else delete COULEURS_P[j.uid]; }
        authMsg(b.dataset.couleur ? "Couleur choisie. Elle apparaîtra au prochain lobby." : "Choix automatique : ta couleur la plus haute.", true);
      } catch (e) { authMsg(e.message); }
      chargerInventaire(j);
    }));
    box.querySelectorAll(".inv-btn").forEach(b => b.addEventListener("click", async () => {
      box.querySelectorAll(".inv-btn").forEach(x => { x.disabled = true; });
      try { await APP.equiper(b.dataset.titre || null); authMsg(b.dataset.titre ? "Titre équipé. Il apparaîtra au prochain lobby." : "Aucun titre affiché.", true); }
      catch (e) { authMsg(e.message); }
      chargerInventaire(j);
    }));
  }

  // ---------------------------------------------------------------- 1.0 : choix de la banniere (« Mon joueur »)
  let banVue = null; // banniere montree dans l'apercu (debloquee ou non : on peut regarder celles a gagner)
  function rendreBannieres(j, info) {
    const box = document.getElementById("ban-sec");
    if (!box || !window.SusBannieres) return;
    const B = SusBannieres;
    // liste du serveur (fait foi pour le choix) + calcul local (identique ; utile pour l'apercu avant la saison)
    const debl = new Set([...(info && Array.isArray(info.debloquees) ? info.debloquees.filter(id => B.PAR_ID.has(id)) : []), ...bannieresDe(j.uid)]);
    const choisie = info && "choisie" in info ? info.choisie : (BANNIERES[j.uid] || null);
    const affichee = B.choisir(debl, choisie);
    if (!banVue || !B.PAR_ID.has(banVue)) banVue = affichee || "aurore";
    const avant = !BAN_APERCU && window.SusSucces && SusSucces.jourParis(new Date()) < B.SAISON.debut;
    const vue = B.PAR_ID.get(banVue), vueOk = debl.has(banVue);
    const etat = id => id === affichee ? `<span class="ban-etat on">${choisie ? "Affichée" : "Affichée (auto)"}</span>`
      : debl.has(id) ? `<span class="ban-etat ok">Débloquée</span>` : `<span class="ban-etat">À gagner</span>`;
    const groupes = ["evenement", "saison", "legendaire", "champion", "exclusif", "rang"].map(t => {
      const l = B.CATALOGUE.filter(b => b.type === t);
      return `<div class="ban-gr"><div class="ban-gr-t" style="--bc:${B.TYPES[t].couleur}">${esc(B.TYPES[t].nom)}${t === "saison" || t === "evenement" ? "" : ` <span class="muted">${l.filter(b => debl.has(b.id)).length}/${l.length}</span>`}</div>
        <div class="ban-cartes">${l.map(b => `<button class="ban-carte${b.id === banVue ? " vue" : ""}${debl.has(b.id) ? "" : " lock"}" data-ban="${esc(b.id)}" style="--bc:${B.TYPES[b.type].couleur}">
          <b>${debl.has(b.id) ? "" : `<span aria-hidden="true">🔒 </span>`}${esc(b.nom)}</b><span class="ban-txt">${esc(b.texte)}</span>${etat(b.id)}</button>`).join("")}</div></div>`;
    }).join("");
    box.innerHTML = `<h3>Ma bannière</h3>
      ${vueOk ? `<div class="ban-zone" id="ban-apercu"></div>` : banCachee(vue)}
      <div class="ban-legende"><b>${esc(vue.nom)}</b> · ${vueOk ? (banVue === affichee ? "affichée sur ton profil" : "débloquée") : "pas encore débloquée : " + esc(vue.texte.charAt(0).toLowerCase() + vue.texte.slice(1))}</div>
      <div class="ban-actions">
        ${vueOk && banVue !== affichee ? `<button class="btn btn-gold" id="ban-equiper">Afficher cette bannière</button>` : ""}
        ${choisie ? `<button class="btn btn-ghost" id="ban-auto">Choix automatique (la plus rare)</button>` : ""}
      </div>
      <p class="muted inv-note">${avant
        ? "Les bannières de la Saison 1 se débloquent à partir du 1er janvier (et le Nouvel An, offert, dès le 31 décembre) : l'Aurore dès ta première partie, les légendaires avec les succès, les rangs et les champions à la fin de la saison (31 janvier). Leur design reste caché tant que tu ne les as pas débloquées."
        : "Ta bannière s'affiche en haut de ton profil du site, pour tout le monde. Les rangs et les champions se gagnent à la fin de la saison (rang final)."}</p>
      ${groupes}`;
    if (vueOk) banMonter(document.getElementById("ban-apercu"), banVue, Object.assign(banOpts(j.uid), S && S.byUid.get(j.uid) ? {} : { pseudo: j.nom || "Joueur" }));
    box.querySelectorAll(".ban-carte").forEach(c => c.addEventListener("click", () => { banVue = c.dataset.ban; rendreBannieres(j, Object.assign({}, info, { choisie })); }));
    const envoyer = async id => {
      box.querySelectorAll(".ban-actions button").forEach(x => { x.disabled = true; });
      try {
        const r = await APP.equiperBanniere(id);
        if (r && "choisie" in r) { if (r.choisie) BANNIERES[j.uid] = r.choisie; else delete BANNIERES[j.uid]; }
        authMsg(id ? "Bannière affichée sur ton profil." : "Choix automatique : ta bannière la plus rare s'affiche.", true);
        rendreBannieres(j, Object.assign({}, info, { choisie: r && "choisie" in r ? r.choisie : id }));
      } catch (e) { authMsg(e.message); box.querySelectorAll(".ban-actions button").forEach(x => { x.disabled = false; }); }
    };
    const be = document.getElementById("ban-equiper"), ba = document.getElementById("ban-auto");
    if (be) be.addEventListener("click", () => envoyer(banVue));
    if (ba) ba.addEventListener("click", () => envoyer(null));
  }

  function openMonJoueur() {
    const j = APP && APP.joueur();
    if (!j) { openLier(); return; }
    banVue = null;
    showSheet(`${sheetHead("Mon joueur")}
      <section class="acc-sec" style="border-top:0;margin-top:6px;padding-top:6px">${blocJoueur(j)}</section>
      <section class="acc-sec" id="inv"><h3>Inventaire</h3><p class="muted">Chargement…</p></section>
      ${window.SusBannieres && (BAN_APERCU || SusBannieres.NOUVEL_AN <= SusSucces.jourParis(new Date())) ? `<section class="acc-sec" id="ban-sec"><h3>Ma bannière</h3><p class="muted">Chargement…</p></section>` : ""}
      <p class="auth-msg" id="auth-msg" role="status"></p>
      <section class="acc-sec acc-bas">
        <button class="btn btn-ghost" id="acc-delier">Délier cet appareil</button>
        <a class="btn btn-ghost" href="vie-privee.html">Vie privée</a>
      </section>`);
    sheetSmall();
    const on = (sel, f) => { const el = document.getElementById(sel); if (el) el.addEventListener("click", f); };
    on("acc-profil", () => openPlayer(j.uid));
    on("acc-rang", () => openRanked(j.uid));
    chargerInventaire(j);
    on("acc-delier", async () => {
      if (!confirm("Délier cet appareil ? Tu pourras le relier avec un nouveau code (/cmd lier en jeu).")) return;
      await APP.delier(); majBouton(); closeModal();
    });
  }

  loginBtn.addEventListener("click", () => { if (APP && APP.lie()) openMonJoueur(); else openLier(); });
  majBouton();
  if (APP) {
    APP.onChange(majBouton);
    // verifie en fond que le serveur connait toujours cet appareil (delie ailleurs, ou efface par un admin)
    if (APP.lie()) APP.moi().catch(e => console.warn("appareil :", e.message));
  }

  // ---------------------------------------------------------------- recherche de joueur (barre du haut)
  const gs = document.getElementById("gsearch"), gsList = document.getElementById("gsearch-list");
  if (window.matchMedia("(max-width: 560px)").matches) gs.placeholder = "Rechercher"; // le texte complet est coupe sur telephone
  let gsSel = 0;
  function gsResults() {
    const q = gs.value.trim().toLowerCase();
    if (!q || !S) return [];
    return S.players.filter(p => p.name.toLowerCase().includes(q) || Object.keys(p.names).some(n => n.toLowerCase().includes(q)))
      .sort((a, b) => b.games - a.games).slice(0, 8);
  }
  function gsRender() {
    const r = gsResults(), q = gs.value.trim();
    gsSel = Math.min(gsSel, Math.max(0, r.length - 1));
    gsList.innerHTML = r.length
      ? r.map((p, i) => `<button data-uid="${esc(p.uid)}" class="${i === gsSel ? "sel" : ""}" role="option">${avatar(p.name, p.fav.hex, "sm")}<span>${nomJ(p.uid, p.name)}${titreJ(p.uid)}</span><small>${pl(p.games, "partie", "parties")}</small></button>`).join("")
      : q ? `<div class="gs-empty">Aucun joueur ne s'appelle « ${esc(q)} ».</div>` : "";
    gsList.classList.toggle("open", !!q);
  }
  function gsOpen(uid) { gs.value = ""; gsList.classList.remove("open"); gs.blur(); openPlayer(uid); }
  gs.addEventListener("input", () => { gsSel = 0; gsRender(); });
  gs.addEventListener("focus", gsRender);
  gs.addEventListener("keydown", e => {
    const r = gsResults();
    if (e.key === "ArrowDown") { e.preventDefault(); gsSel = Math.min(gsSel + 1, r.length - 1); gsRender(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); gsSel = Math.max(gsSel - 1, 0); gsRender(); }
    else if (e.key === "Enter" && r[gsSel]) { e.preventDefault(); gsOpen(r[gsSel].uid); }
    else if (e.key === "Escape") { gs.value = ""; gsRender(); gs.blur(); }
  });
  gsList.addEventListener("mousedown", e => { const b = e.target.closest("[data-uid]"); if (b) { e.preventDefault(); gsOpen(b.dataset.uid); } });
  document.addEventListener("click", e => { if (!e.target.closest(".gsearch")) gsList.classList.remove("open"); });
  document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); gs.focus(); gs.select(); } });

  // Liens directs vers une page (ex. une notification ouvre ".../#lobbies").
  const LIENS = ["lobbies", "ranked", "patch", "parties", "joueurs", "sondage"];
  window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (LIENS.includes(h) && S) go(h); });
  function start(raw) {
    ALL = prepare(raw);
    SEASON_CACHE.clear();
    RANKED_BUILD.clear();
    computeAll(ALL); // ranked : seulement les parties classees
    S = build(ALL);
    const lien = location.hash.slice(1);
    if (LIENS.includes(lien)) tab = lien;
    const last = S.games.length ? fmtDate(S.games[S.games.length - 1].date) : null;
    document.getElementById("info").textContent = S.games.length
      ? `${S.games.length} parties · ${S.players.length} joueurs · dernière partie le ${last}`
      : "Aucune partie pour l'instant";
    render();
  }
  function fail(err) {
    document.getElementById("info").textContent = "Impossible de charger les stats.";
    main.innerHTML = `<div class="empty">Erreur : ${esc(err && err.message ? err.message : err)}</div>`;
  }

  if (window.SUS_CONFIG && SUS_CONFIG.api) {
    fetch(SUS_CONFIG.api.replace(/\/+$/, "") + "/donnees", { cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error("le serveur a répondu " + r.status); return r.json(); })
      .then(d => {
        SusRanked.setSeasons(d.saisons); // saisons a dates libres (avant tout calcul Ranked)
        if (SusRanked.setAdjustments) SusRanked.setAdjustments(d.ajustements); // 25/12/2026 : points bonus de l'admin
        setPatchNotes(d.patchNotes);
        TITRES = d.titres && typeof d.titres === "object" ? d.titres : {};
        const dict = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([k, v]) => typeof k === "string" && typeof v === "string" && ok(v)));
        TITRES_ID = dict(d.titresId, v => /^[a-z0-9-]{1,40}$/.test(v)); // 1.0
        COULEURS_P = dict(d.couleurs, v => !!(window.SusPseudos && SusPseudos.couleur(v))); // 1.0
        LIES = new Set(Array.isArray(d.lies) ? d.lies.filter(u => typeof u === "string") : []);
        BANNIERES = d.bannieres && typeof d.bannieres === "object" ? d.bannieres : {}; // 1.0 : bannieres choisies
        ROTATION = Array.isArray(d.rotation) ? d.rotation.filter(p => p && /^[ABCV]$/.test(p.lettre)) : [];
        const pill = document.getElementById("season-pill");
        if (pill) pill.textContent = seasonTag(currentSeason());
        start(d.parties);
      })
      .catch(fail);
  }
  else start([]);
})();
