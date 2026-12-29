// Règles du jeu, sans affichage : le même moteur servira en ligne. L'état est un simple objet JSON.
import { REGLAGES } from './reglages.js';
import { QUESTIONS } from './questions.js';
const { combat, techniques: T, vol } = REGLAGES;
const hasard = (l) => l[Math.floor(Math.random() * l.length)];
export const melanger = (l) => { const t = [...l]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

/** joueurs : [{ id, nom, bot, photo, cartes: [carte], techniques: [attaque, defense] }] */
export function nouvellePartie(joueurs) {
  const s = { v: 1, id: Date.now().toString(36), joueurs: [], cartes: {}, techs: [], tour: Math.floor(Math.random() * joueurs.length), phase: 'choix', vues: [], duel: null, gagnant: null };
  for (const { cartes, techniques, ...j } of joueurs) {
    s.joueurs.push({ ...j, vols: 0 });
    s.techs.push(...techniques.map((t) => ({ ...t, convoitise: 0 })));
    for (const c of cartes) s.cartes[c.id] = { ...structuredClone(c), proprio: j.id, ko: false, usages: {} };
  }
  return s;
}
export const joueur = (s, id) => s.joueurs.find((j) => j.id === id);
export const cartesDe = (s, id) => Object.values(s.cartes).filter((c) => c.proprio === id);
export const vivantes = (s, id) => cartesDe(s, id).filter((c) => !c.ko);
export const actif = (s) => s.joueurs[s.tour];
export const question = (s) => QUESTIONS[s.duel.q];
export const votants = (s) => s.joueurs.filter((j) => j.id !== s.cartes[s.duel.a].proprio && j.id !== s.cartes[s.duel.b].proprio);
export const niveau = (t) => T.seuils.filter((x) => (t.points ?? 0) >= x).length;

function tirerQuestion(s) {
  let libres = QUESTIONS.filter((q) => !s.vues.includes(q.id));
  if (!libres.length) { s.vues = []; libres = QUESTIONS; } // toutes posées : on remélange
  const q = hasard(libres).id; s.vues.push(q); return q;
}
export function lancerDuel(s, a, b) {
  s.duel = { a, b, auteur: actif(s).id, vies: { [a]: combat.vies, [b]: combat.vies }, manche: 1, q: tirerQuestion(s), tech: {}, res: null, ko: null };
  s.phase = 'vote';
}
/** Techniques encore utilisables par cette carte dans ce duel. */
export function techDispo(s, cid) {
  if (s.duel.tech[cid]) return [];
  const c = s.cartes[cid];
  return c.techniques.filter((t) => (c.usages[t.id] ?? 0) < T.utilisationsParPartie[niveau(t)]);
}
export function utiliser(s, cid, tid) {
  const c = s.cartes[cid]; if (!techDispo(s, cid).some((t) => t.id === tid)) return;
  s.duel.tech[cid] = { id: tid, manche: s.duel.manche }; c.usages[tid] = (c.usages[tid] ?? 0) + 1;
}
export const techJouee = (s, cid) => { const u = s.duel.tech[cid]; return u?.manche === s.duel.manche ? s.cartes[cid].techniques.find((t) => t.id === u.id) : null; };

/** votes : { idJoueur: idCarte } */
export function resoudre(s, votes) {
  const d = s.duel, { a, b } = d, voix = { [a]: 0, [b]: 0 };
  Object.values(votes).forEach((c) => { voix[c]++; });
  for (const [moi, lui] of [[a, b], [b, a]]) if (techJouee(s, moi)?.type === 'attaque') voix[moi] += T.bonusAttaque;
  for (const [moi, lui] of [[a, b], [b, a]]) if (techJouee(s, moi)?.type === 'defense') voix[lui] = Math.max(0, voix[lui] - T.annuleDefense);
  let gagnant, raison = 'voix';
  if (voix[a] !== voix[b]) gagnant = voix[a] > voix[b] ? a : b;
  else {
    const q = question(s), va = s.cartes[a].stats[q.stat] * q.sens, vb = s.cartes[b].stats[q.stat] * q.sens;
    raison = va !== vb ? 'stat' : 'hasard';
    gagnant = va !== vb ? (va > vb ? a : b) : hasard([a, b]);
  }
  const perdant = gagnant === a ? b : a, t = techJouee(s, gagnant);
  if (t) t.points = (t.points ?? 0) + 1;
  d.vies[perdant]--;
  d.res = { votes, voix, gagnant, perdant, raison };
  s.phase = 'resultat';
  if (d.vies[perdant] === 0) {
    d.ko = { gagnant, perdant };
    const G = s.cartes[gagnant], P = s.cartes[perdant];
    P.ko = true;
    G.palmares.victoires++; G.palmares.ko++; G.palmares.serie = Math.max(0, G.palmares.serie) + 1;
    P.palmares.defaites++; P.palmares.serie = Math.min(0, P.palmares.serie) - 1;
  }
}
export function suivant(s) {
  if (s.duel.ko) { s.phase = 'ko'; return; }
  s.duel.manche++; s.duel.q = tirerQuestion(s); s.duel.res = null; s.phase = 'vote';
}
/** Techniques de la partie que la carte victorieuse peut apprendre. */
export const apprenables = (s) => s.duel.appris ? [] : s.techs.filter((t) => !s.cartes[s.duel.ko.gagnant].techniques.some((x) => x.id === t.id));
export function apprendre(s, tid, remplace = null) {
  const t = s.techs.find((x) => x.id === tid), c = s.cartes[s.duel.ko.gagnant];
  t.convoitise++; const { convoitise, ...copie } = t; copie.points = convoitise;
  if (c.techniques.length >= REGLAGES.cartes.techniquesMax) c.techniques = c.techniques.filter((x) => x.id !== remplace);
  c.techniques.push(copie); s.duel.appris = tid;
}
/** Le propriétaire de la carte gagnante peut-il voler la carte KO ? */
export function peutVoler(s, jid) {
  const { gagnant, perdant } = s.duel.ko;
  return s.cartes[gagnant].proprio === jid && s.cartes[perdant].proprio !== jid && !s.duel.vole && joueur(s, jid).vols < vol.parPartie;
}
export function voler(s, jid) { joueur(s, jid).vols++; s.duel.vole = jid; }

export function finDuel(s) {
  s.duel = null;
  const restants = s.joueurs.filter((j) => vivantes(s, j.id).length);
  if (restants.length === 1) { s.gagnant = restants[0].id; s.phase = 'fin'; return; }
  do s.tour = (s.tour + 1) % s.joueurs.length; while (!vivantes(s, actif(s).id).length);
  s.phase = 'choix';
}
