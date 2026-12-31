/*
 * Sus Compagnon - appareil lie a un joueur (liaison SANS compte, 21/12/2026 : les moderateurs refusent la connexion
 * obligatoire Discord / e-mail). Remplace auth.js. Charge apres config.js, avant lobbies.js et app.js.
 *  1. En jeu, le joueur tape /cmd lier : SusMod lui donne en prive un code de 6 lettres (15 minutes, une seule fois).
 *  2. Ici, il entre ce code : l'API (fonction appareil) renvoie un jeton aleatoire, garde dans ce navigateur.
 * Le jeton part seulement dans l'en-tete "x-appareil" de nos appels (jamais dans une adresse). Aucun e-mail, aucun Discord.
 * Pose window.SusAppareil :
 *   configure()      vrai si l'adresse de l'API est connue
 *   lie()            vrai si ce navigateur garde un jeton
 *   jeton()          le jeton (ou null)
 *   joueur()         { uid, nom, lie_le } memorise (ou null)
 *   lier(code)       -> joueur ; garde le jeton
 *   moi()            -> joueur, verifie aupres du serveur (oublie le jeton si le serveur ne le connait plus)
 *   delier()         oublie cet appareil (serveur + navigateur)
 *   inventaire()     -> { titres, equipe, couleur, saisonPassee, beta } (titres et couleurs de lobby, 25/12/2026)
 *   equiper(id)      equipe ce titre de l'inventaire (null = aucun titre)
 *   equiperBanniere(id) affiche cette banniere de profil debloquee (null = choix automatique), 1.0
 *   equiperCouleur(id) couleur du pseudo parmi celles debloquees (null = la plus haute), 1.0
 *   onChange(f)      f() a chaque liaison / deliaison (evenement "sus-appareil" sur window)
 */
(function () {
  "use strict";
  const CFG = window.SUS_CONFIG || {};
  const API = (CFG.api || "").replace(/\/+$/, "");
  const CLE = "sus-appareil";

  function lire() {
    try { const v = JSON.parse(localStorage.getItem(CLE) || "null"); return v && typeof v.jeton === "string" ? v : null; }
    catch (e) { return null; }
  }
  function garder(v) {
    try { if (v) localStorage.setItem(CLE, JSON.stringify(v)); else localStorage.removeItem(CLE); } catch (e) { /* stockage bloque */ }
    memoire = v;
    window.dispatchEvent(new Event("sus-appareil"));
  }
  let memoire = lire();

  async function appel(action, corps, avecJeton) {
    if (!API) throw new Error("Serveur Sus Launcher non configuré.");
    const entetes = { "content-type": "application/json" };
    if (avecJeton && memoire) entetes["x-appareil"] = memoire.jeton;
    let r;
    try { r = await fetch(API + "/appareil", { method: "POST", headers: entetes, body: JSON.stringify({ action, ...(corps || {}) }), cache: "no-store" }); }
    catch (e) { throw new Error("Serveur injoignable. Vérifie ta connexion et réessaie."); }
    let d = null;
    try { d = await r.json(); } catch (e) { /* reponse vide */ }
    if (r.status === 401 && avecJeton) { garder(null); throw new Error("Cet appareil n'est plus lié. Tape /cmd lier en jeu pour recevoir un nouveau code."); }
    if (!r.ok) throw new Error(d && d.erreur ? d.erreur.charAt(0).toUpperCase() + d.erreur.slice(1) : "Le serveur a répondu " + r.status + ".");
    return d;
  }

  window.SusAppareil = {
    configure: () => !!API,
    lie: () => !!memoire,
    jeton: () => (memoire ? memoire.jeton : null),
    joueur: () => (memoire ? memoire.joueur || null : null),
    async lier(code) {
      const c = String(code || "").toUpperCase().replace(/[\s-]/g, "");
      if (!/^[A-Z]{6}$/.test(c)) throw new Error("Le code fait 6 lettres (exemple : KBPZQX).");
      const d = await appel("lier", { code: c }, false);
      garder({ jeton: d.jeton, joueur: d.joueur });
      return d.joueur;
    },
    async moi() {
      if (!memoire) return null;
      const d = await appel("moi", null, true);
      if (memoire && JSON.stringify(memoire.joueur) !== JSON.stringify(d.joueur)) garder({ jeton: memoire.jeton, joueur: d.joueur });
      return d.joueur;
    },
    async delier() {
      if (memoire) { try { await appel("delier", null, true); } catch (e) { /* deja delie : on oublie quand meme */ } }
      garder(null);
    },
    async inventaire() { return appel("inventaire", null, true); },
    async equiper(id) { return appel("equiper", { titre: id || null }, true); },
    async equiperBanniere(id) { return appel("equiper_banniere", { banniere: id || null }, true); }, // 1.0 : banniere de profil
    async equiperCouleur(id) { return appel("equiper_couleur", { couleur: id || null }, true); }, // 1.0 : couleur du pseudo (rang debloque)
    onChange(f) { window.addEventListener("sus-appareil", f); },
  };
})();
