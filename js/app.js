import { REGLAGES } from './reglages.js';
import { lireProfil, ecrireProfil, ouvrirCollection } from './stockage.js';
import * as nav from './nav.js';
import { ecranCollection, ecranFiche, ecranCarte } from './cartes.js';
import { ecranMenu, arreterMenu } from './menu.js';
import { ecranEquipe, ecranTechniques, ecranSoiree, ecranJoueur, ecranEquipes, ecranTour } from './preparation.js';
import { ecranArene } from './arene.js';
import { ecranLigne } from './enligne.js';
import { son, dire, confettis } from './effets.js';
import { recadrer, fermerRecadrage } from './recadrage.js';

const $ = (id) => document.getElementById(id);
const P = REGLAGES.profil;
let photo = null, courant = 'ouverture';
// Lien d'invitation : …/?salon=ABCDE
let invite = /^[A-Z]{5}$/.exec((new URLSearchParams(location.search).get('salon') ?? '').toUpperCase())?.[0]; if (invite) history.replaceState(null, '', location.pathname + '#menu');
const suivreInvite = () => { if (!invite || !lireProfil()) return; const code = invite; invite = null; nav.aller('ligne', { code }); };

/* ---------- Écrans ---------- */
// Écrans construits à la demande : chacun remplit sa section, ou renvoie le nom d'un autre écran.
const RENDUS = { menu: ecranMenu, collection: ecranCollection, fiche: ecranFiche, carte: ecranCarte, equipe: ecranEquipe, techniques: ecranTechniques, soiree: ecranSoiree, joueur: ecranJoueur, equipes: ecranEquipes, tour: ecranTour, arene: ecranArene, ligne: ecranLigne };
for (const nom of Object.keys(RENDUS)) { const e = document.createElement('section'); e.className = 'ecran'; e.id = nom; e.hidden = true; $('appli').insertBefore(e, $('recadrage')); }

function montrer(nom) {
  if (nom === courant) return;
  const ancien = $(courant), nouveau = $(nom);
  if (courant === 'menu') arreterMenu();
  if (nom === 'profil') remplirProfil();
  if (RENDUS[nom]) {
    nouveau.replaceChildren();
    const ailleurs = RENDUS[nom](nouveau, history.state ?? {});
    if (typeof ailleurs === 'string') return nav.remplacer(ailleurs);
  }
  document.activeElement?.blur();
  nouveau.hidden = false; nouveau.scrollTop = 0;
  ancien.classList.remove('actif'); nouveau.classList.add('actif'); // le nouveau apparaît par-dessus l'ancien
  setTimeout(() => { if (!ancien.classList.contains('actif')) { ancien.hidden = true; if (RENDUS[ancien.id]) ancien.replaceChildren(); } }, 300);
  courant = nom; balayer(ancien);
  if (ancien !== $('ouverture')) { nouveau.inert = true; setTimeout(() => { nouveau.inert = false; }, REGLAGES.antiDoubleTapMs); }
}
/** Coup de pinceau noir qui balaie l'écran quand on change de page. */
function balayer(ancien) {
  if (ancien === $('ouverture')) return;
  $('balai')?.remove(); const b = document.createElement('div'); b.id = 'balai'; $('appli').append(b); b.addEventListener('animationend', () => b.remove());
}
function naviguer() {
  const voulu = nav.nomVoulu();
  if (!lireProfil()) return montrer('profil');
  montrer(voulu === 'profil' || RENDUS[voulu] ? voulu : 'menu');
}
nav.brancher(naviguer);
document.querySelectorAll('[data-vers]').forEach((b) => b.addEventListener('click', () => (b.dataset.vers === 'menu' ? nav.retour() : nav.aller(b.dataset.vers))));

function mettrePhoto(img, src) { img.hidden = !src; if (src) img.src = src; else img.removeAttribute('src'); }

/* ---------- Profil (première fois et modification) ---------- */
function apercu() {
  mettrePhoto($('profil-photo'), photo);
  $('profil-initiale').textContent = [...$('pseudo').value.trim()][0] ?? '?';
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
$('pseudo').addEventListener('input', () => { erreur(''); apercu(); });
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
  nav.aller('menu'); setTimeout(suivreInvite, 50);
});

/* ---------- Démarrage ---------- */
const debut = Date.now();
const pret = Promise.all([document.fonts.load('20px Titre'), document.fonts.load('20px Gras'), ouvrirCollection()]).catch(() => {});
const passer = () => { if (courant === 'ouverture') { addEventListener('popstate', () => { if (!fermerRecadrage()) nav.surRetour(); }); if (history.state?.couche) history.back(); else naviguer(); setTimeout(suivreInvite, 50); } };
$('ouverture').addEventListener('click', passer);
Promise.race([pret, new Promise((r) => setTimeout(r, 3000))])
  .then(() => setTimeout(passer, Math.max(0, REGLAGES.ouvertureMs - (Date.now() - debut))));

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- Minuit, le 31 ---------- */
function bonneAnnee() {
  const b = document.createElement('div'); b.className = 'bonne-annee'; b.innerHTML = '<b></b><span>On fait comme si ça allait changer.</span>'; b.firstChild.textContent = `Bonne année ${new Date().getFullYear()}`;
  $('appli').append(b); son('victoire'); dire('Bonne année. On fait comme si ça allait changer.'); confettis(180); setTimeout(() => confettis(180), 2500); setTimeout(() => b.remove(), 8000);
}
const minuit = new Date(new Date().getFullYear() + 1, 0, 1) - Date.now();
if (minuit < 864e5) setTimeout(bonneAnnee, minuit + 50);
