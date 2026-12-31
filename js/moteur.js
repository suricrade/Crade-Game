// Règles du jeu, sans affichage : le même moteur servira en ligne. L'état est un simple objet JSON.
import { REGLAGES } from './reglages.js';
import { QUESTIONS } from './questions.js';
import { EPREUVES, EXCUSES, SURVIES, MYTHOS, DEFIS, CHAOS } from './epreuves.js';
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
  const s = { v: 3, mode: 'solo', duels: 0, sorties: [], id: Date.now().toString(36), joueurs: [], cartes: {}, techs: [], tour: Math.floor(Math.random() * joueurs.length), phase: 'choix', vues: [], duel: null, gagnant: null, ...options };
  for (const { cartes, techniques, ...j } of joueurs) {
    s.joueurs.push({ ...j, vols: 0, pieces: REGLAGES.pieces.depart, stats: { ko: 0, flair: 0, pertes: 0, manches: 0 } });
    s.techs.push(...techniques.map((t) => ({ ...t, convoitise: 0 })));
    cartes.forEach((c, i) => {
      const n = s.cartes[c.id] = { ...normaliser(structuredClone(c)), proprio: j.id, ko: false, usages: {} };
      if (!n.techniques.length && techniques.length) n.techniques.push({ ...techniques[i % techniques.length], points: 0 }); // toujours de quoi jouer dès le premier duel
      else if (!j.bot && s.mode !== 'tour' && techniques.length && n.techniques.length < T_MAX && !n.techniques.some((t) => t.nom === techniques[i % techniques.length].nom)) n.techniques.push({ ...techniques[i % techniques.length], points: 0, jour: true }); // prêtée pour la partie
    });
  }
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
  return { texte: { excuse: EXCUSES[i]?.t, survie: SURVIES[i]?.t, defi: DEFIS[i], mytho: MYTHOS[i]?.t }[type] ?? EPREUVES[type].regle, stat, sens: 1, theme: null };
}
export const humain = (s, cid) => !joueur(s, s.cartes[cid].proprio).bot;
const pouvoir = (s, cid, p) => s.cartes[cid].pouvoir === p;
/** Un défi « en vrai » se juge dans la pièce : les bots n'y votent pas. */
export const votants = (s) => s.joueurs.filter((j) => (s.duel.ep.type !== 'defi' || !j.bot) && j.id !== s.cartes[s.duel.a].proprio && j.id !== s.cartes[s.duel.b].proprio);
export const niveau = (t) => T.seuils.filter((x) => (t.points ?? 0) >= x).length;

const TAILLES = { plus: QUESTIONS.length, excuse: EXCUSES.length, survie: SURVIES.length, mytho: MYTHOS.length, defi: DEFIS.length };
function tirerContenu(s, type) {
  if (!TAILLES[type]) return 0;
  let libres = Array.from({ length: TAILLES[type] }, (_, i) => i).filter((i) => !s.vues.includes(type + i));
  if (!libres.length) { s.vues = s.vues.filter((v) => !v.startsWith(type)); libres = Array.from({ length: TAILLES[type] }, (_, i) => i); }
  const i = hasard(libres); s.vues.push(type + i); return i;
}
/** Épreuves possibles pour ce duel : { type: poids }. */
export function possibles(s) {
  const n = humain(s, s.duel.a) + humain(s, s.duel.b);
  return REGLAGES.epreuves[n === 2 ? 'potes' : n ? 'humain' : 'bots'];
}
export function tirerEpreuve(s) {
  const d = s.duel, avant = d.ep?.type, l = Object.entries(possibles(s)).filter(([t]) => t !== avant);
  let x = Math.random() * l.reduce((t, [, p]) => t + p, 0);
  const type = (l.find(([, p]) => (x -= p) < 0) ?? l[0])[0];
  d.ep = { type, i: tirerContenu(s, type), stat: EPREUVES[type].stat ?? hasard(['int', 'force', 'res', 'surn']), choix: {} };
  s.phase = 'roue';
}
export const viesDe = (s) => s.vies ?? combat.vies;
export function lancerDuel(s, a, b) {
  const express = !humain(s, a) && !humain(s, b), boss = pouvoir(s, a, 'chaos') || pouvoir(s, b, 'chaos');
  const chaos = !express && (boss || (s.duels > 0 && Math.random() < REGLAGES.chaos.chance)) ? hasard(Object.keys(CHAOS).filter((c) => c !== 'double' || viesDe(s) > 2)) : null;
  const vies = (c) => (express || chaos === 'subite' ? 1 : viesDe(s) + pouvoir(s, c, 'coriace'));
  s.duel = { a, b, auteur: actif(s).id, express, chaos, vies: { [a]: vies(a), [b]: vies(b) }, max: { [a]: vies(a), [b]: vies(b) }, manche: 1, tech: {}, change: {}, pot: {}, soin: {}, res: null, ko: null, nouv: [] };
  s.duels++; tirerEpreuve(s);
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
/** Avantage de l'Invaincu : changer la question, une fois par duel. */
export const peutChanger = (s, cid) => aTitre(s.cartes[cid], 'invaincu') && !s.duel.change[cid];
export function changerQuestion(s, cid) { s.duel.change[cid] = true; tirerEpreuve(s); }
/** Coups tordus, payés en pièces. Renvoie false si c'est impossible. */
export function coupTordu(s, cid, quoi) {
  const d = s.duel, j = joueur(s, s.cartes[cid].proprio), prix = REGLAGES.pieces[quoi];
  if (j.pieces < prix || (quoi === 'soin' && (d.vies[cid] >= d.max[cid] || d.soin[cid])) || (quoi === 'potdevin' && (d.pot[cid] || !EPREUVES[d.ep.type].vote))) return false;
  j.pieces -= prix;
  if (quoi === 'soin') { d.vies[cid]++; d.soin[cid] = true; } else if (quoi === 'potdevin') d.pot[cid] = true; else tirerEpreuve(s);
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
    if (pouvoir(s, moi, 'star')) ajoute(1, 'chouchou');
    if (!aTitre(s.cartes[lui], 'tombeur')) ajoute(CADRES[c.cadre].voix, c.cadre);
    if (aTitre(c, 'meurtrier') && d.vies[lui] === 1) ajoute(1, 'meurtrier');
    if (aTitre(c, 'survivant') && d.vies[moi] === 1) ajoute(1, 'survivant');
  }
  for (const c of [a, b]) voix[c] = Math.max(0, voix[c]);
  const banger = (moi, lui) => !!CADRES[s.cartes[moi].cadre].gagneEgalites && !aTitre(s.cartes[lui], 'tombeur');
  let gagnant, raison = 'voix';
  if (voix[a] !== voix[b]) gagnant = voix[a] > voix[b] ? a : b;
  else if (banger(a, b) !== banger(b, a)) { gagnant = banger(a, b) ? a : b; raison = 'banger'; }
  else {
    const q = question(s), va = s.cartes[a].stats[q.stat] * q.sens, vb = s.cartes[b].stats[q.stat] * q.sens;
    raison = va !== vb ? 'stat' : 'hasard';
    gagnant = va !== vb ? (va > vb ? a : b) : hasard([a, b]);
  }
  conclure(s, gagnant, raison, { votes, voix, bonus });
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
  const malins = Object.entries(detail.votes ?? {}).filter(([, c]) => c === vainqueur).map(([j]) => j);
  for (const j of malins) { joueur(s, j).pieces++; joueur(s, j).stats.flair++; }
  d.res = { ...detail, vainqueur, gagnant, perdant, raison, inverse, degats, ressuscite, soigne, malins, anim: Math.floor(Math.random() * 6) };
  s.phase = 'resultat';
  if (d.vies[perdant] === 0) {
    d.ko = { gagnant, perdant };
    const G = s.cartes[gagnant], P = s.cartes[perdant];
    P.ko = true; jg.stats.ko++;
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
  s.duel.manche++; s.duel.res = null; s.duel.demande = null; s.duel.info = null; tirerEpreuve(s);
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
