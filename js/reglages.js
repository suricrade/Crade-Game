// TOUS les réglages du jeu sont ici. [PROVISOIRE] = à ajuster après les tests entre potes.
export const REGLAGES = {
  profil: { pseudoMin: 2, pseudoMax: 14, photoTaille: 320, photoMaxKo: 30 },
  ouvertureMs: 1900,
  antiDoubleTapMs: 350, // touches ignorées juste après un changement d'écran

  cartes: { parPartie: 5, techniquesMax: 4, pointsStats: 20 /* PROVISOIRE */, statMax: 10, nomMax: 18,
    photo: { format: 5 / 7, largeur: 400, maxKo: 40 } },
  techniques: { // PROVISOIRE
    niveaux: 3, bonusAttaque: 1, annuleDefense: 1, parDuel: 1,
    utilisationsParPartie: { 1: 1, 2: 1, 3: 2 }, // selon le niveau
    seuils: [0, 3, 8], // points pour être niveau 1, 2, 3 (1 point par réussite ou par apprentissage)
    nomMax: 20,
  },
  combat: { vies: 3, manchesMax: 5, proprietairesVotent: false /* PROVISOIRE */ },
  solo: { bots: 3 }, // nombre d'adversaires contre l'ordinateur
  vol: { parPartie: 1, seulementApresKO: true }, // PROVISOIRE
  cadres: { // PROVISOIRE
    pourri: { voix: -1, defaitesDAffilee: 3 },
    normal: { voix: 0 },
    banger: { voix: 0, gagneEgalites: true, victoires: 5 },
    masterclass: { voix: 1, victoires: 15, titres: 2 },
  },
  titres: { // PROVISOIRE
    invaincu: { victoiresSansDefaite: 5 }, meurtrier: { ko: 20 },
    survivant: { partiesDeSuite: 3 }, revenuDeLoin: { victoiresDAffilee: 2 },
  },
};
