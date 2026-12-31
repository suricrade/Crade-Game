import { el, bouton, panneau } from './dom.js';
import { CADRES, EFFETS_CADRES } from './textes.js';
import { EPREUVES } from './epreuves.js';
import { REGLAGES } from './reglages.js';
export function ouvrirRegles(ecran) {
  const p = panneau(ecran, 'Comment on joue',
    el('ol.regles', {}, [
      ['Le duel', `Deux cartes s’affrontent. À chaque manche, la roue choisit une épreuve. Le perdant perd une vie. ${REGLAGES.combat.vies} vies chacune, ${REGLAGES.soiree.vies} en soirée et en partie courte.`],
      ['Le vote', 'Ceux qui ne se battent pas votent. Égalité : la stat affichée en blanc décide.'],
      ['Les techniques', 'Une par duel. +1 voix ou -1 voix adverse. Hors vote, elle te donne un avantage écrit dessus.'],
      ['Les pièces', 'Une par manche gagnée ou par vote pour le gagnant. Dépense-les en coups tordus : relancer la roue, acheter une voix, te recoudre.'],
      ['Après un KO', 'La carte gagnante apprend une technique. Une fois par partie, tu peux voler la carte battue.'],
      ['Duel chaos', 'De temps en temps, une règle part en vrille le temps d’un duel.'],
      ['La victoire', 'Le dernier avec une carte debout gagne. Le premier éliminé prend un gage.'],
      ...Object.values(EPREUVES).map((e) => [e.nom, e.regle]),
      ['Les cadres', Object.keys(CADRES).filter((c) => c !== 'normal').map((c) => `${CADRES[c]} : ${EFFETS_CADRES[c][0].toLowerCase()}${EFFETS_CADRES[c].slice(1)}`).join(' ')],
    ].map(([t, x]) => el('li', {}, el('b', {}, t), x))), bouton('rouge.centre', 'Compris', () => p.fermer()));
}
