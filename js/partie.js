// Partie contre les bots : préparation, arène, votes, KO.
import { REGLAGES } from './reglages.js';
import { el, svg, bouton, inactif, entete, panneau } from './dom.js';
import { aller, remplacer, retour, reculerVers } from './nav.js';
import { collection, carteParId, garderCarte, lireProfil, lirePartie, ecrirePartie } from './stockage.js';
import { carte, technique, accord, STATS } from './cartes.js';
import { persoParId } from './personnages.js';
import * as M from './moteur.js';
import * as B from './bots.js';

const K = REGLAGES.cartes.parPartie;
let s = null, equipe = [], choix = {}, ecran = null, brouillon = null, armee = null, vueActuelle = '';
const persos = (l) => l.map((c) => c.perso).filter(Boolean);
const partie = () => (s ??= lirePartie());
const nomDe = (id) => (id === 'moi' ? 'Toi' : M.joueur(s, id).nom);
const mienne = (cid) => s.cartes[cid].proprio === 'moi';

/* ---------- Accueil du jeu ---------- */
export function ecranJeu(e) {
  const p = partie(), encours = p && p.phase !== 'fin';
  e.append(...entete('Jeu de cartes', retour), el('img.de', { src: 'img/de.webp', alt: '' }), el('.noir', {},
    encours && bouton('blanc', 'Reprendre la partie', () => aller('arene')),
    bouton('rouge.grand', encours ? 'Nouvelle partie' : 'Contre des bots', () => { equipe = []; brouillon = null; aller('equipe'); }, encours ? 'Contre des bots, efface l’autre partie' : `Toi contre ${REGLAGES.solo.bots} adversaires`),
    el('.bientot', {}, inactif('gris', 'Créer'), inactif('gris.inverse', 'Rejoindre')),
    el('p.note', {}, 'Les parties entre potes arrivent bientôt.')));
}

/* ---------- Choix des 5 cartes ---------- */
export function ecranEquipe(e) {
  equipe = equipe.filter((c) => c.pretee || carteParId(c.id));
  const cases = el('.equipe', {}), liste = el('.grille.petite', {}), pied = el('.pied', {});
  const basculer = (c) => { const i = equipe.findIndex((x) => x.id === c.id); if (i >= 0) equipe.splice(i, 1); else if (equipe.length < K) equipe.push(c); peindre(); };
  function peindre() {
    cases.replaceChildren(...Array.from({ length: K }, (_, i) => equipe[i] ? carte(equipe[i], { onclick: () => basculer(equipe[i]), 'aria-label': `Retirer ${equipe[i].nom}` }) : el('.carte.place', {}, el('span', {}, i + 1))));
    liste.replaceChildren(...collection().map((c) => { const pris = equipe.some((x) => x.id === c.id); return carte(c, { onclick: () => basculer(c), 'aria-pressed': String(pris), classe: pris ? '.prise' : equipe.length === K ? '.passive' : '' }); }));
    const manque = K - equipe.length;
    pied.replaceChildren(manque ? bouton('blanc', 'Compléter au hasard', completer) : bouton('rouge.grand', 'Mes techniques', () => aller('techniques')));
  }
  function completer() {
    equipe.push(...B.tirerPersos(K - equipe.length, persos(equipe), persos(collection())).map((c) => ({ ...c, pretee: true }))); peindre();
  }
  peindre();
  e.append(...entete('Tes 5 cartes', retour), cases, el('.noir', {},
    bouton('gris', 'Créer une carte', () => aller('carte')),
    collection().length ? [el('h2', {}, 'Ta collection'), liste] : el('p.vide', {}, 'Ta collection est vide. Crée tes cartes, ou complète avec des personnages prêtés pour cette partie.')), pied);
}

/* ---------- Invention des techniques ---------- */
export function ecranTechniques(e) {
  if (equipe.length !== K) return 'equipe';
  const moi = lireProfil().pseudo, msg = el('p.message', { role: 'status' });
  const T = brouillon ??= [{ type: 'attaque', nom: '', h: 0, l: 45, titre: 'Ton attaque', effet: 'Ajoute une voix à ta carte.', ex: 'Pet foudroyant' }, { type: 'defense', nom: '', h: 210, l: 55, titre: 'Ta défense', effet: 'Annule une voix adverse.', ex: 'Mauvaise foi' }];
  const couleur = (t) => `hsl(${t.h} 90% ${t.l}%)`;
  const blocs = T.map((t) => {
    const vue = el('div', {}), teinte = el('.reglette.teinte', {}), clarte = el('.reglette.clarte', {});
    const peindre = () => { vue.replaceChildren(technique({ ...t, nom: t.nom || t.ex, couleur: couleur(t), auteur: moi })); vue.classList.toggle('exemple', !t.nom); clarte.style.setProperty('--h', t.h); };
    const nom = el('input', { type: 'text', id: 'nom-' + t.type, value: t.nom, maxLength: REGLAGES.techniques.nomMax, placeholder: t.ex, autocomplete: 'off', enterkeyhint: 'done', oninput: () => { t.nom = nom.value.trim().replace(/\s+/g, ' '); msg.textContent = ''; peindre(); }, onkeydown: (ev) => ev.key === 'Enter' && nom.blur() });
    const curseur = (cle, max, label) => el('input', { type: 'range', min: 0, max, value: t[cle], 'aria-label': label, oninput: (ev) => { t[cle] = +ev.target.value; peindre(); } });
    teinte.append(curseur('h', 360, 'Teinte')); clarte.append(curseur('l', 100, 'Clarté')); peindre();
    return el('.bloc', {}, el('label.titre-champ', { htmlFor: nom.id }, t.titre), el('p', {}, t.effet), el('.champ', {}, nom), teinte, clarte, vue);
  });
  function lancer() {
    const vide = T.find((t) => !t.nom); if (vide) { msg.textContent = vide.type === 'attaque' ? 'Donne un nom à ton attaque.' : 'Donne un nom à ta défense.'; return; }
    const id = Date.now().toString(36);
    const joueurMoi = { id: 'moi', nom: moi, photo: lireProfil().photo, cartes: equipe, techniques: T.map((t) => ({ id: `moi-${t.type}-${id}`, type: t.type, nom: t.nom, couleur: couleur(t), auteur: moi })) };
    s = M.nouvellePartie([joueurMoi, ...B.creerBots(persos(equipe), persos(collection()), moi)]);
    choix = {}; brouillon = null; sauver(); reculerVers(1, 'arene');
  }
  e.append(...entete('Tes techniques', retour), el('.noir', {}, el('p', {}, 'Invente une attaque et une défense. Toutes les cartes de la partie pourront les apprendre en gagnant.'), blocs, msg, bouton('rouge.grand', 'Au combat', lancer)));
}

/* ---------- Arène ---------- */
function sauver() { ecrirePartie(s); }
/** Recopie dans la collection ce que ma carte a gagné. */
async function garderMienne(...ids) {
  for (const id of ids) if (!await garderUne(id)) { panneau(ecran, 'Progrès non enregistrés', el('p', {}, 'Ton téléphone a refusé la sauvegarde. Libère de la place, sinon tes victoires ne seront pas gardées.')); return; }
}
async function garderUne(cid) {
  const c = s.cartes[cid], o = carteParId(cid);
  if (o && c.proprio === 'moi') return garderCarte({ ...o, techniques: structuredClone(c.techniques), palmares: { ...c.palmares } });
  return true;
}
export function ecranArene(e) { if (!partie()) return 'jeu'; ecran = e; vueActuelle = ''; armee = null; peindre(); }

const visage = (j) => el('span.visage' + (j.bot ? '.' + j.id : ''), { title: j.nom }, j.photo ? el('img', { src: j.photo, alt: '' }) : el('b', {}, j.nom.replace(/^(le|la|les) /i, '')[0]));
function bandeau() {
  const d = s.duel, enLice = d ? [s.cartes[d.a].proprio, s.cartes[d.b].proprio] : [M.actif(s).id];
  return el('header.bandeau', {}, el('button.quitter', { type: 'button', 'aria-label': 'Mettre en pause', onclick: retour }, svg('', '0 0 24 24', 'M5 3 10 3 9 21 4 21ZM14 3 20 3 19 21 14 21Z')),
    s.joueurs.map((j) => { const n = M.vivantes(s, j.id).length; return el('.siege' + (n ? '' : '.sorti') + (enLice.includes(j.id) ? '.lice' : ''), {}, visage(j), el('span.siege-nom', {}, nomDe(j.id)), el('span.reste-cartes', { 'aria-label': `${n} cartes` }, n)); }));
}
const GOUTTE = 'M10 0C11 12 10 20 14 29 18 38 15 46 10 46S2 38 6 29C10 20 9 12 10 0Z';
function peindre() {
  if (s.phase === 'choix' && M.actif(s).bot) { M.lancerDuel(s, ...B.choisirDuel(s)); preparerManche(); }
  sauver();
  const vue = { choix: vueChoix, vote: vueDuel, resultat: vueDuel, ko: vueKo, fin: vueFin }[s.phase]();
  ecran.replaceChildren(...[vue].flat(2).filter(Boolean));
  // Changement d'étape : on remonte, et on ignore un instant les touches (double tapotage).
  const v = s.phase + (s.duel ? s.duel.manche + s.duel.a + s.duel.b : '');
  if (v !== vueActuelle) { if (vueActuelle) { const e = ecran; e.inert = true; setTimeout(() => { e.inert = false; }, REGLAGES.antiDoubleTapMs); } vueActuelle = v; armee = null; ecran.scrollTop = 0; }
}
function preparerManche() { for (const c of [s.duel.a, s.duel.b]) if (M.joueur(s, s.cartes[c].proprio).bot) B.jouerTechnique(s, c); }

function vueChoix() {
  const { moi, lui } = choix;
  const rangee = (l, cle) => el('.rangee', {}, l.map((c) => carte(c, { classe: choix[cle] === c.id ? '.prise' : '', 'aria-pressed': String(choix[cle] === c.id), onclick: () => { const g = [...ecran.querySelectorAll('.rangee')].map((r) => r.scrollLeft), y = ecran.scrollTop; choix[cle] = c.id; peindre(); ecran.scrollTop = y; ecran.querySelectorAll('.rangee').forEach((r, i) => { r.scrollLeft = g[i]; }); } })));
  const slot = (id, t) => (id ? el('.slot', {}, carte(s.cartes[id]), s.cartes[id].techniques.map((x) => el('p.sait', { style: { '--c': x.couleur } }, x.nom))) : el('.carte.place', {}, el('span', {}, t)));
  return [bandeau(), el('.piste.basse', {}, slot(moi, 'Ta carte'), el('span.contre', {}, 'contre'), slot(lui, 'Ta cible')),
    el('.noir', {}, el('h2', {}, 'À toi de jouer : envoie'), rangee(M.vivantes(s, 'moi'), 'moi'),
      el('h2', {}, 'contre'), s.joueurs.filter((j) => j.id !== 'moi' && M.vivantes(s, j.id).length).map((j) => [el('p.camp', {}, `Les cartes de ${j.nom}`), rangee(M.vivantes(s, j.id), 'lui')])),
    el('.pied', {}, moi && lui ? bouton('rouge.grand', 'Au combat', () => { M.lancerDuel(s, moi, lui); choix = {}; preparerManche(); peindre(); }) : inactif('gris.grand', moi ? 'Choisis ta cible' : lui ? 'Choisis ta carte' : 'Choisis deux cartes'))];
}

function voter(monVote) {
  if (s.phase !== 'vote') return;
  const votes = Object.fromEntries(M.votants(s).map((j) => [j.id, j.bot ? B.voter(s) : monVote]));
  M.resoudre(s, votes);
  if (s.duel.ko) {
    const { gagnant } = s.duel.ko;
    if (M.joueur(s, s.cartes[gagnant].proprio).bot) B.apprendre(s);
    garderMienne(s.duel.a, s.duel.b);
  }
  peindre();
}
function vueDuel() {
  const d = s.duel, q = M.question(s), r = d.res, jeVote = M.votants(s).some((j) => j.id === 'moi'), maCarte = [d.a, d.b].find(mienne);
  const coin = (cid) => {
    const c = s.cartes[cid], t = M.techJouee(s, cid), vote = !r && jeVote;
    return el('.coin' + (r ? (r.gagnant === cid ? '.gagne' : '.perd') : ''), {},
      el('.vies', { role: 'img', 'aria-label': `${d.vies[cid]} vies` }, Array.from({ length: REGLAGES.combat.vies }, (_, i) => svg(i < d.vies[cid] ? 'goutte' : 'goutte vide', '0 0 20 47', GOUTTE))),
      el('.porte', {}, carte(c, vote ? { onclick: () => voter(cid), 'aria-label': `Voter pour ${c.nom}` } : {}),
        t && el('.joue', {}, technique(t, { sous: t.type === 'attaque' ? '+1 voix' : '-1 voix adverse' }))),
      el('p.camp', {}, c.proprio === 'moi' ? 'Ta carte' : nomDe(c.proprio)),
      r && el('.urne', {}, el('b', {}, r.voix[cid]), el('span', {}, 'voix'), el('.visages', {}, Object.entries(r.votes).filter(([, v]) => v === cid).map(([j]) => visage(M.joueur(s, j))))));
  };
  const bas = el('.noir.arbitre', {}); let pied = null;
  if (!r) {
    bas.append(el('p.situation', {}, d.manche === 1 ? annonce() : `Manche ${d.manche} sur ${REGLAGES.combat.manchesMax}`), el('h1.question', {}, el('small', {}, 'Lequel des deux est le plus'), ` ${q.texte} ?`));
    if (jeVote) bas.append(el('p.consigne', {}, 'Touche la carte pour qui tu votes.'));
    else {
      const l = M.techDispo(s, maCarte);
      if (l.length) bas.append(el('p.consigne', {}, armee ? 'Technique prête.' : 'Une technique pour ce duel ?'), el('.choix-tech' + (l.length > 1 ? '.duo' : ''), {}, l.map((t) => technique(t, { classe: armee && armee !== t.id ? '.eteinte' : '', 'aria-pressed': String(armee === t.id), onclick: () => { armee = armee === t.id ? null : t.id; peindre(); }, sous: t.type === 'attaque' ? '+1 voix pour toi' : '-1 voix adverse' }))));
      pied = bouton('rouge.grand', 'Lancer le vote', () => { if (armee) M.utiliser(s, maCarte, armee); voter(); }, armee ? 'Avec ta technique' : 'Tu ne votes pas pour ton propre duel');
    }
  } else {
    const G = s.cartes[r.gagnant], P = s.cartes[r.perdant];
    const pourquoi = { voix: null, stat: () => { const a = G.stats[q.stat], b = P.stats[q.stat]; return `Égalité. ${STATS[q.stat]} : ${a} contre ${b}, ${q.sens > 0 ? 'le plus haut' : 'le plus bas'} l’emporte.`; }, hasard: () => 'Égalité parfaite. Le hasard a choisi.' }[r.raison]?.();
    const faits = [r.gagnant, r.perdant].flatMap((c) => persoParId[s.cartes[c].perso]?.faits ?? []), fait = faits.length ? faits[(d.manche - 1) % faits.length] : null;
    bas.append(el('p.situation', {}, `Le plus ${q.texte}`), el('h1.question', {}, G.nom), el('p.consigne', {}, pourquoi, pourquoi && ' ', `${P.nom} ${d.ko ? accord(P, 'n’a', 'n’ont') + ' plus de vie.' : accord(P, 'perd', 'perdent') + ' une vie.'}`),
      fait && el('.fait', {}, el('b', {}, 'Le savais-tu ?'), fait));
    pied = bouton('rouge.grand', d.ko ? 'KO !' : 'Question suivante', () => { M.suivant(s); if (s.phase === 'vote') preparerManche(); peindre(); });
  }
  return [bandeau(), el('.piste', {}, coin(d.a), el('span.contre', {}, 'contre'), coin(d.b)), bas, pied && el('.pied', {}, pied)];
}
const annonce = () => { const d = s.duel; return d.auteur === 'moi' ? 'Tu attaques.' : `${nomDe(d.auteur)} attaque ${s.cartes[d.b].proprio === 'moi' ? 'ta carte' : nomDe(s.cartes[d.b].proprio)}.`; };

function vueKo() {
  const d = s.duel, { gagnant, perdant } = d.ko, G = s.cartes[gagnant], P = s.cartes[perdant], aMoi = G.proprio === 'moi';
  const bas = el('.noir', {}, el('p.situation', {}, `${G.nom} ${accord(G, 'met', 'mettent')} KO`), el('h1.question', {}, P.nom));
  if (!aMoi && d.appris) { const t = s.techs.find((x) => x.id === d.appris); bas.append(el('p.consigne', {}, `${G.nom} ${accord(G, 'apprend', 'apprennent')} « ${t.nom} ».`)); }
  if (P.proprio === 'moi' && !M.vivantes(s, 'moi').length) bas.append(el('p.consigne', {}, 'Tu n’as plus de cartes, mais tu continues à voter.'));
  if (aMoi) {
    if (M.apprenables(s).length) bas.append(bouton('blanc', 'Apprendre une technique', ouvrirTechniques));
    else if (d.appris) bas.append(el('p.consigne', {}, `${G.nom} ${accord(G, 'a', 'ont')} appris « ${s.techs.find((x) => x.id === d.appris).nom} ».`));
    if (M.peutVoler(s, 'moi')) bas.append(bouton('blanc.inverse', 'Voler cette carte', confirmerVol, '1 par partie'));
    else if (d.vole) bas.append(el('p.consigne', {}, `${P.nom} est maintenant dans ta collection.`));
  }
  return [bandeau(), el('.piste.ko', {}, el('.porte', {}, carte(P), el('span.tampon', {}, 'KO'))), bas, el('.pied', {}, bouton('rouge.grand', 'Continuer', () => { M.finDuel(s); peindre(); }))];
}
function ouvrirTechniques() {
  const G = s.cartes[s.duel.ko.gagnant];
  const prendre = (t, remplace) => { if (s.duel?.appris) return; M.apprendre(s, t.id, remplace); garderMienne(G.id); p.fermer(); peindre(); };
  const p = panneau(ecran, `Que ${accord(G, 'doit', 'doivent')} apprendre ${G.nom} ?`, M.apprenables(s).map((t) => technique(t, { onclick: () => {
    if (G.techniques.length < REGLAGES.cartes.techniquesMax) return prendre(t);
    p.remplir('Laquelle oublier ?', G.techniques.map((x) => technique(x, { onclick: () => prendre(t, x.id) })), bouton('gris', 'Annuler', () => p.fermer()));
  } })), bouton('gris', 'Plus tard', () => p.fermer()));
}
function confirmerVol() {
  const P = s.cartes[s.duel.ko.perdant]; let enCours = false;
  const p = panneau(ecran, `Voler ${P.nom} ?`, el('p', {}, 'Tu gardes la carte pour de bon, avec ses techniques et son palmarès. C’est ton seul vol de la partie.'),
    bouton('rouge', 'Voler', async () => {
      if (enCours) return; enCours = true;
      const { proprio, ko, usages, pretee, ...c } = structuredClone(P);
      // identifiant fixe : la même carte de la même partie ne peut exister qu'une fois
      const ok = await garderCarte({ ...c, id: `v-${s.id}-${P.id}`, voleA: M.joueur(s, proprio).nom, creee: Date.now() });
      if (!ok) { p.remplir('Vol impossible', el('p', {}, 'Ton téléphone refuse la sauvegarde. Libère de la place, puis réessaie.'), bouton('gris', 'Fermer', () => p.fermer())); return; }
      M.voler(s, 'moi'); p.fermer(); peindre();
    }), bouton('gris', 'Pas maintenant', () => p.fermer()));
}
function vueFin() {
  const j = M.joueur(s, s.gagnant), gagne = j.id === 'moi', heros = M.vivantes(s, j.id), n = `${heros.length} carte${heros.length > 1 ? 's' : ''} debout`;
  return [bandeau(), el('.noir.issue', {}, el('h1', {}, gagne ? 'Tu as gagné' : 'Tu as perdu'), el('p.consigne', {}, gagne ? `Il te reste ${n}.` : `${j.nom} gagne avec ${n}.`),
    el('.heros.n' + heros.length, {}, heros.map((c) => carte(c)))),
  el('.pied', {}, bouton('rouge.grand', 'Rejouer', () => { equipe = []; brouillon = null; s = null; ecrirePartie(null); remplacer('equipe'); }), bouton('blanc.centre', 'Menu', () => { s = null; ecrirePartie(null); aller('menu'); }))];
}
