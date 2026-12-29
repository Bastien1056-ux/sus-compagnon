/*
 * Sus Compagnon - sondage des roles du Ranked (21/12/2026, demande du host). Charge apres config.js, avant app.js.
 * Pose window.SusSondage :
 *   render(main, opts)    page "Sondage" ; opts.aide(nom) = description du role dans le guide du site (ou ""),
 *                         opts.go(page) = ouvrir une autre page du site (lien vers le guide des roles)
 *   homeCard(el, ouvrir)  encart de l'accueil (vote en cours, ou resultats une fois fini)
 * Ouvert a tout le monde (decision du host) : ce navigateur garde un identifiant aleatoire (localStorage "sus-sondage"),
 * envoye dans le corps des requetes a la fonction "sondage" de l'API ; le serveur ne garde que son empreinte.
 * Resultats caches jusqu'a la fin du sondage (decision du host). Roles et date de fin : donnes par l'API.
 */
(function () {
  "use strict";
  const API = ((window.SUS_CONFIG || {}).api || "").replace(/\/+$/, "");
  const CLE = "sus-sondage";
  const COULEURS = { crew: "#3dbe8b", neutral: "#b8bed0", solo: "#ffa31a", imp: "#c42a4e" }; // = couleurs des roles du site
  const CAMPS = [["crew", "Coéquipiers"], ["neutral", "Neutre"], ["solo", "Solos"], ["imp", "Imposteurs"]];
  const Q = {
    prefere: { court: "Préféré", couleur: "#D6B46E", icone: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>` },
    deteste: { court: "Moins aimé", couleur: "#ff4d5e", icone: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>` },
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pct = (n, t) => t ? Math.round(100 * n / t) : 0;

  // ------------------------------------------------------------ identifiant de ce navigateur
  let memo = "";
  function votant() {
    const nouveau = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");
    try {
      let v = localStorage.getItem(CLE);
      if (!/^[0-9a-f]{32}$/.test(v || "")) { v = nouveau(); localStorage.setItem(CLE, v); }
      return v;
    } catch (e) { return memo || (memo = nouveau()); } // stockage bloque : vote valable tant que la page reste ouverte
  }

  // ------------------------------------------------------------ API
  async function appel(action, data) {
    const r = await fetch(API + "/sondage", {
      method: "POST", cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.assign({ action, votant: votant() }, data || {})),
    });
    let d = null;
    try { d = await r.json(); } catch (e) { /* reponse vide */ }
    if (!r.ok) throw new Error(d && d.erreur ? d.erreur : "le serveur a répondu " + r.status);
    return d;
  }
  let etat = null, etatT = 0, enCours = null;
  function charger(force) {
    const perime = etat && etat.ouvert && Date.now() >= Date.parse(etat.sondage.fin); // la fin vient de passer : resultats
    if (!force && !perime && etat && Date.now() - etatT < 60000) return Promise.resolve(etat);
    if (!enCours) enCours = appel("etat").then(d => { etat = d; etatT = Date.now(); return d; }).finally(() => { enCours = null; });
    return enCours;
  }

  // ------------------------------------------------------------ textes
  const roleDe = (d, id) => d.sondage.roles.find(r => r.id === id) || null;
  const nomDe = (d, id) => { const r = roleDe(d, id); return r ? r.nom : "–"; };
  function resteTexte(fin) {
    const ms = Date.parse(fin) - Date.now();
    if (ms <= 0) return "Sondage terminé";
    if (ms <= 86400000) return "Dernier jour pour voter";
    const j = Math.ceil(ms / 86400000);
    return `Encore ${j} jours pour voter`;
  }
  // 29/12/2026 : compte a rebours en direct (HH:MM:SS) ; a zero, la page/l'encart se rechargent sur les resultats
  const deux = n => String(n).padStart(2, "0");
  function rebours(fin) {
    const ms = Math.max(0, Date.parse(fin) - Date.now()), s = Math.floor(ms / 1000);
    const j = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return (j ? j + " j " : "") + `${deux(h)}:${deux(m)}:${deux(s % 60)}`;
  }
  const reboursHtml = d => `<div class="sdg-cd" role="timer" aria-live="off"><span>Fin du vote dans</span><b data-sdg-cd="${esc(d.sondage.fin)}">${rebours(d.sondage.fin)}</b></div>`;
  let tic = null, finie = null;
  function lancerRebours(aZero) {
    finie = aZero;
    if (tic) return;
    tic = setInterval(() => {
      const els = document.querySelectorAll("[data-sdg-cd]");
      if (!els.length) { clearInterval(tic); tic = null; return; }
      let fini = false;
      els.forEach(e => { e.textContent = rebours(e.dataset.sdgCd); if (Date.parse(e.dataset.sdgCd) <= Date.now()) fini = true; });
      if (fini) { clearInterval(tic); tic = null; const f = finie; finie = null; setTimeout(() => f && f(), 1500); }
    }, 1000);
  }
  const quand = iso => { const t = new Date(iso); return isNaN(t) ? "" : t.toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) + " à " + t.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); };
  // 25/12/2026 : jusqu'a 3 voix (2 preferes + 1 moins aime, ou l'inverse) : colonnes prefere / prefere2, deteste / deteste2
  const voixDe = (v, q) => v ? [v[q], v[q + "2"]].filter(Boolean) : [];
  function monVoteTexte(d, v) {
    const bouts = q => voixDe(v, q).map(id => `<span class="sdg-mine" style="--qc:${Q[q].couleur}">${Q[q].icone}${esc(nomDe(d, id))}</span>`);
    return [...bouts("prefere"), ...bouts("deteste")].join("");
  }

  // ------------------------------------------------------------ page : vote en cours
  function grille(d, q, choix, aide) {
    const autre = q === "prefere" ? "deteste" : "prefere";
    return CAMPS.map(([camp, titre]) => {
      const roles = d.sondage.roles.filter(r => r.camp === camp);
      if (!roles.length) return "";
      return `<div class="sdg-camp"><div class="sdg-camp-t" style="color:${COULEURS[camp]}">${esc(titre)}</div><div class="sdg-roles">
        ${roles.map(r => {
          const on = choix[q].includes(r.id), ailleurs = choix[autre].includes(r.id);
          const desc = aide ? aide(r.nom) : "";
          const tip = (ailleurs ? (autre === "prefere" ? "Déjà choisi comme ton rôle préféré. " : "Déjà choisi comme le rôle que tu aimes le moins. ") : "") + desc;
          return `<button type="button" class="sdg-role${on ? " on" : ""}${ailleurs ? " ailleurs" : ""}" data-q="${q}" data-role="${esc(r.id)}" aria-pressed="${on}" style="--rc:${COULEURS[r.camp]}"${tip ? ` title="${esc(tip)}"` : ""}>
            <i></i><b>${esc(r.nom)}</b><small>${esc(r.prereglages.split("").join(" · "))}</small></button>`;
        }).join("")}</div></div>`;
    }).join("");
  }

  function renderVote(main, d, opts) {
    const aide = opts.aide;
    const choix = { prefere: voixDe(d.monVote, "prefere"), deteste: voixDe(d.monVote, "deteste") };
    const nb = d.sondage.roles.length;
    main.innerHTML = `<div class="sdg">
      <section class="card sdg-intro">
        <div class="kicker">${esc(resteTexte(d.sondage.fin))} · jusqu'au ${esc(d.sondage.finTexte)}</div>
        ${reboursHtml(d)}
        <p>Quel rôle du Ranked adores-tu, et lequel ne supportes-tu plus ? Les ${nb} rôles des préréglages A, B et C sont là (les lettres sous chaque rôle). Tu as jusqu'à <b>trois votes</b> : deux rôles préférés et un rôle que tu aimes le moins, ou l'inverse. Un vote par appareil, que tu peux changer jusqu'à la fin. Les résultats seront dévoilés à la fin du sondage.</p>
        <div class="sdg-status" id="sdg-status"></div>
      </section>
      ${["prefere", "deteste"].map(q => {
        const t = d.sondage.questions.find(x => x.id === q);
        return `<section class="card sdg-q" style="--qc:${Q[q].couleur}"><h2>${Q[q].icone}<span>${esc(t ? t.titre : q)} <small class="muted">(1 ou 2)</small></span><em id="sdg-pick-${q}"></em></h2>
          <div id="sdg-grid-${q}"></div></section>`;
      }).join("")}
      <div class="sdg-send"><span id="sdg-msg" class="muted"></span><button class="btn btn-gold" id="sdg-go">Envoyer mon vote</button></div>
      <p class="note-line">Tu ne connais pas un rôle ? Survole-le pour sa description, ou ouvre le <a href="#" data-go="guide">guide des rôles</a>.</p>
    </div>`;

    const root = main.querySelector(".sdg"), go = main.querySelector("#sdg-go"), msg = main.querySelector("#sdg-msg");
    const meme = (a, b) => a.length === b.length && a.every(x => b.includes(x));
    const pareil = () => d.monVote && meme(voixDe(d.monVote, "prefere"), choix.prefere) && meme(voixDe(d.monVote, "deteste"), choix.deteste);
    const total = () => choix.prefere.length + choix.deteste.length;
    function maj() {
      for (const q of ["prefere", "deteste"]) {
        main.querySelector("#sdg-grid-" + q).innerHTML = grille(d, q, choix, aide);
        main.querySelector("#sdg-pick-" + q).textContent = choix[q].map(id => nomDe(d, id)).join(" · ");
      }
      main.querySelector("#sdg-status").innerHTML = d.monVote
        ? `<span class="sdg-ok">Vote enregistré</span>${monVoteTexte(d, d.monVote)}<span class="muted small">${d.monVote.maj_le ? "le " + esc(quand(d.monVote.maj_le)) : ""}</span>`
        : `<span class="muted">Tu n'as pas encore voté depuis cet appareil.</span>`;
      go.disabled = !total() || pareil();
      go.textContent = d.monVote ? "Changer mon vote" : "Envoyer mon vote";
      if (!msg.dataset.garder) msg.textContent = !total() ? "Choisis tes rôles (jusqu'à trois votes)." : pareil() ? ""
        : total() < 3 ? `Encore ${3 - total()} vote${3 - total() > 1 ? "s" : ""} possible${3 - total() > 1 ? "s" : ""} (deux dans une liste, un dans l'autre).` : "";
    }
    root.addEventListener("click", e => { // sur .sdg (recree a chaque affichage), pas sur main : pas d'ecouteurs en double
      const b = e.target.closest(".sdg-role");
      if (!b) return;
      const q = b.dataset.q, autre = q === "prefere" ? "deteste" : "prefere", id = b.dataset.role;
      if (choix[q].includes(id)) choix[q] = choix[q].filter(x => x !== id); // re-cliquer enleve le choix
      else {
        choix[autre] = choix[autre].filter(x => x !== id);                     // un role ne peut pas etre dans les deux listes
        const max = choix[autre].length >= 2 ? 1 : 2;                            // 2 + 1 ou 1 + 2, jamais 2 + 2
        choix[q] = [...choix[q], id];
        while (choix[q].length > max) choix[q].shift();                         // trop de choix : le plus ancien s'en va
      }
      delete msg.dataset.garder;
      maj();
    });
    go.addEventListener("click", async () => {
      go.disabled = true; msg.dataset.garder = "1"; msg.className = "muted"; msg.textContent = "Envoi…";
      try {
        const r = await appel("voter", { prefere: choix.prefere, deteste: choix.deteste });
        d.monVote = r.monVote; etat = d; etatT = Date.now();
        msg.className = "sdg-ok"; msg.textContent = "Merci, ton vote est enregistré !";
      } catch (err) {
        msg.className = "sdg-err"; msg.textContent = err.message;
      }
      maj();
    });
    main.querySelectorAll("[data-go]").forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); if (opts.go) opts.go(a.dataset.go); }));
    maj();
  }

  // ------------------------------------------------------------ page : resultats (sondage fini)
  function classement(d, q) {
    const res = d.resultats, total = res.reponses[q];
    const lignes = d.sondage.roles.map(r => ({ r, n: res[q][r.id] || 0 })).sort((a, b) => b.n - a.n || a.r.nom.localeCompare(b.r.nom, "fr"));
    let rang = 0, prec = null;
    lignes.forEach((l, i) => { if (l.n !== prec) { rang = i + 1; prec = l.n; } l.rang = rang; });
    // 29/12/2026 (host) : on ne montre que le podium (3 premiers, ex aequo du 3e compris, roles sans voix exclus)
    const podium = lignes.filter(l => l.rang <= 3 && l.n > 0);
    if (!podium.length) return `<div class="muted">Aucune voix.</div>`;
    return podium.map(l => {
      const rang = l.rang;
      const p = pct(l.n, total);
      return `<div class="sdg-line${rang <= 3 && l.n ? " top" : ""}">
        <span class="sdg-rk">${rang}</span>
        <div class="sdg-line-main"><div><span style="color:${COULEURS[l.r.camp]}">${esc(l.r.nom)}</span><span class="muted">${l.n} voix · ${p} %</span></div>
        <div class="bar"><i style="width:${p}%;background:${Q[q].couleur}"></i></div></div></div>`;
    }).join("");
  }
  function renderResultats(main, d) {
    const res = d.resultats;
    main.innerHTML = `<div class="sdg">
      <section class="card sdg-intro">
        <div class="kicker">Sondage terminé le ${esc(d.sondage.finTexte.replace(" inclus", ""))}</div>
        <p>Merci aux <b>${res.votants}</b> votant${res.votants > 1 ? "s" : ""} ! Voici le top 3 des rôles du Ranked que vous aimez le plus… et le moins.</p>
        ${d.monVote ? `<div class="sdg-status"><span class="muted">Ton vote :</span>${monVoteTexte(d, d.monVote)}</div>` : ""}
      </section>
      <section class="card sdg-suite">
        <div class="kicker">Ce qui change pour la Saison 1 · Grand Froid</div>
        <div class="sdg-suite-l" style="--qc:${Q.prefere.couleur}">${Q.prefere.icone}<p><b>Pingouin</b>, <b>Joueur de flûte</b> et <b>Cupidon</b> reviennent la saison prochaine.</p></div>
        <div class="sdg-suite-l" style="--qc:${Q.deteste.couleur}">${Q.deteste.icone}<p>Le <b>Parieur</b> est retiré du Ranked, et le <b>Tango</b> sera très rare.</p></div>
      </section>
      <div class="sdg-res">
        ${["prefere", "deteste"].map(q => {
          const t = d.sondage.questions.find(x => x.id === q);
          const titre = q === "prefere" ? "Les 3 rôles les plus aimés" : "Les 3 rôles les moins aimés";
          return `<section class="card sdg-q" style="--qc:${Q[q].couleur}"><h2>${Q[q].icone}<span>${titre}</span></h2>
            <div class="muted small" style="margin:-4px 0 12px">${res.reponses[q]} réponse${res.reponses[q] > 1 ? "s" : ""}</div>${classement(d, q)}</section>`;
        }).join("")}
      </div>
    </div>`;
  }

  // ------------------------------------------------------------ points d'entree
  function render(main, opts) {
    opts = opts || {};
    main.innerHTML = `<div class="empty">Chargement du sondage…</div>`;
    charger(true).then(d => {
      if (d.ouvert) { renderVote(main, d, opts); lancerRebours(() => { if (document.body.contains(main) && main.querySelector(".sdg")) render(main, opts); }); }
      else renderResultats(main, d);
    }).catch(err => { main.innerHTML = `<div class="empty">Sondage indisponible : ${esc(err.message)}</div>`; });
  }

  function homeCard(el, ouvrir) {
    if (!el || !API) return;
    charger(false).then(d => {
      if (!document.body.contains(el)) return;
      if (d.ouvert) {
        el.innerHTML = `<section class="card sdg-home"><div class="kicker">Sondage · jusqu'au ${esc(d.sondage.finTexte)}</div>
          <h2>Ton rôle préféré du Ranked ?</h2>
          <p class="muted">Et celui que tu aimes le moins. ${d.sondage.roles.length} rôles, jusqu'à trois votes par appareil.</p>
          ${reboursHtml(d)}
          ${d.monVote ? `<div class="sdg-status">${monVoteTexte(d, d.monVote)}</div>` : ""}
          <button class="btn btn-gold" id="sdg-home-go">${d.monVote ? "Changer mon vote" : "Voter"}</button></section>`;
      } else {
        const top = q => { const ids = Object.keys(d.resultats[q]).sort((a, b) => d.resultats[q][b] - d.resultats[q][a]); return ids.length && d.resultats[q][ids[0]] ? nomDe(d, ids[0]) : "–"; };
        el.innerHTML = `<section class="card sdg-home"><div class="kicker">Résultats du sondage</div>
          <h2>Les rôles du Ranked</h2>
          <div class="sdg-status"><span class="sdg-mine" style="--qc:${Q.prefere.couleur}">${Q.prefere.icone}${esc(top("prefere"))}</span><span class="sdg-mine" style="--qc:${Q.deteste.couleur}">${Q.deteste.icone}${esc(top("deteste"))}</span></div>
          <button class="btn btn-ghost" id="sdg-home-go">Voir les résultats</button></section>`;
      }
      el.querySelector("#sdg-home-go").addEventListener("click", () => ouvrir());
      if (d.ouvert && !document.querySelector(".sdg")) lancerRebours(() => homeCard(el, ouvrir));
    }).catch(() => { el.innerHTML = ""; });
  }

  window.SusSondage = { render, homeCard };
})();
