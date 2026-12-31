/*
 * Sus Launcher - moteur Ranked partage.
 * SEUL endroit ou le calcul des points Ranked est ecrit. Utilise par :
 *   - Sus Compagnon (compagnon/ranked.js, charge avant la page) ;
 *   - le serveur (serveur/supabase/functions/_shared/ranked.js) ;
 *   - les outils Node (outils/*.mjs).
 * Apres une modification ici : `node outils/synchro.mjs` (copie ce fichier aux deux endroits).
 *
 * Pas d'import / export : le fichier se charge partout (navigateur, Deno, Node) et pose globalThis.SusRanked.
 * Aucune fonction d'affichage ici (pas de HTML) : seulement des calculs.
 *
 * Repris tel quel de la page du site Google v15 (18/12/2026), sauf seasonKey qui suit l'heure de Paris
 * (avant : l'heure du navigateur), pour que le serveur (UTC) et les navigateurs donnent la meme saison.
 * Puis, le meme jour : 9 paliers (seuils Cuivre < 50 ... Grand Maitre 1800+) et Sus Legende (top 10 a 1800+).
 */
(function (root) {
  "use strict";

  // ------------------------------------------------------------ nettoyage des parties
  const IMP_MODS = ["Virus", "Déménageur", "Serial killer", "Blackout", "Vampire", "Grimeur", "Pingouin", "Kamikaze", "Montagnard", "Souffle polaire"]; // 1.0 : saison 1

  /** Anciennes parties : le role du mod de la partie PRECEDENTE pouvait rester colle a un joueur (corrige dans le mod 1.17.1). */
  function clean(j) {
    const mod = j.roleMod;
    if (!mod) return j;
    const impMod = IMP_MODS.includes(mod);
    const stale = (!j.special && !(mod === "Bouffon" && j.camp === "Coéquipier"))
      || (impMod && j.camp !== "Imposteur")
      || (!impMod && j.camp === "Imposteur" && !j.infecte);
    return stale ? Object.assign({}, j, { roleMod: null }) : j;
  }

  // ------------------------------------------------------------ securite : chaque partie est remise au bon format
  // Une partie vient d'un host : on ne lui fait pas confiance. Chaque champ connu est force a son type
  // (nombre, texte court, vrai/faux, couleur #rrggbb) ; tout champ inconnu est retire. Un champ absent reste absent
  // (les calculs distinguent "absent" de "0"). Utilise par le site (avant tout affichage) et par le serveur (avant d'enregistrer).
  const txt = max => v => v === null ? null : String(v).slice(0, max);
  const num = v => { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; };
  const bool = v => v === true;
  const hexColor = v => typeof v === "string" && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : "#888888";
  const GAME_FIELDS = { v: num, id: txt(64), date: txt(40), carte: txt(40), duree: num, sansImpo: bool, gagnant: txt(160), camp: txt(20), reunions: num, ranked: bool,
    // v4 (SusMod 0.5) : Ranked strict
    classeeDemandee: bool, demandeRanked: bool, susmod: txt(20), jeu: txt(40), protocole: num, empreinte: txt(32) };
  const PLAYER_FIELDS = { uid: txt(64), nom: txt(40), couleur: txt(24), hex: hexColor, role: txt(40), roleMod: txt(40), special: bool, camp: txt(20),
    infecte: bool, maire: bool, gagne: bool, amoureux: bool, modif: txt(40), deco: bool, kills: num, signalements: num, urgences: num };
  const SUB_FIELDS = {
    mort: { tour: num, cause: txt(40), t: num, par: txt(64) },
    juge: { essais: num, reussis: num },
    taches: { total: num, faites: num, finiesA: num },
    votes: { joueurs: num, bons: num, passer: num },
    sabotages: { vus: num, repares: num },
  };
  const SABOTAGE_FIELDS = { type: txt(30), debut: num, duree: num, aides: num };
  // v5 (SusMod 0.6.4, 21/12/2026) : prereglage Ranked tire au sort par le serveur pour cette partie (rotation A/B/C)
  const PRESET_FIELDS = { tirage: txt(36), id: txt(36), lettre: txt(1), nom: txt(60) };
  const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
  function pick(src, fields) {
    const out = {};
    for (const [k, f] of Object.entries(fields)) if (src[k] !== undefined) out[k] = f(src[k]);
    return out;
  }
  /** Partie remise au bon format, ou null si elle est inutilisable (sans id, sans date valide, sans liste de joueurs). */
  function sanitizeGame(g) {
    if (!isObj(g) || typeof g.id !== "string" || !g.id || typeof g.date !== "string" || isNaN(new Date(g.date)) || !Array.isArray(g.joueurs)) return null;
    const out = pick(g, GAME_FIELDS);
    out.joueurs = g.joueurs.slice(0, 20).filter(isObj).map(j => {
      const o = pick(j, PLAYER_FIELDS);
      if (typeof o.uid !== "string" || !o.uid) o.uid = "?";
      if (typeof o.nom !== "string" || !o.nom) o.nom = "?";
      for (const [k, fields] of Object.entries(SUB_FIELDS)) if (isObj(j[k])) o[k] = pick(j[k], fields);
      if (isObj(j.obj)) o.obj = Object.fromEntries(Object.entries(j.obj).filter(([k]) => /^[A-Za-z]{1,32}$/.test(k)).slice(0, 40).map(([k, v]) => [k, num(v)]));
      return o;
    });
    if (Array.isArray(g.sabotagesListe)) out.sabotagesListe = g.sabotagesListe.slice(0, 200).filter(isObj).map(s => pick(s, SABOTAGE_FIELDS));
    // v4 : raisons d'une partie classee non conforme, et liste des reglages (nom=valeur) pour la comparer au prereglage officiel
    if (Array.isArray(g.nonConforme)) out.nonConforme = g.nonConforme.slice(0, 10).map(txt(160));
    if (isObj(g.reglages)) out.reglages = Object.fromEntries(Object.entries(g.reglages)
      .filter(([k]) => /^[A-Za-z0-9_.]{1,100}$/.test(k)).slice(0, 800).map(([k, v]) => [k, txt(60)(v)]));
    if (isObj(g.prereglage)) {
      const p = pick(g.prereglage, PRESET_FIELDS);
      if (!/^[ABCV]$/.test(p.lettre || "")) delete p.lettre; // 29/12 : V = Ranked vanilla
      out.prereglage = p;
    }
    return out;
  }

  /** Parties valides, remises au bon format, triees par date, joueurs nettoyes. */
  function prepare(raw) {
    return (raw || []).map(sanitizeGame).filter(Boolean).sort((a, b) => (a.date < b.date ? -1 : 1))
      .map(g => Object.assign({}, g, { joueurs: g.joueurs.map(clean) }));
  }

  // ------------------------------------------------------------ rangs et saisons
  // Paliers decides le 18/12/2026. Sus Legende n'a pas de seuil : c'est un rang de classement (voir computeSeason).
  const RANKS = [
    { name: "Cuivre", min: -Infinity, color: "#d79a66" },
    { name: "Bronze", min: 50, color: "#e0a872" },
    { name: "Argent", min: 150, color: "#d3dae6" },
    { name: "Or", min: 300, color: "#f0cc6a" },
    { name: "Platine", min: 500, color: "#5fe0d3" },
    { name: "Diamant", min: 800, color: "#86b4ff" },
    { name: "Maître", min: 1200, color: "#c58bff" },
    { name: "Grand Maître", min: 1800, color: "#ff6b79" },
    { name: "Sus Légende", min: Infinity, color: "#f2d08a", ladder: true },
  ];
  const LEGEND = RANKS[RANKS.length - 1];
  const LEGEND_TOP = 10;    // Sus Legende = les LEGEND_TOP premiers de la saison...
  const LEGEND_MIN = 1800;  // ...parmi les joueurs classes a LEGEND_MIN points ou plus (Grand Maitre)
  const PLACEMENT = 3; // parties a jouer dans la saison avant d'etre classe
  const WIN_PTS = { "Coéquipier": 15, "Imposteur": 30, "Solo": 50, "Neutre": 20, "Couple": 30 };
  const LOSS_PTS = { "Coéquipier": -10, "Imposteur": -6, "Solo": -6, "Neutre": -6, "Couple": -6 };
  const rankOf = pts => RANKS.slice().reverse().find(r => pts >= r.min) || RANKS[0];

  // ------------------------------------------------------------ saisons (20/12/2026 : dates libres fixees dans l'espace admin)
  // Saison admin = { nom, debut, fin } avec debut et fin = jours "AAAA-MM-JJ" a l'heure de Paris, fin COMPRISE.
  // Cle d'une partie (toujours triable par ordre alphabetique = ordre chronologique) :
  //   - avant le debut de la 1re saison admin : le mois, "AAAA-MM" (comme avant : la beta garde son classement) ;
  //   - dans une saison admin : son jour de debut, "AAAA-MM-JJ" ;
  //   - apres la 1re saison admin mais hors de toute saison : intersaison, cle = lendemain de la fin de la saison
  //     precedente, "AAAA-MM-JJ" (ne peut pas etre le debut d'une saison, sinon il n'y aurait pas de trou).
  // Sans saison admin (setSeasons jamais appele, ou liste vide) : saisons d'un mois, comportement d'origine.
  const PARIS_JOUR = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });
  const JOUR_RE = /^\d{4}-\d{2}-\d{2}$/;
  /** Jour "AAAA-MM-JJ" a l'heure de Paris d'une date (objet Date valide). */
  function parisDay(d) {
    const parts = PARIS_JOUR.formatToParts(d), v = t => parts.find(p => p.type === t).value;
    return v("year") + "-" + v("month") + "-" + v("day");
  }
  /** Jour suivant / precedent d'un jour "AAAA-MM-JJ" (calcul en UTC, sans fuseau). */
  const shiftDay = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
  /** Instant (ISO) de minuit a Paris au debut du jour donne : 22 h ou 23 h UTC la veille selon l'heure d'ete. */
  function parisMidnight(day) {
    let t = Date.parse(day + "T00:00:00Z") - 2 * 3600000;
    if (parisDay(new Date(t)) !== day) t += 3600000;
    return new Date(t).toISOString();
  }

  let ADMIN_SEASONS = []; // triees par debut, sans chevauchement
  /** Saisons admin (liste de l'API). Les entrees invalides ou qui chevauchent une saison precedente sont ignorees. */
  function setSeasons(list) {
    const ok = (Array.isArray(list) ? list : [])
      .filter(s => s && typeof s.debut === "string" && typeof s.fin === "string" && JOUR_RE.test(s.debut) && JOUR_RE.test(s.fin) && s.debut <= s.fin)
      .map(s => ({ nom: String(s.nom || "Saison").slice(0, 60), debut: s.debut, fin: s.fin }))
      .sort((a, b) => (a.debut < b.debut ? -1 : a.debut > b.debut ? 1 : 0));
    ADMIN_SEASONS = [];
    for (const s of ok) if (!ADMIN_SEASONS.length || s.debut > ADMIN_SEASONS[ADMIN_SEASONS.length - 1].fin) ADMIN_SEASONS.push(s);
    return ADMIN_SEASONS.length;
  }
  const adminSeasons = () => ADMIN_SEASONS.map(s => Object.assign({}, s));

  // 25/12/2026 : points donnes / retires a la main par un admin (ex. compensation apres un bug), liste de l'API.
  // Chaque ajustement compte dans la saison de sa date, a sa place dans l'ordre des parties ; ce n'est pas une partie.
  let ADJUSTMENTS = [];
  function setAdjustments(list) {
    ADJUSTMENTS = (Array.isArray(list) ? list : [])
      .filter(a => a && /^[0-9a-f]{12}$/.test(String(a.uid)) && Number.isFinite(Number(a.points)) && !isNaN(new Date(a.date)))
      .map(a => ({ uid: String(a.uid), points: Math.round(Number(a.points)), date: new Date(a.date).toISOString(), raison: String(a.raison || "").slice(0, 120), nom: a.nom ? String(a.nom).slice(0, 40) : null }))
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    return ADJUSTMENTS.length;
  }
  const adjustments = () => ADJUSTMENTS.map(a => Object.assign({}, a));

  /** Cle de saison d'une date (voir plus haut). "?" si la date est invalide. */
  const seasonKey = iso => {
    const d = new Date(iso);
    if (isNaN(d)) return "?";
    const day = parisDay(d);
    if (ADMIN_SEASONS.length && day >= ADMIN_SEASONS[0].debut) {
      let prev = null;
      for (const s of ADMIN_SEASONS) {
        if (day < s.debut) break;
        if (day <= s.fin) return s.debut;
        prev = s;
      }
      return shiftDay(prev.fin, 1); // intersaison
    }
    return day.slice(0, 7);
  };

  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  /**
   * Infos d'une cle de saison : { cle, type: "mois" | "saison" | "intersaison", nom, debut, fin, finIso }.
   * debut / fin = jours "AAAA-MM-JJ" (fin comprise ; null si pas encore de fin connue), finIso = instant de fin (minuit
   * a Paris le lendemain de fin), ou null. Un mois coupe par le debut de la 1re saison admin s'arrete la veille.
   */
  function seasonInfo(key) {
    const k = String(key || "");
    if (/^\d{4}-\d{2}$/.test(k)) {
      const y = +k.slice(0, 4), m = +k.slice(5, 7);
      let fin = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); // dernier jour du mois
      const first = ADMIN_SEASONS[0];
      if (first && first.debut.slice(0, 7) === k) fin = shiftDay(first.debut, -1);
      const nom = (MOIS[m - 1] || "?") + " " + y;
      return { cle: k, type: "mois", nom: nom.charAt(0).toUpperCase() + nom.slice(1), debut: k + "-01", fin, finIso: parisMidnight(shiftDay(fin, 1)) };
    }
    const s = ADMIN_SEASONS.find(x => x.debut === k);
    if (s) return { cle: k, type: "saison", nom: s.nom, debut: s.debut, fin: s.fin, finIso: parisMidnight(shiftDay(s.fin, 1)) };
    if (JOUR_RE.test(k)) {
      const next = ADMIN_SEASONS.find(x => x.debut > k);
      const fin = next ? shiftDay(next.debut, -1) : null;
      return { cle: k, type: "intersaison", nom: "Intersaison", debut: k, fin, finIso: fin ? parisMidnight(next.debut) : null };
    }
    return { cle: k, type: "?", nom: k, debut: null, fin: null, finIso: null };
  }

  // Cout de lancement a partir de Platine. Grand Maitre (et donc Sus Legende) : meme cout que Maitre, en attendant une decision.
  const ENTRY_COST = { "Platine": 10, "Diamant": 15, "Maître": 20, "Grand Maître": 20 };
  // 27/12/2026 : regles de la saison 1 (decision du host ; victoires 20 / 35 pour que Grand Maitre soit atteignable), pour les parties a partir du 1er janvier 2027 (heure de Paris).
  // Les parties d'avant gardent les regles de la beta (WIN_PTS, LOSS_PTS, ENTRY_COST) : le classement de decembre ne change pas.
  const S1_DEBUT = "2027-01-01";
  const RULES_BETA = Object.freeze({ nom: "beta", win: WIN_PTS, loss: LOSS_PTS, cost: ENTRY_COST, serie10: 5 });
  const RULES_S1 = Object.freeze({
    nom: "saison1",
    win: { "Coéquipier": 20, "Imposteur": 35, "Solo": 60, "Neutre": 30, "Couple": 35 },
    loss: { "Coéquipier": -10, "Imposteur": -6, "Solo": -3, "Neutre": -3, "Couple": -6 },
    cost: { "Platine": 3, "Diamant": 5, "Maître": 7, "Grand Maître": 10 }, // 28/12 (decision du host) : 3 / 5 / 7 / 10 (avant : 4 / 7 / 10 / 13) ; Grand Maitre reste a 1800
    serie10: 3, // serie de 10 victoires et plus : x3 (beta : x5)
    objectif: 10, // solo / neutre qui perd mais a rempli au moins la moitie de son objectif (voir objectiveProgress)
  });
  // Seuils de victoire des roles dans les prereglages Ranked de la saison 1 (les parties ne les envoient pas au site).
  const OBJ_S1 = { "Tango": 90, "Vautour": 3, "Collectionneur": 4, "Parieur": 3, "Yéti": 3 };
  /**
   * Avancement (0 a 1) de l'objectif d'un role solo / neutre, ou null si le role n'a pas d'objectif mesurable
   * (Bouffon, Ange dechu, Avocat, Cupidon, Survivant ; Task-man : deja recompense par les taches).
   * Compteurs "obj" enregistres par le SusMod ; Yeti : ses devorations comptent comme des kills.
   */
  function objectiveProgress(j) {
    if (j.camp !== "Solo" && j.camp !== "Neutre") return null;
    const o = j.obj || {}, m = j.roleMod;
    if (m === "Joueur de flûte") return o.aCharmer > 0 ? (o.charmes || 0) / o.aCharmer : null;
    if (m === "Tango") return (o.danse || 0) / OBJ_S1.Tango;
    if (m === "Vautour") return (o.manges || 0) / OBJ_S1.Vautour;
    if (m === "Collectionneur") return (o.votesRecus || 0) / OBJ_S1.Collectionneur;
    if (m === "Parieur") return (o.points || 0) / OBJ_S1.Parieur;
    if (m === "Yéti") return (j.kills || 0) / OBJ_S1["Yéti"];
    return null;
  }
  // 28/12/2026 (decision du host) : les regles de la saison 1 s'appliquent aussi a TOUT decembre (le classement de la beta est recalcule).
  const REGLES_S1_DEPUIS = "2026-12-01";
  /** Regles de points d'une partie selon sa date. */
  const rulesAt = iso => { const d = new Date(iso); return !isNaN(d) && parisDay(d) >= REGLES_S1_DEPUIS ? RULES_S1 : RULES_BETA; };
  // 30/12/2026 (decision du host) : Ranked vanilla (prereglage "V", sans roles du mod) = meme classement, mais points x0,75
  // et serie de victoires plafonnee a x2 (x2 des 5 victoires, pas de x3 a 10). A revoir apres 1-2 semaines (stats admin).
  const VANILLA_COEF = 0.75, VANILLA_SERIE_MAX = 2;
  const isVanilla = g => !!(g && g.prereglage && g.prereglage.lettre === "V");
  const vanillaCache = new Map();
  /** Regles de points d'une partie (date + mode) : partie Ranked vanilla = regles de sa date avec coef et serie max. */
  function rulesFor(g) {
    const base = rulesAt(g.date);
    if (!isVanilla(g)) return base;
    if (!vanillaCache.has(base)) vanillaCache.set(base, Object.freeze(Object.assign({}, base, { nom: base.nom + "-vanilla", vanilla: true, coef: VANILLA_COEF, serieMax: VANILLA_SERIE_MAX })));
    return vanillaCache.get(base);
  }
  const streakMul = (n, top = 5) => n >= 10 ? top : n >= 5 ? 2 : n >= 3 ? 1.5 : n >= 2 ? 1.2 : 1; // top = multiplicateur a 10 victoires (regles)
  const lossMul = n => n >= 5 ? 2 : n >= 3 ? 1.5 : 1;          // defaites de suite (celle-ci comprise)
  const LOSS_STREAK_FROM = "Or";                                // la serie de defaites ne compte qu'a partir de ce rang
  /** Tue au 1er tour (avant la 1re reunion) : il ne perd jamais de points et ses series ne bougent pas. */
  const t1Victim = j => !!(j.mort && j.mort.tour === 1 && j.mort.cause === "tué");

  /** Mauvaise partie (sa perte compte double) : imposteur sans kill, coequipier sans tache ou qui ne vote que des innocents, solo / neutre ejecte (ou mort seul) au 1er tour (tue au 1er tour = protege, voir t1Victim). */
  function badGame(j) {
    if (j.camp === "Imposteur") return !(j.kills > 0) ? "Imposteur sans kill" : null;
    if (j.camp === "Coéquipier") {
      if (j.taches && j.taches.total > 0 && !j.taches.faites) return "Aucune tâche faite";
      if (j.votes && (j.votes.joueurs || 0) >= 2 && !j.votes.bons) return "Ne vote que des innocents";
      return null;
    }
    return j.mort && j.mort.tour === 1 && !t1Victim(j) ? "Éliminé au 1er tour" : null;
  }

  /**
   * Points d'une partie classee pour un joueur. ctx = { before (points avant), winStreak, lossStreak (de suite, avant), rules (rulesAt ; beta par defaut) }.
   * Total = victoire / defaite + bonus + cout de lancement, PUIS les multiplicateurs (series, mauvaise partie) sur ce total.
   * Tue au 1er tour et defaite : jamais de perte (total au moins 0).
   */
  function gamePoints(j, ctx) {
    const camp = j.amoureux ? "Couple" : (j.camp || "Coéquipier");
    const RU = ctx.rules || RULES_BETA;
    const d = [];
    if (j.gagne) {
      const w = RU.win[camp] || 15;
      // 0.6.7 : le Kamikaze mort dans sa propre explosion ne perd pas la moitie de sa victoire
      const deadForWin = j.mort && j.mort.cause !== "explosion";
      d.push(deadForWin ? ["Victoire (mort : moitié)", Math.round(w / 2)] : ["Victoire (" + camp.toLowerCase() + ")", w]);
    } else d.push(["Défaite", RU.loss[camp] || -8]);
    if (j.kills) d.push(["Kills", 3 * j.kills]);
    if (j.votes && j.camp === "Coéquipier" && !j.infecte && !j.amoureux) {
      const good = j.votes.bons || 0, bad = Math.max(0, (j.votes.joueurs || 0) - good);
      if (good) d.push(["Bons votes", 2 * good]);
      if (bad) d.push(["Votes sur un innocent", -2 * bad]);
    }
    if (j.camp !== "Imposteur" && j.taches && j.taches.total > 0) {
      const done = j.taches.faites || 0;
      if (done * 2 >= j.taches.total) d.push(["Moitié de ses tâches", 5]);
      if (done >= j.taches.total) d.push(["Toutes ses tâches", 5]);
    }
    if (!j.mort && !j.deco) d.push(["Vivant à la fin", 2]);
    if (j.juge && j.juge.essais) d.push(["Jugements", 4 * (j.juge.reussis || 0) - 2 * (j.juge.essais - (j.juge.reussis || 0))]);
    if (RU.objectif && !j.gagne) { const p = objectiveProgress(j); if (p !== null && p >= 0.5) d.push(["Moitié de son objectif (" + j.roleMod + ")", RU.objectif]); }
    if (j.deco) d.push(["A quitté la partie", -10]);
    const r = rankOf(ctx.before), cost = RU.cost[r.name] || 0;
    if (cost) d.push(["Coût de lancement (" + r.name + ")", -cost]);
    let total = d.reduce((s, x) => s + x[1], 0);
    const mults = [];
    if (!j.gagne && t1Victim(j)) {                      // tue au 1er tour : pas de perte, pas de multiplicateur
      if (total < 0) d.push(["Tué au 1er tour : aucune perte", -total]);
      return { total: Math.max(0, Math.round(total)), detail: d, mults };
    }
    if (j.gagne && total > 0) { const n = ctx.winStreak + 1, m = Math.min(streakMul(n, RU.serie10), RU.serieMax || Infinity); if (m > 1) mults.push([`Série de ${n} victoires`, m]); }
    if (total < 0) {
      const n = (ctx.lossStreak || 0) + 1, m = lossMul(n);
      if (!j.gagne && m > 1 && r.min >= RANKS.find(x => x.name === LOSS_STREAK_FROM).min) mults.push([`Série de ${n} défaites`, m]);
      const bad = badGame(j);
      if (bad) mults.push([bad, 2]);
    }
    if (RU.coef && RU.coef !== 1) mults.push(["Ranked vanilla", RU.coef]); // 30/12 : sur le total (gains ET pertes)
    for (const [, m] of mults) total *= m;
    return { total: Math.round(total), detail: d, mults };
  }

  /** Remises a zero ponctuelles (demande du host) : a ce moment-la, tout joueur en negatif dans la saison repart a 0. */
  const NEG_RESETS = ["2026-12-15T23:40:00Z"];

  /**
   * Toutes les saisons d'un coup (seulement les parties CLASSEES, reglage du host).
   * games : parties passees par prepare() (triees par date). nowIso : date de calcul (par defaut maintenant).
   * Renvoie { results, seasons, resetLog } :
   *   results  : Map "idPartie|uid" -> { total, detail, mults, before, after }
   *   seasons  : Map cle de saison ("AAAA-MM" ou "AAAA-MM-JJ", voir seasonKey) -> Map uid -> etat du joueur dans la saison
   *   resetLog : Map uid -> [{ date, gain }] (remises a zero, pour le resume personnel)
   */
  function computeAll(games, nowIso) {
    const results = new Map(), seasons = new Map(), resetLog = new Map();
    const done = new Set();
    function applyNegResets(untilIso) {
      for (const r of NEG_RESETS) {
        if (done.has(r) || r > untilIso) continue;
        done.add(r);
        const P = seasons.get(seasonKey(r));
        if (P) for (const p of P.values()) if (p.pts < 0) {
          const gain = -p.pts;
          p.resetGain = (p.resetGain || 0) + gain; p.pts = 0;
          if (!resetLog.has(p.uid)) resetLog.set(p.uid, []);
          resetLog.get(p.uid).push({ date: r, gain });
        }
      }
    }
    let adj = 0;
    const lastName = new Map(); // dernier pseudo vu (pour un joueur qui n'a que des points bonus dans une saison)
    function applyAdjustments(untilIso) {
      while (adj < ADJUSTMENTS.length && ADJUSTMENTS[adj].date <= untilIso) {
        const a = ADJUSTMENTS[adj++];
        applyNegResets(a.date);
        const key = seasonKey(a.date);
        let P = seasons.get(key);
        if (!P) { P = new Map(); seasons.set(key, P); }
        let p = P.get(a.uid);
        if (!p) {
          const n = lastName.get(a.uid) || { nom: a.nom || "?", hex: "#888888" };
          p = { uid: a.uid, name: n.nom, hex: n.hex, pts: 0, games: 0, wins: 0, best: 0, last: null, winStreak: 0, lossStreak: 0 };
          P.set(a.uid, p);
        }
        p.pts += a.points;
        p.bonus = (p.bonus || 0) + a.points;
        p.best = Math.max(p.best, p.pts);
      }
    }
    for (const g of games) {
      if (g.ranked !== true) continue;
      applyAdjustments(g.date);
      applyNegResets(g.date);
      for (const j of g.joueurs) lastName.set(j.uid, { nom: j.nom, hex: j.hex });
      const key = seasonKey(g.date), rules = rulesFor(g);
      let P = seasons.get(key);
      if (!P) { P = new Map(); seasons.set(key, P); }
      for (const j of g.joueurs) {
        let p = P.get(j.uid);
        if (!p) { p = { uid: j.uid, name: j.nom, hex: j.hex, pts: 0, games: 0, wins: 0, best: 0, last: null, winStreak: 0, lossStreak: 0 }; P.set(j.uid, p); }
        const gp = gamePoints(j, { before: p.pts, winStreak: p.winStreak, lossStreak: p.lossStreak, rules });
        results.set(g.id + "|" + j.uid, gp);
        gp.before = p.pts;
        p.pts += gp.total;
        gp.after = p.pts;
        p.best = Math.max(p.best, p.pts);
        p.games++; if (j.gagne) p.wins++;
        if (j.gagne) { p.winStreak++; p.lossStreak = 0; }
        else if (!t1Victim(j)) { p.lossStreak++; p.winStreak = 0; } // tue au 1er tour : les series ne bougent pas
        p.name = j.nom; p.hex = j.hex; p.last = gp.total;
      }
    }
    applyAdjustments(nowIso || new Date().toISOString());
    applyNegResets(nowIso || new Date().toISOString()); // remise passee mais aucune partie depuis
    return { results, seasons, resetLog };
  }

  /**
   * Classement d'une saison : classes d'abord (PLACEMENT parties), puis points, puis victoires.
   * Sus Legende : les LEGEND_TOP premiers joueurs classes ayant au moins LEGEND_MIN points.
   */
  function computeSeason(seasons, key) {
    const P = seasons.get(key) || new Map();
    const list = [...P.values()].map(p => Object.assign({}, p, { rank: rankOf(p.pts), placed: p.games >= PLACEMENT }));
    list.sort((a, b) => (b.placed - a.placed) || (b.pts - a.pts) || (b.wins - a.wins));
    let legends = 0;
    for (const p of list) {
      if (legends >= LEGEND_TOP) break;
      if (p.placed && p.pts >= LEGEND_MIN) { p.rank = LEGEND; legends++; }
    }
    return list;
  }

  /** Prochain palier a atteindre avec des points (null pour Grand Maitre : Sus Legende se gagne au classement). */
  const nextRank = pts => RANKS.find(r => r.min > pts && r.min !== Infinity) || null;

  /** Classements de toutes les saisons en objet simple (pour le JSON de l'API). */
  function standings(seasons) {
    const out = {};
    for (const key of [...seasons.keys()].sort()) {
      out[key] = computeSeason(seasons, key).map(p => ({
        uid: p.uid, nom: p.name, hex: p.hex, points: p.pts, rang: p.rank.name, classe: p.placed,
        parties: p.games, victoires: p.wins, meilleur: p.best, ...(p.bonus ? { bonus: p.bonus } : {}),
      }));
    }
    return out;
  }

  root.SusRanked = Object.freeze({
    IMP_MODS, clean, prepare, sanitizeGame,
    RANKS, LEGEND, LEGEND_TOP, LEGEND_MIN, PLACEMENT, WIN_PTS, LOSS_PTS, ENTRY_COST, LOSS_STREAK_FROM, NEG_RESETS, S1_DEBUT, RULES_BETA, RULES_S1, rulesAt, rulesFor, isVanilla, VANILLA_COEF, VANILLA_SERIE_MAX, objectiveProgress,
    rankOf, nextRank, seasonKey, setSeasons, adminSeasons, setAdjustments, adjustments, seasonInfo, parisDay, parisMidnight, shiftDay, streakMul, lossMul, t1Victim, badGame, gamePoints,
    computeAll, computeSeason, standings,
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
