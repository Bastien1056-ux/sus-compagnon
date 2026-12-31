/*
 * Sus Compagnon - PSEUDOS ET TITRES (1.0, saison 1 « Grand Froid » ; maquettes validees par l'utilisateur le 27/12/2026 :
 * maquettes/pseudos-titres.html (jeu) et maquettes/titres-site.html (site)).
 * Meme fichier pour le site (compagnon/pseudos.js) et le serveur (_shared/pseudos.js) : globalThis.SusPseudos.
 * Copie : node outils/synchro.mjs
 *
 *  - COULEUR DU PSEUDO : une par rang Ranked. On debloque la couleur du rang FINAL de chaque saison TERMINEE
 *    (joueur classe), et celles des rangs en dessous ; c'est garde pour toujours. Les mois de beta comptent.
 *    Le joueur choisit sa couleur parmi celles debloquees (sinon : la plus haute). « Blanc » = pas de couleur.
 *  - EN JEU (SusMod 1.0) : memes couleurs, degrade = une couleur par lettre, gras, espacement, surlignage (Maitre et plus).
 *    Le serveur envoie une description courte ("spec") ; c'est le mod qui fabrique le texte enrichi.
 *  - SUR LE SITE : memes couleurs, SANS surlignage ; Maitre / Grand Maitre / Sus Legende semi-animes (classes fx-*,
 *    CSS dans style.css, eclairs et givre de Sus Legende dans pseudos-fx.js).
 *  - TITRES : couleurs selon leur origine (succes, saison, evenement, beta, admin) ; sur le site, badge avec icone
 *    et effet selon la rarete.
 */
(function (root) {
  "use strict";

  /* ------------------------------------------------------------------ couleurs de pseudo (ordre = du plus bas au plus haut) */
  // stops : degrade ; b : gras ; cs : espacement (em) ; mk : surlignage EN JEU (#RRGGBBAA) ; sz : taille en jeu (%) ; fx : effet du site
  const COULEURS = [
    { id: "blanc", rang: null, nom: "Blanc", stops: ["#FFFFFF"] },
    { id: "cuivre", rang: "Cuivre", nom: "Cuivre", stops: ["#E39A5C"] },
    { id: "bronze", rang: "Bronze", nom: "Bronze", stops: ["#EDB27A"], b: 1 },
    { id: "argent", rang: "Argent", nom: "Argent", stops: ["#FFFFFF", "#AEB9CB"], b: 1 },
    { id: "or", rang: "Or", nom: "Or", stops: ["#FFF0B0", "#F0CC6A", "#D49A2A"], b: 1 },
    { id: "platine", rang: "Platine", nom: "Platine", stops: ["#D6FFF8", "#5FE0D3", "#2BB3A6"], b: 1 },
    { id: "diamant", rang: "Diamant", nom: "Diamant", stops: ["#FFFFFF", "#9CC2FF", "#5B8CFF"], b: 1, cs: .04 },
    { id: "maitre", rang: "Maître", nom: "Maître", stops: ["#F1DBFF", "#C58BFF", "#8E4BEA"], b: 1, mk: "#B06BFF33", fx: "fx-maitre" },
    { id: "grand-maitre", rang: "Grand Maître", nom: "Grand Maître", stops: ["#FFD3D8", "#FF6B79", "#E0283E"], b: 1, mk: "#FF4D5E33", sz: 105, fx: "fx-gm" },
    { id: "sus-legende", rang: "Sus Légende", nom: "Sus Légende", stops: ["#FF6A82", "#E0284A", "#FF6A82"], b: 1, mk: "#7A0B2270", cs: .04, sz: 108, fx: "fx-sl" },
  ];
  const PAR_ID = new Map(COULEURS.map(c => [c.id, c]));
  const PAR_RANG = new Map(COULEURS.filter(c => c.rang).map(c => [c.rang, c]));
  const couleur = id => PAR_ID.get(id) || null;

  /**
   * uid -> ids des couleurs debloquees (du plus bas au plus haut, "blanc" toujours en premier), pour les joueurs classes
   * d'au moins une saison TERMINEE avant cleActuelle. classement = SusRanked.standings(...) ; R = SusRanked.
   * Saison terminee = toute cle plus ancienne que la cle actuelle, de type "saison" ou "mois" (les intersaisons ne comptent pas).
   */
  function debloquees(classement, cleActuelle, R) {
    const meilleur = new Map(); // uid -> index du plus haut rang final
    for (const cle of Object.keys(classement || {})) {
      if (!(cle < cleActuelle)) continue;
      const type = R.seasonInfo(cle).type;
      if (type !== "saison" && type !== "mois") continue;
      for (const l of classement[cle] || []) {
        if (!l || !l.classe || typeof l.uid !== "string") continue;
        const c = PAR_RANG.get(l.rang); if (!c) continue;
        const i = COULEURS.indexOf(c);
        if (i > (meilleur.get(l.uid) || 0)) meilleur.set(l.uid, i);
      }
    }
    const out = new Map();
    for (const [uid, i] of meilleur) out.set(uid, COULEURS.slice(0, i + 1).map(c => c.id));
    return out;
  }

  /** Couleur affichee : celle choisie si elle est debloquee, sinon la plus haute. null = pas de couleur (blanc ou rien de debloque). */
  function effective(ids, choisie) {
    if (!ids || !ids.length) return null;
    const id = choisie && ids.includes(choisie) ? choisie : ids[ids.length - 1];
    return id === "blanc" ? null : id;
  }

  /* ------------------------------------------------------------------ titres */
  // r : rarete du badge (epique, legendaire, saison, evenement, beta, admin) ; ic : icone ; c : couleurs (site et jeu) ;
  // jeu : style en jeu (sinon : degrade c en gras) ; mk : fond du badge legendaire ; grav : couleur gravee (plaques de saison)
  const TITRES = {
    "s1-maitre-du-grand-froid": { r: "legendaire", ic: "couronne", c: ["#FFF1C4", "#F2C14E", "#9FDBFF"], mk: "#132ED1", jeu: { b: 1, mk: "#132ED150", cs: .03 } },
    "champion-s1": { r: "saison", ic: "trophee", c: ["#FFF8DC", "#FFD36E", "#E0962A"], grav: "#3A2400", jeu: { stops: ["#FFF8DC", "#FFD36E", "#F0A93A"], b: 1, mk: "#FFD36E30" } },
    "vice-champion-s1": { r: "saison", ic: "medaille2", c: ["#F6FAFF", "#BFD6FF", "#6F93D6"], grav: "#0F2350", jeu: { stops: ["#F2F8FF", "#A9CCFF"], b: 1 } },
    "podium-s1": { r: "saison", ic: "medaille3", c: ["#FFFDE0", "#F6F06A", "#B8A21E"], grav: "#3A3300", jeu: { stops: ["#FFFBD6", "#F6F657"], b: 1 } },
    "s1-legende-de-l-himalaya": { r: "epique", ic: "pas", c: ["#FFFFFF", "#A9D8FF"] },
    "s1-vague-de-froid": { r: "epique", ic: "vent", c: ["#C9F6FF", "#3FC8FF"] },
    "s1-neige-dure": { r: "epique", ic: "bonhomme", c: ["#FFFFFF", "#BFD6EE"] },
    "s1-ca-caille": { r: "epique", ic: "thermo", c: ["#A6E4FF", "#5D8BFF"] },
    "s1-tueur-a-sang-froid": { r: "epique", ic: "dague", c: ["#FF4A5E", "#FF8A96", "#8FD8FF"] },
    "s1-oeil-de-lynx": { r: "epique", ic: "oeil", c: ["#FFE27A", "#8DF59E"] },
    "s1-flocon-unique": { r: "epique", ic: "flocon", c: ["#E6F3FF", "#C9A8FF"] },
    "s1-chasseur-de-yeti": { r: "epique", ic: "cible", c: ["#EAF2F8", "#FFA766"] },
    "s1-juge-des-neiges": { r: "epique", ic: "marteau", c: ["#FFFFFF", "#C39BFF"] },
    "s1-marathon-polaire": { r: "epique", ic: "drapeau", c: ["#9AF0FF", "#FFD36E"] },
    "beta-testeur": { r: "beta", ic: "beta", c: ["#9FF7D6", "#5FB8FF"], jeu: { b: 1, i: 1 } },
  };
  // titre inconnu (cree par un admin) : style « admin », dore comme les titres de la beta
  const DEFAUT = { r: "admin", ic: "etoile", c: ["#F8EBC4", "#D6B46E"], jeu: { stops: ["#F2DDA7"], b: 0 } };
  const RARETES = {
    epique: { nom: "Épique", couleur: "#B57CFF" }, legendaire: { nom: "Légendaire", couleur: "#F2C14E" }, saison: { nom: "Saison", couleur: "#FFD36E" },
    evenement: { nom: "Événement", couleur: "#FF9AD0" }, beta: { nom: "Bêta", couleur: "#7CF2C8" }, admin: { nom: "Titre", couleur: "#D6B46E" },
  };
  const styleTitre = id => TITRES[id] || DEFAUT;

  /* ------------------------------------------------------------------ description courte pour SusMod (spec) */
  // "#RRGGBB,#RRGGBB;b;i;cs=0.04;mk=#RRGGBBAA;sz=108" : couleurs, puis options. Le mod verifie chaque valeur.
  function spec(st) {
    const p = [st.stops.join(",")];
    if (st.b) p.push("b"); if (st.i) p.push("i");
    if (st.cs) p.push("cs=" + st.cs); if (st.mk) p.push("mk=" + st.mk); if (st.sz) p.push("sz=" + st.sz);
    return p.join(";");
  }
  const specCouleur = id => { const c = couleur(id); return c && id !== "blanc" ? spec(c) : ""; };
  function specTitre(id) {
    const t = styleTitre(id), j = t.jeu || {};
    return spec({ stops: j.stops || t.c, b: j.b === undefined ? 1 : j.b, i: j.i, cs: j.cs, mk: j.mk });
  }

  const api = { COULEURS, TITRES, RARETES, couleur, couleurDeRang: n => PAR_RANG.get(n) || null, debloquees, effective, styleTitre, specCouleur, specTitre };

  /* ------------------------------------------------------------------ site : HTML (seulement dans un navigateur) */
  if (typeof document !== "undefined") {
    const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    const degrade = c => c.stops.length === 1 ? `linear-gradient(${c.stops[0]},${c.stops[0]})` : `linear-gradient(90deg,${c.stops.join(",")})`;
    const REFLET = "linear-gradient(100deg,transparent 42%,rgba(255,246,247,.95) 50%,transparent 58%)";

    /** Fond (variables CSS) d'un pseudo du site : memes couleurs qu'en jeu, pas de surlignage. */
    function fondPseudo(id) {
      const c = couleur(id); if (!c || id === "blanc") return null;
      const g = degrade(c);
      return c.fx === "fx-gm" ? { pgi: `${REFLET},${g}`, pgs: "250% 100%,100% 100%", cs: c.cs || 0, fx: c.fx } : { pgi: g, pgs: "100% 100%", cs: c.cs || 0, fx: c.fx || "" };
    }
    /** Pseudo colore (site). id null / "blanc" = texte normal. */
    function htmlPseudo(nom, id) {
      const f = fondPseudo(id);
      if (!f) return esc(nom);
      return `<span class="ps-w"><span class="ps ${f.fx}" data-t="${esc(nom)}" style="--pgi:${f.pgi};--pgs:${f.pgs};--cs:${f.cs}">${esc(nom)}</span></span>`;
    }
    /** Habille un pseudo deja dans la page (bannieres de profil). */
    function habiller(el, nom, id) {
      const f = fondPseudo(id); if (!el || !f) return;
      el.classList.add("ps-ban"); if (f.fx) el.classList.add(f.fx);
      el.style.setProperty("--pgi", f.pgi); el.style.setProperty("--pgs", f.pgs); el.style.setProperty("--cs", f.cs);
      el.dataset.t = nom;
    }

    const I = {
      pas: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="15.5" rx="5" ry="6"/><circle cx="6.3" cy="7.6" r="1.7"/><circle cx="9.7" cy="4.6" r="1.7"/><circle cx="14.3" cy="4.6" r="1.7"/><circle cx="17.7" cy="7.6" r="1.7"/></svg>',
      vent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12.5h15a3 3 0 1 1-3 3"/><path d="M3 17h7"/></svg>',
      bonhomme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="6.5" r="3.6"/><circle cx="12" cy="16" r="5.6"/><path d="M6.5 12.5 3 10.5M17.5 12.5 21 10.5" stroke-linecap="round"/></svg>',
      thermo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 4.5a2 2 0 0 1 4 0v9.3a4.2 4.2 0 1 1-4 0z"/><path d="M12 10v6"/><path d="M18 5h3M18 9h2"/></svg>',
      dague: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 3.5 10 14l-2-2L18.5 1.5z" transform="translate(0 2)"/><path d="m6.5 12 5.5 5.5"/><path d="m8 16-4 4"/><path d="M19 15.5c0 1.4-1 2.5-2 2.5s-2-1.1-2-2.5 2-3.5 2-3.5 2 2.1 2 3.5z" fill="currentColor" stroke="none"/></svg>',
      oeil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',
      flocon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="m9 3.8 3 2.2 3-2.2M9 20.2l3-2.2 3 2.2"/></svg>',
      cible: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/></svg>',
      marteau: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10.5" y="2.5" width="6" height="10" rx="1.4" transform="rotate(45 13.5 7.5)"/><path d="M10.8 10.2 3.5 17.5l2 2 7.3-7.3"/><path d="M13 21.5h8"/></svg>',
      drapeau: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22V3"/><path d="M5 4h12l-2.5 4.5L17 13H5" fill="currentColor" fill-opacity=".35"/></svg>',
      couronne: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m2.5 8 5 4.2L12 4.5l4.5 7.7 5-4.2-2.2 11H4.7z"/><rect x="4.7" y="19.8" width="14.6" height="2" rx="1"/></svg>',
      trophee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 3.5h9v5.5a4.5 4.5 0 0 1-9 0z" fill="currentColor" fill-opacity=".3"/><path d="M7.5 5.5H4.5a3.2 3.2 0 0 0 3.4 4.2M16.5 5.5h3a3.2 3.2 0 0 1-3.4 4.2M12 13.5v4M8 21h8M9 17.5h6"/></svg>',
      medaille2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 2.5 12 8l4-5.5"/><circle cx="12" cy="15" r="6.5"/><text x="12" y="18.6" text-anchor="middle" font-family="Sora,sans-serif" font-weight="800" font-size="9.5" fill="currentColor" stroke="none">2</text></svg>',
      medaille3: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 2.5 12 8l4-5.5"/><circle cx="12" cy="15" r="6.5"/><text x="12" y="18.6" text-anchor="middle" font-family="Sora,sans-serif" font-weight="800" font-size="9.5" fill="currentColor" stroke="none">3</text></svg>',
      feu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 9V3M12 15v6M9 12H3M15 12h6M9.9 9.9 6 6M14.1 14.1 18 18M14.1 9.9 18 6M9.9 14.1 6 18"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
      beta: '<svg viewBox="0 0 24 24"><text x="12" y="18" text-anchor="middle" font-family="Sora,sans-serif" font-weight="800" font-size="17" font-style="italic" fill="currentColor">β</text></svg>',
      etoile: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5 14.6 9l6.9.5-5.3 4.4 1.7 6.7L12 17l-5.9 3.6 1.7-6.7L2.5 9.5 9.4 9z"/></svg>',
    };
    const CONFETTIS = ["#FF5AA8", "#FFF36A", "#5CFFE6", "#7C6BFF", "#FFE7A0"];

    /** Badge de titre (site). taille : "" (tableaux), "m" (profil), "l" (inventaire). t = { id, nom }. */
    function badgeTitre(t, taille) {
      if (!t || !t.nom) return "";
      const s = styleTitre(t.id), [c1, c2, c3 = c2] = s.c;
      let st = `--c1:${c1};--c2:${c2};--c3:${c3};--rd:${(Math.random() * 6).toFixed(2)}s;`;
      if (s.mk) st += `--mk:${s.mk};`; if (s.grav) st += `--grav:${s.grav};`;
      let deco = "";
      if (s.r === "legendaire") deco = [[12, 22], [46, 70], [78, 30], [92, 68]].map(([x, y], i) => `<i class="tb-eti" style="left:${x}%;top:${y}%;animation-delay:${(i * .7 + Math.random()).toFixed(2)}s"></i>`).join("");
      if (s.r === "evenement") deco = Array.from({ length: 9 }, (_, i) => `<i class="tb-conf" style="left:${(6 + i * 10.5 + Math.random() * 4).toFixed(1)}%;background:${CONFETTIS[i % CONFETTIS.length]};animation-duration:${(1.8 + Math.random() * 1.6).toFixed(2)}s;animation-delay:-${(Math.random() * 3).toFixed(2)}s"></i>`).join("");
      return `<span class="tb tb-${s.r}${taille ? " tb-" + taille : ""}" style="${st}" title="${esc(t.nom)}">${deco}<span class="tb-ic" aria-hidden="true">${I[s.ic] || I.etoile}</span><span class="tb-tx">${esc(t.nom)}</span></span>`;
    }

    /** Apercu « comme dans le lobby » (approximation du texte du jeu : une couleur par lettre, surlignage, taille du titre). */
    function apercuJeu(nom, idCouleur, titre) {
      const lettres = (txt, st) => { const l = [...txt], n = l.length; return l.map((ch, i) => ch === " " ? " " : `<span style="color:${couleurA(st.stops, n < 2 ? 0 : i / (n - 1))}">${esc(ch)}</span>`).join(""); };
      const bloc = (txt, st, extra) => {
        let css = `font-weight:${st.b ? 800 : 700};letter-spacing:${st.cs || 0}em;${st.i ? "font-style:italic;" : ""}${extra || ""}`;
        const mk = st.mk ? `<span class="aj-mk" style="background:${rgba(st.mk)}"></span>` : "";
        return `<span class="aj-b" style="${css}">${lettres(txt, st)}${mk}</span>`;
      };
      const c = couleur(idCouleur) && idCouleur !== "blanc" ? couleur(idCouleur) : { stops: ["#FFFFFF"] };
      let h = "";
      if (titre && titre.nom) {
        const t = styleTitre(titre.id), j = t.jeu || {}, L = [...titre.nom].length;
        h += bloc(titre.nom, { stops: j.stops || t.c, b: j.b === undefined ? 1 : j.b, i: j.i, cs: j.cs, mk: j.mk }, `font-size:${L <= 12 ? 72 : L <= 18 ? 64 : 58}%;`) + " ";
      }
      return h + bloc(nom, c, c.sz ? `font-size:${c.sz}%;` : "");
    }
    function couleurA(stops, t) {
      if (stops.length === 1) return stops[0];
      const s = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(s)), f = s - i;
      const a = hx(stops[i]), b = hx(stops[i + 1]);
      return "#" + a.map((v, k) => Math.round(v + (b[k] - v) * f).toString(16).padStart(2, "0")).join("");
    }
    const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
    const rgba = h => { const v = hx(h), a = h.length > 7 ? parseInt(h.substr(7, 2), 16) / 255 : 1; return `rgba(${v.join(",")},${a.toFixed(3)})`; };

    Object.assign(api, { htmlPseudo, habiller, badgeTitre, apercuJeu });
  }

  root.SusPseudos = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
