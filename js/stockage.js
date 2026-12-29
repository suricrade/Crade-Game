// Sauvegarde sur le téléphone. À l'étape en ligne, Firebase viendra se brancher ici.
const lire = (cle) => { try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; } };
const ecrire = (cle, v) => { try { v == null ? localStorage.removeItem(cle) : localStorage.setItem(cle, JSON.stringify(v)); return true; } catch { return false; } };

/* Profil */
const CLE = 'suricrade.profil';
let profil = null;
export const lireProfil = () => (profil ??= lire(CLE));
/** Renvoie false si le téléphone a refusé d'enregistrer. */
export function ecrireProfil(p) { const ok = ecrire(CLE, p); if (ok) profil = p; return ok; }

/* Partie en cours */
export const lirePartie = () => lire('crade.partie');
export const ecrirePartie = (s) => ecrire('crade.partie', s);

/* Collection : IndexedDB (assez de place pour les photos), avec copie en mémoire */
let base = null; const cartes = new Map();
const ouvrirBase = () => new Promise((ok, non) => {
  const r = indexedDB.open('crade', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('cartes', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error);
});
export async function ouvrirCollection() {
  try {
    base = await ouvrirBase();
    const tout = await new Promise((ok, non) => { const r = base.transaction('cartes').objectStore('cartes').getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
    tout.forEach((c) => cartes.set(c.id, c));
    navigator.storage?.persist?.().catch(() => {});
  } catch { base = null; }
}
export const collection = () => [...cartes.values()].sort((a, b) => b.creee - a.creee);
export const carteParId = (id) => cartes.get(id);
const ecrireCarte = (c) => new Promise((ok, non) => {
  const t = base.transaction('cartes', 'readwrite'); t.objectStore('cartes').put(c);
  t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error);
});
/** Renvoie false si la carte n'a pas pu être enregistrée. */
export async function garderCarte(c) {
  try { await ecrireCarte(c); } catch {
    try { base = await ouvrirBase(); await ecrireCarte(c); } catch { return false; } // iOS peut couper la base en arrière-plan : on la rouvre
  }
  cartes.set(c.id, c); return true;
}
