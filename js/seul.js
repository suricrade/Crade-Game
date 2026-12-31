// Mini-jeux en ligne : chacun joue de son côté, sur son téléphone, puis on compare les scores.
// Même graine pour les deux : mêmes leurres, même curseur, mêmes délais.
import { REGLAGES } from './reglages.js';
import { MYTHOS, LEURRES } from './epreuves.js';
import { el } from './dom.js';
import { son, eclabousser } from './effets.js';
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
/** Petit générateur : la même graine donne la même suite sur tous les téléphones. */
function suite(graine) { let h = [...graine].reduce((t, c) => Math.imul(t ^ c.codePointAt(0), 16777619), 2166136261); return () => { h = Math.imul(h ^ (h >>> 15), 2246822519) + 1; h ^= h >>> 13; return (h >>> 0) / 4294967296; }; }

/** moi : { nom, stats, avance }. Renvoie le score à comparer, ou null si on quitte. */
export async function jouerSeul(ecran, type, i, graine, moi) {
  const boite = el('.mini.mini-' + type, {}), rebours = el('b.rebours', {}), dedans = el('.camp-dedans', {}, el('b.camp-nom', {}, moi.nom)), zone = el('.camp.camp-bas.seul', {}, dedans);
  boite.append(zone, rebours); ecran.append(boite); const la = () => boite.isConnected, lancer = { marteau, jauge, mytho, degaine }[type]({ la, boite, zone, dedans, moi, i, sort: suite(graine) });
  for (const n of ['3', '2', '1', type === 'mytho' ? 'Lis !' : type === 'degaine' ? 'Chut…' : 'Go !']) { if (!la()) return null; rebours.replaceChildren(el('span', {}, n)); son(n.length > 1 ? 'go' : 'bip'); await pause(n.length > 1 ? 380 : 620); }
  rebours.remove(); const r = await lancer(); if (!la()) return null; await pause(900); const encore = la(); boite.remove(); return encore ? r : null;
}
function marteau({ la, boite, zone, dedans, moi }) {
  let n = 0; const compteur = el('b.compteur', {}, '0'); dedans.append(compteur, el('span.camp-aide', {}, 'Tape le plus vite possible !'));
  return async () => {
    zone.onpointerdown = (e) => { e.preventDefault(); compteur.textContent = ++n; son('touche'); };
    const debut = Date.now(), total = REGLAGES.mini.secondes * 1000; while (la() && Date.now() - debut < total) { boite.style.setProperty('--reste', 1 - (Date.now() - debut) / total); await pause(50); }
    zone.onpointerdown = null; son('coup'); eclabousser(compteur, 30); return { n, p: n * (1 + (moi.stats.force - 5) * .03) + (moi.avance ? 6 : 0) };
  };
}
function jauge({ la, zone, dedans, moi, sort }) {
  const curseur = el('i', {}), aide = el('span.camp-aide', {}, 'Touche pour arrêter au centre'); dedans.append(el('.jauge-tir', {}, curseur), aide);
  return () => new Promise((fin) => {
    const debut = performance.now(), allure = .95 + sort() * .3, phase = sort(), v = allure * (moi.avance ? .6 : 1) * (1 - (moi.stats.int - 5) * .035); let x = 0, stop = false;
    zone.onpointerdown = (e) => { e.preventDefault(); stop = true; };
    const image = (t) => {
      if (!la()) return fin(null);
      if (stop || t - debut > 9000) { zone.onpointerdown = null; const e = Math.round(Math.abs(x - .5) * 2000) / 10; curseur.classList.add('fixe'); aide.textContent = e < 4 ? 'Parfait !' : `Raté de ${Math.round(e)} %`; son('coup'); return fin({ e }); }
      const p = (Math.max(0, t - debut) / 1000 * v + phase) % 2; x = p > 1 ? 2 - p : p; curseur.style.left = x * 100 + '%'; requestAnimationFrame(image);
    }; requestAnimationFrame(image);
  });
}
function mytho({ la, dedans, moi, i }) {
  const m = MYTHOS[i], texte = el('p.affirmation', {}, ''), boutons = el('.vraifaux', { hidden: true }), chrono = el('span.camp-aide', {}, ''); dedans.append(texte, boutons, chrono);
  return async () => {
    let rep = null, temps = 0; const debut = performance.now(), total = REGLAGES.mytho.secondes; texte.textContent = m.t; boutons.hidden = false;
    boutons.append(...[true, false].map((v) => el('button', { type: 'button', onclick: () => { if (rep != null) return; rep = v; temps = performance.now() - debut; son('vote'); boutons.replaceChildren(el('b.reponse', {}, 'C’est noté')); } }, v ? 'Vrai' : 'Faux')));
    while (la() && rep == null && performance.now() - debut < total * 1000) { chrono.textContent = `${Math.ceil(total - (performance.now() - debut) / 1000)} s`; await pause(60); }
    chrono.textContent = ''; if (rep == null) boutons.replaceChildren(el('b.reponse', {}, 'Trop tard')); return { rep, t: Math.round(temps - (moi.avance ? 2000 : 0)) };
  };
}
function degaine({ la, zone, dedans, moi, sort }) {
  const mot = el('b.signal', {}, '…'), aide = el('span.camp-aide', {}, 'Touche quand tu lis « TIRE ! »'); dedans.append(mot, aide);
  const ordre = LEURRES.map((l) => [sort(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 1 + Math.floor(sort() * 4)), delais = ordre.map(() => 700 + sort() * 1100), premier = 700 + sort() * 900;
  return () => new Promise((fin) => {
    let vrai = 0, affiche = '', fini = false, pardon = moi.avance; const minuteurs = [], plus = (f, ms) => minuteurs.push(setTimeout(f, ms));
    const finir = (r) => { if (fini) return; fini = true; minuteurs.forEach(clearTimeout); clearInterval(veille); zone.onpointerdown = null; fin(r); }, veille = setInterval(() => { if (!la()) finir(null); }, 300);
    const dire = (t, feu) => { affiche = t; mot.textContent = t; mot.classList.toggle('feu', !!feu); mot.classList.remove('saute'); void mot.offsetWidth; mot.classList.add('saute'); };
    zone.onpointerdown = (e) => { e.preventDefault();
      if (!vrai) { son('faux'); if (pardon) { pardon = false; aide.textContent = 'Trop tôt ! Pardonné, une fois.'; return; } aide.textContent = 'Trop tôt !'; return finir({ trop: affiche || '…' }); }
      const ms = Math.max(1, Math.round(performance.now() - vrai)); aide.textContent = `${ms} ms`; son('tir'); eclabousser(zone, 18); finir({ ms, p: ms - moi.stats.surn * 10 }); };
    let quand = premier; ordre.forEach((l, k) => { plus(() => { dire(l); son('leurre'); }, quand); quand += delais[k]; });
    plus(() => { dire('TIRE !', true); vrai = performance.now(); son('go'); }, quand); plus(() => { aide.textContent = 'Tu dormais ?'; finir({ ms: 4000, p: 4000 }); }, quand + 4000);
  });
}

/** Compare deux scores. Renvoie { g: 0 ou 1, note, fait }, ou null si c'est une égalité à rejouer. */
export function comparer(type, i, x, y, noms) {
  const [A, B] = noms, choisir = (a, b, note, fait) => (a === b ? null : { g: a > b ? 0 : 1, note, fait });
  if (type === 'marteau') return choisir(x.p, y.p, `${A} : ${x.n} tapes. ${B} : ${y.n}.${(x.n - y.n) * (x.p - y.p) <= 0 ? ' La force et la technique font la différence.' : ''}`);
  if (type === 'jauge') return choisir(-x.e, -y.e, `Écart avec le centre. ${A} : ${Math.round(x.e)} %. ${B} : ${Math.round(y.e)} %.`);
  if (type === 'gueule') return choisir(x.b, y.b, `${A} : ${Math.round(x.b)} sur 100. ${B} : ${Math.round(y.b)}.`);
  if (type === 'degaine') { const v = (r) => (r.trop ? -1e6 : -r.p), dire = (n, r) => (r.trop ? `${n} a tiré trop tôt${r.trop === '…' ? '' : ` sur « ${r.trop} »`}.` : `${n} : ${r.ms} ms.`); return choisir(v(x), v(y), `${dire(A, x)} ${dire(B, y)}`); }
  const m = MYTHOS[i], v = (r) => (r.rep === m.v ? -r.t : -1e9), g = choisir(v(x), v(y)); if (!g) return null;
  const G = [x, y][g.g], P = [x, y][1 - g.g]; return { ...g, note: P.rep === m.v ? `Deux bonnes réponses, ${noms[g.g]} plus rapide.` : `${noms[g.g]} a bon. ${noms[1 - g.g]} ${P.rep == null ? 'n’a rien dit' : 's’est fait avoir'}.`, fait: m.e };
}
