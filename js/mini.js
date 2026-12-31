// Mini-jeux d'adresse : deux moitiés d'écran, face à face. En haut l'adversaire (tourné vers lui si c'est un humain).
import { REGLAGES } from './reglages.js';
import { MYTHOS } from './epreuves.js';
import { el } from './dom.js';
import { son, eclabousser, hasard } from './effets.js';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
/** bas, haut : { id, nom, stats, humain, avance }. Renvoie { gagnant, note, fait } ou null si on quitte l'écran. */
export async function jouerMini(ecran, type, i, bas, haut) {
  const boite = el('.mini.mini-' + type, {}), rebours = el('b.rebours', {});
  const camp = (c, cote) => { const zone = el('.camp.camp-' + cote + (cote === 'haut' && c.humain ? '.retourne' : ''), {}, el('.camp-dedans', {}, el('b.camp-nom', {}, c.nom))); return { ...c, zone, dedans: zone.firstChild }; };
  const B = camp(bas, 'bas'), H = camp(haut, 'haut'), jeu = { boite, B, H, i, la: () => boite.isConnected };
  boite.append(H.zone, B.zone, rebours); ecran.append(boite);
  const lancer = { marteau, jauge, mytho }[type](jeu);
  for (const n of ['3', '2', '1', type === 'mytho' ? 'Lisez !' : 'Go !']) { if (!jeu.la()) return null; rebours.replaceChildren(el('span', {}, n)); son(n.length > 1 ? 'go' : 'bip'); await pause(n.length > 1 ? 380 : 620); }
  rebours.remove(); const r = await lancer(); if (!jeu.la()) return null;
  const G = r.gagnant === B.id ? B : H; G.zone.classList.add('bravo'); (G === B ? H : B).zone.classList.add('rate');
  eclabousser(G.zone, 30); son('coup'); await pause(type === 'mytho' ? 900 : 1100);
  const encore = jeu.la(); boite.remove(); return encore ? r : null;
}
const parHasard = (a, b, k) => { const x = a.stats[k] + Math.random(), y = b.stats[k] + Math.random(); return x > y ? a : b; };

/* Tirer la corde en martelant l'écran */
function marteau({ la, B, H, boite }) {
  const camps = [B, H];
  for (const c of camps) { c.n = 0; c.pts = c.avance ? 6 : 0; c.compteur = el('b.compteur', {}, '0'); c.dedans.append(c.compteur, el('span.camp-aide', {}, c.humain ? 'Tape !' : `Force ${c.stats.force}`)); }
  const niveau = () => { B.zone.style.flexBasis = Math.max(12, Math.min(88, 50 + (B.pts - H.pts) / REGLAGES.mini.tapotages * 40)) + '%'; };
  const taper = (c) => { c.n++; c.pts += 1 + (c.humain ? (c.stats.force - 5) * .03 : 0); c.compteur.textContent = c.n; niveau(); };
  niveau();
  return () => new Promise((fin) => {
    const debut = Date.now(), minuteurs = [];
    const finir = () => { minuteurs.forEach(clearInterval); camps.forEach((c) => { c.zone.onpointerdown = null; }); const G = B.pts === H.pts ? parHasard(B, H, 'force') : B.pts > H.pts ? B : H, P = G === B ? H : B; fin({ gagnant: G.id, note: `${G.nom} : ${G.n} tapes. ${P.nom} : ${P.n}.${G.n <= P.n ? ' La force et la technique font la différence.' : ''}` }); };
    for (const c of camps) {
      if (c.humain) c.zone.onpointerdown = (e) => { e.preventDefault(); taper(c); son('touche'); };
      else { const rythme = 4.4 + c.stats.force * .24 + Math.random() * 1.2; minuteurs.push(setInterval(() => taper(c), 1000 / rythme)); }
    }
    minuteurs.push(setInterval(() => { if (!la() || Date.now() - debut > REGLAGES.mini.secondes * 1000 || Math.abs(B.pts - H.pts) >= REGLAGES.mini.tapotages) finir(); boite.style.setProperty('--reste', 1 - (Date.now() - debut) / (REGLAGES.mini.secondes * 1000)); }, 50));
  });
}

/* Arrêter le curseur au centre */
function jauge({ la, B, H }) {
  const camps = [B, H];
  for (const c of camps) { c.curseur = el('i', {}); c.dedans.append(el('.jauge-tir', {}, c.curseur), c.aide = el('span.camp-aide', {}, c.humain ? 'Touche pour arrêter' : `Intelligence ${c.stats.int}`)); }
  return () => new Promise((fin) => {
    const debut = performance.now(); let finie = false;
    const poser = (c, x) => { c.x = x; c.curseur.style.left = x * 100 + '%'; };
    const ecart = (c) => Math.round(Math.abs(c.x - .5) * 200);
    const arreter = (c) => { if (c.fixe) return; c.fixe = true; c.curseur.classList.add('fixe'); c.aide.textContent = ecart(c) < 4 ? 'Parfait !' : `Raté de ${ecart(c)} %`; son('coup'); };
    for (const c of camps) {
      c.vitesse = (.95 + Math.random() * .3) * (c.avance ? .6 : 1) * (1 - (c.stats.int - 5) * .035); c.phase = Math.random();
      if (c.humain) c.zone.onpointerdown = (e) => { e.preventDefault(); arreter(c); };
      else { c.quand = 1200 + Math.random() * 1800; c.cible = Math.min(.98, Math.max(.02, .5 + (Math.random() - .5) * (.62 - c.stats.int * .045))); }
    }
    const image = (t) => {
      if (finie) return;
      for (const c of camps) if (!c.fixe) {
        const p = ((t - debut) / 1000 * c.vitesse + c.phase) % 2; poser(c, p > 1 ? 2 - p : p);
        if (!c.humain && t - debut > c.quand && Math.abs(c.x - c.cible) < .05) { poser(c, c.cible); arreter(c); }
        else if (t - debut > 9000) arreter(c);
      }
      if (!la() || camps.every((c) => c.fixe)) { finie = true; const b = ecart(B), h = ecart(H), G = b === h ? parHasard(B, H, 'int') : b < h ? B : H, P = G === B ? H : B; setTimeout(() => fin({ gagnant: G.id, note: `Écart avec le centre. ${G.nom} : ${ecart(G)} %. ${P.nom} : ${ecart(P)} %.` }), 500); return; }
      requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
  });
}

/* Vrai ou faux */
function mytho({ la, B, H, i }) {
  const m = MYTHOS[i], camps = [B, H];
  for (const c of camps) c.dedans.append(c.texte = el('p.affirmation', {}, ''), c.boutons = el('.vraifaux', { hidden: true }));
  return () => new Promise((fin) => {
    let fini = false; const minuteurs = [];
    const finir = (G, note) => { if (fini) return; fini = true; minuteurs.forEach(clearTimeout); clearInterval(veille); camps.forEach((c) => { c.boutons.inert = true; }); setTimeout(() => fin({ gagnant: G.id, note, fait: m.e }), 500); };
    const veille = setInterval(() => { if (!la()) finir(B, ''); }, 300);
    const repondre = (c, v) => {
      if (fini) return; const autre = c === B ? H : B;
      c.boutons.replaceChildren(el('b.reponse', {}, v ? 'Vrai' : 'Faux'));
      if (v === m.v) return finir(c, `${c.nom} a trouvé en premier.`);
      son('faux');
      if (c.avance && !c.pardon) { c.pardon = true; c.boutons.replaceChildren(el('b.reponse', {}, 'Raté. Seconde chance…')); minuteurs.push(setTimeout(() => proposer(c), 2000)); return; }
      finir(autre, `${c.nom} : mauvaise réponse.`);
    };
    const proposer = (c) => { if (c.humain) c.boutons.replaceChildren(...[true, false].map((v) => el('button', { type: 'button', onpointerdown: (e) => { e.preventDefault(); repondre(c, v); }, onclick: () => repondre(c, v) }, v ? 'Vrai' : 'Faux'))); else c.boutons.replaceChildren(el('b.reponse', {}, 'réfléchit…')); };
    for (const c of camps) {
      c.texte.textContent = m.t; c.boutons.hidden = false; proposer(c);
      if (!c.humain) minuteurs.push(setTimeout(() => repondre(c, Math.random() < .42 + c.stats.int * .045 ? m.v : !m.v), 2600 + m.t.length * 38 + Math.random() * 4200 - c.stats.int * 120));
    }
    minuteurs.push(setTimeout(() => finir(parHasard(B, H, 'int'), 'Personne n’a répondu : l’intelligence tranche.'), 25000));
  });
}
