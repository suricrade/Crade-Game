// Recadrage au doigt. Sert pour le profil (rond) et servira pour les cartes (autre format).
const $ = (id) => document.getElementById(id);
let annulerEnCours = null;
/** Ferme le recadrage s'il est ouvert (retour du téléphone). Renvoie true si c'était le cas. */
export const fermerRecadrage = () => { if (!annulerEnCours) return false; annulerEnCours(); return true; };

function charger(fichier) {
  return new Promise((ok, non) => {
    const url = URL.createObjectURL(fichier), img = $('zone-img');
    img.onload = () => ok(url);
    img.onerror = () => { URL.revokeObjectURL(url); non(new Error('image illisible')); };
    img.src = url;
  });
}

/** Renvoie une photo compressée (data URL), ou null si on annule. */
export async function recadrer(fichier, { rond = false, format = 1, largeur, maxKo }) {
  const url = await charger(fichier);
  const ecran = $('recadrage'), zone = $('zone'), img = $('zone-img'), fen = $('fenetre'), curseur = $('zoom');
  const NW = img.naturalWidth, NH = img.naturalHeight, doigts = new Map();
  let f, e = 0, eMin = 1, x = 0, y = 0;

  fen.classList.toggle('rond-coupe', rond);
  fen.querySelector('.anneau').hidden = !rond;
  ecran.classList.remove('part'); ecran.hidden = false;
  const autres = [...document.querySelectorAll('.ecran')].filter((s) => s !== ecran);
  autres.forEach((s) => { s.inert = true; });
  history.pushState({ ...history.state, recadrage: true }, ''); // le retour du téléphone ferme seulement cet écran
  let parRetour = false;

  const borner = (v, a, b) => Math.min(b, Math.max(a, v));
  function dessiner() {
    x = borner(x, f.x + f.w - NW * e, f.x);
    y = borner(y, f.y + f.h - NH * e, f.y);
    img.style.transform = `translate(${x}px,${y}px) scale(${e})`;
    curseur.value = Math.log(e / eMin) / Math.log(5) * 100;
  }
  function zoomer(nouveau, cx, cy) {
    nouveau = borner(nouveau, eMin, eMin * 5);
    x = cx - (cx - x) * nouveau / e; y = cy - (cy - y) * nouveau / e; e = nouveau;
  }
  function mesurer() {
    // garde le même cadrage si l'écran change de taille
    const Z = zone.getBoundingClientRect(), avant = f && { px: (f.x + f.w / 2 - x) / e, py: (f.y + f.h / 2 - y) / e, z: e / eMin };
    const w = Math.max(60, Math.min(Z.width - 90, (Z.height - 60) * format));
    f = { w, h: w / format, x: (Z.width - w) / 2, y: (Z.height - w / format) / 2 };
    Object.assign(fen.style, { left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px' });
    eMin = Math.max(f.w / NW, f.h / NH);
    e = eMin * (avant?.z ?? 1);
    x = f.x + f.w / 2 - (avant?.px ?? NW / 2) * e; y = f.y + f.h / 2 - (avant?.py ?? NH / 2) * e;
    dessiner();
  }
  const etat = () => {
    const p = [...doigts.values()], cx = p.reduce((s, d) => s + d.x, 0) / p.length, cy = p.reduce((s, d) => s + d.y, 0) / p.length;
    return { cx, cy, d: p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0 };
  };
  const pos = (ev) => { const Z = zone.getBoundingClientRect(); return { x: ev.clientX - Z.left, y: ev.clientY - Z.top }; };

  zone.onpointerdown = (ev) => { try { zone.setPointerCapture(ev.pointerId); } catch {} doigts.set(ev.pointerId, pos(ev)); };
  zone.onpointermove = (ev) => {
    if (!doigts.has(ev.pointerId)) return;
    const a = etat(); doigts.set(ev.pointerId, pos(ev)); const b = etat();
    x += b.cx - a.cx; y += b.cy - a.cy;
    if (a.d && b.d) zoomer(e * b.d / a.d, b.cx, b.cy);
    dessiner();
  };
  zone.onpointerup = zone.onpointercancel = (ev) => doigts.delete(ev.pointerId);
  zone.onwheel = (ev) => { ev.preventDefault(); const p = pos(ev); zoomer(e * Math.exp(-ev.deltaY / 400), p.x, p.y); dessiner(); };
  curseur.oninput = () => { zoomer(eMin * 5 ** (curseur.value / 100), f.x + f.w / 2, f.y + f.h / 2); dessiner(); };
  const veille = new ResizeObserver(mesurer);
  veille.observe(zone); mesurer();

  const valide = await new Promise((fin) => {
    annulerEnCours = () => { parRetour = true; fin(false); };
    $('recadrage-non').onclick = () => fin(false);
    $('recadrage-oui').onclick = () => fin(true);
  });

  let resultat = null;
  if (valide) {
    const c = document.createElement('canvas');
    c.width = largeur; c.height = Math.round(largeur / format);
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.fillStyle = '#d30e12'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, (f.x - x) / e, (f.y - y) / e, f.w / e, f.h / e, 0, 0, c.width, c.height);
    let q = .82; // on baisse la qualité jusqu'à passer sous le poids maximum
    do { resultat = c.toDataURL('image/jpeg', q); q -= .08; } while (resultat.length * .75 > maxKo * 1024 && q > .25);
  }
  annulerEnCours = null; veille.disconnect(); img.onload = img.onerror = null;
  if (!parRetour) history.back();
  // l'écran reste devant pendant le fondu : un double tapotage ne touche pas le bouton du dessous
  ecran.classList.add('part');
  await new Promise((r) => setTimeout(r, 330));
  ecran.hidden = true; img.removeAttribute('src'); URL.revokeObjectURL(url);
  autres.forEach((s) => { s.inert = false; });
  return resultat;
}
