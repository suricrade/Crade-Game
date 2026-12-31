// Les cartes : apparence, création, collection, fiche.
import { REGLAGES } from './reglages.js';
import { el, bouton, entete, panneau } from './dom.js';
import { aller, retour } from './nav.js';
import { collection, carteParId, garderCarte, supprimerCarte, lireProfil } from './stockage.js';
import { recadrer } from './recadrage.js';
import { CADRES, EFFETS, EFFETS_CADRES, nomTitre } from './textes.js';
import { niveau, palmaresNeuf } from './moteur.js';
import { persoParId } from './personnages.js';

export const STATS = { int: 'Intelligence', force: 'Force physique', res: 'Résistance', surn: 'Pouvoir surnaturel' };
const GENRES = { homme: 'Homme', femme: 'Femme', bigenre: 'Bigenre', agenre: 'Agenre', extraterrestre: 'Extraterrestre', chose: 'Chose' };

export function carte(c, { classe = '', onclick, ...props } = {}) {
  return el((onclick ? 'button' : 'div') + '.carte.cadre-' + (c.cadre ?? 'normal') + (c.photo ? '' : '.sans-photo.fond' + [...c.nom].reduce((t, x) => t + x.codePointAt(0), 0) % 4) + (c.alter ? '.alter.alter-' + c.alter : '') + classe, { onclick, type: onclick && 'button', ...props },
    el('span.carte-photo', {}, c.photo && el('img', { src: c.photo, alt: '', draggable: false, decoding: 'sync' }),
      el('span.carte-nom', { style: { '--n': tailleNom(c.nom), '--m': plusLong(c.nom) } }, c.photo ? c.nom : coupable(c.nom))));
}
/** Largeur à prévoir : le mot le plus long, ou la moitié du nom s'il tient sur deux lignes. */
const tailleNom = (n) => Math.max(8, ...n.split(/[\s-]/).map((m) => m.length), n.length > 9 ? Math.ceil(n.length / 2) + 2 : n.length);
/** Sans photo, le nom prend toute la carte : sa taille dépend du mot le plus long. */
const plusLong = (n) => Math.max(4, ...n.split(/[\s-]/).map((m) => (m.length > 10 ? Math.ceil(m.length / 2) + 1 : m.length)), Math.ceil(n.length / 3));
/** Un mot de plus de 10 lettres peut se couper au milieu, avec un tiret. */
const coupable = (n) => n.replace(/[^\s-]{11,}/g, (m) => { const l = [...m], i = Math.ceil(l.length / 2); return l.slice(0, i).join('') + '\u00ad' + l.slice(i).join(''); });
export function technique(t, { onclick, sous, classe = '', ...props } = {}) {
  return el((onclick ? 'button' : 'div') + '.technique' + (encre(t.couleur, true) < .03 ? '.sombre' : '') + classe, { ...props, onclick, type: onclick && 'button', style: { '--c': t.couleur, color: encre(t.couleur) } },
    el('b', {}, t.nom), el('span', {}, sous ?? `${t.type === 'attaque' ? 'Attaque' : 'Défense'} niveau ${niveau(t)}, ${REGLAGES.techniques.utilisationsParPartie[niveau(t)]} fois par partie. Inventée par ${t.auteur}`));
}
/** Texte noir ou blanc selon la couleur du fond. */
export function encre(couleur, brute) {
  const g = (encre.g ??= el('canvas', { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }));
  g.fillStyle = '#000'; g.fillStyle = couleur; g.fillRect(0, 0, 1, 1);
  const lin = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  const lum = lin[0] * .2126 + lin[1] * .7152 + lin[2] * .0722;
  return brute ? lum : lum > .179 ? '#0a0a0a' : '#fff';
}
const barres = (stats) => el('.barres', {}, Object.entries(STATS).map(([k, nom]) => el('.ligne', {}, el('span', {}, nom), el('b', {}, stats[k]), el('.jauge', {}, el('i', { style: { width: stats[k] / REGLAGES.cartes.statMax * 100 + '%' } })))));

/* ---------- Collection ---------- */
export function ecranCollection(e) {
  const l = collection();
  e.append(entete('Ma collection', retour, el('span.compte', {}, l.length || '')), el('.noir', {},
    el('.grille', {}, el('button.carte.ajout', { type: 'button', onclick: () => aller('carte') }, el('span', {}, el('b', {}, '+'), 'Créer une carte')),
      l.map((c) => el('.vignette', {}, carte(c, { onclick: () => aller('fiche', { id: c.id }) }), el('small', {}, `${c.palmares.victoires} V  ${c.palmares.defaites} D`)))),
    !l.length && el('p.vide', {}, 'Un pote, une célébrité, un objet, des fesses : tout peut se battre.')));
}
export function ecranFiche(e, { id } = {}) {
  const c = carteParId(id); if (!c) return 'collection';
  const p = c.palmares, faits = persoParId[c.perso]?.faits;
  e.append(entete(c.nom, retour), el('.noir', {},
    el('.profil-carte', {}, carte(c), el('div', {},
      el('p', {}, el('b.gros', {}, CADRES[c.cadre]), EFFETS_CADRES[c.cadre]),
      el('.chiffres', {}, [['gagnés', p.victoires], ['perdus', p.defaites], ['KO', p.ko]].map(([n, v]) => el('div', {}, el('b', {}, v), n))),
      el('p.doux', {}, GENRES[c.genre], c.voleA && `. Carte volée à ${c.voleA}`))),
    c.titres.length > 0 && [el('h2', {}, 'Titres'), c.titres.map((t) => el('p.titre-gagne', {}, el('b', {}, nomTitre(c, t.id)), t.victime && ` (${t.victime}) `, ' ', EFFETS[t.id]))],
    el('h2', {}, 'Stats'), barres(c.stats),
    el('h2', {}, `Techniques ${c.techniques.length} sur ${REGLAGES.cartes.techniquesMax}`),
    c.techniques.length ? c.techniques.map((t) => technique(t)) : el('p.doux', {}, 'Une carte apprend en gagnant des duels.'),
    faits && [el('h2', {}, 'Le savais-tu ?'), faits.map((f) => el('p', {}, f))],
    el('.deux', {}, bouton('gris.centre', 'Modifier', () => aller('carte', { id })), bouton('gris.centre', 'Supprimer', () => { const q = panneau(e, `Supprimer ${c.nom} ?`, el('p', {}, 'Cette carte et son palmarès disparaissent pour de bon.'), bouton('rouge.centre', 'Supprimer', async () => { await supprimerCarte(id); q.fermer(); setTimeout(retour, 60); }), bouton('gris.centre', 'Annuler', () => q.fermer())); }))));
}

/* ---------- Création ---------- */
export function ecranCarte(e, { id } = {}) {
  const ancienne = carteParId(id);
  const R = REGLAGES.cartes, cles = Object.keys(STATS);
  const b = { photo: ancienne?.photo ?? null, nom: ancienne?.nom ?? '', genre: ancienne?.genre ?? null, pronom: ancienne?.genre === 'chose' ? ancienne.pronom : null, stats: { ...(ancienne?.stats ?? Object.fromEntries(cles.map((k) => [k, R.pointsStats / cles.length]))) } };
  const apercu = el('label.photo-carte', {}), msg = el('p.message', { role: 'status' }), reste = el('b.reste', {});
  const fichier = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choisir une photo', onchange: async () => {
    const f = fichier.files[0]; fichier.value = ''; if (!f) return; msg.textContent = '';
    try { const r = await recadrer(f, R.photo); if (r) { b.photo = r; peindre(); } } catch { msg.textContent = 'Photo illisible. Essaie avec une autre.'; }
  } });
  const nom = el('input', { type: 'text', id: 'carte-nom', value: b.nom, maxLength: R.nomMax, placeholder: 'Son nom', autocomplete: 'off', autocapitalize: 'words', autocorrect: 'off', spellcheck: false, enterkeyhint: 'done', oninput: lireNom, onchange: lireNom, onkeydown: (ev) => { if (ev.key === 'Enter') nom.blur(); } });
  // Pendant la frappe, seul le texte de l'aperçu change : reconstruire la carte à chaque lettre gêne le clavier de l'iPhone.
  function lireNom() {
    b.nom = nom.value.trim().replace(/\s+/g, ' '); msg.textContent = '';
    const etiquette = apercu.querySelector('.carte-nom'); if (!etiquette) return;
    const n = b.nom || 'Son nom'; etiquette.textContent = b.photo ? n : coupable(n);
    etiquette.style.setProperty('--n', tailleNom(n)); etiquette.style.setProperty('--m', plusLong(n));
  }
  function peindre() {
    apercu.querySelector('.carte')?.remove();
    const c = carte({ ...b, nom: b.nom || 'Son nom' });
    apercu.prepend(c); invite.textContent = b.photo ? 'Changer la photo' : 'Ajouter une photo (facultatif)';
  }
  const invite = el('span.invite', {});
  apercu.append(invite, fichier);
  const pronoms = el('.puces', { hidden: b.genre !== 'chose', role: 'group', 'aria-label': 'Pronom' });
  const puces = (hote, liste, cle, suite) => hote.append(...Object.entries(liste).map(([v, t]) => el('button.puce', { type: 'button', 'aria-pressed': String(b[cle] === v), onclick: (ev) => {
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
    return el('label.stat', {}, el('span', {}, STATS[k]), i, v);
  });
  function compter() { const r = R.pointsStats - total(); reste.textContent = r ? `${r} point${r > 1 ? 's' : ''} à placer` : 'Tout est placé'; reste.classList.toggle('alerte', r > 0); }
  let occupe = false;
  async function enregistrer() {
    if (occupe) return;
    lireNom(); // toujours ce qui est écrit dans le champ, même si le clavier n'a pas prévenu
    const r = R.pointsStats - total();
    const souci = !b.nom ? 'Il manque le nom.' : !b.genre ? 'Choisis un genre.' : b.genre === 'chose' && !b.pronom ? 'Choisis un pronom pour cette chose.' : r ? `Il te reste ${r} point${r > 1 ? 's' : ''} à placer.` : '';
    if (souci) { msg.textContent = souci; return; }
    occupe = true;
    const pronom = b.genre === 'chose' ? b.pronom : { homme: 'il', femme: 'elle', extraterrestre: 'il' }[b.genre] ?? 'iel';
    const ok = await garderCarte(ancienne ? { ...ancienne, ...b, pronom } : { ...b, pronom, id: 'c-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), techniques: [], cadre: 'normal', palmares: palmaresNeuf(), titres: [], rencontres: {}, auteur: lireProfil().pseudo, creee: Date.now() });
    if (ok) retour(); else { occupe = false; msg.textContent = 'Ton téléphone refuse la sauvegarde. Libère de la place ou quitte la navigation privée.'; }
  }
  peindre(); compter();
  e.append(entete(ancienne ? 'Modifier la carte' : 'Nouvelle carte', retour), el('.noir', {},
    el('.identite', {}, apercu, el('div', {}, el('label.titre-champ', { htmlFor: 'carte-nom' }, 'Nom'), el('.champ', {}, nom), el('p.titre-champ', {}, 'Genre'), genres, pronoms)),
    el('p.titre-champ', {}, 'Stats ', reste), curseurs), el('.pied', {}, msg, bouton('rouge.grand', ancienne ? 'Enregistrer' : 'Créer la carte', enregistrer)));
}
