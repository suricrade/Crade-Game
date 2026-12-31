// Jouer à distance : le salon (code, joueurs, lancement) et la partie partagée.
// Chaque téléphone fait tourner le même moteur. Celui qui agit publie l'état ; les choix secrets passent par des « gestes ».
import { REGLAGES } from './reglages.js';
import { el, bouton, entete, visage, panneau } from './dom.js';
import { aller, retour } from './nav.js';
import { lireReglage, garderReglage } from './stockage.js';
import { son } from './effets.js';
import { moiEnLigne, equipesLigne } from './preparation.js';
import { brancherLigne, recevoirEtat, surGestes } from './arene.js';
import * as M from './moteur.js';
import * as R from './reseau.js';

const MAX = REGLAGES.soiree.joueursMax, pause = (ms) => new Promise((r) => setTimeout(r, ms));
let S = null, ecran = null, message = '', attente = false;
const actif = (nom) => document.getElementById(nom)?.classList.contains('actif');

/* ---------- Partie partagée ---------- */
/** L'état en texte, sans les photos (elles sont rangées une fois pour toutes avec les joueurs). */
function serialiser(s) {
  const images = [], jeu = JSON.stringify(s, (_, v) => { if (typeof v !== 'string' || !v.startsWith('data:image')) return v; const qui = Object.keys(S.photos).find((k) => S.photos[k] === v); if (qui) return 'photo:' + qui; let i = images.indexOf(v); if (i < 0) i = images.push(v) - 1; return 'image:' + i; });
  return JSON.stringify({ images, jeu });
}
function lireEtat() {
  if (!S?.texte) return null; const { images, jeu } = JSON.parse(S.texte);
  return JSON.parse(jeu, (_, v) => (typeof v !== 'string' ? v : /^photo:h\d$/.test(v) ? S.photos[v.slice(6)] ?? null : /^image:\d+$/.test(v) ? images[+v.slice(6)] : v));
}
const LIAISON = {
  get moi() { return S.moi; },
  etat() { S.base = S.n; return lireEtat(); },
  serialiser, publier(t) { S.texte = t; S.aEnvoyer = t; pomper(); },
  gestes(jid) { const g = S.gestes[S.salon.places[+jid.slice(1)]]; return g && { cle: g.cle, v: JSON.parse(g.v) }; },
  geste(cle, v) { S.gestes[R.monUid()] = { cle, v: JSON.stringify(v) }; R.envoyerGeste(S.code, cle, v).catch(() => alerte(true)); },
};
/** Envoie le dernier état, un à la fois. Si quelqu'un a joué avant nous, c'est son état qui gagne. */
async function pomper() {
  const ici = S; if (ici.enVol) return; ici.enVol = true;
  while (S === ici && ici.aEnvoyer) {
    const t = ici.aEnvoyer, base = ici.base; ici.aEnvoyer = null;
    try {
      const autre = await R.publier(ici.code, base, t); alerte(false); if (S !== ici) return;
      if (!autre) { ici.base = base + 1; ici.n = Math.max(ici.n, ici.base); }
      else { ici.n = autre.n; ici.texte = autre.etat; ici.aEnvoyer = null; recevoirEtat(); }
    } catch (e) { if (S !== ici || e.code === 'ferme') break; alerte(true); await pause(1500); if (S === ici && ici.base === base) ici.aEnvoyer ??= t; }
  }
  ici.enVol = false;
}
function alerte(oui) {
  const deja = document.querySelector('.coupure'); if (!oui) return deja?.remove(); if (deja) return;
  document.getElementById('appli').append(el('.coupure', { role: 'status' }, 'Connexion perdue, on réessaie…'));
}
let verrou = null;
/** L'écran ne doit pas s'éteindre pendant qu'on attend les autres. */
async function veiller() { try { verrou = verrou?.released === false ? verrou : await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (S && !document.hidden) veiller(); });

/* ---------- Salon ---------- */
const enOrdre = () => Object.entries(S.joueurs).sort(([a, x], [b, y]) => x.arrive - y.arrive || (a < b ? -1 : 1));
const hote = () => S?.salon?.hote === R.monUid();
const fiche = () => { const { nom, photo, pronom, classe, phrase, attaque, defense } = moiEnLigne(); return { nom, photo, pronom, classe, phrase, attaque, defense }; };
function rangerPhotos() { S.salon?.places.forEach((u, i) => { if (S.joueurs[u]) S.photos['h' + i] = S.joueurs[u].photo; }); }
async function ouvrir(code) {
  const ici = S = { code, salon: null, joueurs: null, gestes: {}, photos: {}, n: null, base: 0, texte: '', partie: null };
  garderReglage('ligne', { code, quand: Date.now() }); brancherLigne(LIAISON); veiller();
  const arreter = await R.ecouter(code, {
    salon(d) { if (S === ici) { if (!d || d.phase === 'fermee') return perdu('Le salon est fermé.'); ici.salon = d; avancer(); } },
    joueurs(l) { if (S === ici) { const avant = ici.joueurs; ici.joueurs = l; if (avant) for (const [u, j] of Object.entries(l)) if (!avant[u]) son('entree2'); avancer(); } },
    gestes(l) { if (S === ici) { ici.gestes = l; if (actif('arene')) surGestes(); } },
    panne(e) { if (S === ici) perdu(dire(e)); },
  });
  if (S === ici) ici.arreter = arreter; else arreter();
}
/** Nouvelle photo du salon : on met à jour la partie, ou la liste des joueurs. */
function avancer() {
  const d = S.salon; if (!d || !S.joueurs) return; if (S.joueurs[R.monUid()]) S.vu = true; else if (S.vu) return perdu('L’hôte t’a retiré du salon.');
  const place = d.places.indexOf(R.monUid()), nouvelle = d.phase === 'jeu' && d.partie !== S.partie;
  if (d.phase === 'jeu' && place >= 0) {
    if (nouvelle) { S.photos = {}; S.n = null; S.aEnvoyer = null; } S.moi = 'h' + place; rangerPhotos();
    if (S.n == null || d.n > S.n) { const deMoi = d.auteur === R.monUid() && S.n != null; S.n = d.n; if (!deMoi) { S.texte = d.etat; S.aEnvoyer = null; if (actif('arene')) recevoirEtat(); } }
    if (nouvelle) { S.partie = d.partie; if (actif('ligne')) { son('versus'); return aller('arene'); } }
  }
  if (actif('ligne')) peindre();
}
function perdu(texte) { S?.arreter?.(); S = null; brancherLigne(null); garderReglage('ligne', null); alerte(false); message = texte; if (actif('arene')) retour(); else if (actif('ligne')) peindre(); }
const dire = (e) => ({ absent: 'Aucun salon avec ce code. Vérifie les lettres.', plein: `Le salon est plein (${MAX} joueurs).`, commence: 'La partie a déjà commencé. Attends la prochaine.', lent: 'Pas de réponse. Vérifie ta connexion.',
  'permission-denied': 'Firebase refuse l’accès : les règles ne sont pas encore en place.', 'auth/admin-restricted-operation': 'La connexion anonyme n’est pas activée dans Firebase.', 'auth/operation-not-allowed': 'La connexion anonyme n’est pas activée dans Firebase.', 'auth/configuration-not-found': 'La connexion anonyme n’est pas activée dans Firebase.' }[e.code ?? e] ?? 'Impossible de se connecter. Vérifie ta connexion et réessaie.');
async function tenter(f) { if (attente) return; attente = true; message = ''; peindre(); try { await f(); } catch (e) { console.warn('En ligne :', e.code ?? e.message); message = dire(e); } attente = false; if (actif('ligne')) peindre(); }
const creer = () => tenter(async () => { const vieux = lireReglage('ligne', null); if (vieux?.mien) R.fermerSalon(vieux.code).catch(() => {}); const code = await R.creerSalon(fiche()); await ouvrir(code); garderReglage('ligne', { code, quand: Date.now(), mien: true }); });
const rejoindre = (code) => tenter(async () => { const mien = lireReglage('ligne', null), non = await R.rejoindreSalon(code, fiche(), MAX); if (non) { if (mien?.code === code) garderReglage('ligne', null); throw { code: non }; } await ouvrir(code); if (mien?.code === code && mien.mien) garderReglage('ligne', { ...mien }); });
const lancer = () => tenter(async () => {
  const l = enOrdre().slice(0, MAX), noms = []; for (const [, j] of l) { let n = j.nom, i = 2; while (noms.includes(n.toLowerCase())) n = `${j.nom} ${i++}`; noms.push(n.toLowerCase()); j.nom = n; }
  S.photos = Object.fromEntries(l.map(([, j], i) => ['h' + i, j.photo]));
  const s = M.nouvellePartie(equipesLigne(l.map(([, j]) => j), S.salon.cartes), { mode: 'soiree', enligne: true, taille: S.salon.cartes, vies: REGLAGES.soiree.vies, gage: 'non', vues: lireReglage('vues2', []) });
  await R.majSalon(S.code, { phase: 'jeu', partie: s.id, places: l.map(([u]) => u), n: S.salon.n + 1, etat: serialiser(s), auteur: R.monUid() });
});
async function inviter() {
  const url = `${location.origin}${location.pathname}?salon=${S.code}`, text = `Rejoins ma partie de Crade game. Code : ${S.code}`;
  try { if (navigator.share) return await navigator.share({ title: 'Crade game', text, url }); await navigator.clipboard.writeText(`${text}\n${url}`); message = 'Lien copié. Colle-le dans la conversation.'; } catch (e) { if (e.name === 'AbortError') return; message = `Donne ce code à tes potes : ${S.code}`; } peindre();
}
function partir() {
  const p = panneau(ecran, hote() ? 'Fermer le salon ?' : 'Quitter le salon ?', el('p', {}, hote() ? 'La partie s’arrête pour tout le monde, et les photos sont effacées d’internet.' : 'Tu peux revenir avec le même code.'),
    bouton('rouge.centre', hote() ? 'Fermer' : 'Quitter', () => { p.fermer(); const { code } = S, h = hote(); perdu(''); (h ? R.fermerSalon(code) : R.quitterSalon(code)).catch(() => {}); }), bouton('gris.centre', 'Annuler', () => p.fermer()));
}

export function ecranLigne(e, { code } = {}) {
  ecran = e; const garde = lireReglage('ligne', null); peindre();
  if (S?.joueurs && S.joueurs[R.monUid()]) { if (S.salon.phase !== 'jeu') R.majJoueur(S.code, fiche(), S.joueurs[R.monUid()].arrive).catch(() => {}); } // la carte a pu changer
  else if (code && !S) { history.replaceState({ ...history.state, code: null }, ''); setTimeout(() => rejoindre(code), 0); }
  else if (!S && garde && Date.now() - garde.quand < 6 * 36e5) setTimeout(() => rejoindre(garde.code), 0);
}
function peindre() {
  if (!ecran || ecran.querySelector('.voile')) return; const ici = document.activeElement?.id === 'code-salon' && !attente ? ecran.querySelector('#code-salon').value : null;
  ecran.replaceChildren(...(S?.salon && S.joueurs ? vueSalon() : vueEntree())); if (ici != null) { const c = ecran.querySelector('#code-salon'); if (c) { c.value = ici; c.focus(); } }
}
function vueEntree() {
  const t = el('input', { type: 'text', id: 'code-salon', maxLength: 5, placeholder: 'CODE', autocomplete: 'off', autocapitalize: 'characters', autocorrect: 'off', spellcheck: false, enterkeyhint: 'go', 'aria-label': 'Code du salon', oninput: () => { t.value = t.value.toUpperCase().replace(/[^A-Z]/g, ''); }, onkeydown: (ev) => { if (ev.key === 'Enter') aller2(); } });
  const aller2 = () => { if (t.value.length < 5) { message = 'Le code fait 5 lettres.'; ecran.querySelector('.message').textContent = message; return t.focus(); } t.blur(); rejoindre(t.value); }, moi = fiche();
  return [entete('En ligne', retour), el('.noir', {}, el('p.doux', {}, 'Chacun sur son téléphone, où que vous soyez.'),
    el('.invites', {}, el('.invite-ligne', {}, el('button.invite-nom', { type: 'button', onclick: () => aller('joueur', { i: 0 }) }, visage({ id: 'h0', nom: moi.nom, photo: moi.photo }), el('b', {}, moi.nom), el('span', {}, 'modifier')))),
    el('h2', {}, 'On t’a donné un code ?'), el('.champ.code', {}, t), bouton('blanc.centre' + (attente ? '.attente' : ''), 'Rejoindre', aller2), el('p.message', { role: 'status' }, attente ? 'Connexion…' : message)),
  el('.pied', {}, bouton('rouge.grand' + (attente ? '.attente' : ''), 'Créer un salon', creer, 'Tu reçois un code à envoyer'))];
}
function vueSalon() {
  const l = enOrdre(), n = l.length, d = S.salon, h = hote(), joue = d.phase === 'jeu', dedans = d.places.includes(R.monUid()), finie = joue && /\\"phase\\":\\"fin\\"/.test(S.texte || d.etat), chef = S.joueurs[d.hote]?.nom ?? 'L’hôte';
  return [entete('Salon', retour, el('button.puce', { type: 'button', onclick: partir }, h ? 'Fermer' : 'Quitter')), el('.noir', {},
    el('button.code-salon', { type: 'button', 'aria-label': `Code ${[...S.code].join(' ')}, toucher pour inviter`, onclick: inviter }, el('span', {}, 'Code du salon'), el('b', {}, S.code)),
    n < MAX && bouton('blanc.centre', 'Inviter mes potes', inviter, 'Envoie le lien'),
    el('p.message', { role: 'status' }, attente ? 'Ça arrive…' : message),
    el('h2', {}, `${n} joueur${n > 1 ? 's' : ''}`), el('.invites', {}, l.map(([u, j], i) => { const moi = u === R.monUid(), libre = moi && !joue; return el('.invite-ligne', {}, el((libre ? 'button' : '') + '.invite-nom', libre ? { type: 'button', onclick: () => aller('joueur', { i: 0 }) } : {}, visage({ id: 'h' + i, nom: j.nom, photo: j.photo }), el('b', {}, j.nom), el('span', {}, libre ? 'modifier' : moi ? 'toi' : u === d.hote ? 'hôte' : 'prêt')),
      h && !moi && (!joue || finie) && el('button.croix', { type: 'button', 'aria-label': `Retirer ${j.nom}`, onclick: () => R.retirer(S.code, u) }, '×')); })),
    h && [el('h2', {}, 'Cartes par joueur'), el('.puces.egales', { role: 'group', 'aria-label': 'Cartes par joueur' }, REGLAGES.soiree.cartes.map((k) => el('button.puce', { type: 'button', 'aria-pressed': String(k === d.cartes), onclick: () => R.majSalon(S.code, { cartes: k }).catch(() => {}) }, `${k} cartes`)))],
    n === 2 && el('p.doux', {}, 'À deux, que des duels. À partir de trois, vous votez, dessinez et trouvez des excuses.')),
  el('.pied', {}, joue && dedans && !finie && bouton('rouge.grand', 'Reprendre la partie', () => aller('arene')),
    h ? (n < 2 ? bouton('rouge.grand.attente', 'On attend du monde', inviter) : (!joue || finie || !dedans) ? bouton('rouge.grand' + (attente ? '.attente' : ''), finie ? 'Rejouer' : 'Lancer la partie', lancer) : bouton('gris.centre', 'Recommencer à zéro', lancer)) : (!joue || finie || !dedans) && el('p.consigne.vote', {}, joue && !finie ? 'Partie en cours. Tu joueras la prochaine.' : `${chef} lance la partie`))];
}
