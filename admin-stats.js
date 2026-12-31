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
    comsCooldown: "Recharges grâce aux coms", flutesProche: "Flûtes données de près", flutesVote: "Flûtes données par vote",
    autoCharme: "Auto-flûtes (bluff)", charmes: "Charmés à la fin", aCharmer: "Joueurs à charmer",
    // 25/12/2026 : tous les compteurs écrits par SusMod (GameRecorder.Count / SetObj)
    mortsDeFroid: "Morts de froid (Tempête)", boucliers: "Boucliers posés", sauvetages: "Sauvetages au vote",
    deplacements: "Corps déplacés", grimagesVote: "Grimages au vote", allieGrime: "Alliés grimés", killsGrimes: "Kills faits grimé",
    signalementsBloques: "Signalements bloqués", explosions: "Explosions", reparations: "Réparations d'un coup",
    comparaisons: "Comparaisons", cadeaux: "Cadeaux donnés", votesRecus: "Votes reçus (fin)", protections: "Protections",
    killsBloques: "Kills bloqués (gilet)", gilets: "Gilets utilisés", points: "Points du pari", infections: "Infections",
    tirs: "Tirs", tirsBons: "Tirs sur un méchant", piegesPoses: "Pièges posés", piegesDeclenches: "Pièges déclenchés",
    corpsManges: "Corps mangés", manges: "Corps mangés (fin)",
    // SusMod 0.7.3 : compteurs pour tous les rôles
    votesJumeau: "Votes contre son jumeau (annulés)", reveles: "Jumeaux révélés (tâches finies)", genie: "Devenu Enquêteur de génie",
    cadavresAppris: "Cadavres appris (génie)", suspectsDonnes: "Listes de suspects reçues", voteDouble: "Vote double débloqué",
    votesDoubles: "Votes comptés double", visions: "Visions", visionsRefusees: "Visions refusées (pas assez de tâches)",
    croisements: "Imposteurs croisés", devenuCoequipier: "Devenu coéquipier", espionnages: "Votes espionnés",
    votesEnPlus: "Votes en plus utilisés", traques: "Joueurs traqués", pouvoirsBloques: "Pouvoirs imposteurs bloqués",
    tachesEnPlus: "Tâches en plus reçues",
  };
  // Compteurs qui sont une valeur de fin de partie (SetObj) : pas de « parties où utilisé » qui ait du sens pour eux.
  const OBJ_FIN = new Set(["charmes", "aCharmer", "votesRecus", "manges", "danse", "points", "tachesEnPlus"]);
  // Compteurs "oui / non" (0 ou 1 par partie) : affichés en % de parties.
  const OBJ_OUI = new Set(["reveles", "genie", "voteDouble", "devenuCoequipier"]);
  // Compteurs d'un modificateur ou d'un événement (pas du rôle) : pas dans les cartes « Capacités des rôles ».
  const OBJ_PAS_ROLE = new Set(["cadeaux", "mortsDeFroid"]);
  // Ratios calculés à partir de deux compteurs (affichés dans « Capacités des rôles »).
  const RATIOS = [
    { a: "flutesVote", b: ["flutesVote", "flutesProche"], t: "Part des flûtes données par vote" },
    { a: "charmes", b: ["aCharmer"], t: "Joueurs charmés en fin de partie" },
    { a: "tirsBons", b: ["tirs"], t: "Tirs réussis" },
    { a: "killsGrimes", b: ["*kills"], t: "Part de ses kills faits grimé" },
    { a: "sauvetages", b: ["boucliers"], t: "Boucliers qui ont sauvé" },
    { a: "piegesDeclenches", b: ["piegesPoses"], t: "Pièges déclenchés" },
    { a: "killsBloques", b: ["gilets"], t: "Gilets qui ont bloqué un kill" },
    { a: "visions", b: ["visions", "visionsRefusees"], t: "Visions réussies (sur les essais)" },
  ];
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
  const VUES = { roles: "Rôles", mecaniques: "Capacités des rôles", imposteurs: "Imposteurs & sabotages", modifs: "Modificateurs", statuts: "Statuts", versions: "Par patch", parties: "Parties", classements: "Vanilla / avec rôles" };
  const VUES_ROLES = new Set(["roles", "modifs", "statuts"]);
  // Version SusMod de la partie ("?" = AideFantomes, avant SusMod 0.5) et comparaison de versions "0.7.1".
  const version = g => g.susmod || "?";
  const nomVersion = v => v === "?" ? "Avant SusMod 0.5" : "SusMod " + v;
  const cmpVersion = (a, b) => {
    if (a === b) return 0; if (a === "?") return -1; if (b === "?") return 1;
    const x = a.split(/[.-]/).map(n => parseInt(n, 10) || 0), y = b.split(/[.-]/).map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
    return 0;
  };
  // 26/12/2026 : filtre de patch en deux temps : un mode ("" tous, "v" un seul, "min" depuis, "max" jusqu'à, "entre")
  // + une ou deux versions. Une version peut être une famille "0.7" = tous les 0.7.x (0.7.0, 0.7.1…).
  const estFamille = v => /^\d+\.\d+$/.test(v);
  const dansFamille = (ver, fam) => ver === fam || ver.startsWith(fam + ".");
  const auMoins = (ver, lo) => ver !== "?" || lo === "?" ? cmpVersion(ver, lo) >= 0 : false;
  const auPlus = (ver, hi) => cmpVersion(ver, hi) <= 0 || (estFamille(hi) && dansFamille(ver, hi));
  const PMODES = { "": "Tous les patchs", v: "Un seul patch", min: "Depuis le patch…", max: "Jusqu'au patch…", entre: "Entre deux patchs" };
  const versionOk = (g, p) => {
    const ver = version(g);
    if (!p.mode || !p.a) return true;
    if (p.mode === "v") return estFamille(p.a) ? dansFamille(ver, p.a) : ver === p.a;
    if (p.mode === "min") return auMoins(ver, p.a);
    if (p.mode === "max") return auPlus(ver, p.a);
    const [lo, hi] = cmpVersion(p.a, p.b || p.a) <= 0 ? [p.a, p.b || p.a] : [p.b, p.a];
    return auMoins(ver, lo) && auPlus(ver, hi);
  };
  /** Plus petite version incluse par le filtre (pour "Comparer avec avant"), ou null. */
  const versionDebut = p => !p.mode || !p.a || p.mode === "max" ? null
    : p.mode === "entre" && p.b && cmpVersion(p.b, p.a) < 0 ? p.b : p.a;
  const nomFiltrePatch = p => {
    const n = v => v === "?" ? "avant SusMod 0.5" : estFamille(v) ? v + ".x" : v;
    if (!p.mode || !p.a) return "";
    if (p.mode === "v") return "patch " + n(p.a);
    if (p.mode === "min") return "depuis " + n(p.a);
    if (p.mode === "max") return "jusqu'à " + n(p.a);
    return "de " + n(p.a) + " à " + n(p.b || p.a);
  };
  /** Lundi (jour "AAAA-MM-JJ") de la semaine d'un jour. */
  const semaine = jour => R.shiftDay(jour, -((new Date(jour + "T12:00:00Z").getUTCDay() + 6) % 7));

  let cache = null; // { d, parties, points, jour, at }
  const f = { periode: "tout", type: "toutes", carte: "", taille: "", prereglage: "", patch: { mode: "", a: "", b: "" }, comparer: false, vue: "roles", tri: "n", asc: false, detail: null,
    tris: { versions: { k: "ver", asc: false }, parties: { k: "date", asc: false }, imp: { k: "n", asc: false }, sab: { k: "n", asc: false }, clV: { k: "pts", asc: false }, clM: { k: "pts", asc: false } } };

  async function charger(force) {
    if (cache && !force) return cache;
    if (!API) throw new Error("adresse de l'API absente (config.js)");
    const r = await fetch(API + "/donnees", { cache: "no-store" });
    if (!r.ok) throw new Error("le serveur a répondu " + r.status);
    const d = await r.json();
    R.setSeasons(d.saisons);
    if (R.setAdjustments) R.setAdjustments(d.ajustements);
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
    const autres = c.parties.filter(g => (f.type === "toutes" || (f.type === "classees") === (g.ranked === true))
      && (!f.carte || g.carte === f.carte) && tailleOk(g, f.taille)
      && (!f.prereglage || (g.prereglage && g.prereglage.lettre) === f.prereglage)); // 21/12/2026 : rotation Ranked
    const base = autres.filter(g => versionOk(g, f.patch)); // 25/12/2026 : patch (version SusMod du host)
    const dans = g => b.cle ? R.seasonKey(g.date) === b.cle : !b.debut || c.jour.get(g.id) >= b.debut;
    // "Comparer avec avant" : avant la période choisie, sinon (26/12/2026) avant le premier patch du filtre
    const vDebut = versionDebut(f.patch);
    const avant = !f.comparer ? null
      : b.debut ? base.filter(g => c.jour.get(g.id) < b.debut)
      : vDebut ? autres.filter(g => cmpVersion(version(g), vDebut) < 0 && !(estFamille(vDebut) && dansFamille(version(g), vDebut))) : null;
    return { parties: base.filter(dans), avant };
  }

  // ------------------------------------------------------------ calcul
  function nouveau(nom) {
    return { nom, n: 0, parties: 0, derniere: null, w: 0, kills: 0, vivants: 0, presents: 0, deco: 0, tues: 0, ejectes: 0, t1: 0,
      tFaites: 0, tTotal: 0, vJoueurs: 0, vBons: 0, vPasser: 0, v2: 0, sig: 0, urg: 0, pts: 0, ptsN: 0, jE: 0, jR: 0,
      obj: {}, objUse: {}, objN: 0, sabVus: 0, sabRep: 0, finSum: 0, finN: 0, killsV3: 0,
      camps: {}, cartes: {}, tailles: {}, causes: {}, semaines: {}, joueurs: new Map() };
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
    if ((g.v || 1) >= V_OBJ) {
      s.objN++; s.killsV3 += j.kills || 0;
      if (j.obj) for (const [k, v] of Object.entries(j.obj)) { s.obj[k] = (s.obj[k] || 0) + (v || 0); if (v > 0) s.objUse[k] = (s.objUse[k] || 0) + 1; }
    }
    if (j.sabotages) { s.sabVus += j.sabotages.vus || 0; s.sabRep += j.sabotages.repares || 0; }
    if (j.taches && j.taches.finiesA != null && j.taches.total > 0) { s.finSum += j.taches.finiesA; s.finN++; }
    compte(s.cartes, g.carte || "?", j.gagne);
    compte(s.tailles, tranche(g.joueurs.length), j.gagne);
    compte(s.semaines, semaine(jour), j.gagne);
    const p = s.joueurs.get(j.uid) || { nom: j.nom, n: 0, w: 0, kills: 0 };
    p.nom = j.nom; p.n++; if (j.gagne) p.w++; p.kills += j.kills || 0;
    s.joueurs.set(j.uid, p);
  }
  function agreger(parties, c) {
    const roles = new Map(), modifs = new Map(), statuts = new Map();
    const tot = { parties: parties.length, classees: 0, duree: 0, reunions: 0, joueurs: 0, camp: { crew: 0, imp: 0, solo: 0 }, fins: new Map(), semaines: {},
      versions: new Map(), sabTypes: new Map(), sabListe: 0, sabListeN: 0,
      imp: { joueurs: 0, kills: 0, v3: 0, lances: 0, avecSab: 0, premierKill: 0, premierKillN: 0, killsTour1: 0, finSab: 0, finKill: 0, finVote: 0 } };
    const get = (m, k) => { let s = m.get(k); if (!s) m.set(k, s = nouveau(k)); return s; };
    for (const g of parties) {
      const jour = c.jour.get(g.id);
      // ---- 25/12/2026 : par patch, sabotages, imposteurs (par partie)
      const ver = version(g);
      const vs = tot.versions.get(ver) || { ver, n: 0, classees: 0, debut: jour, fin: jour, duree: 0, reunions: 0, joueurs: 0, crew: 0, imp: 0, solo: 0, kills: 0, sab: 0, sabN: 0, pk: 0, pkN: 0 };
      tot.versions.set(ver, vs);
      vs.n++; if (g.ranked === true) vs.classees++;
      if (jour < vs.debut) vs.debut = jour; if (jour > vs.fin) vs.fin = jour;
      vs.duree += g.duree || 0; vs.reunions += g.reunions || 0; vs.joueurs += g.joueurs.length;
      if (vs[g.camp] != null) vs[g.camp]++;
      const killsPartie = g.joueurs.reduce((n, j) => n + (j.kills || 0), 0);
      vs.kills += killsPartie;
      const morts = g.joueurs.filter(j => j.mort && j.mort.cause === "tué" && j.mort.t > 0).map(j => j.mort.t);
      const pk = morts.length ? Math.min(...morts) : null;
      if (pk != null) { vs.pk += pk; vs.pkN++; tot.imp.premierKill += pk; tot.imp.premierKillN++; }
      tot.imp.killsTour1 += g.joueurs.filter(j => j.mort && j.mort.cause === "tué" && j.mort.tour === 1).length;
      if (Array.isArray(g.sabotagesListe)) {
        vs.sab += g.sabotagesListe.length; vs.sabN++; tot.sabListe += g.sabotagesListe.length; tot.sabListeN++;
        const vus = new Set();
        for (const sb of g.sabotagesListe) {
          const t = tot.sabTypes.get(sb.type) || { nom: sb.type, n: 0, duree: 0, aides: 0, parties: 0 };
          tot.sabTypes.set(sb.type, t);
          t.n++; t.duree += sb.duree || 0; t.aides += sb.aides || 0;
          if (!vus.has(sb.type)) { vus.add(sb.type); t.parties++; }
        }
      }
      const finTxt = finPartie(g).toLowerCase();
      if (g.camp === "imp") { if (finTxt.includes("sabotage")) tot.imp.finSab++; else if (finTxt.includes("kill")) tot.imp.finKill++; else if (finTxt.includes("vote")) tot.imp.finVote++; }
      const imps = g.joueurs.filter(j => j.camp === "Imposteur");
      tot.imp.joueurs += imps.length; tot.imp.kills += imps.reduce((n, j) => n + (j.kills || 0), 0);
      if ((g.v || 1) >= V_OBJ && imps.length) {
        tot.imp.v3++;
        const l = imps.reduce((n, j) => n + ((j.obj && j.obj.sabotages) || 0), 0);
        tot.imp.lances += l; if (l > 0) tot.imp.avecSab++;
      }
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
    { k: "urg", t: "Urgences / partie", v: s => s.v2 ? s.urg / s.v2 : null, f: fNum, info: "Réunions d'urgence (bouton) lancées par partie" },
    { k: "sab", t: "Sabot. / partie", v: s => campDe(s) === "Imposteur" && s.objN ? (s.obj.sabotages || 0) / s.objN : null, f: fNum,
      info: "Sabotages lancés par partie (imposteurs, parties enregistrées depuis la v3)" },
    { k: "rep", t: "Aide aux sabot.", v: s => campDe(s) === "Imposteur" ? null : pct(s.sabRep, s.sabVus), f: fPct,
      info: "Part des sabotages vus (vivant) où il a aidé à réparer" },
    { k: "fin", t: "Tâches finies en", v: s => campDe(s) === "Imposteur" || !s.finN ? null : s.finSum / s.finN, f: fDuree,
      info: "Temps moyen pour finir toutes ses tâches (quand il les a toutes finies vivant)" },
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
    // Versions jouées + leurs familles ("0.7" = tous les 0.7.x), de la plus récente à la plus ancienne.
    const vers = [...new Set(c.parties.map(version))];
    const familles = [...new Set(vers.filter(v => v !== "?").map(v => v.split(".").slice(0, 2).join(".")))].sort((a, b) => cmpVersion(b, a));
    const cleTri = v => estFamille(v) ? v + ".99999" : v; // la famille "0.7" en tête de ses 0.7.x
    const listeVers = [...familles, ...vers].sort((a, b) => cmpVersion(cleTri(b), cleTri(a)));
    const nVer = v => c.parties.filter(g => estFamille(v) ? dansFamille(version(g), v) : version(g) === v).length;
    const optVers = new Map(listeVers.map(v => [v, v === "?" ? `Avant SusMod 0.5 (${nVer(v)})`
      : estFamille(v) ? `${v} — tous les ${v}.x (${nVer(v)})` : `  ${v} (${nVer(v)})`]));
    const P = f.patch;
    if (!PMODES[P.mode]) P.mode = "";
    if (P.mode && !optVers.has(P.a)) P.a = familles[0] || listeVers[0] || "";
    if (P.mode === "entre" && !optVers.has(P.b)) P.b = listeVers[0] || "";
    const sel = selection(c);
    const A = agreger(sel.parties, c);
    const B = sel.avant ? agreger(sel.avant, c) : null;
    const t = A.tot;
    const opt = (o, cur) => [...(o instanceof Map ? o : Object.entries(o))].map(([k, v]) => `<option value="${esc(k)}" ${k === cur ? "selected" : ""}>${esc(v)}</option>`).join("");
    const peutComparer = !!bornes(f.periode).debut || !!versionDebut(P);

    main.innerHTML = `
      <div class="tools st-tools">
        <select id="st-periode" aria-label="Période">${opt(pers, f.periode)}</select>
        <select id="st-type" aria-label="Parties">${opt(TYPES, f.type)}</select>
        <select id="st-carte" aria-label="Carte"><option value="">Toutes les cartes</option>${cartes.map(k => `<option ${k === f.carte ? "selected" : ""}>${esc(k)}</option>`).join("")}</select>
        <select id="st-taille" aria-label="Taille du lobby">${opt(TAILLES, f.taille)}</select>
        <span class="st-patch">
          <select id="st-pmode" aria-label="Filtre de patch">${opt(PMODES, P.mode)}</select>
          ${P.mode ? `<select id="st-pa" aria-label="${P.mode === "entre" ? "Du patch" : "Patch"}">${opt(optVers, P.a)}</select>` : ""}
          ${P.mode === "entre" ? `<span class="muted small">et</span><select id="st-pb" aria-label="Au patch">${opt(optVers, P.b)}</select>` : ""}
        </span>
        ${lettres.length || f.prereglage ? `<select id="st-prereglage" aria-label="Préréglage Ranked"><option value="">Tous les préréglages</option>${lettres.map(k => `<option value="${esc(k)}" ${k === f.prereglage ? "selected" : ""}>Préréglage ${esc(k)}</option>`).join("")}</select>` : ""}
        <label class="switch" title="${peutComparer ? "" : "Choisis d'abord une période ou un filtre « Depuis le patch… »"}"><input type="checkbox" id="st-comparer" ${f.comparer && peutComparer ? "checked" : ""} ${peutComparer ? "" : "disabled"}>Comparer avec avant${B ? ` (${B.tot.parties} parties)` : ""}</label>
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
      <div class="toolbar st-vue">${seg("st-vue", VUES, f.vue)}<span class="muted small">${AIDE_VUE[f.vue] || ""}</span></div>
      ${VUES_ROLES.has(f.vue) ? tableau(A, B) : f.vue === "mecaniques" ? vueMecaniques(A) : f.vue === "imposteurs" ? vueImposteurs(A) : f.vue === "versions" ? vueVersions(A) : f.vue === "classements" ? vueClassements(sel.parties, c) : vueParties(sel.parties, c)}
      <div id="st-detail"></div>`
      : `<div class="empty">Aucune partie avec ces filtres.</div>`}`;

    const relire = () => render(main).catch(e => { main.innerHTML = `<div class="empty">Erreur : ${esc(e.message)}</div>`; });
    const lier = (id, k, conv) => { const el = main.querySelector("#" + id); if (el) el.addEventListener("change", () => { f[k] = conv ? conv(el) : el.value; f.detail = null; relire(); }); };
    lier("st-periode", "periode"); lier("st-type", "type"); lier("st-carte", "carte"); lier("st-taille", "taille"); lier("st-prereglage", "prereglage");
    const lierP = (id, k) => { const el = main.querySelector("#" + id); if (el) el.addEventListener("change", () => { P[k] = el.value; f.detail = null; relire(); }); };
    lierP("st-pmode", "mode"); lierP("st-pa", "a"); lierP("st-pb", "b");
    lier("st-comparer", "comparer", el => el.checked);
    main.querySelector("#st-recharger").addEventListener("click", () => { main.innerHTML = `<div class="empty">Chargement…</div>`; render(main, true).catch(e => { main.innerHTML = `<div class="empty">Erreur : ${esc(e.message)}</div>`; }); });
    if (!t.parties) return;
    main.querySelector("#st-vue").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; f.vue = b.dataset.v; f.detail = null; relire(); });
    // tableaux des vues Patch / Parties / Imposteurs : tri par table (data-t = nom du tableau)
    main.querySelectorAll("th[data-t]").forEach(th => th.addEventListener("click", () => {
      const t = f.tris[th.dataset.t], k = th.dataset.c;
      if (t.k === k) t.asc = !t.asc; else { t.k = k; t.asc = th.dataset.texte === "1"; }
      relire();
    }));
    main.querySelectorAll("tr[data-ver]").forEach(tr => tr.addEventListener("click", () => { f.patch = { mode: "v", a: tr.dataset.ver, b: "" }; f.vue = "roles"; f.detail = null; relire(); }));
    main.querySelectorAll("button[data-role]").forEach(b => b.addEventListener("click", () => { f.vue = "roles"; f.detail = b.dataset.role; relire(); }));
    if (!VUES_ROLES.has(f.vue)) return;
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

  // ------------------------------------------------------------ 25/12/2026 : vues Capacités, Imposteurs, Par patch, Parties
  const AIDE_VUE = {
    roles: `Clique un en-tête pour trier, une ligne pour le détail. Grisé : moins de ${MIN_N} parties, peu fiable.`,
    modifs: `Clique un en-tête pour trier, une ligne pour le détail. Grisé : moins de ${MIN_N} parties, peu fiable.`,
    statuts: `Clique un en-tête pour trier, une ligne pour le détail. Grisé : moins de ${MIN_N} parties, peu fiable.`,
    mecaniques: "Ce que chaque rôle fait de son pouvoir, en moyenne par partie (parties enregistrées depuis le format v3).",
    imposteurs: "Kills, sabotages et fins de partie des imposteurs. Clique un en-tête pour trier.",
    versions: "Une ligne par version de SusMod du host. Clique une ligne pour voir les rôles de ce patch seulement.",
    parties: "Toutes les parties des filtres. Clique un en-tête pour trier (ex. par patch).",
    classements: "Parties CLASSÉES des filtres, séparées : Ranked vanilla (préréglage V) et Ranked avec rôles. Points = vrais points gagnés dans ces parties (×0,75 et série max ×2 déjà appliqués en vanilla).",
  };

  /** Tableau triable : cols = [{ c, t, v(ligne), f?, texte?, info?, cls?(valeur) }], tri gardé dans f.tris[nom]. */
  function tableTri(nom, cols, lignes, attrs) {
    const t = f.tris[nom];
    if (!cols.some(c => c.c === t.k)) t.k = cols[0].c;
    const col = cols.find(c => c.c === t.k);
    const vals = lignes.map(l => ({ l, v: Object.fromEntries(cols.map(c => [c.c, c.v(l)])) }));
    vals.sort((a, b) => {
      const x = a.v[col.c], y = b.v[col.c];
      if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
      const d = col.cmp ? col.cmp(x, y) : typeof x === "string" ? x.localeCompare(y, "fr") : x - y;
      return t.asc ? d : -d;
    });
    return `<div class="scroll"><table class="st-table"><thead><tr>${cols.map(c => `<th data-t="${nom}" data-c="${c.c}" data-texte="${c.texte ? 1 : 0}" class="${c.c === t.k ? "sorted" + (t.asc ? " asc" : "") : ""}${c.texte ? " left" : ""}" ${c.info ? `title="${esc(c.info)}"` : ""}>${esc(c.t)}</th>`).join("")}</tr></thead><tbody>
      ${vals.map(({ l, v }) => `<tr ${attrs ? attrs(l) : ""}>${cols.map(c => `<td class="${c.texte ? "left " : ""}${c.cls ? c.cls(v[c.c], l) : ""}">${c.h ? c.h(l, v[c.c]) : c.f ? c.f(v[c.c]) : esc(v[c.c] == null ? "–" : v[c.c])}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div>`;
  }
  const dotRole = s => `<span class="dot" style="background:${CAMP_COULEUR[campDe(s)] || "var(--neutral)"}"></span>`;

  /** Capacités : une carte par rôle avec chacun de ses compteurs (moyenne par partie, parties où utilisé, total) et ses ratios. */
  function vueMecaniques(A) {
    const roles = [...A.roles.values()].filter(s => s.objN > 0).sort((a, b) => {
      const ordre = { "Imposteur": 0, "Coéquipier": 1, "Solo": 2, "Neutre": 3 };
      return (ordre[campDe(a)] ?? 9) - (ordre[campDe(b)] ?? 9) || b.n - a.n;
    });
    const cles = s => Object.keys(s.obj).filter(k => !OBJ_PAS_ROLE.has(k));
    const avec = roles.filter(s => cles(s).length || s.jE);
    const sans = roles.filter(s => !cles(s).length && !s.jE && !BASE[s.nom]);
    if (!avec.length) return `<div class="empty">Aucun compteur de capacité dans ces parties.</div>`;
    const cartes = avec.map(s => {
      const lignes = [];
      for (const k of cles(s).sort((a, b) => (OBJ[a] || a).localeCompare(OBJ[b] || b, "fr"))) {
        if (k === "charmes" || k === "aCharmer") continue;
        if (OBJ_OUI.has(k)) { lignes.push([esc(OBJ[k] || k), `<b>${fPct(pct(s.objUse[k] || 0, s.objN))}</b> des parties`, "", fNum(s.obj[k])]); continue; }
        lignes.push([esc(OBJ[k] || k), fNum(s.obj[k] / s.objN), OBJ_FIN.has(k) ? "–" : fPct(pct(s.objUse[k] || 0, s.objN)), fNum(s.obj[k])]);
      }
      for (const r of RATIOS) {
        if (s.obj[r.a] == null && !(r.b[0] in s.obj)) continue;
        const den = r.b.reduce((n, k) => n + (k === "*kills" ? s.killsV3 : s.obj[k] || 0), 0);
        if (!den) continue;
        lignes.push([`<i>${esc(r.t)}</i>`, `<b>${fPct(pct(s.obj[r.a] || 0, den))}</b>`, "", `${fNum(s.obj[r.a] || 0)} / ${fNum(den)}`]);
      }
      if (s.jE) lignes.push(["<i>Jugements réussis</i>", `<b>${fPct(pct(s.jR, s.jE))}</b>`, "", `${s.jR} / ${s.jE}`]);
      if (campDe(s) === "Imposteur" || s.kills) lignes.push(["Kills", fNum(s.n ? s.kills / s.n : null), "", s.kills]);
      return `<div class="card st-meca${s.objN < MIN_N ? " st-peu" : ""}">
        <h2>${dotRole(s)}${esc(s.nom)} <span class="adm-meta">· ${s.objN} partie${s.objN > 1 ? "s" : ""} · ${fPct(pct(s.w, s.n))} de victoires</span></h2>
        <div class="scroll"><table class="plain"><thead><tr><th></th><th>Par partie</th><th title="Part de ses parties où il l'a fait au moins une fois">Utilisé</th><th>Total</th></tr></thead>
        <tbody>${lignes.map(l => `<tr>${l.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <button class="linkbtn small" data-role="${esc(s.nom)}">Tout le détail du rôle →</button></div>`;
    }).join("");
    return `<div class="st-meca-grid">${cartes}</div>
      ${sans.length ? `<p class="muted small" style="margin-top:14px">Pas encore de capacité enregistrée (compteurs pour tous les rôles depuis SusMod 0.7.3) pour :${sans.map(s => esc(s.nom)).join(", ")}.</p>` : ""}`;
  }

  /** Imposteurs : chiffres globaux, tableau par rôle d'imposteur, puis par type de sabotage. */
  function vueImposteurs(A) {
    const t = A.tot, im = t.imp;
    const imps = [...A.roles.values()].filter(s => campDe(s) === "Imposteur");
    const finsImp = t.camp.imp;
    const kpis = `<div class="kpis">
      <div class="kpi"><b style="color:var(--imp)">${fPct(pct(t.camp.imp, t.parties))}</b><span>victoires des imposteurs</span></div>
      <div class="kpi"><b>${fNum(im.v3 ? im.lances / im.v3 : null)}</b><span>sabotages lancés par partie</span></div>
      <div class="kpi"><b>${fPct(pct(im.avecSab, im.v3))}</b><span>parties avec au moins 1 sabotage</span></div>
      <div class="kpi"><b>${fNum(im.joueurs ? im.kills / im.joueurs : null)}</b><span>kills par imposteur et par partie</span></div>
      <div class="kpi"><b>${fDuree(im.premierKillN ? im.premierKill / im.premierKillN : null)}</b><span>avant le 1er kill (moyenne)</span></div>
      <div class="kpi"><b>${fNum(t.parties ? im.killsTour1 / t.parties : null)}</b><span>kills avant la 1re réunion</span></div>
    </div>
    ${finsImp ? `<p class="muted small">Victoires des imposteurs : ${fPct(pct(im.finKill, finsImp))} par les kills · ${fPct(pct(im.finSab, finsImp))} par un sabotage · ${fPct(pct(im.finVote, finsImp))} par le vote · reste : autres fins.</p>` : ""}`;
    const colsImp = [
      { c: "nom", t: "Rôle", v: s => s.nom, texte: true, h: s => `${dotRole(s)}<b>${esc(s.nom)}</b>` },
      { c: "n", t: "Parties", v: s => s.n },
      { c: "w", t: "Victoires", v: s => pct(s.w, s.n), f: fPct },
      { c: "kills", t: "Kills / partie", v: s => s.n ? s.kills / s.n : null, f: fNum },
      { c: "sab", t: "Sabotages / partie", v: s => s.objN ? (s.obj.sabotages || 0) / s.objN : null, f: fNum, info: "Parties enregistrées depuis le format v3" },
      { c: "sabU", t: "Sabote (au moins 1)", v: s => s.objN ? pct(s.objUse.sabotages || 0, s.objN) : null, f: fPct, info: "Part de ses parties où il a lancé au moins un sabotage" },
      { c: "vivant", t: "Vivant à la fin", v: s => pct(s.vivants, s.presents), f: fPct },
      { c: "ejecte", t: "Éjecté", v: s => pct(s.ejectes, s.n), f: fPct },
      { c: "t1", t: "Mort au tour 1", v: s => pct(s.t1, s.n), f: fPct },
      { c: "sig", t: "Signal. / partie", v: s => s.v2 ? s.sig / s.v2 : null, f: fNum, info: "Cadavres signalés (auto-signalement compris)" },
      { c: "urg", t: "Urgences / partie", v: s => s.v2 ? s.urg / s.v2 : null, f: fNum },
      { c: "pts", t: "Points Ranked", v: s => s.ptsN ? s.pts / s.ptsN : null, f: fSigne },
    ];
    const sabs = [...t.sabTypes.values()];
    const colsSab = [
      { c: "nom", t: "Sabotage", v: s => s.nom, texte: true },
      { c: "n", t: "Nombre", v: s => s.n },
      { c: "pp", t: "Par partie", v: s => t.sabListeN ? s.n / t.sabListeN : null, f: fNum },
      { c: "parties", t: "Parties où lancé", v: s => pct(s.parties, t.sabListeN), f: fPct },
      { c: "duree", t: "Durée moyenne", v: s => s.n ? s.duree / s.n : null, f: v => v == null ? "–" : Math.round(v) + " s" },
      { c: "aides", t: "Réparateurs moyens", v: s => s.n ? s.aides / s.n : null, f: fNum, info: "Joueurs qui ont agi pour réparer" },
    ];
    return `${kpis}
      <div class="card" style="margin-top:14px"><h2>Rôles d'imposteur</h2>${imps.length ? tableTri("imp", colsImp, imps, s => `class="${s.n < MIN_N ? "st-peu" : ""}"`) : `<div class="muted">Aucun imposteur.</div>`}</div>
      <div class="card" style="margin-top:14px"><h2>Sabotages (tous camps confondus)</h2>${sabs.length ? tableTri("sab", colsSab, sabs) : `<div class="muted">Aucun sabotage enregistré.</div>`}
        <p class="muted small">Moyenne : ${fNum(t.sabListeN ? t.sabListe / t.sabListeN : null)} sabotage(s) par partie (portes non comptées).</p></div>`;
  }

  /** Par patch : une ligne par version de SusMod. */
  function vueVersions(A) {
    const lignes = [...A.tot.versions.values()];
    const cols = [
      { c: "ver", t: "Patch", v: l => l.ver, cmp: cmpVersion, texte: true, h: l => `<b>${esc(nomVersion(l.ver))}</b>` },
      { c: "dates", t: "Joué du … au …", v: l => l.debut, texte: true, h: l => l.debut === l.fin ? fJour(l.debut) : `${fJour(l.debut)} → ${fJour(l.fin)}` },
      { c: "n", t: "Parties", v: l => l.n },
      { c: "classees", t: "Classées", v: l => l.classees },
      { c: "joueurs", t: "Joueurs moy.", v: l => l.joueurs / l.n, f: fNum },
      { c: "duree", t: "Durée moy.", v: l => l.duree / l.n, f: fDuree },
      { c: "reunions", t: "Réunions", v: l => l.reunions / l.n, f: fNum },
      { c: "crew", t: "Équipiers", v: l => pct(l.crew, l.n), f: fPct },
      { c: "imp", t: "Imposteurs", v: l => pct(l.imp, l.n), f: fPct },
      { c: "solo", t: "Solo / couple", v: l => pct(l.solo, l.n), f: fPct },
      { c: "kills", t: "Kills / partie", v: l => l.kills / l.n, f: fNum },
      { c: "pk", t: "1er kill", v: l => l.pkN ? l.pk / l.pkN : null, f: fDuree, info: "Temps moyen avant le premier kill" },
      { c: "sab", t: "Sabotages / partie", v: l => l.sabN ? l.sab / l.sabN : null, f: fNum },
    ];
    return tableTri("versions", cols, lignes, l => `class="click${l.n < MIN_N ? " st-peu" : ""}" data-ver="${esc(l.ver)}"`);
  }

  /** Liste des parties, triable (par patch, date, carte...). */
  function vueParties(parties, c) {
    const couleur = { crew: "var(--crew)", imp: "var(--imp)", solo: "var(--solo)" };
    const cols = [
      { c: "date", t: "Date", v: g => g.date, texte: true, h: g => { const d = new Date(g.date); return isNaN(d) ? esc(g.date) : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); } },
      { c: "ver", t: "Patch", v: g => version(g), cmp: cmpVersion, texte: true, h: g => version(g) === "?" ? `<span class="muted">avant 0.5</span>` : esc(version(g)) },
      { c: "carte", t: "Carte", v: g => g.carte || "?", texte: true },
      { c: "joueurs", t: "Joueurs", v: g => g.joueurs.length },
      { c: "duree", t: "Durée", v: g => g.duree || 0, f: fDuree },
      { c: "reunions", t: "Réunions", v: g => g.reunions || 0 },
      { c: "kills", t: "Kills", v: g => g.joueurs.reduce((n, j) => n + (j.kills || 0), 0) },
      { c: "sab", t: "Sabotages", v: g => Array.isArray(g.sabotagesListe) ? g.sabotagesListe.length : null },
      { c: "fin", t: "Fin", v: g => finPartie(g), texte: true, h: g => `<span class="dot" style="background:${couleur[g.camp] || "var(--neutral)"}"></span>${esc(finPartie(g))}` },
      { c: "type", t: "Type", v: g => g.ranked === true ? "Classée" : "Amicale", texte: true },
      { c: "pre", t: "Préréglage", v: g => g.prereglage && g.prereglage.lettre || null, texte: true },
    ];
    const MAX = 400;
    const liste = parties.length > MAX ? [...parties].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, MAX) : parties;
    return `${tableTri("parties", cols, liste)}${parties.length > MAX ? `<p class="muted small">Seulement les ${MAX} plus récentes sur ${parties.length} : affine avec les filtres.</p>` : ""}`;
  }

  // ------------------------------------------------------------ 30/12/2026 : Ranked vanilla contre Ranked avec rôles
  /** Deux classements séparés (vanilla / avec rôles) sur les parties classées des filtres, + comparaison des deux modes. */
  function vueClassements(parties, c) {
    const modes = { V: { nom: "Ranked vanilla", parties: 0, camp: { crew: 0, imp: 0, solo: 0 }, pts: 0, ptsN: 0, joueurs: new Map() },
                    M: { nom: "Ranked avec rôles", parties: 0, camp: { crew: 0, imp: 0, solo: 0 }, pts: 0, ptsN: 0, joueurs: new Map() } };
    for (const g of parties) {
      if (g.ranked !== true) continue;
      const m = modes[R.isVanilla && R.isVanilla(g) ? "V" : "M"];
      m.parties++;
      if (m.camp[g.camp] != null) m.camp[g.camp]++;
      for (const j of g.joueurs) {
        const gp = c.points.get(g.id + "|" + j.uid);
        let p = m.joueurs.get(j.uid);
        if (!p) { p = { uid: j.uid, nom: j.nom, hex: j.hex, n: 0, w: 0, pts: 0, serie: 0, serieMax: 0 }; m.joueurs.set(j.uid, p); }
        p.nom = j.nom; p.hex = j.hex; p.n++;
        if (j.gagne) { p.w++; p.serie++; p.serieMax = Math.max(p.serieMax, p.serie); } else p.serie = 0;
        if (gp) { p.pts += gp.total; m.pts += gp.total; m.ptsN++; }
      }
    }
    const V = modes.V, M = modes.M;
    const moy = m => m.ptsN ? m.pts / m.ptsN : null;
    const ratio = moy(V) != null && moy(M) ? moy(V) / moy(M) : null;
    const ligne = (t, fv, fm) => `<tr><td class="left">${t}</td><td>${fv}</td><td>${fm}</td></tr>`;
    const comp = `<div class="card"><h2>Comparaison des deux modes</h2><div class="scroll"><table class="st-table"><thead><tr><th class="left"></th><th>Vanilla</th><th>Avec rôles</th></tr></thead><tbody>
      ${ligne("Parties classées", V.parties, M.parties)}
      ${ligne("Joueurs différents", V.joueurs.size, M.joueurs.size)}
      ${ligne("Points moyens par joueur et par partie", fSigne(moy(V)), fSigne(moy(M)))}
      ${ligne('<span style="color:var(--crew)">Victoires des équipiers</span>', fPct(pct(V.camp.crew, V.parties)), fPct(pct(M.camp.crew, M.parties)))}
      ${ligne('<span style="color:var(--imp)">Victoires des imposteurs</span>', fPct(pct(V.camp.imp, V.parties)), fPct(pct(M.camp.imp, M.parties)))}
      ${ligne('<span style="color:var(--solo)">Victoires solo / couple</span>', fPct(pct(V.camp.solo, V.parties)), fPct(pct(M.camp.solo, M.parties)))}
      </tbody></table></div>
      <p class="muted small">${ratio == null ? "Pas encore assez de parties dans les deux modes pour comparer."
        : `Le vanilla rapporte <b>${NF1.format(ratio)} ×</b> les points du mode avec rôles (coef ×${String(R.VANILLA_COEF).replace(".", ",")} déjà compris). Autour de 1 = équilibré ; au-dessus de 1,1 = le vanilla est plus rentable, baisser le coef ; en dessous de 0,9 = le monter.`}
      ${V.parties && V.parties < 30 ? " Moins de 30 parties vanilla : chiffres encore peu fiables." : ""}</p></div>`;
    const cols = [
      { c: "rang", t: "#", v: p => p._rang },
      { c: "nom", t: "Joueur", v: p => p.nom, texte: true, h: p => `<span class="dot" style="background:${esc(p.hex || "#888")}"></span>${esc(p.nom)}` },
      { c: "pts", t: "Points", v: p => p.pts, f: fSigne },
      { c: "n", t: "Parties", v: p => p.n },
      { c: "moy", t: "Pts / partie", v: p => p.n ? p.pts / p.n : null, f: fSigne },
      { c: "w", t: "Victoires", v: p => pct(p.w, p.n), f: fPct },
      { c: "serie", t: "Meilleure série", v: p => p.serieMax },
    ];
    const table = (nom, m) => {
      const l = [...m.joueurs.values()].sort((a, b) => b.pts - a.pts);
      l.forEach((p, i) => { p._rang = i + 1; });
      return `<div class="card"><h2>${esc(m.nom)} <span class="muted small">${m.parties} parties</span></h2>${l.length ? tableTri(nom, cols, l) : `<div class="empty">Aucune partie classée dans ce mode avec ces filtres.</div>`}</div>`;
    };
    return `${comp}<div class="grid2">${table("clV", V)}${table("clM", M)}</div>
      <p class="muted small">Les deux tableaux ne sont pas le classement officiel : un joueur n'a qu'un seul classement (les deux modes s'additionnent). Ils servent à voir les différences. Les séries de victoires du classement officiel continuent d'un mode à l'autre.</p>`;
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
