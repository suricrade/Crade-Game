// Les adversaires joués par l'ordinateur.
import { REGLAGES } from './reglages.js';
import { PERSONNAGES, persoParId } from './personnages.js';
import * as M from './moteur.js';
const hasard = (l) => l[Math.floor(Math.random() * l.length)];
const NOMS = ['Gégé', 'Mémé', 'Kévin', 'Roro', 'Brigitte', 'Zézette', 'Jean-Mi', 'Paulette', 'Tonton'] // initiales toutes différentes;
const ATTAQUES = ['Pet foudroyant', 'Claque de daron', 'Haleine du matin', 'Coup de coude mou', 'Vanne de trop', 'Regard de travers', 'Rot stratégique', 'Dossier de 2009'];
const DEFENSES = ['J’ai piscine', 'Larme de crocodile', 'Mauvaise foi', 'Faire le mort', 'Accuser le chien', 'Certificat médical', 'Appeler maman', 'Changer de sujet'];

export function carteDePerso(p) {
  return { id: `p-${p.id}-${Math.random().toString(36).slice(2, 8)}`, perso: p.id, nom: p.nom, genre: p.genre, photo: `img/perso/${p.id}.webp`, stats: { ...p.stats }, techniques: [], cadre: 'normal', palmares: { victoires: 0, defaites: 0, ko: 0, serie: 0 } };
}
/** Tire n personnages : jamais les interdits, et ceux à éviter seulement s'il en manque. */
export function tirerPersos(n, interdits = [], eviter = []) {
  const m = M.melanger(PERSONNAGES.filter((p) => !interdits.includes(p.id)));
  return [...m.filter((p) => !eviter.includes(p.id)), ...m.filter((p) => eviter.includes(p.id))].slice(0, n).map(carteDePerso);
}
export function creerBots(interdits, eviter, monNom = '') {
  const n = REGLAGES.solo.bots, k = REGLAGES.cartes.parPartie, cartes = tirerPersos(n * k, interdits, eviter);
  const at = M.melanger(ATTAQUES), de = M.melanger(DEFENSES);
  const coul = () => `hsl(${Math.floor(Math.random() * 360)} 85% ${40 + Math.floor(Math.random() * 25)}%)`;
  return M.melanger(NOMS).filter((x) => x[0].toLowerCase() !== monNom[0]?.toLowerCase()).slice(0, n).map((nom, i) => ({
    id: 'bot' + i, nom, bot: true, photo: null, cartes: cartes.slice(i * k, (i + 1) * k),
    techniques: [{ id: `bot${i}-a-${Date.now()}`, type: 'attaque', nom: at[i], couleur: coul(), auteur: nom }, { id: `bot${i}-d-${Date.now()}`, type: 'defense', nom: de[i], couleur: coul(), auteur: nom }],
  }));
}
export function choisirDuel(s) {
  const j = M.actif(s), cibles = s.joueurs.filter((x) => x.id !== j.id && M.vivantes(s, x.id).length);
  return [hasard(M.vivantes(s, j.id)).id, hasard(M.vivantes(s, hasard(cibles).id)).id];
}
/** Les bots votent selon les stats, la réputation du personnage et leur humeur. */
export function voter(s) {
  const q = M.question(s), { a, b } = s.duel;
  const note = (id) => { const c = s.cartes[id]; return c.stats[q.stat] * q.sens * .5 + (persoParId[c.perso]?.themes.includes(q.theme) ? 3.5 : 0) + Math.random() * 5; };
  return note(a) >= note(b) ? a : b;
}
export function jouerTechnique(s, cid) {
  const dispo = M.techDispo(s, cid), d = s.duel; if (!dispo.length) return;
  if (d.vies[cid] === 1 || Math.random() < .35) M.utiliser(s, cid, hasard(dispo).id);
}
export function apprendre(s) {
  const l = M.apprenables(s), c = s.cartes[s.duel.ko.gagnant];
  if (l.length && (c.techniques.length < REGLAGES.cartes.techniquesMax || Math.random() < .3)) M.apprendre(s, hasard(l).id, hasard(c.techniques)?.id);
}
