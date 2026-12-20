/*
 * Sus Compagnon - script de fond (service worker), chantier 2 (20/12/2026).
 * SEUL role : recevoir les notifications Web Push et les afficher, puis ouvrir le site au clic.
 * Volontairement AUCUN gestionnaire "fetch" : rien n'est mis en cache, toutes les requetes (API, connexion, retour de
 * Discord avec ?code=...) vont au reseau comme si ce script n'existait pas.
 */
"use strict";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

/** Adresse a ouvrir : toujours une page du site (jamais une adresse exterieure). */
function adresseSure(url) {
  try {
    const u = new URL(url || "./", self.registration.scope);
    return u.href.startsWith(self.registration.scope) ? u.href : self.registration.scope;
  } catch (e) { return self.registration.scope; }
}

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { texte: e.data ? e.data.text() : "" }; }
  const titre = String(d.titre || "Sus Compagnon").slice(0, 80);
  e.waitUntil(self.registration.showNotification(titre, {
    body: String(d.texte || "").slice(0, 240),
    icon: "icones/icone-192.png",
    badge: "icones/badge-96.png",
    tag: d.tag ? String(d.tag).slice(0, 60) : undefined,
    renotify: !!d.tag,
    lang: "fr",
    data: { url: adresseSure(d.url) },
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = adresseSure(e.notification.data && e.notification.data.url);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(fenetres => {
    for (const f of fenetres) {
      if (f.url.startsWith(self.registration.scope) && "focus" in f) {
        return f.focus().then(c => (c && "navigate" in c ? c.navigate(url) : c)).catch(() => self.clients.openWindow(url));
      }
    }
    return self.clients.openWindow(url);
  }));
});
