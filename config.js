// Adresse de l'API de Sus Launcher (fonctions Supabase). Vide = aucune donnee chargee.
// A remplir au deploiement : "https://<projet>.supabase.co/functions/v1"
window.SUS_CONFIG = {
  api: "https://xwmxlxntelkjiwmcwlid.supabase.co/functions/v1",
  // Comptes joueurs (Supabase Auth, Discord / e-mail) abandonnes le 21/12/2026 (refus des moderateurs) : la liaison
  // passe par un code recu en jeu (appareil.js, fonction appareil de l'API). Plus de cle Auth ici.
  // Notifications Web Push (chantier 2) : cle PUBLIQUE VAPID du serveur (la cle privee est un secret Supabase).
  vapid: "BO1TiQt9P2OhXr6gMPm7_FOMDF75qDl0tnrbUCKKj355t2CkZVn1WCrvs6L5YtnKtBFXiQel6AqgtcYGdo-g0w8",
};
