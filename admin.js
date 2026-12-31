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
    stats: ["Équilibrage", "Stats des rôles", "Victoires, kills, morts, votes et objectifs de chaque rôle, pour équilibrer pendant la saison. Mêmes parties que le site (parties validées)."],
    prereglage: ["Ranked", "Rotation Ranked", "Jusqu'à 3 préréglages (A, B, C). Le serveur en tire un au sort pour chaque partie classée ; SusMod l'applique tout seul chez le host."],
    sondage: ["Communauté", "Sondage des rôles", "Rôle préféré et rôle le moins aimé, parmi les rôles des préréglages A, B et C. Les joueurs ne voient les résultats qu'à la fin du sondage ; toi, tu les vois en direct ici."],
    points: ["Ranked", "Points bonus", "Donner ou retirer des points Ranked à la main (ex. un joueur qui a perdu des points à cause d'un bug corrigé). Chaque ajout est inscrit au journal et peut être annulé."],
    hosts: ["Hosts", "Hosts", "Les hosts s'inscrivent seuls depuis le launcher (« auto ») et hébergent du Ranked librement. Actif = sa clé fonctionne : décoche pour couper un host. Vérifier ses parties = elles passent en attente."],
    titres: ["Joueurs", "Titres", "Titres affichés dans les lobbys SusMod (avant le lancement de la partie) et sur le site, pour les joueurs qui ont lié leur appareil. Chaque joueur équipe un titre de son inventaire sur Sus Compagnon. « Bêta testeur » se donne tout seul (10 parties pendant la bêta)."],
    admins: ["Accès", "Admins", "Les personnes qui ont accès à cet espace. La clé d'un nouvel admin ne s'affiche qu'une fois. Désactive un admin pour lui couper l'accès tout de suite."],
    saisons: ["Ranked", "Saisons", "Chaque saison a ses dates. Le classement repart de zéro au début de chaque saison."],
    patch: ["Site", "Patch notes", "Les nouveautés du mod, du site et du launcher, affichées sur Sus Compagnon dès qu'elles sont publiées."],
    journal: ["Historique", "Journal", "Les 100 dernières actions faites dans l'espace admin."],
  };
  function render() {
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === tab));
    const [crumb, title, sub] = PAGES[tab];
    head.innerHTML = `<div class="crumbs">${esc(crumb)}</div><div class="pagehead-row"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div></div>`;
    main.innerHTML = `<div class="empty">Chargement…</div>`;
    ({ attente: renderAttente, stats: () => window.SusAdminStats.render(main), prereglage: renderPrereglage, sondage: renderSondage, titres: renderTitres, points: renderPoints, hosts: renderHosts, admins: renderAdmins, saisons: renderSaisons, patch: renderPatchNotes, journal: renderJournal })[tab]()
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

  // ------------------------------------------------------------ rotation Ranked (21/12/2026)
  // Jusqu'a 3 prereglages actifs (A, B, C) avec un poids. Le serveur en tire un au sort pour chaque partie classee
  // (fonction tirage) et SusMod 0.6.4 l'applique tout seul chez le host. bv.* et jeu.chat : identiques dans toute la rotation.
  const LETTRES = ["A", "B", "C", "V"]; // 29/12/2026 : V = Ranked vanilla (jamais tire au sort, demande par le host)
  const joli = s => s.replace(/^Role/, "").replace(/^Mod(?=[A-Z])/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
  const resumeHtml = r => r ? `<div class="adm-meta">Rôles du mod : ${r.mod.length ? esc(r.mod.map(joli).join(", ")) : "aucun"}<br>Rôles du jeu : ${r.jeu.length ? esc(r.jeu.join(", ")) : "aucun"}</div>` : "";
  const poidsSelect = (v, attr) => `<select ${attr}>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option value="${n}" ${n === (v || 1) ? "selected" : ""}>poids ${n}</option>`).join("")}</select>`;

  async function renderPrereglage() {
    const list = await api("prereglages");
    const rot = LETTRES.map(l => list.find(p => p.actif && p.lettre === l) || null);
    const total = rot.reduce((s, p) => s + (p ? (p.poids || 1) : 0), 0);
    const pct = p => total ? Math.round((p.poids || 1) * 100 / total) + " %" : "–";
    main.innerHTML = `
      <div class="adm-card"><h3>Rotation en cours</h3>
        <div class="adm-meta">${total ? `Pour chaque partie classée, le serveur tire un de ces préréglages au sort (selon le poids, jamais deux fois de suite le même chez un host). SusMod l'applique tout seul dans le lobby.` : `<b style="color:var(--gold2)">Rotation vide</b> : les réglages ne sont pas contrôlés en Ranked.`}
          Le mode de chat et les réglages BetterVanilla (lignes jeu.chat et bv.*) doivent être les mêmes dans A, B et C.</div>
        <div class="rot-slots">${rot.map((p, k) => `<div class="rot-slot${p ? "" : " vide"}" ${p ? `data-id="${esc(p.id)}"` : ""}>
          <div class="rot-lettre">${LETTRES[k]}</div>
          ${p ? `<b>${esc(p.saison)}</b>
            <div class="adm-meta">${p.lignes} réglages · sort ${pct(p)} du temps · 30 j : ${p.tirages30j.joues} partie(s) lancée(s), ${p.tirages30j.recues} reçue(s)</div>
            ${resumeHtml(p.resume)}
            <div class="adm-actions">${poidsSelect(p.poids, "data-poids")}<button class="btn btn-bad" data-retirer>Retirer</button></div>`
          : `<div class="adm-meta">Emplacement libre</div>`}
          <div class="err"></div></div>`).join("")}</div>
        ${total ? `<div class="adm-actions"><button class="btn btn-bad" id="vider">Vider la rotation</button></div>` : ""}
        <div class="err" id="pr-err"></div></div>
      <h3 style="margin:18px 0 8px">Préréglages enregistrés</h3>
      ${list.map(p => `<article class="adm-card" data-id="${esc(p.id)}"><h3>${esc(p.saison)} ${p.actif ? `<span class="tag" style="color:var(--good)">en ${esc(p.lettre)}</span>` : ""}</h3>
        <div class="adm-meta">${p.lignes} réglages · ajouté le ${fmtDate(p.cree_le)}</div>
        ${resumeHtml(p.resume)}
        <details style="margin-top:8px"><summary class="adm-meta" style="cursor:pointer">Voir / modifier le contenu</summary>
          <div class="form-row"><input data-nom value="${esc(p.saison)}"></div>
          <textarea data-contenu>${esc(p.contenu)}</textarea>
          <div class="adm-actions"><button class="btn btn-ghost" data-modifier>Enregistrer les modifications</button></div></details>
        <div class="adm-actions">Placer en ${LETTRES.map(l => `<button class="btn ${p.actif && p.lettre === l ? "btn-ghost" : "btn-gold"}" data-placer="${l}">${l}</button>`).join("")} ${poidsSelect(p.poids, "data-poids-placer")}</div>
        <div class="err"></div><div data-aligner></div></article>`).join("")}
      <div class="adm-card"><h3>Ajouter un préréglage</h3>
        <div class="adm-meta">Le plus simple : dans le jeu, règle tout comme tu veux puis tape <b>!exporter</b> dans le chat du lobby. SusMod écrit le fichier susmod-export-ranked.txt (dossier BepInEx, sous-dossier config) : choisis-le ci-dessous. Format : une ligne « clé=valeur » par réglage. Il est ajouté hors rotation.</div>
        <div class="form-row"><input id="pr-saison" placeholder="Nom (ex. Chaos contrôlé)"><input id="pr-fichier" type="file" accept=".txt,text/plain"></div>
        <textarea id="pr-contenu" placeholder="jeu.NumImpostors=2&#10;mod.RoleEspion.Active=true"></textarea>
        <div class="adm-actions"><button class="btn btn-ghost" id="pr-ajout">Ajouter</button></div><div class="err" id="pr-add-err"></div></div>
      <div class="adm-card"><h3>Parties lancées sans partie reçue (30 jours)</h3><div id="pr-sans" class="adm-meta">Chargement…</div></div>`;

    const erreur = (card, e) => { card.querySelector(".err").textContent = e.message.replace(/^FIXES:/, ""); };
    const v = $("vider");
    if (v) v.addEventListener("click", async () => {
      if (!confirm("Vider la rotation ? Les réglages ne seront plus contrôlés en Ranked.")) return;
      try { await api("prereglage_desactiver"); render(); } catch (e) { $("pr-err").textContent = e.message; }
    });
    main.querySelectorAll(".rot-slot[data-id]").forEach(slot => {
      const p = list.find(x => x.id === slot.dataset.id);
      slot.querySelector("[data-retirer]").addEventListener("click", async () => {
        if (!confirm(`Retirer « ${p.saison} » de la rotation ?`)) return;
        try { await api("prereglage_retirer", { id: p.id }); render(); } catch (e) { erreur(slot, e); }
      });
      slot.querySelector("[data-poids]").addEventListener("change", async ev => {
        try { await api("prereglage_placer", { id: p.id, lettre: p.lettre, poids: Number(ev.target.value) }); render(); } catch (e) { erreur(slot, e); }
      });
    });
    main.querySelectorAll("article[data-id]").forEach(card => {
      const p = list.find(x => x.id === card.dataset.id);
      const placer = async (lettre, aligner) => {
        const poids = Number(card.querySelector("[data-poids-placer]").value);
        const occupe = list.find(x => x.actif && x.lettre === lettre && x.id !== p.id);
        if (!aligner && !confirm(`Placer « ${p.saison} » en ${lettre}${occupe ? ` (à la place de « ${occupe.saison} »)` : ""} ? Les prochains tirages pourront le choisir.`)) return;
        card.querySelector("[data-aligner]").innerHTML = "";
        try { await api("prereglage_placer", { id: p.id, lettre, poids, aligner: !!aligner }); render(); }
        catch (e) {
          erreur(card, e);
          if (/^FIXES:/.test(e.message)) {
            card.querySelector("[data-aligner]").innerHTML = `<div class="adm-actions"><button class="btn btn-gold">Reprendre le chat et BetterVanilla de la rotation, puis placer en ${lettre}</button></div>`;
            card.querySelector("[data-aligner] button").addEventListener("click", () => placer(lettre, true));
          }
        }
      };
      card.querySelectorAll("[data-placer]").forEach(b => b.addEventListener("click", () => placer(b.dataset.placer, false)));
      card.querySelector("[data-modifier]").addEventListener("click", async () => {
        if (p.actif && !confirm(`« ${p.saison} » est dans la rotation (${p.lettre}) : les prochains tirages utiliseront le nouveau contenu. Continuer ?`)) return;
        try { await api("prereglage_modifier", { id: p.id, saison: card.querySelector("[data-nom]").value, contenu: card.querySelector("[data-contenu]").value }); render(); }
        catch (e) { erreur(card, e); }
      });
    });
    $("pr-fichier").addEventListener("change", e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      f.text().then(t => { $("pr-contenu").value = t; });
    });
    $("pr-ajout").addEventListener("click", async () => {
      try { await api("prereglage_ajouter", { saison: $("pr-saison").value, contenu: $("pr-contenu").value }); render(); }
      catch (e) { $("pr-add-err").textContent = e.message; }
    });
    api("tirages_sans_partie").then(l => {
      const el = $("pr-sans"); if (!el) return;
      el.innerHTML = l.length ? l.map(x => `<b>${esc(x.host)}</b> : ${x.sansPartie} sur ${x.joues}`).join("<br>") + "<br>Une partie coupée en cours n'est pas envoyée : quelques-unes sont normales. Beaucoup peut cacher un host qui relance pour changer de préréglage."
        : "Aucune : toutes les parties classées lancées sont bien arrivées.";
    }).catch(e => { const el = $("pr-sans"); if (el) el.textContent = e.message; });
  }

  // ------------------------------------------------------------ hosts
  async function renderHosts() {
    const list = await api("hosts");
    const sw = (h, k, label) => `<label class="switch"><input type="checkbox" data-k="${k}" ${h[k] ? "checked" : ""} ${h.admin ? "disabled" : ""}>${label}</label>`;
    main.innerHTML = `
      <div class="scroll"><table class="plain"><thead><tr><th>Host</th><th class="left">Réglages</th><th>Parties</th><th>Dernière partie</th></tr></thead><tbody>
      ${list.map(h => `<tr data-id="${esc(h.id)}"><td><b>${esc(h.nom)}</b>${h.admin ? ` <span class="tag ranked">admin</span>` : ""}${h.auto ? ` <span class="tag">auto</span>` : ""}</td>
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

  // ------------------------------------------------------------ points bonus / malus (25/12/2026)
  async function renderPoints() {
    const BASE = SUS_CONFIG.api.replace(/\/+$/, "");
    const [{ ajustements }, d] = await Promise.all([api("ajustements"), fetch(BASE + "/donnees", { cache: "no-store" }).then(r => r.json())]);
    // joueurs connus (pseudo le plus récent) d'après les parties publiques
    const joueurs = new Map();
    for (const g of d.parties || []) for (const j of g.joueurs || []) {
      const p = joueurs.get(j.uid) || { uid: j.uid, nom: j.nom, n: 0 };
      p.nom = String(j.nom || "?").replace(/<[^>]*>/g, ""); p.n++; joueurs.set(j.uid, p);
    }
    const liste = [...joueurs.values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
    const nomDe = uid => (joueurs.get(uid) || {}).nom;
    main.innerHTML = `
      <div class="adm-card"><h3>Donner (ou retirer) des points</h3>
        <div class="adm-meta">Les points comptent dans la saison en cours, à la date d'aujourd'hui, comme un gain hors partie. Nombre négatif = retirer des points. Visible sur le site, dans le launcher et avec !rang.</div>
        <div class="form-row">
          <input id="pt-joueur" list="pt-liste" placeholder="Pseudo du joueur" autocomplete="off">
          <datalist id="pt-liste">${liste.map(p => `<option value="${esc(p.nom)} · ${esc(p.uid)}">${p.n} parties</option>`).join("")}</datalist>
          <input id="pt-points" type="number" step="1" placeholder="Points (ex. 80)" style="max-width:140px">
          <input id="pt-raison" maxlength="120" placeholder="Raison (ex. compensation bug Voyante)">
          <button class="btn btn-gold" id="pt-ok">Ajouter</button></div>
        <div class="err" id="pt-err"></div></div>
      <div class="scroll" style="margin-top:16px"><table class="plain"><thead><tr><th>Date</th><th>Joueur</th><th>Points</th><th class="left">Raison</th><th>Par</th><th></th></tr></thead><tbody>
      ${ajustements.length ? ajustements.map(a => `<tr data-id="${esc(a.id)}"><td>${fmtDate(a.date)}</td><td><b>${esc(a.nom || nomDe(a.uid) || a.uid)}</b></td>
        <td style="color:${a.points > 0 ? "var(--good)" : "var(--bad)"};font-weight:700">${a.points > 0 ? "+" : ""}${a.points}</td>
        <td class="left">${esc(a.raison)}</td><td>${esc(a.admin || "")}</td><td><button class="linkbtn" data-sup>Annuler</button></td></tr>`).join("")
        : `<tr><td colspan="6" class="muted">Aucun ajustement pour l'instant.</td></tr>`}
      </tbody></table></div>`;
    $("pt-ok").addEventListener("click", async () => {
      const txt = $("pt-joueur").value.trim();
      const m = txt.match(/([0-9a-f]{12})\s*$/);
      const cands = m ? liste.filter(p => p.uid === m[1]) : liste.filter(p => p.nom.toLowerCase() === txt.toLowerCase());
      if (cands.length !== 1) { $("pt-err").textContent = cands.length ? "Plusieurs joueurs ont ce pseudo : choisis dans la liste." : "Joueur introuvable : choisis-le dans la liste."; return; }
      const p = cands[0], points = parseInt($("pt-points").value, 10);
      if (!confirm(`${points > 0 ? "Donner" : "Retirer"} ${Math.abs(points)} points à ${p.nom} ?`)) return;
      try {
        await api("ajustement_ajouter", { uid: p.uid, nom: p.nom, points, raison: $("pt-raison").value });
        renderPoints().catch(e => { main.innerHTML = `<div class="empty">Erreur : ${esc(e.message)}</div>`; });
      } catch (e) { $("pt-err").textContent = e.message; }
    });
    main.querySelectorAll("[data-sup]").forEach(b => b.addEventListener("click", async () => {
      if (!confirm("Annuler cet ajustement ? Les points seront retirés du classement.")) return;
      try { await api("ajustement_supprimer", { id: b.closest("tr").dataset.id }); renderPoints(); } catch (e) { alert(e.message); }
    }));
  }

  // ------------------------------------------------------------ titres de lobby (25/12/2026)
  const ORIGINES_TITRE = { beta: "Bêta (auto)", admin: "Donné par un admin", saison: "Saison", evenement: "Événement" };
  async function renderTitres() {
    const d = await api("titres");
    const lies = d.joueursLies || [];
    const nomJoueur = uid => { const j = lies.find(x => x.uid === uid); return j && j.nom ? j.nom : uid; };
    main.innerHTML = `
      <div class="scroll"><table class="plain"><thead><tr><th class="left">Titre</th><th class="left">Description</th><th>Joueurs</th><th>Équipé par</th><th class="left">Réglages</th></tr></thead><tbody>
      ${d.titres.map(t => `<tr data-id="${esc(t.id)}"><td class="left"><b>${esc(t.nom)}</b>${t.protege ? ` <span class="tag">auto</span>` : ""}</td>
        <td class="left" style="max-width:340px">${esc(t.description) || "<span class='muted'>–</span>"}</td>
        <td>${t.possesseurs}</td><td>${t.equipes}</td>
        <td class="left"><div class="form-row" style="margin:0">
          <label class="switch"><input type="checkbox" data-actif ${t.actif ? "checked" : ""}>Actif</label>
          <button class="btn btn-ghost" data-voir>Voir les joueurs</button>
          <button class="btn btn-ghost" data-modif>Modifier</button>
          ${t.protege ? "" : `<button class="btn btn-ghost" data-suppr>Supprimer</button>`}</div></td></tr>
        <tr class="t-detail" data-pour="${esc(t.id)}" hidden><td colspan="5"></td></tr>`).join("")}
      </tbody></table></div><div class="err" id="t-err"></div>

      <div class="adm-card" style="margin-top:16px"><h3>Donner un titre à un joueur</h3>
        <div class="adm-meta">Seulement les joueurs qui ont lié au moins un appareil (${lies.length}). Le joueur l'équipe ensuite lui-même sur Sus Compagnon (Mon joueur → Inventaire).</div>
        <div class="form-row">
          <select id="t-don-titre">${d.titres.map(t => `<option value="${esc(t.id)}">${esc(t.nom)}</option>`).join("")}</select>
          <input id="t-don-joueur" list="t-lies" placeholder="Pseudo du joueur" autocomplete="off">
          <datalist id="t-lies">${lies.map(j => `<option value="${esc(j.nom || j.uid)}">${esc(j.uid)}</option>`).join("")}</datalist>
          <button class="btn btn-gold" id="t-donner">Donner</button></div>
        <div class="err" id="t-don-err"></div><div class="ok-msg" id="t-don-ok"></div></div>

      <div class="adm-card"><h3>Créer un titre</h3>
        <div class="adm-meta">24 caractères au plus (le pseudo est coupé dans le jeu s'il est trop long), sans | &lt; &gt;. Ordre : petit nombre = affiché en premier dans l'inventaire.</div>
        <div class="form-row"><input id="t-nom" placeholder="Nom du titre (ex. Champion S1)" maxlength="24">
          <input id="t-desc" placeholder="Description (comment il s'obtient)" maxlength="140" style="flex:1;min-width:220px">
          <input id="t-ordre" type="number" min="0" max="10000" value="100" style="width:90px" aria-label="Ordre">
          <button class="btn btn-ghost" id="t-creer">Créer</button></div>
        <div class="err" id="t-add-err"></div></div>`;

    const ligne = el => el.closest("tr[data-id]");
    main.querySelectorAll("[data-actif]").forEach(i => i.addEventListener("change", async () => {
      try { await api("titre_modifier", { id: ligne(i).dataset.id, actif: i.checked }); $("t-err").textContent = ""; }
      catch (e) { i.checked = !i.checked; $("t-err").textContent = e.message; }
    }));
    main.querySelectorAll("[data-suppr]").forEach(b => b.addEventListener("click", async () => {
      const t = d.titres.find(x => x.id === ligne(b).dataset.id);
      if (!confirm(`Supprimer le titre « ${t.nom} » ? Il disparaît de l'inventaire des ${t.possesseurs} joueur(s) qui l'ont. C'est définitif (pour le cacher sans l'effacer, décoche « Actif »).`)) return;
      try { await api("titre_supprimer", { id: t.id }); render(); } catch (e) { $("t-err").textContent = e.message; }
    }));
    main.querySelectorAll("[data-modif]").forEach(b => b.addEventListener("click", async () => {
      const t = d.titres.find(x => x.id === ligne(b).dataset.id);
      const nom = prompt("Nom du titre (24 caractères au plus) :", t.nom);
      if (nom === null) return;
      const description = prompt("Description :", t.description);
      if (description === null) return;
      const ordre = prompt("Ordre (petit = en premier) :", String(t.ordre));
      if (ordre === null) return;
      try { await api("titre_modifier", { id: t.id, nom, description, ordre: parseInt(ordre, 10) || 0 }); render(); } catch (e) { $("t-err").textContent = e.message; }
    }));
    main.querySelectorAll("[data-voir]").forEach(b => b.addEventListener("click", async () => {
      const id = ligne(b).dataset.id, tr = main.querySelector(`tr[data-pour="${CSS.escape(id)}"]`), cell = tr.firstElementChild;
      if (!tr.hidden) { tr.hidden = true; return; }
      tr.hidden = false; cell.innerHTML = `<span class="muted">Chargement…</span>`;
      try {
        const r = await api("titre_possesseurs", { id });
        cell.innerHTML = r.possesseurs.length ? `<div class="card" style="margin:4px 0">${r.possesseurs.map(p => `<div class="row" data-uid="${esc(p.uid)}">
            <span><b>${esc(p.nom || p.uid)}</b> <span class="muted">· ${esc(ORIGINES_TITRE[p.origine] || p.origine)} · ${fmtDate(p.obtenu_le)}</span>${p.equipe ? ` <span class="tag ranked">équipé</span>` : ""}</span>
            <button class="btn btn-ghost" data-retirer>Retirer</button></div>`).join("")}</div>`
          : `<span class="muted">Personne n'a encore ce titre.</span>`;
        cell.querySelectorAll("[data-retirer]").forEach(x => x.addEventListener("click", async () => {
          const uid = x.closest("[data-uid]").dataset.uid;
          if (!confirm(`Retirer ce titre à ${nomJoueur(uid)} ?`)) return;
          try { await api("titre_retirer", { id, uid }); render(); } catch (e) { $("t-err").textContent = e.message; }
        }));
      } catch (e) { cell.innerHTML = `<span class="err">${esc(e.message)}</span>`; }
    }));
    $("t-donner").addEventListener("click", async () => {
      $("t-don-err").textContent = ""; $("t-don-ok").textContent = "";
      const saisi = $("t-don-joueur").value.trim();
      const trouves = lies.filter(j => j.uid === saisi.toLowerCase() || (j.nom || "").toLowerCase() === saisi.toLowerCase());
      if (!trouves.length) { $("t-don-err").textContent = "Aucun joueur lié avec ce pseudo. Le joueur doit d'abord faire /cmd lier en jeu puis entrer le code sur le site."; return; }
      if (trouves.length > 1) { $("t-don-err").textContent = "Plusieurs joueurs liés portent ce pseudo : choisis-en un dans la liste (identifiants " + trouves.map(j => j.uid).join(", ") + ") et colle son identifiant."; return; }
      try { await api("titre_donner", { id: $("t-don-titre").value, uid: trouves[0].uid }); $("t-don-ok").textContent = "Titre donné à " + (trouves[0].nom || trouves[0].uid) + "."; }
      catch (e) { $("t-don-err").textContent = e.message; }
    });
    $("t-creer").addEventListener("click", async () => {
      try { await api("titre_creer", { nom: $("t-nom").value, description: $("t-desc").value, ordre: parseInt($("t-ordre").value, 10) || 0 }); render(); }
      catch (e) { $("t-add-err").textContent = e.message; }
    });
  }

  // ------------------------------------------------------------ admins (21/12/2026)
  async function renderAdmins() {
    const list = await api("admins");
    main.innerHTML = `
      <div class="scroll"><table class="plain"><thead><tr><th>Admin</th><th class="left">Accès</th></tr></thead><tbody>
      ${list.map(a => `<tr data-id="${esc(a.id)}"><td><b>${esc(a.nom)}</b>${a.moi ? ` <span class="tag ranked">toi</span>` : ""}</td>
        <td class="left"><label class="switch"><input type="checkbox" data-k="actif" ${a.actif ? "checked" : ""} ${a.moi ? "disabled" : ""}>Actif</label></td></tr>`).join("")}
      </tbody></table></div><div class="err" id="a-err"></div>
      <div class="adm-card" style="margin-top:16px"><h3>Ajouter un admin</h3>
        <div class="adm-meta">Sa clé s'affiche UNE SEULE FOIS : donne-la-lui en privé. Un admin peut tout faire ici (parties, hosts, préréglage, saisons, patch notes, admins) ; chaque action est notée dans le journal.</div>
        <div class="form-row"><input id="a-nom" placeholder="Nom de l'admin" maxlength="40">
          <button class="btn btn-ghost" id="a-creer">Créer</button></div>
        <div id="a-cle"></div><div class="err" id="a-add-err"></div></div>`;
    main.querySelectorAll("tr[data-id] input[data-k]").forEach(i => i.addEventListener("change", async () => {
      if (!i.checked && !confirm("Couper l'accès de cet admin ? Sa clé ne marchera plus.")) { i.checked = true; return; }
      try { await api("admin_maj", { id: i.closest("tr").dataset.id, actif: i.checked }); $("a-err").textContent = ""; }
      catch (e) { i.checked = !i.checked; $("a-err").textContent = e.message; }
    }));
    $("a-creer").addEventListener("click", async () => {
      try {
        const r = await api("admin_creer", { nom: $("a-nom").value });
        $("a-cle").innerHTML = `<div class="keybox">${esc(r.cle)}</div><button class="btn btn-gold" id="a-copier">Copier la clé</button> <span class="ok-msg" id="a-copie"></span>`;
        $("a-copier").addEventListener("click", () => navigator.clipboard.writeText(r.cle).then(() => { $("a-copie").textContent = "Copiée."; }));
        $("a-add-err").textContent = "";
        const t = await api("admins");
        main.querySelector("tbody").innerHTML = t.map(a => `<tr data-id="${esc(a.id)}"><td><b>${esc(a.nom)}</b>${a.moi ? ` <span class="tag ranked">toi</span>` : ""}</td><td class="left">${a.actif ? "Actif" : "Inactif"}</td></tr>`).join("");
      } catch (e) { $("a-add-err").textContent = e.message; }
    });
  }

  // ------------------------------------------------------------ saisons (dates libres, heure de Paris, fin comprise)
  const fmtJour = j => { if (!j) return "–"; const d = new Date(j + "T12:00:00Z"); return isNaN(d) ? esc(j) : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); };
  const nbJours = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000) + 1;
  const pl = (n, un, plusieurs) => n + " " + (n > 1 ? plusieurs : un);

  async function renderSaisons() {
    const list = await api("saisons");
    const R = window.SusRanked;
    R.setSeasons(list);
    const now = new Date().toISOString(), today = R.parisDay(new Date());
    const cur = R.seasonInfo(R.seasonKey(now));
    const reste = cur.finIso ? Math.ceil((Date.parse(cur.finIso) - Date.now()) / 86400000) : null;
    const etat = s => s.fin < today ? ["past", "terminée"] : s.debut > today ? ["next", "à venir"] : ["now", "en cours"];
    const enCours = cur.type === "saison" ? `<b style="color:var(--good)">${esc(cur.nom)}</b>, du ${fmtJour(cur.debut)} au ${fmtJour(cur.fin)} · fin dans ${pl(reste, "jour", "jours")}.`
      : cur.type === "mois" ? `<b style="color:var(--gold2)">Saison bêta</b> : un classement par mois (${esc(cur.nom)}, fin dans ${pl(reste, "jour", "jours")}).`
      : `<b style="color:var(--gold2)">Intersaison</b> : aucune saison en cours.${cur.fin ? ` La prochaine commence le ${fmtJour(R.shiftDay(cur.fin, 1))}.` : " Aucune saison prévue."} Les parties classées comptent dans un classement d'intersaison.`;
    main.innerHTML = `
      <div class="adm-card"><h3>En ce moment</h3><div class="adm-meta">${enCours}</div></div>
      ${list.length ? `<div class="scroll"><table class="plain"><thead><tr><th class="left">Saison</th><th>Début</th><th>Fin (comprise)</th><th>Durée</th><th>Parties classées</th><th>État</th><th></th></tr></thead><tbody>
        ${list.slice().reverse().map(s => { const [c, t] = etat(s); return `<tr data-id="${esc(s.id)}"><td class="left"><b>${esc(s.nom)}</b></td><td>${fmtJour(s.debut)}</td><td>${fmtJour(s.fin)}</td>
          <td>${pl(nbJours(s.debut, s.fin), "jour", "jours")}</td><td>${s.classees} <span class="muted small">/ ${s.parties}</span></td><td><span class="state ${c}">${t}</span></td>
          <td><button class="linkbtn" data-edit>Modifier</button> <button class="linkbtn" data-del>Supprimer</button></td></tr>`; }).join("")}
        </tbody></table></div><div class="err" id="s-err"></div>`
        : `<div class="empty">Aucune saison pour l'instant : on est dans la saison bêta (un classement par mois).</div>`}
      <div class="adm-card" style="margin-top:16px" id="s-form"><h3 id="s-titre">Nouvelle saison</h3>
        <div class="adm-meta">Dates à l'heure de Paris. La saison commence à minuit le jour du début et se termine à minuit le soir du jour de fin. Deux saisons ne peuvent pas se chevaucher. Avant la première saison : un classement par mois (bêta). Entre deux saisons : intersaison.</div>
        <div class="form-grid">
          <label>Nom<input id="s-nom" placeholder="Saison 1" maxlength="60"></label>
          <label>Début<input id="s-debut" type="date"></label>
          <label>Fin (comprise)<input id="s-fin" type="date"></label>
        </div>
        <div id="s-apercu"></div>
        <div class="adm-actions"><button class="btn btn-ghost" id="s-voir">Aperçu</button><button class="btn btn-gold" id="s-ok">Créer la saison</button><button class="btn btn-ghost" id="s-annuler" hidden>Annuler</button></div>
        <div class="err" id="s-form-err"></div></div>`;

    let editId = null;
    const champs = () => ({ id: editId || undefined, nom: $("s-nom").value, debut: $("s-debut").value, fin: $("s-fin").value });
    async function apercu() {
      const r = await api("saison_apercu", champs());
      const passe = $("s-debut").value <= today;
      $("s-apercu").innerHTML = r.chevauche.length
        ? `<div class="warn">Ces dates chevauchent : ${r.chevauche.map(esc).join(", ")}.</div>`
        : `<div class="reason">${pl(r.parties, "partie", "parties")} déjà jouée${r.parties > 1 ? "s" : ""} dans ces dates, dont ${r.classees} classée${r.classees > 1 ? "s" : ""}.</div>`
          + (r.classees && passe ? `<div class="warn">Ces ${r.classees} parties classées vont changer de saison : le classement de cette période sera recalculé (les points repartent de zéro au début de la saison).</div>` : "");
      return r;
    }
    const reset = () => { editId = null; $("s-titre").textContent = "Nouvelle saison"; $("s-ok").textContent = "Créer la saison"; $("s-annuler").hidden = true;
      $("s-nom").value = ""; $("s-debut").value = ""; $("s-fin").value = ""; $("s-apercu").innerHTML = ""; $("s-form-err").textContent = ""; };
    $("s-voir").addEventListener("click", () => apercu().then(() => { $("s-form-err").textContent = ""; }).catch(e => { $("s-form-err").textContent = e.message; }));
    $("s-annuler").addEventListener("click", reset);
    $("s-ok").addEventListener("click", async () => {
      try {
        const r = await apercu();
        if (r.chevauche.length) return;
        if (r.classees && $("s-debut").value <= today && !confirm(`${r.classees} parties classées déjà jouées vont changer de saison et le classement sera recalculé. Continuer ?`)) return;
        await api(editId ? "saison_modifier" : "saison_creer", champs());
        render();
      } catch (e) { $("s-form-err").textContent = e.message; }
    });
    main.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => {
      const s = list.find(x => x.id === b.closest("tr").dataset.id);
      editId = s.id; $("s-titre").textContent = "Modifier « " + s.nom + " »"; $("s-ok").textContent = "Enregistrer"; $("s-annuler").hidden = false;
      $("s-nom").value = s.nom; $("s-debut").value = s.debut; $("s-fin").value = s.fin; $("s-apercu").innerHTML = ""; $("s-form-err").textContent = "";
      $("s-form").scrollIntoView({ behavior: "smooth", block: "center" });
    }));
    main.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", async () => {
      const s = list.find(x => x.id === b.closest("tr").dataset.id);
      if (!confirm(`Supprimer la saison « ${s.nom} » ? Ses ${s.classees} parties classées retourneront dans le classement par mois ou d'intersaison.`)) return;
      try { await api("saison_supprimer", { id: s.id }); render(); } catch (e) { $("s-err").textContent = e.message; }
    }));
  }

  // ------------------------------------------------------------ patch notes
  // Texte de l'editeur : "## Titre de section" puis une ligne "- ..." par point. Le style de la section vient de son titre.
  const styleDe = h => { const t = h.toLowerCase(); return /buff|renfor/.test(t) ? "buff" : /nerf|affaibl/.test(t) ? "nerf" : /refonte|rework/.test(t) ? "rework"
    : /nouve|ajout/.test(t) ? "new" : /correct|bug|fix/.test(t) ? "fix" : ""; };
  function texteVersSections(txt) {
    const sections = [];
    let cur = null;
    for (const brut of String(txt || "").split("\n")) {
      const l = brut.trim();
      if (!l) continue;
      if (l.startsWith("#")) { const h = l.replace(/^#+\s*/, ""); cur = { h, c: styleDe(h), items: [] }; sections.push(cur); continue; }
      if (!cur) { cur = { h: "", c: "", items: [] }; sections.push(cur); }
      if (/^[-•*]\s+/.test(l) || !cur.items.length) cur.items.push(l.replace(/^[-•*]\s+/, ""));
      else cur.items[cur.items.length - 1] += " " + l; // ligne suivante du meme point
    }
    return sections.filter(s => s.items.length);
  }
  const sectionsVersTexte = secs => (secs || []).map(s => (s.h ? "## " + s.h + "\n" : "") + s.items.map(i => "- " + i).join("\n")).join("\n\n");
  const TYPES = { mod: "Mod", site: "Site", launcher: "Launcher" };
  const patchHtml = p => `<div class="patch ${esc(p.type)}">
    <div class="patch-head"><span class="tag" style="color:${p.type === "site" ? "var(--gold)" : p.type === "launcher" ? "var(--modcrew)" : "var(--crew)"}">${esc(TYPES[p.type] || p.type)}${p.version ? " " + esc(p.version) : ""}</span>
      <b>${esc(p.titre || "(sans titre)")}</b><span class="muted small when">${fmtJour(p.jour)}</span></div>
    ${(p.sections || []).map(s => `${s.h ? `<h4 class="patch-sec ${esc(s.c || "")}">${esc(s.h)}</h4>` : ""}<ul>${s.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`).join("")}</div>`;

  async function renderPatchNotes() {
    const list = await api("patch_notes");
    const today = window.SusRanked.parisDay(new Date());
    main.innerHTML = `
      <div class="adm-card" id="p-form"><h3 id="p-titre-form">Nouveau patch note</h3>
        <div class="adm-meta">Une ligne « ## Titre » commence une section (Buffs, Nerfs, Refontes, Nouveau rôle, Corrections… : la couleur vient du titre), puis une ligne « - … » par point. Rien n'est visible sur le site tant que la case « Publier » n'est pas cochée.</div>
        <div class="form-grid">
          <label>Date<input id="p-jour" type="date" value="${today}"></label>
          <label>Type<select id="p-type"><option value="mod">Mod</option><option value="site">Site</option><option value="launcher">Launcher</option></select></label>
          <label>Version (facultatif)<input id="p-version" maxlength="20" placeholder="0.6"></label>
          <label>Titre<input id="p-titre" maxlength="120" placeholder="Rôles"></label>
        </div>
        <div class="editor"><textarea id="p-texte" placeholder="## Buffs&#10;- Shérif : son cooldown passe de 30 à 25 secondes.&#10;&#10;## Nerfs&#10;- Maire : ..."></textarea><div class="patches" id="p-apercu"></div></div>
        <div class="adm-actions"><label class="switch"><input type="checkbox" id="p-publie">Publier</label>
          <button class="btn btn-gold" id="p-ok">Enregistrer</button><button class="btn btn-ghost" id="p-annuler" hidden>Annuler</button></div>
        <div class="err" id="p-err"></div></div>
      ${list.length ? list.map(p => `<article class="adm-card" data-id="${esc(p.id)}">
        <h3>${esc(p.titre)} <span class="state ${p.publie ? "now" : "draft"}">${p.publie ? "publié" : "brouillon"}</span></h3>
        <div class="adm-meta">${esc(TYPES[p.type] || p.type)}${p.version ? " " + esc(p.version) : ""} · ${fmtJour(p.jour)} · ${pl(p.sections.reduce((n, s) => n + s.items.length, 0), "point", "points")}${p.maj_le && p.maj_le !== p.cree_le ? " · modifié le " + fmtDate(p.maj_le) : ""}</div>
        <details style="margin-top:8px"><summary class="adm-meta" style="cursor:pointer">Aperçu</summary><div class="patches">${patchHtml(p)}</div></details>
        <div class="adm-actions"><button class="btn btn-ghost" data-edit>Modifier</button>
          <button class="btn ${p.publie ? "btn-ghost" : "btn-good"}" data-pub="${p.publie ? "0" : "1"}">${p.publie ? "Dépublier" : "Publier"}</button>
          <button class="btn btn-bad" data-del>Supprimer</button></div><div class="err"></div></article>`).join("")
        : `<div class="empty">Aucun patch note pour l'instant.</div>`}`;

    let editId = null;
    const lire = () => ({ jour: $("p-jour").value, type: $("p-type").value, version: $("p-version").value, titre: $("p-titre").value, sections: texteVersSections($("p-texte").value) });
    const majApercu = () => { const p = lire(); $("p-apercu").innerHTML = p.sections.length || p.titre ? patchHtml(p) : `<div class="muted small">L'aperçu s'affiche ici, comme sur le site.</div>`; };
    ["p-jour", "p-type", "p-version", "p-titre", "p-texte"].forEach(id => $(id).addEventListener("input", majApercu));
    majApercu();
    $("p-annuler").addEventListener("click", () => render());
    $("p-ok").addEventListener("click", async () => {
      const p = Object.assign(lire(), { id: editId || undefined, publie: $("p-publie").checked });
      if (!p.sections.length) { $("p-err").textContent = "Le patch note est vide : ajoute au moins une ligne « - … »."; return; }
      try { await api("patch_note_enregistrer", p); render(); } catch (e) { $("p-err").textContent = e.message; }
    });
    main.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => {
      const p = list.find(x => x.id === b.closest("[data-id]").dataset.id);
      editId = p.id;
      $("p-titre-form").textContent = "Modifier « " + p.titre + " »"; $("p-annuler").hidden = false;
      $("p-jour").value = p.jour; $("p-type").value = p.type; $("p-version").value = p.version || ""; $("p-titre").value = p.titre;
      $("p-texte").value = sectionsVersTexte(p.sections); $("p-publie").checked = p.publie; $("p-err").textContent = "";
      majApercu();
      $("p-form").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    main.querySelectorAll("[data-pub]").forEach(b => b.addEventListener("click", async () => {
      const card = b.closest("[data-id]");
      try { await api("patch_note_publier", { id: card.dataset.id, publie: b.dataset.pub === "1" }); render(); } catch (e) { card.querySelector(".err").textContent = e.message; }
    }));
    main.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", async () => {
      const card = b.closest("[data-id]"), p = list.find(x => x.id === card.dataset.id);
      if (!confirm(`Supprimer le patch note « ${p.titre} » ? Il disparaît du site et ne peut pas être récupéré.`)) return;
      try { await api("patch_note_supprimer", { id: p.id }); render(); } catch (e) { card.querySelector(".err").textContent = e.message; }
    }));
  }

  // ------------------------------------------------------------ journal
  // ------------------------------------------------------------ sondage des roles (21/12/2026) : resultats en direct
  async function renderSondage() {
    const d = await api("sondage");
    const res = d.resultats, COUL = { crew: "#3dbe8b", neutral: "#b8bed0", solo: "#ffa31a", imp: "#c42a4e" };
    const CAMP = { crew: "Coéquipier", neutral: "Neutre", solo: "Solo", imp: "Imposteur" };
    const p = (n, t) => t ? Math.round(100 * n / t) + " %" : "–";
    const lignes = d.sondage.roles.map(r => ({ r, a: res.prefere[r.id] || 0, b: res.deteste[r.id] || 0 }))
      .sort((x, y) => (y.a - x.a) || (x.b - y.b) || x.r.nom.localeCompare(y.r.nom, "fr"));
    const fin = new Date(d.sondage.fin);
    main.innerHTML = `<div class="tiles" style="margin-bottom:16px">
        <div class="kpi"><b>${res.votants}</b><span>votant${res.votants > 1 ? "s" : ""}</span></div>
        <div class="kpi"><b>${res.reponses.prefere}</b><span>réponses « préféré »</span></div>
        <div class="kpi"><b>${res.reponses.deteste}</b><span>réponses « moins aimé »</span></div>
        <div class="kpi"><b>${d.ouvert ? "Ouvert" : "Terminé"}</b><span>${d.ouvert ? "jusqu'au " + esc(d.sondage.finTexte) : "depuis le " + esc(fin.toLocaleDateString("fr-FR"))}</span></div>
      </div>
      <div class="scroll"><table class="plain"><thead><tr><th class="left">Rôle</th><th class="left">Camp</th><th class="left">Préréglages</th><th>Préféré</th><th>%</th><th>Moins aimé</th><th>%</th></tr></thead><tbody>
      ${lignes.map(l => `<tr><td class="left" style="color:${COUL[l.r.camp]};font-weight:700">${esc(l.r.nom)}</td><td class="left">${esc(CAMP[l.r.camp])}</td><td class="left">${esc(l.r.prereglages.split("").join(" "))}</td>
        <td>${l.a}</td><td class="muted">${p(l.a, res.reponses.prefere)}</td><td>${l.b}</td><td class="muted">${p(l.b, res.reponses.deteste)}</td></tr>`).join("")}
      </tbody></table></div>
      <p class="muted small" style="margin-top:10px">Public : page « Sondage » de Sus Compagnon (lien direct : …/sus-compagnon/#sondage). Un vote par navigateur, au plus 5 navigateurs par connexion internet.</p>`;
  }

  async function renderJournal() {
    const list = await api("journal");
    main.innerHTML = list.length ? `<div class="scroll"><table class="plain"><thead><tr><th>Quand</th><th class="left">Admin</th><th class="left">Action</th><th class="left">Cible</th><th class="left">Détails</th></tr></thead><tbody>
      ${list.map(j => `<tr><td>${fmtDate(j.quand)}</td><td class="left">${esc(j.admin)}</td><td class="left">${esc(j.action)}</td><td class="left">${esc(j.cible || "")}</td><td class="left muted small">${esc(j.details ? JSON.stringify(j.details) : "")}</td></tr>`).join("")}
      </tbody></table></div>` : `<div class="empty">Aucune action pour l'instant.</div>`;
  }

  // reconnexion automatique dans le meme onglet
  if (store.get()) api("moi").then(m => showApp(m.nom)).catch(() => logout(""));
})();
