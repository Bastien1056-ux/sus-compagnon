/*
 * Sus Compagnon - BANNIERES DE PROFIL de la saison 1 « Grand Froid » (decisions de l'utilisateur du 27/12/2026).
 * Meme fichier pour le site (compagnon/bannieres.js) et le serveur (_shared/bannieres.js) : globalThis.SusBannieres.
 *
 * Regles :
 *  - Aurore Grand Froid : tout joueur qui a joue au moins une partie de la saison 1 (1er-31 janvier, heure de Paris).
 *  - Nouvel An : tous les joueurs LIES, a partir du 31 decembre 2026 (heure de Paris) ; elle reste ensuite (decision du 27/12).
 *  - Rangs (Cuivre -> Sus Legende) : a la FIN de la saison seulement, la banniere du rang FINAL (joueur classe).
 *  - Champions top 1 / 2 / 3 : a la fin de la saison, les 3 premiers joueurs classes.
 *  - Legendaires (5) : succes legendaires de la saison (joueurs lies seulement, comme les succes).
 *  - Exclusive « Laboratoire cryogenique » : les 3 champions de la beta (liste fixe BETA_TOP3, decision de l'utilisateur
 *    du 31/12/2026), lies ou non, des la 1.0 et pour toujours.
 *  - Tout le monde a une banniere s'il en a debloque une ; les joueurs lies CHOISISSENT la leur dans « Mon joueur »
 *    (sinon, ou si la banniere choisie n'est plus debloquee : la plus rare, toute seule).
 *
 * Calcul pur : debloquees({ uid, joue, lie, jour, succes, final, saisonFinie }) -> Set d'identifiants ; choisir(set, equipee) -> id | null.
 * Partie navigateur seulement : charger(id) charge le moteur + la scene (dossier bannieres/), monter(el, id, opts).
 */
(function (root) {
  "use strict";
  const SAISON = { id: "s1", nom: "Saison 1 · Grand Froid", debut: "2027-01-01", fin: "2027-01-31", milieu: "2027-01-15T12:00:00.000Z" };
  const NOUVEL_AN = "2026-12-31"; // jour (Paris) ou la banniere Nouvel An se debloque pour les joueurs lies
  // Top 3 de la beta (uid -> place) : Ano 1er, Oropo 2e, QueeNGaZa 3e (choix de l'utilisateur, 31/12/2026).
  // Les pseudos graves sur les cuves sont dans la scene (scene-champions-beta.js, DEFAUT) : les changer ensemble.
  const BETA_TOP3 = Object.freeze({ "b6c02d054299": 1, "8e49d6816212": 2, "4a4d81079cb7": 3 });

  // ordre d'affichage ; prio = ordre de choix automatique (plus grand = plus rare)
  const CATALOGUE = [
    { id: "nouvel-an", nom: "Nouvel An", type: "evenement", scene: "nouvel-an", classe: "sb1-img", prio: 2, texte: "Cadeau du Nouvel An : tous les joueurs liés, à partir du 31 décembre." },
    { id: "aurore", nom: "Aurore Grand Froid", type: "saison", scene: "aurore", prio: 1, texte: "Jouer une partie de la Saison 1." },
    ...[["cuivre", "Cuivre"], ["bronze", "Bronze"], ["argent", "Argent"], ["or", "Or"], ["platine", "Platine"], ["diamant", "Diamant"],
      ["maitre", "Maître"], ["grand-maitre", "Grand Maître"], ["sus-legende", "Sus Légende"]].map(([s, r], i) => (
      { id: "rang-" + s, nom: r, type: "rang", rang: r, scene: s, prio: 10 + i, texte: `Finir la Saison 1 au rang ${r}.` })),
    { id: "leg-ere", nom: "Ère glaciaire", type: "legendaire", succes: "ere-glaciaire", scene: "leg-ere", classe: "sb1-img", prio: 30, texte: "Succès légendaire : gagner 50 parties." },
    { id: "leg-avalanche", nom: "Avalanche", type: "legendaire", succes: "avalanche", scene: "leg-avalanche", classe: "sb1-img", prio: 31, texte: "Succès légendaire : tuer 5 joueurs dans une même partie (imposteur)." },
    { id: "leg-hiver", nom: "Hiver sans fin", type: "legendaire", succes: "hiver-sans-fin", scene: "leg-hiver", classe: "sb1-img", prio: 32, texte: "Succès légendaire : gagner 10 parties d'affilée." },
    { id: "leg-trilogie", nom: "Trilogie du froid", type: "legendaire", succes: "trilogie-du-froid", scene: "leg-trilogie", classe: "sb1-img", prio: 33, texte: "Succès légendaire : gagner 5 fois avec chacun des 3 rôles du thème." },
    { id: "leg-maitre", nom: "Maître du Grand Froid", type: "legendaire", succes: "maitre-du-grand-froid", scene: "leg-maitre", classe: "sb1-img", prio: 40, texte: "Succès légendaire : débloquer tous les succès épiques et légendaires." },
    { id: "beta-labo", nom: "Laboratoire cryogénique", type: "exclusif", scene: "champions-beta", classe: "sb1-img", prio: 45, texte: "Exclusive : les 3 champions de la bêta (Ano, Oropo, QueeNGaZa)." },
    { id: "champion-3", nom: "Bouclier gelé", type: "champion", place: 3, scene: "champion-3", classe: "sb1-img", prio: 50, texte: "Finir 3e de la Saison 1." },
    { id: "champion-2", nom: "Épée de givre", type: "champion", place: 2, scene: "champion-2", classe: "sb1-img", prio: 51, texte: "Finir 2e de la Saison 1." },
    { id: "champion-1", nom: "Trône de glace", type: "champion", place: 1, scene: "champion-1", classe: "sb1-img", prio: 52, texte: "Finir 1er de la Saison 1." },
  ];
  const TYPES = {
    evenement: { nom: "Événement", couleur: "#FF9FD8" }, saison: { nom: "Saison", couleur: "#7CC8FF" }, rang: { nom: "Rang de fin de saison", couleur: "#D6B46E" },
    legendaire: { nom: "Légendaire", couleur: "#F2C14E" }, champion: { nom: "Champion", couleur: "#FF6B7A" },
    exclusif: { nom: "Exclusive", couleur: "#B98CFF" },
  };
  const PAR_ID = new Map(CATALOGUE.map(b => [b.id, b]));
  const ID_VALIDE = /^[a-z0-9-]{1,40}$/;

  /**
   * joue : au moins une partie dans la saison ; lie : joueur lie ; jour : date du jour (Paris, "AAAA-MM-JJ") ; succes : liste SusSucces.calculer (ou null : joueur non lie) ;
   * final : { rang, place } du classement final (place = 1, 2, 3... parmi les joueurs classes ; null si pas classe) ;
   * saisonFinie : la saison est terminee (rangs et champions distribues).
   */
  function debloquees(o) {
    const out = new Set();
    o = o || {};
    if (o.joue) out.add("aurore");
    if (typeof o.uid === "string" && Object.prototype.hasOwnProperty.call(BETA_TOP3, o.uid)) out.add("beta-labo");
    if (o.lie && typeof o.jour === "string" && o.jour >= NOUVEL_AN) out.add("nouvel-an");
    const faits = new Set((o.succes || []).filter(a => a && a.fait).map(a => a.id));
    for (const b of CATALOGUE) {
      if (b.type === "legendaire" && faits.has(b.succes)) out.add(b.id);
      if (!o.saisonFinie || !o.final) continue;
      if (b.type === "rang" && o.final.rang === b.rang) out.add(b.id);
      if (b.type === "champion" && o.final.place === b.place) out.add(b.id);
    }
    return out;
  }

  /** Banniere affichee : celle choisie si elle est debloquee, sinon la plus rare debloquee, sinon null. */
  function choisir(set, equipee) {
    if (equipee && set.has(equipee)) return equipee;
    let best = null;
    for (const id of set) { const b = PAR_ID.get(id); if (b && (!best || b.prio > best.prio)) best = b; }
    return best ? best.id : null;
  }

  /** { rang, place } d'un joueur dans une liste de classement (lignes { uid, rang|rank, classe|placed }), ou null. */
  function finalDe(lignes, uid) {
    if (!Array.isArray(lignes)) return null;
    const classes = lignes.filter(l => l && (l.classe === true || l.placed === true));
    const i = classes.findIndex(l => l.uid === uid);
    if (i < 0) return null;
    const l = classes[i];
    return { rang: l.rang || (l.rank && l.rank.name) || null, place: i + 1 };
  }

  const api = { SAISON, NOUVEL_AN, BETA_TOP3, CATALOGUE, TYPES, PAR_ID, ID_VALIDE, debloquees, choisir, finalDe };

  // ---------------------------------------------------------------- navigateur : chargement a la demande
  if (typeof document !== "undefined") {
    const BASE = "bannieres/";
    // remplace a la publication (outils/preparer-site.mjs) par { "fichier": "empreinte" } pour vider les caches
    const V = {"banniere-s1.js":"7085dda9bc","scene-argent.js":"179763c0ff","scene-aurore.js":"cb60d90d63","scene-bronze.js":"06e639f72a","scene-champion-1.js":"f3bac6c1f0","scene-champion-2.js":"2467ac3955","scene-champion-3.js":"29e544f828","scene-champions-beta.js":"b570627836","scene-cuivre.js":"94af618aac","scene-diamant.js":"84b0f9606f","scene-grand-maitre.js":"2d22335273","scene-leg-avalanche.js":"c320e3cd47","scene-leg-ere.js":"63e1acec26","scene-leg-hiver.js":"7fdb7320c2","scene-leg-maitre.js":"215a35496a","scene-leg-trilogie.js":"73ad52482e","scene-maitre.js":"77dbdb7901","scene-nouvel-an.js":"02b0d5917e","scene-or.js":"31f4a6a8d7","scene-platine.js":"07839114d2","scene-sus-legende.js":"fcd7ca1c90"};
    const enCours = new Map();
    const script = f => {
      if (enCours.has(f)) return enCours.get(f);
      const p = new Promise((ok, ko) => {
        const s = document.createElement("script");
        s.src = BASE + f + (V[f] ? "?v=" + V[f] : "");
        s.onload = ok; s.onerror = () => { enCours.delete(f); ko(new Error("bannière introuvable : " + f)); };
        document.head.appendChild(s);
      });
      enCours.set(f, p);
      return p;
    };
    api.charger = async id => {
      const b = PAR_ID.get(id);
      if (!b) throw new Error("bannière inconnue : " + id);
      await script("banniere-s1.js");
      root.SusBanS1.base = BASE;
      await script("scene-" + b.scene + ".js");
      return b;
    };
    /** Monte la banniere id dans el ; opts = { pseudo, titre, rang:{nom,pts}, passe:{saison,nom}, couleur }. Promesse -> instance (detruire()). */
    api.monter = async (el, id, opts) => {
      const b = await api.charger(id);
      if (!el.isConnected) return null;
      return root.SusBanS1.monter(el, Object.assign({}, opts, { scene: b.scene, classe: b.classe }));
    };
  }

  root.SusBannieres = Object.freeze(api);
})(typeof globalThis !== "undefined" ? globalThis : this);
