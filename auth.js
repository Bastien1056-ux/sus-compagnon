/*
 * Sus Compagnon - connexion des joueurs (phase 3, 20/12/2026). Charge apres config.js, avant app.js.
 * Petit client Supabase Auth ecrit pour le site (pas de bibliotheque externe : la politique de securite du site
 * n'autorise que les scripts du site). Deux facons de se connecter :
 *   - Discord : flux OAuth "PKCE" (le code de retour ne sert qu'avec le secret garde dans cet onglet) ;
 *   - e-mail  : code a 6 chiffres recu par e-mail, tape sur le site.
 * La session (jetons) reste dans le navigateur (localStorage). Le jeton d'acces est envoye a NOTRE API
 * (fonction "compte") dans l'en-tete Authorization ; la base n'est jamais lue directement depuis le site.
 */
(function () {
  "use strict";
  const CFG = window.SUS_CONFIG || {};
  const URL_AUTH = (CFG.auth || "").replace(/\/+$/, "");   // https://<projet>.supabase.co/auth/v1
  const CLE = CFG.cleAuth || "";                           // cle PUBLIQUE ("publishable"), faite pour etre dans le site
  const STOCK = "sus-auth-session", PKCE = "sus-auth-pkce";
  const ecouteurs = [];
  let session = null, rafraichissement = null;

  const lire = (store, k) => { try { return JSON.parse(store.getItem(k) || "null"); } catch { return null; } };
  const ecrire = (store, k, v) => { try { v == null ? store.removeItem(k) : store.setItem(k, JSON.stringify(v)); } catch { /* navigation privee */ } };

  function garder(s) {
    session = s && s.access_token ? {
      access_token: s.access_token,
      refresh_token: s.refresh_token,
      expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
    } : null;
    ecrire(localStorage, STOCK, session);
    ecouteurs.forEach(f => { try { f(session); } catch (e) { console.error(e); } });
    try { window.dispatchEvent(new CustomEvent("sus-auth", { detail: { connecte: !!session } })); } catch { /* vieux navigateur */ }
  }

  async function appel(chemin, corps, jeton) {
    if (!URL_AUTH || !CLE) throw new Error("connexion pas encore configurée");
    const r = await fetch(URL_AUTH + chemin, {
      method: "POST",
      headers: Object.assign({ "content-type": "application/json", apikey: CLE }, jeton ? { authorization: "Bearer " + jeton } : {}),
      body: JSON.stringify(corps || {}),
    });
    const t = await r.text();
    let d = null;
    try { d = t ? JSON.parse(t) : null; } catch { d = null; }
    if (!r.ok) throw new Error(messageErreur(r.status, d));
    return d;
  }

  function messageErreur(statut, d) {
    const brut = String((d && (d.msg || d.error_description || d.message || d.error)) || "").toLowerCase();
    if (statut === 429 || brut.includes("rate limit") || brut.includes("security purposes")) return "Trop de demandes : attends une minute avant de réessayer.";
    if (brut.includes("not authorized") || brut.includes("smtp")) return "L'envoi d'e-mails n'est pas encore activé. Utilise Discord pour l'instant.";
    if (brut.includes("expired") || brut.includes("invalid") && brut.includes("token")) return "Code faux ou expiré. Demande un nouveau code.";
    if (brut.includes("provider is not enabled") || brut.includes("unsupported provider")) return "La connexion Discord n'est pas encore activée.";
    if (brut.includes("email") && brut.includes("invalid")) return "Adresse e-mail invalide.";
    return "Erreur de connexion (" + statut + "). Réessaie plus tard.";
  }

  // ---------------------------------------------------------------- PKCE (Discord)
  const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  async function defiPkce() {
    const verif = b64url(crypto.getRandomValues(new Uint8Array(48)));
    const defi = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verif)));
    return { verif, defi };
  }
  const adresseRetour = () => location.origin + location.pathname;

  async function connexionDiscord() {
    if (!URL_AUTH || !CLE) throw new Error("La connexion n'est pas encore configurée.");
    const { verif, defi } = await defiPkce();
    ecrire(sessionStorage, PKCE, { verif, t: Date.now() });
    const p = new URLSearchParams({ provider: "discord", redirect_to: adresseRetour(), code_challenge: defi, code_challenge_method: "s256" });
    location.assign(URL_AUTH + "/authorize?" + p.toString());
  }

  // ---------------------------------------------------------------- e-mail (code a 6 chiffres)
  const envoyerCode = email => appel("/otp", { email: String(email || "").trim(), create_user: true });
  async function verifierCode(email, code) {
    const d = await appel("/verify", { type: "email", email: String(email || "").trim(), token: String(code || "").replace(/\s/g, "") });
    garder(d);
    return session;
  }

  // ---------------------------------------------------------------- session
  async function rafraichir() {
    if (!session || !session.refresh_token) return null;
    if (rafraichissement) return rafraichissement;
    rafraichissement = appel("/token?grant_type=refresh_token", { refresh_token: session.refresh_token })
      .then(d => { garder(d); return session; })
      .catch(e => { console.warn("session expirée :", e.message); garder(null); return null; })
      .finally(() => { rafraichissement = null; });
    return rafraichissement;
  }

  /** Jeton d'acces valable (renouvele s'il expire dans moins d'une minute), ou null si pas connecte. */
  async function jeton() {
    if (!session) return null;
    if (session.expires_at - Date.now() / 1000 < 60) await rafraichir();
    return session ? session.access_token : null;
  }

  async function deconnexion() {
    const j = session && session.access_token;
    garder(null);
    if (j) appel("/logout?scope=local", {}, j).catch(() => { /* deja expire : rien a faire */ });
  }

  /**
   * Au chargement : reprend la session gardee, ou termine une connexion Discord (?code=... dans l'adresse).
   * Renvoie { session, erreur }.
   */
  async function demarrer() {
    session = lire(localStorage, STOCK);
    const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.replace(/^#/, ""));
    const code = q.get("code"), err = q.get("error_description") || h.get("error_description") || q.get("error") || h.get("error");
    let erreur = null;
    if (code || err) {
      history.replaceState(null, "", location.pathname); // retire le code de l'adresse (historique, partage)
      const p = lire(sessionStorage, PKCE);
      ecrire(sessionStorage, PKCE, null);
      if (err) erreur = "Connexion Discord annulée ou refusée.";
      else if (!p || Date.now() - p.t > 15 * 60_000) erreur = "Connexion Discord expirée : recommence.";
      else {
        try { garder(await appel("/token?grant_type=pkce", { auth_code: code, code_verifier: p.verif })); }
        catch (e) { erreur = e.message; }
      }
    }
    if (session && session.expires_at - Date.now() / 1000 < 60) await rafraichir();
    return { session, erreur };
  }

  /** Appel a notre API "compte" (actions moi, code_liaison, delier, supprimer). */
  async function compte(action, extra) {
    const j = await jeton();
    if (!j) throw new Error("Tu n'es plus connecté.");
    const r = await fetch(String(CFG.api || "").replace(/\/+$/, "") + "/compte", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + j },
      body: JSON.stringify(Object.assign({ action }, extra || {})),
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) { garder(null); throw new Error("Connexion expirée : reconnecte-toi."); }
    if (!r.ok) throw new Error(d.erreur || "erreur " + r.status);
    return d;
  }

  window.SusAuth = Object.freeze({
    configure: () => !!(CFG.comptes === true && URL_AUTH && CLE),
    connecte: () => !!session,
    demarrer, connexionDiscord, envoyerCode, verifierCode, deconnexion, jeton, compte,
    onChange: f => ecouteurs.push(f),
  });
})();
