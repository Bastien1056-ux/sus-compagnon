/*
 * Sus Compagnon - lobbies Ranked ouverts et notifications (chantier 2, 20/12/2026).
 * Charge apres config.js et appareil.js, avant app.js. Pose window.SusLobbies :
 *   render(main)          page "Lobbies" (liste rafraichie toutes les 20 s tant que la page est affichee)
 *   homeCard(el, ouvrir)  encart de l'accueil, rempli seulement s'il y a au moins un lobby ouvert
 * Le code d'un lobby n'est donne par l'API qu'a un appareil lie a un joueur (jeton de SusAppareil, liaison sans compte
 * du 21/12/2026, en-tete "x-appareil"). Decision du 20/12/2026.
 * Notifications : desactivees par defaut, activables ET desactivables a tout moment, par sujet (lobby, saison).
 */
(function () {
  "use strict";
  const CFG = window.SUS_CONFIG || {};
  const API = (CFG.api || "").replace(/\/+$/, "");
  const RAFRAICHIR_MS = 20000;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const App = () => window.SusAppareil || null;

  // ------------------------------------------------------------ API
  async function charger() {
    const entetes = {};
    const a = App();
    if (a && a.lie && a.lie()) entetes["x-appareil"] = a.jeton();
    const r = await fetch(API + "/lobbies", { headers: entetes, cache: "no-store" });
    let d = null;
    try { d = await r.json(); } catch (e) { /* reponse vide */ }
    if (!r.ok) throw new Error(d && d.erreur ? d.erreur : "le serveur a répondu " + r.status);
    return d;
  }

  const depuis = iso => {
    const min = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
    return min < 1 ? "à l'instant" : min < 60 ? `depuis ${min} min` : `depuis ${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`;
  };

  function blocCode(l, d) {
    if (l.code) return `<div class="lob-code"><span>Code</span><b>${esc(l.code)}</b><button class="btn btn-ghost lob-copy" data-code="${esc(l.code)}">Copier</button></div>`;
    const a = App();
    if (a && a.configure && a.configure()) return `<div class="lob-code locked"><span>Code réservé aux joueurs qui ont lié leur joueur</span><button class="btn btn-gold lob-login">Lier mon joueur</button></div>`;
    return `<div class="lob-code locked"><span>Code réservé aux joueurs qui ont lié leur joueur. En attendant, demande-le au host.</span></div>`;
  }

  function carte(l, d) {
    const ouvert = l.etat === "ouvert";
    const pct = l.places ? Math.min(100, Math.round(100 * (l.joueurs || 0) / l.places)) : 0;
    return `<article class="lob ${ouvert ? "" : "busy"}">
      <div class="lob-top"><span class="lob-state ${ouvert ? "open" : "busy"}"><i></i>${ouvert ? "Ouvert" : "En partie"}</span><span class="muted small">${esc(depuis(l.depuis))}</span></div>
      <h3 class="lob-title">${esc(l.carte || "Carte ?")}<small>${esc(l.region || "Région ?")}</small></h3>
      <div class="lob-meta"><span>Host <b>${esc(l.host)}</b></span>${l.prereglage ? `<span title="Préréglage Ranked tiré au sort pour la prochaine partie">Préréglage <b>${esc(l.prereglage)}</b></span>` : ""}${l.version ? `<span>SusMod ${esc(l.version)}</span>` : ""}</div>
      <div class="lob-fill"><div><span>${l.joueurs != null ? l.joueurs : "?"} / ${l.places || "?"} joueurs</span><span>${ouvert && l.places ? Math.max(0, l.places - (l.joueurs || 0)) + " place(s)" : ""}</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>
      ${ouvert ? blocCode(l, d) : `<div class="lob-code locked"><span>Partie en cours : le lobby rouvrira après la partie.</span></div>`}
    </article>`;
  }

  // ------------------------------------------------------------ page Lobbies
  let minuteur = null;
  function render(main) {
    clearTimeout(minuteur);
    main.innerHTML = `<div class="lob-page" id="lob-root">
      <div><div id="lob-list"><div class="empty">Chargement des lobbies…</div></div><div class="note-line" id="lob-maj"></div></div>
      <aside class="col-side"><section class="card" id="notif-card"><h2>Notifications</h2><div class="muted">Chargement…</div></section>
        <section class="card"><h2>Comment ça marche</h2><p class="muted small" style="margin:0">Les lobbies sont publiés automatiquement par SusMod quand un host certifié ouvre un lobby Ranked en ligne avec Sus Launcher. Un lobby disparaît quand le host le ferme, ou après deux minutes sans nouvelles.</p></section></aside>
    </div>`;
    notifCard(document.getElementById("notif-card"));
    const tour = async () => {
      const racine = document.getElementById("lob-root");
      if (!racine) return; // page quittee : on arrete
      if (document.visibilityState === "visible") {
        try { afficher(await charger()); }
        catch (e) { const l = document.getElementById("lob-list"); if (l) l.innerHTML = `<div class="empty">Impossible de charger les lobbies : ${esc(e.message)}</div>`; }
      }
      minuteur = setTimeout(tour, RAFRAICHIR_MS);
    };
    tour();
  }

  function afficher(d) {
    const liste = document.getElementById("lob-list");
    if (!liste) return;
    const lobbies = (d && Array.isArray(d.lobbies)) ? d.lobbies : [];
    liste.innerHTML = lobbies.length
      ? `<div class="lob-grid">${lobbies.map(l => carte(l, d)).join("")}</div>`
      : `<div class="empty">Aucun lobby Ranked ouvert pour l'instant.<br>Active les notifications pour être prévenu dès qu'un host en ouvre un.</div>`;
    const maj = document.getElementById("lob-maj");
    if (maj) maj.textContent = "Mis à jour à " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) + " · actualisation toutes les 20 secondes.";
    liste.querySelectorAll(".lob-copy").forEach(b => b.addEventListener("click", () => {
      const code = b.dataset.code;
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => { b.textContent = "Copié"; setTimeout(() => { b.textContent = "Copier"; }, 1500); })
        .catch(() => { b.textContent = code; });
    }));
    liste.querySelectorAll(".lob-login").forEach(b => b.addEventListener("click", () => { const l = document.getElementById("login"); if (l) l.click(); }));
  }

  // la liaison change : on recharge la liste (le code apparait ou disparait)
  window.addEventListener("sus-appareil", () => { if (document.getElementById("lob-root")) charger().then(afficher).catch(() => {}); });

  // ------------------------------------------------------------ encart de l'accueil
  function homeCard(el, ouvrir) {
    if (!el || !API) return;
    charger().then(d => {
      const ouverts = (d && d.lobbies || []).filter(l => l.etat === "ouvert");
      if (!ouverts.length || !document.body.contains(el)) return;
      el.innerHTML = `<section class="card lob-home"><div class="card-head"><h2><span class="lob-dot"></span>${ouverts.length} lobby${ouverts.length > 1 ? "s" : ""} Ranked ouvert${ouverts.length > 1 ? "s" : ""}</h2><button data-lob>Voir ›</button></div>
        ${ouverts.slice(0, 3).map(l => `<div class="lob-line"><b>${esc(l.carte || "?")}</b><span class="muted">${esc(l.region || "")} · ${l.joueurs != null ? l.joueurs : "?"}/${l.places || "?"} · ${esc(l.host)}</span></div>`).join("")}</section>`;
      el.querySelector("[data-lob]").addEventListener("click", e => { e.preventDefault(); ouvrir(); });
    }).catch(() => {});
  }

  // ------------------------------------------------------------ notifications (Web Push)
  const SUJETS = [["lobby", "Lobby Ranked ouvert"], ["saison", "Fin et début de saison"]];
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installee = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const pris = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  function cleServeur() {
    const s = String(CFG.vapid || "").replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(s + "===".slice((s.length + 3) % 4));
    return Uint8Array.from(bin, c => c.charCodeAt(0));
  }
  async function push(action, donnees) {
    const r = await fetch(API + "/push", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.assign({ action }, donnees)) });
    let d = null;
    try { d = await r.json(); } catch (e) { /* vide */ }
    if (!r.ok) throw new Error(d && d.erreur ? d.erreur : "le serveur a répondu " + r.status);
    return d;
  }
  async function enregistrement() {
    return navigator.serviceWorker.register("sw.js", { scope: "./" });
  }

  async function notifCard(el) {
    if (!el) return;
    const titre = `<h2>Notifications</h2>`;
    if (!CFG.vapid || !API) { el.innerHTML = titre + `<p class="muted small" style="margin:0">Bientôt disponibles.</p>`; return; }
    if (!pris()) {
      el.innerHTML = titre + (ios && !installee
        ? `<p class="muted small" style="margin:0">Sur iPhone et iPad : touche <b>Partager</b> puis <b>Sur l'écran d'accueil</b>, ouvre Sus Compagnon depuis cette icône, puis reviens ici pour activer les notifications (iOS 16.4 ou plus récent).</p>`
        : `<p class="muted small" style="margin:0">Ton navigateur ne gère pas les notifications. Essaie Chrome, Edge, Firefox ou Safari à jour.</p>`);
      return;
    }
    let reg, abo, etat = { abonne: false, sujets: [] };
    try {
      reg = await enregistrement();
      abo = await reg.pushManager.getSubscription();
      if (abo) etat = await push("etat", { endpoint: abo.endpoint });
    } catch (e) { el.innerHTML = titre + `<p class="muted small">Notifications indisponibles : ${esc(e.message)}</p>`; return; }
    const bloque = Notification.permission === "denied";
    const actif = !!(abo && etat.abonne);
    const choix = actif ? etat.sujets : ["lobby", "saison"];
    el.innerHTML = titre + `
      <p class="muted small" style="margin:0 0 10px">${actif ? `<b class="notif-on">Activées sur cet appareil.</b> Tu peux changer les sujets ou tout désactiver quand tu veux.` : "Désactivées sur cet appareil. Choisis ce qui t'intéresse puis active-les."}</p>
      ${SUJETS.map(([k, t]) => `<label class="notif-opt"><input type="checkbox" data-sujet="${k}" ${choix.includes(k) ? "checked" : ""}>${esc(t)}</label>`).join("")}
      ${bloque ? `<p class="small" style="color:var(--bad);margin:10px 0 0">Les notifications sont bloquées pour ce site dans ton navigateur : autorise-les dans les réglages du site, puis recharge la page.</p>` : ""}
      <div class="notif-actions">
        ${actif ? `<button class="btn btn-gold" id="notif-save">Enregistrer</button><button class="btn btn-ghost" id="notif-off">Désactiver</button><button class="btn btn-ghost" id="notif-test">Tester</button>`
          : `<button class="btn btn-gold" id="notif-on" ${bloque ? "disabled" : ""}>Activer les notifications</button>`}
      </div>
      <div class="small" id="notif-msg" style="margin-top:8px"></div>
      ${ios && !installee ? `<p class="muted small" style="margin:10px 0 0">Sur iPhone, les notifications ne marchent que depuis l'icône Sus Compagnon de l'écran d'accueil.</p>` : ""}`;
    const msg = (t, bon) => { const m = document.getElementById("notif-msg"); if (m) { m.textContent = t; m.style.color = bon ? "var(--good)" : "var(--bad)"; } };
    const sujets = () => [...el.querySelectorAll("[data-sujet]")].filter(i => i.checked).map(i => i.dataset.sujet);
    const occupe = b => { el.querySelectorAll(".notif-actions button").forEach(x => { x.disabled = b; }); };

    const on = document.getElementById("notif-on");
    if (on) on.addEventListener("click", async () => {
      const s = sujets();
      if (!s.length) { msg("Coche au moins un sujet."); return; }
      occupe(true);
      try {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") { msg("Notifications refusées par le navigateur."); occupe(false); return; }
        const a = abo || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleServeur() });
        await push("abonner", { abonnement: a.toJSON(), sujets: s });
        notifCard(el);
      } catch (e) { msg("Activation impossible : " + e.message); occupe(false); }
    });
    const save = document.getElementById("notif-save");
    if (save) save.addEventListener("click", async () => {
      const s = sujets();
      occupe(true);
      try {
        if (!s.length) { await push("desabonner", { endpoint: abo.endpoint }); await abo.unsubscribe(); notifCard(el); return; }
        await push("abonner", { abonnement: abo.toJSON(), sujets: s });
        msg("Enregistré.", true); occupe(false);
      } catch (e) { msg("Impossible d'enregistrer : " + e.message); occupe(false); }
    });
    const off = document.getElementById("notif-off");
    if (off) off.addEventListener("click", async () => {
      occupe(true);
      try { await push("desabonner", { endpoint: abo.endpoint }); } catch (e) { /* on desabonne l'appareil quand meme */ }
      try { await abo.unsubscribe(); } catch (e) { /* deja fait */ }
      notifCard(el);
    });
    const test = document.getElementById("notif-test");
    if (test) test.addEventListener("click", async () => {
      occupe(true);
      try { await push("tester", { endpoint: abo.endpoint }); msg("Notification d'essai envoyée.", true); }
      catch (e) { msg(e.message); }
      occupe(false);
    });
  }

  window.SusLobbies = Object.freeze({ render, homeCard });
})();
