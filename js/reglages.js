// TOUS les réglages du jeu sont ici. [PROVISOIRE] = à ajuster après les tests entre potes.
export const REGLAGES = {
  profil: { pseudoMin: 2, pseudoMax: 14, photoTaille: 320, photoMaxKo: 30 },
  ouvertureMs: 1000,
  antiDoubleTapMs: 350, // touches ignorées juste après un changement d'écran

  cartes: { parPartie: 5, techniquesMax: 4, pointsStats: 20 /* PROVISOIRE */, statMax: 10, nomMax: 18,
    photo: { format: 5 / 7, largeur: 400, maxKo: 40 } },
  techniques: { // PROVISOIRE
    bonusAttaque: 1, annuleDefense: 1,
    utilisationsParPartie: { 1: 1, 2: 1, 3: 2 }, // selon le niveau
    seuils: [0, 3, 8], // points pour être niveau 1, 2, 3 (1 point par réussite ou par apprentissage)
    nomMax: 20,
  },
  combat: { vies: 3 },
  solo: { bots: 3, courte: 3, longue: 5, viesCourte: 2 /* PROVISOIRE */, accordAlliance: .6, demandeAlliance: .3, legendes: { masterclass: 4, banger: 9, pourri: 5 }, duelsEntreDialogues: 3 }, // adversaires, cartes par joueur, chance qu'un bot prête / demande une technique
  soiree: { joueursMin: 2, joueursMax: 6, cartes: [2, 3], vies: 2 },
  epreuves: { // disponibles selon qui se bat ; à deux joueurs, pas de vote possible
    humain: ['plus', 'survie', 'baston', 'marteau', 'jauge', 'mytho', 'degaine'],
    potes: ['plus', 'excuse', 'survie', 'defi', 'dessin', 'gueule', 'patate', 'degaine', 'baston', 'marteau', 'jauge', 'mytho'],
    deux: ['defi', 'gueule', 'patate', 'degaine', 'baston', 'marteau', 'jauge', 'mytho'],
    ligne: ['plus', 'excuse', 'survie', 'dessin', 'gueule', 'degaine', 'baston', 'marteau', 'jauge', 'mytho'], // chacun son téléphone
    ligneDeux: ['gueule', 'degaine', 'baston', 'marteau', 'jauge', 'mytho'],
    bots: ['plus', 'excuse', 'survie'], repos: 4 }, // repos : une épreuve jouée revient après 4 autres
  ligne: { relaisMs: 12000, rangMs: 1300, silenceMs: 30000 }, // à distance : délai avant de pouvoir continuer à la place d'un autre, relais entre téléphones
  entrees: { court: 2800, perso: 3200, versus: 1500 }, // durée des entrées en scène (une touche passe)
  fantomes: { retour: 6 }, // pièces pour ressusciter une carte, une fois par partie
  missions: { gain: 2 }, prime: 3, reflexionBot: 900, flashTous: 2, // pièces : mission secrète réussie, tête mise à prix ; un flash info tous les 2 duels
  dessin: { secondes: 25 }, patate: { secondes: 20 }, gueule: { secondes: 3 }, mytho: { secondes: 10 },
  pieces: { depart: 1, relancer: 1, potdevin: 2, soin: 3, chaos: 2 }, // une pièce par manche gagnée ou par vote pour le gagnant
  mini: { secondes: 7, tapotages: 26 }, // la branlée : durée, écart de tapes pour gagner tout de suite
  vol: { parPartie: 1 }, // PROVISOIRE
  cadres: { // PROVISOIRE
    pourri: { voix: -1, defaitesDAffilee: 3 },
    normal: { voix: 0 },
    banger: { voix: 0, gagneEgalites: true, victoires: 5 },
    masterclass: { voix: 1, victoires: 15, titres: 2 },
  },
  titres: { // PROVISOIRE
    invaincu: { victoiresSansDefaite: 5 } /* change la question 1 fois par duel */, meurtrier: { ko: 20 }, // +1 voix quand l'adversaire n'a plus qu'une vie
    survivant: { partiesDeSuite: 3 }, // +1 voix quand il ne lui reste qu'une vie
    tombeur: {}, // annule l'effet du cadre adverse
    revenu: { victoiresDAffilee: 2 }, // ne redevient jamais Pourri
  },
};
