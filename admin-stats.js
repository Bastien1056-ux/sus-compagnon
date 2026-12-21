/*
 * Sus Compagnon - espace admin, onglet "Stats des rôles" (équilibrage pendant la saison). 21/12/2026.
 * Source : /donnees, les mêmes parties validées que le site public (pas besoin de la clé admin). Tout est calculé ici.
 * Par rôle (et par modificateur / statut) : victoires et écart avec le rôle de base du camp, kills, survie, morts,
 * tâches, votes, signalements, points Ranked moyens, objectifs des solos ; puis détail par carte, taille du lobby,
 * semaine et joueur. Filtres : période (saison, mois, depuis un patch note), classées / amicales, carte, taille du lobby, préréglage Ranked (A/B/C),
 * et comparaison avec les parties d'avant la période (pour voir l'effet d'un patch).
 */
(function () {
  "use strict";
  const R = window.SusRanked;
  const API = window.SUS_CONFIG && SUS_CONFIG.api ? SUS_CONFIG.api.replace(/\/+$/, "") : "";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NF1 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
  const pct = (n, d) => d > 0 ? n / d : null;
  const fPct = v => v == null ? "–" : Math.round(v * 100) + " %";
  const fNum = v => v == null ? "–" : NF1.format(v);
  const fSigne = v => v == null ? "–" : (v > 0 ? "+" : "") + NF1.format(v);
  const fEcart = v => v == null ? "–" : (v > 0.005 ? "+" : v < -0.005 ? "−" : "±") + Math.abs(Math.round(v * 100)) + " pts";
  const fDuree = s => { if (s == null) return "–"; const t = Math.round(s); return Math.floor(t / 60) + " min " + String(t % 60).padStart(2, "0"); };
  const fJour = j => new Date(j + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

  const CAMP_COULEUR = { "Coéquipier": "var(--crew)", "Imposteur": "var(--imp)", "Solo": "var(--solo)", "Neutre": "var(--neutral)" };
  // Rôle de référence de chaque camp pour la colonne "Écart" (les solos et neutres n'en ont pas).
  const BASE = { "Coéquipier": "Coéquipier", "Imposteur": "Imposteur" };
  // Compteurs d'objectifs écrits par le mod (GameRecorder.Count / SetObj), enregistrés depuis le format v3 des parties.
  const OBJ = {
    sabotages: "Sabotages lancés", morsures: "Morsures", enlevements: "Enlèvements", danse: "Secondes de danse",
    comsCooldown: "Recharges grâce aux coms", flutesProche: "Charmes de près", flutesVote: "Charmes par vote",
    autoCharme: "Auto-charmes (bluff)", charmes: "Charmés à la fin", aCharmer: "Joueurs à charmer",
  };
  const V_OBJ = 3;
  const MIN_N = 10; // en dessous : trop peu de parties, ligne grisée
  // Fins de partie des toutes premières versions du mod (nom anglais du jeu).
  const FINS_ANCIENNES = {
    CrewmatesByVote: "Victoire des équipiers (vote)", CrewmatesByTask: "Victoire des équipiers (tâches)",
    ImpostorsByVote: "Victoire des imposteurs (vote)", ImpostorsByKill: "Victoire des imposteurs (kills)",
    ImpostorsBySabotage: "Victoire des imposteurs (sabotage)", ImpostorDisconnect: "Victoire des équipiers (imposteurs partis)",
    HumansDisconnect: "Victoire des imposteurs (équipiers partis)",
  };
  // "Victoire du Bouffon (Pseudo) : il s'est fait éjecter" -> "Victoire du Bouffon : il s'est fait éjecter"
  const finPartie = g => (FINS_ANCIENNES[g.gagnant] || String(g.gagnant || "?")).replace(/\s*\([^()]*\)(?=\s*:)/g, "");
  const roleKey = j => j.roleMod || j.role || (j.camp === "Imposteur" ? "Imposteur" : "Coéquipier");
  const TAILLES = { "": "Tous les lobbies", ranked: "10 à 12 joueurs", petit: "Moins de 10 joueurs", grand: "Plus de 12 joueurs" };
  const tailleOk = (g, t) => { const n = g.joueurs.length; return !t || (t === "ranked" ? n >= 10 && n <= 12 : t === "petit" ? n < 10 : n > 12); };
  const tranche = n => n < 10 ? "Moins de 10" : n > 12 ? "Plus de 12" : n + " joueurs";
  const TYPES = { toutes: "Classées et amicales", classees: "Classées seulement", amicales: "Amicales seulement" };
  const VUES = { roles: "Rôles", modifs: "Modificateurs", statuts: "Statuts" };
  /** Lundi (jour "AAAA-MM-JJ") de la semaine d'un jour. */
  const semaine = jour => R.shiftDay(jour, -((new Date(jour + "T12:00:00Z").getUTCDay() + 6) % 7));

  let cache = null; // { d, parties, points, jour, at }
  const f = { periode: "tout", type: "toutes", carte: "", taille: "", prereglage: "", comparer: false, vue: "roles", tri: "n", asc: false, detail: null };

  async function charger(force) {
    if (cache && !force) return cache;
    if (!API) throw new Error("adresse de l'API absente (config.js)");
    const r = await fetch(API + "/donnees", { cache: "no-store" });
    if (!r.ok) throw new Error("le serveur a répondu " + r.status);
    const d = await r.json();
    R.setSeasons(d.saisons);
    const parties = R.prepare(d.parties || []);
    const points = R.computeAll(parties).results; // "idPartie|uid" -> points de la partie (classées seulement)
    const jour = new Map(parties.map(g => [g.id, R.parisDay(new Date(g.date))]));
    cache = { d, parties, points, jour, at: new Date() };
    return cache;
  }

  // ------------------------------------------------------------ périodes
  function periodes(c) {
    const out = new Map([["tout", "Toutes les parties"], ["j7", "7 derniers jours"], ["j30", "30 derniers jours"]]);
    for (const k of [...new Set(c.parties.map(g => R.seasonKey(g.date)))].sort().reverse()) {
      const s = R.seasonInfo(k);
      out.set("saison:" + k, (s.type === "mois" ? "Bêta · " : s.type === "intersaison" ? "Intersaison · " : "") + s.nom);
    }
    for (const p of c.d.patchNotes || []) {
      if (!p.jour || out.has("patch:" + p.jour)) continue;
      out.set("patch:" + p.jour, "Depuis le patch du " + fJour(p.jour) + " · " + (p.titre || p.type) + (p.version ? " " + p.version : ""));
    }
    return out;
  }
  function bornes(p) {
    const today = R.parisDay(new Date());
    if (p === "j7") return { debut: R.shiftDay(today, -6) };
    if (p === "j30") return { debut: R.shiftDay(today, -29) };
    if (p.startsWith("saison:")) { const cle = p.slice(7); return { debut: R.seasonInfo(cle).debut, cle }; }
    if (p.startsWith("patch:")) return { debut: p.slice(6) };
    return { debut: null };
  }
  function selection(c) {
    const b = bornes(f.periode);
    const base = c.parties.filter(g => (f.type === "toutes" || (f.type === "classees") === (g.ranked === true))
      && (!f.carte || g.carte === f.carte) && tailleOk(g, f.taille)
      && (!f.prereglage || (g.prereglage && g.prereglage.lettre) === f.prereglage)); // 21/12/2026 : rotation Ranked
    const dans = g => b.cle ? R.seasonKey(g.date) === b.cle : !b.debut || c.jour.get(g.id) >= b.debut;
    return { parties: base.filter(dans), avant: f.comparer && b.debut ? base.filter(g => c.jour.get(g.id) < b.debut) : null };
  }

  // ------------------------------------------------------------ calcul
  function nouveau(nom) {
    return { nom, n: 0, parties: 0, derniere: null, w: 0, kills: 0, vivants: 0, presents: 0, deco: 0, tues: 0, ejectes: 0, t1: 0,
      tFaites: 0, tTotal: 0, vJoueurs: 0, vBons: 0, vPasser: 0, v2: 0, sig: 0, urg: 0, pts: 0, ptsN: 0, jE: 0, jR: 0,
      obj: {}, objN: 0, camps: {}, cartes: {}, tailles: {}, causes: {}, semaines: {}, joueurs: new Map() };
  }
  const compte = (o, k, gagne) => { const x = o[k] || (o[k] = { n: 0, w: 0 }); x.n++; if (gagne) x.w++; };
  function ajouter(s, j, g, gp, jour) {
    s.n++; if (j.gagne) s.w++;
    if (s.derniere !== g.id) { s.derniere = g.id; s.parties++; }
    compte(s.camps, j.camp || "Coéquipier", j.gagne);
    s.kills += j.kills || 0;
    if (j.deco) s.deco++; else { s.presents++; if (!j.mort) s.vivants++; }
    if (j.mort) {
      const cause = j.mort.cause || "?";
      s.causes[cause] = (s.causes[cause] || 0) + 1;
      if (cause === "tué") s.tues++; else if (cause === "éjecté") s.ejectes++;
      if (j.mort.tour === 1) s.t1++;
    }
    if (j.taches && j.taches.total > 0) { s.tTotal += j.taches.total; s.tFaites += Math.min(j.taches.faites || 0, j.taches.total); }
    if (j.votes) { s.vJoueurs += j.votes.joueurs || 0; s.vBons += j.votes.bons || 0; s.vPasser += j.votes.passer || 0; }
    if ((g.v || 1) >= 2) { s.v2++; s.sig += j.signalements || 0; s.urg += j.urgences || 0; }
    if (gp) { s.pts += gp.total; s.ptsN++; }
    if (j.juge) { s.jE += j.juge.essais || 0; s.jR += j.juge.reussis || 0; }
    if ((g.v || 1) >= V_OBJ) { s.objN++; if (j.obj) for (const [k, v] of Object.entries(j.obj)) s.obj[k] = (s.obj[k] || 0) + (v || 0); }
    compte(s.cartes, g.carte || "?", j.gagne);
    compte(s.tailles, tranche(g.joueurs.length), j.gagne);
    compte(s.semaines, semaine(jour), j.gagne);
    const p = s.joueurs.get(j.uid) || { nom: j.nom, n: 0, w: 0, kills: 0 };
    p.nom = j.nom; p.n++; if (j.gagne) p.w++; p.kills += j.kills || 0;
    s.joueurs.set(j.uid, p);
  }
  function agreger(parties, c) {
    const roles = new Map(), modifs = new Map(), statuts = new Map();
    const tot = { parties: parties.length, classees: 0, duree: 0, reunions: 0, joueurs: 0, camp: { crew: 0, imp: 0, solo: 0 }, fins: new Map(), semaines: {} };
    const get = (m, k) => { let s = m.get(k); if (!s) m.set(k, s = nouveau(k)); return s; };
    for (const g of parties) {
      const jour = c.jour.get(g.id);
      if (g.ranked === true) tot.classees++;
      tot.duree += g.duree || 0; tot.reunions += g.reunions || 0; tot.joueurs += g.joueurs.length;
      if (tot.camp[g.camp] != null) tot.camp[g.camp]++;
      const fin = finPartie(g), fe = tot.fins.get(fin) || { n: 0, camp: g.camp };
      fe.n++; tot.fins.set(fin, fe);
      const sem = tot.semaines[semaine(jour)] || (tot.semaines[semaine(jour)] = { n: 0, crew: 0, imp: 0, solo: 0 });
      sem.n++; if (sem[g.camp] != null) sem[g.camp]++;
      for (const j of g.joueurs) {
        const gp = g.ranked === true ? c.points.get(g.id + "|" + j.uid) : null;
        ajouter(get(roles, roleKey(j)), j, g, gp, jour);
        if (j.modif) ajouter(get(modifs, j.modif), j, g, gp, jour);
        if (j.amoureux) ajouter(get(statuts, "Amoureux (couple)"), j, g, gp, jour);
        if (j.infecte) ajouter(get(statuts, "Infecté"), j, g, gp, jour);
        if (j.maire && j.roleMod !== "Maire") ajouter(get(statuts, "Maire élu"), j, g, gp, jour);
      }
    }
    return { roles, modifs, statuts, tot };
  }
  const campDe = s => Object.entries(s.camps).sort((a, b) => b[1].n - a[1].n)[0][0];
  /**
   * Écart de victoires avec le rôle de base, camp par camp : pour chaque partie jouée dans le camp Coéquipier ou
   * Imposteur, on compare à la moyenne du rôle de base de ce camp (même filtre). null si aucune référence.
   */
  function ecart(s, A, role) {
    // role surtout solo / neutre (ex. Bouffon devenu coequipier) : pas de reference. Un modificateur ou un statut
    // (souvent donne aux solos, ex. Myope pour le Bouffon) se compare quand meme sur ses parties coequipier / imposteur.
    if (role && !BASE[campDe(s)]) return null;
    if (Object.values(BASE).includes(s.nom) && A.roles.get(s.nom) === s) return null;
    let n = 0, diff = 0;
    for (const [camp, x] of Object.entries(s.camps)) {
      const b = BASE[camp] && A.roles.get(BASE[camp]);
      if (!b || !b.n) continue;
      n += x.n; diff += x.w - x.n * (b.w / b.n);
    }
    return n ? diff / n : null;
  }

  // ------------------------------------------------------------ colonnes du tableau
  const COLS = [
    { k: "nom", t: "Rôle", v: s => s.nom.toLowerCase() },
    { k: "camp", t: "Camp", v: s => campDe(s) },
    { k: "n", t: "Parties", v: s => s.n, f: v => v },
    { k: "app", t: "Apparition", v: (s, A) => pct(s.parties, A.tot.parties), f: fPct, info: "Part des parties où il était présent" },
    { k: "w", t: "Victoires", v: s => pct(s.w, s.n), f: fPct },
    { k: "ecart", t: "Écart", v: (s, A) => ecart(s, A, f.vue === "roles"), f: fEcart, c: true,
      info: "Victoires comparées au rôle de base du camp (Coéquipier ou Imposteur), avec les mêmes filtres" },
    { k: "evol", t: "Δ avant", v: (s, A, B) => { const b = B && B.get(s.nom); return b && b.n && s.n ? s.w / s.n - b.w / b.n : null; }, f: fEcart, c: true, comparer: true,
      info: "Victoires comparées aux parties d'avant la période" },
    { k: "kills", t: "Kills / partie", v: s => s.n ? s.kills / s.n : null, f: fNum },
    { k: "vivant", t: "Vivant à la fin", v: s => pct(s.vivants, s.presents), f: fPct },
    { k: "tue", t: "Tué", v: s => pct(s.tues, s.n), f: fPct },
    { k: "ejecte", t: "Éjecté", v: s => pct(s.ejectes, s.n), f: fPct },
    { k: "t1", t: "Mort au tour 1", v: s => pct(s.t1, s.n), f: fPct },
    { k: "taches", t: "Tâches faites", v: s => campDe(s) === "Imposteur" ? null : pct(s.tFaites, s.tTotal), f: fPct },
    { k: "votes", t: "Bons votes", v: s => campDe(s) === "Imposteur" ? null : pct(s.vBons, s.vJoueurs), f: fPct,
      info: "Votes sur un imposteur (ou un solo) parmi ses votes contre un joueur (pas pour les imposteurs)" },
    { k: "passer", t: "Votes passés", v: s => pct(s.vPasser, s.vJoueurs + s.vPasser), f: fPct },
    { k: "sig", t: "Signal. / partie", v: s => s.v2 ? s.sig / s.v2 : null, f: fNum, info: "Cadavres signalés par partie" },
    { k: "pts", t: "Points Ranked", v: s => s.ptsN ? s.pts / s.ptsN : null, f: fSigne, info: "Points moyens par partie classée" },
    { k: "deco", t: "Quitte", v: s => pct(s.deco, s.n), f: fPct, info: "Parties quittées avant la fin" },
  ];
  const couleurEcart = v => v == null ? "" : v >= 0.1 ? "st-haut" : v <= -0.1 ? "st-bas" : "";

  // ------------------------------------------------------------ affichage
  async function render(main, force) {
    const c = await charger(force);
    R.setSeasons(c.d.saisons); // l'onglet Saisons a pu changer la liste en mémoire
    const pers = periodes(c);
    if (!pers.has(f.periode)) f.periode = "tout";
    const cartes = [...new Set(c.parties.map(g => g.carte || "?"))].sort();
    const lettres = [...new Set(c.parties.map(g => g.prereglage && g.prereglage.lettre).filter(Boolean))].sort();
    const sel = selection(c);
    const A = agreger(sel.parties, c);
    const B = sel.avant ? agreger(sel.avant, c) : null;
    const t = A.tot;
    const opt = (o, cur) => [...(o instanceof Map ? o : Object.entries(o))].map(([k, v]) => `<option value="${esc(k)}" ${k === cur ? "selected" : ""}>${esc(v)}</option>`).join("");
    const peutComparer = !!bornes(f.periode).debut;

    main.innerHTML = `
      <div class="tools st-tools">
        <select id="st-periode" aria-label="Période">${opt(pers, f.periode)}</select>
        <select id="st-type" aria-label="Parties">${opt(TYPES, f.type)}</select>
        <select id="st-carte" aria-label="Carte"><option value="">Toutes les cartes</option>${cartes.map(k => `<option ${k === f.carte ? "selected" : ""}>${esc(k)}</option>`).join("")}</select>
        <select id="st-taille" aria-label="Taille du lobby">${opt(TAILLES, f.taille)}</select>
        ${lettres.length || f.prereglage ? `<select id="st-prereglage" aria-label="Préréglage Ranked"><option value="">Tous les préréglages</option>${lettres.map(k => `<option value="${esc(k)}" ${k === f.prereglage ? "selected" : ""}>Préréglage ${esc(k)}</option>`).join("")}</select>` : ""}
        <label class="switch" title="${peutComparer ? "" : "Choisis d'abord une période (saison, mois, patch ou derniers jours)"}"><input type="checkbox" id="st-comparer" ${f.comparer && peutComparer ? "checked" : ""} ${peutComparer ? "" : "disabled"}>Comparer avec avant${B ? ` (${B.tot.parties} parties)` : ""}</label>
        <span class="hint">Données de ${c.at.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} · <button class="linkbtn" id="st-recharger">Recharger</button></span>
      </div>
      ${t.parties ? `
      <div class="kpis">
        <div class="kpi"><b>${t.parties}</b><span>parties${f.type === "toutes" ? ` · ${t.classees} classées` : ""}</span></div>
        <div class="kpi"><b>${fDuree(t.duree / t.parties)}</b><span>durée moyenne</span></div>
        <div class="kpi"><b>${fNum(t.reunions / t.parties)}</b><span>réunions par partie</span></div>
        <div class="kpi"><b style="color:var(--crew)">${fPct(pct(t.camp.crew, t.parties))}</b><span>victoires des équipiers</span></div>
        <div class="kpi"><b style="color:var(--imp)">${fPct(pct(t.camp.imp, t.parties))}</b><span>victoires des imposteurs</span></div>
        <div class="kpi"><b style="color:var(--solo)">${fPct(pct(t.camp.solo, t.parties))}</b><span>victoires solo / couple</span></div>
      </div>
      <div class="grid2">
        <div class="card"><h2>Fins de partie</h2>${tableFins(t)}</div>
        <div class="card"><h2>Camps gagnants par semaine</h2>${tableSemainesCamps(t)}</div>
      </div>
      <div class="toolbar st-vue">${seg("st-vue", VUES, f.vue)}<span class="muted small">Clique un en-tête pour trier, une ligne pour le détail. Grisé : moins de ${MIN_N} parties, peu fiable.</span></div>
      ${tableau(A, B)}
      <div id="st-detail"></div>`
      : `<div class="empty">Aucune partie avec ces filtres.</div>`}`;

    const relire = () => render(main).catch(e => { main.innerHTML = `<div class="empty">Erreur : ${esc(e.message)}</div>`; });
    const lier = (id, k, conv) => { const el = main.querySelector("#" + id); if (el) el.addEventListener("change", () => { f[k] = conv ? conv(el) : el.value; f.detail = null; relire(); }); };
    lier("st-periode", "periode"); lier("st-type", "type"); lier("st-carte", "carte"); lier("st-taille", "taille"); lier("st-prereglage", "prereglage");
    lier("st-comparer", "comparer", el => el.checked);
    main.querySelector("#st-recharger").addEventListener("click", () => { main.innerHTML = `<div class="empty">Chargement…</div>`; render(main, true).catch(e => { main.innerHTML = `<div class="empty">Erreur : ${esc(e.message)}</div>`; }); });
    if (!t.parties) return;
    main.querySelector("#st-vue").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; f.vue = b.dataset.v; f.detail = null; relire(); });
    main.querySelectorAll("th[data-k]").forEach(th => th.addEventListener("click", () => {
      const k = th.dataset.k;
      if (f.tri === k) f.asc = !f.asc; else { f.tri = k; f.asc = k === "nom" || k === "camp"; }
      relire();
    }));
    main.querySelectorAll("tr[data-r]").forEach(tr => tr.addEventListener("click", () => {
      f.detail = f.detail === tr.dataset.r ? null : tr.dataset.r;
      afficherDetail(main, A);
      main.querySelectorAll("tr[data-r]").forEach(x => x.classList.toggle("st-sel", x.dataset.r === f.detail));
      if (f.detail) main.querySelector("#st-detail").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    afficherDetail(main, A);
  }

  const seg = (id, vues, cur) => `<div class="seg" id="${id}">${Object.entries(vues).map(([k, v]) => `<button data-v="${k}" class="${k === cur ? "on" : ""}">${esc(v)}</button>`).join("")}</div>`;

  function tableFins(t) {
    const fins = [...t.fins.entries()].sort((a, b) => b[1].n - a[1].n);
    const couleur = { crew: "var(--crew)", imp: "var(--imp)", solo: "var(--solo)" };
    return `<div class="scroll"><table class="plain"><thead><tr><th>Fin</th><th>Parties</th><th>Part</th></tr></thead><tbody>
      ${fins.map(([k, x]) => `<tr><td><span class="dot" style="background:${couleur[x.camp] || "var(--neutral)"}"></span>${esc(k)}</td><td>${x.n}</td><td>${fPct(pct(x.n, t.parties))}</td></tr>`).join("")}
      </tbody></table></div>`;
  }
  function tableSemainesCamps(t) {
    const sem = Object.entries(t.semaines).sort((a, b) => (a[0] < b[0] ? 1 : -1));
    return `<div class="scroll"><table class="plain"><thead><tr><th>Semaine du</th><th>Parties</th><th>Équipiers</th><th>Imposteurs</th><th>Solo / couple</th></tr></thead><tbody>
      ${sem.map(([k, x]) => `<tr><td>${fJour(k)}</td><td>${x.n}</td><td>${fPct(pct(x.crew, x.n))}</td><td>${fPct(pct(x.imp, x.n))}</td><td>${fPct(pct(x.solo, x.n))}</td></tr>`).join("")}
      </tbody></table></div>`;
  }

  function tableau(A, B) {
    const src = f.vue === "modifs" ? A.modifs : f.vue === "statuts" ? A.statuts : A.roles;
    const Bsrc = B ? (f.vue === "modifs" ? B.modifs : f.vue === "statuts" ? B.statuts : B.roles) : null;
    if (!src.size) return `<div class="empty">Rien à afficher ici avec ces filtres.</div>`;
    const cols = COLS.filter(c => !c.comparer || Bsrc);
    if (!cols.some(c => c.k === f.tri)) f.tri = "n";
    const col = cols.find(c => c.k === f.tri);
    const lignes = [...src.values()].map(s => ({ s, v: Object.fromEntries(cols.map(c => [c.k, c.v(s, A, Bsrc)])) }));
    lignes.sort((a, b) => {
      const x = a.v[col.k], y = b.v[col.k];
      if (x == null && y == null) return b.s.n - a.s.n;
      if (x == null) return 1;
      if (y == null) return -1;
      const d = typeof x === "string" ? x.localeCompare(y, "fr") : x - y;
      return (f.asc ? d : -d) || b.s.n - a.s.n;
    });
    const titre = f.vue === "modifs" ? "Modificateur" : f.vue === "statuts" ? "Statut" : "Rôle";
    return `<div class="scroll"><table class="st-table"><thead><tr>${cols.map(c => `<th data-k="${c.k}" class="${c.k === f.tri ? "sorted" + (f.asc ? " asc" : "") : ""}${c.k === "camp" ? " left" : ""}" ${c.info ? `title="${esc(c.info)}"` : ""}>${esc(c.k === "nom" ? titre : c.t)}</th>`).join("")}</tr></thead><tbody>
      ${lignes.map(({ s, v }) => {
        const camp = campDe(s);
        return `<tr class="click${s.n < MIN_N ? " st-peu" : ""}${f.detail === s.nom ? " st-sel" : ""}" data-r="${esc(s.nom)}" ${s.n < MIN_N ? `title="Moins de ${MIN_N} parties : peu fiable"` : ""}>
          ${cols.map(c => c.k === "nom" ? `<td><span class="dot" style="background:${CAMP_COULEUR[camp] || "var(--neutral)"}"></span><b>${esc(s.nom)}</b></td>`
            : c.k === "camp" ? `<td class="left"><span class="tag" style="color:${CAMP_COULEUR[camp] || "var(--neutral)"}">${esc(camp)}</span></td>`
            : c.k === "ecart" && v.ecart == null && Object.values(BASE).includes(s.nom) && f.vue === "roles" ? `<td class="muted small">référence</td>`
            : `<td class="${c.c ? couleurEcart(v[c.k]) : ""}">${c.f(v[c.k])}</td>`).join("")}</tr>`;
      }).join("")}
      </tbody></table></div>`;
  }

  // ------------------------------------------------------------ détail d'un rôle
  function afficherDetail(main, A) {
    const box = main.querySelector("#st-detail");
    if (!box) return;
    const src = f.vue === "modifs" ? A.modifs : f.vue === "statuts" ? A.statuts : A.roles;
    const s = f.detail && src.get(f.detail);
    if (!s) { box.innerHTML = ""; return; }
    const camp = campDe(s);
    const mini = (titre, entetes, lignes, vide) => `<div class="card"><h2>${esc(titre)}</h2>${lignes.length
      ? `<div class="scroll"><table class="plain"><thead><tr>${entetes.map(e => `<th>${esc(e)}</th>`).join("")}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
      : `<div class="muted">${esc(vide || "Rien d'enregistré.")}</div>`}</div>`;
    const parNW = (o, tri) => Object.entries(o).sort(tri || ((a, b) => b[1].n - a[1].n)).map(([k, x]) => [esc(k), x.n, fPct(pct(x.w, x.n))]);

    const objectifs = [];
    for (const [k, v] of Object.entries(s.obj).sort()) if (k !== "charmes" && k !== "aCharmer")
      objectifs.push([esc(OBJ[k] || k), fNum(s.objN ? v / s.objN : null), v]);
    if (s.obj.aCharmer) objectifs.push(["Joueurs charmés en fin de partie", fPct(pct(s.obj.charmes || 0, s.obj.aCharmer)), `${s.obj.charmes || 0} / ${s.obj.aCharmer}`]);
    if (s.jE) objectifs.push(["Jugements réussis", fPct(pct(s.jR, s.jE)), `${s.jR} / ${s.jE}`]);
    if (s.v2) objectifs.push(["Réunions d'urgence par partie", fNum(s.urg / s.v2), s.urg]);

    const causes = Object.entries(s.causes).sort((a, b) => b[1] - a[1]).map(([k, n]) => [esc(k), n, fPct(pct(n, s.n))]);
    causes.push(["Vivant à la fin", s.vivants, fPct(pct(s.vivants, s.n))]);
    if (s.deco) causes.push(["A quitté la partie", s.deco, fPct(pct(s.deco, s.n))]);
    causes.push(["Mort au tour 1", s.t1, fPct(pct(s.t1, s.n))]);

    const joueurs = [...s.joueurs.values()].sort((a, b) => b.n - a.n || b.w - a.w).slice(0, 12)
      .map(p => [`<b>${esc(p.nom)}</b>`, p.n, fPct(pct(p.w, p.n)), fNum(p.kills / p.n)]);
    const semaines = Object.entries(s.semaines).sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([k, x]) => [fJour(k), x.n, fPct(pct(x.w, x.n))]);
    const ordreTaille = k => k === "Moins de 10" ? 0 : k === "Plus de 12" ? 99 : parseInt(k, 10);

    box.innerHTML = `<div class="adm-card st-detail">
      <div class="st-detail-head"><h3><span class="dot" style="background:${CAMP_COULEUR[camp] || "var(--neutral)"}"></span>${esc(s.nom)}
        <span class="adm-meta">· ${esc(camp)} · ${s.n} fois · ${fPct(pct(s.w, s.n))} de victoires</span></h3>
        <button class="btn btn-ghost" id="st-fermer">Fermer</button></div>
      ${Object.keys(s.camps).length > 1 ? `<div class="adm-meta">Camps à la fin : ${Object.entries(s.camps).sort((a, b) => b[1].n - a[1].n).map(([k, x]) => `${esc(k)} ${x.n} fois (${fPct(pct(x.w, x.n))} de victoires)`).join(" · ")}</div>` : ""}
      <div class="grid2" style="margin-top:12px">
        ${mini("Objectifs et actions", ["", "Par partie", "Total"], objectifs, "Aucun objectif enregistré pour ce rôle.")}
        ${mini("Fin de partie pour lui", ["", "Fois", "Part"], causes)}
        ${mini("Par carte", ["Carte", "Parties", "Victoires"], parNW(s.cartes))}
        ${mini("Par taille de lobby", ["Lobby", "Parties", "Victoires"], parNW(s.tailles, (a, b) => ordreTaille(a[0]) - ordreTaille(b[0])))}
        ${mini("Par semaine", ["Semaine du", "Parties", "Victoires"], semaines)}
        ${mini("Joueurs", ["Joueur", "Parties", "Victoires", "Kills / partie"], joueurs)}
      </div></div>`;
    box.querySelector("#st-fermer").addEventListener("click", () => {
      f.detail = null; box.innerHTML = "";
      main.querySelectorAll("tr.st-sel").forEach(x => x.classList.remove("st-sel"));
    });
  }

  window.SusAdminStats = Object.freeze({ render: main => render(main) });
})();
