// Sauvegarde sur le téléphone. À l'étape en ligne, Firebase viendra se brancher ici.
import { REGLAGES } from './reglages.js';
import { normaliser, palmaresNeuf } from './moteur.js';
const lire = (cle) => { try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; } };
const ecrire = (cle, v) => { try { v == null ? localStorage.removeItem(cle) : localStorage.setItem(cle, JSON.stringify(v)); return true; } catch { return false; } };

/* Profil */
const CLE = 'suricrade.profil';
let profil = null;
export const lireProfil = () => (profil ??= lire(CLE));
/** Renvoie false si le téléphone a refusé d'enregistrer. */
export function ecrireProfil(p) { const ok = ecrire(CLE, p); if (ok) profil = p; return ok; }

/* Partie en cours */
export const lirePartie = () => { const s = deplier(lire('crade.partie')); return s?.v === 4 ? s : null; }; // ancienne version : on repart de zéro
export const ecrirePartie = (s) => ecrire('crade.partie', s && plier(s));
/** Chaque photo n'est rangée qu'une fois : les alter ego partagent celle du joueur. */
function plier(s) {
  const photos = [], jeu = JSON.stringify(s, (_, v) => { if (typeof v !== 'string' || !v.startsWith('data:image')) return v; let i = photos.indexOf(v); if (i < 0) i = photos.push(v) - 1; return `photo:${i}`; });
  return { v: s.v, photos, jeu };
}
function deplier(x) { try { return x?.jeu ? JSON.parse(x.jeu, (_, v) => (typeof v === 'string' && /^photo:\d+$/.test(v) ? x.photos[+v.slice(6)] : v)) : x; } catch { return null; } }

/* Carrière des personnages des bots : cadres, titres et palmarès évoluent d'une partie à l'autre */
let carrieres = null;
export const lireCarrieres = () => (carrieres ??= lire('crade.carrieres') ?? {});
export function garderCarrieres(cartes) {
  lireCarrieres();
  for (const { perso, cadre, titres, palmares, rencontres } of cartes) { if (carrieres[perso]?.cadre !== cadre) delete carrieres[perso]; carrieres[perso] = structuredClone({ cadre, titres, palmares, rencontres }); }
  // Trop de légendes tue la légende : au-delà du quota, la plus ancienne repart de zéro.
  for (const [cadre, max] of Object.entries(REGLAGES.solo.legendes)) {
    const l = Object.entries(carrieres).filter(([, c]) => c.cadre === cadre);
    for (const [id, c] of l.slice(0, Math.max(0, l.length - max))) carrieres[id] = { cadre: 'normal', titres: [], palmares: palmaresNeuf(), rencontres: c.rencontres };
  }
  ecrire('crade.carrieres', carrieres);
}

/* Petits réglages et mémoire : joueurs de la soirée, étage de la tour, son */
export const lireReglage = (nom, defaut) => lire('crade.' + nom) ?? defaut;
export const garderReglage = (nom, v) => ecrire('crade.' + nom, v);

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
    tout.forEach((c) => cartes.set(c.id, normaliser(c)));
    navigator.storage?.persist?.().catch(() => {});
  } catch { base = null; }
}
export const collection = () => [...cartes.values()].sort((a, b) => b.creee - a.creee);
export const carteParId = (id) => cartes.get(id);
const ecrireCarte = (c) => new Promise((ok, non) => {
  const t = base.transaction('cartes', 'readwrite'); t.objectStore('cartes').put(c);
  t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error);
});
export async function supprimerCarte(id) {
  cartes.delete(id);
  const efface = () => new Promise((ok, non) => { const t = base.transaction('cartes', 'readwrite'); t.objectStore('cartes').delete(id); t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error); });
  try { await efface(); } catch { try { base = await ouvrirBase(); await efface(); } catch {} }
}
/** Renvoie false si la carte n'a pas pu être enregistrée. */
export async function garderCarte(c) {
  try { await ecrireCarte(c); } catch {
    try { base = await ouvrirBase(); await ecrireCarte(c); } catch { return false; } // iOS peut couper la base en arrière-plan : on la rouvre
  }
  cartes.set(c.id, c); return true;
}
