// Petits outils d'affichage communs.
import { ouvrirCouche } from './nav.js';
/** el('p.classe', { onclick }, 'texte', autreElement). Le texte est toujours du texte, jamais du HTML. */
export function el(quoi, props = {}, ...enfants) {
  const [tag, ...classes] = quoi.split('.'), e = document.createElement(tag || 'div');
  if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'style') Object.entries(v).forEach(([n, x]) => (n.startsWith('--') ? e.style.setProperty(n, x) : (e.style[n] = x)));
    else if (k in e && !k.startsWith('aria')) e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...enfants.flat(3).filter((x) => x != null && x !== false).map((x) => (typeof x === 'string' ? espaces(x) : x)));
  return e;
}
/** Typographie française : pas de « ou de ? tout seul en début ou fin de ligne. */
const espaces = (t) => t.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');
export function svg(classe, boite, d) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('viewBox', boite); s.setAttribute('class', classe); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s;
}
export const bouton = (classes, texte, onclick, sous) => el('button.trait.' + classes, { type: 'button', onclick }, el('b', {}, texte), sous && el('i', {}, sous));
const FLECHE = 'M46 13C34 15 24 15 13 14L22 4 17 1 1 16 17 31 21 27 13 19C25 20 35 20 47 18Z';
export const entete = (titre, retour, droite) => el('header.barre', {}, el('button.retour', { type: 'button', 'aria-label': 'Retour', onclick: retour }, svg('', '0 0 48 32', FLECHE)), el('h1', {}, titre), droite);
export const visage = (j, plus = '') => el('span.visage' + (j.id && j.id !== 'moi' ? '.' + j.id : '') + plus, { title: j.nom }, j.photo ? el('img', { src: j.photo, alt: '' }) : el('b', {}, [...j.nom.replace(/^(le|la|les) /i, '')][0]));

/** Panneau qui monte du bas. Renvoie { fermer, remplir(titre, ...contenu) }. */
export function panneau(ecran, titre, ...contenu) {
  const boite = el('.panneau', { role: 'dialog' }), v = el('.voile', { onclick: (e) => e.target === v && fermer() }, boite);
  const remplir = (t, ...c) => { boite.setAttribute('aria-label', t); boite.replaceChildren(el('h2', {}, t), ...c.flat(2).filter(Boolean)); boite.scrollTop = 0; };
  remplir(titre, ...contenu); ecran.append(v);
  const fermer = ouvrirCouche(() => v.remove());
  return { fermer, remplir };
}
