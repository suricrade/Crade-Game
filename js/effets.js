// Sons fabriqués par le téléphone (aucun fichier) et projections de peinture.
import { lireReglage, garderReglage } from './stockage.js';
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const hasard = (l) => l[Math.floor(Math.random() * l.length)];

/* ---------- Sons ---------- */
let ctx = null, muet = null;
export const sonCoupe = () => (muet ??= lireReglage('muet', false));
export function basculerSon() { muet = !sonCoupe(); garderReglage('muet', muet); taire(); if (!muet) son('coup'); return muet; }
// iOS n'autorise le son qu'après une touche
addEventListener('pointerup', () => { try { ctx ??= new (window.AudioContext ?? window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch {} });
function note(type, de, a, duree, volume = .2, quand = 0) {
  const t = ctx.currentTime + quand, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, a), t + duree);
  g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(.001, t + duree);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + duree);
}
function bruit(duree, frequence, volume = .3, quand = 0) {
  const n = Math.floor(ctx.sampleRate * duree), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = b; f.type = 'lowpass'; f.frequency.value = frequence; g.gain.value = volume;
  src.connect(f).connect(g).connect(ctx.destination); src.start(ctx.currentTime + quand);
}
function prout() {
  const t = ctx.currentTime, d = .35 + Math.random() * .5, o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.linearRampToValueAtTime(58 + Math.random() * 50, t + d);
  lfo.type = 'square'; lfo.frequency.setValueAtTime(34, t); lfo.frequency.linearRampToValueAtTime(15, t + d); lg.gain.value = 42; lfo.connect(lg).connect(o.frequency);
  f.type = 'lowpass'; f.frequency.value = 620; g.gain.setValueAtTime(.4, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(f).connect(g).connect(ctx.destination); o.start(t); lfo.start(t); o.stop(t + d); lfo.stop(t + d);
}
const SONS = {
  tic: () => note('square', 900, 500, .03, .06),
  touche: () => note('triangle', 420, 260, .06, .15),
  vote: () => note('triangle', 520, 780, .09, .16),
  roue: () => { note('square', 330, 330, .09, .1); note('square', 495, 495, .16, .1, .09); },
  coup: () => { bruit(.16, 1100, .7); note('sine', 170, 45, .2, .5); },
  ko: () => { bruit(.5, 700, .8); note('sine', 130, 28, .7, .6); note('sawtooth', 300, 60, .5, .12, .05); },
  chaos: () => { note('sawtooth', 90, 620, .5, .13); note('square', 640, 80, .5, .08, .45); },
  bip: () => note('square', 440, 440, .1, .1),
  go: () => note('square', 880, 880, .28, .12),
  piece: () => { note('square', 988, 988, .07, .07); note('square', 1319, 1319, .22, .07, .07); },
  faux: () => { note('sawtooth', 170, 120, .35, .16); },
  victoire: () => [392, 523, 659, 784, 659, 1047].forEach((f, i) => note('square', f, f, .16, .1, i * .12)),
  defaite: () => [330, 311, 294, 220].forEach((f, i) => note('triangle', f, i === 3 ? 90 : f, i === 3 ? .8 : .22, .22, i * .24)),
  boum: () => { bruit(1.1, 420, 1); note('sine', 95, 22, 1.1, .7); note('sawtooth', 210, 30, .6, .2); },
  tir: () => { bruit(.22, 3200, .8); note('square', 260, 40, .16, .2); },
  leurre: () => note('square', 620, 540, .08, .09),
  fantome: () => { note('sine', 520, 260, .7, .16); note('sine', 390, 700, .8, .1, .35); },
  flash: () => [880, 880, 1175].forEach((f, i) => note('square', f, f, .1, .08, i * .13)),
  entree: () => { [0, .16, .32].forEach((q) => { note('sine', 150, 42, .15, .55, q); bruit(.09, 900, .4, q); }); [98, 147, 196, 247].forEach((f) => note('sawtooth', f, f * .995, .95, .075, .48)); bruit(.5, 5000, .3, .48); },
  entree2: () => { [0, .16, .32].forEach((q) => { note('sine', 170, 46, .15, .55, q); bruit(.09, 900, .4, q); }); [110, 165, 220, 277, 330].forEach((f) => note('sawtooth', f, f * 1.004, .95, .065, .48)); bruit(.5, 6000, .3, .48); },
  versus: () => { bruit(.7, 1500, .9); note('sine', 120, 26, .8, .7); note('sawtooth', 70, 210, .3, .16); },
  foule: () => { bruit(1.6, 1300, .16); bruit(1.2, 2300, .1, .12); },
  prout,
};
/* ---------- La voix du présentateur ---------- */
let voix = null;
export function dire(texte, { rate = .95, pitch = .55 } = {}) {
  if (sonCoupe() || !window.speechSynthesis) return;
  try {
    voix ??= speechSynthesis.getVoices().filter((v) => v.lang?.startsWith('fr')).sort((a, b) => /Thomas|Nicolas|Daniel/.test(b.name) - /Thomas|Nicolas|Daniel/.test(a.name))[0] ?? null;
    speechSynthesis.cancel(); const m = new SpeechSynthesisUtterance(texte); m.lang = 'fr-FR'; if (voix) m.voice = voix; m.rate = rate; m.pitch = pitch; m.volume = 1; speechSynthesis.speak(m);
  } catch {}
}
export const taire = () => { try { window.speechSynthesis?.cancel(); } catch {} };
export function son(nom) { if (sonCoupe() || ctx?.state !== 'running') return; try { SONS[nom](); } catch {} }

/* ---------- Projections de peinture ---------- */
let toile = null, gouttes = [], tourne = false;
function boucle() {
  const g = toile.getContext('2d'), { width: L, height: H } = toile;
  g.clearRect(0, 0, L, H);
  gouttes = gouttes.filter((p) => p.y < H + 40 && p.vie-- > 0);
  for (const p of gouttes) {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= .985; p.a += p.va;
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.min(1, p.vie / 14); g.fillStyle = p.c;
    if (p.r) g.fillRect(-p.t, -p.t / 3, p.t * 2, p.t * .7); else { g.beginPath(); g.ellipse(0, 0, p.t * (1 + Math.min(1.2, Math.hypot(p.vx, p.vy) / 14)), p.t, 0, 0, 7); g.fill(); }
    g.restore();
  }
  if (gouttes.length) requestAnimationFrame(boucle); else { tourne = false; g.clearRect(0, 0, L, H); }
}
const lancer = () => { if (!tourne) { tourne = true; requestAnimationFrame(boucle); } };
function preparer() {
  if (!toile) { toile = document.createElement('canvas'); toile.className = 'toile'; document.getElementById('appli').append(toile); }
  const r = toile.getBoundingClientRect(); if (toile.width !== Math.round(r.width)) { toile.width = Math.round(r.width); toile.height = Math.round(r.height); }
  return r;
}
/** Éclabousse depuis le centre d'un élément. */
export function eclabousser(element, n = 26, couleurs = ['#fff', '#070808', '#d9141a']) {
  if (calme() || !element) return; const c = preparer(), r = element.getBoundingClientRect(), x = r.left + r.width / 2 - c.left, y = r.top + r.height / 2 - c.top;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 3 + Math.random() * 10; gouttes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, g: .45, t: 2 + Math.random() * 7, a, va: 0, vie: 45 + Math.random() * 20, c: hasard(couleurs) }); }
  lancer();
}
export function confettis(n = 110) {
  if (calme()) return; const c = preparer();
  for (let i = 0; i < n; i++) gouttes.push({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .7, vx: Math.random() * 3 - 1.5, vy: 2 + Math.random() * 3, g: .03, t: 4 + Math.random() * 6, a: Math.random() * 6, va: Math.random() * .3 - .15, r: true, vie: 260, c: hasard(['#fff', '#fff', '#d9141a', '#ff5a5e']) });
  lancer();
}
export function secouer(element, fort) { if (calme()) return; element?.animate?.([0, 1, 2, 3, 4, 5].map((i) => ({ transform: i === 5 ? 'none' : `translate(${(i % 2 ? 1 : -1) * (fort ? 11 : 6)}px,${(i % 3 - 1) * (fort ? 9 : 4)}px)` })), { duration: fort ? 380 : 240 }); }
