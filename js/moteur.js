// Règles du jeu, sans affichage : le même moteur servira en ligne. L'état est un simple objet JSON.
import { REGLAGES } from './reglages.js';
import { QUESTIONS } from './questions.js';
import { EPREUVES, EXCUSES, SURVIES, MYTHOS, DEFIS, CHAOS, DESSINS, PATATES, GUEULES, MISSIONS, COURSES } from './epreuves.js';
const { combat, techniques: T, vol, cadres: CADRES, titres: TITRES } = REGLAGES;
const hasard = (l) => l[Math.floor(Math.random() * l.length)];
export const melanger = (l) => { const t = [...l]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

const T_MAX = REGLAGES.cartes.techniquesMax;
/** Une carte sans les techniques prêtées pour la partie : c'est elle qu'on range. */
export const sansPrets = (c) => ({ ...c, techniques: c.techniques.filter((t) => !t.jour) });
export const palmaresNeuf = () => ({ victoires: 0, defaites: 0, ko: 0, serie: 0, survies: 0 });
/** Complète une carte (les anciennes sauvegardes n'ont pas tous les champs). */
export const normaliser = (c) => ({ ...c, cadre: c.cadre ?? 'normal', titres: c.titres ?? [], rencontres: c.rencontres ?? {}, palmares: { ...palmaresNeuf(), ...c.palmares } });
/** Identité d'une carte d'une partie à l'autre (pour les revanches). */
export const cle = (c) => c.perso ?? c.id;
export const aTitre = (c, t) => c.titres.some((x) => x.id === t);

/** joueurs : [{ id, nom, bot, photo, cartes: [carte], techniques: [attaque, defense] }] */
export function nouvellePartie(joueurs, options = {}) {
  const s = { v: 4, mode: 'solo', duels: 0, sorties: [], id: Date.now().toString(36), joueurs: [], cartes: {}, techs: [], tour: 0, phase: 'choix', vues: [], duel: null, gagnant: null, ...options };
  for (const { cartes, techniques, ...j } of joueurs) {
    s.joueurs.push({ ...j, vols: 0, pieces: REGLAGES.pieces.depart, stats: { ko: 0, flair: 0, pertes: 0, manches: 0 } });
    s.techs.push(...techniques.map((t) => ({ ...t, convoitise: 0 })));
    cartes.forEach((c, i) => {
      const n = s.cartes[c.id] = { ...normaliser(structuredClone(c)), proprio: j.id, origine: j.id, ko: false, usages: {} };
      if (!n.techniques.length && techniques.length) n.techniques.push({ ...techniques[i % techniques.length], points: 0 }); // toujours de quoi jouer dès le premier duel
      else if (!j.bot && s.mode !== 'tour' && techniques.length && n.techniques.length < T_MAX && !n.techniques.some((t) => t.nom === techniques[i % techniques.length].nom)) n.techniques.push({ ...techniques[i % techniques.length], points: 0, jour: true }); // prêtée pour la partie
    });
  }
  actif(s).pieces++; // attaquer en premier, c'est laisser le choix de l'arme : une pièce pour compenser
  if (s.mode === 'soiree') for (const j of s.joueurs) if (!j.bot) nouvelleMission(s, j);
  while (!vivantes(s, actif(s).id).length) s.tour = (s.tour + 1) % s.joueurs.length; // le jury ne commence pas
  return s;
}
export const joueur = (s, id) => s.joueurs.find((j) => j.id === id);
export const cartesDe = (s, id) => Object.values(s.cartes).filter((c) => c.proprio === id);
export const vivantes = (s, id) => cartesDe(s, id).filter((c) => !c.ko);
export const actif = (s) => s.joueurs[s.tour];
/** Ce sur quoi on vote ou on se bat : { texte, stat, sens, theme }. */
export function question(s) {
  const { type, i, stat } = s.duel.ep;
  if (type === 'plus') return QUESTIONS[i];
  return { texte: { excuse: EXCUSES[i]?.t, survie: SURVIES[i]?.t, defi: DEFIS[i], mytho: MYTHOS[i]?.t, dessin: DESSINS[i], patate: PATATES[i], gueule: GUEULES[i] }[type] ?? EPREUVES[type].regle, stat, sens: 1, theme: null };
}
export const humain = (s, cid) => !joueur(s, s.cartes[cid].proprio).bot;
const pouvoir = (s, cid, p) => s.cartes[cid].pouvoir === p;
/** Une épreuve « réelle » (défi, dessin) se juge dans la pièce : les bots n'y votent pas. */
export const votants = (s) => s.joueurs.filter((j) => !j.absent && (!EPREUVES[s.duel.ep.type].reel || !j.bot) && j.id !== s.cartes[s.duel.a].proprio && j.id !== s.cartes[s.duel.b].proprio);
export const niveau = (t) => T.seuils.filter((x) => (t.points ?? 0) >= x).length;

const TAILLES = { plus: QUESTIONS.length, excuse: EXCUSES.length, survie: SURVIES.length, mytho: MYTHOS.length, defi: DEFIS.length, dessin: DESSINS.length, patate: PATATES.length, gueule: GUEULES.length, course: COURSES.length };
function tirerContenu(s, type) {
  if (!TAILLES[type]) return 0;
  let libres = Array.from({ length: TAILLES[type] }, (_, i) => i).filter((i) => !s.vues.includes(type + i));
  if (!libres.length) { s.vues = s.vues.filter((v) => !v.startsWith(type)); libres = Array.from({ length: TAILLES[type] }, (_, i) => i); }
  const i = hasard(libres); s.vues.push(type + i); return i;
}
/** Épreuves proposées pour ce duel, toujours dans le même ordre. */
export function possibles(s) {
  const n = humain(s, s.duel.a) + humain(s, s.duel.b), E = REGLAGES.epreuves, l = s.enligne ? (s.joueurs.filter((j) => !j.absent).length > 2 ? E.ligne : E.ligneDeux) : n < 2 ? E[n ? 'humain' : 'bots'] : s.joueurs.filter((j) => !j.bot).length > 2 ? E.potes : E.deux;
  if (s.duel.chaos === 'inverse') return l.filter((t) => EPREUVES[t].vote); // perdre exprès n'a de sel que si on vote
  return l.filter((t) => t !== 'gueule' || !s.sansMicro);
}
/** Une épreuve ne revient pas dans le même duel, ni juste après avoir été jouée. */
export function libres(s) {
  const l = possibles(s), d = s.duel, repos = (s.recentes ?? []).slice(-Math.max(1, Math.min(REGLAGES.epreuves.repos, l.length - 2))), r = l.filter((t) => !d.faites.includes(t) && !repos.includes(t));
  return r.length ? r : l.filter((t) => t !== d.faites.at(-1));
}
/** Le choix des armes : cid est la carte dont le joueur choisit l'épreuve. */
function ouvrirChoix(s, cid) { s.duel.choisit = cid; s.duel.ep = null; s.phase = 'roue'; }
export function choisirEpreuve(s, type) {
  const d = s.duel, stats = ['int', 'force', 'res', 'surn']; d.relance = null;
  d.ep = { type, i: tirerContenu(s, type), stat: EPREUVES[type].stat ?? stats[(s.duels + d.manche) % 4], choix: {} };
  d.faites.push(type); s.recentes = [...(s.recentes ?? []), type].slice(-8);
}
/** Micro refusé, ou page rechargée au mauvais moment : on rechoisit. */
export function annulerEpreuve(s) { const d = s.duel; if (d.ep) { d.faites.pop(); s.recentes.pop(); } d.ep = null; s.phase = 'roue'; }
export function mettreChaos(s, cid, c) {
  const d = s.duel, j = joueur(s, s.cartes[cid].proprio); if (d.chaos || d.manche > 1 || j.pieces < REGLAGES.pieces.chaos) return false;
  j.pieces -= REGLAGES.pieces.chaos; d.chaos = c; if (c === 'subite') for (const x of [d.a, d.b]) d.vies[x] = d.max[x] = 1; return true;
}
export const chaosPossibles = (s) => Object.keys(CHAOS).filter((c) => (c !== 'double' || viesDe(s) > 2) && (c !== 'inverse' || s.joueurs.length > 2));
export const viesDe = (s) => s.vies ?? combat.vies;
export function lancerDuel(s, a, b) {
  const express = !humain(s, a) && !humain(s, b), boss = pouvoir(s, a, 'chaos') || pouvoir(s, b, 'chaos');
  const chaos = !express && boss ? chaosPossibles(s)[s.duels % chaosPossibles(s).length] : null;
  const vies = (c) => (express || chaos === 'subite' ? 1 : viesDe(s) + pouvoir(s, c, 'coriace'));
  s.duel = { a, b, auteur: actif(s).id, express, chaos, vies: { [a]: vies(a), [b]: vies(b) }, max: { [a]: vies(a), [b]: vies(b) }, manche: 1, tech: {}, change: {}, pot: {}, soin: {}, res: null, ko: null, nouv: [], faites: [] };
  for (const c of [a, b]) s.cartes[c].entrees = (s.cartes[c].entrees ?? 0) + 1;
  s.duels++; ouvrirChoix(s, b); // l'attaquant choisit l'adversaire, l'attaqué choisit les armes
}
/** Techniques encore utilisables par cette carte dans ce duel. */
export function techDispo(s, cid) {
  if (s.duel.tech[cid]) return [];
  const c = s.cartes[cid];
  return c.techniques.filter((t) => (c.usages[t.id] ?? 0) < T.utilisationsParPartie[niveau(t)]);
}
/** Techniques que les autres joueurs pourraient prêter à cette carte (alliance). */
export function pretables(s, cid) {
  if (s.duel.tech[cid]) return [];
  return votants(s).flatMap((j) => vivantes(s, j.id).flatMap((c) => c.techniques.filter((t) => (c.usages[t.id] ?? 0) < T.utilisationsParPartie[niveau(t)]).map((t) => ({ joueur: j.id, de: c.id, t }))));
}
/** de : carte qui prête la technique (alliance), sinon la carte elle-même. */
export function utiliser(s, cid, tid, de = cid) {
  const c = s.cartes[de]; if (s.duel.tech[cid] || !c.techniques.some((t) => t.id === tid)) return;
  s.duel.tech[cid] = { id: tid, de, manche: s.duel.manche }; c.usages[tid] = (c.usages[tid] ?? 0) + 1;
}
export const techJouee = (s, cid) => { const u = s.duel.tech[cid]; return u?.manche === s.duel.manche ? s.cartes[u.de].techniques.find((t) => t.id === u.id) : null; };
/* ---------- Fantômes : un joueur éliminé peut hanter une carte (une hantise par duel) ---------- */
export const fantomes = (s) => (s.mode === 'soiree' ? s.joueurs.filter((j) => !j.bot && !j.absent && !vivantes(s, j.id).length) : []);
export function hanter(s, jid, cid) { if (s.duel.hante || !fantomes(s).some((j) => j.id === jid)) return false; s.duel.hante = { par: jid, cid, manche: s.duel.manche }; return true; }
export const hantee = (s, cid) => s.duel.hante?.cid === cid && s.duel.hante.manche === s.duel.manche;
/** Avantage hors vote : une technique jouée, ou l'adversaire hanté. */
export const avantage = (s, cid) => !!techJouee(s, cid) || hantee(s, cid === s.duel.a ? s.duel.b : s.duel.a);
export const peutRevenir = (s, j) => s.phase === 'choix' && !j.revenu && j.pieces >= REGLAGES.fantomes.retour && fantomes(s).includes(j) && relevables(s, j).length > 0;
/** Cartes qu'un éliminé peut relever : les siennes, ou sa propre tête reprise à un voleur (sauf si c'est sa dernière carte). */
export const relevables = (s, j) => { const l = cartesDe(s, j.id); return l.length ? l : Object.values(s.cartes).filter((c) => c.origine === j.id && (c.ko || vivantes(s, c.proprio).length > 1)); };
export function revenir(s, jid, cid) { const j = joueur(s, jid), c = s.cartes[cid]; if (!peutRevenir(s, j) || !relevables(s, j).includes(c)) return null; c.proprio = jid; j.pieces -= REGLAGES.fantomes.retour; j.revenu = true; c.ko = false; return c; }
/* ---------- Missions secrètes ---------- */
export function nouvelleMission(s, j) { const pris = s.joueurs.map((x) => x.mission), n = s.joueurs.length, ok = (i) => (/trois personnes/.test(MISSIONS[i]) ? n > 3 : /deux personnes/.test(MISSIONS[i]) ? n > 2 : true); j.mission = hasard(MISSIONS.map((_, i) => i).filter((i) => ok(i) && !pris.includes(i) && !(j.missionsVues ?? []).includes(i))) ?? 0; (j.missionsVues ??= []).push(j.mission); if (j.missionsVues.length > 15) j.missionsVues = []; }
export function missionReussie(s, jid) { const j = joueur(s, jid); if (j.missionDuel === s.duels) return false; j.missionDuel = s.duels; j.pieces += REGLAGES.missions.gain; j.missions = (j.missions ?? 0) + 1; nouvelleMission(s, j); return true; }
/* ---------- Flash info, entre deux duels ---------- */
export function flash(s) {
  const l = s.joueurs.filter((j) => !j.bot), n = s.flashs = (s.flashs ?? 0) + 1, force = (j) => vivantes(s, j.id).length * 10 + j.stats.ko, tri = [...l].sort((x, y) => force(y) - force(x));
  if (n % 4 === 2 && s.prime == null && force(tri[0]) > force(tri[1])) { s.prime = tri[0].id; return { titre: 'Tête à prix', texte: `${tri[0].nom} va trop bien. ${REGLAGES.prime} pièces pour qui met KO une de ses cartes.` }; }
  if (n % 4 === 0) { l.forEach((j) => { j.pieces++; }); return { titre: 'La CAF est passée', texte: '1 pièce pour tout le monde. Faites comme si c’était pour les enfants.' }; }
  const [texte, course] = COURSES[tirerContenu(s, 'course')]; return { titre: 'Tout le monde bouge !', texte, course };
}
/** Avantage de l'Invaincu : changer la question, une fois par duel. */
export const peutChanger = (s, cid) => aTitre(s.cartes[cid], 'invaincu') && !s.duel.change[cid];
export function changerQuestion(s, cid) { s.duel.change[cid] = true; ouvrirChoix(s, cid); }
/** Coups tordus, payés en pièces. Renvoie false si c'est impossible. */
export function coupTordu(s, cid, quoi) {
  const d = s.duel, j = joueur(s, s.cartes[cid].proprio), prix = REGLAGES.pieces[quoi];
  if (!d.ep || d.ep.ouvert || j.pieces < prix || (quoi === 'soin' && (d.vies[cid] >= d.max[cid] || d.soin[cid])) || (quoi === 'potdevin' && (d.pot[cid] || !EPREUVES[d.ep.type].vote))) return false;
  j.pieces -= prix;
  if (quoi === 'soin') { d.vies[cid]++; d.soin[cid] = true; } else if (quoi === 'potdevin') d.pot[cid] = true; else { ouvrirChoix(s, cid); d.relance = `${j.nom} a payé pour changer d’arme.`; }
  return true;
}

/** votes : { idJoueur: idCarte } */
export function resoudre(s, votes) {
  const d = s.duel, { a, b } = d, voix = { [a]: 0, [b]: 0 };
  Object.values(votes).forEach((c) => { voix[c]++; });
  const bonus = { [a]: [], [b]: [] }; // ce qui s'ajoute aux votes : [nombre, source]
  for (const moi of [a, b]) { const t = techJouee(s, moi); if (t?.type === 'attaque') { voix[moi] += T.bonusAttaque; bonus[moi].push([T.bonusAttaque, t.nom]); } }
  for (const [moi, lui] of [[a, b], [b, a]]) { const t = techJouee(s, moi); if (t?.type === 'defense') { voix[lui] -= T.annuleDefense; bonus[lui].push([-T.annuleDefense, t.nom]); } }
  for (const [moi, lui] of [[a, b], [b, a]]) {
    const c = s.cartes[moi], ajoute = (n, t) => { if (n) { voix[moi] += n; bonus[moi].push([n, t]); } };
    if (d.pot[moi]) { ajoute(1, 'pot-de-vin'); d.pot[moi] = false; }
    if (hantee(s, moi)) ajoute(-1, 'fantôme');
    if (pouvoir(s, moi, 'star')) ajoute(1, 'chouchou');
    if (!aTitre(s.cartes[lui], 'tombeur')) ajoute(CADRES[c.cadre].voix, c.cadre);
    if (aTitre(c, 'meurtrier') && d.vies[lui] === 1) ajoute(1, 'meurtrier');
    if (aTitre(c, 'survivant') && d.vies[moi] === 1) ajoute(1, 'survivant');
  }
  for (const c of [a, b]) voix[c] = Math.max(0, voix[c]);
  const banger = (moi, lui) => !!CADRES[s.cartes[moi].cadre].gagneEgalites && !aTitre(s.cartes[lui], 'tombeur');
  let gagnant, raison = 'voix';
  if (voix[a] === voix[b] && banger(a, b) === banger(b, a) && s.mode === 'soiree') { d.barrage = { votes, voix, bonus }; return; } // entre potes, une égalité se règle à la dégaine
  if (voix[a] !== voix[b]) gagnant = voix[a] > voix[b] ? a : b;
  else if (banger(a, b) !== banger(b, a)) { gagnant = banger(a, b) ? a : b; raison = 'banger'; }
  else {
    const q = question(s), va = s.cartes[a].stats[q.stat] * q.sens, vb = s.cartes[b].stats[q.stat] * q.sens;
    raison = va !== vb ? 'stat' : 'defenseur'; // égalité parfaite : l'attaqué garde l'avantage
    gagnant = va > vb ? a : b;
  }
  conclure(s, gagnant, raison, { votes, voix, bonus });
}
/** Fin d'un barrage : le plus lent perd la vie, même dans le monde à l'envers. */
export function finirBarrage(s, rapide, note) {
  const d = s.duel, b = d.barrage, lent = rapide === d.a ? d.b : d.a; d.barrage = null;
  conclure(s, d.chaos === 'inverse' ? lent : rapide, 'barrage', { ...b, note, barrage: true });
}
/** Fin d'une manche, quelle que soit l'épreuve. vainqueur : la carte qui a gagné l'épreuve. */
export function conclure(s, vainqueur, raison, detail = {}) {
  const d = s.duel, autre = vainqueur === d.a ? d.b : d.a, inverse = d.chaos === 'inverse';
  const gagnant = inverse ? autre : vainqueur, perdant = inverse ? vainqueur : autre, t = techJouee(s, gagnant);
  if (t) t.points = (t.points ?? 0) + 1;
  const degats = d.chaos === 'double' || pouvoir(s, gagnant, 'brute') ? 2 : 1;
  d.vies[perdant] = Math.max(0, d.vies[perdant] - degats);
  let ressuscite = false, soigne = false;
  if (!d.vies[perdant] && pouvoir(s, perdant, 'ressuscite') && !d.ressuscite) { d.ressuscite = ressuscite = true; d.vies[perdant] = 1; }
  if (d.manche < 5 && (d.chaos === 'vampire' || pouvoir(s, gagnant, 'vampire'))) { soigne = d.vies[gagnant] < d.max[gagnant]; d.vies[gagnant] = Math.min(d.max[gagnant], d.vies[gagnant] + 1); }
  const jg = joueur(s, s.cartes[gagnant].proprio), jp = joueur(s, s.cartes[perdant].proprio);
  jg.pieces++; jg.stats.manches++; jp.stats.pertes += degats;
  if (hantee(s, perdant)) { joueur(s, d.hante.par).pieces++; d.hante.reussi = true; }
  const malins = Object.entries(detail.votes ?? {}).filter(([, c]) => c === vainqueur).map(([j]) => j);
  for (const j of malins) { joueur(s, j).pieces++; joueur(s, j).stats.flair++; }
  d.res = { ...detail, vainqueur, gagnant, perdant, raison, inverse, degats, ressuscite, soigne, malins, anim: Math.floor(Math.random() * 6) };
  s.phase = 'resultat';
  if (d.vies[perdant] === 0) {
    d.ko = { gagnant, perdant };
    const G = s.cartes[gagnant], P = s.cartes[perdant];
    P.ko = true; jg.stats.ko++; (G.victimes ??= []).push(P.nom);
    if (s.prime === jp.id && jg !== jp) { jg.pieces += REGLAGES.prime; d.primeGagnee = true; s.prime = null; }
    G.palmares.victoires++; G.palmares.ko++; G.palmares.serie = Math.max(0, G.palmares.serie) + 1;
    P.palmares.defaites++; P.palmares.serie = Math.min(0, P.palmares.serie) - 1;
    G.rencontres[cle(P)] = 'gagne'; P.rencontres[cle(G)] = 'perdu';
    evoluer(s, G, P); evoluer(s, P, G);
  }
}
/** Cadres et titres après un duel. */
function evoluer(s, c, adversaire) {
  const p = c.palmares, noter = (type, id) => s.duel.nouv.push({ carte: c.id, type, id });
  const titre = (id, plus = {}) => { if (!aTitre(c, id)) { c.titres.push({ id, ...plus }); noter('titre', id); } };
  const cadre = (x) => { c.cadre = x; noter('cadre', x); };
  const gagne = p.serie > 0;
  if (!gagne && aTitre(c, 'invaincu')) { c.titres = c.titres.filter((t) => t.id !== 'invaincu'); noter('perdu', 'invaincu'); }
  if (gagne) {
    if (!p.defaites && p.victoires >= TITRES.invaincu.victoiresSansDefaite) titre('invaincu');
    if (p.ko >= TITRES.meurtrier.ko) titre('meurtrier');
    if (adversaire.cadre === 'masterclass' && c.cadre !== 'masterclass') titre('tombeur', { victime: adversaire.nom });
    if (c.cadre === 'pourri' && p.serie >= TITRES.revenu.victoiresDAffilee) { titre('revenu'); cadre('banger'); }
  }
  if (c.cadre === 'normal' && p.serie <= -CADRES.pourri.defaitesDAffilee && !aTitre(c, 'revenu')) cadre('pourri');
  if (c.cadre === 'normal' && p.victoires >= CADRES.banger.victoires) cadre('banger');
  promouvoir(s, c, noter);
}
function promouvoir(s, c, noter) {
  if (c.cadre === 'banger' && c.palmares.victoires >= CADRES.masterclass.victoires && c.titres.length >= CADRES.masterclass.titres) { c.cadre = 'masterclass'; noter?.('cadre', 'masterclass'); }
}
export function suivant(s) {
  if (s.duel.ko) { s.phase = 'ko'; return; }
  const perdant = s.duel.res.perdant; s.duel.manche++; s.duel.res = null; s.duel.demande = null; s.duel.info = null; ouvrirChoix(s, perdant); // le perdant choisit la suite
}
/** Techniques de la partie que la carte victorieuse peut apprendre. */
export const apprenables = (s) => s.duel.appris ? [] : s.techs.filter((t) => !s.cartes[s.duel.ko.gagnant].techniques.some((x) => x.id === t.id));
export function apprendre(s, tid, remplace = null) {
  const t = s.techs.find((x) => x.id === tid), c = s.cartes[s.duel.ko.gagnant];
  t.convoitise++; const { convoitise, ...copie } = t; copie.points = convoitise;
  if (c.techniques.length >= REGLAGES.cartes.techniquesMax) c.techniques = c.techniques.filter((x) => x.id !== remplace);
  c.techniques.push(copie); s.duel.appris = tid;
}
/** Le propriétaire de la carte gagnante peut-il voler la carte KO ? */
export function peutVoler(s, jid) {
  const { gagnant, perdant } = s.duel.ko;
  return s.mode !== 'tour' && s.cartes[gagnant].proprio === jid && s.cartes[perdant].proprio !== jid && !s.duel.vole && joueur(s, jid).vols < vol.parPartie;
}
export function voler(s, jid) { 
  joueur(s, jid).vols++; s.duel.vole = jid;
  if (s.mode === 'soiree') Object.assign(s.cartes[s.duel.ko.perdant], { proprio: jid, ko: false }); // entre potes, la carte volée change de camp tout de suite
}

/** En ligne, quelqu'un ne répond plus : ses cartes tombent et la partie continue. Renvoie true si le duel en cours s'arrête. */
export function abandonner(s, jid) {
  const j = joueur(s, jid), d = s.duel; if (j.absent || s.phase === 'fin' || !s.joueurs.some((x) => x !== j && vivantes(s, x.id).length)) return false; j.absent = true;
  const concerne = d ? [s.cartes[d.a].proprio, s.cartes[d.b].proprio].includes(jid) : actif(s).id === jid;
  for (const c of cartesDe(s, jid)) c.ko = true;
  return concerne || s.joueurs.filter((x) => vivantes(s, x.id).length).length < 2;
}
export function finDuel(s) {
  s.duel = null;
  for (const j of s.joueurs) if (cartesDe(s, j.id).length && !vivantes(s, j.id).length && !s.sorties.includes(j.id)) s.sorties.push(j.id);
  for (const j of s.joueurs) if (!j.jury && !cartesDe(s, j.id).length && !s.sorties.includes(j.id)) s.sorties.push(j.id);
  const restants = s.joueurs.filter((j) => vivantes(s, j.id).length);
  if (restants.length === 1) {
    s.gagnant = restants[0].id; s.phase = 'fin'; s.nouv = [];
    for (const c of Object.values(s.cartes)) {
      c.palmares.survies = c.ko ? 0 : c.palmares.survies + 1;
      if (c.palmares.survies >= TITRES.survivant.partiesDeSuite && !aTitre(c, 'survivant')) { c.titres.push({ id: 'survivant' }); s.nouv.push({ carte: c.id, type: 'titre', id: 'survivant' }); }
      promouvoir(s, c, (type, id) => s.nouv.push({ carte: c.id, type, id }));
    }
    return;
  }
  do s.tour = (s.tour + 1) % s.joueurs.length; while (!vivantes(s, actif(s).id).length);
  s.phase = 'choix';
}
