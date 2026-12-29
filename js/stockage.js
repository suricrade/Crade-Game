// Sauvegarde. Étape 1 : sur le téléphone. Étape 3 : Firebase viendra se brancher ici.
const CLE = 'suricrade.profil';
let memoire = null;
export function lireProfil() {
  if (memoire) return memoire;
  try { memoire = JSON.parse(localStorage.getItem(CLE)); } catch { /* stockage indisponible */ }
  return memoire;
}
/** Renvoie false si le téléphone a refusé d'enregistrer. */
export function ecrireProfil(profil) {
  try { localStorage.setItem(CLE, JSON.stringify(profil)); memoire = profil; return true; } catch { return false; }
}
