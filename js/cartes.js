// Les cartes : apparence, création, collection, fiche.
import { REGLAGES } from './reglages.js';
import { el, bouton, entete } from './dom.js';
import { aller, retour } from './nav.js';
import { collection, carteParId, garderCarte, lireProfil } from './stockage.js';
import { recadrer } from './recadrage.js';
import { niveau } from './moteur.js';
import { persoParId } from './personnages.js';

export const STATS = { int: 'Intelligence', force: 'Force physique', res: 'Résistance', surn: 'Pouvoir surnaturel' };
const GENRES = { homme: 'Homme', femme: 'Femme', bigenre: 'Bigenre', agenre: 'Agenre', extraterrestre: 'Extraterrestre', chose: 'Chose' };
const CADRES = { pourri: 'Pourri', normal: 'Normal', banger: 'Banger', masterclass: 'Masterclass' };

export function carte(c, { classe = '', onclick, ...props } = {}) {
  return el((onclick ? 'button' : 'div') + '.carte.cadre-' + (c.cadre ?? 'normal') + classe, { onclick, type: onclick && 'button', ...props },
    el('span.carte-photo', {}, el('img', { src: c.photo, alt: '', draggable: false, decoding: 'sync' }),
      el('span.carte-nom', { style: { '--n': tailleNom(c.nom) } }, c.nom)));
}
/** Largeur à prévoir : le mot le plus long, ou la moitié du nom s'il tient sur deux lignes. */
const tailleNom = (n) => Math.max(7, ...n.split(/[\s-]/).map((m) => m.length), n.length > 9 ? Math.ceil(n.length / 2) + 2 : n.length);
export function technique(t, { onclick, sous, classe = '', ...props } = {}) {
  return el((onclick ? 'button' : 'div') + '.technique' + (encre(t.couleur, true) < .03 ? '.sombre' : '') + classe, { ...props, onclick, type: onclick && 'button', style: { '--c': t.couleur, color: encre(t.couleur) } },
    el('b', {}, t.nom),
    el('span', {}, sous ?? `${t.type === 'attaque' ? 'Attaque' : 'Défense'} niveau ${niveau(t)}, inventée par ${t.auteur}`));
}
/** Texte noir ou blanc selon la couleur du fond. */
function encre(couleur, brute) {
  const g = (encre.g ??= el('canvas', { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }));
  g.fillStyle = '#000'; g.fillStyle = couleur; g.fillRect(0, 0, 1, 1);
  const lin = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  const lum = lin[0] * .2126 + lin[1] * .7152 + lin[2] * .0722;
  return brute ? lum : lum > .179 ? '#0a0a0a' : '#fff';
}
const barres = (stats) => el('.barres', {}, Object.entries(STATS).map(([k, nom]) => el('.ligne', {}, el('span', {}, nom), el('b', {}, stats[k]), el('.jauge', {}, el('i', { style: { width: stats[k] / REGLAGES.cartes.statMax * 100 + '%' } })))));

/** Accorde un verbe avec la carte : accord(c, 'perd', 'perdent'). */
export const accord = (c, un, plusieurs) => (c.pronom === 'ils' || c.pronom === 'elles' ? plusieurs : un);

/* ---------- Collection ---------- */
export function ecranCollection(e) {
  const l = collection();
  e.append(...entete('Ma collection', retour), el('.noir', {},
    bouton('rouge', 'Créer une carte', () => aller('carte')),
    l.length ? el('.grille', {}, l.map((c) => carte(c, { onclick: () => aller('fiche', { id: c.id }) })))
      : el('p.vide', {}, 'Aucune carte pour l’instant. Un pote, une célébrité, un objet, des fesses : tout peut se battre.')));
}
export function ecranFiche(e, { id } = {}) {
  const c = carteParId(id); if (!c) return 'collection';
  const p = c.palmares, faits = persoParId[c.perso]?.faits;
  e.append(...entete(c.nom, retour), el('.fiche-tete', {}, carte(c)), el('.noir', {},
    el('p.infos', {}, `Cadre ${CADRES[c.cadre]}. ${GENRES[c.genre]}${c.voleA ? `. Volée à ${c.voleA}` : ''}`),
    barres(c.stats),
    el('.chiffres', {}, [['gagnés', p.victoires], ['perdus', p.defaites], ['KO infligés', p.ko]].map(([n, v]) => el('div', {}, el('b', {}, v), n))),
    el('h2', {}, 'Techniques'),
    c.techniques.length ? c.techniques.map((t) => technique(t)) : el('p', {}, 'Aucune. Une carte apprend en gagnant des duels.'),
    faits && [el('h2', {}, 'Le savais-tu ?'), faits.map((f) => el('p', {}, f))]));
}

/* ---------- Création ---------- */
export function ecranCarte(e) {
  const R = REGLAGES.cartes, cles = Object.keys(STATS);
  const b = { photo: null, nom: '', genre: null, pronom: null, stats: Object.fromEntries(cles.map((k) => [k, R.pointsStats / cles.length])) };
  const apercu = el('label.photo-carte', {}), msg = el('p.message', { role: 'status' }), reste = el('b.reste', {});
  const fichier = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choisir une photo', onchange: async () => {
    const f = fichier.files[0]; fichier.value = ''; if (!f) return; msg.textContent = '';
    try { const r = await recadrer(f, R.photo); if (r) { b.photo = r; peindre(); } } catch { msg.textContent = 'Photo illisible. Essaie avec une autre.'; }
  } });
  const nom = el('input', { type: 'text', id: 'carte-nom', maxLength: R.nomMax, placeholder: 'Comment ça s’appelle ?', autocomplete: 'off', enterkeyhint: 'done', oninput: () => { b.nom = nom.value.trim().replace(/\s+/g, ' '); msg.textContent = ''; peindre(); }, onkeydown: (ev) => ev.key === 'Enter' && nom.blur() });
  function peindre() {
    apercu.replaceChildren(b.photo ? carte({ ...b, nom: b.nom || '…' }) : el('.carte.vide-photo', {}, el('span', {}, 'Choisir une photo')), fichier);
  }
  const pronoms = el('.puces', { hidden: true, role: 'group', 'aria-label': 'Pronom' });
  const puces = (hote, liste, cle, suite) => hote.append(...Object.entries(liste).map(([v, t]) => el('button.puce', { type: 'button', 'aria-pressed': 'false', onclick: (ev) => {
    b[cle] = v; msg.textContent = ''; [...hote.children].forEach((x) => x.setAttribute('aria-pressed', x === ev.currentTarget)); suite?.();
  } }, t)));
  const genres = el('.puces', { role: 'group', 'aria-label': 'Genre' });
  puces(genres, GENRES, 'genre', () => { pronoms.hidden = b.genre !== 'chose'; });
  puces(pronoms, { il: 'Il', elle: 'Elle', ils: 'Ils', elles: 'Elles' }, 'pronom');
  const total = () => cles.reduce((s, k) => s + b.stats[k], 0);
  const curseurs = cles.map((k) => {
    const v = el('b', {}, b.stats[k]);
    const i = el('input', { type: 'range', min: 0, max: R.statMax, step: 1, value: b.stats[k], 'aria-label': STATS[k], oninput: () => {
      b.stats[k] = Math.min(+i.value, R.pointsStats - (total() - b.stats[k])); i.value = b.stats[k]; v.textContent = b.stats[k]; msg.textContent = ''; compter();
    } });
    return el('label.stat', {}, el('span', {}, STATS[k]), v, i);
  });
  function compter() { const r = R.pointsStats - total(); reste.textContent = r ? `${r} point${r > 1 ? 's' : ''} à placer` : 'Tout est placé'; reste.classList.toggle('alerte', r > 0); }
  let occupe = false;
  async function enregistrer() {
    if (occupe) return;
    const r = R.pointsStats - total();
    const souci = !b.photo ? 'Il manque la photo.' : !b.nom ? 'Il manque le nom.' : !b.genre ? 'Choisis un genre.' : b.genre === 'chose' && !b.pronom ? 'Choisis un pronom pour cette chose.' : r ? `Il te reste ${r} point${r > 1 ? 's' : ''} à placer.` : '';
    if (souci) { msg.textContent = souci; return; }
    occupe = true;
    const pronom = b.genre === 'chose' ? b.pronom : { homme: 'il', femme: 'elle', extraterrestre: 'il' }[b.genre] ?? 'iel';
    const ok = await garderCarte({ ...b, pronom, id: 'c-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), techniques: [], cadre: 'normal', palmares: { victoires: 0, defaites: 0, ko: 0, serie: 0 }, auteur: lireProfil().pseudo, creee: Date.now() });
    if (ok) retour(); else { occupe = false; msg.textContent = 'Ton téléphone refuse la sauvegarde. Libère de la place ou quitte la navigation privée.'; }
  }
  peindre(); compter();
  e.append(...entete('Nouvelle carte', retour), apercu, el('.noir', {},
    el('label.titre-champ', { htmlFor: 'carte-nom' }, 'Son nom'), el('.champ', {}, nom),
    el('p.titre-champ', {}, 'Son genre'), genres, pronoms,
    el('p.titre-champ', {}, 'Ses stats ', reste), curseurs, msg,
    bouton('rouge.grand', 'Créer la carte', enregistrer)));
}
