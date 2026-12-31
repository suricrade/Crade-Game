// Liaison avec Firebase : salons, joueurs, gestes secrets. Chargé seulement quand on joue en ligne.
// La configuration est publique par nature : ce sont les règles (firestore.rules) qui protègent les données.
const CONFIG = { apiKey: 'AIzaSyCARCICoYZdj4x6RCVuNHBP3EEm0xc9WK0', authDomain: 'crade-game-6eae1.firebaseapp.com', projectId: 'crade-game-6eae1', storageBucket: 'crade-game-6eae1.firebasestorage.app', messagingSenderId: '953843741288', appId: '1:953843741288:web:ecab0cdeb665ac8b1d41dd' };
const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sans I ni O, trop faciles à confondre
let F = null, db = null, uid = null, enCours = null;

async function connecter() {
  if (uid) return uid;
  return enCours ??= (async () => {
    F ??= await import('./firebase.js');
    const local = location.hostname === 'localhost', appli = F.initializeApp(local ? { ...CONFIG, projectId: 'demo-crade' } : CONFIG);
    const auth = F.initializeAuth(appli, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence, F.inMemoryPersistence] });
    db = F.initializeFirestore(appli, { ignoreUndefinedProperties: true });
    if (local) { F.connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, 'localhost', 8080); } // tests sur l'ordinateur
    await auth.authStateReady(); uid = (auth.currentUser ?? (await F.signInAnonymously(auth)).user).uid; return uid;
  })().catch((e) => { enCours = null; throw e; });
}
const salon = (code) => F.doc(db, 'salons', code);
const mien = (code, sorte, qui = uid) => F.doc(db, 'salons', code, sorte, qui);
/** Une promesse qui échoue si le réseau ne répond pas. */
const vite = (p, ms = 15000) => Promise.race([p, new Promise((_, non) => setTimeout(() => non(Object.assign(new Error('lent'), { code: 'lent' })), ms))]);

export async function creerSalon(joueur) {
  await vite(connecter());
  for (let essai = 0; essai < 6; essai++) {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(5)), (x) => LETTRES[x % LETTRES.length]).join('');
    if ((await vite(F.getDoc(salon(code)))).exists()) continue;
    await vite(F.setDoc(salon(code), { hote: uid, phase: 'attente', cartes: 2, places: [], n: 0, etat: '', auteur: uid, cree: Date.now() }));
    await vite(F.setDoc(mien(code, 'joueurs'), { ...joueur, arrive: 0 })); return code;
  }
  throw Object.assign(new Error('plein'), { code: 'plein' });
}
/** Renvoie null, ou la raison du refus. */
export async function rejoindreSalon(code, joueur, max) {
  await vite(connecter()); const d = await vite(F.getDoc(salon(code))); if (!d.exists() || d.data().phase === 'fermee') return 'absent';
  const s = d.data(), deja = await vite(F.getDocs(F.collection(db, 'salons', code, 'joueurs'))), moi = deja.docs.find((x) => x.id === uid);
  if (!moi && s.phase === 'jeu') return 'commence'; if (!moi && deja.size >= max) return 'plein';
  await vite(F.setDoc(mien(code, 'joueurs'), { ...joueur, arrive: moi ? moi.data().arrive : Date.now() })); return null;
}
export const monUid = () => uid;
export const majJoueur = (code, joueur, arrive) => F.setDoc(mien(code, 'joueurs'), { ...joueur, arrive });
export const majSalon = (code, quoi) => vite(F.updateDoc(salon(code), quoi));
export const envoyerGeste = (code, cle, v) => F.setDoc(mien(code, 'gestes'), { cle, v: JSON.stringify(v) });
/** suivis : { salon, joueurs, gestes, panne }. Renvoie de quoi arrêter. */
export async function ecouter(code, suivis) {
  await vite(connecter()); const liste = (q) => Object.fromEntries(q.docs.map((d) => [d.id, d.data()]));
  const fins = [F.onSnapshot(salon(code), (d) => suivis.salon(d.exists() ? d.data() : null), suivis.panne),
    F.onSnapshot(F.collection(db, 'salons', code, 'joueurs'), (q) => suivis.joueurs(liste(q)), suivis.panne),
    F.onSnapshot(F.collection(db, 'salons', code, 'gestes'), (q) => suivis.gestes(liste(q)), suivis.panne)];
  return () => fins.forEach((f) => f());
}
/** Écrit l'état si personne n'est passé avant. Renvoie null, ou le salon tel qu'il est vraiment. */
export const publier = (code, n, etat) => F.runTransaction(db, async (t) => {
  const d = (await t.get(salon(code))).data(); if (!d) throw Object.assign(new Error('fermé'), { code: 'ferme' });
  if (d.n !== n) return d; t.update(salon(code), { n: n + 1, etat, auteur: uid }); return null;
});
export const retirer = (code, qui) => Promise.allSettled([F.deleteDoc(mien(code, 'gestes', qui)), F.deleteDoc(mien(code, 'joueurs', qui))]);
export async function quitterSalon(code) { await Promise.allSettled([F.deleteDoc(mien(code, 'gestes')), F.deleteDoc(mien(code, 'joueurs'))]); }
/** L'hôte ferme : photos, votes et partie sont effacés de la base. */
export async function fermerSalon(code) {
  await connecter(); await F.updateDoc(salon(code), { phase: 'fermee', etat: '' }); for (const sorte of ['joueurs', 'gestes']) { const q = await F.getDocs(F.collection(db, 'salons', code, sorte)); await Promise.allSettled(q.docs.map((d) => F.deleteDoc(d.ref))); }
  await F.deleteDoc(salon(code));
}
