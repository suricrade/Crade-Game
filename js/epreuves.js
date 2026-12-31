// Contenu des épreuves. Pour en ajouter : une ligne de plus, À LA FIN de chaque liste.
export const EPREUVES = {
  plus: { nom: 'Le plus…', vote: true, stat: null, regle: 'Votez pour la carte qui correspond le mieux.' },
  excuse: { nom: 'L’excuse', vote: true, reel: true, stat: 'int', regle: 'Chaque carte se justifie. Votez pour la meilleure excuse.' },
  survie: { nom: 'La survie', vote: true, stat: 'res', regle: 'Votez pour la carte qui s’en sort.' },
  defi: { nom: 'En vrai', vote: true, reel: true, stat: null, regle: 'Les deux joueurs le font pour de vrai. Les autres votent, ou vous vous mettez d’accord.' },
  baston: { nom: 'La baston', stat: 'force', regle: 'Choisis ton coup en secret.', avance: 'gagne les égalités' },
  marteau: { nom: 'La branlée', stat: 'force', regle: 'Tape l’écran le plus vite possible.', avance: 'part avec de l’avance' },
  jauge: { nom: 'Pile au milieu', stat: 'int', regle: 'Arrête le curseur le plus près du centre.', avance: 'curseur plus lent' },
  mytho: { nom: 'Le mytho', stat: 'int', regle: 'Vrai ou faux ? Répondez tous les deux. Si vous avez tous les deux bon, le plus rapide gagne.', avance: '2 secondes de moins au chrono' },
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
  bourre: ['bourré{e}', { int: 2, force: 5, res: 8, surn: 5 }, 'J’suis pas bourré{e}, c’est vous qui penchez.'],
  rage: ['en rage', { int: 2, force: 9, res: 6, surn: 3 }, 'Qui a touché à mon assiette ?'],
  lundi: ['du lundi matin', { int: 3, force: 3, res: 9, surn: 5 }, 'Me parlez pas. Me regardez pas.'],
  philo: ['à 3 h du mat’', { int: 9, force: 2, res: 4, surn: 5 }, 'Et si le kebab, c’était nous ?'],
  possede: ['possédé{e}', { int: 4, force: 5, res: 2, surn: 9 }, 'Je sens une présence. C’est la raclette.'],
  slip: ['en slip', { int: 3, force: 7, res: 7, surn: 3 }, 'J’ai rien à cacher. Enfin presque.'],
};
export const PHRASES = ['Je suis pas là pour trier des lentilles.', 'Appelez vos mamans.', 'J’ai pas dormi, j’ai pas mangé, j’ai la dalle.', 'Range tes dents, j’arrive.', 'On m’a dit qu’il y avait des chips.', 'C’est moi le boss final.', 'Je vais te plier comme une chaise de camping.', 'Ce soir, c’est toi le dessert.', 'J’ai prévenu ta famille.', 'Même mon ombre a peur.', 'Tu sens ça ? C’est ta défaite.', 'Je fais ça pour l’amour du sale.'];

export const CHAOS = {
  inverse: ['Le monde à l’envers', 'Celui qui gagne le vote perd une vie. Cherchez pas.'],
  double: ['Double claque', 'Chaque manche perdue coûte 2 vies.'],
  vampire: ['Vampires', 'Le gagnant d’une manche récupère une vie. Ça s’arrête à la manche 5.'],
  subite: ['Mort subite', 'Une seule vie chacun. Ça va piquer.'],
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
  ['barbenoire', 'brute', 'J’ai la barbe en feu et toi tu trembles.'],
  ['henri8', 'coriace', 'J’ai eu six femmes. Devine comment ça finit.'],
  ['gengis', 'brute', 'J’ai conquis plus grand que toi avant le petit-déj.'],
  ['raspoutine', 'ressuscite', 'On a déjà essayé de me tuer. Plusieurs fois.'],
];
export const COUPS = { mandale: ['Mandale', 'bas'], bas: ['Coup bas', 'garde'], garde: ['Garde', 'mandale'] }; // nom, ce que ça bat

// situation | réponses
export const EXCUSES = `
Chopé à poil au rayon surgelés. L’excuse ?|J’avais chaud.|C’est mon enterrement de vie de garçon. Tout seul.|Je compare avec les saucisses.|On m’a dit « venez comme vous êtes ».|C’est vous qui êtes trop habillés.
Un prout monstrueux dans l’ascenseur. L’excuse ?|C’est la ventilation.|J’ai marqué mon territoire.|C’était ça ou exploser.|Vous en voulez un autre ?|C’est du bio.
La police trouve un cochon dans ta voiture. L’excuse ?|C’est mon avocat.|Il conduit mieux que moi.|On s’aime, laissez-nous.|C’est un chien, il a juste un problème.|Je croyais que c’était mon cousin.
Pris à renifler les chaussures des invités. L’excuse ?|Je suis sommelier.|Je cherchais la moins pire.|C’est culturel, chez moi.|Quelqu’un ici a marché dans du bonheur.|J’ai faim.
Ta belle-mère te trouve dans son lit. L’excuse ?|Je testais le matelas.|Il est encore tiède, merci.|C’est pas ce que vous espérez.|Je cherche mes clés. Depuis hier.|Poussez-vous, vous ronflez.
Trois heures de retard au mariage. Le tien. L’excuse ?|J’hésitais.|Y avait une promo sur les merguez.|J’ai eu un caca compliqué.|On avait dit lequel, de samedi ?|Je suis là, c’est déjà énorme.
Le gâteau d’anniversaire a disparu, t’as du chocolat partout. L’excuse ?|C’est pas du chocolat.|Je l’ai protégé des guêpes.|Le gosse avait qu’à se lever plus tôt.|Quel gâteau ?|J’ai goûté, il était empoisonné. De rien.
Tu as liké une photo de 2014 de ton ex à 3 h du matin. L’excuse ?|Mon chat a pris le contrôle.|J’archive.|C’est mon pouce qui est amoureux.|J’étais bourré de bonnes intentions.|Je faisais un sondage.
T’as vomi dans le sac à main de la cheffe. L’excuse ?|Je voulais personnaliser.|C’était le contenant le plus proche.|Vous aviez dit « lâchez-vous ».|C’est une métaphore de l’entreprise.|Il est mieux comme ça.
On te retrouve endormi dans la niche du voisin. L’excuse ?|Le chien m’a invité.|Le loyer est imbattable.|C’est plus propre que chez moi.|Je fais une retraite spirituelle.|Ouaf.
Ton téléphone sonne en plein enterrement : c’est la danse des canards. L’excuse ?|Il aurait adoré.|C’est pour l’ambiance, on se fait chier.|C’est le mort qui appelle.|Debout tout le monde !|C’était ça ou du zouk.
Tu t’es fait tatouer « Je taime » sur le front. L’excuse ?|L’apostrophe était en supplément.|C’est du vieux français.|C’est pour quelqu’un qui sait pas lire non plus.|On voit que ça avec une frange ?|J’étais au camping.
Le dentiste trouve un poil dans tes dents. L’excuse ?|C’est de la barbe à papa.|C’est un souvenir.|J’ai un chat très affectueux.|Laissez-le, il est de la famille.|Vous voulez vraiment savoir ?
T’as bouché les toilettes de tes beaux-parents. L’excuse ?|C’était comme ça en arrivant.|Faut baptiser la maison.|J’ai laissé un peu de moi.|C’est votre blanquette, pas moi.|Appelez un prêtre.
Tu te présentes au boulot en peignoir. L’excuse ?|Le télétravail m’a changé.|C’est vendredi quelque part.|J’ai rien dessous, donc on va faire court.|C’est un kimono.|Je démissionne avec classe.
La douane trouve 40 camemberts dans ta valise. L’excuse ?|Usage personnel.|C’est mon parfum.|Je pars six jours, j’ai prévu large.|C’est pas à moi, je le tiens pour un ami.|Vous voulez goûter ou vous voulez parler ?
T’as fini torse nu sur la table du mariage. L’excuse ?|On m’a dit « fais comme chez toi ».|La chemise était en location.|C’est le DJ, il me parle.|Quelqu’un devait le faire.|Regardez mes tétons, pas mes erreurs.
Le prof te surprend à copier sur le cancre. L’excuse ?|Je voulais voir la concurrence.|C’est de la solidarité.|On est nuls, mais à deux.|Je corrigeais.|Il écrit gros.
On te trouve en train de lécher la vitre d’un kebab fermé. L’excuse ?|Il m’a manqué.|Je goûte avant d’acheter.|C’est une grève de la faim, à l’envers.|Appelez le patron, c’est une urgence.|On s’était dit minuit.
Tu as envoyé la photo de tes fesses au groupe familial. L’excuse ?|Mamie avait demandé des nouvelles.|C’est un lever de lune.|Filtre raté.|Devinez à qui elles ressemblent ?|Joyeuses fêtes.
Ton chien porte tes sous-vêtements. L’excuse ?|Ils lui vont mieux.|Il a froid aux couilles.|On partage tout.|Il part en week-end.|C’est lui qui a commencé.
T’es resté coincé dans un manège pour enfants. L’excuse ?|J’avais encore des tickets.|L’hélico, c’est mon rêve.|C’est le gosse qui a triché.|Je paye mes impôts, je tourne.|Envoyez du beurre.
`.trim().split('\n').map((l) => { const [t, ...r] = l.split('|'); return { t, r }; });

// question | fin ({G} gagne, {P} perd)
export const SURVIES = `
Coincés neuf heures dans un ascenseur. Qui bouffe l’autre ?|{P} : finit en barquette, sans couverts. {G} : reprend du genou.
Attaque de zombies au Super U. Qui s’en sort ?|{P} : a fini au rayon yaourts. {G} : ressort avec des promos.
Île déserte, une seule noix de coco. Qui la garde ?|{G} : boit à la paille. {P} : parle à un crabe depuis mardi.
Un taureau lâché dans le salon. Qui reste debout ?|{P} : fait corps avec la télé. {G} : à cheval dessus, avec les rideaux.
L’avion tombe, un seul parachute. Qui saute avec ?|{G} : atterrit dans une piscine. {P} : a pris le sac de couchage.
Un ours entre dans la tente. Qui ressort ?|{P} : a dit « bon toutou ». {G} : dort maintenant avec l’ours.
Une soirée chez les échangistes, par erreur. Qui gère ?|{G} : tient le vestiaire et l’ambiance. {P} : se planque dans le frigo.
La raclette de l’extrême : 4 kilos par personne. Qui finit ?|{G} : demande s’il reste des patates. {P} : transpire du reblochon.
Le bateau coule. Qui monte sur la porte ?|{G} : au sec, en position étoile de mer. {P} : « Y avait de la place pour deux ! »
Repas de Noël avec tonton raciste. Qui survit ?|{G} : a planqué son sonotone. {P} : pleure dans la bûche.
Perdus en forêt avec une boussole cassée. Qui rentre ?|{G} : a suivi l’odeur du kebab. {P} : vit avec des sangliers.
Un requin dans la piscine municipale. Qui sort entier ?|{P} : ressort en plusieurs fois. {G} : avait pissé dans l’eau, le requin a fui.
Contrôle surprise des impôts. Qui s’en tire ?|{G} : a fait pleurer l’inspecteur. {P} : vend un rein sur Leboncoin.
Tempête de neige, il faut se réchauffer tout nus. Qui propose en premier ?|{G} : était déjà à poil. {P} : préfère la mort.
Festival, trois jours, une seule toilette. Qui tient ?|{G} : une constipation de compétition. {P} : la tente s’en souvient.
Un fantôme hante la maison. Qui le fait fuir ?|{G} : a juste enlevé ses chaussettes. {P} : a pissé dans les rideaux.
Enlevés par des extraterrestres. Qui revient ?|{G} : de retour pour mauvaise odeur. {P} : le voyage continue. En profondeur.
Un combat contre cent canards. Qui gagne ?|{G} : en a fait du magret pour douze. {P} : vit dans la mare, sous leurs ordres.
Coincés au péage sans un rond. Qui passe ?|{G} : a payé en charme. {P} : y travaille maintenant.
La fin du monde dans dix minutes. Qui en profite le mieux ?|{G} : trois bières et un tour de magie. {P} : sur messagerie avec la banque.
Un karaoké devant la mafia. Qui repart vivant ?|{G} : a fait chialer le parrain. {P} : a massacré Céline, et inversement.
Une chèvre a avalé les clés. Qui les récupère ?|{G} : bras jusqu’au coude, aucun regret. {P} : vit maintenant chez la chèvre.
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
Le meilleur cri de cochon.
Imitez un joueur de la soirée. Le plus ressemblant gagne.
Tenez sur un pied, les yeux fermés. Le premier qui tombe perd.
Draguez la chaise la plus proche. Le plus convaincant gagne.
La plus belle danse sans musique. Quinze secondes.
Votre meilleure tête de quelqu’un qui a une grosse envie.
Racontez votre pire honte. La pire gagne.
La grimace la plus moche. Trois, deux, un.
Bras de fer. Tout le monde regarde.
Imitez un bébé qui découvre le citron.
Vendez votre chaussette au groupe. Le meilleur vendeur gagne.
Le compliment le plus gênant à la personne en face.
Chantez « Joyeux anniversaire » comme si c’était une menace.
Le rire le plus con.
Mimez votre dernier passage aux toilettes. Sans détails.
Le plus de pompes en vingt secondes.
Imitez le prout parfait. À la bouche, hein.
Inventez un slogan pour l’autre joueur.
Faites deviner un film en mimant. Le premier trouvé gagne.
Parlez comme un GPS en colère pendant quinze secondes.
Le meilleur slow avec un objet de la pièce.
Votre pire phrase d’accroche. La plus nulle gagne.
Défilez comme un mannequin qui a mal au ventre.
Le premier qui cligne des yeux a perdu.
Expliquez votre métier comme si c’était illégal.`.split('\n');

export const DESSINS = `Un caniche en colère
Le cul d’un babouin
Ta belle-mère au réveil
Un pigeon bourré
La raclette du siècle
Un prout
L’adversaire en légume
Le pire tatouage du monde
Un cheval vu de derrière
Dracula aux toilettes
Une merguez heureuse
Ton patron en string
Un chat qui juge
Le slip de Napoléon
Un accident de trottinette
Une licorne au chômage
Tonton à la plage
Un hamster haltérophile
La gastro
Un canard mafieux
L’amour, avec un kebab
Un bébé très moche
Une vache dans l’espace
La gueule de bois
Shrek en vacances
Un poil dans la soupe`.split('\n');
export const PATATES = `Des trucs qu’on trouve dans un slip
Des mots pour dire « pipi »
Des excuses pour ne pas aller au boulot
Des trucs qui puent
Des fromages
Des insultes sans gros mots
Des prénoms de beauf
Des choses à ne pas dire à un enterrement
Des trucs qu’on fait aux toilettes
Des mots pour dire « bourré »
Des cadeaux de merde
Des raisons de se faire larguer
Des trucs mous
Des animaux moches
Des choses qu’on cache à sa mère
Des trucs qu’on trouve sous un canapé
Des chansons de fin de mariage
Des mots pour dire « seins »
Des choses qui collent
Des métiers qu’on ne fait pas nu
Des trucs qui se mangent avec les doigts
Des phrases de drague pourries
Des marques de bière
Des bruits du corps
Des trucs trop petits
Des choses interdites dans un avion
Des mots pour dire « fesses »
Des trucs qu’on regrette le lendemain`.split('\n');
export const GUEULES = `Crie comme si t’avais marché sur un Lego.
Le plus gros rot. Ou son imitation.
Hurle le nom d’un fromage.
Fais la chèvre. En colère.
Le cri de Tarzan, version gastro.
Annonce un but à la 90e minute.
Engueule ton chien imaginaire.
Fais l’ambulance.
Ton meilleur orgasme de théâtre. Faut que ça porte.
Appelle ton pote à l’autre bout du camping.
Chante une note. La plus haute.
Le démarrage d’une vieille mobylette.
Imite un coq qui a mal dormi.
Crie « À TABLE ! » comme mamie.`.split('\n');
export const LEURRES = ['TARTE !', 'TIROIR !', 'TIRELIRE !', 'TITI !', 'TIBIA !', 'TRIPE !', 'PIRE !', 'TIREZ-VOUS !', 'TIÈDE !', 'CIRE !', 'TIRAMISU !', 'SATIRE !'];
/** Missions secrètes : à réussir en douce pendant la soirée. */
export const MISSIONS = `Fais dire « fromage » à quelqu’un.
Fais-toi servir à boire sans le demander.
Fais croire à quelqu’un qu’il a un truc entre les dents.
Place le mot « brouette » dans une phrase, l’air de rien.
Obtiens un câlin.
Fais bâiller quelqu’un.
Fais chanter quelqu’un, même trois mots.
Échange ta place avec quelqu’un.
Fais rire quelqu’un sans dire un mot.
Appelle quelqu’un par un mauvais prénom trois fois sans te faire griller.
Fais lever deux personnes en même temps.
Récupère un objet qui n’est pas à toi et garde-le jusqu’à la fin.
Fais parler quelqu’un de son ex.
Lance un applaudissement général.
Fais dire « j’ai chaud » ou « j’ai froid » à quelqu’un.
Convaincs quelqu’un de sentir ton verre.
Copie les gestes de ton voisin pendant une manche entière.
Fais répéter la même phrase trois fois à quelqu’un.
Fais avouer un truc gênant à quelqu’un.
Fais regarder le plafond à trois personnes.
Glisse « comme disait mon proctologue » dans la conversation.
Fais goûter un mélange bizarre mais mangeable à quelqu’un.`.split('\n');
/** Flash info : défi éclair pour toute la table. [consigne, pièces] */
export const COURSES = [
  ['Le dernier à toucher du bois perd 1 pièce.', -1], ['Le premier à ramener une fourchette gagne 2 pièces.', 2], ['Le dernier, un doigt sur le nez, perd 1 pièce.', -1],
  ['Le premier à enlever une chaussette gagne 2 pièces.', 2], ['Le dernier debout perd 1 pièce.', -1], ['Le premier qui montre un truc rouge gagne 2 pièces.', 2],
  ['Le dernier à faire la poule perd 1 pièce.', -1], ['Le premier qui fait rire quelqu’un gagne 2 pièces.', 2], ['Le dernier à lever les deux pieds du sol perd 1 pièce.', -1],
  ['Le premier à trouver une pièce de monnaie en gagne 2 ici.', 2],
];

export const GAGES = {
  gentil: `Parle avec un accent jusqu’à la prochaine partie.
Fais un compliment sincère à chaque joueur.
Imite une poule pendant vingt secondes.
Tu es serveur : une tournée d’eau pour tout le monde.
Raconte une blague. Si personne ne rit, une deuxième.
Chante le refrain choisi par le groupe.
Fais dix squats en criant « merci chef ».
Garde un objet en équilibre sur la tête pendant deux minutes.
Tu ne dis plus « oui » ni « non » pendant cinq minutes.
Parle de toi à la troisième personne jusqu’à la prochaine partie.`.split('\n'),
  crade: `Sens la chaussette de ton voisin et décris-la comme un grand vin.
Mange une cuillère de ce que le groupe a mélangé. Du mangeable, bande de fous.
Mets tes chaussettes sur tes mains jusqu’à la prochaine partie.
Raconte ta pire histoire de toilettes.
Fais un bruit de prout chaque fois que quelqu’un dit ton prénom. Dix minutes.
Lèche ton coude. Ou essaie jusqu’à ce qu’on en ait marre.
Laisse le groupe te coiffer. Tu gardes ça une heure.
Renifle l’aisselle d’un volontaire et mets une note sur dix.
Mange un truc sans les mains.
Montre la photo la plus moche de ton téléphone.
Décris ton pire vomi comme une recette de cuisine.
Enfile ton haut à l’envers jusqu’à la fin de la soirée.`.split('\n'),
  chaud: `Raconte ton pire râteau, sans rien cacher.
Donne une note de 1 à 10 à ta vie sexuelle. Justifie.
Fais une déclaration d’amour enflammée à la personne à ta gauche.
Danse collé-serré avec un volontaire. Ou avec le frigo.
Lis ton dernier message envoyé avec une voix sensuelle.
Avoue ton crush le plus honteux.
Fais un défilé très sexy. Habillé, on n’a rien demandé.
Raconte ton pire moment au lit. Sans donner de nom.
Dis qui ici ferait le meilleur ex. Et le pire.
Mime ta technique de drague sur un coussin.
Révèle la chose la plus bizarre qui t’a déjà excité.
Envoie « Tu me manques » à un contact choisi par le groupe. Tu as le droit de refuser et d’avouer un secret.`.split('\n'),
};
