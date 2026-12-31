// La une du journal : l'image de fin de partie, à envoyer dans le groupe.
import { el, bouton, panneau } from './dom.js';
import * as M from './moteur.js';
const L = 1080, H = 1350, NOIR = '#0b0b0b', ROUGE = '#d9141a', PAPIER = '#f1ece2';
const charger = (src) => new Promise((r) => { if (!src) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

const insecables = (t) => t.replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');
function lignes(g, texte, largeur) {
  texte = insecables(texte);
  const l = []; let c = '';
  for (const m of texte.split(' ')) { const t = c ? c + ' ' + m : m; if (g.measureText(t).width > largeur && c) { l.push(c); c = m; } else c = t; }
  return [...l, c];
}
/** Écrit un texte et renvoie la position sous la dernière ligne. */
function ecrire(g, texte, x, y, largeur, taille, { police = 'Texte', gras = 500, couleur = NOIR, max = 9, pas = 1.22, centre, haut = 1e4 } = {}) {
  let l; do { g.font = `${gras} ${taille}px ${police}, sans-serif`; l = lignes(g, texte, largeur); } while ((l.length > max || l.length * taille * pas > haut || l.some((t) => g.measureText(t).width > largeur)) && (taille -= 2) > 14);
  g.fillStyle = couleur; g.textAlign = centre ? 'center' : 'left'; g.textBaseline = 'top';
  l.forEach((t, i) => g.fillText(t, centre ? x + largeur / 2 : x, y + i * taille * pas)); return y + l.length * taille * pas;
}
/** Photo en noir et blanc, trame de journal (sans ctx.filter, absent de Safari). */
function photo(g, img, x, y, l, h, brut) {
  const c = el('canvas', { width: l, height: h }), k = c.getContext('2d', { willReadFrequently: true }), e = Math.max(l / img.naturalWidth, h / img.naturalHeight);
  k.drawImage(img, (l - img.naturalWidth * e) / 2, (h - img.naturalHeight * e) / 2, img.naturalWidth * e, img.naturalHeight * e);
  if (!brut) { const d = k.getImageData(0, 0, l, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (i / 4) % l, m = Math.floor(i / 4 / l); let v = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; v = (v - 128) * 1.25 + 134 + ((n + m) % 4 < 2 ? 9 : -9); p[i] = p[i + 1] = p[i + 2] = v; } k.putImageData(d, 0, 0); }
  g.drawImage(c, x, y); g.strokeStyle = NOIR; g.lineWidth = 5; g.strokeRect(x, y, l, h);
}
export async function dessinerUne(s) {
  const c = el('canvas', { width: L, height: H }), g = c.getContext('2d'), J = s.joueurs.filter((j) => !j.jury), gagnant = M.joueur(s, s.gagnant), star = Object.values(s.cartes).find((c) => c.nom === gagnant.nom) ?? M.vivantes(s, s.gagnant)[0], n = s.duels;
  const top = (k) => [...J].sort((a, b) => b.stats[k] - a.stats[k])[0], naze = M.joueur(s, s.sorties.find((id) => id !== s.gagnant)), boucher = top('ko'), sac = top('pertes'), G = gagnant.nom, pick = (l) => l[(n + G.length) % l.length];
  g.fillStyle = PAPIER; g.fillRect(0, 0, L, H); g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 5000; i++) g.fillRect(Math.random() * L, Math.random() * H, 2, 2);
  ecrire(g, 'Le Crade Matin', 40, 34, L - 80, 150, { police: 'Titre', gras: 400, max: 1, centre: true });
  g.fillStyle = ROUGE; g.fillRect(40, 196, L - 80, 46); ecrire(g, `Édition spéciale, ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}. Prix : votre dignité`, 40, 206, L - 80, 25, { gras: 700, couleur: '#fff', max: 1, centre: true });
  const y = ecrire(g, pick([`${G} gagne, le quartier sous le choc`, `${G} gagne, « il y avait des signes »`, `${G} gagne et ne s’en remettra pas`, `${G} gagne, hélas`]).toUpperCase(), 40, 268, L - 80, 104, { police: 'Gras', gras: 400, max: 2, pas: 1.04 }) + 22;
  const h = s.oeuvre ? 430 : 520, lp = 430, img = await charger(star.photo);
  if (img) photo(g, img, 40, y, lp, h); else { g.fillStyle = NOIR; g.fillRect(40, y, lp, h); ecrire(g, [...star.nom][0], 40, y + 90, lp, 330, { police: 'Titre', gras: 400, couleur: '#fff', max: 1, centre: true }); }
  ecrire(g, `${G}, vainqueur après ${n} duel${n > 1 ? 's' : ''}.`, 40, y + h + 14, lp, 25, { max: 2 });
  let z = y; const bref = (t, x) => { if (z > y + h - 40) return; z = ecrire(g, t.toUpperCase(), 510, z, 530, 31, { police: 'Gras', gras: 400, couleur: ROUGE, max: 1 }) + 4; z = ecrire(g, x, 510, z, 530, 28, { max: 3 }) + 22; };
  if (naze && naze.id !== gagnant.id) bref('Faits divers', `${naze.nom} sort en premier. Ses proches demandent le respect de leur soulagement.`);
  if (boucher.stats.ko) bref('Sport', `${boucher.nom} signe ${boucher.stats.ko} KO. Les voisins décrivent quelqu’un de discret.`);
  if (sac.stats.pertes) bref('Santé', `${sac.nom} a perdu ${sac.stats.pertes} vie${sac.stats.pertes > 1 ? 's' : ''}. La cagnotte plafonne à 4 euros.`);
  const agent = [...J].sort((a, b) => (b.missions ?? 0) - (a.missions ?? 0))[0]; if (agent.missions) bref('Espionnage', `${agent.nom} a rempli ${agent.missions} mission${agent.missions > 1 ? 's' : ''} sous votre nez. Vous n’avez rien vu, comme d’habitude.`);
  if (M.vivantes(s, s.gagnant).some((c) => c.origine && c.origine !== s.gagnant)) bref('Justice', `${G} gagne avec une carte volée. « Je la gardais », plaide la défense.`);
  const riche = [...J].sort((a, b) => b.pieces - a.pieces)[0]; if (riche.pieces >= 6) bref('Économie', `${riche.nom} finit avec ${riche.pieces} pièces. Toujours personne avec qui les dépenser.`);
  bref('Météo', 'Solitude en soirée, regrets au réveil. Températures sans intérêt.');
  const bas = y + h + 92; g.fillStyle = NOIR; g.fillRect(40, bas - 12, L - 80, 5); const reste = H - bas - 70, perle = s.perles?.at(-1), oeuvre = s.oeuvre && await charger(s.oeuvre.image);
  let x = 40, large = L - 80; if (oeuvre) { const lo = Math.round(reste * .69); photo(g, oeuvre, 40, bas + 6, lo, reste - 6, true); ecrire(g, `Art : « ${s.oeuvre.sujet} », par ${s.oeuvre.nom}. Pièce à conviction numéro 4.`, 40 + lo + 22, bas + 6, 250, 25, { gras: 700 }); x = 40 + lo + 300; large = L - 40 - x; }
  if (perle) { const f = ecrire(g, `« ${perle.texte} »`, x, bas + 4, large, 50, { police: 'Gras', gras: 400, max: oeuvre ? 5 : 2, pas: 1.1, haut: reste - (oeuvre ? 100 : 72) }); ecrire(g, `${perle.nom}. ${perle.sujet.replace(' L’excuse ?', '')}`, x, f + 8, large, 24, { max: 3, haut: reste - (f + 8 - bas) }); }
  else ecrire(g, oeuvre ? 'L’artiste ne souhaite pas être recontacté.' : `« On remet ça demain ? » Personne n’a répondu à ${sac.nom}.`, x, bas + 6, large, 46, { police: 'Gras', gras: 400, max: 4, pas: 1.12 });
  g.fillStyle = NOIR; g.fillRect(0, H - 48, L, 48); ecrire(g, 'Crade game : suricrade.github.io/Crade-Game', 0, H - 38, L, 25, { gras: 700, couleur: '#fff', max: 1, centre: true });
  return c;
}
export async function ouvrirJournal(ecran, s) {
  const c = await dessinerUne(s), fichier = await new Promise((r) => c.toBlob((b) => r(new File([b], 'le-crade-matin.jpg', { type: 'image/jpeg' })), 'image/jpeg', .9)), url = URL.createObjectURL(fichier);
  const envoyer = async () => { if (navigator.canShare?.({ files: [fichier] })) { try { await navigator.share({ files: [fichier] }); } catch {} } else el('a', { href: url, download: fichier.name }).click(); };
  const p = panneau(ecran, 'La une du journal', el('img.une', { src: url, alt: 'La une du Crade Matin' }), bouton('rouge.centre', 'Envoyer aux potes', envoyer), bouton('gris.centre', 'Fermer', () => p.fermer()));
}
