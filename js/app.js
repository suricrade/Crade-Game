import { REGLAGES } from './reglages.js';
import { lireProfil, ecrireProfil } from './stockage.js';
import { recadrer, fermerRecadrage } from './recadrage.js';

const $ = (id) => document.getElementById(id);
const P = REGLAGES.profil;
let photo = null, courant = 'ouverture';

/* ---------- Écrans ---------- */
const CHANTIER = {
  jeu: ['Jeu de cartes', 'Bientôt : crée une partie et invite tes potes avec un code.'],
  collection: ['Ma collection', 'Bientôt : crée tes cartes et retrouve-les ici.'],
};
function montrer(nom) {
  if (nom === courant) return;
  const id = CHANTIER[nom] ? 'chantier' : nom, ancien = $(CHANTIER[courant] ? 'chantier' : courant), nouveau = $(id);
  if (CHANTIER[nom]) { $('chantier-titre').textContent = CHANTIER[nom][0]; $('chantier-texte').textContent = CHANTIER[nom][1]; }
  if (nom === 'menu') remplirMenu();
  if (nom === 'profil') remplirProfil();
  document.activeElement?.blur();
  nouveau.hidden = false; nouveau.scrollTop = 0;
  if (ancien !== nouveau) { // le nouveau apparaît par-dessus l'ancien
    ancien.classList.remove('actif'); nouveau.classList.add('actif');
    setTimeout(() => { if (!ancien.classList.contains('actif')) ancien.hidden = true; }, 300);
  }
  courant = nom;
}
function naviguer() {
  const voulu = location.hash.slice(1);
  if (!lireProfil()) return montrer('profil');
  montrer(voulu === 'profil' || CHANTIER[voulu] ? voulu : 'menu');
}
/** Le menu est la racine : y revenir recule dans l'historique au lieu de l'empiler. */
function aller(nom) {
  if (nom !== 'menu') { history.pushState({ depuisMenu: true }, '', '#' + nom); return naviguer(); }
  if (history.state?.depuisMenu) return history.back();
  history.replaceState(null, '', '#menu'); naviguer();
}
document.querySelectorAll('[data-vers]').forEach((b) => b.addEventListener('click', () => aller(b.dataset.vers)));

/* ---------- Menu ---------- */
function mettrePhoto(img, src) { img.hidden = !src; if (src) img.src = src; else img.removeAttribute('src'); }
function remplirMenu() {
  const p = lireProfil();
  $('menu-pseudo').textContent = p.pseudo;
  requestAnimationFrame(ajusterPseudo);
  mettrePhoto($('menu-photo'), p.photo);
}

function ajusterPseudo() { // un pseudo large rétrécit au lieu d'être coupé
  const b = $('menu-pseudo'); let t = 25;
  do { b.style.fontSize = t + 'px'; t -= 1; } while (b.scrollWidth > b.clientWidth && t > 9);
}

/* ---------- Profil (première fois et modification) ---------- */
function apercu() {
  mettrePhoto($('profil-photo'), photo);
  $('photo-texte').textContent = photo ? 'Changer la photo' : 'Ajouter une photo';
}
function remplirProfil() {
  const p = lireProfil();
  $('profil-titre').textContent = p ? 'Ton profil' : 'Qui es-tu ?';
  $('profil-ok').firstElementChild.textContent = p ? 'Enregistrer' : 'C’est parti';
  document.querySelector('#profil .retour').hidden = !p;
  $('pseudo').value = p?.pseudo ?? '';
  erreur(''); erreurPhoto('');
  photo = p?.photo ?? null; apercu();
}
$('pseudo').maxLength = P.pseudoMax;
const erreurPhoto = (t) => { $('photo-erreur').textContent = t; $('photo-erreur').hidden = !t; };
const erreur = (t, champ) => { $('profil-message').textContent = t; $('pseudo').setAttribute('aria-invalid', !!champ); };
$('pseudo').addEventListener('input', () => erreur(''));
$('photo').addEventListener('change', async (ev) => {
  const fichier = ev.target.files[0]; ev.target.value = '';
  if (!fichier) return;
  erreurPhoto('');
  try {
    const r = await recadrer(fichier, { rond: true, largeur: P.photoTaille, maxKo: P.photoMaxKo });
    if (r) { photo = r; apercu(); }
  } catch { erreurPhoto('Photo illisible. Essaie avec une autre.'); }
});
$('profil-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const pseudo = $('pseudo').value.trim().replace(/\s+/g, ' ');
  if (pseudo.length < P.pseudoMin) {
    erreur(pseudo ? `Il faut au moins ${P.pseudoMin} caractères.` : 'Il te faut un pseudo.', true);
    $('pseudo').focus(); return;
  }
  if (!ecrireProfil({ ...lireProfil(), pseudo, photo })) {
    $('profil-message').textContent = 'Ton téléphone refuse la sauvegarde. Quitte la navigation privée.'; return;
  }
  aller('menu');
});

/* ---------- Démarrage ---------- */
const debut = Date.now();
const pret = Promise.all([document.fonts.load('20px Titre'), document.fonts.load('20px Gras')]).catch(() => {});
const passer = () => { if (courant === 'ouverture') { addEventListener('popstate', () => { if (!fermerRecadrage()) naviguer(); }); naviguer(); } };
$('ouverture').addEventListener('click', passer);
Promise.race([pret, new Promise((r) => setTimeout(r, 3000))])
  .then(() => setTimeout(passer, Math.max(0, REGLAGES.ouvertureMs - (Date.now() - debut))));

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
