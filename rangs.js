/*
 * Sus Compagnon - emblemes des rangs Ranked (SVG dessines a la main, aucun dessin d'Innersloth).
 * Une meme famille pour les 9 paliers : un hexagone metallique avec une visiere en verre au centre.
 * Les ornements s'enrichissent en montant : ailerons, crete, ailes, cristal, couronne, rayons.
 * Sus Legende : visiere rouge "imposteur".
 *
 * Usage : SusRangs.installer() une fois (ajoute les symboles SVG a la page),
 *         puis SusRangs.icone("Or", 32) renvoie le HTML d'un embleme de 32 px.
 */
(function (root) {
  "use strict";

  // couleur claire, couleur de base, couleur sombre, couleur du texte
  const PALIERS = [
    { nom: "Cuivre", id: "cuivre", c: ["#F0B583", "#B87333", "#5E3317"], texte: "#D79A66" },
    { nom: "Bronze", id: "bronze", c: ["#F6CD9B", "#C98B52", "#6E4420"], texte: "#E0A872" },
    { nom: "Argent", id: "argent", c: ["#FFFFFF", "#BFC8D6", "#5F6878"], texte: "#D3DAE6" },
    { nom: "Or", id: "or", c: ["#FFF3C4", "#E3BC52", "#80601A"], texte: "#F0CC6A" },
    { nom: "Platine", id: "platine", c: ["#D6FFF8", "#4FCFC2", "#17635E"], texte: "#5FE0D3" },
    { nom: "Diamant", id: "diamant", c: ["#E8F1FF", "#6FA4FF", "#22479B"], texte: "#86B4FF" },
    { nom: "Maître", id: "maitre", c: ["#F1DBFF", "#B06BFF", "#4E2290"], texte: "#C58BFF" },
    { nom: "Grand Maître", id: "grand-maitre", c: ["#FFD3D8", "#FF4D5E", "#7D1020"], texte: "#FF6B79" },
    { nom: "Sus Légende", id: "sus-legende", c: ["#FFF1C9", "#D9AE55", "#5A3E12"], texte: "#F2D08A", legende: true },
  ];

  const hex = (r, cx = 60, cy = 60) => [-90, -30, 30, 90, 150, 210]
    .map(a => { const t = a * Math.PI / 180; return (cx + r * Math.cos(t)).toFixed(2) + "," + (cy + r * Math.sin(t)).toFixed(2); }).join(" ");
  const miroir = pts => pts.split(" ").map(p => { const [x, y] = p.split(","); return (120 - +x) + "," + y; }).join(" ");

  function degrade(id, c, sens) {
    const [x2, y2] = sens === "h" ? ["1", "0"] : ["0", "1"];
    return `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">
      <stop offset="0" stop-color="${c[0]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`;
  }

  /** Le dessin d'un palier (niveau 0 a 8). */
  function dessin(p, n) {
    const k = p.id, corps = `url(#r-${k}-corps)`, orn = `url(#r-${k}-orn)`, sombre = p.c[2], clair = p.c[0];
    const contour = `stroke="${sombre}" stroke-width="1.6" stroke-linejoin="round"`;
    const parts = [];

    // rayons derriere (Sus Legende)
    if (p.legende) {
      for (let i = 0; i < 12; i++) {
        const a = i * 30;
        parts.push(`<path d="M60 60 L57 6 L63 6 Z" fill="url(#r-${k}-rayon)" transform="rotate(${a} 60 60)" opacity="${i % 2 ? .45 : .8}"/>`);
      }
    }
    // ailes (Platine et plus) : deux plumes par cote, trois a partir de Grand Maitre
    if (n >= 4) {
      const ailes = [`31,46 8,38 18,56 31,62`, `31,60 6,62 20,74 33,74`];
      if (n >= 7) ailes.unshift(`34,40 14,24 18,42 31,48`);
      for (const a of ailes) {
        parts.push(`<polygon points="${a}" fill="${orn}" ${contour}/>`);
        parts.push(`<polygon points="${miroir(a)}" fill="${orn}" ${contour}/>`);
      }
    }
    // ailerons (Argent et Or)
    if (n === 2 || n === 3) {
      const f = n === 2 ? `31,49 17,56 31,66` : `31,46 12,55 31,68`;
      parts.push(`<polygon points="${f}" fill="${orn}" ${contour}/>`, `<polygon points="${miroir(f)}" fill="${orn}" ${contour}/>`);
    }
    // pointe du bas (Platine et plus)
    if (n >= 4) parts.push(`<polygon points="50,88 60,${n >= 7 ? 112 : 104} 70,88" fill="${orn}" ${contour}/>`);

    // corps : hexagone metallique + biseau + plaque interieure
    parts.push(`<polygon points="${hex(35)}" fill="${corps}" ${contour}/>`);
    parts.push(`<polygon points="${hex(31.5)}" fill="none" stroke="${clair}" stroke-opacity=".55" stroke-width="1.2"/>`);
    parts.push(`<polygon points="${hex(25)}" fill="url(#r-${k}-plaque)" stroke="${sombre}" stroke-width="1.2"/>`);
    // reflet sur le haut du corps
    parts.push(`<polygon points="60,27.5 88,43.7 84.5,45.6 60,31.6 35.5,45.6 32,43.7" fill="#ffffff" opacity=".28"/>`);

    // crete (Or) / cristal (Diamant) / couronne (Maitre et plus)
    if (n === 3 || n === 4) parts.push(`<polygon points="52,29 60,${n === 3 ? 13 : 9} 68,29" fill="${orn}" ${contour}/>`);
    if (n === 5) {
      parts.push(`<polygon points="60,3 70,15 60,29 50,15" fill="${orn}" ${contour}/>`);
      parts.push(`<polygon points="60,3 64,15 60,29 56,15" fill="#ffffff" opacity=".35"/>`);
    }
    if (n >= 6) {
      const haut = n >= 8 ? 2 : 6;
      parts.push(`<path d="M42 31 L45 ${haut + 10} L53 22 L60 ${haut} L67 22 L75 ${haut + 10} L78 31 Z" fill="${orn}" ${contour}/>`);
      parts.push(`<circle cx="60" cy="${haut + 1}" r="2.6" fill="${clair}" stroke="${sombre}" stroke-width="1"/>`);
      if (n >= 7) parts.push(`<circle cx="45" cy="${haut + 10}" r="2" fill="${clair}"/><circle cx="75" cy="${haut + 10}" r="2" fill="${clair}"/>`);
    }
    // gemmes laterales (Diamant et plus)
    if (n >= 5) parts.push(`<polygon points="26,60 30,55 34,60 30,65" fill="${clair}" stroke="${sombre}" stroke-width="1"/><polygon points="94,60 90,55 86,60 90,65" fill="${clair}" stroke="${sombre}" stroke-width="1"/>`);

    // visiere en verre (bleue ; rouge pour Sus Legende)
    const v = p.legende ? "rouge" : "bleue";
    parts.push(`<rect x="42.5" y="51.5" width="35" height="17" rx="8.5" fill="url(#r-visiere-${v})" stroke="${p.legende ? "#5C0B14" : "#173B57"}" stroke-width="1.6"/>`);
    parts.push(`<rect x="47" y="54.5" width="14" height="4.2" rx="2.1" fill="#ffffff" opacity=".75"/>`);
    parts.push(`<rect x="64" y="55" width="4" height="3" rx="1.5" fill="#ffffff" opacity=".45"/>`);

    // etoiles (Grand Maitre : 1, Sus Legende : 3)
    if (n >= 7) {
      const etoile = (x, y, s) => `<path d="M${x} ${y - s} L${x + s * .3} ${y - s * .3} L${x + s} ${y} L${x + s * .3} ${y + s * .3} L${x} ${y + s} L${x - s * .3} ${y + s * .3} L${x - s} ${y} L${x - s * .3} ${y - s * .3} Z" fill="${clair}"/>`;
      parts.push(etoile(60, 80, 3.6));
      if (n >= 8) parts.push(etoile(49, 78, 2.6), etoile(71, 78, 2.6));
    }
    return parts.join("");
  }

  function sprite() {
    const defs = [
      degrade("r-visiere-bleue", ["#E4FAFF", "#7FCDEB", "#2B6890"]),
      degrade("r-visiere-rouge", ["#FFD9DD", "#FF4A5C", "#7A0E1C"]),
    ];
    const symbols = [];
    PALIERS.forEach((p, n) => {
      defs.push(degrade(`r-${p.id}-corps`, p.c));
      defs.push(degrade(`r-${p.id}-orn`, [p.c[0], p.c[1], p.c[2]]));
      defs.push(`<linearGradient id="r-${p.id}-plaque" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.c[2]}"/><stop offset="1" stop-color="#0B0C10"/></linearGradient>`);
      if (p.legende) defs.push(`<linearGradient id="r-${p.id}-rayon" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.c[1]}" stop-opacity="0"/><stop offset="1" stop-color="${p.c[0]}"/></linearGradient>`);
      symbols.push(`<symbol id="rang-${p.id}" viewBox="0 0 120 120">${dessin(p, n)}</symbol>`);
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs.join("")}</defs>${symbols.join("")}</svg>`;
  }

  let installe = false;
  function installer() {
    if (installe || typeof document === "undefined") return;
    document.body.insertAdjacentHTML("afterbegin", sprite());
    installe = true;
  }

  const parNom = nom => PALIERS.find(p => p.nom === nom) || PALIERS[0];

  function icone(nom, taille) {
    const p = parNom(nom), t = taille || 32;
    return `<svg class="rang-icone" width="${t}" height="${t}" viewBox="0 0 120 120" role="img" aria-label="${p.nom}"><use href="#rang-${p.id}"/></svg>`;
  }

  root.SusRangs = Object.freeze({ PALIERS, installer, icone, sprite, couleur: nom => parNom(nom).texte });
})(typeof globalThis !== "undefined" ? globalThis : this);
