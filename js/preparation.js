// Avant la partie : équipe solo, techniques, soirée entre potes, tour des légendes.
import { REGLAGES } from './reglages.js';
import { el, bouton, entete, panneau, visage } from './dom.js';
import { aller, retour, reculerVers } from './nav.js';
import { collection, carteParId, garderCarte, lireProfil, lirePartie, ecrirePartie, lireReglage, garderReglage } from './stockage.js';
import { carte, encre } from './cartes.js';
import { recadrer } from './recadrage.js';
import { TOUR, POUVOIRS, CLASSES, ALTERS, PHRASES } from './epreuves.js';
import { PERSONNAGES, persoParId } from './personnages.js';
import { hasard, son } from './effets.js';
import * as M from './moteur.js';
import * as B from './bots.js';

let K = REGLAGES.solo.courte, equipe = [], brouillon = null;
const persos = (l) => l.map((c) => c.perso).filter(Boolean);
const puces = (options, actuel, choisir, libelle) => el('.puces.egales', { role: 'group', 'aria-label': libelle }, options.map(([v, t]) => el('button.puce', { type: 'button', 'aria-pressed': String(v === actuel), onclick: () => choisir(v) }, t)));

/** Une seule partie est gardée : on prévient avant d'écraser celle qui est en pause. */
function oserLancer(e, lancer) {
  const s = lirePartie(); if (!s || s.phase === 'fin') return lancer();
  const p = panneau(e, 'Une partie est en pause', el('p', {}, `${{ soiree: 'Ta soirée', solo: 'Ta partie contre les bots', tour: 'Ton combat dans la tour' }[s.mode]} sera perdue si tu lances celle-ci.`),
    bouton('rouge.centre', 'Lancer quand même', () => { p.fermer(); e.inert = true; setTimeout(() => { e.inert = false; lancer(); }, 120); }), bouton('gris.centre', 'Annuler', () => p.fermer()));
}

/* ---------- Équipe (solo et tour) ---------- */
export function ecranEquipe(e, { mode } = {}) {
  const tour = mode === 'tour'; if (tour) K = 3;
  equipe = equipe.filter((c) => c.pretee || carteParId(c.id));
  const cases = el('.equipe', {}), liste = el('.grille.petite', {}), pied = el('.pied', {}), duree = el('div', {});
  const basculer = (c) => { const i = equipe.findIndex((x) => x.id === c.id); if (i >= 0) equipe.splice(i, 1); else if (equipe.length < K) equipe.push(c); son('touche'); peindre(); };
  function peindre() {
    equipe = equipe.slice(0, K);
    if (!tour) duree.replaceChildren(puces([[REGLAGES.solo.courte, 'Courte, 3 cartes'], [REGLAGES.solo.longue, 'Longue, 5 cartes']], K, (n) => { K = n; peindre(); }, 'Durée'));
    cases.style.setProperty('--k', K);
    cases.replaceChildren(...Array.from({ length: K }, (_, i) => equipe[i] ? carte(equipe[i], { onclick: () => basculer(equipe[i]), 'aria-label': `Retirer ${equipe[i].nom}` }) : el('.carte.place', {}, el('span', {}, i + 1))));
    liste.replaceChildren(el('button.carte.ajout', { type: 'button', onclick: () => aller('carte') }, el('span', {}, el('b', {}, '+'), 'Créer')),
      ...collection().map((c) => { const pris = equipe.some((x) => x.id === c.id); return carte(c, { onclick: () => basculer(c), 'aria-pressed': String(pris), classe: pris ? '.prise' : equipe.length === K ? '.passive' : '' }); }));
    pied.replaceChildren(equipe.length < K ? bouton('blanc.centre', 'Compléter avec mes têtes', completer) : tour ? bouton('rouge.grand', 'Au combat', () => oserLancer(e, () => { const l = equipe; equipe = []; lancerTour(l); reculerVers(1, 'arene'); })) : bouton('rouge.grand', 'Suivant', () => aller('techniques')));
  }
  function completer() {
    const p = lireProfil(), moi = { attaque: '', defense: '', ...soiree().joueurs[0], nom: p.pseudo, photo: p.photo };
    for (const c of [{ ...carteAmi(moi), pretee: !carteParId(idAmi(moi.nom)) }, ...Object.keys(ALTERS).map((a) => carteAlter(moi, a))]) if (equipe.length < K && !equipe.some((x) => x.id === c.id)) equipe.push(c);
    peindre(); pied.inert = true; setTimeout(() => { pied.inert = false; }, REGLAGES.antiDoubleTapMs);
  }
  peindre();
  e.append(entete('Ton équipe', retour), el('.noir', {}, duree, cases, el('p.doux', {}, 'Compose ton équipe, ou joue avec toi-même : toi, toi au réveil, toi en rage…'), el('h2', {}, 'Ta collection'), liste), pied);
}

/* ---------- Techniques (solo) ---------- */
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
    ecrirePartie(M.nouvellePartie([joueurMoi, ...B.creerBots(K, persos(equipe), persos(collection()), moi)], { mode: 'solo', taille: K, vies: K === REGLAGES.solo.courte ? REGLAGES.solo.viesCourte : REGLAGES.combat.vies }));
    brouillon = null; equipe = []; reculerVers(1, 'arene');
  }
  e.append(entete('Tes techniques', retour), el('.noir', {}, el('p.doux', {}, 'Chaque carte en reçoit une pour cette partie. Les autres joueurs peuvent te les piquer.'), blocs), el('.pied', {}, msg, bouton('rouge.grand', 'Au combat', () => oserLancer(e, lancer))));
}

/* ---------- Soirée : les joueurs ---------- */
const R = REGLAGES.soiree;
let fete = null;
const soiree = () => complet(fete ??= lireReglage('soiree', null) ?? { joueurs: [nouveauJoueur(lireProfil().pseudo, lireProfil().photo)], cartes: 2, gage: 'crade' });
/** Textes proposés par les anciennes versions : on les remplace s'ils n'ont pas été écrits par le joueur. */
const ANCIENS = ['Pet foudroyant', 'Claque de daron', 'Haleine du matin', 'Coup de coude mou', 'Vanne de trop', 'Regard de travers', 'Rot stratégique', 'Dossier de 2009', 'Chaussette sale', 'Gifle surgelée', 'Slip volant', 'Coup de merguez', 'J’ai piscine', 'Larme de crocodile', 'Mauvaise foi', 'Accuser le chien', 'Appeler maman', 'Changer de sujet', 'Se planquer aux chiottes', 'Faire semblant de dormir', 'Appel de la belle-mère', 'Je suis allergique', 'Je suis pas là pour trier des lentilles.', 'Appelez vos mamans.', 'J’ai pas dormi, j’ai pas mangé, j’ai la dalle.', 'Range tes dents, j’arrive.', 'On m’a dit qu’il y avait des chips.', 'J’ai mis un slip propre.', 'Je vais te plier comme une chaise de camping.', 'Ce soir, c’est toi le dessert.', 'J’ai prévenu ta famille.', 'Même mon ombre a peur.', 'Tu sens ça ? Non, c’est moi.', 'Je fais ça pour l’amour du sale.', 'C’est moi le boss final.', 'Tu sens ça ? C’est ta défaite.'];
const complet = (f) => { f.joueurs.forEach((j, i) => { for (const [k, l] of [['phrase', PHRASES], ['attaque', B.ATTAQUES], ['defense', B.DEFENSES]]) if (ANCIENS.includes(j[k])) j[k] = l[i % l.length]; j.classe ??= Object.keys(CLASSES)[i % 5]; j.phrase ??= PHRASES[i % PHRASES.length]; }); return f; };
const garderSoiree = () => garderReglage('soiree', fete);
const nouveauJoueur = (nom = '', photo = null) => ({ nom, photo, pronom: 'iel', classe: Object.keys(CLASSES)[(fete?.joueurs.length ?? 0) % 5], phrase: hasard(PHRASES), attaque: hasard(B.ATTAQUES), defense: hasard(B.DEFENSES) });
const joueurVu = (j, i) => ({ id: 'h' + i, nom: j.nom, photo: j.photo });
export function ecranSoiree(e) {
  const f = soiree(), hote = el('.noir', {}), pied = el('.pied', {});
  function peindre() {
    const n = f.joueurs.length, manque = R.joueursMin - n;
    hote.replaceChildren(
      el('p.doux', {}, 'Un seul téléphone, posé au milieu. Chaque joueur devient une carte.'),
      el('.invites', {}, f.joueurs.map((j, i) => el('.invite-ligne', {}, el('button.invite-nom', { type: 'button', onclick: () => aller('joueur', { i }) }, visage(joueurVu(j, i)), el('b', {}, j.nom), el('span', {}, 'modifier')),
        n > 1 && el('button.croix', { type: 'button', 'aria-label': `Retirer ${j.nom}`, onclick: () => { f.joueurs.splice(i, 1); garderSoiree(); peindre(); } }, '×')))),
      n < R.joueursMax ? bouton('gris.centre', 'Ajouter un joueur', () => aller('joueur', { i: n })) : '',
      el('h2', {}, 'Cartes par joueur'), puces(R.cartes.map((k) => [k, `${k} cartes`]), f.cartes, (k) => { f.cartes = k; garderSoiree(); peindre(); }, 'Cartes par joueur'),
      el('h2', {}, 'Gages pour le premier éliminé'), puces([['gentil', 'Gentils'], ['crade', 'Crades'], ['chaud', 'Chauds'], ['non', 'Aucun']], f.gage, (g) => { f.gage = g; garderSoiree(); peindre(); }, 'Gages'),
      n === 2 ? el('p.doux', {}, 'À deux, pas de votes : que des duels. À partir de trois, tout est débloqué.') : '');
    pied.replaceChildren(manque > 0 ? bouton('rouge.grand.attente', 'Ajoute au moins un pote', () => aller('joueur', { i: n })) : bouton('rouge.grand', 'Suivant', () => { tirage = null; aller('equipes'); }));
  }
  peindre(); e.append(entete('Soirée', retour), hote, pied);
}
export function ecranJoueur(e, { i } = {}) {
  const f = soiree(); if (i == null || i > f.joueurs.length) return 'soiree';
  const j = f.joueurs[i] ? { ...f.joueurs[i] } : nouveauJoueur(), msg = el('p.message', { role: 'status' }), photo = el('.photo-joueur', {}), pron = el('div', {}), style = el('div', {});
  const fichier = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choisir une photo', onchange: async () => { const x = fichier.files[0]; fichier.value = ''; if (!x) return; try { const r = await recadrer(x, REGLAGES.cartes.photo); if (r) { j.photo = r; peindre(); } } catch { msg.textContent = 'Photo illisible. Essaie avec une autre.'; } } });
  const etiquette = el('span.invite', {}), hote = el('label.photo-carte', {}, etiquette, fichier);
  const peindre = () => { hote.querySelector('.carte')?.remove(); hote.prepend(carte({ nom: j.nom || 'Son nom', photo: j.photo })); etiquette.textContent = j.photo ? 'Changer la photo' : 'Prendre une photo (facultatif)'; pron.replaceChildren(puces([['il', 'Il'], ['elle', 'Elle'], ['iel', 'Iel']], j.pronom, (p) => { j.pronom = p; peindre(); }, 'Pronom'));
    const [, st] = CLASSES[j.classe]; style.replaceChildren(el('.puces', { role: 'group', 'aria-label': 'Style' }, Object.entries(CLASSES).map(([k, [n]]) => el('button.puce', { type: 'button', 'aria-pressed': String(k === j.classe), onclick: () => { j.classe = k; son('touche'); peindre(); } }, n))), el('p.doux.stats-ligne', {}, `Cerveau ${st.int}, force ${st.force}, résistance ${st.res}, surnaturel ${st.surn}`)); };
  const champ = (cle, place, max) => { const c = el('input', { type: 'text', id: 'joueur-' + cle, value: j[cle], maxLength: max, placeholder: place, autocomplete: 'off', autocapitalize: 'words', autocorrect: 'off', spellcheck: false, enterkeyhint: 'done', oninput: () => { j[cle] = c.value.trim().replace(/\s+/g, ' '); msg.textContent = ''; if (cle === 'nom') { hote.querySelector('.carte')?.replaceWith(carte({ nom: j.nom || 'Son nom', photo: j.photo })); } }, onkeydown: (ev) => { if (ev.key === 'Enter') c.blur(); } }); return el('.champ', {}, c); };
  function valider() {
    if (!j.nom) { msg.textContent = 'Il faut un nom.'; return; }
    if (f.joueurs.some((x, n) => n !== i && x.nom.toLowerCase() === j.nom.toLowerCase())) { msg.textContent = 'Ce nom est déjà pris.'; return; }
    j.phrase ||= hasard(PHRASES); j.attaque ||= hasard(B.ATTAQUES); j.defense ||= hasard(B.DEFENSES);
    f.joueurs[i] = j; if (!garderSoiree()) { j.photo = null; f.joueurs[i] = { ...j }; garderSoiree(); msg.textContent = 'Plus de place sur le téléphone : la carte sera sans photo. Touche Valider pour continuer.'; peindre(); return; } retour();
  }
  peindre();
  e.append(entete(f.joueurs[i] ? j.nom : 'Nouveau joueur', retour), el('.noir', {}, el('.identite', {}, hote, el('div', {}, el('label.titre-champ', { htmlFor: 'joueur-nom' }, 'Nom'), champ('nom', 'Son nom', REGLAGES.profil.pseudoMax), el('p.titre-champ', {}, 'Pronom'), pron)),
    el('p.titre-champ', {}, 'Son style'), style,
    el('label.titre-champ', { htmlFor: 'joueur-phrase' }, 'Sa phrase d’entrée'), champ('phrase', 'Ce que ça crie en arrivant', 60),
    el('label.titre-champ', { htmlFor: 'joueur-attaque' }, 'Son attaque'), champ('attaque', 'Invente un nom', REGLAGES.techniques.nomMax), el('label.titre-champ', { htmlFor: 'joueur-defense' }, 'Sa défense'), champ('defense', 'Invente un nom', REGLAGES.techniques.nomMax)),
  el('.pied', {}, msg, bouton('rouge.grand', 'Valider', valider)));
}

/* ---------- Soirée : les équipes ---------- */
let tirage = null;
const idAmi = (nom) => 'a-' + [...nom.toLowerCase().normalize('NFC')].map((c) => c.codePointAt(0).toString(36)).join('-');
const accorde = (t, j) => t.replace(/\{e\}/g, { il: '', elle: 'e' }[j.pronom] ?? '·e');
/** La carte d'un pote : sa tête, son style, sa phrase. Son palmarès la suit d'une soirée à l'autre. */
const carteAmi = (j) => { const id = idAmi(j.nom), deja = carteParId(id); return { ...(deja ?? { id, techniques: [], cadre: 'normal', palmares: M.palmaresNeuf(), titres: [], rencontres: {}, auteur: lireProfil().pseudo, creee: Date.now() }), nom: j.nom, genre: { il: 'homme', elle: 'femme' }[j.pronom] ?? 'agenre', pronom: j.pronom, stats: { ...CLASSES[j.classe][1] }, phrase: j.phrase, photo: j.photo ?? deja?.photo ?? null }; };
/** La même tête, en pire. */
const carteAlter = (j, a) => { const [suite, stats, phrase] = ALTERS[a]; return { id: `${idAmi(j.nom)}-${a}`, alter: a, base: j.nom, suite: accorde(suite, j), nom: `${j.nom} ${accorde(suite, j)}`, genre: { il: 'homme', elle: 'femme' }[j.pronom] ?? 'agenre', pronom: j.pronom, stats: { ...stats }, phrase: accorde(phrase, j), photo: j.photo ?? carteParId(idAmi(j.nom))?.photo ?? null, techniques: [], cadre: 'normal', palmares: M.palmaresNeuf(), titres: [], rencontres: {}, pretee: true }; };
export function ecranEquipes(e) {
  const f = soiree(); if (f.joueurs.length < R.joueursMin) return 'soiree';
  const pris = () => new Set(tirage.flat().flatMap((c) => [c.id, c.perso]).filter(Boolean));
  if (!tirage) { const A = Object.keys(ALTERS), decale = lireReglage('alters', 0); tirage = f.joueurs.map((j, i) => [carteAmi(j), ...Array.from({ length: f.cartes - 1 }, (_, n) => carteAlter(j, A[(i + n * 3 + decale) % A.length]))]); }
  const hote = el('.noir.plateau' + (f.cartes === 2 ? '.duo' : ''), {});
  function changer(i, n) {
    const j = f.joueurs[i], choix = (l) => el('.grille.petite', {}, l.filter((c) => !pris().has(c.id) && !(c.perso && pris().has(c.perso))).map((c) => carte(c, { onclick: () => { tirage[i][n] = c; son('touche'); p.fermer(); peindre(); } })));
    const p = panneau(e, `L’autre carte de ${j.nom}`, choix(Object.keys(ALTERS).map((a) => carteAlter(j, a))), collection().some((c) => !c.id.startsWith('a-')) && [el('h2', {}, 'Ma collection'), choix(collection().filter((c) => !c.id.startsWith('a-')))], el('h2', {}, 'Des célébrités'), choix(PERSONNAGES.map((x) => ({ ...B.carteDePerso(x), pretee: true }))), bouton('gris.centre', 'Annuler', () => p.fermer()));
  }
  function peindre() {
    hote.replaceChildren(el('p.doux', {}, 'Chacun joue sa tête et son double. Touche un double pour le changer.'), ...f.joueurs.map((j, i) => el('.rang', { style: { '--k': f.cartes } }, el('.rang-joueur', {}, visage(joueurVu(j, i)), el('span', {}, j.nom)), el('.rang-cartes', {}, tirage[i].map((c, n) => carte(c, n ? { onclick: () => changer(i, n) } : {}))))));
  }
  let parti = false;
  async function lancer() {
    if (parti) return; parti = true;
    for (const l of tirage) await garderCarte(l[0]); // les potes entrent dans la collection
        const l = f.joueurs.map((j, i) => ({ ...joueurVu(j, i), cartes: tirage[i], techniques: B.techniquesDe('h' + i, j.nom, [j.attaque, j.defense]) }));
    if (!ecrirePartie(M.nouvellePartie(l, { mode: 'soiree', taille: f.cartes, vies: R.vies, gage: f.gage }))) { parti = false; panneau(e, 'Plus de place', el('p', {}, 'Ton téléphone est plein. Libère un peu de place, ou enlève une photo.')); return; }
    garderReglage('alters', (lireReglage('alters', 0) + 1) % 6); tirage = null; reculerVers(1, 'arene');
  }
  peindre(); e.append(entete('Les équipes', retour), hote, el('.pied', {}, bouton('rouge.grand', 'C’est parti', () => oserLancer(e, lancer))));
}

/* ---------- En ligne ---------- */
/** Ma carte pour jouer à distance : le premier joueur de la soirée, c'est moi. */
export const moiEnLigne = () => { const j = soiree().joueurs[0] ?? nouveauJoueur(lireProfil().pseudo, lireProfil().photo); if (!fete.joueurs.length) fete.joueurs.push(j); garderSoiree(); return j; };
/** Les équipes d'une partie en ligne : sa tête et ses doubles. Rien n'est rangé dans la collection de l'hôte. */
export function equipesLigne(l, nb) {
  const A = Object.keys(ALTERS), decale = lireReglage('alters', 0); garderReglage('alters', (decale + 1) % 6);
  return l.map((j, i) => { const id = 'l-h' + i, moi = { ...carteAlter(j, 'bourre'), id, alter: null, base: null, suite: null, nom: j.nom, stats: { ...CLASSES[j.classe][1] }, phrase: j.phrase, photo: j.photo };
    return { ...joueurVu(j, i), cartes: [moi, ...Array.from({ length: nb - 1 }, (_, n) => { const a = A[(i + n * 3 + decale) % A.length]; return { ...carteAlter(j, a), id: `${id}-${a}`, photo: j.photo }; })], techniques: B.techniquesDe('h' + i, j.nom, [j.attaque, j.defense]) }; });
}

/* ---------- La tour des légendes ---------- */
export const etage = () => Math.min(TOUR.length - 1, lireReglage('tour', 0));
export function lancerTour(l) {
  const n = etage(), [id, pouvoir] = TOUR[n], p = persoParId[id], moi = lireProfil();
  const boss = { ...B.carteDePerso(p), pouvoir };
  const s = M.nouvellePartie([{ id: 'moi', nom: moi.pseudo, photo: moi.photo, cartes: l, techniques: B.techniquesDe('moi', moi.pseudo) }, { id: 'boss', nom: 'La tour', bot: true, photo: p && `img/perso/${id}.webp`, cartes: [boss], techniques: B.techniquesDe('boss', p.nom) }, ...B.creerJury(3, [moi.pseudo])], { mode: 'tour', taille: 3, vies: REGLAGES.combat.vies, etage: n, tour: 0 });
  ecrirePartie(s); return s;
}
export function ecranTour(e) {
  const n = etage(), fini = lireReglage('tour', 0) >= TOUR.length;
  e.append(entete('La tour des légendes', retour), el('.noir', {}, el('p.doux', {}, fini ? 'Tu l’as finie. Le dernier étage t’attend quand tu veux.' : 'Trois cartes contre un boss. Si tu perds, tu retombes au dernier palier (1 ou 6).'),
    el('.tour', {}, TOUR.map(([id, pv, phrase], i) => { const p = persoParId[id], b = B.carteDePerso(p), battu = i < n || fini, ici = i === n && !fini;
      return el('.etage' + (battu ? '.battu' : ici ? '.ici' : '.cache'), {}, el('b.etage-n', {}, i + 1), carte(b), el('div', {}, el('b', {}, i > n && !fini ? '???' : p.nom), el('span', {}, i > n && !fini ? 'Bats l’étage d’avant.' : pv ? `${POUVOIRS[pv][0]}. ${POUVOIRS[pv][1]}` : 'Aucun pouvoir. Échauffe-toi.'), ici && el('em', {}, `« ${phrase} »`))); }).reverse())),
  el('.pied', {}, bouton('rouge.grand', `Affronter ${persoParId[TOUR[n][0]].nom}`, () => aller('equipe', { mode: 'tour' }), `Étage ${n + 1}`)));
  setTimeout(() => e.querySelector('.ici')?.scrollIntoView({ block: 'center' }), 60);
}
