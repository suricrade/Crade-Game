// Menu : des duels s'enchaînent en direct. Toucher une carte la fait gagner et lance le duel suivant.
import { el, svg, bouton, visage } from './dom.js';
import { aller } from './nav.js';
import { collection, lireProfil, lirePartie } from './stockage.js';
import { carte } from './cartes.js';
import { PERSONNAGES } from './personnages.js';
import { carteDePerso } from './bots.js';
import { melanger } from './moteur.js';
import { QUESTIONS } from './questions.js';
import { ouvrirRegles } from './regles.js';

const RYTHME = 4200;
const REACTIONS = ['Évidemment.', 'T’es dur.', 'On est tous d’accord.', 'Quelle violence.', 'C’était pas serré.', 'Sa mère pense pareil.', 'Dossier classé.', 'Aucun respect.'];
let minuteur = null;
export function ecranMenu(e) {
  clearTimeout(minuteur);
  const profil = lireProfil(), mes = collection(), encours = lirePartie(), enPause = encours && encours.phase !== 'fin';
  const affiche = el('.affiche', {}), courtes = QUESTIONS.filter((q) => q.texte.length < 46);
  let pile = [], questions = [], occupe = false;
  const piocher = () => { if (pile.length < 2) pile = melanger([...mes, ...melanger(PERSONNAGES).slice(0, 14).map(carteDePerso)]); return pile.pop(); };
  function duel() {
    if (!e.isConnected || !affiche.isConnected) return;
    if (!questions.length) questions = melanger(courtes);
    occupe = false;
    if (e.querySelector('.voile')) { minuteur = setTimeout(duel, 600); return; } // pause sous un panneau
    const q = questions.pop(), a = piocher(), b = piocher();
    affiche.replaceChildren(
      el('.ring', {}, [a, b].map((c, i) => el('.' + (i ? 'droite' : 'gauche'), {}, carte(c, { onclick: () => voter(i, true), 'aria-label': `Voter pour ${c.nom}` }))), el('span.contre', {}, 'contre')),
      el('p.demande', {}, 'Lequel des deux est le plus ', el('b', {}, `${q.texte} ?`)), el('p.astuce', {}, 'Touche ton choix'));
    minuteur = setTimeout(() => voter(Math.random() < .5 ? 0 : 1), RYTHME);
  }
  function voter(i, moi) {
    if (occupe) return; if (!moi && e.querySelector('.voile')) { minuteur = setTimeout(() => voter(i), 600); return; }
    occupe = true; clearTimeout(minuteur);
    const [g, d] = affiche.querySelectorAll('.gauche,.droite'); if (!g) return;
    (i ? d : g).classList.add('vainqueur'); (i ? g : d).classList.add('ejecte');
    if (moi) affiche.querySelector('.astuce').replaceWith(el('p.astuce.reaction', {}, REACTIONS[Math.floor(Math.random() * REACTIONS.length)]));
    minuteur = setTimeout(duel, moi ? 1200 : 900);
  }
  const eventail = (mes.length ? mes : melanger(PERSONNAGES).slice(0, 3).map(carteDePerso)).slice(0, 3);
  e.append(
    el('header.haut', {}, el('span.marque', {}, 'Crade game'), el('button.moi', { type: 'button', onclick: () => aller('profil'), 'aria-label': 'Mon profil' }, el('span', {}, profil.pseudo), visage({ nom: profil.pseudo, photo: profil.photo }))),
    affiche,
    el('.noir', {},
      enPause ? el('.deux.inegal', {}, bouton('rouge.grand', 'Reprendre', () => aller('arene'), 'Ta partie t’attend'), bouton('gris.grand', 'Nouvelle', () => aller('equipe')))
        : bouton('rouge.grand', 'Jouer', () => aller('equipe'), 'Contre 3 bots'),
      el('.tuiles', {},
        el('button.tuile', { type: 'button', onclick: () => aller('collection') }, el('.eventail', {}, eventail.map((c) => carte(c))), el('b', {}, 'Ma collection'), el('span', {}, mes.length ? `${mes.length} carte${mes.length > 1 ? 's' : ''}` : 'Crée ta première carte')),
        el('button.tuile', { type: 'button', onclick: () => ouvrirRegles(e) }, el('.signe', {}, '?'), el('b', {}, 'Comment on joue'), el('span', {}, 'En 6 lignes'))),
      el('p.suite', {}, 'Bientôt : les parties entre potes, puis d’autres jeux.')));
  requestAnimationFrame(duel);
}
export const arreterMenu = () => clearTimeout(minuteur);
