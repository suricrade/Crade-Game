// Partie contre les bots : préparation, arène, votes, KO.
import { REGLAGES } from './reglages.js';
import { el, svg, bouton, entete, panneau, visage } from './dom.js';
import { aller, remplacer, retour, reculerVers } from './nav.js';
import { collection, carteParId, garderCarte, garderCarrieres, lireProfil, lirePartie, ecrirePartie } from './stockage.js';
import { carte, technique, encre, STATS } from './cartes.js';
import { accord, nomTitre, dialogue, CADRES, EFFETS } from './textes.js';
import { ouvrirRegles } from './regles.js';
import { persoParId } from './personnages.js';
import * as M from './moteur.js';
import * as B from './bots.js';

const hasard = (l) => l[Math.floor(Math.random() * l.length)];
let K = REGLAGES.solo.courte;
let s = null, equipe = [], choix = {}, ecran = null, brouillon = null, armee = null, vueActuelle = '', scene = null;
const persos = (l) => l.map((c) => c.perso).filter(Boolean);
const partie = () => (s = lirePartie());
const nomDe = (id) => (id === 'moi' ? 'Toi' : M.joueur(s, id).nom);
const mienne = (cid) => s.cartes[cid].proprio === 'moi';
/** Version courte pour l'arène : « Masterclass +2 titres ». */
const surnomCourt = (c) => { const n = c.titres.length; return c.cadre === 'normal' ? (n > 1 ? `${n} titres` : n ? nomTitre(c, c.titres[0].id) : '') : CADRES[c.cadre] + (n ? ` + ${n} titre${n > 1 ? 's' : ''}` : ''); };
const surnom = (c) => [c.cadre !== 'normal' && CADRES[c.cadre], ...c.titres.map((t) => nomTitre(c, t.id))].filter(Boolean);
const effet = (t) => (t.type === 'attaque' ? '+1 voix' : '-1 voix adverse');

/* ---------- Préparation : cartes ---------- */
export function ecranEquipe(e) {
  equipe = equipe.filter((c) => c.pretee || carteParId(c.id));
  const cases = el('.equipe', {}), liste = el('.grille.petite', {}), pied = el('.pied', {}), duree = el('.duree', { role: 'group', 'aria-label': 'Durée' });
  const basculer = (c) => { const i = equipe.findIndex((x) => x.id === c.id); if (i >= 0) equipe.splice(i, 1); else if (equipe.length < K) equipe.push(c); peindre(); };
  function peindre() {
    equipe = equipe.slice(0, K);
    duree.replaceChildren(...[[REGLAGES.solo.courte, 'Courte'], [REGLAGES.solo.longue, 'Longue']].map(([n, t]) => el('button.puce', { type: 'button', 'aria-pressed': String(K === n), onclick: () => { K = n; peindre(); } }, `${t}, ${n} cartes`)));
    cases.style.setProperty('--k', K);
    cases.replaceChildren(...Array.from({ length: K }, (_, i) => equipe[i] ? carte(equipe[i], { onclick: () => basculer(equipe[i]), 'aria-label': `Retirer ${equipe[i].nom}` }) : el('.carte.place', {}, el('span', {}, i + 1))));
    liste.replaceChildren(el('button.carte.ajout', { type: 'button', onclick: () => aller('carte') }, el('span', {}, el('b', {}, '+'), 'Créer')),
      ...collection().map((c) => { const pris = equipe.some((x) => x.id === c.id); return carte(c, { onclick: () => basculer(c), 'aria-pressed': String(pris), classe: pris ? '.prise' : equipe.length === K ? '.passive' : '' }); }));
    pied.replaceChildren(equipe.length < K ? bouton('blanc.centre', 'Compléter au hasard', completer) : bouton('rouge.grand', 'Suivant', () => aller('techniques')));
  }
  function completer() { equipe.push(...B.tirerPersos(K - equipe.length, persos(equipe), persos(collection())).map((c) => ({ ...c, pretee: true }))); peindre(); pied.inert = true; setTimeout(() => { pied.inert = false; }, REGLAGES.antiDoubleTapMs); }
  peindre();
  e.append(entete('Ton équipe', retour), el('.noir', {}, duree, cases, el('p.doux', {}, 'Les cartes tirées au hasard sont prêtées pour cette partie. Pour en garder une, vole-la en jeu.'), el('h2', {}, 'Ta collection'), liste), pied);
}

/* ---------- Préparation : techniques ---------- */
export function ecranTechniques(e) {
  if (equipe.length !== K) return 'equipe';
  const moi = lireProfil().pseudo, msg = el('p.message', { role: 'status' });
  const T = brouillon ??= [{ type: 'attaque', nom: '', h: 0, l: 45 }, { type: 'defense', nom: '', h: 210, l: 55 }];
  const TITRES = { attaque: ['Ton attaque', '+1 voix pour ta carte', B.ATTAQUES], defense: ['Ta défense', '-1 voix pour l’adversaire', B.DEFENSES] };
  const couleur = (t) => `hsl(${t.h} 90% ${t.l}%)`;
  const blocs = T.map((t) => {
    const [titre, quoi, idees] = TITRES[t.type], champ = el('.champ.colore', {}), clarte = el('.reglette.clarte', {});
    const nom = el('input', { type: 'text', id: 'nom-' + t.type, value: t.nom, maxLength: REGLAGES.techniques.nomMax, placeholder: 'Invente un nom', autocomplete: 'off', enterkeyhint: 'done', oninput: () => { t.nom = nom.value.trim().replace(/\s+/g, ' '); msg.textContent = ''; }, onkeydown: (ev) => { if (ev.key === 'Enter') nom.blur(); } });
    const peindre = () => { const c = couleur(t); champ.style.setProperty('--c', c); nom.style.color = encre(c); champ.classList.toggle('sombre', encre(c, true) < .03); clarte.style.setProperty('--h', t.h); for (const i of curseurs) i.value = t[i.name]; };
    const curseurs = [['h', 360, 'Teinte'], ['l', 100, 'Clarté']].map(([cle, max, label]) => el('input', { type: 'range', name: cle, min: 0, max, value: t[cle], 'aria-label': label, oninput: (ev) => { t[cle] = +ev.target.value; peindre(); } }));
    champ.append(nom); clarte.append(curseurs[1]); peindre();
    return el('.bloc', {}, el('.ligne-titre', {}, el('label.titre-champ', { htmlFor: nom.id }, titre), el('span.doux', {}, quoi), el('button.puce', { type: 'button', onclick: () => { t.nom = nom.value = hasard(idees.filter((x) => x !== t.nom)); t.h = Math.floor(Math.random() * 360); t.l = 55; msg.textContent = ''; peindre(); } }, 'Une idée ?')), champ, el('.reglette.teinte', {}, curseurs[0]), clarte);
  });
  function lancer() {
    const vide = T.find((t) => !t.nom); if (vide) { msg.textContent = vide.type === 'attaque' ? 'Donne un nom à ton attaque.' : 'Donne un nom à ta défense.'; return; }
    const id = Date.now().toString(36);
    const joueurMoi = { id: 'moi', nom: moi, photo: lireProfil().photo, cartes: equipe, techniques: T.map((t) => ({ id: `moi-${t.type}-${id}`, type: t.type, nom: t.nom, couleur: couleur(t), auteur: moi })) };
    s = M.nouvellePartie([joueurMoi, ...B.creerBots(K, persos(equipe), persos(collection()), moi)]);
    s.taille = K; s.vies = K === REGLAGES.solo.courte ? REGLAGES.solo.viesCourte : REGLAGES.combat.vies; choix = {}; brouillon = null; equipe = []; ecrirePartie(s); reculerVers(1, 'arene');
  }
  e.append(entete('Tes techniques', retour), el('.noir', {}, el('p.doux', {}, 'Toutes les cartes pourront les apprendre en gagnant un duel.'), blocs), el('.pied', {}, msg, bouton('rouge.grand', 'Au combat', lancer)));
}

/* ---------- Arène ---------- */
/** Recopie dans la collection (ou dans la carrière du personnage) ce que les cartes ont vécu. */
async function garder(...ids) {
  const l = ids.map((id) => s.cartes[id]);
  garderCarrieres(l.filter((c) => c.perso && !carteParId(c.id)));
  for (const c of l) {
    const o = carteParId(c.id); if (!o || c.proprio !== 'moi') continue;
    const { techniques, palmares, titres, cadre, rencontres } = structuredClone(c);
    if (!await garderCarte({ ...o, techniques, palmares, titres, cadre, rencontres })) { panneau(ecran, 'Progrès non enregistrés', el('p', {}, 'Ton téléphone a refusé la sauvegarde. Libère de la place, sinon tes victoires ne seront pas gardées.')); return; }
  }
}
export function ecranArene(e) { if (!partie()) return 'equipe'; ecran = e; vueActuelle = ''; armee = null; scene = null; peindre(); }

function bandeau() {
  const d = s.duel, lice = d ? [s.cartes[d.a].proprio, s.cartes[d.b].proprio] : s.phase === 'fin' ? [s.gagnant] : [M.actif(s).id];
  return el('header.bandeau', {}, el('button.quitter', { type: 'button', 'aria-label': 'Mettre en pause', onclick: retour }, svg('', '0 0 24 24', 'M5 3 10 3 9 21 4 21ZM14 3 20 3 19 21 14 21Z')),
    s.joueurs.map((j) => { const n = M.vivantes(s, j.id).length; return el('.siege' + (n ? '' : '.sorti') + (lice.includes(j.id) ? '.lice' : ''), {}, visage(j), el('span.siege-nom', {}, nomDe(j.id)), el('span.points', { role: 'img', 'aria-label': `${n} cartes debout` }, M.cartesDe(s, j.id).map((c) => el('i' + (c.ko ? '.mort' : '')))) ); }),
    el('button.quitter', { type: 'button', 'aria-label': 'Les règles', onclick: () => ouvrirRegles(ecran) }, el('b', {}, '?')));
}
const GOUTTE = 'M10 0C11 12 10 20 14 29 18 38 15 46 10 46S2 38 6 29C10 20 9 12 10 0Z';

function lancerDuel(a, b) {
  M.lancerDuel(s, a, b); choix = {};
  const x = dialogue(s.cartes[a], s.cartes[b]);
  // Un dialogue de temps en temps : les revanches seulement pour toi, et jamais coup sur coup.
  s.duels = (s.duels ?? 0) + 1;
  scene = x && (mienne(a) || mienne(b) || x.titre !== 'La revanche') && s.duels - (s.dernierDialogue ?? -9) >= REGLAGES.solo.duelsEntreDialogues ? x : null;
  if (scene) s.dernierDialogue = s.duels;
  preparerManche();
}
function preparerManche() {
  armee = null;
  for (const c of [s.duel.a, s.duel.b]) if (!mienne(c)) { B.jouerTechnique(s, c); if (M.votants(s).some((j) => j.id === 'moi')) B.demander(s, c, 'moi'); }
}
function peindre() {
  if (s.phase === 'choix' && M.actif(s).bot) lancerDuel(...B.choisirDuel(s));
  ecrirePartie(s);
  const cleVue = scene ? 'scene' : s.phase, v = cleVue + (s.duel ? s.duel.manche + s.duel.a + s.duel.b : '');
  const change = v !== vueActuelle;
  const vue = { scene: vueScene, choix: vueChoix, vote: vueDuel, resultat: vueDuel, ko: vueKo, fin: vueFin }[cleVue]();
  ecran.replaceChildren(...[vue].flat(2).filter(Boolean));
  ecran.dataset.vue = cleVue; ecran.classList.toggle('entre', change); ecran.classList.toggle('premiere', change && cleVue === 'vote' && s.duel.manche === 1);
  // Changement d'étape : on remonte, et on ignore un instant les touches (double tapotage).
  if (change) { if (vueActuelle) { const e = ecran; e.inert = true; setTimeout(() => { e.inert = false; }, REGLAGES.antiDoubleTapMs); } vueActuelle = v; ecran.scrollTop = 0; }
}

function vueChoix() {
  const rang = (j) => el('.rang', { style: { '--k': s.taille ?? 5 } }, el('.rang-joueur', {}, visage(j), el('span', {}, nomDe(j.id))), el('.rang-cartes', {}, M.cartesDe(s, j.id).map((c) => {
    const cote = j.id === 'moi' ? 'moi' : 'lui', autre = choix[cote] && choix[cote] !== c.id;
    return c.ko ? carte(c, { classe: '.hs' }) : carte(c, { classe: autre ? '.estompe' : choix[cote] ? '.prise' : '', 'aria-pressed': String(choix[cote] === c.id), onclick: () => { choix[cote] = choix[cote] === c.id ? null : c.id; peindre(); } });
  })));
  const resume = (id, vide) => { const c = s.cartes[id]; return el('div', {}, el('b', {}, c ? c.nom : vide), c && el('span', {}, [...surnom(c), c.techniques.length ? c.techniques.map((t) => t.nom).join(', ') : 'Aucune technique'].join('. '))); };
  const { moi, lui } = choix, [toi, ...autres] = [...s.joueurs].sort((a, b) => (b.id === 'moi') - (a.id === 'moi'));
  return [bandeau(), el('.noir.plateau', {}, el('h2', {}, 'À toi. Choisis ta carte et ta cible'), rang(toi), el('.trait-fin', {}), autres.filter((j) => M.cartesDe(s, j.id).length).map(rang)),
    el('.pied', {}, el('.resume', {}, resume(moi, 'Ta carte'), el('span.contre', {}, 'contre'), resume(lui, 'Ta cible')), bouton('rouge.grand' + (moi && lui ? '' : '.attente'), 'Au combat', () => { if (moi && lui) { lancerDuel(moi, lui); peindre(); } }))];
}

function vueScene() {
  const d = s.duel, suite = () => { scene = null; peindre(); };
  return [bandeau(), el('button.scene', { type: 'button', onclick: suite }, el('h1', {}, scene.titre),
    scene.lignes.map(({ carte: id, texte }, i) => el('.replique' + (i ? '.inverse' : ''), {}, carte(s.cartes[id]), el('div', {}, el('b', {}, s.cartes[id].nom), surnom(s.cartes[id]).length > 0 && el('small', {}, surnom(s.cartes[id]).join(', ')), el('p.bulle', {}, texte)))),
    el('span.doux', {}, 'Touche pour lancer le duel'))];
}

function voter(monVote) {
  if (s.phase !== 'vote') return;
  M.resoudre(s, Object.fromEntries(M.votants(s).map((j) => [j.id, j.bot ? B.voter(s) : monVote])));
  if (s.duel.ko) { if (M.joueur(s, s.cartes[s.duel.ko.gagnant].proprio).bot) B.apprendre(s); garder(s.duel.a, s.duel.b); }
  peindre();
}
const RAISONS_BONUS = { pourri: 'cadre Pourri', masterclass: 'cadre Masterclass', meurtrier: 'Meurtrier', survivant: 'Survivant' };
function vueDuel() {
  const d = s.duel, q = M.question(s), r = d.res, jeVote = M.votants(s).some((j) => j.id === 'moi'), maCarte = [d.a, d.b].find(mienne);
  const coin = (cid) => {
    const c = s.cartes[cid], t = M.techJouee(s, cid), preteur = t && d.tech[cid].de !== cid && s.cartes[d.tech[cid].de];
    return el('.coin' + (r ? (r.gagnant === cid ? '.gagne' : '.perd') : ''), {},
      el('.porte', {}, carte(c, !r && jeVote && !d.demande ? { onclick: () => voter(cid), 'aria-label': `Voter pour ${c.nom}` } : {}), t && el('.joue', {}, technique(t, { sous: preteur ? `${effet(t)}, renfort de ${preteur.nom}` : effet(t) }))),
      el('.sous-carte', {}, el('.vies', { role: 'img', 'aria-label': `${d.vies[cid]} vies` }, Array.from({ length: M.viesDe(s) }, (_, i) => svg(i < d.vies[cid] ? 'goutte' : 'goutte vide' + (r?.perdant === cid && i === d.vies[cid] ? ' tombe' : ''), '0 0 20 47', GOUTTE))), el('span', {}, c.proprio === 'moi' ? 'Ta carte' : nomDe(c.proprio))),
      el('small.surnom', {}, surnomCourt(c)));
  };
  const A = s.cartes[d.a], Bb = s.cartes[d.b];
  const comparatif = el('.comparatif', {}, Object.entries(STATS).map(([k, nom]) => el('.stat-duel' + (k === q.stat ? '.cle' : ''), {}, el('span', {}, nom.split(' ')[0]), el('b', {}, `${A.stats[k]} - ${Bb.stats[k]}`), k === q.stat && el('small', {}, 'si égalité'))));
  const bas = el('.noir.arbitre', {}); let pied = null;
  if (!r) {
    bas.append(comparatif);
    if (jeVote) {
      if (d.demande) { const c = s.cartes[d.demande.pour], t = s.cartes[d.demande.de].techniques.find((x) => x.id === d.demande.tid);
        bas.append(el('.demande-renfort', {}, el('p', {}, el('b', {}, nomDe(c.proprio)), ` veut emprunter la technique de ${s.cartes[d.demande.de].nom} pour ${c.nom}.`), technique(t, { sous: effet(t) })));
        pied = el('.deux', {}, bouton('gris.centre', 'Refuser', () => { d.demande = null; peindre(); }), bouton('blanc.centre', 'Prêter', () => { M.utiliser(s, d.demande.pour, d.demande.tid, d.demande.de); d.demande = null; peindre(); })); }
      else pied = el('p.consigne.vote', {}, 'Touche une carte pour voter');
    } else {
      const libre = !d.tech[maCarte], prets = M.pretables(s, maCarte), choisie = armee?.t.id;
      const l = M.techDispo(s, maCarte).map((t) => ({ t, de: maCarte }));
      if (libre && d.pret) l.unshift({ de: d.pret.de, t: s.cartes[d.pret.de].techniques.find((t) => t.id === d.pret.tid) });
      if (l.length) bas.append(el('.choix-tech', {}, l.map(({ t, de }) => technique(t, { classe: armee && choisie !== t.id ? '.eteinte' : '', 'aria-pressed': String(choisie === t.id), sous: effet(t) + (de === maCarte ? '' : ', renfort'), onclick: () => { armee = choisie === t.id ? null : { t, de }; peindre(); } }))));
      const outils = [libre && prets.length > 0 && !d.renfort && bouton('gris.centre', 'Demander un renfort', () => demanderRenfort(prets)), M.peutChanger(s, maCarte) && bouton('gris.centre', 'Changer la question', () => { M.changerQuestion(s, maCarte); peindre(); })].filter(Boolean);
      if (outils.length) bas.append(el(outils.length > 1 ? '.deux' : 'div', {}, outils));
      if (!l.length && !outils.length && !d.refus) bas.append(el('p.consigne.doux', {}, libre ? 'Aucune technique : gagne d’abord un duel.' : 'Technique déjà jouée dans ce duel.'));
      if (d.refus) bas.append(el('p.consigne', {}, d.refus));
      pied = bouton('rouge.grand', 'Lancer le vote', () => { if (armee) M.utiliser(s, maCarte, armee.t.id, armee.de); d.refus = null; voter(); }, armee ? `Avec « ${armee.t.nom} »` : 'Tes adversaires votent');
    }
  } else {
    const G = s.cartes[r.gagnant], P = s.cartes[r.perdant];
    const urne = (cid) => el('.urne', {}, el('b.score', {}, r.voix[cid]), el('.visages', {}, Object.entries(r.votes).filter(([, v]) => v === cid).map(([j]) => visage(M.joueur(s, j)))), r.bonus[cid].map(([n, x]) => el('small', {}, `${n > 0 ? '+' : ''}${n} ${RAISONS_BONUS[x] ?? x}`)));
    const pourquoi = { voix: '', banger: 'Égalité : un Banger l’emporte toujours. ', stat: `Égalité : ${STATS[q.stat].toLowerCase()} ${G.stats[q.stat]} contre ${P.stats[q.stat]}, ${q.sens > 0 ? 'le plus haut' : 'le plus bas'} gagne. `, hasard: 'Égalité parfaite : le hasard a choisi. ' }[r.raison];
    const faits = [r.gagnant, r.perdant].flatMap((c) => persoParId[s.cartes[c].perso]?.faits ?? []), fait = faits.length ? faits[(d.manche - 1) % faits.length] : null;
    bas.append(el('.urnes', {}, urne(d.a), el('span', {}, 'voix'), urne(d.b)), el('p.verdict', {}, pourquoi, el('b', {}, `${P.nom} ${d.ko ? accord(P, 'n’a', 'n’ont') + ' plus de vie.' : accord(P, 'perd', 'perdent') + ' une vie.'}`)), fait && el('.fait', {}, el('b', {}, 'Le savais-tu ? '), fait));
    pied = bouton('rouge.grand', d.ko ? 'KO !' : 'Question suivante', () => { M.suivant(s); if (s.phase === 'vote') preparerManche(); peindre(); });
  }
  return [bandeau(), el('.enonce', {}, el('small', {}, !r && (d.manche === 1 || d.info) ? annonce() : `Manche ${d.manche}`), el('p', {}, 'Lequel des deux est le plus ', el('b', {}, `${q.texte} ?`))),
    el('.piste', {}, coin(d.a), el('span.contre', {}, 'contre'), coin(d.b)), bas, pied && el('.pied', {}, pied)];
}
const annonce = () => { const d = s.duel; if (d.info) return d.info; return d.auteur === 'moi' ? 'Tu attaques' : `${nomDe(d.auteur)} attaque ${s.cartes[d.b].proprio === 'moi' ? 'ta carte' : nomDe(s.cartes[d.b].proprio)}`; };
function demanderRenfort(tous) {
  const prets = tous.filter((x, i) => tous.findIndex((y) => y.joueur === x.joueur && y.t.id === x.t.id) === i); // une ligne par technique et par joueur
  const p = panneau(ecran, 'À qui tu demandes un coup de main ?', el('p.doux', {}, 'Une seule demande par duel. Ils peuvent refuser.'), prets.map((x) => technique(x.t, { sous: `${effet(x.t)}. ${s.cartes[x.de].nom}, carte de ${nomDe(x.joueur)}`, onclick: () => {
    if (s.duel.renfort) return; s.duel.renfort = true;
    const non = B.repondre(); p.fermer();
    if (non) s.duel.refus = `${nomDe(x.joueur)} : « ${non} »`; else { s.duel.pret = { de: x.de, tid: x.t.id }; armee = { t: x.t, de: x.de }; }
    peindre();
  } })), bouton('gris.centre', 'Annuler', () => p.fermer()));
}

const nouvelles = (l) => l.map(({ carte: id, type, id: x }) => { const c = s.cartes[id];
  const texte = type === 'cadre' ? (x === 'pourri' ? `${accord(c, 'devient', 'deviennent')} Pourri` : `${accord(c, 'passe', 'passent')} ${CADRES[x]}`) : type === 'perdu' ? `${accord(c, 'perd', 'perdent')} le titre « ${nomTitre(c, x)} »` : `${accord(c, 'gagne', 'gagnent')} un titre : ${nomTitre(c, x)}`;
  return el('.nouvelle' + (x === 'pourri' || type === 'perdu' ? '.mauvaise' : ''), {}, el('b', {}, c.nom), ' ', texte, type === 'titre' && el('small', {}, EFFETS[x])); });
function vueKo() {
  const d = s.duel, { gagnant, perdant } = d.ko, G = s.cartes[gagnant], P = s.cartes[perdant], aMoi = G.proprio === 'moi', appris = d.appris && s.techs.find((x) => x.id === d.appris), elimine = !M.vivantes(s, 'moi').length;
  const peutApprendre = aMoi && M.apprenables(s).length > 0, peutVoler = M.peutVoler(s, 'moi');
  return [bandeau(), el('.piste.ko', {}, el('.porte', {}, carte(P), el('span.tampon', {}, 'KO'))), el('.noir', {},
    el('h2.centre-texte', {}, `${G.nom} ${accord(G, 'met', 'mettent')} KO ${P.nom}`),
    appris && el('p.consigne', {}, `${G.nom} ${accord(G, 'apprend', 'apprennent')} « ${appris.nom} ».`),
    peutApprendre && bouton('blanc', 'Apprendre une technique', ouvrirTechniques),
    peutVoler && bouton('blanc.inverse', 'Voler la carte', confirmerVol, '1 par partie'),
    d.vole && el('p.consigne', {}, `${P.nom} ${accord(P, 'rejoint', 'rejoignent')} ta collection.`),
    nouvelles(d.nouv),
    elimine && el('p.consigne', {}, 'Tu n’as plus de cartes, mais tu votes encore.')),
  el('.pied', {}, bouton((peutApprendre ? 'gris' : 'rouge') + '.grand', 'Continuer', () => { finDuel(); peindre(); }, peutApprendre && 'Sans rien apprendre'), elimine && s.joueurs.filter((j) => M.vivantes(s, j.id).length).length > 1 && bouton('gris.centre', 'Aller direct à la fin', simuler))];
}
function finDuel() { M.finDuel(s); if (s.phase === 'fin') garder(...Object.keys(s.cartes)); }
/** Les bots finissent sans toi. */
function simuler() {
  while (s.phase !== 'fin') {
    if (s.phase === 'ko') finDuel();
    else if (s.phase === 'choix') { M.lancerDuel(s, ...B.choisirDuel(s)); }
    else if (s.phase === 'vote') { for (const c of [s.duel.a, s.duel.b]) B.jouerTechnique(s, c); M.resoudre(s, Object.fromEntries(M.votants(s).map((j) => [j.id, B.voter(s)]))); if (s.duel.ko) B.apprendre(s); }
    else M.suivant(s);
  }
  peindre();
}
function ouvrirTechniques() {
  const G = s.cartes[s.duel.ko.gagnant];
  const prendre = (t, remplace) => { if (s.duel?.appris) return; M.apprendre(s, t.id, remplace); garder(G.id); p.fermer(); peindre(); };
  const p = panneau(ecran, `Que ${accord(G, 'doit', 'doivent')} apprendre ${G.nom} ?`, M.apprenables(s).map((t) => technique(t, { sous: `${effet(t)}. Inventée par ${t.auteur}`, onclick: () => {
    if (G.techniques.length < REGLAGES.cartes.techniquesMax) return prendre(t);
    p.remplir('Laquelle oublier ?', G.techniques.map((x) => technique(x, { onclick: () => prendre(t, x.id) })), bouton('gris.centre', 'Annuler', () => p.fermer()));
  } })), bouton('gris.centre', 'Annuler', () => p.fermer()));
}
function confirmerVol() {
  const P = s.cartes[s.duel.ko.perdant]; let enCours = false;
  const p = panneau(ecran, `Voler ${P.nom} ?`, el('p', {}, 'Tu la gardes pour de bon, avec son cadre, ses titres et ses techniques. C’est ton seul vol de la partie.'),
    bouton('rouge.centre', 'Voler', async () => {
      if (enCours) return; enCours = true;
      const { proprio, ko, usages, pretee, ...c } = structuredClone(P);
      // identifiant fixe : la même carte de la même partie ne peut exister qu'une fois
      const ok = await garderCarte({ ...c, id: `v-${s.id}-${P.id}`, voleA: M.joueur(s, proprio).nom, creee: Date.now() });
      if (!ok) { p.remplir('Vol impossible', el('p', {}, 'Ton téléphone refuse la sauvegarde. Libère de la place, puis réessaie.'), bouton('gris.centre', 'Fermer', () => p.fermer())); return; }
      M.voler(s, 'moi'); p.fermer(); peindre();
    }), bouton('gris.centre', 'Pas maintenant', () => p.fermer()));
}
function vueFin() {
  const j = M.joueur(s, s.gagnant), gagne = j.id === 'moi', heros = M.vivantes(s, j.id), n = `${heros.length} carte${heros.length > 1 ? 's' : ''} debout`;
  return [bandeau(), el('.noir.issue', {}, el('h1', {}, gagne ? 'Tu as gagné' : 'Tu as perdu'), el('p.consigne', {}, gagne ? `Il te reste ${n}.` : `${j.nom} gagne avec ${n}.`),
    el('.heros.n' + heros.length, {}, heros.map((c) => carte(c))), nouvelles((s.nouv ?? []).filter((x) => mienne(x.carte)))),
  el('.pied', {}, bouton('rouge.grand', 'Rejouer', () => { s = null; ecrirePartie(null); remplacer('equipe'); }), bouton('blanc.centre', 'Menu', () => { s = null; ecrirePartie(null); aller('menu'); }))];
}
