// Titres accordés, cadres, et dialogues d'avant-duel (pré-écrits).
import { aTitre, cle } from './moteur.js';
const plusieurs = (c) => c.pronom === 'ils' || c.pronom === 'elles';
/** Accorde un verbe avec la carte : accord(c, 'perd', 'perdent'). */
export const accord = (c, un, pl) => (plusieurs(c) ? pl : un);
const FORMES = { // il, elle, iel, ils, elles
  invaincu: ['L’Invaincu', 'L’Invaincue', 'L’Invaincu·e', 'Les Invaincus', 'Les Invaincues'],
  meurtrier: ['Le Meurtrier', 'La Meurtrière', 'Meurtrier·ère', 'Les Meurtriers', 'Les Meurtrières'],
  survivant: ['Le Survivant', 'La Survivante', 'Survivant·e', 'Les Survivants', 'Les Survivantes'],
  tombeur: ['Le Tombeur de légendes', 'La Tombeuse de légendes', 'Tombeur·euse de légendes', 'Les Tombeurs de légendes', 'Les Tombeuses de légendes'],
  revenu: ['Revenu de loin', 'Revenue de loin', 'Revenu·e de loin', 'Revenus de loin', 'Revenues de loin'],
};
export const nomTitre = (c, id) => FORMES[id][Math.max(0, ['il', 'elle', 'iel', 'ils', 'elles'].indexOf(c.pronom))];
export const EFFETS = {
  invaincu: 'Change d’arme gratuitement, une fois par duel.', meurtrier: '+1 voix quand l’adversaire n’a plus qu’une vie.',
  survivant: '+1 voix avec une seule vie restante.', tombeur: 'Annule l’effet du cadre adverse.', revenu: 'Ne redevient jamais Pourri.',
};
export const CADRES = { pourri: 'Pourri', normal: 'Normal', banger: 'Banger', masterclass: 'Masterclass' };
export const EFFETS_CADRES = { pourri: '-1 voix à chaque vote.', normal: 'Aucun effet.', banger: 'Gagne les égalités.', masterclass: '+1 voix à chaque vote.' };

const hasard = (l) => l[Math.floor(Math.random() * l.length)];
const duels = (c) => c.palmares.victoires + c.palmares.defaites;
const gros = (c) => c.titres.length > 0 || c.cadre === 'banger' || c.cadre === 'masterclass';
const legende = (c) => c.cadre === 'masterclass' || c.titres.length > 1;
function reputation(c) {
  if (aTitre(c, 'invaincu')) {
    const nature = { homme: 'l’homme', femme: 'la femme', chose: plusieurs(c) ? 'les choses' : 'la chose', extraterrestre: 'l’extraterrestre' }[c.genre] ?? 'la personne';
    return plusieurs(c) ? `On nous appelle ${nature} qui n’ont jamais perdu un duel.` : `On m’appelle ${nature} qui n’a jamais perdu un duel.`;
  }
  const t = c.titres.find((x) => x.id === 'tombeur') ?? c.titres[0];
  if (t?.id === 'tombeur') return `${nomTitre(c, 'tombeur')}. Demande à ${t.victime}.`;
  if (t) return `${nomTitre(c, t.id)}. ${c.palmares.ko} KO au compteur. On ne parle que de ceux qu’on a retrouvés.`;
  return `${c.palmares.victoires} victoires. Une honnête, peut-être.`;
}
/** Dialogue avant un duel attendu : { titre, lignes: [{ carte, texte }] }, ou null pour un duel banal. */
export function dialogue(a, b) {
  const deja = a.rencontres[cle(b)];
  if (deja) {
    const [g, p] = deja === 'gagne' ? [a, b] : [b, a];
    return { titre: 'La revanche', lignes: [{ carte: g.id, texte: hasard(['Ah, t’es encore en vie.', 'Ça a bien cicatrisé ?', 'Je t’avais oublié. Vraiment.']) }, { carte: p.id, texte: hasard(['J’en ai parlé à mon psy. Il est de ton côté.', 'J’ai changé. J’ai pris un couteau.', 'J’ai pas dormi depuis. J’ai fait des plans.']) }] };
  }
  const nouveau = [a, b].find((c) => !duels(c)), autre = nouveau === a ? b : a;
  if (nouveau && legende(autre)) return { titre: 'Un petit nouveau contre une légende', lignes: [{ carte: autre.id, texte: reputation(autre) }, { carte: nouveau.id, texte: hasard(['C’est mon premier jour. J’ai signé sans lire.', 'Légende de quoi ?', 'Il est arrivé quoi à celui d’avant ?']) }] };
  if (gros(a) && gros(b)) return { titre: 'Le duel que tout le monde attendait', lignes: [{ carte: a.id, texte: reputation(a) }, { carte: b.id, texte: reputation(b) }] };
  const pourri = [a, b].find((c) => c.cadre === 'pourri'), face = pourri === a ? b : a;
  if (pourri && legende(face)) return { titre: 'Ça va être un massacre', lignes: [{ carte: face.id, texte: reputation(face) }, { carte: pourri.id, texte: hasard(['Faites vite, j’ai rien prévu après. Jamais.', 'J’ai une lessive.', 'J’ai déjà touché le fond. J’y ai un appart.']) }] };
  return null;
}
/** « Qui est le plus susceptible de… » lasse vite : [début, suite] plus directs. */
export const intitule = (t) => { const m = t.match(/^susceptibles? d(?:e |’)(.*)$/); return m ? ['Qui pourrait ', m[1]] : /^capables? d/.test(t) ? ['Qui est ', t] : ['Qui est le plus ', t]; };
/** Ce que dit l'écran quand une carte perd une vie, chacune son tour. */
export const VANNES = ['Personne n’a rien vu.', 'La famille a été prévenue. Elle a dit « ok ».', 'C’était évitable.', 'On en reparlera au procès.', 'Même le public est gêné.', 'Il y avait des signes.', 'Toutes nos condoléances, ou pas.', 'Au moins, c’est fait.', 'C’est pas grave. Enfin, pour nous.', 'On a connu plus digne.', 'C’est écrit dans le dossier.', 'Il fallait que ça arrive à quelqu’un.', 'L’assurance ne couvre pas ça.'];
/** Après un KO, lus à voix haute par le perdant. */
export const DERNIERS_MOTS = ['Effacez mon historique.', 'Dites à mon ex que j’étais heureux. Mentez.', 'Je vous ai jamais vraiment aimés.', 'Résiliez ma salle de sport.', 'C’est qui qui a voté contre moi ?', 'Ne regardez pas dans le dossier « Impôts ».', 'J’avais encore 40 % de batterie.', 'Mettez une belle photo. Pas celle-là.', 'Qui va nourrir personne ?', 'Je reviendrai hanter le Wi-Fi.', 'J’ai laissé un truc au four. En 2022.', 'Dites que c’était héroïque.', 'Le code, c’est 1234. Il y a rien dessus.', 'Je pensais avoir plus de monde.', 'On peut refaire ? J’étais pas prêt.', 'Dites à maman que c’était pour le travail.'];
