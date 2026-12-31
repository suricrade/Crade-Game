// Menu : des duels s'enchaînent en direct. Toucher une carte la fait gagner et lance le duel suivant.
import { intitule } from './textes.js';
import { el, svg, bouton, visage } from './dom.js';
import { aller } from './nav.js';
import { collection, lireProfil, lirePartie, lireReglage } from './stockage.js';
import { TOUR } from './epreuves.js';
import { son, sonCoupe, basculerSon, eclabousser, secouer, hasard } from './effets.js';
import { carte } from './cartes.js';
import { PERSONNAGES } from './personnages.js';
import { carteDePerso } from './bots.js';
import { melanger } from './moteur.js';
import { QUESTIONS } from './questions.js';
import { ouvrirRegles } from './regles.js';

const RYTHME = 4200;
const REACTIONS = ['Sans hésiter.', 'Il y avait des signes.', 'Sa mère a voté pareil.', 'Dossier classé.', 'C’est noté au dossier.', 'On le savait tous.', 'La famille confirme.', 'Tu projettes un peu, non ?'];
let minuteur = null;
export function ecranMenu(e) {
  clearTimeout(minuteur);
  const profil = lireProfil(), mes = collection(), encours = lirePartie(), enPause = encours && encours.phase !== 'fin';
  const affiche = el('.affiche', {}), courtes = QUESTIONS.filter((q) => q.texte.length < 68);
  let pile = [], questions = [], occupe = false;
  const piocher = () => { if (pile.length < 2) pile = melanger([...mes, ...melanger(PERSONNAGES.filter((x) => x.id !== 'tubman')).slice(0, 14).map(carteDePerso)]); return pile.pop(); };
  function duel() {
    if (!e.isConnected || !affiche.isConnected) return;
    if (!questions.length) questions = melanger(courtes);
    occupe = false;
    if (e.querySelector('.voile')) { minuteur = setTimeout(duel, 600); return; } // pause sous un panneau
    const q = questions.pop(), a = piocher(), b = piocher();
    affiche.replaceChildren(
      el('.ring', {}, el('.rayons', {}), el('.foule.loin', {}), el('.foule', {}), [a, b].map((c, i) => el('.' + (i ? 'droite' : 'gauche'), {}, carte(c, { onclick: () => voter(i, true), 'aria-label': `Voter pour ${c.nom}` }))), el('span.contre', {}, 'contre')),
      el('p.demande', {}, intitule(q.texte)[0], el('b', {}, `${intitule(q.texte)[1]} ?`)), el('p.astuce', {}, 'Touche ton choix'));
    minuteur = setTimeout(() => voter(Math.random() < .5 ? 0 : 1), RYTHME);
  }
  function voter(i, moi) {
    if (occupe) return; if (!moi && e.querySelector('.voile')) { minuteur = setTimeout(() => voter(i), 600); return; }
    occupe = true; clearTimeout(minuteur);
    const [g, d] = affiche.querySelectorAll('.gauche,.droite'); if (!g) return;
    (i ? d : g).classList.add('vainqueur'); (i ? g : d).classList.add('ejecte');
    if (moi) { son('coup'); eclabousser(i ? g : d, 28); secouer(affiche); }
    if (moi) affiche.querySelector('.astuce').replaceWith(el('p.astuce.reaction', {}, hasard(REACTIONS)));
    minuteur = setTimeout(duel, moi ? 1200 : 900);
  }
  const eventail = (mes.length ? mes : melanger(PERSONNAGES).slice(0, 3).map(carteDePerso)).slice(0, 3), n = lireReglage('tour', 0);
  const mode = { soiree: 'La soirée continue', solo: 'Contre les bots', tour: 'Dans la tour' }[encours?.mode];
  const HP = 'M3 9V15H7L13 20V4L7 9ZM15 8C17 10 17 14 15 16L16.500 17.500C19.500 14.500 19.500 9.500 16.500 6.500Z', MUET = 'M3 9V15H7L13 20V4L7 9ZM15 9L17 7 23 15 21 17ZM21 7L23 9 17 17 15 15Z';
  const haut = el('button.son', { type: 'button', onclick: () => { basculerSon(); peindreSon(); } });
  const peindreSon = () => { haut.replaceChildren(svg('', '0 0 24 24', sonCoupe() ? MUET : HP)); haut.setAttribute('aria-label', sonCoupe() ? 'Remettre le son' : 'Couper le son'); };
  peindreSon();
  e.append(
    el('header.haut', {}, el('span.marque', {}, 'Crade game'), haut, el('button.moi', { type: 'button', onclick: () => aller('profil'), 'aria-label': 'Mon profil' }, visage({ nom: profil.pseudo, photo: profil.photo }))),
    affiche,
    el('.noir', {},
      enPause && bouton('blanc.centre', 'Reprendre la partie', () => aller('arene'), mode),
      bouton('rouge.grand.phare', 'Soirée entre potes', () => aller('soiree'), 'De 2 à 6 joueurs, un seul téléphone'),
      el('.deux.triple', {}, bouton('blanc.centre', 'En ligne', () => aller('ligne'), 'À distance'), bouton('gris.centre', 'Solo', () => aller('equipe'), 'Contre 3 bots'), bouton('gris.centre.inverse', 'La tour', () => aller('tour'), n >= TOUR.length ? 'Finie' : `Étage ${n + 1}`)),
      el('.tuiles', {},
        el('button.tuile', { type: 'button', onclick: () => aller('collection') }, el('.eventail', {}, eventail.map((c) => carte(c))), el('b', {}, 'Ma collection'), el('span', {}, mes.length ? `${mes.length} carte${mes.length > 1 ? 's' : ''}` : 'Crée ta première carte')),
        el('button.tuile', { type: 'button', onclick: () => ouvrirRegles(e) }, el('.signe', {}, '?'), el('b', {}, 'Comment on joue'), el('span', {}, 'Les règles')))));
  requestAnimationFrame(duel);
}
export const arreterMenu = () => clearTimeout(minuteur);
