// Les adversaires joués par l'ordinateur.
import { REGLAGES } from './reglages.js';
import { PERSONNAGES, persoParId } from './personnages.js';
import * as M from './moteur.js';
import { lireCarrieres } from './stockage.js';
// Quelques réputations de départ, pour qu'il y ait déjà des légendes à abattre. Elles évoluent ensuite.
const p = (victoires, defaites, ko, serie, survies = 0) => ({ victoires, defaites, ko, serie, survies });
const REPUTATIONS = {
  raspoutine: { cadre: 'masterclass', palmares: p(16, 0, 16, 16, 3), titres: [{ id: 'invaincu' }, { id: 'survivant' }] },
  gengis: { cadre: 'masterclass', palmares: p(23, 6, 23, 2, 1), titres: [{ id: 'meurtrier' }, { id: 'survivant' }] },
  catherine2: { cadre: 'banger', palmares: p(6, 0, 6, 6), titres: [{ id: 'invaincu' }] },
  barbenoire: { cadre: 'banger', palmares: p(8, 4, 8, 1), titres: [] },
  matahari: { cadre: 'banger', palmares: p(7, 5, 7, 2), titres: [{ id: 'tombeur', victime: 'Gengis Khan' }] },
  cleopatre: { cadre: 'banger', palmares: p(5, 3, 5, 1), titres: [] },
  colomb: { cadre: 'pourri', palmares: p(0, 4, 0, -4), titres: [] },
  mozart: { cadre: 'pourri', palmares: p(1, 5, 1, -3), titres: [] },
};
const REFUS = ['Même pas en rêve.', 'Débrouille-toi.', 'Tu m’as pris pour qui ?', 'Non, et j’ai adoré dire non.', 'Demande à ta mère.'];
const hasard = (l) => l[Math.floor(Math.random() * l.length)];
const NOMS = ['Gégé', 'Mémé', 'Kévin', 'Roro', 'Brigitte', 'Zézette', 'Jean-Mi', 'Paulette', 'Tonton'] // initiales toutes différentes;
export const ATTAQUES = ['Pet foudroyant', 'Claque de daron', 'Haleine du matin', 'Coup de coude mou', 'Vanne de trop', 'Regard de travers', 'Rot stratégique', 'Dossier de 2009'];
export const DEFENSES = ['J’ai piscine', 'Larme de crocodile', 'Mauvaise foi', 'Faire le mort', 'Accuser le chien', 'Certificat médical', 'Appeler maman', 'Changer de sujet'];

export function carteDePerso(p) {
  return { id: `p-${p.id}-${Math.random().toString(36).slice(2, 8)}`, perso: p.id, nom: p.nom, genre: p.genre, photo: `img/perso/${p.id}.webp`, stats: { ...p.stats }, techniques: [], pronom: p.genre === 'femme' ? 'elle' : 'il', cadre: 'normal', palmares: M.palmaresNeuf(), titres: [], rencontres: {}, ...structuredClone(REPUTATIONS[p.id] ?? {}), ...lireCarrieres()[p.id] };
}
/** Tire n personnages : jamais les interdits, et ceux à éviter seulement s'il en manque. */
export function tirerPersos(n, interdits = [], eviter = []) {
  const m = M.melanger(PERSONNAGES.filter((p) => !interdits.includes(p.id)));
  return [...m.filter((p) => !eviter.includes(p.id)), ...m.filter((p) => eviter.includes(p.id))].slice(0, n).map(carteDePerso);
}
export function creerBots(k, interdits, eviter, monNom = '') {
  const n = REGLAGES.solo.bots, cartes = tirerPersos(n * k, interdits, eviter);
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
  if (s.duel.vies[cid] === 1 && M.peutChanger(s, cid) && Math.random() < .6) { M.changerQuestion(s, cid); s.duel.info = `${M.joueur(s, s.cartes[cid].proprio).nom} a changé la question`; }
  const dispo = M.techDispo(s, cid), d = s.duel; if (!dispo.length) return;
  if (d.vies[cid] === 1 || Math.random() < .35) M.utiliser(s, cid, hasard(dispo).id);
}
/** Réponse d'un bot à qui on demande une technique : null s'il accepte, sinon sa phrase de refus. */
export const repondre = () => (Math.random() < REGLAGES.solo.accordAlliance ? null : hasard(REFUS));
/** Un bot sans technique peut en demander une à un joueur humain. */
export function demander(s, cid, humain) {
  if (s.duel.demande || M.techDispo(s, cid).length || Math.random() > REGLAGES.solo.demandeAlliance) return;
  const l = M.pretables(s, cid).filter((x) => x.joueur === humain);
  if (l.length) { const x = hasard(l); s.duel.demande = { pour: cid, de: x.de, tid: x.t.id }; }
}
export function apprendre(s) {
  const l = M.apprenables(s), c = s.cartes[s.duel.ko.gagnant];
  if (l.length && (c.techniques.length < REGLAGES.cartes.techniquesMax || Math.random() < .3)) M.apprendre(s, hasard(l).id, hasard(c.techniques)?.id);
}
