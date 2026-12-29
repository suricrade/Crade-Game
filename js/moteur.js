// Règles du jeu, sans affichage : le même moteur servira en ligne. L'état est un simple objet JSON.
import { REGLAGES } from './reglages.js';
import { QUESTIONS } from './questions.js';
const { combat, techniques: T, vol, cadres: CADRES, titres: TITRES } = REGLAGES;
const hasard = (l) => l[Math.floor(Math.random() * l.length)];
export const melanger = (l) => { const t = [...l]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

export const palmaresNeuf = () => ({ victoires: 0, defaites: 0, ko: 0, serie: 0, survies: 0 });
/** Complète une carte (les anciennes sauvegardes n'ont pas tous les champs). */
export const normaliser = (c) => ({ ...c, cadre: c.cadre ?? 'normal', titres: c.titres ?? [], rencontres: c.rencontres ?? {}, palmares: { ...palmaresNeuf(), ...c.palmares } });
/** Identité d'une carte d'une partie à l'autre (pour les revanches). */
export const cle = (c) => c.perso ?? c.id;
export const aTitre = (c, t) => c.titres.some((x) => x.id === t);

/** joueurs : [{ id, nom, bot, photo, cartes: [carte], techniques: [attaque, defense] }] */
export function nouvellePartie(joueurs) {
  const s = { v: 2, id: Date.now().toString(36), joueurs: [], cartes: {}, techs: [], tour: Math.floor(Math.random() * joueurs.length), phase: 'choix', vues: [], duel: null, gagnant: null };
  for (const { cartes, techniques, ...j } of joueurs) {
    s.joueurs.push({ ...j, vols: 0 });
    s.techs.push(...techniques.map((t) => ({ ...t, convoitise: 0 })));
    for (const c of cartes) s.cartes[c.id] = { ...normaliser(structuredClone(c)), proprio: j.id, ko: false, usages: {} };
  }
  return s;
}
export const joueur = (s, id) => s.joueurs.find((j) => j.id === id);
export const cartesDe = (s, id) => Object.values(s.cartes).filter((c) => c.proprio === id);
export const vivantes = (s, id) => cartesDe(s, id).filter((c) => !c.ko);
export const actif = (s) => s.joueurs[s.tour];
export const question = (s) => QUESTIONS[s.duel.q];
export const votants = (s) => s.joueurs.filter((j) => j.id !== s.cartes[s.duel.a].proprio && j.id !== s.cartes[s.duel.b].proprio);
export const niveau = (t) => T.seuils.filter((x) => (t.points ?? 0) >= x).length;

function tirerQuestion(s) {
  let libres = QUESTIONS.filter((q) => !s.vues.includes(q.id));
  if (!libres.length) { s.vues = []; libres = QUESTIONS; } // toutes posées : on remélange
  const q = hasard(libres).id; s.vues.push(q); return q;
}
export const viesDe = (s) => s.vies ?? combat.vies;
export function lancerDuel(s, a, b) {
  s.duel = { a, b, auteur: actif(s).id, vies: { [a]: viesDe(s), [b]: viesDe(s) }, manche: 1, q: tirerQuestion(s), tech: {}, change: {}, res: null, ko: null, nouv: [] };
  s.phase = 'vote';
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
export function changerQuestion(s, cid) { s.duel.change[cid] = true; s.duel.q = tirerQuestion(s); }

/** votes : { idJoueur: idCarte } */
export function resoudre(s, votes) {
  const d = s.duel, { a, b } = d, voix = { [a]: 0, [b]: 0 };
  Object.values(votes).forEach((c) => { voix[c]++; });
  const bonus = { [a]: [], [b]: [] }; // ce qui s'ajoute aux votes : [nombre, source]
  for (const moi of [a, b]) { const t = techJouee(s, moi); if (t?.type === 'attaque') { voix[moi] += T.bonusAttaque; bonus[moi].push([T.bonusAttaque, t.nom]); } }
  for (const [moi, lui] of [[a, b], [b, a]]) { const t = techJouee(s, moi); if (t?.type === 'defense') { voix[lui] = Math.max(0, voix[lui] - T.annuleDefense); bonus[lui].push([-T.annuleDefense, t.nom]); } }
  for (const [moi, lui] of [[a, b], [b, a]]) {
    const c = s.cartes[moi], ajoute = (n, t) => { if (n) { voix[moi] = Math.max(0, voix[moi] + n); bonus[moi].push([n, t]); } };
    if (!aTitre(s.cartes[lui], 'tombeur')) ajoute(CADRES[c.cadre].voix, c.cadre);
    if (aTitre(c, 'meurtrier') && d.vies[lui] === 1) ajoute(1, 'meurtrier');
    if (aTitre(c, 'survivant') && d.vies[moi] === 1) ajoute(1, 'survivant');
  }
  const banger = (moi, lui) => !!CADRES[s.cartes[moi].cadre].gagneEgalites && !aTitre(s.cartes[lui], 'tombeur');
  let gagnant, raison = 'voix';
  if (voix[a] !== voix[b]) gagnant = voix[a] > voix[b] ? a : b;
  else if (banger(a, b) !== banger(b, a)) { gagnant = banger(a, b) ? a : b; raison = 'banger'; }
  else {
    const q = question(s), va = s.cartes[a].stats[q.stat] * q.sens, vb = s.cartes[b].stats[q.stat] * q.sens;
    raison = va !== vb ? 'stat' : 'hasard';
    gagnant = va !== vb ? (va > vb ? a : b) : hasard([a, b]);
  }
  const perdant = gagnant === a ? b : a, t = techJouee(s, gagnant);
  if (t) t.points = (t.points ?? 0) + 1;
  d.vies[perdant]--;
  d.res = { votes, voix, bonus, gagnant, perdant, raison };
  s.phase = 'resultat';
  if (d.vies[perdant] === 0) {
    d.ko = { gagnant, perdant };
    const G = s.cartes[gagnant], P = s.cartes[perdant];
    P.ko = true;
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
  s.duel.manche++; s.duel.q = tirerQuestion(s); s.duel.res = null; s.duel.demande = null; s.duel.info = null; s.phase = 'vote';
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
  return s.cartes[gagnant].proprio === jid && s.cartes[perdant].proprio !== jid && !s.duel.vole && joueur(s, jid).vols < vol.parPartie;
}
export function voler(s, jid) { joueur(s, jid).vols++; s.duel.vole = jid; }

export function finDuel(s) {
  s.duel = null;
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
