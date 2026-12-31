// L'arène : roue des épreuves, votes, coups tordus, KO, fin. Marche pour un joueur, plusieurs potes ou la tour.
import { REGLAGES } from './reglages.js';
import { el, svg, bouton, panneau, visage } from './dom.js';
import { aller, remplacer, retour } from './nav.js';
import { carteParId, garderCarte, garderCarrieres, lirePartie, ecrirePartie, lireReglage, garderReglage } from './stockage.js';
import { carte, technique, STATS } from './cartes.js';
import { accord, nomTitre, dialogue, CADRES, EFFETS, intitule, VANNES, DERNIERS_MOTS } from './textes.js';
import { ouvrirRegles } from './regles.js';
import { persoParId } from './personnages.js';
import { MYTHOS, EPREUVES, EXCUSES, SURVIES, CHAOS, COUPS, GAGES, POUVOIRS, TOUR, ICONES, PHRASES, MISSIONS } from './epreuves.js';
import { son, dire, taire, eclabousser, confettis, secouer, hasard } from './effets.js';
import { jouerMini, jouerPatate, jouerGueule, ouvrirMicro, dessiner } from './mini.js';
import { jouerSeul, comparer } from './seul.js';
import { ouvrirJournal } from './journal.js';
import { lancerTour } from './preparation.js';
import * as M from './moteur.js';
import * as B from './bots.js';

let s = null, ecran = null, choix = {}, armees = {}, vueActuelle = '', scene = null, occupe = false;
const potes = () => s.mode === 'soiree';
let L = null, dernier = '', vuScene = 0, relance = null; // L : la liaison en ligne (enligne.js), ou null sur un seul téléphone
const mienne = (cid) => !L || proprio(cid) === L.moi;
/** Lance une suite de scènes. En ligne, chaque téléphone la joue de son côté. */
function jouerScene(x) { scene = x; if (L) { s.scene = x; s.sceneId = vuScene = (s.sceneId ?? 0) + 1; } }
const nomDe = (id) => (!potes() && id === 'moi' ? 'Toi' : M.joueur(s, id).nom);
const proprio = (cid) => s.cartes[cid].proprio;
const toi = (id) => !potes() && id === 'moi';
const duellistes = () => [s.duel.a, s.duel.b];
const humains = () => duellistes().filter((c) => M.humain(s, c));
const votantsHumains = () => M.votants(s).filter((j) => !j.bot);
const type = () => s.duel.ep.type;
const parVote = () => EPREUVES[type()].vote;
/** Version courte pour l'arène : « Masterclass + 2 titres ». */
const surnomCourt = (c) => { const n = c.titres.length; return c.pouvoir ? POUVOIRS[c.pouvoir][0] : c.cadre === 'normal' ? (n > 1 ? `${n} titres` : n ? nomTitre(c, c.titres[0].id) : '') : CADRES[c.cadre] + (n ? ` + ${n} titre${n > 1 ? 's' : ''}` : ''); };
const surnom = (c) => [c.cadre !== 'normal' && CADRES[c.cadre], ...c.titres.map((t) => nomTitre(c, t.id))].filter(Boolean);
const effet = (t) => (s.duel?.ep && !parVote() ? EPREUVES[type()].avance : t.type === 'attaque' ? '+1 voix' : '-1 voix adverse');

/** Recopie dans la collection (ou la carrière du personnage) ce que les cartes ont vécu. */
async function garder(...ids) {
  const l = ids.map((id) => M.sansPrets(s.cartes[id]));
  garderCarrieres(l.filter((c) => c.perso && !c.pouvoir && !carteParId(c.id)));
  for (const c of l) {
    const o = carteParId(c.id); if (!o || (!potes() && c.proprio !== 'moi')) continue;
    const { techniques, palmares, titres, cadre, rencontres } = structuredClone(c);
    if (!await garderCarte({ ...o, techniques, palmares, titres, cadre, rencontres })) { panneau(ecran, 'Progrès non enregistrés', el('p', {}, 'Ton téléphone a refusé la sauvegarde. Libère de la place, sinon tes victoires ne seront pas gardées.')); return; }
  }
}
export function ecranArene(e) { if (L) return areneLigne(e); s = lirePartie(); if (!s || s.enligne) return 'menu'; ecran = e; vueActuelle = ''; armees = {}; scene = s.scene ?? null; if (!s.duels && !s.vues.length) s.vues = lireReglage('vues2', []); if (s.phase === 'roue' && s.duel.ep) M.annulerEpreuve(s); choix = {}; occupe = false; peindre(); }

/** Enregistre la partie. Si le téléphone est plein, on lâche le dessin du journal, puis on prévient. */
function sauver() {
  if (L) { const t = L.serialiser(s); if (t !== dernier) { dernier = t; L.publier(t); } return true; }
  s.scene = scene; if (ecrirePartie(s)) return true; if (s.oeuvre) { delete s.oeuvre; if (ecrirePartie(s)) return true; }
  if (!s.plein) { s.plein = true; const ici = s; setTimeout(() => { if (ici === s) { const p = panneau(ecran, 'Téléphone plein', el('p', {}, 'La partie continue, mais ne ferme pas la page : elle n’est plus enregistrée.'), bouton('rouge.centre', 'Compris', () => p.fermer())); } }, 80); }
  return false;
}
/* ---------- Déroulé ---------- */
function commencerDuel(a, b) {
  let info = potes() && s.duels && s.duels % REGLAGES.flashTous === 0 ? M.flash(s) : null; if (L && info?.course) info = null; // une course n'a pas de sens à distance
  M.lancerDuel(s, a, b); choix = {};
  const x = dialogue(s.cartes[a], s.cartes[b]), moi = humains().length > 0, file = [];
  if (info) file.push({ type: 'flash', ...info });
  if (moi) file.push({ type: 'entree', carte: a }, { type: 'entree', carte: b });
  file.push({ type: 'versus' });
  if (x && moi && s.duels - (s.dernierDialogue ?? -9) >= REGLAGES.solo.duelsEntreDialogues) { file.push({ type: 'dialogue', ...x }); s.dernierDialogue = s.duels; }
  if (s.duel.chaos) file.push({ type: 'chaos' });
  jouerScene(file.reduceRight((suite, sc) => ({ ...sc, suite }), null));
}
/** L'arme est choisie : les bots se préparent, puis on joue. */
function entrer() {
  s.phase = 'vote'; armees = {}; const d = s.duel;
  for (const c of duellistes()) if (!M.humain(s, c)) {
    B.jouerTechnique(s, c); if (s.phase === 'roue') return peindre();
    B.magouiller(s, c); if (s.phase === 'roue') return peindre();
    if (!potes() && parVote() && votantsHumains().length) B.demander(s, c, 'moi');
  }
  if (type() === 'excuse') d.ep.ordre = [0, 1, 2, 3, 4];
  choixBots(); peindre();
}
/** Choix secrets des bots (excuse, baston), dans l'ordre des cartes. */
function choixBots() {
  const { ep } = s.duel, prochain = duellistes().find((c) => ep.choix[c] == null);
  if (!prochain || M.humain(s, prochain) || !['excuse', 'baston'].includes(ep.type)) return;
  ep.choix[prochain] = ep.type === 'excuse' ? hasard(excusesPour()) : hasard(Object.keys(COUPS));
  choixBots();
}
const excusesPour = () => { const { ep } = s.duel; return ep.ordre.filter((i) => !Object.values(ep.choix).includes(i)).slice(0, 3); };
const texteExcuse = (x) => (typeof x === 'number' ? EXCUSES[s.duel.ep.i].r[x] : x);
function depenser() { for (const [c, x] of Object.entries(armees)) if (x) M.utiliser(s, c, x.t.id, x.de); s.duel.refus = null; }
function apresManche() {
  armees = {}; noterPerles();
  if (s.duel.ko) { if (!M.humain(s, s.duel.ko.gagnant)) B.apprendre(s); garder(...duellistes()); }
  peindre();
}
function depouiller(votes = {}) {
  if (s.phase !== 'vote') return; depenser();
  M.resoudre(s, Object.fromEntries(M.votants(s).map((j) => [j.id, j.bot ? B.voter(s) : votes[j.id]]))); if (s.duel.barrage) { son('chaos'); dire('Égalité ! Barrage !'); return peindre(); } apresManche();
}
function resoudreBaston() {
  const { a, b, ep } = s.duel, x = ep.choix[a], y = ep.choix[b], st = s.cartes;
  if (x === y && st[a].stats.force === st[b].stats.force && !!(armees[a] || M.avantage(s, a)) === !!(armees[b] || M.avantage(s, b))) { ep.choix = {}; ep.pret = null; s.duel.refus = `${COUPS[x][0]} contre ${COUPS[x][0].toLowerCase()} ! On remet ça.`; choixBots(); return peindre(); } // égalité totale : on rejoue
  depenser();
  let g = COUPS[x][1] === y ? a : COUPS[y][1] === x ? b : null, raison = 'baston';
  if (!g) { const ta = M.avantage(s, a), tb = M.avantage(s, b); raison = ta !== tb ? 'technique' : 'force'; g = ta !== tb ? (ta ? a : b) : st[a].stats.force > st[b].stats.force ? a : b; }
  M.conclure(s, g, raison, { note: raison === 'baston' ? `${COUPS[ep.choix[g]][0]} bat ${COUPS[ep.choix[g === a ? b : a]][0]}.` : raison === 'force' ? 'Même coup : le plus costaud l’emporte.' : 'Même coup : le coup de pouce fait la différence.' }); apresManche();
}
async function lancerMini() {
  if (occupe) return; occupe = true; const ici = s, t = type(), i = s.duel.ep.i; taire();
  const micro = t === 'gueule' ? await ouvrirMicro() : null;
  if (t === 'gueule' && !micro) { occupe = false; if (ici !== s) return; s.sansMicro = true; M.annulerEpreuve(s); armees = {}; peindre(); const p = panneau(ecran, 'Pas de micro', el('p', {}, 'Ton téléphone refuse le micro. Pas grave : choisissez une autre arme.'), bouton('rouge.centre', 'Compris', () => p.fermer())); return; }
  depenser(); sauver();
  const { a, b } = s.duel, bas = M.humain(s, a) ? a : b, haut = bas === a ? b : a;
  const camp = (c) => ({ id: c, nom: potes() ? nomDe(proprio(c)) : s.cartes[c].nom, stats: s.cartes[c].stats, humain: M.humain(s, c), avance: M.avantage(s, c) });
  const r = t === 'patate' ? await jouerPatate(ecran, i, camp(a), camp(b)) : t === 'gueule' ? await jouerGueule(ecran, i, camp(a), camp(b), micro) : await jouerMini(ecran, t, i, camp(bas), camp(haut));
  occupe = false; if (!r || ici !== s || s.phase !== 'vote') return;
  M.conclure(s, r.gagnant, t, { note: r.note, fait: r.fait }); apresManche();
}
/** Égalité entre potes : une dégaine immédiate, sans stats ni technique. */
async function lancerBarrage() {
  if (occupe) return; occupe = true; const ici = s, { a, b } = s.duel; taire();
  const camp = (c) => ({ id: c, nom: nomDe(proprio(c)), stats: { surn: 5 }, humain: true, avance: false }), r = await jouerMini(ecran, 'degaine', 0, camp(a), camp(b));
  occupe = false; if (!r || ici !== s || !s.duel?.barrage) return; M.finirBarrage(s, r.gagnant, r.note); apresManche();
}
async function lancerDessin(cid) {
  if (occupe) return; occupe = true; const ici = s, d = s.duel, ep = d.ep;
  const image = await dessiner(ecran, M.question(s).texte, nomDe(proprio(cid))); occupe = false;
  if (!image || ici !== s || d.ep !== ep) return; ep.choix[cid] = image; peindre();
}
/** On garde les perles de la soirée pour la une du journal. */
function noterPerles() {
  const d = s.duel, r = d.res, c = s.cartes[r.vainqueur], x = d.ep.choix?.[r.vainqueur]; if (!x || !M.humain(s, r.vainqueur)) return;
  if (type() === 'excuse') s.perles = [...(s.perles ?? []), { nom: c.nom, sujet: EXCUSES[d.ep.i].t, texte: texteExcuse(x) }].slice(-6);
  if (type() === 'dessin') s.oeuvre = { nom: nomDe(c.proprio), sujet: M.question(s).texte, image: x };
}

function peindre() {
  if (s.phase === 'choix' && M.actif(s).bot) commencerDuel(...B.choisirDuel(s));
  sauver();
  const d = s.duel, cleVue = scene ? scene.type : s.phase, v = [cleVue, scene?.carte, d?.manche, d?.a, d?.b, d?.ep?.type, d?.ep?.i, d?.ep?.pret, d?.ep?.ouvert, !!d?.barrage, cleVue === 'choix' && potes() && !!choix.moi].join();
  const change = v !== vueActuelle;
  const vue = { flash: vueFlash, entree: vueEntree, champion: vueEntree, versus: vueVersus, dialogue: vueDialogue, chaos: vueChaos, choix: vueChoix, roue: vueArmes, vote: vueDuel, resultat: vueDuel, ko: vueKo, fin: vueFin }[cleVue]();
  ecran.replaceChildren(...[vue].flat(3).filter(Boolean));
  ecran.dataset.vue = cleVue; ecran.classList.toggle('entre', change);  ecran.classList.toggle('bourre', d?.chaos === 'bourre' && ['vote', 'resultat', 'roue'].includes(cleVue));
  // Changement d'étape : on remonte, et on ignore un instant les touches (double tapotage).
  if (change) {
    if (vueActuelle) { const e = ecran; e.inert = true; setTimeout(() => { e.inert = false; }, REGLAGES.antiDoubleTapMs); }
    vueActuelle = v; ecran.scrollTop = 0; ambiance(cleVue);
  }
  if (L) guetter();
  if (L) dernier = L.serialiser(s); // ce que l'affichage a noté au passage n'est pas à publier
}
/** Sons et projections à l'arrivée d'une vue. */
function ambiance(v) {
  const q = (x) => ecran.querySelector(x);
  const ici = scene, apres = (ms) => setTimeout(() => { if (scene === ici && !ecran.hidden && !ecran.querySelector('.voile')) passer(); }, ms);
  if (v === 'entree' || v === 'champion') {
    const c = v === 'champion' ? champion() : s.cartes[scene.carte], b = scene.carte === s.duel?.b; son(b ? 'entree2' : 'entree'); son('foule');
    const deja = v !== 'champion' && c.entrees > 1 && vecu(c);
    dire(v === 'champion' ? `${c.nom} ! ${potes() ? 'Champion de la soirée' : 'Le grand gagnant'} !` : deja ? `${c.nom} ! ${deja}` : b ? `Et en face… ${c.nom} !` : `Dans le coin rouge… ${c.nom} !`);
    setTimeout(() => { if (scene === ici) { secouer(q('.entree'), true); eclabousser(q('.star'), 34); } }, 430);
    if (v === 'champion') confettis(160); else apres(c.entrees > 1 ? REGLAGES.entrees.court : REGLAGES.entrees.perso);
  }
  if (v === 'versus') { son('versus'); setTimeout(() => { if (scene === ici) secouer(q('.versus'), true); }, 260); apres(REGLAGES.entrees.versus); }
  if (v === 'flash') { son('flash'); dire('Flash info !', { pitch: 1 }); }
  if (v === 'roue' && !M.humain(s, s.duel.choisit)) choixDuBot();
  if (v === 'chaos') { son('chaos'); secouer(q('.scene'), true); dire(CHAOS[s.duel.chaos][0]); }
  if (v === 'resultat') setTimeout(() => { const p = q('.perd .porte'); if (!p) return; son('coup'); eclabousser(p, 24); secouer(q('.piste')); }, 480);
  if (v === 'ko') setTimeout(() => { son('ko'); dire('K.O. !', { rate: .8 }); eclabousser(q('.piste.ko .porte'), 60); secouer(q('.piste'), true); }, 180);
  if (v === 'fin') { const g = potes() || s.gagnant === 'moi'; son(g ? 'victoire' : 'defaite'); if (g) confettis(); }
}

/* ---------- Éléments communs ---------- */
function bandeau() {
  const d = s.duel, lice = d ? duellistes().map(proprio) : s.phase === 'fin' ? [s.gagnant] : [M.actif(s).id], l = s.joueurs.filter((j) => !j.jury);
  return el('header.bandeau', { style: { '--n': l.length } }, el('button.quitter', { type: 'button', 'aria-label': 'Mettre en pause', onclick: retour }, svg('', '0 0 24 24', 'M5 3 10 3 9 21 4 21ZM14 3 20 3 19 21 14 21Z')),
    l.map((j) => { const n = M.vivantes(s, j.id).length, fiche = potes() && s.phase !== 'fin' && (!L || (j.id !== L.moi && !j.absent)); return el((fiche ? 'button' : '') + '.siege' + (n ? '' : '.sorti') + (lice.includes(j.id) ? '.lice' : '') + (s.prime === j.id ? '.prime' : ''), fiche ? { type: 'button', 'aria-label': `Mission et pouvoirs de ${j.nom}`, onclick: () => (L ? ficheLigne(j) : ficheJoueur(j)) } : {}, el('.siege-tete', {}, visage(j), !j.bot && el('i.sous', { 'aria-label': `${j.pieces} pièces` }, j.pieces)), el('span.siege-nom', {}, nomDe(j.id)), el('span.points', { role: 'img', 'aria-label': `${n} cartes debout` }, M.cartesDe(s, j.id).map((c) => el('i' + (c.ko ? '.mort' : '')))) ); }),
    el('button.quitter', { type: 'button', 'aria-label': 'Les règles', onclick: () => ouvrirRegles(ecran) }, el('b', {}, '?')));
}
const GOUTTE = 'M10 0C11 12 10 20 14 29 18 38 15 46 10 46S2 38 6 29C10 20 9 12 10 0Z';
const MOTS = ['PAF', 'SCHLAK', 'OUPS', 'BIM', 'SPLOTCH', 'BAM'];
const foule = () => [el('.foule.loin', {}), el('.foule', {})];
function piste(coins) { const r = s.duel.res; return el('.piste' + (r ? `.anim-${r.anim}` : ''), {}, el('.rayons', {}), foule(), coins[0], el('span.contre', {}, 'contre'), coins[1], r && el('b.paf' + (r.perdant === s.duel.a ? '.g' : '.d'), {}, MOTS[r.anim])); }
function coin(cid, { onclick, montre } = {}) {
  const d = s.duel, r = d.res, dessins = d.ep?.type === 'dessin' && duellistes().every((x) => d.ep.choix[x]), c = dessins ? { ...s.cartes[cid], photo: d.ep.choix[cid], cadre: 'normal', alter: null } : s.cartes[cid], secret = !r && d.ep?.type === 'baston' && humains().length === 2, t = secret ? null : M.techJouee(s, cid) ?? armees[cid]?.t, preteur = d.tech[cid] && M.techJouee(s, cid) && d.tech[cid].de !== cid && s.cartes[d.tech[cid].de];
  const pleines = d.vies[cid];
  return el('.coin' + (r ? (r.gagnant === cid ? '.gagne' : '.perd') : ''), {},
    el('.porte' + (dessins ? '.dessin' : '') + (M.hantee(s, cid) ? '.hantee' : ''), {}, carte(c, onclick ? { onclick, 'aria-label': `Voter pour ${c.nom}` } : {}), t && el('.joue', {}, technique(t, { sous: preteur ? `Renfort de ${preteur.nom}` : effet(t) })), montre && el('b.montre', {}, montre)),
    el('.sous-carte', {}, el('.vies', { role: 'img', 'aria-label': `${pleines} vies` }, Array.from({ length: d.max[cid] }, (_, i) => svg(i < pleines ? 'goutte' : 'goutte vide' + (r?.perdant === cid && i < pleines + r.degats ? ' tombe' : ''), '0 0 20 47', GOUTTE))), el('span', {}, toi(c.proprio) ? 'Ta carte' : nomDe(c.proprio))),
    el('small.surnom', {}, surnomCourt(c)));
}
function comparatif() {
  const { a, b } = s.duel, q = M.question(s), A = s.cartes[a], Z = s.cartes[b], mot = parVote() || type() === 'baston' ? 'si égalité' : 'ça aide';
  return el('.comparatif', {}, Object.entries(STATS).map(([k, nom]) => el('.stat-duel' + (k === q.stat ? '.cle' : ''), {}, el('span', {}, nom.split(' ')[0]), el('b', {}, `${A.stats[k]} - ${Z.stats[k]}`), k === q.stat && el('small', {}, mot))));
}
const annonce = () => { const d = s.duel; if (d.info) return d.info; if (d.manche > 1) return `Manche ${d.manche}`; if (d.express) return 'Duel express : une seule vie'; const qui = nomDe(d.auteur), c = proprio(d.b); return toi(d.auteur) ? 'Tu attaques' : `${qui} attaque ${toi(c) ? 'ta carte' : nomDe(c)}`; };
function enonce() {
  const q = M.question(s), t = type();
  return el('.enonce', {}, el('small', {}, el('b.etiquette', {}, EPREUVES[t].nom), ' ', s.duel.res ? `Manche ${s.duel.manche}` : annonce(), s.duel.chaos && el('button.etiquette.rouge', { type: 'button', onclick: () => { const p = panneau(ecran, CHAOS[s.duel.chaos][0], el('p', {}, CHAOS[s.duel.chaos][1]), bouton('gris.centre', 'Compris', () => p.fermer())); } }, CHAOS[s.duel.chaos][0], ' ?')),
    t === 'plus' ? el('p', {}, intitule(q.texte)[0], el('b', {}, `${intitule(q.texte)[1]} ?`)) : el('p', {}, el('b', {}, t === 'mytho' ? EPREUVES.mytho.regle : t === 'patate' ? `La bombe : ${q.texte[0].toLowerCase()}${q.texte.slice(1)}` : t === 'dessin' ? `À dessiner : ${q.texte[0].toLowerCase()}${q.texte.slice(1)}` : q.texte)));
}

/* ---------- Scènes ---------- */
const passer = () => { scene = scene.suite ?? null; peindre(); };
const vueDialogue = () => [bandeau(), el('button.scene', { type: 'button', onclick: passer }, el('h1', {}, scene.titre),
  scene.lignes.map(({ carte: id, texte }, i) => el('.replique' + (i ? '.inverse' : ''), {}, carte(s.cartes[id]), el('div', {}, el('b', {}, s.cartes[id].nom), surnom(s.cartes[id]).length > 0 && el('small', {}, surnom(s.cartes[id]).join(', ')), el('p.bulle', {}, texte)))),
  el('span.doux', {}, 'Touche pour lancer le duel'))];
const vueChaos = () => [bandeau(), el('button.scene.chaos', { type: 'button', onclick: passer }, el('.rayons', {}), el('span.chaos-sur', {}, 'Duel chaos'), el('h1', {}, CHAOS[s.duel.chaos][0]), el('p', {}, CHAOS[s.duel.chaos][1]), el('span.doux', {}, 'Touche pour continuer'))];

const phraseDe = (c) => c.phrase ?? TOUR.find(([p]) => p === c.perso)?.[2] ?? PHRASES[[...c.nom].reduce((t, x) => t + x.codePointAt(0), 0) % PHRASES.length];
const portrait = (c) => el('.star' + (c.alter ? '.alter.alter-' + c.alter : ''), {}, c.photo ? el('img', { src: c.photo, alt: '' }) : el('b.initiale', {}, [...c.nom][0]));
/** En soirée, on sacre le pote, pas la carte qu'il a volée. */
function champion() { const c = s.cartes[scene.carte], j = M.joueur(s, s.gagnant); return potes() ? { ...c, nom: j.nom, photo: j.photo ?? (c.nom.startsWith(j.nom) ? c.photo : null), alter: null, phrase: Object.values(s.cartes).find((x) => x.nom === j.nom)?.phrase ?? c.phrase } : c; }
/** Dès la deuxième entrée, le présentateur raconte ce que la carte a vécu. */
function vecu(c) {
  const v = c.victimes, J = M.joueur(s, c.proprio), j = nomDe(c.proprio), n = c.entrees, vole = c.origine && c.origine !== c.proprio, moi = j === 'Toi';
  const l = [ // tout ce qui est vrai, du plus savoureux au plus banal ; on avance d'une vanne à chaque entrée
    vole && v?.includes(j) && `A mis KO ${j}. Bosse pour ${j}. On appelle ça une carrière.`,
    vole && `Volée à ${nomDe(c.origine)}, qui suit une thérapie.`,
    vole && v?.length && `${v.length} KO. ${nomDe(c.origine)} fait semblant de pas voir.`,
    M.vivantes(s, c.proprio).length === 1 && `Dernière carte de ${moi ? 'ton équipe' : j}. Prévoyez une tenue sombre.`,
    v?.length > 1 ? `${v.length} KO ce soir. La police parle d’un profil.` : v?.length && `${v[0]} : affaire classée sans suite.`,
    !moi && !J.bot && J.stats.pertes >= 5 && `${j} a perdu ${J.stats.pertes} vies. Personne n’ose intervenir.`,
    potes() && s.joueurs.length > 2 && !J.stats.flair && s.duels >= 4 && `${j} : zéro bon vote. Ses ex confirment.`,
    J.missions >= 2 && `${j} a réussi ${J.missions} missions. Repensez à ce qu’il s’est passé ce soir.`,
    !moi && !J.bot && J.pieces === 0 && `${j} a 0 pièce. Le Lydia tourne.`,
    n >= 3 && !v?.length && `${n}e entrée, zéro KO. On le garde pour la photo.`,
    n >= 4 && `${n}e entrée. Toujours personne pour l’attendre.`,
  ].filter(Boolean);
  if (l.length < 2) l.push('Toujours en vie. L’enquête continue.', 'De retour. On avait changé les serrures.', 'Le retour que personne n’a demandé.');
  return l[(n - 2) % l.length];
}
/** L'entrée de star : lumière, tête, nom, phrase. */
function vueEntree() {
  const fin = scene.type === 'champion', c = fin ? champion() : s.cartes[scene.carte], b = !fin && scene.carte === s.duel.b, nom = !fin && c.base ? c.base : c.nom, p = c.palmares, deja = !fin && c.entrees > 1;
  const fiche = [surnom(c).join(', '), p.ko ? `${p.ko} KO` : deja || fin ? '' : 'Première sortie', Object.entries(c.stats).sort((x, y) => y[1] - x[1])[0]].flatMap((x) => (Array.isArray(x) ? `${STATS[x[0]].split(' ')[0]} ${x[1]}` : x || []));
  return el('button.scene.entree' + (b ? '.droite' : '') + (fin ? '.champion' : ''), { type: 'button', onclick: passer }, el('.rayons', {}), el('.vitesse', {}), foule(), portrait(c), el('.projo.un', {}), el('.projo.deux', {}),
    el('.annonce', {}, el('small', {}, fin ? (potes() ? 'Champion de la soirée' : 'Le grand gagnant') : `${b ? 'Et en face' : 'Dans le coin rouge'}${toi(c.proprio) ? '' : c.nom.startsWith(nomDe(c.proprio)) ? '' : `, pour ${nomDe(c.proprio)}`}`), el('h1', { style: { '--n': taille(nom) } }, nom), !fin && c.suite && el('b.suite', {}, c.suite), el('.palma', {}, fiche.map((x) => el('span', {}, x))), el('p.bulle' + (deja ? '.vecu' : ''), {}, deja ? vecu(c) : `« ${phraseDe(c)} »`)));
}
/** Largeur d'un nom coupé en deux lignes au plus : le mot le plus long, ou la moitié du tout. */
const taille = (nom) => Math.max(5, Math.ceil([...nom].length / 2) + 1, ...nom.split(' ').map((m) => [...m].length));
const affiche = (cid) => { const c = s.cartes[cid], n = c.base ?? c.nom; return el('b', { style: { '--n': taille(n) } }, n, c.suite && el('small', {}, c.suite)); };
const vueVersus = () => el('button.scene.versus', { type: 'button', onclick: passer }, el('.moitie.g', {}, portrait(s.cartes[s.duel.a]), affiche(s.duel.a)), el('.moitie.d', {}, portrait(s.cartes[s.duel.b]), affiche(s.duel.b)), el('span.vs', {}, 'VS'));
function vueFlash() {
  const l = s.joueurs.filter((j) => !j.bot), f = scene, donner = (j) => { j.pieces = Math.max(0, j.pieces + f.course); son(f.course > 0 ? 'piece' : 'faux'); passer(); };
  return el('.scene.flash', {}, el('.rayons', {}), el('span.chaos-sur', {}, 'Flash info'), el('h1', {}, f.titre), el('p', {}, f.texte), f.course ? [el('b', {}, f.course > 0 ? 'Qui a gagné ?' : 'Qui a perdu ?'), el('.qui', {}, l.map((j) => el('button', { type: 'button', onclick: () => donner(j) }, visage(j), el('span', {}, j.nom)))), bouton('gris.centre', 'Personne', passer)] : bouton('blanc.centre', 'Noté', passer));
}
/* ---------- Fiche d'un joueur : mission secrète, fantôme ---------- */
const repeindre = () => { sauver(); if (!scene && !occupe && !(s.phase === 'roue' && !M.humain(s, s.duel.choisit))) peindre(); };
function ficheJoueur(j) {
  if (scene || occupe) return; const mort = !M.vivantes(s, j.id).length;
  const p = panneau(ecran, `${j.nom}. ${j.pieces} pièce${j.pieces > 1 ? 's' : ''}`,
    s.prime === j.id && el('p.consigne', {}, `Tête à prix : ${REGLAGES.prime} pièces pour qui met KO une de ses cartes.`),
    mort && el('p', {}, 'Fantôme. Tu votes, tu hantes une carte par duel, et avec 6 pièces tu peux revenir une fois.'),
    mort && M.peutRevenir(s, j) && bouton('rouge.centre', 'Revenir d’entre les morts', () => { p.fermer(); choixRetour(j); }, `${REGLAGES.fantomes.retour} pièces`),
    el('h2', {}, 'Mission secrète'), el('p.doux', {}, `Réussis-la en douce : +${REGLAGES.missions.gain} pièces.${j.missions ? ` Déjà ${j.missions} réussie${j.missions > 1 ? 's' : ''}.` : ''}`),
    bouton('blanc.centre', 'Voir ma mission', () => {
      const p2 = p; p2.remplir(`${j.nom}, rien que pour toi`, el('p.gage', {}, MISSIONS[j.mission]), j.missionDuel === s.duels ? el('p.consigne', {}, 'Une mission par duel. Celle-ci pourra être validée au prochain.') : bouton('rouge.centre', 'Mission réussie', () => { if (M.missionReussie(s, j.id)) son('piece'); p2.fermer(); setTimeout(repeindre, 60); }, `+${REGLAGES.missions.gain} pièces, avec témoin`), bouton('gris.centre', 'Trop dur, une autre', () => { M.nouvelleMission(s, j); sauver(); p2.fermer(); }), bouton('gris.centre', 'Cacher', () => p2.fermer()));
    }, 'Que personne ne regarde'), bouton('gris.centre', 'Fermer', () => p.fermer()));
}
function choixRetour(j) {
  setTimeout(() => { const p = panneau(ecran, 'Quelle carte se relève ?', el('.grille.petite', {}, M.relevables(s, j).map((c) => carte(c, { onclick: () => { if (!M.revenir(s, j.id, c.id)) return; p.fermer(); son('fantome'); dire(`${j.nom} revient d'entre les morts !`); setTimeout(repeindre, 60); } }))), bouton('gris.centre', 'Annuler', () => p.fermer())); }, 80);
}
/** Les éliminés s'en mêlent : -1 voix, ou un coup de pouce pour l'autre. */
function boutonFantomes() {
  const l = M.fantomes(s).filter((j) => !L || j.id === L.moi), d = s.duel; if (!l.length || d.hante) return d?.hante?.manche === d.manche && el('p.consigne', {}, `${M.joueur(s, d.hante.par).nom} hante ${s.cartes[d.hante.cid].nom} : ${parVote() ? '-1 voix' : 'avantage à l’autre'}.`);
  const viser = (p, j) => p.remplir(`${j.nom}, tu hantes qui ?`, el('p.doux', {}, `${parVote() ? 'Sa carte perd 1 voix.' : 'L’adversaire reçoit un coup de pouce.'} Si elle perd la manche, tu gagnes 1 pièce.`), duellistes().map((c) => bouton('blanc.centre', s.cartes[c].nom, () => { if (s.duel === d && M.hanter(s, j.id, c)) { son('fantome'); p.fermer(); setTimeout(repeindre, 60); } })), bouton('gris.centre', 'Annuler', () => p.fermer()));
  return el('button.fantome', { type: 'button', onclick: () => { const p = panneau(ecran, 'Quel fantôme ?', l.map((j) => bouton('blanc.centre', j.nom, () => viser(p, j)))); if (l.length === 1) viser(p, l[0]); } }, l.length === 1 ? `${l[0].nom} peut hanter ce duel` : 'Les fantômes peuvent hanter ce duel');
}

/* ---------- Choix des cartes ---------- */
function vueChoix() {
  const moi = M.actif(s).id, main = !L || moi === L.moi, moiNom = toi(moi) || (L && main) ? 'À toi' : `À ${nomDe(moi)}`;
  const rang = (j) => el('.rang', { style: { '--k': Math.max(s.taille ?? 3, M.cartesDe(s, j.id).length) } }, el('.rang-joueur', {}, visage(j), el('span', {}, nomDe(j.id))), el('.rang-cartes', {}, M.cartesDe(s, j.id).map((c) => {
    const cote = j.id === moi ? 'moi' : 'lui', pris = choix[cote] === c.id;
    return c.ko ? carte(c, { classe: '.hs' }) : !main ? carte(c) : carte(c, { classe: pris ? '.prise' : choix[cote] ? '.estompe' : '', 'aria-pressed': String(pris), onclick: () => { choix[cote] = pris ? null : c.id; son('touche'); peindre(); } });
  })));
  const resume = (id, vide) => { const c = s.cartes[id]; return el('div', {}, el('b', {}, c ? c.nom : vide), c && el('span', {}, [...surnom(c), c.pouvoir ? POUVOIRS[c.pouvoir][1] : c.techniques.map((t) => t.nom).join(', ')].filter(Boolean).join('. '))); };
  const l = s.joueurs.filter((j) => M.cartesDe(s, j.id).length), autres = l.filter((j) => j.id !== moi), vivantes = autres.flatMap((j) => M.vivantes(s, j.id)), miennes = M.vivantes(s, moi);
  if (vivantes.length === 1) choix.lui = vivantes[0].id; if (miennes.length === 1) choix.moi = miennes[0].id;
  const deuxTemps = autres.length > 3 && choix.moi, retours = M.fantomes(s).filter((j) => (!L || j.id === L.moi) && M.peutRevenir(s, j));
  return [bandeau(), el('.noir.plateau' + (s.taille === 2 && potes() ? '.duo' : ''), {}, s.duels === 0 && potes() && !L && el('p.doux', {}, 'Touche ta tête en haut : ta mission secrète t’attend.'), retours.map((j) => el('button.fantome', { type: 'button', onclick: () => choixRetour(j) }, `${j.nom} peut revenir d’entre les morts`)),
    el('h2', {}, !main ? `${nomDe(moi)} choisit son combat` : deuxTemps ? `${moiNom}. Choisis ta cible` : `${moiNom}. Choisis ta carte et ta cible`), !deuxTemps && [rang(M.joueur(s, moi)), el('.trait-fin', {})], autres.map(rang)),
    !main ? el('.pied', {}, el('p.consigne.vote', {}, `C’est à ${nomDe(moi)} de jouer`)) : el('.pied', {}, el('.resume', {}, deuxTemps ? el('button', { type: 'button', 'aria-label': 'Changer ma carte', onclick: () => { choix.moi = null; peindre(); } }, resume(choix.moi, 'Ta carte')) : resume(choix.moi, 'Ta carte'), el('span.contre', {}, 'contre'), resume(choix.lui, 'Ta cible')), bouton('rouge.grand' + (choix.moi && choix.lui ? '' : '.attente'), 'Au combat', () => { if (choix.moi && choix.lui) { commencerDuel(choix.moi, choix.lui); peindre(); } }))];
}

/* ---------- Le choix des armes ---------- */
function vueArmes() {
  const d = s.duel, c = s.cartes[d.choisit], h = M.humain(s, d.choisit) && mienne(d.choisit), autre = s.cartes[d.choisit === d.a ? d.b : d.a], libres = M.libres(s), j = M.joueur(s, c.proprio);
  const pourquoi = d.relance ?? (d.manche === 1 ? 'Qui est attaqué choisit l’arme.' : 'Qui perd choisit la suite.');
  const tuile = (t) => { const st = EPREUVES[t].stat, ok = libres.includes(t); return el('button.arme' + (ok ? '' : '.usee'), { type: 'button', 'data-t': t, disabled: !ok || !h, onclick: (ev) => prendreArme(t, ev.currentTarget) }, svg('', '0 0 24 24', ICONES[t][0]), el('b', {}, EPREUVES[t].nom), el('span', {}, !ok ? 'se repose' : ICONES[t][1]), ok && ['marteau', 'jauge', 'degaine', 'baston'].includes(t) && c.stats[st] > autre.stats[st] && el('i.fort', { role: 'img', 'aria-label': `Avantage ${STATS[st].split(' ')[0].toLowerCase()}` }, '▲')); };
  return [bandeau(), piste([coin(d.a), coin(d.b)]), el('.noir.arsenal', {}, el('h2', {}, `${toi(j.id) || (L && h) ? 'Choisis ton arme' : `${j.nom} choisit l’arme`}`), el('p.doux', {}, pourquoi), el('.armes', {}, M.possibles(s).map(tuile)),
    h && d.manche === 1 && !d.chaos && el('button.tordu' + (j.pieces >= REGLAGES.pieces.chaos ? '' : '.cher'), { type: 'button', onclick: () => j.pieces >= REGLAGES.pieces.chaos && choixChaos() }, el('b', {}, 'Mettre le chaos'), el('small', {}, `${REGLAGES.pieces.chaos} pièces, tu en as ${j.pieces}`)))];
}
function prendreArme(t, tuile) {
  if (s.phase !== 'roue' || s.duel.ep) return; M.choisirEpreuve(s, t); const ici = s, ep = s.duel.ep; ecran.inert = true;
  tuile?.classList.add('prise'); son('roue'); dire(EPREUVES[t].nom.replace('…', ''), { rate: 1.05 }); eclabousser(tuile, 24);
  setTimeout(() => { ecran.inert = false; if (ici === s && s.duel?.ep === ep && s.phase === 'roue') entrer(); }, 650);
}
function choixDuBot() {
  const ici = s, d = s.duel, m = d.manche;
  const aller = () => { if (ici !== s || s.duel !== d || d.manche !== m || d.ep || s.phase !== 'roue' || ecran.hidden) return; if (ecran.querySelector('.voile')) return setTimeout(aller, 300); const t = B.choisirEpreuve(s); prendreArme(t, ecran.querySelector(`[data-t=${t}]`)); };
  setTimeout(aller, REGLAGES.reflexionBot);
}
function choixChaos() {
  const p = panneau(ecran, 'Quel chaos ?', M.chaosPossibles(s).map((c) => el('button.article', { type: 'button', onclick: () => { if (!M.mettreChaos(s, s.duel.choisit, c)) return; p.fermer(); setTimeout(() => { jouerScene({ type: 'chaos' }); peindre(); }, 60); } }, el('b', {}, CHAOS[c][0]), el('span', {}, CHAOS[c][1]))), bouton('gris.centre', 'Annuler', () => p.fermer()));
}

/* ---------- La manche ---------- */
function vueDuel() {
  const d = s.duel, r = d.res, { ep, a, b } = d, t = ep.type;
  if (r) return vueResultat(); if (L) return vueManche(); if (d.barrage) return vueBarrage();
  const vh = votantsHumains(), bas = el('.noir.arbitre', {}); let pied = null, surCarte = null;
  const aChoisir = ['excuse', 'baston', 'dessin'].includes(t) ? duellistes().find((c) => ep.choix[c] == null) : null;
  if (d.refus) bas.append(el('p.consigne', {}, d.refus));
  if (d.demande) {
    const c = s.cartes[d.demande.pour], de = s.cartes[d.demande.de], x = de.techniques.find((y) => y.id === d.demande.tid);
    bas.append(comparatif(), el('.demande-renfort', {}, el('p', {}, el('b', {}, nomDe(c.proprio)), ` veut emprunter la technique de ${de.nom} pour ${c.nom}.`), technique(x, { sous: effet(x) })));
    pied = el('.deux', {}, bouton('gris.centre', 'Refuser', () => { d.demande = null; peindre(); }), bouton('blanc.centre', 'Prêter', () => { M.utiliser(s, d.demande.pour, d.demande.tid, d.demande.de); d.demande = null; peindre(); }));
  } else if (aChoisir) {
    const c = s.cartes[aChoisir], secret = t === 'baston' && humains().length === 2;
    if (secret && ep.pret !== aChoisir) return [bandeau(), el('button.scene.passe', { type: 'button', onclick: () => { ep.pret = aChoisir; peindre(); } }, el('.rayons', {}), visage(M.joueur(s, c.proprio)), el('h1', {}, `Passe le téléphone à ${nomDe(c.proprio)}`), el('p', {}, 'Les autres, on regarde ailleurs.'), el('span.doux', {}, 'Touche quand c’est bon'))];
    if (t === 'dessin') return [bandeau(), enonce(), piste(duellistes().map((x) => coin(x))), el('.noir.arbitre', {}, el('h2.centre-texte', {}, `${nomDe(c.proprio)}, à toi de dessiner`), el('p.consigne', {}, 'Les autres regardent ailleurs.')), el('.pied', {}, bouton('rouge.grand', 'Dessiner', () => lancerDessin(aChoisir), `${REGLAGES.dessin.secondes} secondes`))];
    const choisir = (x) => { ep.choix[aChoisir] = x; son('vote'); choixBots(); if (t === 'baston' && ep.choix[a] != null && ep.choix[b] != null) return resoudreBaston(); peindre(); };
    if (t === 'excuse') bas.append(el('h2', {}, c.nom === nomDe(c.proprio) ? `${c.nom}, ton excuse ?` : `${toi(c.proprio) ? 'Que' : `${nomDe(c.proprio)}, que`} ${accord(c, 'dit', 'disent')} ${c.nom} ?`), ...excusesPour().map((i) => el('button.bulle.choix-bulle', { type: 'button', onclick: () => choisir(i) }, EXCUSES[ep.i].r[i])), bouton('gris.centre', 'Écrire la mienne', () => ecrireExcuse(choisir)));
    else bas.append(el('h2.centre-texte', {}, `${c.nom} ${accord(c, 'fait', 'font')} quoi ?`), el('.trois', {}, Object.entries(COUPS).map(([k, [nom, bat]]) => el('button.coup.coup-' + k, { type: 'button', onclick: () => choisir(k) }, el('b', {}, nom), el('span', {}, `bat ${COUPS[bat][0]}`)))), coups([aChoisir]));
  } else if (parVote()) {
    if (t === 'excuse') bas.append(el('.bulles', {}, duellistes().map((c) => el('p.bulle', {}, texteExcuse(ep.choix[c]))))); else if (!potes()) bas.append(comparatif());
    const duo = duellistes().map((c) => nomDe(proprio(c))).join(' et '), fairePlay = EPREUVES[t].reel && !vh.length;
    if (vh.length < 2 && humains().length && !fairePlay) bas.append(coups(humains()));
    if (t === 'defi') bas.append(el('p.consigne', {}, el('b', {}, `${duo}, à vous ! `), fairePlay ? 'Mettez-vous d’accord sur le gagnant.' : 'Les autres jugent.'));
    if (t === 'dessin') bas.append(el('p.consigne', {}, 'Votez pour le plus beau. Ou le moins pire.'));
    if (fairePlay) { surCarte = (c) => { M.conclure(s, c, 'accord'); apresManche(); }; pied = el('p.consigne.vote', {}, 'Touchez la carte du gagnant'); }
    else if (!vh.length) pied = bouton('rouge.grand', 'Lancer le vote', () => depouiller(), M.votants(s).every((j) => j.jury) ? 'Le jury décide' : 'Tes adversaires votent');
    else if (vh.length === 1) { surCarte = (c) => depouiller({ [vh[0].id]: c }); pied = el('p.consigne.vote', {}, toi(vh[0].id) ? 'Touche une carte pour voter' : `${nomDe(vh[0].id)}, touche une carte`); }
    else if (!ep.ouvert) {
      bas.append(el('p.consigne', {}, `Avant le vote : ${duo}, un coup à jouer ?`), coups(humains()));
      pied = bouton('rouge.grand', 'On vote !', () => { ep.ouvert = true; son('go'); peindre(); }, 'Après, plus de triche');
    } else {
      const v = ep.votes ??= {}, pret = vh.every((j) => v[j.id]);
      bas.append(el('p.consigne', {}, t === 'defi' ? 'À trois, pointez le gagnant ! Puis notez les votes.' : 'À trois, pointez une carte ! Puis notez les votes.'), el('.scrutin' + (vh.length > 2 ? '.serre' : '.paire'), {}, vh.map((j) => el('.bulletin', {}, ...[a, null, b].map((c, i) => (c ? el('button' + (i ? '.droit' : '.gauche-b'), { type: 'button', 'aria-pressed': String(v[j.id] === c), 'aria-label': `${j.nom} vote ${s.cartes[c].nom}`, onclick: () => { v[j.id] = c; son('vote'); peindre(); } }, svg('', '0 0 24 24', i ? 'M4 9H13V3L22 12 13 21V15H4Z' : 'M20 9H11V3L2 12 11 21V15H20Z')) : el('span', {}, visage(j), j.nom)))))));
      pied = bouton('rouge.grand' + (pret ? '' : '.attente'), 'Dépouiller', () => (pret ? depouiller(v) : ecran.querySelector('.bulletin:not(:has([aria-pressed=true]))')?.scrollIntoView({ block: 'center', behavior: 'smooth' })));
    }
  } else {
    bas.append(el('p.consigne', {}, { mytho: 'Répondez chacun de votre côté, en secret.', patate: 'Cite un truc, passe le téléphone. Réponse bidon ? Les autres te le rendent.', gueule: 'Chacun son tour. On ne garde que le volume, rien n’est enregistré.', degaine: humains().length === 2 ? 'Téléphone à plat entre vous. Attention aux faux mots.' : 'Ta moitié est en bas. Attention aux faux mots.' }[t] ?? (humains().length === 2 ? 'Posez le téléphone à plat, entre vous deux.' : 'Ta moitié d’écran est en bas.')), (t === 'mytho' && humains().length === 2) || ['patate', 'gueule'].includes(t) ? '' : comparatif(), coups(humains()));
    pied = bouton('rouge.grand', 'C’est parti', lancerMini);
  }
  const hantise = potes() && !d.demande && aChoisir == null && !ep.ouvert && boutonFantomes(); if (hantise) bas.append(hantise);
  return [bandeau(), enonce(), piste(duellistes().map((c) => coin(c, { onclick: surCarte && (() => surCarte(c)) }))), bas, pied && el('.pied', {}, pied)];
}
function vueBarrage() {
  const d = s.duel, x = d.barrage;
  return [bandeau(), piste(duellistes().map((c) => coin(c, { montre: `${x.voix[c]} voix` }))), el('.noir.arbitre', {}, el('h1.barrage', {}, 'Barrage !'), el('p.consigne', {}, 'Égalité. Ça se règle à la dégaine : pas de stats, pas de technique. Le plus lent perd la manche.'), el('p.consigne', {}, 'Téléphone à plat entre vous.')), el('.pied', {}, bouton('rouge.grand', 'Dégainez', lancerBarrage))];
}
/** Techniques et coups tordus des joueurs humains qui se battent. */
function coups(l) {
  const d = s.duel;
  return el('.coups' + (l.length > 1 ? '.a-deux' : ''), {}, l.map((cid) => {
    const libre = !d.tech[cid], tq = libre ? M.techDispo(s, cid).map((t) => ({ t, de: cid })) : [], j = M.joueur(s, proprio(cid));
    if (libre && d.pret?.pour === cid) tq.unshift({ de: d.pret.de, t: s.cartes[d.pret.de].techniques.find((t) => t.id === d.pret.tid) });
    const ch = armees[cid];
    const puce = (t, de, clic) => technique(t, { 'aria-pressed': String(ch?.t.id === t.id), classe: ch && ch.t.id !== t.id ? '.eteinte' : '', sous: effet(t), onclick: clic ?? (L ? () => { M.utiliser(s, cid, t.id, de); son('touche'); peindre(); } : () => { armees[cid] = ch?.t.id === t.id ? null : { t, de }; son('touche'); peindre(); }) });
    const sous = `${j.pieces} pièce${j.pieces > 1 ? 's' : ''}`;
    if (l.length > 1) return el('.coups-de', {}, ch ? puce(ch.t, ch.de) : el('button.tordu', { type: 'button', onclick: () => coupsTordus(cid, tq) }, el('b', {}, tq.length ? 'Jouer un coup' : 'Coup tordu'), el('small', {}, tq.length ? `${tq.length} technique${tq.length > 1 ? 's' : ''}, ${sous}` : sous)));
    return el('.coups-de', {}, tq.slice(0, 4).map(({ t, de }) => puce(t, de)),
      el('button.tordu', { type: 'button', onclick: () => coupsTordus(cid) }, el('b', {}, 'Coup tordu'), el('small', {}, sous)));
  }));
}
function coupsTordus(cid, tq = []) {
  const d = s.duel, j = M.joueur(s, proprio(cid)), P = REGLAGES.pieces, prets = L || d.tech[cid] || d.renfort?.includes(cid) ? [] : M.pretables(s, cid);
  const vivant = () => s.phase === 'vote' && s.duel === d && !d.ep?.ouvert && !d.barrage;
  const acheter = (quoi, titre, texte, possible) => el('button.article' + (j.pieces >= P[quoi] && possible ? '' : '.cher'), { type: 'button', onclick: () => { if (!vivant() || !M.coupTordu(s, cid, quoi)) return; p.fermer(); son('piece'); if (quoi === 'relancer') armees = {}; else d.info = `${toi(j.id) ? 'Tu as' : `${j.nom} a`} ${quoi === 'soin' ? 'récupéré une vie' : 'acheté une voix'}`; peindre(); } }, el('b', {}, titre), el('span', {}, texte), el('i.sous', {}, P[quoi]));
  const p = panneau(ecran, `${tq.length ? `Le coup de ${s.cartes[cid].nom}` : 'Coups tordus'}. ${j.pieces} pièce${j.pieces > 1 ? 's' : ''}`,
    tq.map(({ t, de }) => technique(t, { sous: effet(t), onclick: () => { armees[cid] = { t, de }; son('touche'); p.fermer(); peindre(); } })),
    acheter('relancer', 'Changer d’arme', 'Tu en choisis une autre.', true), acheter('potdevin', 'Pot-de-vin', parVote() ? '+1 voix pour toi à ce vote.' : 'Seulement quand on vote.', parVote() && !d.pot[cid]), acheter('soin', 'Se recoudre', d.soin[cid] ? 'Déjà fait dans ce duel.' : 'Récupère une vie.', !d.soin[cid] && d.vies[cid] < d.max[cid]),
    prets.length > 0 && el('button.article', { type: 'button', onclick: () => demanderRenfort(cid, prets, p) }, el('b', {}, 'Demander un renfort'), el('span', {}, 'Emprunter la technique d’un autre joueur.'), el('i.sous', {}, 0)),
    M.peutChanger(s, cid) && el('button.article', { type: 'button', onclick: () => { if (!vivant()) return; M.changerQuestion(s, cid); armees = {}; p.fermer(); peindre(); } }, el('b', {}, 'Privilège d’invaincu'), el('span', {}, 'Change d’arme gratuitement.'), el('i.sous', {}, 0)),
    el('p.doux', {}, 'Tu gagnes une pièce à chaque manche gagnée, et à chaque vote pour le gagnant.'), bouton('gris.centre', 'Fermer', () => p.fermer()));
}
function demanderRenfort(cid, tous, p) {
  const l = tous.filter((x, i) => tous.findIndex((y) => y.joueur === x.joueur && y.t.id === x.t.id) === i), d = s.duel; // une ligne par technique et par joueur
  const accepter = (x) => { d.pret = { pour: cid, de: x.de, tid: x.t.id }; armees[cid] = { t: x.t, de: x.de }; };
  p.remplir('À qui tu demandes un coup de main ?', el('p.doux', {}, 'Une seule demande par duel. Ils peuvent refuser.'), l.map((x) => technique(x.t, { sous: `${effet(x.t)}. ${s.cartes[x.de].nom}${s.cartes[x.de].nom === nomDe(x.joueur) ? '' : `, à ${nomDe(x.joueur)}`}`, onclick: () => {
    (d.renfort ??= []).push(cid); const j = M.joueur(s, x.joueur);
    if (j.bot) { const non = B.repondre(); if (non) d.refus = `${j.nom} : « ${non} »`; else accepter(x); p.fermer(); peindre(); return; }
    p.remplir(`${j.nom}, tu prêtes « ${x.t.nom} » ?`, el('p.doux', {}, 'Tu ne pourras plus t’en servir pendant cette partie, ou une fois de moins.'), el('.deux', {}, bouton('gris.centre', 'Non', () => { d.refus = `${j.nom} refuse. C’est noté.`; p.fermer(); peindre(); }), bouton('blanc.centre', 'Oui', () => { accepter(x); p.fermer(); peindre(); })));
  } })), bouton('gris.centre', 'Annuler', () => p.fermer()));
}
function ecrireExcuse(choisir) {
  const t = el('input', { type: 'text', maxLength: 60, placeholder: 'Ton excuse', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': 'Ton excuse', onkeydown: (ev) => { if (ev.key === 'Enter') t.blur(); } });
  const p = panneau(ecran, EXCUSES[s.duel.ep.i].t, el('.champ', {}, t), bouton('rouge.centre', 'Balancer', () => { const x = t.value.trim(); if (!x) return t.focus(); p.fermer(); choisir(x); }), bouton('gris.centre', 'Annuler', () => p.fermer()));
}

/* ---------- Résultat ---------- */
const RAISONS_BONUS = { pourri: 'cadre Pourri', masterclass: 'cadre Masterclass', meurtrier: 'Meurtrier', survivant: 'Survivant' };
function vueResultat() {
  const d = s.duel, r = d.res, q = M.question(s), V = s.cartes[r.vainqueur], G = s.cartes[r.gagnant], P = s.cartes[r.perdant], A = r.vainqueur === d.a ? d.b : d.a, t = type(), bas = el('.noir.arbitre', {});
  const urne = (cid) => el('.urne', {}, el('b.score', {}, r.voix[cid]), el('.visages', {}, Object.entries(r.votes).filter(([, v]) => v === cid).map(([j]) => visage(M.joueur(s, j)))), r.bonus[cid].map(([n, x]) => el('small', {}, `${n > 0 ? '+' : ''}${n} ${RAISONS_BONUS[x] ?? x}`)));
  if (r.voix) bas.append(el('.urnes', {}, urne(d.a), el('span', {}, 'voix'), urne(d.b)));
  if (t === 'survie') bas.append(el('p.fin-survie', {}, SURVIES[d.ep.i].f.replace('{G}', V.nom).replace('{P}', s.cartes[A].nom)));
  if (r.note) bas.append(el('p.consigne', {}, r.note));
  const pourquoi = { banger: 'Égalité : un Banger l’emporte toujours. ', stat: `Égalité : ${STATS[q.stat].toLowerCase()} ${V.stats[q.stat]} contre ${s.cartes[A].stats[q.stat]}, ${q.sens > 0 ? 'le plus haut' : 'le plus bas'} gagne. `, barrage: 'Égalité au vote, barrage. ', defenseur: 'Égalité parfaite : l’attaqué garde l’avantage. ' }[r.raison] ?? '';
  const perte = d.ko ? accord(P, 'n’a', 'n’ont') + ' plus de vie.' : `${accord(P, 'perd', 'perdent')} ${r.degats} vie${r.degats > 1 ? 's' : ''}. ${VANNES[(s.vannes ??= 0) % VANNES.length]}`;
  bas.append(el('p.verdict', {}, pourquoi, r.inverse && 'Monde à l’envers ! ', el('b', {}, r.ressuscite ? `${P.nom} ${accord(P, 'revient', 'reviennent')} d’entre les morts !` : `${P.nom} ${perte}`)));
  const malins = r.malins.map((j) => M.joueur(s, j)).filter((j) => !j.bot);
  if (d.hante?.reussi && d.hante.manche === d.manche) bas.append(el('p.consigne', {}, `Hanté comme il faut : +1 pièce pour ${M.joueur(s, d.hante.par).nom}.`));
  if (d.primeGagnee) bas.append(el('p.consigne', {}, el('b', {}, `Prime touchée : +${REGLAGES.prime} pièces pour ${nomDe(G.proprio)} !`)));
  if (r.soigne) bas.append(el('p.consigne', {}, `${G.nom} ${accord(G, 'récupère', 'récupèrent')} 1 vie.`));
  if (malins.length || M.humain(s, r.gagnant)) bas.append(el('p.gains', {}, el('i.sous', {}, '+1'), ` pour ${[M.humain(s, r.gagnant) && nomDe(G.proprio), ...malins.map((j) => nomDe(j.id))].filter(Boolean).map((n) => (n === 'Toi' ? 'toi' : n)).join(', ')}`));
  const faits = [r.gagnant, r.perdant].flatMap((c) => persoParId[s.cartes[c].perso]?.faits ?? []), fait = r.fait ?? (t === 'plus' && faits.length ? faits[d.manche % faits.length] : null);
  if (fait) bas.append(el('.fait', {}, el('b', {}, r.fait ? '' : 'Le savais-tu ? '), fait));
  const montre = (c) => (t === 'baston' ? COUPS[d.ep.choix[c]][0] : null);
  return [bandeau(), enonce(), piste(duellistes().map((c) => coin(c, { montre: montre(c) }))), t === 'excuse' && el('.noir.reste-excuse', {}, el('.bulles', {}, duellistes().map((c) => el('p.bulle' + (c === r.vainqueur ? '' : '.perdue'), {}, texteExcuse(d.ep.choix[c]))))), bas,
    el('.pied', {}, pourEux(duellistes().map(proprio), bouton('rouge.grand', d.ko ? 'KO !' : 'Manche suivante', () => { s.vannes = (s.vannes ?? 0) + 1; M.suivant(s); peindre(); })))];
}

/* ---------- KO ---------- */
const nouvelles = (l) => l.map(({ carte: id, type: t, id: x }) => { const c = s.cartes[id];
  const texte = t === 'cadre' ? (x === 'pourri' ? `${accord(c, 'devient', 'deviennent')} Pourri` : `${accord(c, 'passe', 'passent')} ${CADRES[x]}`) : t === 'perdu' ? `${accord(c, 'perd', 'perdent')} le titre « ${nomTitre(c, x)} »` : `${accord(c, 'gagne', 'gagnent')} un titre : ${nomTitre(c, x)}`;
  return el('.nouvelle' + (x === 'pourri' || t === 'perdu' ? '.mauvaise' : ''), {}, el('b', {}, c.nom), ' ', texte, t === 'titre' && el('small', {}, EFFETS[x])); });
const ECLATS = ['0 0,55% 0,38% 34%,0 28%', '55% 0,100% 0,100% 38%,38% 34%', '0 28%,38% 34%,46% 66%,0 72%', '38% 34%,100% 38%,100% 66%,46% 66%', '0 72%,46% 66%,40% 100%,0 100%', '46% 66%,100% 66%,100% 100%,40% 100%'];
function vueKo() {
  const d = s.duel, { gagnant, perdant } = d.ko, G = s.cartes[gagnant], P = s.cartes[perdant], j = M.joueur(s, G.proprio), aHumain = !j.bot && (!L || j.id === L.moi), appris = d.appris && s.techs.find((x) => x.id === d.appris);
  const elimine = !potes() && !M.vivantes(s, 'moi').length, peutApprendre = aHumain && M.apprenables(s).length > 0, peutVoler = aHumain && M.peutVoler(s, j.id);
  const sorti = M.joueur(s, d.sortant ??= P.proprio), aGage = potes() && s.gage !== 'non' && !s.gageFait && !s.sorties.length && !M.vivantes(s, sorti.id).length && s.joueurs.filter((x) => M.vivantes(s, x.id).length).length > 1;
  return [bandeau(), el('.piste.ko', {}, el('.rayons', {}), foule(), el('.porte', {}, ECLATS.map((f, i) => el('.eclat.e' + i, { style: { clipPath: `polygon(${f})` } }, carte(P))), el('span.tampon', {}, 'KO'))), el('.noir', {},
    el('h2.centre-texte', {}, `${G.nom} ${accord(G, 'met', 'mettent')} KO ${P.nom}`),
    appris && el('p.consigne', {}, `${G.nom} ${accord(G, 'apprend', 'apprennent')} « ${appris.nom} ».`),
    aGage && [el('p.consigne', {}, `${sorti.nom} sort en premier. Le gage, c’est maintenant.`), bouton('rouge.centre', `Le gage de ${sorti.nom}`, () => { s.gageFait = sorti.id; tirerGage(sorti); })],
    potes() && el('p.consigne', {}, L ? `Les derniers mots de ${nomDe(sorti.id)} : ` : `${nomDe(sorti.id)}, tes derniers mots, à voix haute : `, el('b', {}, `« ${DERNIERS_MOTS[(s.duels - 1) % DERNIERS_MOTS.length]} »`)),
    peutApprendre && bouton('blanc', 'Apprendre une technique', ouvrirTechniques, potes() && j.nom),
    peutVoler && bouton('blanc.inverse', 'Voler la carte', () => confirmerVol(j), potes() ? `${j.nom}, une fois par partie` : '1 par partie'),
    d.vole && el('p.consigne', {}, potes() ? `${P.nom} ${accord(P, 'change', 'changent')} de camp et ${accord(P, 'revient', 'reviennent')} en jeu.` : `${P.nom} ${accord(P, 'rejoint', 'rejoignent')} ta collection.`),
    nouvelles(d.nouv), elimine && s.mode === 'solo' && el('p.consigne', {}, 'Tu n’as plus de cartes, mais tu votes encore.')),
  el('.pied', {}, pourEux([j.id], bouton((peutApprendre ? 'gris' : 'rouge') + '.grand', 'Continuer', () => { finDuel(); peindre(); }, peutApprendre && 'Sans rien apprendre')), elimine && s.mode === 'solo' && s.joueurs.filter((x) => M.vivantes(s, x.id).length).length > 1 && bouton('gris.centre', 'Aller direct à la fin', simuler))];
}
function finDuel() {
  M.finDuel(s); garderReglage('vues2', s.vues); if (s.phase !== 'fin') return;
  garder(...Object.keys(s.cartes)); if (potes() || s.gagnant === 'moi') jouerScene({ type: 'champion', carte: (M.vivantes(s, s.gagnant).find((c) => c.nom.startsWith(M.joueur(s, s.gagnant).nom)) ?? M.vivantes(s, s.gagnant)[0]).id });
  if (s.mode === 'tour') {
    const n = s.etage, gagne = s.gagnant === 'moi'; if (lireReglage('tour', 0) < TOUR.length) garderReglage('tour', gagne ? n + 1 : n >= 5 ? 5 : 0);
    if (gagne && [4, 9].includes(n)) { // un palier : le boss rejoint la collection
      const b = Object.values(s.cartes).find((c) => c.pouvoir), id = 't-' + b.perso;
      if (!carteParId(id)) { const { proprio: _, ko, usages, pouvoir, ...c } = structuredClone(M.sansPrets(b)); garderCarte({ ...c, id, voleA: 'la tour', creee: Date.now() }); s.trophee = b.nom; }
    }
  }
}
/** Les bots finissent sans toi. */
function simuler() {
  while (s.phase !== 'fin') {
    if (s.phase === 'ko') finDuel(); else if (s.phase === 'choix') M.lancerDuel(s, ...B.choisirDuel(s)); else if (s.phase === 'roue') { M.choisirEpreuve(s, B.choisirEpreuve(s)); s.phase = 'vote'; }
    else if (s.phase === 'vote') { B.resoudreSeul(s); if (s.duel.ko) B.apprendre(s); } else M.suivant(s);
  }
  scene = null; peindre();
}
function ouvrirTechniques() {
  const G = s.cartes[s.duel.ko.gagnant], dire = (t) => (t.type === 'attaque' ? '+1 voix' : '-1 voix adverse');
  const prendre = (t, remplace) => { if (s.duel?.appris) return; M.apprendre(s, t.id, remplace); garder(G.id); p.fermer(); son('piece'); peindre(); };
  const p = panneau(ecran, `Que ${accord(G, 'doit', 'doivent')} apprendre ${G.nom} ?`, M.apprenables(s).map((t) => technique(t, { sous: `${dire(t)}. Inventée par ${t.auteur}`, onclick: () => {
    if (G.techniques.length < REGLAGES.cartes.techniquesMax) return prendre(t);
    p.remplir('Laquelle oublier ?', G.techniques.map((x) => technique(x, { sous: dire(x), onclick: () => prendre(t, x.id) })), bouton('gris.centre', 'Annuler', () => p.fermer()));
  } })), bouton('gris.centre', 'Annuler', () => p.fermer()));
}
function confirmerVol(j) {
  const P = s.cartes[s.duel.ko.perdant]; let enCours = false;
  const p = panneau(ecran, `Voler ${P.nom} ?`, el('p', {}, potes() ? 'Elle se relève et se bat pour toi jusqu’à la fin. C’est ton seul vol de la partie.' : 'Tu la gardes pour de bon, avec son cadre, ses titres et ses techniques. C’est ton seul vol de la partie.'),
    bouton('rouge.centre', 'Voler', async () => {
      if (enCours) return; enCours = true;
      if (!potes()) {
        const { proprio: de, ko, usages, pretee, ...c } = structuredClone(M.sansPrets(P));
        // identifiant fixe : la même carte de la même partie ne peut exister qu'une fois
        if (!await garderCarte({ ...c, id: `v-${s.id}-${P.id}`, voleA: M.joueur(s, de).nom, creee: Date.now() })) { p.remplir('Vol impossible', el('p', {}, 'Ton téléphone refuse la sauvegarde. Libère de la place, puis réessaie.'), bouton('gris.centre', 'Fermer', () => p.fermer())); return; }
      }
      M.voler(s, j.id); p.fermer(); son('piece'); peindre();
    }), bouton('gris.centre', 'Pas maintenant', () => p.fermer()));
}

/* ---------- Fin ---------- */
function palmares() {
  const l = s.joueurs.filter((j) => !j.jury), top = (f, titre, dire) => { const m = Math.max(...l.map(f)); if (m <= 0) return null; const j = l.find((x) => f(x) === m); return el('.prix', {}, visage(j), el('div', {}, el('b', {}, titre), el('span', {}, `${nomDe(j.id)}, ${dire(m)}`))); };
  return [top((j) => j.stats.ko, 'Le Boucher', (n) => `${n} KO`), top((j) => j.stats.flair, 'Le Flair', (n) => `${n} bon${n > 1 ? 's' : ''} vote${n > 1 ? 's' : ''}`), top((j) => j.stats.pertes, 'Le Punching-ball', (n) => `${n} vie${n > 1 ? 's' : ''} perdue${n > 1 ? 's' : ''}`), top((j) => j.pieces, 'Le Radin', (n) => `${n} pièce${n > 1 ? 's' : ''} en poche`)];
}
function tirerGage(j) {
  const l = M.melanger(GAGES[s.gage]); let n = 0; son('flash');
  const texte = el('p.gage', {}, l[0]), p = panneau(ecran, `Gage pour ${j.nom}`, texte, bouton('gris.centre', 'Un autre', () => { texte.replaceWith(Object.assign(texte, { textContent: l[++n % l.length] })); son('flash'); }), bouton('rouge.centre', 'C’est noté', () => { p.fermer(); if (s.phase === 'ko') setTimeout(repeindre, 60); }));
}
function vueFin() {
  const j = M.joueur(s, s.gagnant), gagne = toi(j.id), heros = M.vivantes(s, j.id), n = `${heros.length} carte${heros.length > 1 ? 's' : ''} debout`, tour = s.mode === 'tour', naze = potes() && s.gage !== 'non' && !s.gageFait && M.joueur(s, s.sorties.find((id) => id !== s.gagnant));
  const quitter = (ou) => { s = null; ecrirePartie(null); ou === 'menu' ? aller('menu') : remplacer(ou); };
  const titre = potes() ? `${j.nom} gagne` : tour ? (gagne ? (s.etage === TOUR.length - 1 ? 'Légende !' : 'Étage passé') : 'Tu tombes') : gagne ? 'Tu as gagné' : 'Tu as perdu';
  const texte = tour ? (gagne ? (s.etage === TOUR.length - 1 ? 'La tour est à toi. Respect.' : `Étage ${s.etage + 2} : ${persoParId[TOUR[s.etage + 1][0]].nom} t’attend.`) : (lireReglage('tour', 0) >= TOUR.length ? 'La tour reste à toi, mais ça pique.' : `Retour à l’étage ${s.etage >= 5 ? 6 : 1}.`)) : potes() ? `Avec ${n}.` : gagne ? `Il te reste ${n}.` : `${j.nom} gagne avec ${n}.`;
  const equipe = () => Object.values(s.cartes).filter((c) => c.proprio === 'moi').map(({ proprio: _, ko, usages, ...c }) => c);
  return [bandeau(), el('.noir.issue', {}, el('h1', { style: { '--l': titre.length } }, titre), el('p.consigne', {}, texte),
    el('.heros.n' + Math.min(4, heros.length), {}, heros.map((c) => carte(c))), s.trophee && el('.nouvelle', {}, el('b', {}, s.trophee), ' rejoint ta collection.'),
    naze && bouton('blanc.centre', `Le gage de ${naze.nom}`, () => tirerGage(naze)),
    !tour && bouton('blanc.centre.inverse', 'La une du journal', () => ouvrirJournal(ecran, s), 'À envoyer dans le groupe'),
    !tour && el('.palmares', {}, palmares()), nouvelles((s.nouv ?? []).filter((x) => M.humain(s, x.carte)))),
  L ? el('.pied', {}, bouton('rouge.grand', 'Retour au salon', retour, 'Pour rejouer')) : el('.pied', {}, tour ? bouton('rouge.grand', gagne && s.etage < TOUR.length - 1 ? 'Étage suivant' : 'Retenter', () => { const l = equipe(); s = lancerTour(l); vueActuelle = ''; ecranArene(ecran); }) : bouton('rouge.grand', 'Rejouer', () => quitter(potes() ? 'soiree' : 'equipe')), bouton('gris.centre', 'Menu', () => quitter('menu')))];
}

/* ---------- En ligne : chacun son téléphone ---------- */
/** Le bouton pour ceux qui ont la main. Les autres patientent, puis peuvent continuer à leur place. */
function pourEux(ids, b) {
  if (!L || ids.includes(L.moi)) return b; const e = el('p.consigne.vote', {}, `On attend ${noms([...new Set(ids)])}`); setTimeout(() => { if (e.isConnected) e.replaceWith(b); }, REGLAGES.ligne.relaisMs); return e;
}
const noms = (ids) => ids.map(nomDe).join(' et ').replace(/ et (?=.* et )/g, ', ');
export function brancherLigne(l) { L = l; clearTimeout(relance); if (!l) s = null; }
function areneLigne(e) { s = L.etat(); if (!s) return 'ligne'; ecran = e; vueActuelle = ''; armees = {}; choix = {}; scene = null; occupe = false; vuScene = s.sceneId ?? 0; dernier = L.serialiser(s); peindre(); setTimeout(surGestes, 0); }
/** On ne change pas l'écran sous les doigts de quelqu'un qui joue ou qui lit un panneau. */
const pris = () => occupe || !!ecran.querySelector('.voile,.mini');
const visible = () => !!L && !!s && ecran?.classList.contains('actif');
let retard = null;
export function recevoirEtat() {
  clearTimeout(retard); if (!visible()) return; if (pris()) { retard = setTimeout(recevoirEtat, 300); return; }
  const avant = s; s = L.etat(); if (avant.id !== s.id) { vueActuelle = ''; scene = null; vuScene = 0; }
  if ((s.sceneId ?? 0) !== vuScene) { vuScene = s.sceneId; scene = s.scene; }
  if (scene && scene.type !== 'champion' && !s.duel) scene = null; // on a raté le duel : pas d'entrée en scène dans le vide
  if (avant.duels !== s.duels || avant.phase !== s.phase) choix = {};
  ecran.inert = false; dernier = L.serialiser(s); peindre(); surGestes();
}
/** Étape en cours : ce que chacun doit envoyer en secret. */
function etape() { const { ep, barrage } = s.duel, t = ep.type; return barrage ? 'barrage' : ['excuse', 'dessin'].includes(t) && !duellistes().every((c) => ep.choix[c] != null) ? 'choix' : t === 'baston' ? 'choix' : parVote() ? 'vote' : 'mini'; }
const cleGeste = () => { const d = s.duel; return [s.id, s.duels, d.manche, d.faites.length, d.ep.type, etape(), d.ep.essai ?? 0].join('-'); };
const geste = (jid) => { const g = L.gestes(jid); return g?.cle === cleGeste() ? g.v : undefined; };
const attendus = () => [...duellistes().map(proprio), ...(etape() === 'vote' ? M.votants(s).map((j) => j.id) : [])];
const manquants = () => attendus().filter((j) => geste(j) === undefined);
function envoyer(v) { son('vote'); L.geste(cleGeste(), v); peindre(); surGestes(); }
/** Un geste est arrivé. Quand tout le monde a joué, un téléphone tranche ; les autres prennent le relais s'il dort. */
export function surGestes() {
  if (!visible() || s.phase !== 'vote') return; clearTimeout(relance);
  if (pris()) { relance = setTimeout(surGestes, 400); return; }
  if (manquants().length) { if (!scene) peindre(); return; }
  const cle = cleGeste(), rang = s.joueurs.filter((j) => !j.absent).findIndex((j) => j.id === L.moi);
  relance = setTimeout(() => { if (!visible() || s.phase !== 'vote' || cleGeste() !== cle || manquants().length) return; if (pris()) return surGestes(); trancher(); }, 60 + Math.max(0, rang) * REGLAGES.ligne.rangMs);
  if (!scene) peindre();
}
function trancher() {
  const d = s.duel, { a, b, ep } = d, e = etape(), x = geste(proprio(a)), y = geste(proprio(b)), t = ep.type;
  const encore = () => { ep.essai = (ep.essai ?? 0) + 1; d.refus = 'Égalité ! On remet ça.'; if (t === 'mytho') ep.i = (ep.i + 1) % MYTHOS.length; peindre(); };
  if (e === 'choix') { ep.choix = { [a]: x, [b]: y }; if (t !== 'baston') return peindre(); ep.essai = (ep.essai ?? 0) + 1; return resoudreBaston(); }
  if (e === 'vote') return depouiller(Object.fromEntries(M.votants(s).map((j) => [j.id, geste(j.id)])));
  const r = comparer(e === 'barrage' ? 'degaine' : t, ep.i, x, y, [nomDe(proprio(a)), nomDe(proprio(b))]); if (!r) return encore();
  const g = r.g ? b : a; if (e === 'barrage') M.finirBarrage(s, g, r.note); else { depenser(); M.conclure(s, g, t, { note: r.note, fait: r.fait }); } apresManche();
}
async function lancerSeul(cid) {
  if (occupe) return; occupe = true; const cle = cleGeste(), ici = s, d = s.duel, i = d.ep.i, t = etape() === 'barrage' ? 'degaine' : type(), normal = etape() !== 'barrage'; taire();
  const moi = { nom: nomDe(proprio(cid)), stats: normal ? s.cartes[cid].stats : { surn: 5 }, avance: normal && M.avantage(s, cid) }; let r = null;
  if (t === 'gueule') {
    const micro = await ouvrirMicro(); if (!L || ici !== s) { micro?.fermer(); occupe = false; return; }
    if (!micro) { occupe = false; s.sansMicro = true; M.annulerEpreuve(s); s.duel.relance = `${moi.nom} n’a pas de micro. Une autre arme !`; return peindre(); }
    r = await jouerGueule(ecran, i, moi, null, micro);
  } else r = t === 'dessin' ? await dessiner(ecran, M.question(s).texte, moi.nom) : await jouerSeul(ecran, t, i, cle, moi);
  occupe = false; if (!visible() || !s.duel?.ep) return; if (r && cleGeste() === cle) envoyer(r); else peindre();
}
function vueManche() {
  const d = s.duel, { ep, a, b } = d, t = ep.type, e = etape(), carteA = duellistes().find(mienne), duo = duellistes().map(proprio), fait = geste(L.moi), votant = e === 'vote' && M.votants(s).some((j) => j.id === L.moi), bas = el('.noir.arbitre', {}); let pied = null;
  if (d.refus) bas.append(el('p.consigne', {}, d.refus));
  if (e === 'barrage') bas.append(el('h1.barrage', {}, 'Barrage !'), el('p.consigne', {}, 'Égalité. Ça se règle à la dégaine : pas de stats, pas de technique. Le plus lent perd la manche.'));
  if (e === 'vote' && t === 'excuse') bas.append(el('.bulles', {}, duellistes().map((c) => el('p.bulle', {}, texteExcuse(ep.choix[c])))));
  if (carteA && fait === undefined) {
    const c = s.cartes[carteA];
    if (e === 'choix' && t === 'excuse') bas.append(el('h2', {}, 'Ton excuse ?'), ...(carteA === a ? [0, 1] : [2, 3]).map((i) => el('button.bulle.choix-bulle', { type: 'button', onclick: () => envoyer(i) }, EXCUSES[ep.i].r[i])), bouton('gris.centre', 'Écrire la mienne', () => ecrireExcuse(envoyer), 'C’est toujours mieux'));
    else if (t === 'baston') bas.append(el('h2.centre-texte', {}, `${c.nom} ${accord(c, 'fait', 'font')} quoi ?`), el('.trois', {}, Object.entries(COUPS).map(([k, [nom, bat]]) => el('button.coup.coup-' + k, { type: 'button', onclick: () => envoyer(k) }, el('b', {}, nom), el('span', {}, `bat ${COUPS[bat][0]}`)))), coups([carteA]));
    else if (e === 'vote') { bas.append(el('p.consigne', {}, 'Ils votent en secret. Un coup à jouer avant ?'), coups([carteA])); pied = bouton('rouge.grand', 'Je suis prêt', () => envoyer(true)); }
    else if (e === 'choix') pied = bouton('rouge.grand', 'Dessiner', () => lancerSeul(carteA), `${REGLAGES.dessin.secondes} secondes`);
    else { if (e === 'mini') bas.append(el('p.consigne', {}, { mytho: 'Réponds avant l’autre. Il ne voit rien.', gueule: 'On ne garde que le volume, rien n’est enregistré.', degaine: 'Attention aux faux mots.' }[t] ?? 'Chacun joue sur son téléphone, puis on compare.'), t === 'mytho' ? '' : comparatif(), coups([carteA])); pied = bouton('rouge.grand', e === 'barrage' ? 'Dégainer' : 'C’est parti', () => lancerSeul(carteA)); }
  } else if (votant) pied = el('p.consigne.vote', {}, fait ? `Tu as voté ${s.cartes[fait].nom}. ${manquants().length ? 'Touche l’autre pour changer.' : ''}` : t === 'dessin' ? 'Touche le plus beau dessin' : t === 'survie' ? 'Qui s’en sort ? Touche sa carte' : 'Touche une carte pour voter');
  const reste = manquants().filter((j) => j !== L.moi);
  if (!carteA && e !== 'vote') bas.append(el('p.consigne', {}, { choix: t === 'dessin' ? `${noms(duo)} dessinent.` : t === 'excuse' ? `${noms(duo)} cherchent une excuse.` : `${noms(duo)} choisissent leur coup.` }[e] ?? `${noms(duo)} s’affrontent.`));
  if (!pied && carteA && fait === undefined) pied = false; // tout est déjà à l'écran
  else if (!pied) pied = el('p.consigne.vote', {}, reste.length && (carteA ? fait !== undefined : true) ? `On attend ${noms(reste)}…` : 'Verdict…'); else if (votant && fait && reste.length) bas.append(el('p.consigne', {}, `On attend ${noms(reste)}…`));
  const hantise = e !== 'choix' && e !== 'barrage' && boutonFantomes(); if (hantise) bas.append(hantise);
  return [bandeau(), enonce(), piste(duellistes().map((c) => coin(c, { onclick: votant && (() => envoyer(c)), montre: e === 'barrage' ? `${d.barrage.voix[c]} voix` : votant && fait === c ? 'Ton vote' : null }))), bas.childElementCount ? bas : null, pied && el('.pied', {}, pied)];
}
/** Si on attend quelqu'un trop longtemps, on explique comment s'en passer. */
let guet = null;
function guetter() {
  clearTimeout(guet); const ici = s; ecran.querySelector('.silence')?.remove();
  guet = setTimeout(() => {
    if (!visible() || s !== ici || scene || pris()) return; const qui = s.phase === 'choix' ? [M.actif(s).id] : s.phase === 'roue' ? [proprio(s.duel.choisit)] : s.phase === 'vote' ? manquants() : [];
    if (qui.length && !qui.includes(L.moi)) ecran.append(el('p.silence', { role: 'status' }, `${nomDe(qui[0])} ne répond plus ? Touche sa tête en haut.`));
  }, REGLAGES.ligne.silenceMs);
}
/** Quelqu'un a lâché son téléphone : on peut finir sans lui. */
function ficheLigne(j) {
  if (scene || occupe) return;
  const p = panneau(ecran, j.nom, el('p', {}, `${j.nom} ne répond plus ? Vous pouvez continuer sans. Ses cartes tombent, et c’est définitif pour cette partie.`), bouton('rouge.centre', `Continuer sans ${j.nom}`, () => { p.fermer(); setTimeout(() => { if (M.abandonner(s, j.id)) finDuel(); peindre(); }, 60); }), bouton('gris.centre', 'Attendre encore', () => p.fermer()));
}
