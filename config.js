// Adresse de l'API de Sus Launcher (fonctions Supabase). Vide = aucune donnee chargee.
// A remplir au deploiement : "https://<projet>.supabase.co/functions/v1"
window.SUS_CONFIG = {
  api: "https://xwmxlxntelkjiwmcwlid.supabase.co/functions/v1",
  // Comptes joueurs (phase 3) : Supabase Auth. "cleAuth" est la cle PUBLIQUE ("publishable") du projet, faite pour
  // etre dans une page web : elle ne donne acces a aucune donnee (base fermee, tout passe par notre API).
  // Interrupteur : false = bouton "Se connecter" affiche "bientot". Passer a true quand Discord, l'envoi des e-mails
  // et la page vie privee (adresse de contact) sont prets (outils/preparer-site.mjs le verifie).
  comptes: false,
  auth: "https://xwmxlxntelkjiwmcwlid.supabase.co/auth/v1",
  cleAuth: "sb_publishable_4qISTDu9D5Msrae4UQos1Q_P6VGm0KX",
  // Notifications Web Push (chantier 2) : cle PUBLIQUE VAPID du serveur (la cle privee est un secret Supabase).
  vapid: "BO1TiQt9P2OhXr6gMPm7_FOMDF75qDl0tnrbUCKKj355t2CkZVn1WCrvs6L5YtnKtBFXiQel6AqgtcYGdo-g0w8",
};
