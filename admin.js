/*
 * Sus Compagnon - espace admin (admin.html).
 * Toutes les actions passent par la fonction "admin" de l'API, avec la cle admin en en-tete (x-admin-cle).
 * La cle est gardee seulement dans cet onglet (sessionStorage) et effacee a la deconnexion.
 */
(function () {
  "use strict";
  const API = (window.SUS_CONFIG && SUS_CONFIG.api ? SUS_CONFIG.api.replace(/\/+$/, "") : "") + "/admin";
  const $ = id => document.getElementById(id);
  const main = $("main"), head = $("pagehead");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = iso => { const d = new Date(iso); return isNaN(d) ? esc(iso) : d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); };
  const store = {
    get() { try { return sessionStorage.getItem("susAdminCle") || ""; } catch (e) { return memo; } },
    set(v) { memo = v; try { if (v) sessionStorage.setItem("susAdminCle", v); else sessionStorage.removeItem("susAdminCle"); } catch (e) { /* stockage bloque : on garde en memoire */ } },
  };
  let memo = "", tab = "attente";

  async function api(action, data) {
    const r = await fetch(API, {
      method: "POST",
      headers: { "content-type": "application/json", "x-admin-cle": store.get() },
      body: JSON.stringify(Object.assign({ action }, data || {})),
    });
    let body = null;
    try { body = await r.json(); } catch (e) { /* reponse vide */ }
    if (r.status === 401) { logout("Clé admin refusée."); throw new Error("clé refusée"); }
    if (!r.ok) throw new Error(body && body.erreur ? body.erreur : "erreur " + r.status);
    return body;
  }

  // ------------------------------------------------------------ connexion
  async function login() {
    const cle = $("cle").value.trim();
    if (!cle) { $("login-err").textContent = "Colle ta clé admin."; return; }
    store.set(cle);
    $("login-err").textContent = "";
    try {
      const moi = await api("moi");
      $("cle").value = "";
      showApp(moi.nom);
    } catch (e) { $("login-err").textContent = e.message === "clé refusée" ? "Clé admin refusée." : "Connexion impossible : " + e.message; }
  }
  function logout(msg) {
    store.set("");
    $("login").hidden = false; $("adm-nav").hidden = true; $("logout").hidden = true;
    head.innerHTML = ""; main.innerHTML = "";
    $("login-err").textContent = msg || "";
  }
  function showApp(nom) {
    $("login").hidden = true; $("adm-nav").hidden = false; $("logout").hidden = false;
    $("info").textContent = "Connecté : " + nom;
    render();
  }
  $("go").addEventListener("click", login);
  $("cle").addEventListener("keydown", e => { if (e.key === "Enter") login(); });
  $("logout").addEventListener("click", () => logout("Déconnecté."));
  $("tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; tab = b.dataset.tab; render(); });

  const PAGES = {
    attente: ["Modération", "Parties en attente", "Parties à vérifier : host pas encore de confiance, contrôles automatiques, ou demande de classement du host."],
    prereglage: ["Ranked", "Préréglage Ranked", "Le préréglage actif est vérifié par le mod de chaque host au lancement d'une partie classée."],
    hosts: ["Hosts", "Hosts", "Certifié = peut héberger du Ranked. Vérifier ses parties = elles passent en attente. Actif = sa clé fonctionne."],
    journal: ["Historique", "Journal", "Les 100 dernières actions faites dans l'espace admin."],
  };
  function render() {
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === tab));
    const [crumb, title, sub] = PAGES[tab];
    head.innerHTML = `<div class="crumbs">${esc(crumb)}</div><div class="pagehead-row"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div></div>`;
    main.innerHTML = `<div class="empty">Chargement…</div>`;
    ({ attente: renderAttente, prereglage: renderPrereglage, hosts: renderHosts, journal: renderJournal })[tab]()
      .catch(e => { main.innerHTML = `<div class="empty">Erreur : ${esc(e.message)}</div>`; });
  }

  // ------------------------------------------------------------ parties en attente
  async function renderAttente() {
    const list = await api("attente");
    if (!list.length) { main.innerHTML = `<div class="empty">Aucune partie en attente.</div>`; return; }
    main.innerHTML = list.map(p => `<article class="adm-card" data-id="${esc(p.id)}">
      <h3>${esc(p.carte || "?")} · ${fmtDate(p.date)} ${p.demande_ranked ? `<span class="tag ranked">demande de classement</span>` : ""}</h3>
      <div class="adm-meta">Host : ${esc(p.host)} · ${esc(p.gagnant || "")} · ${p.joueurs.length} joueurs${p.version ? " · SusMod " + esc(p.version) : ""}</div>
      ${p.raison ? `<div class="reason">${esc(p.raison)}</div>` : ""}
      <div class="joueurs">${p.joueurs.map(j => `<span class="chip ${j.gagne ? "win" : "loss"}">${esc(j.nom)} · ${esc(j.role || j.camp || "?")}</span>`).join("")}</div>
      <div class="adm-actions">
        ${p.classee_demandee ? `<button class="btn btn-good" data-d="classee">Valider en classée</button>` : ""}
        <button class="btn btn-ghost" data-d="amicale">Valider en amicale</button>
        <button class="btn btn-bad" data-d="rejeter">Rejeter</button>
      </div><div class="err"></div></article>`).join("");
    main.querySelectorAll("[data-d]").forEach(b => b.addEventListener("click", async () => {
      const card = b.closest("[data-id]"), d = b.dataset.d;
      if (d === "rejeter" && !confirm("Rejeter cette partie ? Elle ne comptera ni dans les stats ni au classement.")) return;
      try { await api("decider", { id: card.dataset.id, decision: d }); render(); }
      catch (e) { card.querySelector(".err").textContent = e.message; }
    }));
  }

  // ------------------------------------------------------------ prereglage Ranked
  async function renderPrereglage() {
    const list = await api("prereglages");
    const actif = list.find(p => p.actif);
    main.innerHTML = `
      <div class="adm-card"><h3>État</h3>
        <div class="adm-meta">${actif ? `Actif : <b style="color:var(--good)">${esc(actif.saison)}</b> (${actif.lignes} réglages, depuis le ${fmtDate(actif.active_le)}). Les parties classées hors préréglage deviennent amicales.` : `<b style="color:var(--gold2)">Aucun préréglage actif</b> : les réglages ne sont pas contrôlés en Ranked.`}</div>
        ${actif ? `<div class="adm-actions"><button class="btn btn-bad" id="desact">Désactiver</button></div>` : ""}
        <div class="err" id="pr-err"></div></div>
      ${list.map(p => `<article class="adm-card" data-id="${esc(p.id)}"><h3>${esc(p.saison)} ${p.actif ? `<span class="tag" style="color:var(--good)">actif</span>` : ""}</h3>
        <div class="adm-meta">${p.lignes} réglages · ajouté le ${fmtDate(p.cree_le)}</div>
        <details style="margin-top:8px"><summary class="adm-meta" style="cursor:pointer">Voir le contenu</summary><pre class="preset">${esc(p.contenu)}</pre></details>
        ${p.actif ? "" : `<div class="adm-actions"><button class="btn btn-gold" data-act>Activer ce préréglage</button></div>`}
        <div class="err"></div></article>`).join("")}
      <div class="adm-card"><h3>Ajouter un préréglage</h3>
        <div class="adm-meta">Format : une ligne « clé=valeur » par réglage (comme config/preset-ranked.txt). Il est ajouté désactivé.</div>
        <div class="form-row"><input id="pr-saison" placeholder="Nom (ex. Saison 1)"><input id="pr-fichier" type="file" accept=".txt,text/plain"></div>
        <textarea id="pr-contenu" placeholder="jeu.NumImpostors=2&#10;mod.RoleEspion.Active=true"></textarea>
        <div class="adm-actions"><button class="btn btn-ghost" id="pr-ajout">Ajouter</button></div><div class="err" id="pr-add-err"></div></div>`;
    const d = $("desact");
    if (d) d.addEventListener("click", async () => {
      if (!confirm("Désactiver le préréglage ? Les réglages ne seront plus contrôlés en Ranked.")) return;
      try { await api("prereglage_desactiver"); render(); } catch (e) { $("pr-err").textContent = e.message; }
    });
    main.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", async () => {
      const card = b.closest("[data-id]");
      if (!confirm("Activer ce préréglage ? Il remplace le préréglage actif, et les parties classées non conformes deviendront amicales.")) return;
      try { await api("prereglage_activer", { id: card.dataset.id }); render(); } catch (e) { card.querySelector(".err").textContent = e.message; }
    }));
    $("pr-fichier").addEventListener("change", e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      f.text().then(t => { $("pr-contenu").value = t; });
    });
    $("pr-ajout").addEventListener("click", async () => {
      try { await api("prereglage_ajouter", { saison: $("pr-saison").value, contenu: $("pr-contenu").value }); render(); }
      catch (e) { $("pr-add-err").textContent = e.message; }
    });
  }

  // ------------------------------------------------------------ hosts
  async function renderHosts() {
    const list = await api("hosts");
    const sw = (h, k, label) => `<label class="switch"><input type="checkbox" data-k="${k}" ${h[k] ? "checked" : ""} ${h.admin ? "disabled" : ""}>${label}</label>`;
    main.innerHTML = `
      <div class="scroll"><table class="plain"><thead><tr><th>Host</th><th class="left">Réglages</th><th>Parties</th><th>Dernière partie</th></tr></thead><tbody>
      ${list.map(h => `<tr data-id="${esc(h.id)}"><td><b>${esc(h.nom)}</b>${h.admin ? ` <span class="tag ranked">admin</span>` : ""}</td>
        <td class="left"><div class="form-row" style="margin:0">${sw(h, "certifie", "Certifié")} ${sw(h, "verifier_parties", "Vérifier ses parties")} ${sw(h, "actif", "Actif")}</div></td>
        <td>${h.parties}</td><td>${h.derniere ? fmtDate(h.derniere) : "–"}</td></tr>`).join("")}
      </tbody></table></div><div class="err" id="h-err"></div>
      <div class="adm-card" style="margin-top:16px"><h3>Créer un host</h3>
        <div class="adm-meta">Sa clé s'affiche UNE SEULE FOIS : donne-la au host (à mettre dans la config de son mod, [Stats] CleHost).</div>
        <div class="form-row"><input id="h-nom" placeholder="Pseudo du host">
          <label class="switch"><input type="checkbox" id="h-cert">Certifié</label>
          <label class="switch"><input type="checkbox" id="h-conf">De confiance (pas de vérification)</label>
          <button class="btn btn-ghost" id="h-creer">Créer</button></div>
        <div id="h-cle"></div><div class="err" id="h-add-err"></div></div>`;
    main.querySelectorAll("tr[data-id] input[data-k]").forEach(i => i.addEventListener("change", async () => {
      try { await api("host_maj", { id: i.closest("tr").dataset.id, [i.dataset.k]: i.checked }); $("h-err").textContent = ""; }
      catch (e) { i.checked = !i.checked; $("h-err").textContent = e.message; }
    }));
    $("h-creer").addEventListener("click", async () => {
      try {
        const r = await api("host_creer", { nom: $("h-nom").value, certifie: $("h-cert").checked, confiance: $("h-conf").checked });
        $("h-cle").innerHTML = `<div class="keybox" id="h-cle-txt">${esc(r.cle)}</div><button class="btn btn-gold" id="h-copier">Copier la clé</button> <span class="ok-msg" id="h-copie"></span>`;
        $("h-copier").addEventListener("click", () => navigator.clipboard.writeText(r.cle).then(() => { $("h-copie").textContent = "Copiée."; }));
        $("h-add-err").textContent = "";
      } catch (e) { $("h-add-err").textContent = e.message; }
    });
  }

  // ------------------------------------------------------------ journal
  async function renderJournal() {
    const list = await api("journal");
    main.innerHTML = list.length ? `<div class="scroll"><table class="plain"><thead><tr><th>Quand</th><th class="left">Admin</th><th class="left">Action</th><th class="left">Cible</th><th class="left">Détails</th></tr></thead><tbody>
      ${list.map(j => `<tr><td>${fmtDate(j.quand)}</td><td class="left">${esc(j.admin)}</td><td class="left">${esc(j.action)}</td><td class="left">${esc(j.cible || "")}</td><td class="left muted small">${esc(j.details ? JSON.stringify(j.details) : "")}</td></tr>`).join("")}
      </tbody></table></div>` : `<div class="empty">Aucune action pour l'instant.</div>`;
  }

  // reconnexion automatique dans le meme onglet
  if (store.get()) api("moi").then(m => showApp(m.nom)).catch(() => logout(""));
})();
