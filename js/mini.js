// Mini-jeux d'adresse : deux moitiés d'écran, face à face. En haut l'adversaire (tourné vers lui si c'est un humain).
import { REGLAGES } from './reglages.js';
import { MYTHOS, LEURRES, PATATES, GUEULES } from './epreuves.js';
import { el } from './dom.js';
import { son, eclabousser, secouer, hasard } from './effets.js';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
/** bas, haut : { id, nom, stats, humain, avance }. Renvoie { gagnant, note, fait } ou null si on quitte l'écran. */
export async function jouerMini(ecran, type, i, bas, haut) {
  const boite = el('.mini.mini-' + type, {}), rebours = el('b.rebours', {});
  const camp = (c, cote) => { const zone = el('.camp.camp-' + cote + (cote === 'haut' && c.humain ? '.retourne' : ''), {}, el('.camp-dedans', {}, el('b.camp-nom', {}, c.nom))); return { ...c, zone, dedans: zone.firstChild }; };
  const B = camp(bas, 'bas'), H = camp(haut, 'haut'), jeu = { boite, B, H, i, la: () => boite.isConnected };
  boite.append(H.zone, B.zone, rebours); ecran.append(boite);
  const lancer = { marteau, jauge, mytho, degaine }[type](jeu);
  for (const n of ['3', '2', '1', type === 'mytho' ? 'Lisez !' : type === 'degaine' ? 'Chut…' : 'Go !']) { if (!jeu.la()) return null; rebours.replaceChildren(el('span', {}, n)); son(n.length > 1 ? 'go' : 'bip'); await pause(n.length > 1 ? 380 : 620); }
  rebours.remove(); const r = await lancer(); if (!jeu.la()) return null;
  const G = r.gagnant === B.id ? B : H; G.zone.classList.add('bravo'); (G === B ? H : B).zone.classList.add('rate');
  eclabousser(G.zone, 30); son('coup'); await pause(type === 'mytho' ? 900 : 1100);
  const encore = jeu.la(); boite.remove(); return encore ? r : null;
}

/* Tirer la corde en martelant l'écran */
function marteau({ la, B, H, boite }) {
  const camps = [B, H];
  for (const c of camps) { c.n = 0; c.pts = c.avance ? 6 : 0; c.compteur = el('b.compteur', {}, '0'); c.dedans.append(c.compteur, el('span.camp-aide', {}, c.humain ? 'Tape !' : `Force ${c.stats.force}`)); }
  const niveau = () => { B.zone.style.flexBasis = Math.max(12, Math.min(88, 50 + (B.pts - H.pts) / REGLAGES.mini.tapotages * 40)) + '%'; };
  const taper = (c) => { c.n++; c.pts += 1 + (c.humain ? (c.stats.force - 5) * .03 : 0); c.compteur.textContent = c.n; niveau(); };
  niveau();
  return () => new Promise((fin) => {
    let debut = Date.now(); const minuteurs = [];
    const finir = () => { if (B.pts === H.pts && la()) { debut = Date.now() - (REGLAGES.mini.secondes - 1.5) * 1000; camps.forEach((c) => { c.dedans.querySelector('.camp-aide').textContent = 'Égalité, encore !'; }); return; } minuteurs.forEach(clearInterval); camps.forEach((c) => { c.zone.onpointerdown = null; }); const G = B.pts > H.pts ? B : H, P = G === B ? H : B; fin({ gagnant: G.id, note: `${G.nom} : ${G.n} tapes. ${P.nom} : ${P.n}.${G.n <= P.n ? ' La force et la technique font la différence.' : ''}` }); };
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
    let debut = performance.now(), finie = false; const allure = .95 + Math.random() * .3, phase = Math.random(); // les mêmes pour les deux
    const poser = (c, x) => { c.x = x; c.curseur.style.left = x * 100 + '%'; };
    const ecart = (c) => Math.round(Math.abs(c.x - .5) * 200);
    const arreter = (c) => { if (c.fixe) return; c.fixe = true; c.curseur.classList.add('fixe'); c.aide.textContent = ecart(c) < 4 ? 'Parfait !' : `Raté de ${ecart(c)} %`; son('coup'); };
    for (const c of camps) {
      c.vitesse = allure * (c.avance ? .6 : 1) * (1 - (c.stats.int - 5) * .035); c.phase = phase;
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
      if (!la() || camps.every((c) => c.fixe)) { const b = ecart(B), h = ecart(H); if (b === h && la()) { son('faux'); camps.forEach((c) => { c.aide.textContent = 'Égalité, encore !'; }); setTimeout(() => { debut = performance.now(); camps.forEach((c) => { c.fixe = false; c.curseur.classList.remove('fixe'); }); requestAnimationFrame(image); }, 900); return; } finie = true; const G = b < h ? B : H, P = G === B ? H : B; setTimeout(() => fin({ gagnant: G.id, note: `Écart avec le centre. ${G.nom} : ${ecart(G)} %. ${P.nom} : ${ecart(P)} %.` }), 500); return; }
      requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
  });
}

/* Vrai ou faux : chacun répond en secret, puis on compare */
function mytho({ la, B, H, i }) {
  const camps = [B, H];
  for (const c of camps) c.dedans.append(c.texte = el('p.affirmation', {}, ''), c.boutons = el('.vraifaux', { hidden: true }));
  return () => new Promise((fin) => {
    let n = i, m, debut, minuteurs = [], fini = false;
    const veille = setInterval(() => { if (!la()) { clearInterval(veille); minuteurs.forEach(clearTimeout); fin({ gagnant: B.id }); } }, 300);
    const note = (c) => (c.rep === m.v ? c.temps : null);
    const juger = () => {
      if (fini) return; fini = true; minuteurs.forEach(clearTimeout); minuteurs = [];
      for (const c of camps) c.boutons.replaceChildren(el('b.reponse', {}, c.rep == null ? 'Rien dit' : `${c.rep ? 'Vrai' : 'Faux'} : ${c.rep === m.v ? 'bien vu' : 'raté'}`));
      const b = note(B), h = note(H);
      if (b === h) { son('faux'); setTimeout(() => { if (la()) { n = (n + 1) % MYTHOS.length; poser('Tous les deux à la rue. '); } }, 1700); return; }
      clearInterval(veille); const G = h == null || (b != null && b < h) ? B : H, P = G === B ? H : B;
      setTimeout(() => fin({ gagnant: G.id, note: P.rep === m.v ? `Deux bonnes réponses, ${G.nom} plus rapide.` : `${G.nom} a bon. ${P.nom} ${P.rep == null ? 'n’a rien dit' : 's’est fait avoir'}.`, fait: m.e }), 900);
    };
    const repondre = (c, v) => { if (fini || c.rep != null) return; c.rep = v; c.temps = performance.now() - debut - (c.avance ? 2000 : 0); c.boutons.replaceChildren(el('b.reponse', {}, 'C’est noté')); son('vote'); if (camps.every((x) => x.rep != null)) juger(); };
    function poser(avant = '') {
      m = MYTHOS[n]; fini = false; debut = performance.now();
      for (const c of camps) {
        c.rep = null; c.texte.textContent = avant + m.t; c.boutons.hidden = false;
        c.boutons.replaceChildren(...(c.humain ? [true, false].map((v) => el('button', { type: 'button', onpointerdown: (e) => { e.preventDefault(); repondre(c, v); }, onclick: () => repondre(c, v) }, v ? 'Vrai' : 'Faux')) : [el('b.reponse', {}, 'réfléchit…')]));
        if (!c.humain) minuteurs.push(setTimeout(() => repondre(c, Math.random() < .42 + c.stats.int * .045 ? m.v : !m.v), 2600 + m.t.length * 38 + Math.random() * 3000 - c.stats.int * 120));
      }
      minuteurs.push(setTimeout(juger, REGLAGES.mytho.secondes * 1000));
    }
    poser();
  });
}

/* La dégaine : attendre le vrai « TIRE ! » au milieu des leurres */
function degaine({ la, B, H }) {
  const camps = [B, H];
  for (const c of camps) c.dedans.append(c.mot = el('b.signal', {}, '…'), c.aide = el('span.camp-aide', {}, c.humain ? 'Touche quand tu lis « TIRE ! »' : `Pouvoir ${c.stats.surn}`));
  return () => new Promise((fin) => {
    let vrai = 0, fini = false, affiche = '', minuteurs = []; const plus = (f, ms) => minuteurs.push(setTimeout(f, ms));
    const finir = (G, note) => { if (fini) return; fini = true; minuteurs.forEach(clearTimeout); clearInterval(veille); camps.forEach((c) => { c.zone.onpointerdown = null; }); setTimeout(() => fin({ gagnant: G.id, note }), 450); };
    const veille = setInterval(() => { if (!la()) finir(B, ''); }, 300);
    const tirer = (c) => {
      if (fini || c.temps) return; const autre = c === B ? H : B;
      if (!vrai) {
        if (c.avance && !c.pardon) { c.pardon = true; son('faux'); c.aide.textContent = 'Trop tôt ! Pardonné, une fois.'; return; }
        son('faux'); c.aide.textContent = 'Trop tôt !'; return finir(autre, `${c.nom} a tiré trop tôt${affiche ? ` sur « ${affiche} »` : ''}.`);
      }
      c.temps = Math.max(1, Math.round(performance.now() - vrai)); c.aide.textContent = `${c.temps} ms`; son('tir'); eclabousser(c.zone, 18);
      if (!autre.temps) plus(juger, 130); // l'autre a une chance : le pouvoir surnaturel gratte quelques millisecondes
    };
    const encore = (mot) => { minuteurs.forEach(clearTimeout); minuteurs = []; vrai = 0; for (const c of camps) { c.temps = 0; c.aide.textContent = mot; } dire('…'); plus(partir, 1200); };
    const juger = () => { const t = (c) => (c.temps ? c.temps - c.stats.surn * 10 : 1e6); if (t(B) === t(H)) return encore('Pile en même temps, encore !'); const G = t(B) < t(H) ? B : H, P = G === B ? H : B; finir(G, `${G.nom} : ${G.temps} ms. ${P.nom} : ${P.temps ? P.temps + ' ms' : 'encore en train de réfléchir'}.${P.temps && P.temps <= G.temps ? ' Le pouvoir surnaturel fait la différence.' : ''}`); };
    for (const c of camps) if (c.humain) c.zone.onpointerdown = (e) => { e.preventDefault(); tirer(c); };
    const dire = (t, feu) => { affiche = t; for (const c of camps) { c.mot.textContent = t; c.mot.classList.toggle('feu', !!feu); c.mot.classList.remove('saute'); void c.mot.offsetWidth; c.mot.classList.add('saute'); } };
    const partir = () => { let quand = 700 + Math.random() * 900; const leurres = [...LEURRES].sort(() => Math.random() - .5).slice(0, 1 + Math.floor(Math.random() * 4));
    for (const l of leurres) { plus(() => { dire(l); son('leurre'); for (const c of camps) if (!c.humain && Math.random() < .05) plus(() => tirer(c), 260); }, quand); quand += 700 + Math.random() * 1100; }
    plus(() => { dire('TIRE !', true); vrai = performance.now(); son('go'); for (const c of camps) if (!c.humain) plus(() => tirer(c), 560 - c.stats.surn * 20 + Math.random() * 260 - (c.avance ? 40 : 0)); }, quand);
    plus(() => encore('Personne ? On recommence.'), quand + 4000); }; partir();
  });
}

/* La bombe : une pendule d'échecs. Ton temps ne file que quand tu tiens le téléphone. */
export async function jouerPatate(ecran, i, A, Z) {
  let main = A, dernier = 0; const la = () => boite.isConnected, total = REGLAGES.patate.secondes;
  for (const c of [A, Z]) { c.reste = total + (c.avance ? 4 : 0); c.temps = el('b', {}, c.reste.toFixed(1)); c.case = el('.pendule', {}, el('span', {}, c.nom), c.temps); }
  const nom = el('h1', {}, main.nom), bombe = el('.bombe', {}, el('i', {})), conseil = el('p.camp-aide', {}, 'commence. Touche pour allumer.');
  const boite = el('button.mini.mini-patate', { type: 'button' }, el('p.liste', {}, PATATES[i]), el('.pendules', {}, A.case, Z.case), bombe, nom, conseil); ecran.append(boite);
  await new Promise((r) => { boite.onclick = r; const v = setInterval(() => { if (!la()) { clearInterval(v); r(); } }, 300); }); if (!la()) return null;
  let avant = performance.now(), tic = 0; conseil.textContent = 'Cite un truc, touche l’écran, et file-le !'; boite.classList.add('allumee'); main.case.classList.add('tourne');
  boite.onclick = () => { if (performance.now() - dernier < 450) return; dernier = performance.now(); main.case.classList.remove('tourne'); main = main === A ? Z : A; main.case.classList.add('tourne'); nom.textContent = main.nom; boite.classList.toggle('autre'); son('vote'); };
  while (la()) {
    const t = performance.now(); main.reste = Math.max(0, main.reste - Math.min(1, (t - avant) / 1000)); avant = t; main.temps.textContent = main.reste.toFixed(1); main.case.classList.toggle('presse', main.reste < 6);
    if (main.reste <= 0) break;
    if (t - tic > 180 + main.reste / total * 520) { tic = t; son('tic'); bombe.animate([{ transform: 'none' }, { transform: `scale(${1.2 - main.reste / total * .13})` }, { transform: 'none' }], 160); }
    await pause(40);
  }
  if (!la()) return null; boite.onclick = null; boite.classList.add('boum'); conseil.textContent = 'a cramé tout son temps !'; bombe.replaceChildren(el('b', {}, 'BOUM')); son('boum'); eclabousser(bombe, 90); secouer(boite, true);
  await pause(1700); if (!la()) return null; boite.remove(); const G = main === A ? Z : A;
  return { gagnant: G.id, note: `Il restait ${G.reste.toFixed(1)} s à ${G.nom}.` };
}

/* La gueulante : le son reste dans le téléphone, on ne mesure que le volume */
export async function ouvrirMicro() {
  let audio = null;
  try {
    audio = new (window.AudioContext ?? window.webkitAudioContext)(); const flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    await audio.resume(); const oreille = audio.createAnalyser(); oreille.fftSize = 1024; audio.createMediaStreamSource(flux).connect(oreille); const d = new Uint8Array(1024);
    return { niveau: () => { oreille.getByteTimeDomainData(d); let t = 0; for (const x of d) t += ((x - 128) / 128) ** 2; return Math.max(0, Math.min(100, (20 * Math.log10(Math.sqrt(t / 1024) + 1e-5) + 50) * 2)); }, fermer: () => { flux.getTracks().forEach((x) => x.stop()); audio.close().catch(() => {}); } };
  } catch { audio?.close().catch(() => {}); return null; }
}
export async function jouerGueule(ecran, i, A, Z, micro) {
  const boite = el('.mini.mini-gueule', {}), la = () => boite.isConnected; ecran.append(boite);
  try {
    for (const c of [A, Z].filter(Boolean)) {
      const barre = el('.volume', {}, el('i', {})), chiffre = el('b.compteur', {}, '0'), b = el('button.trait.rouge.grand', { type: 'button' }, el('b', {}, 'Je suis prêt')), conseil = el('p.camp-aide', {}, 'Téléphone devant la bouche.');
      if (c === Z) b.firstChild.textContent = 'À mon tour';
      boite.replaceChildren(el('h1', {}, c.nom), el('p.liste', {}, GUEULES[i]), chiffre, barre, conseil, b);
      await new Promise((r) => { b.onclick = r; const v = setInterval(() => { if (!la()) { clearInterval(v); r(); } }, 300); }); if (!la()) return null;
      b.style.visibility = 'hidden'; for (const n of ['3', '2', '1']) { conseil.textContent = n; await pause(500); } conseil.textContent = 'GUEULE !';
      const debut = Date.now(), notes = []; await pause(80);
      while (la() && Date.now() - debut < REGLAGES.gueule.secondes * 1000) { const n = micro.niveau(); notes.push(n); chiffre.textContent = Math.round(n); barre.firstChild.style.transform = `scaleY(${n / 100})`; boite.style.setProperty('--cri', n / 100); await pause(33); }
      if (!la()) return null; notes.sort((x, y) => y - x); const haut = notes.slice(0, Math.max(1, Math.floor(notes.length / 3)));
      c.brut = haut.reduce((t, x) => t + x, 0) / haut.length + (c.avance ? 8 : 0); c.score = Math.round(c.brut); chiffre.textContent = c.score; conseil.textContent = c.avance ? 'avec le coup de pouce' : ''; boite.style.setProperty('--cri', 0); son('coup'); eclabousser(chiffre, c.score / 2); await pause(1300); if (!la()) return null;
    }
  } finally { micro.fermer(); }
  boite.remove(); if (!Z) return { b: A.brut }; // en ligne : chacun crie chez soi
  const G = A.brut > Z.brut ? A : Z, P = G === A ? Z : A;
  return { gagnant: G.id, note: `${G.nom} : ${G.score} sur 100. ${P.nom} : ${P.score}.${G.score === P.score ? ' À un poil près.' : ''}` };
}

/* Le gribouillis : renvoie le dessin (image), ou null si on quitte l'écran */
export async function dessiner(ecran, sujet, nom) {
  const L = 420, HT = 606, feuille = el('canvas.feuille', { width: L, height: HT }), g = feuille.getContext('2d'), chrono = el('b.chrono', {}, REGLAGES.dessin.secondes);
  g.fillStyle = '#fff'; g.fillRect(0, 0, L, HT); g.lineCap = g.lineJoin = 'round';
  let couleur = '#070808', epais = 9, avant = null, fini = false, traits = 0;
  const outils = [['#070808', 9, 'Noir'], ['#d9141a', 9, 'Rouge'], ['#d9141a', 34, 'Gros rouge'], ['#070808', 34, 'Gros noir'], ['#ffffff', 38, 'Gomme']].map(([c, e, n]) => el('button.outil', { type: 'button', 'aria-label': n, 'aria-pressed': String(c === couleur && e === epais), onclick: (ev) => { couleur = c; epais = e; outils.forEach((o) => o.setAttribute('aria-pressed', String(o === ev.currentTarget))); } }, el('i', { style: { background: c, width: 10 + e / 2 + 'px', height: 10 + e / 2 + 'px' } })));
  const boite = el('.mini.mini-dessin', {}, el('.dessin-tete', {}, el('div', {}, el('small', {}, `${nom} dessine`), el('b', {}, sujet)), chrono), feuille, el('.outils', {}, outils, el('button.outil.fini', { type: 'button', onclick: () => { if (traits) fini = true; } }, 'Fini'))), la = () => boite.isConnected;
  const ou = (e) => { const r = feuille.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * L, (e.clientY - r.top) / r.height * HT]; };
  feuille.onpointerdown = (e) => { e.preventDefault(); try { feuille.setPointerCapture(e.pointerId); } catch {} avant = ou(e); traits++; g.fillStyle = couleur; g.beginPath(); g.arc(...avant, epais / 2, 0, 7); g.fill(); };
  feuille.onpointermove = (e) => { if (!avant) return; e.preventDefault(); const p = ou(e); g.strokeStyle = couleur; g.lineWidth = epais; g.beginPath(); g.moveTo(...avant); g.lineTo(...p); g.stroke(); avant = p; };
  feuille.onpointerup = feuille.onpointercancel = () => { avant = null; };
  ecran.append(boite); const debut = Date.now(); let reste = REGLAGES.dessin.secondes;
  while (la() && !fini && reste > 0) { const r = Math.ceil(REGLAGES.dessin.secondes - (Date.now() - debut) / 1000); if (r !== reste) { reste = r; chrono.textContent = Math.max(0, r); if (r <= 5) { son('bip'); chrono.classList.add('presse'); } } await pause(80); }
  if (!la()) return null; const image = feuille.toDataURL('image/jpeg', .72); boite.remove(); son('go'); return image;
}
