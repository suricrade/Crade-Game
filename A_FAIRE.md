# Crade game : à faire

Réglages provisoires : `js/reglages.js`. Matières peintes : `outils/matieres.py`.
Avant chaque présentation : passage de l'agent critique, puis corrections. Puis validation sur l'iPhone.

## Étape 1 : DA, ouverture, pseudo et photo, menu
- [x] Rouge, noir, blanc, grain, coups de pinceau
- [x] Écran d’ouverture et menu ; logo (dé) seulement sur l'icône et 1 s au lancement
- [x] Pseudo + photo, recadrage au doigt, compression
- [x] Menu : jeu de cartes, 2 « Bientôt », ma collection, profil
- [x] Icône, plein écran, vertical (actifs une fois l'appli hébergée)
- [x] Agent critique et corrections
- [ ] Validation sur l'iPhone

## Mode solo (demandé après l'étape 1)
- [x] 3 bots, personnages historiques, images du domaine public, anecdotes « Le savais-tu ? »
- [x] Bots : votent, utilisent et apprennent des techniques ; ils ne volent pas
- [x] Refonte : textes plus petits, tout visible, menu animé, partie courte (3 cartes, 2 vies) ou longue (5 cartes, 3 vies)
- [x] Corrigé : impossible d'écrire le nom d'une carte ou d'une technique
- [x] Une technique de départ par carte ; modifier et supprimer une carte
- [ ] À décider : palmarès gagné contre les bots compté ou non une fois en ligne

## Grosse mise à jour « soirée »
- [x] Soirée de 2 à 6 sur un seul téléphone, gages, palmarès de fin
- [x] Roue de 8 épreuves : Le plus, L'excuse, La survie, En vrai, La baston, La branlée, Pile au milieu, Le mytho
- [x] Duels chaos, pièces et coups tordus, tour de 10 étages avec boss
- [x] Animations, projections, sons (synthétisés, coupables depuis le menu)
- [x] 187 questions, dont 87 beaufs et débiles

## « Hype, nos têtes, zéro hasard » (demandé le 31/12)
- [x] Entrée de star pour chaque carte (voix, projecteurs, phrase), écran VS, sacre du champion
- [x] Plus de roue : l'attaqué choisit l'arme, puis le perdant de chaque manche. Stats choisies par style, égalités sans tirage
- [x] Alter ego : la même tête bourrée, en rage, possédée…
- [x] Nouvelles épreuves : La dégaine, Le gribouillis, La bombe (pendule), La gueulante (micro)
- [x] Passage de l'agent critique (18 points) : votes sans triche, barrage à la dégaine en cas d'égalité, mini-jeux sans tirage caché, entrées qui racontent le vécu
- [x] Passage de trois testeurs d'humour (Kev, Zoé, Maximilien) : une soixantaine de textes refaits, gage dès la première élimination, derniers mots du perdant, vannes du présentateur lisibles
- [x] Tous les textes réécrits en humour noir et sec (demandé le 31/12)
- [x] Jouer en ligne, chacun sur son téléphone : salon à 5 lettres, votes et coups secrets (js/enligne.js, js/reseau.js, js/seul.js)
- [ ] Coller firestore.rules dans Firebase et activer la connexion anonyme
- [ ] À tester sur un vrai iPhone : micro, voix, dessin
- [x] Missions secrètes, fantômes, flash info, chaos à acheter, une du journal à partager

## Étape 2 : cartes et collection
- [x] Photo depuis la galerie, recadrage au format carte ; facultative (le nom la remplace)
- [x] Nom ; genre (homme, femme, bigenre, agenre, extraterrestre, chose + choix il/elle/ils/elles) ; accords
- [x] 20 points : intelligence, force physique, résistance, pouvoir surnaturel [PROVISOIRE]
- [x] Carte neuve : 0 technique, cadre Normal, palmarès vide
- [x] Collection : liste, fiche détaillée (techniques, cadre, palmarès)
- [x] Dessiner les 4 cadres (Normal fait) : Pourri, Normal, Banger, Masterclass

## Étape 3 : en ligne
- [ ] Projet Firebase gratuit, guidé clic par clic
- [ ] Hébergement et lien d'installation (iPhone et Android)
- [ ] Compte simple ou code de récupération ; collection sauvegardée en ligne
- [ ] Partie privée avec code, salon d'attente, joueurs en direct
- [ ] Règles de sécurité : membres de la partie seulement
- [ ] Reconnexion sans perdre la partie
- [ ] Choix des 5 cartes (nouvelles ou anciennes)
- [ ] Test avec 2 téléphones

## Étape 4 : arène
- [x] Arène très soignée ; tour par tour, choix des 2 cartes [PROVISOIRE]
- [x] Vote en direct, 3 vies, 5 manches maximum, KO, dernier joueur en jeu
- [x] Propriétaires sans vote, égalité = stat puis hasard [PROVISOIRE]
- [ ] Partie à deux (proposition A ci-dessous)
- [x] Éliminés : continuent de voter
- [x] Fichier de 100 questions liées à une stat, sans répétition (100 écrites)
- [x] Emplacement prévu pour une future animation par question (aucune animation maintenant)

## Étape 5 : techniques, alliances, vol
- [x] 1 attaque + 1 défense par joueur et par partie, couleur libre, « inventée par »
- [x] Apprentissage après victoire, 4 maximum, remplacement [PROVISOIRE]
- [x] Puissance : 3 niveaux ; effets de vote [PROVISOIRE]
- [x] Alliances avant le vote (contre les bots) [PROVISOIRE]
- [x] Vol définitif, 1 par partie, sur une carte mise KO [PROVISOIRE]

## Étape 6 : palmarès, cadres, titres, dialogues
- [x] Montée et descente des cadres, effets au vote [PROVISOIRE]
- [x] 5 titres accordés au genre, avantages (proposition B)
- [x] Dialogues pré-écrits : gros palmarès, revanche, petit nouveau contre légende

## Propositions à valider
**A. Partie à deux.** Les deux joueurs votent en secret. D'accord : la carte choisie gagne la manche. Pas d'accord : tirage au sort pondéré par la stat liée à la question (stats 8 contre 4 = 2 chances sur 3 contre 1).

**B. Avantages des titres.** Aucun n'ajoute de vie, pour rester en 5 manches maximum.
- L'Invaincu : une fois par duel, change la question avant le vote.
- Le Meurtrier : +1 voix quand l'adversaire n'a plus qu'une vie.
- Le Survivant : +1 voix quand il ne lui reste qu'une vie.
- Le Tombeur de légendes : annule l'effet du cadre adverse.
- Revenu de loin : ne peut plus jamais redevenir Pourri.
