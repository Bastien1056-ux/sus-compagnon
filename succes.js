/*
 * Sus Compagnon - SUCCES DE LA SAISON 1 « Grand Froid » (moteur partage, valide par l'utilisateur le 26/12/2026).
 * Meme fichier pour le site (compagnon/succes.js) et le serveur (_shared/succes.js) : globalThis.SusSucces.
 *  - 47 succes : 5 legendaires, 10 epiques, 16 rares, 16 communs (liste du wiki « Projet - Saison 1 Grand Froid »).
 *  - Ils se calculent a partir des parties enregistrees (classees ET amicales ; les parties de test ne sont jamais envoyees).
 *  - Succes de SAISON : seules les parties du 1er au 31 janvier 2027 (heure de Paris) comptent ; apres, plus rien ne
 *    se debloque, mais ce qui est gagne reste (souvenir de la saison 1).
 *  - Recompenses : Epique = un titre au nom du succes ; Legendaire = une banniere exclusive ; « Maitre du Grand Froid »
 *    = banniere + titre unique ; Rare et Commun = rien.
 * Usage : SusSucces.calculer(partiesPreparees, uid [, { tout: true }]) -> liste de { id, nom, rarete, texte, valeur,
 * objectif, fait, titre } dans l'ordre d'affichage. Les parties doivent passer par SusRanked.prepare avant.
 */
(function (root) {
  "use strict";

  const SAISON = { id: "s1", nom: "Saison 1 · Grand Froid", debut: "2027-01-01", fin: "2027-01-31" };
  const RARETES = [
    { id: "legendaire", nom: "Légendaire", couleur: "#F2C14E" },
    { id: "epique", nom: "Épique", couleur: "#B57CFF" },
    { id: "rare", nom: "Rare", couleur: "#5FA8FF" },
    { id: "commun", nom: "Commun", couleur: "#9AA3B5" },
  ];

  const roleDe = j => j.roleMod || j.role || (j.camp === "Imposteur" ? "Imposteur" : "Coéquipier");
  const vivant = j => !j.mort;
  const imp = j => j.camp === "Imposteur";
  const crew = j => j.camp === "Coéquipier";
  const obj = (j, k) => (j.obj && Number(j.obj[k])) || 0;
  const tachesFinies = j => j.taches && j.taches.total > 0 && j.taches.faites >= j.taches.total;

  // Chaque succes : (stats du joueur) -> valeur ; fait quand valeur >= objectif.
  // s = { parties: [{g, j}], ... } construit par statsDe.
  const LISTE = [
    // ---------------------------------------------------------------- legendaires (5)
    { id: "maitre-du-grand-froid", nom: "Maître du Grand Froid", rarete: "legendaire", objectif: 1, titre: "Maître du Grand Froid",
      texte: "Débloquer tous les succès épiques et légendaires de la saison.", valeur: null },
    { id: "ere-glaciaire", nom: "Ère glaciaire", rarete: "legendaire", objectif: 50, texte: "Gagner 50 parties.", valeur: s => s.victoires },
    { id: "avalanche", nom: "Avalanche", rarete: "legendaire", objectif: 5, texte: "Tuer 5 joueurs dans une même partie (imposteur).",
      valeur: s => Math.max(0, ...s.parties.filter(p => imp(p.j)).map(p => p.j.kills || 0)) },
    { id: "hiver-sans-fin", nom: "Hiver sans fin", rarete: "legendaire", objectif: 10, texte: "Gagner 10 parties d'affilée.", valeur: s => s.meilleureSerie },
    { id: "trilogie-du-froid", nom: "Trilogie du froid", rarete: "legendaire", objectif: 15,
      texte: "Gagner 5 fois avec chacun des 3 rôles du thème (Bonhomme de neige, Souffle polaire, Yéti).",
      valeur: s => ["Bonhomme de neige", "Souffle polaire", "Yéti"].reduce((n, r) => n + Math.min(5, s.victoiresRole[r] || 0), 0) },
    // ---------------------------------------------------------------- epiques (10) : titre au nom du succes
    { id: "legende-de-l-himalaya", nom: "Légende de l'Himalaya", rarete: "epique", objectif: 10, texte: "Gagner 10 parties en Yéti.", valeur: s => s.victoiresRole["Yéti"] || 0 },
    { id: "vague-de-froid", nom: "Vague de froid", rarete: "epique", objectif: 20,
      texte: "Tuer 20 joueurs en Souffle polaire dans les 8 secondes après ton souffle.", valeur: s => s.somme(p => obj(p.j, "killsSouffle")) },
    { id: "neige-dure", nom: "Neige dure", rarete: "epique", objectif: 1,
      texte: "Finir une partie vivant en Bonhomme de neige sans que ton bouclier se soit déclenché.",
      valeur: s => s.compte(p => roleDe(p.j) === "Bonhomme de neige" && vivant(p.j) && obj(p.j, "attaquesSurvecues") === 0) },
    { id: "ca-caille", nom: "Ça caille", rarete: "epique", objectif: 5, texte: "Mourir de la Tempête de neige dans 5 parties différentes.",
      valeur: s => s.compte(p => obj(p.j, "mortsDeFroid") > 0) },
    { id: "tueur-a-sang-froid", nom: "Tueur à sang froid", rarete: "epique", objectif: 30, texte: "Faire 30 kills en imposteur.",
      valeur: s => s.somme(p => imp(p.j) ? p.j.kills || 0 : 0) },
    { id: "oeil-de-lynx", nom: "Œil de lynx", rarete: "epique", objectif: 30, texte: "Faire 30 bons votes en coéquipier.",
      valeur: s => s.somme(p => crew(p.j) && p.j.votes ? p.j.votes.bons || 0 : 0) },
    { id: "flocon-unique", nom: "Flocon unique", rarete: "epique", objectif: 10, texte: "Gagner avec 10 rôles différents.",
      valeur: s => Object.keys(s.victoiresRole).length },
    { id: "chasseur-de-yeti", nom: "Chasseur de yéti", rarete: "epique", objectif: 5,
      texte: "Être dans le camp gagnant de 5 parties où le Yéti a été éjecté.",
      valeur: s => s.compte(p => p.j.gagne && p.g.joueurs.some(x => roleDe(x) === "Yéti" && x.mort && x.mort.cause === "éjecté")) },
    { id: "juge-des-neiges", nom: "Juge des neiges", rarete: "epique", objectif: 5, texte: "Réussir 5 jugements en Juge.",
      valeur: s => s.somme(p => p.j.juge ? p.j.juge.reussis || 0 : 0) },
    { id: "marathon-polaire", nom: "Marathon polaire", rarete: "epique", objectif: 100, texte: "Jouer 100 parties.", valeur: s => s.parties.length },
    // ---------------------------------------------------------------- rares (16)
    { id: "premiers-flocons", nom: "Premiers flocons", rarete: "rare", objectif: 10, texte: "Gagner 10 parties.", valeur: s => s.victoires },
    { id: "bonhomme-heureux", nom: "Bonhomme heureux", rarete: "rare", objectif: 1, texte: "Gagner une partie en Bonhomme de neige.", valeur: s => s.victoiresRole["Bonhomme de neige"] || 0 },
    { id: "souffle-court", nom: "Souffle court", rarete: "rare", objectif: 1, texte: "Gagner une partie en Souffle polaire.", valeur: s => s.victoiresRole["Souffle polaire"] || 0 },
    { id: "petit-creux", nom: "Petit creux", rarete: "rare", objectif: 5, texte: "Dévorer 5 joueurs en Yéti (au total).", valeur: s => s.somme(p => obj(p.j, "devorations")) },
    { id: "bouclier-de-neige", nom: "Bouclier de neige", rarete: "rare", objectif: 3, texte: "Survivre à 3 attaques en Bonhomme de neige (au total).",
      valeur: s => s.somme(p => obj(p.j, "attaquesSurvecues")) },
    { id: "brise-glacee", nom: "Brise glacée", rarete: "rare", objectif: 10, texte: "Faire 10 kills en imposteur.", valeur: s => s.somme(p => imp(p.j) ? p.j.kills || 0 : 0) },
    { id: "tacheron-du-froid", nom: "Tâcheron du froid", rarete: "rare", objectif: 10, texte: "Finir toutes tes tâches dans 10 parties.", valeur: s => s.compte(p => tachesFinies(p.j)) },
    { id: "bon-flair", nom: "Bon flair", rarete: "rare", objectif: 10, texte: "Faire 10 bons votes.", valeur: s => s.somme(p => p.j.votes ? p.j.votes.bons || 0 : 0) },
    { id: "reparateur", nom: "Réparateur", rarete: "rare", objectif: 15, texte: "Réparer 15 sabotages.", valeur: s => s.somme(p => p.j.sabotages ? p.j.sabotages.repares || 0 : 0) },
    { id: "touche-a-tout", nom: "Touche-à-tout", rarete: "rare", objectif: 3, texte: "Gagner dans les 3 camps : coéquipier, imposteur, solo ou neutre.",
      valeur: s => (s.victoiresCamp["Coéquipier"] ? 1 : 0) + (s.victoiresCamp["Imposteur"] ? 1 : 0) + (s.victoiresCamp["Solo"] || s.victoiresCamp["Neutre"] ? 1 : 0) },
    { id: "coup-de-foudre-givre", nom: "Coup de foudre givré", rarete: "rare", objectif: 1, texte: "Gagner en couple.", valeur: s => s.compte(p => p.j.amoureux && p.j.gagne) },
    { id: "charmeur-des-neiges", nom: "Charmeur des neiges", rarete: "rare", objectif: 1, texte: "Gagner en Joueur de flûte.", valeur: s => s.victoiresRole["Joueur de flûte"] || 0 },
    { id: "rescape", nom: "Rescapé", rarete: "rare", objectif: 10, texte: "Finir 10 parties vivant.", valeur: s => s.compte(p => vivant(p.j)) },
    { id: "engelure", nom: "Engelure", rarete: "rare", objectif: 1, texte: "Mourir de froid une fois.", valeur: s => s.compte(p => obj(p.j, "mortsDeFroid") > 0) },
    { id: "peuple-du-nord", nom: "Peuple du Nord", rarete: "rare", objectif: 1, texte: "Gagner une partie avec le modificateur Inuit.", valeur: s => s.compte(p => p.j.modif === "Inuit" && p.j.gagne) },
    { id: "competiteur", nom: "Compétiteur", rarete: "rare", objectif: 10, texte: "Jouer 10 parties classées.", valeur: s => s.compte(p => p.g.ranked === true) },
    // ---------------------------------------------------------------- communs (16)
    { id: "bienvenue-dans-le-froid", nom: "Bienvenue dans le froid", rarete: "commun", objectif: 1, texte: "Jouer une partie de la saison.", valeur: s => s.parties.length },
    { id: "premiere-victoire", nom: "Première victoire", rarete: "commun", objectif: 1, texte: "Gagner une partie.", valeur: s => s.victoires },
    { id: "premier-sang", nom: "Premier sang", rarete: "commun", objectif: 1, texte: "Faire un kill en imposteur.", valeur: s => s.somme(p => imp(p.j) ? p.j.kills || 0 : 0) },
    { id: "au-boulot", nom: "Au boulot", rarete: "commun", objectif: 1, texte: "Finir toutes tes tâches une fois.", valeur: s => s.compte(p => tachesFinies(p.j)) },
    { id: "mains-gelees", nom: "Mains gelées", rarete: "commun", objectif: 1, texte: "Réparer un sabotage.", valeur: s => s.somme(p => p.j.sabotages ? p.j.sabotages.repares || 0 : 0) },
    { id: "temoin", nom: "Témoin", rarete: "commun", objectif: 1, texte: "Signaler un corps.", valeur: s => s.somme(p => p.j.signalements || 0) },
    { id: "alerte-rouge", nom: "Alerte rouge", rarete: "commun", objectif: 1, texte: "Lancer une réunion d'urgence.", valeur: s => s.somme(p => p.j.urgences || 0) },
    { id: "intuition", nom: "Intuition", rarete: "commun", objectif: 1, texte: "Faire un bon vote.", valeur: s => s.somme(p => p.j.votes ? p.j.votes.bons || 0 : 0) },
    { id: "habitue", nom: "Habitué", rarete: "commun", objectif: 10, texte: "Jouer 10 parties.", valeur: s => s.parties.length },
    { id: "rencontre-polaire", nom: "Rencontre polaire", rarete: "commun", objectif: 1, texte: "Jouer une partie en Bonhomme de neige.", valeur: s => s.joueRole["Bonhomme de neige"] || 0 },
    { id: "petit-vent", nom: "Petit vent", rarete: "commun", objectif: 1, texte: "Jouer une partie en Souffle polaire.", valeur: s => s.joueRole["Souffle polaire"] || 0 },
    { id: "traces-de-pas", nom: "Traces de pas", rarete: "commun", objectif: 1, texte: "Jouer une partie en Yéti.", valeur: s => s.joueRole["Yéti"] || 0 },
    { id: "dans-la-tempete", nom: "Dans la tempête", rarete: "commun", objectif: 1, texte: "Jouer une partie avec la Tempête de neige.", valeur: s => s.compte(p => obj(p.j, "tempete") > 0) },
    { id: "boule-de-neige", nom: "Boule de neige", rarete: "commun", objectif: 3, texte: "Jouer 3 rôles différents.", valeur: s => Object.keys(s.joueRole).length },
    { id: "classe", nom: "Classé", rarete: "commun", objectif: 1, texte: "Jouer une partie classée.", valeur: s => s.compte(p => p.g.ranked === true) },
    { id: "survivant", nom: "Survivant", rarete: "commun", objectif: 1, texte: "Finir une partie vivant.", valeur: s => s.compte(p => vivant(p.j)) },
  ];
  // Epiques : le titre porte le nom du succes
  for (const a of LISTE) if (a.rarete === "epique") a.titre = a.nom;

  /** Jour "AAAA-MM-JJ" a l'heure de Paris. */
  function jourParis(date) {
    const R = root.SusRanked;
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";
    if (R && R.parisDay) return R.parisDay(d);
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  const dansSaison = g => { const j = jourParis(g.date); return j >= SAISON.debut && j <= SAISON.fin; };

  /** Statistiques d'un joueur sur les parties de la saison (ou toutes si opts.tout, pour l'apercu). */
  function statsDe(parties, uid, opts) {
    const s = { parties: [], victoires: 0, victoiresRole: {}, victoiresCamp: {}, joueRole: {}, meilleureSerie: 0 };
    let serie = 0;
    for (const g of parties || []) {
      if (!(opts && opts.tout) && !dansSaison(g)) continue;
      const j = (g.joueurs || []).find(x => x.uid === uid);
      if (!j) continue;
      s.parties.push({ g, j });
      const r = roleDe(j);
      s.joueRole[r] = (s.joueRole[r] || 0) + 1;
      if (j.gagne) {
        s.victoires++; serie++; s.meilleureSerie = Math.max(s.meilleureSerie, serie);
        s.victoiresRole[r] = (s.victoiresRole[r] || 0) + 1;
        if (j.camp) s.victoiresCamp[j.camp] = (s.victoiresCamp[j.camp] || 0) + 1;
      } else serie = 0;
    }
    s.somme = f => s.parties.reduce((n, p) => n + (Number(f(p)) || 0), 0);
    s.compte = f => s.parties.reduce((n, p) => n + (f(p) ? 1 : 0), 0);
    return s;
  }

  /** Les 47 succes d'un joueur, avec sa progression. */
  function calculer(parties, uid, opts) {
    const s = statsDe(parties, uid, opts);
    const out = LISTE.map(a => {
      const v = a.valeur ? Math.max(0, Number(a.valeur(s)) || 0) : 0;
      return { id: a.id, nom: a.nom, rarete: a.rarete, texte: a.texte, objectif: a.objectif, valeur: Math.min(v, a.objectif), fait: v >= a.objectif, titre: a.titre || null };
    });
    // Maitre du Grand Froid : tous les autres epiques et legendaires
    const m = out.find(a => a.id === "maitre-du-grand-froid");
    const autres = out.filter(a => (a.rarete === "epique" || a.rarete === "legendaire") && a.id !== m.id);
    m.objectif = autres.length;
    m.valeur = autres.filter(a => a.fait).length;
    m.fait = m.valeur >= m.objectif;
    return out;
  }

  /** Titres gagnes (epiques + Maitre du Grand Froid) : [{ id, nom }] (id de titre = "s1-" + id du succes). */
  function titresGagnes(succes) {
    return succes.filter(a => a.fait && a.titre).map(a => ({ id: "s1-" + a.id, nom: a.titre, succes: a.id }));
  }

  root.SusSucces = Object.freeze({ SAISON, RARETES, LISTE, calculer, titresGagnes, dansSaison, jourParis });
})(typeof globalThis !== "undefined" ? globalThis : this);
