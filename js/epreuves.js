// Contenu des épreuves. Pour en ajouter : une ligne de plus, À LA FIN de chaque liste.
export const EPREUVES = {
  plus: { nom: 'Le plus…', vote: true, stat: null, regle: 'Votez pour la carte qui correspond le mieux.' },
  excuse: { nom: 'L’excuse', vote: true, reel: true, stat: 'int', regle: 'Chaque carte se justifie. Votez pour la meilleure excuse.' },
  survie: { nom: 'La survie', vote: true, stat: 'res', regle: 'Votez pour la carte qui s’en sort.' },
  defi: { nom: 'En vrai', vote: true, reel: true, stat: null, regle: 'Les deux joueurs le font pour de vrai. Les autres votent, ou vous vous mettez d’accord.' },
  baston: { nom: 'La baston', stat: 'force', regle: 'Choisis ton coup en secret.', avance: 'gagne les égalités' },
  marteau: { nom: 'La branlée', stat: 'force', regle: 'Tape l’écran le plus vite possible.', avance: 'part avec de l’avance' },
  jauge: { nom: 'Pile au milieu', stat: 'int', regle: 'Arrête le curseur le plus près du centre.', avance: 'curseur plus lent' },
  mytho: { nom: 'Le mytho', stat: 'int', regle: 'Vrai ou faux ? Répondez tous les deux. Si vous avez bon tous les deux, le plus rapide gagne.', avance: '2 secondes de moins au chrono' },
  degaine: { nom: 'La dégaine', stat: 'surn', regle: 'Tire quand tu lis « TIRE ! ». Pas avant.', avance: 'droit à un faux départ' },
  dessin: { nom: 'Le gribouillis', vote: true, reel: true, stat: null, regle: 'Chacun dessine en 25 secondes. Les autres votent pour le meilleur.' },
  patate: { nom: 'La bombe', stat: 'res', regle: 'Cite un truc de la liste, puis passe le téléphone. Ton chrono ne tourne que quand tu l’as.', avance: '4 secondes de plus' },
  gueule: { nom: 'La gueulante', stat: 'res', regle: 'Chacun son tour dans le micro. Le plus bruyant gagne. Rien n’est enregistré.', avance: '+8 au compteur' },
};
/** Icônes (24 x 24) et promesse en trois mots, pour le choix des armes. */
export const ICONES = {
  plus: ['M2 7L7 11 12 4 17 11 22 7 20 19H4Z', 'On vote'], excuse: ['M2 4H22V16H12L6 21V16H2Z', 'On vote'],
  survie: ['M12 2C6 2 3 6 3 11 3 14 5 16 7 17V21H17V17C19 16 21 14 21 11 21 6 18 2 12 2ZM8.500 9A2 2 0 1 1 8.500 13 2 2 0 1 1 8.500 9ZM15.500 9A2 2 0 1 1 15.500 13 2 2 0 1 1 15.500 9ZM12 13L13.500 16H10.500Z', 'On vote'],
  defi: ['M12 2L15 9 22 9.500 16.500 14 18.500 21.500 12 17.500 5.500 21.500 7.500 14 2 9.500 9 9Z', 'Pour de vrai'], dessin: ['M16 2L22 8 9 21 2 22 3 15Z', 'Au doigt'],
  gueule: ['M2 9H7L19 3V21L7 15H6L8 21H5L2 15ZM21 9C23 10 23 14 21 15Z', 'Au micro'], patate: ['M10 8A7 7 0 1 1 9.900 8ZM13 7L16 3 20 5 19 7 17 6 15 9Z', 'Tchatche'],
  degaine: ['M1 6H21V11H13L12 14H9L7 21H2L5 11H1Z', 'Réflexes'], baston: ['M4 9C4 7 7 7 7 9 7 6 11 6 11 8.500 11 5.500 15 5.500 15 8.500 15 6 19 6 19 9V15C19 18 17 19 16 20V22H7V19C5 17 4 16 4 13Z', 'Bluff'],
  marteau: ['M3 4H15L18 7V10H11V22H7V10H3Z', 'Vitesse'], jauge: ['M12 2A10 10 0 1 1 12 22 10 10 0 1 1 12 2ZM12 6A6 6 0 1 0 12 18 6 6 0 1 0 12 6ZM12 9.500A2.500 2.500 0 1 1 12 14.500 2.500 2.500 0 1 1 12 9.500Z', 'Précision'],
  mytho: ['M12 2C7 2 5 5 5 8H9C9 6 10 5.500 12 5.500 14 5.500 15 6.500 15 8 15 10 10 10.500 10 15H14C14 12 19 12 19 8 19 4 16 2 12 2ZM10 18H14V22H10Z', 'Vrai ou faux'],
};
/** Classe d'une carte de pote : 20 points. */
export const CLASSES = {
  equilibre: ['Polyvalent', { int: 5, force: 5, res: 5, surn: 5 }], cerveau: ['Cerveau', { int: 9, force: 3, res: 4, surn: 4 }], bourrin: ['Bourrin', { int: 2, force: 9, res: 6, surn: 3 }],
  tank: ['Tank', { int: 4, force: 5, res: 9, surn: 2 }], chelou: ['Chelou', { int: 4, force: 2, res: 5, surn: 9 }],
};
/** Alter ego : l'autre version d'un pote. [suite du nom, stats, phrase d'entrée] */
export const ALTERS = {
  bourre: ['bourré{e}', { int: 2, force: 5, res: 8, surn: 5 }, 'Je vous aime. Enfin, deux d’entre vous.'],
  rage: ['en garde à vue', { int: 2, force: 9, res: 6, surn: 3 }, 'Je dirai rien. C’était un accident.'],
  lundi: ['du lundi matin', { int: 3, force: 3, res: 9, surn: 5 }, 'Je suis là physiquement.'],
  philo: ['à 3 h du mat’', { int: 9, force: 2, res: 4, surn: 5 }, 'Je relis juste ses messages. Je vais bien.'],
  possede: ['après le divorce', { int: 4, force: 5, res: 2, surn: 9 }, 'J’ai jamais été aussi bien. J’ai pris la moto.'],
  slip: ['sur LinkedIn', { int: 3, force: 7, res: 7, surn: 3 }, 'Perdre ce duel m’a beaucoup appris sur le management.'],
};
export const PHRASES = ['J’ai dit à ma mère que c’était un stage.', 'Mon avocat m’a déconseillé de venir.', 'Je connais personne ici, et ça m’arrange.', 'J’ai déjà perdu pire que toi.', 'Je suis venu{e} pour l’ambiance. Je suis déçu{e}.', 'Si je gagne, vous m’invitez la prochaine fois ?', 'J’ai pas d’amis, j’ai des témoins.', 'Personne ne sait que je suis là. Personne n’a demandé.', 'Je me bats pour mes enfants. J’en ai pas.', 'Mon psy a dit d’essayer un sport.', 'J’ai rien à perdre, on vérifie chaque mois.', 'On m’attend nulle part. Prends ton temps.', 'Je viens de sortir. De quoi, ça vous regarde pas.', 'J’ai mis un caleçon propre au cas où l’hôpital.', 'Je fais ça pour un ami qui m’a dit de pas venir.', 'J’ai rêvé que je gagnais. Je pleurais quand même.', 'Mon ex regarde, normalement.', 'Je suis assuré depuis ce matin.'].map((x) => x.replace(/\{e\}/g, '·e'));

export const CHAOS = {
  inverse: ['Le monde à l’envers', 'Celui qui gagne le vote perd une vie. Comme dans la vraie vie.'],
  double: ['Double peine', 'Chaque manche perdue coûte 2 vies.'],
  vampire: ['Héritage', 'Le gagnant d’une manche récupère une vie. Ça s’arrête à la manche 5.'],
  subite: ['Mort subite', 'Une seule vie chacun. Comme tout le monde.'],
  bourre: ['Tournée générale', 'L’écran tangue, et qui perd une manche boit un coup. De l’eau, ça marche.'],
};
export const POUVOIRS = {
  coriace: ['Peau dure', 'Une vie de plus.'], star: ['Chouchou du jury', '+1 voix à chaque vote.'], brute: ['Main lourde', 'Ses coups enlèvent 2 vies.'],
  vampire: ['Vampire', 'Récupère une vie par manche gagnée, jusqu’à la manche 4.'], ressuscite: ['Increvable', 'Revient d’entre les morts une fois.'], chaos: ['Fout la merde', 'Chaque duel est un duel Chaos.'],
};
/** La tour : [personnage, pouvoir, phrase d'entrée] */
export const TOUR = [
  ['mozart', null, 'Je compose, tu décomposes.'],
  ['neron', 'chaos', 'Ça sent le brûlé, non ?'],
  ['matahari', 'vampire', 'Raconte-moi tout. Je ne répéterai rien.'],
  ['cleopatre', 'star', 'À genoux. Voilà, c’est mieux.'],
  ['casanova', 'star', 'Le jury ? Je les connais tous. Très bien.'],
  ['victoria', 'coriace', 'Nous ne sommes pas amusée.'],
  ['barbenoire', 'brute', 'J’ai la barbe en feu. C’est toi qui transpires.'],
  ['henri8', 'coriace', 'J’ai eu six femmes. Devine comment ça finit.'],
  ['gengis', 'brute', 'J’ai conquis plus grand que toi avant le petit-déj.'],
  ['raspoutine', 'ressuscite', 'On a déjà essayé de me tuer. Plusieurs fois.'],
];
export const COUPS = { mandale: ['Mandale', 'bas'], bas: ['Coup bas', 'garde'], garde: ['Garde', 'mandale'] }; // nom, ce que ça bat

// situation | réponses
export const EXCUSES = `
Tu éclates de rire pendant l’enterrement. L’excuse ?|J’ai repensé à lui vivant.|Désolé, c’est nerveux. Et le costume.|Il me doit 200 balles.|C’est pas le bon enterrement.|Vous avez vu le diaporama ?
La police te demande ce que tu faisais hier soir. L’excuse ?|Pourquoi, vous avez trouvé quoi ?|J’étais avec la victime. Enfin, un ami.|Je dormais. Demandez à personne.|C’est quoi, la bonne réponse ?|Avant ou après minuit ?
On te trouve dans le lit de ton ex. Il n’est pas là. L’excuse ?|J’ai gardé un double.|Je récupère un pull.|C’est encore mon côté.|On a jamais dit que c’était officiel.|Je pars dès qu’il pleure.
Tu as oublié ton gosse sur une aire d’autoroute. L’excuse ?|Il voulait de l’indépendance.|Il m’en reste un.|Il a mon numéro.|Je croyais que c’était celui des voisins.|Le trajet était très calme, merci.
Ton nude est parti sur le groupe de la copropriété. L’excuse ?|Point trois de l’ordre du jour.|C’était pour le syndic.|Vous vouliez plus de transparence.|Qui a répondu « ok » ?|Je vends l’appart, du coup.
Tu dors pendant qu’on t’annonce une rupture. L’excuse ?|Je pensais que c’était un résumé.|J’étais déjà en deuil.|Réveille-moi pour la garde.|T’as dit « court ».|J’avais lu tes messages, je connais la fin.
Ta famille découvre ton deuxième foyer. L’excuse ?|Lequel, le deuxième ?|C’est eux, la famille test.|Je voulais vous comparer.|Bon, au moins Noël sera simple.|J’ai le sens du partage.
Tu as liké une photo de ton ex. De 2014. À 3 h du matin. L’excuse ?|J’enquête.|Mon avocat m’a demandé des preuves.|Je vérifiais qui a vieilli.|C’est le nouveau que je regardais.|Je vais bien. Demandez pas.
Tu poses un jour pour la mort de ta grand-mère. La quatrième fois. L’excuse ?|Elle s’accroche.|On est une famille recomposée.|Cette fois, c’est la bonne.|Vous voulez voir le corps ?|Elle est là, elle vous passe le bonjour.
On trouve une pelle et une bâche dans ton coffre. L’excuse ?|Je jardine. La nuit.|C’est vendu par lot.|Vous cherchez qui, exactement ?|C’était déjà là quand il est mort.|J’ai une vie associative.
Ton historique s’affiche en réunion. L’excuse ?|C’est pour un ami. Il est mort.|On avait dit « partage d’écran ».|C’est l’ordi du service.|Vous aussi, ça vous a surpris ?|Bon. Des questions ?
Tu as mis « haha » sous un avis de décès. L’excuse ?|J’avais pas lu la fin.|Il aurait mis pareil.|Mon pouce ne fait pas son deuil.|J’ai cru que c’était une promo.|Attendez, il est vraiment mort ?
Tu arrives bourré à la garde partagée. L’excuse ?|C’est pas mon week-end.|C’est le petit qui conduit.|J’ai fêté le jugement.|J’ai pris un taxi, moi, au moins.|Notez-le, l’avocate adore.
Ton patron te voit en photo à la plage pendant ton arrêt maladie. L’excuse ?|Le médecin a dit « repos ».|C’est une vieille photo de demain.|Je suis malade ici aussi.|Vous me suivez depuis longtemps ?|C’est mon jumeau. Il est mieux payé.
Tu demandes l’heure pendant la minute de silence. L’excuse ?|Elle dure plus d’une minute.|J’ai un autre mort à 15 h.|Je chronomètre, c’est du respect.|Vous aussi, vous y pensiez.|Il a toujours aimé que ça avance.
Tu as dit « toi aussi » au médecin qui t’annonce six mois. L’excuse ?|C’est par politesse.|Il avait pas bonne mine.|Il a ri, lui.|On verra qui rigole.|J’ai pas écouté, c’était long.
On te surprend à renifler le pull d’un collègue. L’excuse ?|Je voulais savoir s’il va bien.|C’est la même lessive que mon ex.|Je me rapproche de l’équipe.|Vous l’avez pas vu depuis quand, vous ?|C’est le mien, maintenant.
Le détecteur de mensonges s’affole à ton prénom. L’excuse ?|Je suis en construction.|C’est mon nom de scène.|Question suivante.|On m’a jamais posé la question.|J’ai plusieurs dossiers ouverts.
Tu as vendu le chien de ton coloc sur Leboncoin. L’excuse ?|Il a cinq étoiles, le chien.|Je t’avais dit que j’étais à découvert.|L’acheteur t’aime bien.|C’était lui ou la console.|Techniquement, il t’a quitté.
Tu tombes sur ton psy en boîte. Il pleure. L’excuse ?|C’est pas moi, cette fois.|Je lui ai raconté ma semaine.|Il voulait mon avis.|C’est 70 euros, pour lui aussi.|On s’en reparle jeudi.
On t’entend dire du mal du marié au micro ouvert. L’excuse ?|C’était mon discours.|Je m’échauffais.|Dites-le-lui avant la mairie, alors.|J’ai pas cité de nom. Si ?|Tout le monde hochait la tête.
Tu te fais prendre à parler seul depuis vingt minutes. L’excuse ?|C’est les seuls qui répondent.|J’étais en appel. Avec moi.|Je prépare mon procès.|On était d’accord, pourtant.|Ne le dites pas à l’autre.
Tu demandes le divorce pendant le discours des mariés. Tu es le marié. L’excuse ?|J’ai écouté le discours.|Il y avait un micro, j’en ai profité.|On garde le buffet, hein.|Mieux vaut avant le dessert.|J’ai lu les conditions générales.
Tu ris au nez de quelqu’un qui te dit « je t’aime ». L’excuse ?|J’ai cru à une caméra cachée.|C’est la première fois, je connais pas la règle.|Pardon. Tu peux la refaire ?|J’ai un rire de détresse.|On était pas en train de se quitter ?
Tu arrives au baptême avec une couronne mortuaire. L’excuse ?|Le fleuriste faisait un lot.|Ça servira.|J’ai pas lu le carton jusqu’au bout.|Je suis en avance.|C’est les mêmes invités, en général.
La caméra du voisin t’a filmé dans sa poubelle. L’excuse ?|Je vérifie qu’il trie.|Il jette des trucs bien.|C’est ma lettre, elle est encore collée.|Il m’a pas répondu par message.|C’est pas moi. C’est lui, plus jeune.
Ton fils demande pourquoi il s’appelle comme ton ex. L’excuse ?|C’est une coïncidence, Jessica.|Ta mère sait pas, on garde ça.|C’était un beau prénom, et une belle époque.|J’avais déjà le tatouage.|Pose-moi la question à 18 ans.
Tu as noté tes potes sur 10, le fichier a fuité. L’excuse ?|C’est sur 20.|C’était provisoire.|J’ai arrondi au-dessus.|Vous avez vu ma note à moi ?|Le deuxième onglet est pire.
Tu t’es endormi pendant l’accouchement. L’excuse ?|J’ai eu une journée, moi aussi.|On m’a dit de respirer, j’ai respiré.|Je gardais des forces pour les photos.|C’était long, comme intro.|J’ai raté quoi ?
Ton ex rentre de vacances. Tu vis chez lui depuis. L’excuse ?|Je finissais la série.|J’arrose les plantes. Il y en a pas.|J’ai pas vu l’heure. Ni le trimestre.|C’est toi qui es en visite.|Je paye en présence.
Tu as gardé l’argent de la cagnotte du collègue mort. L’excuse ?|Il aurait dit « garde ».|Les frais de dossier, c’est énorme.|J’ai acheté un truc en sa mémoire. Une télé.|Personne n’avait dit pour qui.|Je suis très touché aussi.
Tu fais semblant de pas reconnaître ta mère dans la rue. L’excuse ?|J’étais avec des gens.|Elle fait pareil.|J’ai cru que c’était toi, mais en mieux.|Je t’ai liké, ça compte.|Je suis en vacances.
Le serrurier t’ouvre. C’est pas chez toi. L’excuse ?|Je trouvais la déco bizarre.|Au point où on en est.|Chut, ils dorment.|C’est un projet.|Vous prenez la carte ?
Tu as répondu « ok » à un message de rupture de quatre pages. L’excuse ?|J’ai mis un point, d’habitude.|J’étais au volant.|C’était un « ok » très triste.|J’attends la version audio.|Il y avait une question ?
`.trim().split('\n').map((l) => { const [t, ...r] = l.split('|'); return { t, r }; });

// question | fin ({G} gagne, {P} perd)
export const SURVIES = `
Crash en montagne, plus rien à manger. Qui rentre ?|{G} : a pris du poids. {P} : était, selon {G}, « un peu sec ».
L’avion tombe, un seul parachute. Qui saute avec ?|{G} : a dit « je te revaudrai ça ». {P} : attend toujours.
Un tueur dans la maison. Qui s’en sort ?|{P} : a crié « y a quelqu’un ? ». {G} : avait fermé à clé derrière {P}.
Le radeau ne tient qu’une personne. Qui reste ?|{G} : a organisé un vote à deux. {P} : a perdu, un contre un.
Garde à vue, chacun dans une pièce. Qui sort libre ?|{G} : a balancé avant qu’on s’assoie. {P} : protégeait {G}.
La machine qui te maintient en vie est sur une multiprise. Qui tient ?|{G} : a fait le plein de batterie. {P} : quelqu’un avait 4 %.
Réunion de famille, le testament est lu. Qui ressort gagnant ?|{G} : la maison. {P} : « ma collection de cuillères, et mon pardon ».
Une secte recrute. Qui en revient ?|{G} : la dirige. {P} : a donné sa voiture et son prénom.
Dîner avec les deux ex et la nouvelle personne. Qui survit ?|{G} : a commandé un dessert. {P} : les trois ont créé un groupe.
Prise d’otages, on libère quelqu’un. Qui sort ?|{G} : le ravisseur en pouvait plus. {P} : a sympathisé. Trop.
Apocalypse. Qui tient le plus longtemps ?|{G} : n’a rien remarqué avant mardi. {P} : est sorti pour filmer.
Île déserte, un an. Qu’est-ce qu’on retrouve ?|{G} : bronze. {P} : une chaussure, et des versions différentes.
Un seul respirateur, deux patients. Qui l’a ?|{G} : a de la famille dans le service. {P} : a reçu une carte signée par l’équipe.
Procès en direct à la télé. Qui est acquitté ?|{G} : a pleuré au bon moment. {P} : a demandé où était la caméra.
Un ours. Qui rentre au camp ?|{G} : court pas vite, juste plus vite que {P}. {P} : confirme.
Une semaine sans téléphone. Qui tient ?|{G} : personne l’appelait. {P} : a parlé à la bouilloire dès le lundi.
Enterrés vivants, une heure d’air. Qui remonte ?|{G} : a demandé à {P} de se taire. {P} : s’est tu.
Pandémie. Qui passe entre les gouttes ?|{G} : évitait déjà tout le monde. {P} : a voulu faire une dernière soirée.
La maison brûle. Qui en ressort bien ?|{G} : assuré depuis hier, quelle chance. {P} : est retourné chercher son chargeur.
Interrogés par la mafia. Qui repart ?|{G} : a un poste, maintenant. {P} : fait partie du nouveau parking.
Perdus en forêt. Qui retrouve la route ?|{G} : est arrivé seul et a mis du temps à le signaler. {P} : on a gardé une chaise.
L’IA décide qui est utile. Qui reste ?|{G} : lui dit « merci » depuis le début. {P} : converti en batterie.
Un clown sous le lit. Qui dort quand même ?|{G} : lui a donné un oreiller. {P} : dort chez ses parents, à vie.
Le virus transforme les gens en version honnête d’eux-mêmes. Qui garde ses potes ?|{G} : n’a vu aucune différence. {P} : a parlé à table.
Interrogatoire de dix heures. Qui craque ?|{G} : a fait pleurer l’inspecteur sur son enfance. {P} : a avoué un truc de 2009.
Escape game, la porte est vraiment bloquée. Qui sort ?|{G} : a quitté l’équipe dès le premier cadenas. {P} : est devenu un indice.
Votre bus tombe du pont. Qui remonte ?|{G} : descendait à l’arrêt d’avant. {P} : avait validé son ticket, au moins.
Le jugement dernier. Qui passe ?|{G} : connaissait quelqu’un à l’entrée. {P} : on lui a projeté son historique.
Réunion d’anciens élèves. Qui en sort intact ?|{G} : personne se souvient de rien, coup de bol. {P} : tout le monde se souvient.
Un vampire. Qui tient jusqu’au matin ?|{G} : trop d’antidépresseurs, il a recraché. {P} : l’a invité à entrer, par politesse.
Une nuit à la morgue. Qui la passe tranquille ?|{G} : meilleure ambiance qu’au bureau. {P} : on l’a rangé avec les autres.
Le dernier hélico décolle. Qui est dedans ?|{G} : a dit « il arrive, attendez pas ». {P} : faisait demi-tour pour aider.
Un an dans une station spatiale à deux. Qui rentre ?|{G} : a coché « incident technique ». {P} : en orbite, mais apaisé.
Le tueur laisse le choix. Qui repart ?|{G} : a proposé {P} avant la fin de la phrase. {P} : allait se proposer, par gentillesse.
`.trim().split('\n').map((l) => { const [t, f] = l.split('|'); return { t, f }; });

// v ou f | affirmation | explication
export const MYTHOS = `
v|Les wombats font des crottes en forme de cube.|Vrai. C’est leur intestin qui les moule comme ça.
v|L’hippopotame étale sa merde en agitant la queue.|Vrai. Il marque son territoire, façon ventilateur.
v|« Testicule » vient d’un mot latin qui veut aussi dire « témoin ».|Vrai. « Testis » avait les deux sens.
v|Les Romains lavaient leur linge avec de l’urine.|Vrai. L’ammoniac enlève le gras.
v|Un empereur romain a créé une taxe sur l’urine.|Vrai. Vespasien. On lui doit « l’argent n’a pas d’odeur ».
v|Le homard pisse par la tête.|Vrai. Ses orifices sont à la base des antennes.
v|Le papillon goûte avec ses pattes.|Vrai. Il marche dans son assiette pour savoir si c’est bon.
v|Le paresseux descend de son arbre environ une fois par semaine pour chier.|Vrai. Un vrai rendez-vous.
v|L’étoile de mer peut sortir son estomac pour manger.|Vrai. Elle digère dehors, puis elle range.
v|Louis XIV recevait des gens assis sur sa chaise percée.|Vrai. Un honneur, paraît-il.
v|Le pénis du canard est en tire-bouchon.|Vrai. Et la femelle a l’équipement qui tourne dans l’autre sens.
v|Un humain pète en général plus de dix fois par jour.|Vrai. Autour de quinze fois. Même mamie.
v|Le koala a des empreintes digitales très proches des nôtres.|Vrai. Au microscope, on peut se tromper.
v|Des astronautes ont vu flotter un étron dans leur capsule.|Vrai. Apollo 10, en 1969. Personne n’a avoué.
v|Londres a connu un été appelé « la Grande Puanteur ».|Vrai. En 1858, la Tamise servait d’égout.
v|Henri VIII avait un homme chargé de l’assister aux toilettes.|Vrai. Et le poste était très convoité.
v|En 1518, des habitants de Strasbourg ont dansé pendant des jours sans pouvoir s’arrêter.|Vrai. On ne sait toujours pas vraiment pourquoi.
v|Un pape mort a été déterré pour passer au tribunal.|Vrai. Formose, en 897. Il a perdu.
v|L’Australie a envoyé l’armée contre des émeus.|Vrai. En 1932. Les émeus ont gagné.
v|Le méthane des vaches sort surtout par leurs rots, pas par leurs pets.|Vrai. Presque tout sort par devant.
v|Un bébé a plus d’os qu’un adulte.|Vrai. Beaucoup se soudent en grandissant.
v|Un homme a gagné sa vie en pétant sur la scène du Moulin Rouge.|Vrai. Joseph Pujol, dit le Pétomane.
v|Un président français est mort à l’Élysée après un moment avec sa maîtresse.|Vrai. Félix Faure, en 1899.
v|On raconte qu’Attila est mort d’un saignement de nez après ses noces.|Vrai. C’est le récit de l’historien Priscus.
v|Un roi de France est mort après s’être cogné la tête contre une porte.|Vrai. Charles VIII, en 1498.
v|Les requins existaient avant les arbres.|Vrai. D’au moins plusieurs dizaines de millions d’années.
v|Pour un botaniste, la banane est une baie, mais pas la fraise.|Vrai. La fraise nous ment depuis toujours.
v|Un poulet a vécu un an et demi sans tête.|Vrai. Mike, aux États-Unis, dans les années 1940.
f|Napoléon était minuscule pour son époque.|Faux. Environ 1,69 m, une taille normale.
f|Les Vikings portaient des casques à cornes au combat.|Faux. L’image vient surtout du XIXe siècle.
f|On avale huit araignées par an en dormant.|Faux. Aucune étude ne le montre. Dors tranquille.
f|On voit la Grande Muraille de Chine à l’œil nu depuis la Lune.|Faux. Trop étroite, beaucoup trop loin.
f|Le poisson rouge oublie tout au bout de trois secondes.|Faux. Il retient des choses pendant des mois.
f|On n’utilise que 10 % de notre cerveau.|Faux. On utilise tout. Même toi.
f|Se raser fait repousser les poils plus épais.|Faux. C’est juste le bout coupé qui pique.
f|Le taureau fonce parce que la cape est rouge.|Faux. C’est le mouvement qui l’énerve.
f|Einstein était nul en maths à l’école.|Faux. Il était très en avance.
f|L’autruche met la tête dans le sable quand elle a peur.|Faux. Elle court, ou elle cogne.
f|Les ongles continuent de pousser après la mort.|Faux. C’est la peau qui se rétracte.
f|Chaque goût a sa zone sur la langue.|Faux. On sent tous les goûts partout.
f|Les chauves-souris sont aveugles.|Faux. Elles voient, et parfois très bien.
f|Faire craquer ses doigts donne de l’arthrose.|Faux. Aucun lien trouvé. Ça énerve juste tout le monde.
f|L’urine est totalement stérile.|Faux. Elle contient des bactéries. Repose ce verre.
f|Les Romains avaient des « vomitoriums » pour vomir entre deux plats.|Faux. C’étaient les couloirs de sortie des théâtres.
f|Les lemmings se suicident en sautant des falaises.|Faux. Un film de 1958 a truqué la scène.
f|Avalé, un chewing-gum reste sept ans dans le ventre.|Faux. Il ressort en quelques jours, comme le reste.
`.trim().split('\n').map((l) => { const [v, t, e] = l.split('|'); return { v: v === 'v', t, e }; });

export const DEFIS = `Le premier qui rit a perdu. Trente secondes, les yeux dans les yeux.
Faites l’éloge funèbre de l’autre. Il écoute.
Annoncez à l’autre que son chat est mort. Le pire tact gagne.
Tournez votre vidéo d’excuses d’influenceur. Soupir obligatoire.
Larguez l’autre avec le ton d’un service client.
Témoignez contre l’autre, de dos, voix grave.
Jouez le voisin au 20 h : « quelqu’un de très discret ».
Vendez votre formation pour devenir riche en dormant.
Faites un post LinkedIn sur la pire chose qui vous est arrivée.
Défendez l’autre au tribunal. Il doit finir en prison.
Annoncez un plan social avec le sourire.
Imitez un joueur de la soirée. Il a le droit de porter plainte.
Commentez la vie de l’autre comme un documentaire animalier.
Racontez votre pire honte. La pire gagne.
Lisez votre dernier message reçu comme une demande de rançon.
Chantez « Joyeux anniversaire » à quelqu’un que personne n’a appelé.
Expliquez votre métier. Le jury doit avoir envie de pleurer.
Croisez votre ex, qui va mieux que vous. Sans parler.
Vantez-vous d’un truc dont personne ne devrait se vanter.
Le compliment qui fait le plus de mal à la personne en face.
Présentez votre dernière année comme une bande-annonce de film triste.
Faites semblant d’aller bien. Le moins crédible gagne.
Appelez vos parents pour leur dire ce que vous avez fait. En mime.
Votre pire phrase d’accroche. Celle qui finit en main courante gagne.
Lisez les droits de l’autre. Puis ses torts.
Prononcez les derniers mots d’une appli de rencontre.
Annoncez que vous êtes enceint d’un inconnu. Dans un pot de départ.
Jouez le médecin qui a oublié le nom du patient. Et le reste.
Lisez le testament de l’autre. Il laisse beaucoup de dettes.
Faites la voix off de la reconstitution. L’autre mime.
Vendez votre pire ex comme un appartement.
Dites « je suis pas énervé » de la façon la plus inquiétante.
Présentez l’autre à vos parents. Vous avez honte.
Faites le discours du pote bourré qui sait des choses.
Répondez à un entretien d’embauche avec une honnêteté totale.
Faites l’hôtesse qui annonce que le pilote est parti.`.split('\n');

export const DESSINS = `Ta vie sentimentale
L’adversaire dans dix ans
La dernière photo avant le drame
Ton patron quand tu poses des congés
L’enterrement, vu par le mort
Le portrait-robot de l’adversaire
Un clown en garde à vue
Le psy de l’adversaire
Un divorce
Le profil Tinder de la mort
La famille parfaite, juste avant
Ce qu’il y a dans la cave
Un CDI
Ton ex qui va mieux
L’avocat commis d’office
Le banquier qui voit ton compte
Un anniversaire où personne n’est venu
L’adversaire à son procès
Noël chez les gens divorcés
Un lundi
La chose que tu regrettes
Le fantôme d’un forfait salle de sport
Un chat qui sait tout
Dieu qui lit tes messages
Le groupe sans toi
Un clown à un enterrement
Le doudou qui a tout vu
Une réunion qui aurait pu être un silence
L’adversaire avant le café
Un couple qui tient pour le chien
La photo de permis de l’adversaire
Un anniversaire surprise raté
Le moment où tout a basculé
Un fantôme en arrêt maladie
Ta retraite
Une licorne en CDD`.split('\n');
export const PATATES = `Des phrases qu’on dit au lit et à un enterrement
Des red flags
Des raisons d’être recherché par la police
Des excuses pour ne pas venir ce soir
Des façons nulles de mourir
Des choses à ne pas dire à la barre
Des trucs qui coûtent plus cher qu’un gosse
Des mensonges qu’on met sur un CV
Des façons polies de dire « ta gueule »
Des choses à ne pas chercher sur Google au boulot
Des raisons de se faire larguer
Des trucs qu’on trouve chez un tueur en série
Des phrases d’ex toxique
Des trucs à ne pas dire au premier rendez-vous
Des objets qui pourraient servir d’arme
Des choses à dire à quelqu’un qu’on a oublié
Des trucs pour lesquels t’aurais dû t’excuser
Des métiers de quelqu’un qui va te décevoir
Des trucs qu’on efface avant de prêter son téléphone
Des noms de groupe WhatsApp gênants
Des signes que ton couple est mort
Des choses à ne pas crier dans un avion
Des dernières volontés débiles
Des trucs qu’on fait quand on est seul
Des épisodes de « Faites entrer l’accusé »
Des choses qu’on ne dit pas à sa mère
Des cadeaux qui veulent dire « je m’en fous »
Des trucs qui finissent en dépôt de plainte
Des trucs à crier à un mariage pour l’arrêter
Des surnoms qu’on donne à son ex
Des motifs de divorce
Des choses qu’on dit avant une bêtise
Des titres de podcast insupportable
Des trucs qu’on trouve dans une cave verrouillée
Des phrases de patron qui va te virer
Des raisons de changer de pays ce soir
Des derniers mots ridicules
Des compliments qui n’en sont pas`.split('\n');
export const GUEULES = `Crie comme si t’avais vu ton relevé de compte.
Engueule quelqu’un qui a mis « vu ».
Hurle ta démission.
Fais le témoin qui a « rien vu, mais tout entendu ».
Crie le prénom de ton ex. Comme un avertissement.
Rire de méchant qui vient de toucher l’héritage.
Crie « c’est pas ce que tu crois ».
Pleure plus fort que la famille.
Fais l’alarme de quelqu’un qui avait pourtant prévenu.
Réponds enfin à ta belle-famille.
Crie « objection » sans savoir pourquoi.
Annonce ton célibat à tout l’immeuble.
Crie comme quelqu’un qui a dit « ça va » toute l’année.
Le cri de la dernière personne en vie.
Crie « j’accepte » comme si c’était un piège.
Fais le cri du gars qui a envoyé le message à la mauvaise personne.
Appelle au secours, mais sans déranger.
Hurle ton code de carte. Un faux, réfléchis.
Annonce la mort du Wi-Fi à la famille.`.split('\n');
export const LEURRES = ['TARTE !', 'TIROIR !', 'TIRELIRE !', 'TITI !', 'TIBIA !', 'TRIPE !', 'PIRE !', 'TIREZ-VOUS !', 'TIÈDE !', 'CIRE !', 'TIRAMISU !', 'SATIRE !'];
/** Missions secrètes : à réussir en douce pendant la soirée. */
export const MISSIONS = `Fais dire « je suis désolé » à quelqu’un qui n’a rien fait.
Fais-toi servir à boire sans le demander.
Fais croire à quelqu’un qu’on parlait de lui.
Place « comme disait mon avocat » dans une phrase.
Obtiens un câlin. Dis « merci, j’en avais besoin ». Rien de plus.
Fais dire « c’est pas moi » à quelqu’un.
Fais avouer à quelqu’un un message auquel il n’a jamais répondu.
Soupire trois fois jusqu’à ce qu’on te demande si ça va. Réponds « laisse ».
Demande à quelqu’un s’il a perdu du poids, l’air inquiet.
Appelle quelqu’un par un mauvais prénom trois fois sans te faire griller.
Fais lever deux personnes en même temps.
Garde un objet qui n’est pas à toi jusqu’à la fin de la soirée.
Parle de quelqu’un au passé pendant qu’il est là.
Lance un applaudissement général.
Fais regarder l’heure à quelqu’un.
Dis « je préfère pas en parler » sans qu’on t’ait rien demandé.
Présente tes condoléances à quelqu’un, sans expliquer.
Fais répéter la même phrase trois fois à quelqu’un.
Fais avouer un truc gênant à quelqu’un.
Fais regarder le plafond à trois personnes.
Prends une photo de groupe sans prévenir une personne qu’elle n’est pas dessus.
Commence une phrase par « sans jugement » et juge.
Remercie quelqu’un « pour l’autre fois », sans jamais préciser.
Fais dire « pourquoi tu me regardes comme ça ? » à quelqu’un.
Dis « on en parle après » à quelqu’un. N’en reparle jamais.
Fais trinquer tout le monde à quelqu’un qui n’existe pas.
Demande à quelqu’un « t’as pas eu mon message ? ». Il n’y a pas de message.
Raconte une anecdote de quelqu’un d’autre comme si c’était la tienne.
Félicite quelqu’un pour un truc qu’il n’a pas fait.`.split('\n');
/** Flash info : défi éclair pour toute la table. [consigne, pièces] */
export const COURSES = [
  ['Le dernier à lever les mains en l’air, comme à une descente de police, perd 1 pièce.', -1], ['Le premier à montrer un message laissé en « vu » gagne 2 pièces.', 2],
  ['Le dernier à pointer celui qui finira seul perd 1 pièce.', -1], ['Le premier à sortir une vieille photo honteuse de lui gagne 2 pièces.', 2],
  ['Le dernier à s’allonger, mains croisées comme au funérarium, perd 1 pièce.', -1], ['Le premier à faire un compliment sans avoir l’air de mentir gagne 2 pièces.', 2],
  ['Le dernier à regarder son téléphone pour éviter la conversation perd 1 pièce.', -1], ['Le premier à annoncer son nombre de mails non lus gagne 2 pièces.', 2],
  ['Le dernier à faire semblant de pleurer perd 1 pièce.', -1], ['Le premier à quitter la pièce sans dire au revoir gagne 2 pièces.', 2],
  ['Le dernier à désigner un coupable perd 1 pièce.', -1], ['Le premier à dire le prénom d’un ex de quelqu’un ici gagne 2 pièces.', 2],
  ['Le dernier à se cacher derrière quelqu’un perd 1 pièce.', -1], ['Le premier à avouer un truc, n’importe quoi, gagne 2 pièces.', 2],
];

export const GAGES = {
  gentil: `Parle de toi au passé jusqu’à la prochaine partie.
Fais ton propre éloge funèbre. Trente secondes, avec de l’émotion.
Fais une critique une étoile de cette soirée, à voix haute.
Présente tes excuses au groupe. Tu sais pourquoi.
Donne la météo de ta vie sentimentale.
Chaque fois qu’on te parle, réponds d’abord « sans mon avocat ? ». Dix minutes.
Fais un discours de remerciements pour un prix que tu n’as pas eu.
Lis ton dernier message envoyé comme au journal de 20 h.
Tu ne dis plus « oui » ni « non » pendant cinq minutes.
Commente tout ce que tu fais avec une voix de documentaire. Cinq minutes.
Raconte ta journée comme si tu témoignais sous protection.
Termine toutes tes phrases par « Votre Honneur ». Dix minutes.
Demande la permission de t’asseoir jusqu’à la prochaine partie.`.split('\n'),
  crade: `Montre la pire photo de toi dans ton téléphone.
Lis à voix haute ta dernière recherche internet. Ou avoue pire.
Laisse le groupe écrire ta bio Tinder. Tu la lis à voix haute.
Révèle ton temps d’écran. Tout le monde a le droit de se taire.
Raconte la dernière fois où tu as pleuré. Avec les détails gênants.
Laisse le groupe te coiffer. Tu gardes ça une heure.
Sens la chaussette d’un volontaire et décris-la comme un grand vin.
Dis combien tu as sur ton compte. Ou fais dix pompes de pauvre.
Raconte le pire mensonge de ton CV.
Chaque joueur te dit un défaut. Tu réponds seulement « c’est noté ».
Montre la dernière photo que tu as prise. Assume.
Avoue un truc que tu as fait et mis sur le dos d’un autre.
Lis la dernière dispute de ton téléphone. En jouant les deux rôles.
Donne le nom de la personne ici à qui tu ne prêterais pas 20 euros.
Montre la dernière photo de toi que tu as supprimée. Oui, la corbeille.`.split('\n'),
  chaud: `Raconte ton pire râteau, sans rien cacher.
Donne une note sur dix à ta vie sexuelle. Le groupe peut demander un justificatif.
Lis ton dernier message envoyé avec une voix sensuelle.
Avoue ton crush le plus honteux.
Raconte ton pire moment au lit. Sans donner de nom.
Dis qui ici ferait le pire ex. Argumente.
Laisse le groupe résumer ta vie amoureuse en un titre de film.
Raconte la rupture où c’était clairement ta faute.
Révèle la chose la plus bizarre qui t’a déjà excité.
Fais une déclaration d’amour au frigo. Il a plus de répondant que tes ex.
Dis à quel ex tu répondrais encore ce soir. Initiales acceptées.
Envoie « Tu me manques » à un contact choisi par le groupe. Tu as le droit de refuser et d’avouer un secret.
Raconte le pire mensonge que tu as dit à un premier rendez-vous.
Décris ton dernier date comme un rapport de police.
Imite ta pire tête au lit. Une seconde, pas plus, on dîne.`.split('\n'),
};
