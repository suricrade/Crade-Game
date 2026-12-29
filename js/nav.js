// Navigation entre les écrans. Le menu est la racine ; le bouton retour du téléphone fonctionne partout.
let montrer = () => {};
export const brancher = (f) => { montrer = f; };
const profondeur = () => history.state?.p ?? 0;
export const nomVoulu = () => location.hash.slice(1);
export function aller(nom, infos = {}) {
  if (nom === 'menu') { if (profondeur()) return history.go(-profondeur() - (history.state?.couche ? 1 : 0)); history.replaceState(null, '', '#menu'); return montrer(); }
  history.pushState({ ...infos, p: profondeur() + 1 }, '', '#' + nom); montrer();
}
/** Passe à l'écran suivant sans garder l'actuel dans le retour. */
export function remplacer(nom, infos = {}) { history.replaceState({ ...infos, p: profondeur() }, '', '#' + nom); montrer(); }
/** Recule de n écrans puis ouvre celui-ci à la place. */
let ensuite = null, muet = 0, couche = null;
export function reculerVers(n, nom) { ensuite = nom; history.go(-n); }
/** Panneau par-dessus l'écran : le retour du téléphone le ferme. Renvoie la fonction de fermeture. */
export function ouvrirCouche(enlever) {
  history.pushState({ ...history.state, couche: true }, ''); couche = enlever;
  return () => { if (couche !== enlever) return; couche = null; muet++; enlever(); history.back(); };
}
export function surRetour() {
  if (muet) { muet--; return; }
  if (couche) { const c = couche; couche = null; c(); return; }
  if (ensuite) { const n = ensuite; ensuite = null; remplacer(n); return; }
  montrer();
}
export function retour() { if (profondeur()) history.back(); else { history.replaceState(null, '', '#menu'); montrer(); } }
