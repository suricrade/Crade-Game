import { el, bouton, panneau } from './dom.js';
import { CADRES, EFFETS_CADRES } from './textes.js';
import { EPREUVES } from './epreuves.js';
import { REGLAGES } from './reglages.js';
export function ouvrirRegles(ecran) {
  const p = panneau(ecran, 'Comment on joue',
    el('ol.regles', {}, [
      ['Le duel', `Deux cartes s’affrontent. Tu choisis ta cible, l’attaqué choisit l’arme, puis c’est le perdant de chaque manche. Le perdant perd une vie. ${REGLAGES.combat.vies} vies chacune, ${REGLAGES.soiree.vies} en soirée et en partie courte.`],
      ['En ligne', 'Chacun sur son téléphone. L’hôte crée un salon et envoie le code. Votes, coups et mini-jeux se font en secret, puis on compare.'],
      ['Le vote', 'Ceux qui ne se battent pas votent. Avant le vote, chacun peut jouer un coup. Égalité entre potes : barrage à la dégaine. Contre les bots, la stat affichée en blanc décide.'],
      ['Les techniques', 'Une par duel. +1 voix ou -1 voix adverse. Hors vote, elle te donne un avantage écrit dessus.'],
      ['Les pièces', 'Une par manche gagnée ou par vote pour le gagnant. Dépense-les en coups tordus : changer d’arme, acheter une voix, te recoudre. Celui qui attaque en premier part avec une pièce de plus.'],
      ['Après un KO', 'La carte gagnante apprend une technique. Une fois par partie, tu peux voler la carte battue.'],
      ['Duel chaos', 'Pour 2 pièces, l’attaqué peut faire partir une règle en vrille.'],
      ['Mission secrète', 'En soirée, touche ta tête en haut de l’écran. Réussis ta mission en douce : 2 pièces, une fois par duel au maximum.'],
      ['Les fantômes', 'Éliminé ? Tu votes, tu hantes une carte par duel, et pour 6 pièces tu reviens une fois.'],
      ['La victoire', 'Le dernier avec une carte debout gagne. Le premier éliminé prend un gage, tout de suite.'],
      ...Object.values(EPREUVES).map((e) => [e.nom, e.regle]),
      ['Les cadres', Object.keys(CADRES).filter((c) => c !== 'normal').map((c) => `${CADRES[c]} : ${EFFETS_CADRES[c][0].toLowerCase()}${EFFETS_CADRES[c].slice(1)}`).join(' ')],
    ].map(([t, x]) => el('li', {}, el('b', {}, t), x))), bouton('rouge.centre', 'Compris', () => p.fermer()));
}
