/*
 * Sus Compagnon - pages affichees DANS le Sus Launcher 1.0 (WebView2). Maquette validee : maquettes/launcher-s1.html (27/12/2026).
 *   ?vue=top      top 5 de la saison (banniere de chaque joueur, pseudo aux couleurs de son rang, titre en badge) ;
 *                 apres la fin d'une saison (intersaison) ou avec &podium=1 : podium du top 3 avec les bannieres de champion.
 *   ?vue=casier   « Mon casier » : comme « Mon joueur » du site (lier son joueur, banniere, couleur du pseudo, titre).
 *   ?vue=accueil  ecran « Bienvenue dans le Grand Froid » (premier lancement de la saison) : les 3 roles en skin.
 *   &fixe=1       bannieres en image fixe ; &calme=1 : pas d'animation decorative.
 * Messages vers le launcher (window.chrome.webview.postMessage, ignores dans un navigateur normal) :
 *   { type: "hauteur", h }  { type: "ouvrir", url }  { type: "accueil-fini" }  { type: "casier-change" }
 */
(function () {
  "use strict";
  const q = new URLSearchParams(location.search);
  const VUE = q.get("vue") || "top", FIXE = q.get("fixe") === "1", CALME = q.get("calme") === "1";
  const API = ((window.SUS_CONFIG || {}).api || "").replace(/\/+$/, "");
  const SITE = location.href.replace(/launcher\.html.*$/, "");
  const R = window.SusRanked, P = window.SusPseudos, B = window.SusBannieres, APP = window.SusAppareil;
  const main = document.getElementById("lch");
  if (CALME) document.body.classList.add("calme");
  if (VUE !== "casier") document.documentElement.classList.add("sans-defil");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const envoyer = m => { try { if (window.chrome && chrome.webview) chrome.webview.postMessage(m); } catch (e) { /* pas dans le launcher */ } };
  const ouvrir = url => { if (window.chrome && chrome.webview) envoyer({ type: "ouvrir", url }); else window.open(url, "_blank", "noopener"); };
  // hauteur du contenu : le launcher ajuste la taille de la zone
  if ("ResizeObserver" in window) new ResizeObserver(() => envoyer({ type: "hauteur", h: Math.ceil(main.getBoundingClientRect().height) })).observe(main);
  const instances = [];
  async function monterBan(el, id, opts) {
    try { const inst = await B.monter(el, id, Object.assign({ fixe: FIXE }, opts)); if (inst) instances.push(inst); }
    catch (e) { console.warn("banniere", id, e && e.message); }
  }
  const pts = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  /* ================================================================ top 5 / podium */
  async function vueTop() {
    let d;
    try { d = await (await fetch(API + "/donnees", { cache: "no-store" })).json(); }
    catch (e) { main.innerHTML = `<div class="lch-vide">Classement indisponible.</div>`; return; }
    if (Array.isArray(d.saisons)) R.setSeasons(d.saisons);
    const titres = d.titres || {}, titresId = d.titresId || {}, couleurs = d.couleurs || {}, bans = d.bannieres || {};
    const enCours = d.saisonEnCours || {};
    const cles = Object.keys(d.classement || {}).sort();
    const podium = q.get("podium") === "1" || enCours.type === "intersaison";
    // podium : derniere saison terminee ; sinon la saison en cours
    const cle = podium ? cles.filter(k => k < (enCours.cle || "~") && ["saison", "mois"].includes(R.seasonInfo(k).type)).pop() || cles.pop() : enCours.cle;
    const lignes = ((d.classement || {})[cle] || []).filter(l => l.classe).slice(0, podium ? 3 : 5);
    const nomSaison = cle ? (R.seasonInfo(cle).nom || "") : "";
    if (!lignes.length) { main.innerHTML = `<div class="lch-ent titre"><span>TOP 5 DE LA SAISON</span><small>${esc(nomSaison)}</small></div><div class="lch-vide">Personne n'est encore classé cette saison.</div>`; return; }
    const titreDe = uid => titres[uid] ? { id: titresId[uid] || "", nom: titres[uid] } : null;
    const nomHtml = (uid, nom, anime) => {
      const c = couleurs[uid] && P.couleur(couleurs[uid]);
      if (!c || couleurs[uid] === "blanc") return esc(nom);
      if (anime) return P.htmlPseudo(nom, couleurs[uid]); // n1 (ou podium) : anime comme sur le site
      return `<span class="ps-w"><span class="ps" style="--pgi:linear-gradient(90deg,${c.stops.join(",")});--pgs:100% 100%">${esc(nom)}</span></span>`;
    };
    const PLACES = ["1er · CHAMPION", "2e · PODIUM", "3e · PODIUM"];
    main.innerHTML = `<div class="lch-ent titre"><span>${podium ? "PODIUM DE LA SAISON" : "TOP 5 DE LA SAISON"}</span><small>${esc(nomSaison)}${podium ? " · terminée" : ""}</small></div>
      <div class="lch-top">${lignes.map((l, i) => {
        const t = titreDe(l.uid);
        return podium
          ? `<div class="tc pod${i === 0 ? " p1" : ""}" data-i="${i}"><div class="ban"></div><div class="voile"></div><div class="txt"><div class="qui"><span class="place titre">${PLACES[i]}</span>
             <span class="nom">${nomHtml(l.uid, l.nom, true)}</span>${t ? P.badgeTitre(t) : ""}</div><div class="pts">${pts(l.points)}<small>pts</small></div></div></div>`
          : `<div class="tc${i === 0 ? " p1" : ""}" data-i="${i}"><div class="ban"></div><div class="voile"></div><div class="txt"><span class="num titre">${i + 1}</span>
             <div class="qui"><span class="nom">${nomHtml(l.uid, l.nom, i === 0)}</span>${t ? P.badgeTitre(t) : ""}<span class="rg">${esc(l.rang)}</span></div>
             <div class="pts">${pts(l.points)}<small>pts</small></div></div></div>`;
      }).join("")}</div>`;
    main.querySelectorAll(".tc").forEach(el => {
      const l = lignes[+el.dataset.i], i = +el.dataset.i;
      // banniere : podium = banniere de champion ; sinon celle choisie par le joueur (lie), ou l'Aurore de la saison
      const id = podium ? "champion-" + (i + 1) : (bans[l.uid] && B.PAR_ID.has(bans[l.uid]) ? bans[l.uid] : "aurore");
      monterBan(el.querySelector(".ban"), id, { pseudo: l.nom, titre: "", rang: { nom: l.rang, pts: "" }, couleur: l.hex || "#C51111" });
      el.addEventListener("click", () => ouvrir(SITE + "#ranked"));
    });
  }

  /* ================================================================ casier */
  let casMsg = { t: "", c: "" };
  const msg = (t, c) => { casMsg = { t, c }; const m = document.getElementById("cas-msg"); if (m) { m.textContent = t; m.className = "cas-msg " + (c || ""); } };
  function vueLier() {
    main.innerHTML = `<div class="cas cas-lier"><div class="cas-tete"><div><b class="titre">Mon casier</b><span>Personnalise ton pseudo, ton titre et ta bannière.</span></div></div>
      <h5 class="titre">LIER MON JOUEUR</h5>
      <p>1. Dans un lobby SusMod, tape <b>/cmd lier</b> dans le chat : tu reçois un code de 6 lettres (valable 15 minutes).<br>2. Entre-le ici.</p>
      <input id="cas-code" maxlength="8" autocomplete="off" spellcheck="false" placeholder="CODE">
      <button class="cas-bt" id="cas-lier" style="margin-top:10px">Lier mon joueur</button>
      <div class="cas-msg" id="cas-msg"></div>
      <p class="muet">Le même joueur peut être lié sur le site et dans le launcher. Aucun e-mail, aucun compte.</p></div>`;
    const go = async () => {
      const b = document.getElementById("cas-lier"); b.disabled = true; msg("Vérification…");
      try { await APP.lier(document.getElementById("cas-code").value); msg(""); vueCasier(); envoyer({ type: "casier-change" }); }
      catch (e) { msg(e.message || "Code refusé.", "err"); b.disabled = false; }
    };
    document.getElementById("cas-lier").addEventListener("click", go);
    document.getElementById("cas-code").addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  }
  let casInst = null;
  async function vueCasier() {
    if (!APP || !APP.configure()) { main.innerHTML = `<div class="cas"><p class="muet">Serveur non configuré.</p></div>`; return; }
    if (!APP.lie()) return vueLier();
    const j = APP.joueur() || {};
    let d;
    try { d = await APP.inventaire(); }
    catch (e) { if (!APP.lie()) return vueLier(); main.innerHTML = `<div class="cas"><p class="cas-msg err">${esc(e.message)}</p></div>`; return; }
    const nom = j.nom || "Joueur";
    const pseudo = d.pseudo || { debloquees: [], choisie: null, affichee: null };
    const debl = (pseudo.debloquees || []).filter(id => P.couleur(id));
    const aff = pseudo.affichee === undefined ? P.effective(debl, pseudo.choisie) : pseudo.affichee;
    const titre = (d.titres || []).find(t => t.id === d.equipe) || null;
    const banInfo = d.banniere || { debloquees: [], choisie: null };
    const banDebl = new Set((banInfo.debloquees || []).filter(id => B.PAR_ID.has(id)));
    const banAff = B.choisir(banDebl, banInfo.choisie);
    const lie = j.lie_le ? new Date(j.lie_le).toLocaleDateString("fr-FR") : "";
    main.innerHTML = `<div class="cas">
      <div class="cas-tete"><div><b class="titre">Mon casier</b><span>${esc(nom)}${lie ? " · lié depuis le " + esc(lie) : ""} · <button class="cas-lien" id="cas-delier">Délier</button></span></div></div>
      <div class="inv-apercus" style="margin-top:12px">
        <div class="inv-apercu"><div class="inv-apercu-lbl">Dans le lobby</div><div class="inv-apercu-ligne aj">${P.apercuJeu(nom, aff, titre)}</div></div>
        <div class="inv-apercu inv-apercu-site"><div class="inv-apercu-lbl">Sur le site</div><div class="inv-apercu-ligne">${P.htmlPseudo(nom, aff)}${titre ? P.badgeTitre(titre) : ""}</div></div>
      </div>
      <h5 class="titre">MA BANNIÈRE</h5>
      ${banAff ? `<div class="cas-ban" id="cas-ban"></div>` : `<p class="muet">Aucune bannière débloquée pour l'instant.</p>`}
      <div class="cas-bans">${B.CATALOGUE.map(b => `<button data-ban="${esc(b.id)}" class="${b.id === banAff ? "on" : ""}" ${banDebl.has(b.id) ? "" : "disabled"} title="${esc(b.texte)}">${banDebl.has(b.id) ? "" : "🔒 "}${esc(b.nom)}</button>`).join("")}</div>
      ${banInfo.choisie ? `<button class="cas-lien" data-ban="" style="margin-top:8px">Choix automatique (la plus rare)</button>` : ""}
      <h5 class="titre">COULEUR DU PSEUDO</h5>
      ${debl.length ? `<div class="coul-grille">${P.COULEURS.map(c => { const ok = debl.includes(c.id), on = ok && (c.id === "blanc" ? aff === null : c.id === aff);
        return `<button class="coul-carte${on ? " on" : ""}${ok ? "" : " lock"}" ${ok ? `data-couleur="${esc(c.id)}"` : "disabled"}><span class="coul-nom">${c.id === "blanc" || !ok ? esc(nom) : P.htmlPseudo(nom, c.id)}</span><span class="coul-rang">${ok ? "" : "🔒 "}${esc(c.nom)}</span></button>`; }).join("")}</div>
        ${pseudo.choisie ? `<button class="cas-lien" data-couleur="" style="margin-top:8px">Choix automatique (la plus haute)</button>` : ""}`
      : `<p class="muet">Finis une saison classé pour débloquer la couleur de ton rang final (et celles des rangs en dessous).</p>`}
      <h5 class="titre">MES TITRES</h5>
      ${(d.titres || []).length ? `<div class="cas-tits">${d.titres.map(t => `<div class="cas-tit${t.id === d.equipe ? " on" : ""}">${P.badgeTitre(t, "m")}${t.id === d.equipe ? `<span class="cas-eq">Équipé</span>` : `<button data-titre="${esc(t.id)}">Équiper</button>`}</div>`).join("")}</div>
        ${d.equipe ? `<button class="cas-lien" data-titre="" style="margin-top:8px">N'afficher aucun titre</button>` : ""}`
      : `<p class="muet">Aucun titre pour le moment.</p>`}
      <div class="cas-msg ${casMsg.c}" id="cas-msg">${esc(casMsg.t)}</div>
      <p class="muet">Enregistré sur ton joueur : visible sur le site et au prochain lobby.</p></div>`;
    if (casInst) { try { casInst.detruire(); } catch (e) { /* deja detruite */ } casInst = null; }
    const zone = document.getElementById("cas-ban");
    if (zone && banAff) {
      try {
        casInst = await B.monter(zone, banAff, { pseudo: nom, titre: titre ? titre.nom : "", rang: null, couleur: "#C51111", fixe: FIXE });
        const ps = zone.querySelector(".sb1-pseudo"), tt = zone.querySelector(".sb1-titre");
        if (ps && aff) P.habiller(ps, nom, aff);
        if (tt && titre) { tt.classList.add("sb1-titre-badge"); tt.innerHTML = P.badgeTitre(titre, "m"); }
      } catch (e) { console.warn("banniere casier", e && e.message); }
    }
    const action = async (fn, ok) => {
      main.querySelectorAll("button").forEach(b => { b.disabled = true; });
      try { await fn(); msg(ok, "ok"); envoyer({ type: "casier-change" }); } catch (e) { msg(e.message || "Erreur.", "err"); }
      vueCasier();
    };
    main.querySelectorAll("[data-couleur]").forEach(b => b.addEventListener("click", () => action(() => APP.equiperCouleur(b.dataset.couleur || null), b.dataset.couleur ? "Couleur choisie." : "Choix automatique.")));
    main.querySelectorAll("[data-titre]").forEach(b => b.addEventListener("click", () => action(() => APP.equiper(b.dataset.titre || null), b.dataset.titre ? "Titre équipé." : "Aucun titre affiché.")));
    main.querySelectorAll("[data-ban]").forEach(b => b.addEventListener("click", () => action(() => APP.equiperBanniere(b.dataset.ban || null), b.dataset.ban ? "Bannière choisie." : "Choix automatique.")));
    document.getElementById("cas-delier").addEventListener("click", async () => { try { await APP.delier(); } catch (e) { /* oublie quand meme */ } msg(""); vueLier(); envoyer({ type: "casier-change" }); });
  }

  /* ================================================================ accueil */
  function vueAccueil() {
    document.body.classList.add("acc-page");
    // personnages de la banniere Trilogie du froid (video bannieres/images/legendaire-trilogie.mp4, 1618 x 932)
    const SKINS = [["Bonhomme de neige", "Coéquipier", "#9FDBFF", 400, 560, 190, 330], ["Souffle polaire", "Imposteur", "#C9F6FF", 815, 520, 270, 330], ["Yéti", "Solo", "#B57CFF", 1220, 560, 230, 320]];
    main.innerHTML = `<div class="acc"><div class="aur"></div><div class="bloc"><span class="s1 titre">SAISON 1</span>
      <h1 class="titre">Bienvenue dans le <em>Grand Froid</em></h1><p>Du 1er au 31 janvier · trois nouveaux rôles t'attendent</p>
      <div class="skins">${SKINS.map(s => `<div class="skin" style="--c:${s[2]}"><div class="vue"></div><b class="titre">${esc(s[0])}</b><small>${esc(s[1])}</small></div>`).join("")}</div>
      <button class="acc-bt" id="acc-ok">ENTRER</button></div></div>`;
    main.querySelectorAll(".vue").forEach((v, i) => {
      const [, , , x, y, w, h] = SKINS[i], k = Math.min(210 / (w * 1.25), 250 / (h * 1.25));
      const vid = document.createElement("video");
      vid.src = "bannieres/images/legendaire-trilogie.mp4"; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.autoplay = !CALME;
      vid.style.width = 1618 * k + "px"; vid.style.left = (105 - x * k) + "px"; vid.style.top = (146 - y * k) + "px";
      if (CALME) vid.addEventListener("loadeddata", () => { vid.currentTime = 2; }, { once: true });
      v.append(vid); if (!CALME) vid.play().catch(() => {});
    });
    document.getElementById("acc-ok").addEventListener("click", () => envoyer({ type: "accueil-fini" }));
  }

  if (VUE === "casier") vueCasier();
  else if (VUE === "accueil") vueAccueil();
  else vueTop();
})();
