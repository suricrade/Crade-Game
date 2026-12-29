import { el, bouton, panneau } from './dom.js';
import { CADRES, EFFETS_CADRES } from './textes.js';
import { REGLAGES } from './reglages.js';
export function ouvrirRegles(ecran) {
  const p = panneau(ecran, 'Comment on joue',
    el('ol.regles', {}, [
      ['Le duel', `Deux cartes, une question. Celle qui a le plus de voix prend une vie à l’autre. ${REGLAGES.combat.vies} vies chacune, ${REGLAGES.solo.viesCourte} en partie courte.`],
      ['Le vote', 'Les propriétaires des deux cartes ne votent pas. Égalité : la stat liée à la question décide.'],
      ['Les techniques', 'Une par duel. Attaque : +1 voix. Défense : -1 voix adverse. Pas de technique ? Demande un renfort.'],
      ['Après un KO', 'Ta carte gagnante apprend une technique. Une fois par partie, tu peux voler la carte battue.'],
      ['La victoire', 'Le dernier joueur avec une carte debout gagne.'],
      ['Les cadres', Object.keys(CADRES).filter((c) => c !== 'normal').map((c) => `${CADRES[c]} : ${EFFETS_CADRES[c][0].toLowerCase()}${EFFETS_CADRES[c].slice(1)}`).join(' ')],
    ].map(([t, x]) => el('li', {}, el('b', {}, t), x))), bouton('rouge', 'Compris', () => p.fermer()));
}
