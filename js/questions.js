// Les questions du vote : « Qui pourrait… ? », « Qui est capable de… ? », « Qui est le plus… ? » (voir intitule dans textes.js).
// Une ligne = 'thème | stat | sens | texte'.
//   stat : int (intelligence), force, res (résistance), surn (pouvoir surnaturel) ; départage les égalités.
//   sens : + la stat la plus haute l'emporte, - la plus basse.
//   thème : guide le vote des bots.
// Ton : humour noir, sec, factuel. On rit de la situation ou du pote, jamais d'une origine, d'une orientation ou d'un handicap.
// L'identifiant est le numéro de ligne : ajoute les nouvelles À LA FIN.
const LISTE = `
prison|int|+|susceptible d’avoir son épisode de « Faites entrer l’accusé »
prison|int|+|susceptible de participer aux recherches en sachant où est le corps
prison|int|-|susceptible de demander un avocat avant qu’on l’accuse
prison|surn|+|susceptible d’inspirer un « c’était quelqu’un de discret » aux voisins
prison|int|+|capable de retrouver le corps un peu trop vite
prison|int|-|susceptible de faire une story en garde à vue
prison|res|+|susceptible de se faire plus d’amis en prison que dehors
prison|int|-|susceptible de liker son propre avis de recherche
prison|force|+|susceptible de dire « ça a dégénéré » au tribunal
prison|int|+|capable de plaider la légitime défense contre un livreur
prison|int|+|susceptible d’avoir un double des clés de chez toi
prison|int|+|susceptible de chercher « durée garde à vue » par curiosité
prison|int|+|capable de monter une secte et de la revendre
prison|surn|+|susceptible d’avoir une pièce fermée à clé dans son appart
prison|res|+|capable de dormir comme un bébé après avoir tout avoué
traitre|int|+|susceptible de te trahir pour un code promo
traitre|int|+|susceptible de pleurer à ton enterrement et de partir avec ta télé
traitre|int|+|capable de faire un beau discours sur toi en t’ayant oublié
traitre|int|+|susceptible de coucher avec ton ex et de t’en parler comme d’un service
traitre|int|+|capable de te dénoncer sans qu’on lui demande rien
traitre|int|+|susceptible d’avoir un groupe sans toi, avec tout le monde ici
traitre|int|+|susceptible de lire ton message et d’attendre quatre jours
traitre|int|+|susceptible de demander ta place de parking pendant que t’es dans le coma
traitre|int|+|capable de te débrancher pour charger son téléphone
traitre|res|-|susceptible de raconter ton secret en disant « dis pas que c’est moi »
traitre|int|+|susceptible de t’inviter à son mariage pour l’enveloppe
traitre|int|+|susceptible de dire « je le sentais pas » après ton arrestation
traitre|int|+|susceptible de vendre une interview après ta disparition
fragile|res|-|susceptible de finir seul un 24 décembre, par choix des autres
fragile|res|-|susceptible de pleurer en regardant ses photos d’avant
fragile|res|-|susceptible de demander « on est potes, nous ? »
fragile|res|-|susceptible de se faire quitter par son psy
fragile|res|-|susceptible de se faire larguer dans un parking de Decathlon
fragile|res|-|susceptible d’être « la personne qui connaît personne » à son anniversaire
fragile|res|-|susceptible de répondre « toi aussi » à un « joyeux anniversaire »
fragile|res|-|susceptible de dire « ça va » avec la voix de quelqu’un qu’il faut appeler
fragile|res|-|susceptible de fondre en larmes parce qu’un serveur a été gentil
fragile|res|-|susceptible d’applaudir son propre anniversaire, par solidarité
fragile|force|-|susceptible de perdre une bagarre et une amitié en même temps
fragile|res|-|susceptible d’avoir déjà parlé vingt minutes à un répondeur
collant|res|+|susceptible de connaître l’adresse du nouveau de son ex
collant|surn|+|susceptible de garder la brosse à dents de son ex
collant|res|+|susceptible de voir « vu » et d’envoyer un deuxième message
collant|res|+|susceptible de se pointer avec des fleurs malgré l’ordonnance du juge
collant|int|+|susceptible de passer « par hasard » devant chez son ex, à 80 bornes
collant|int|-|susceptible de prénommer son gosse au premier rendez-vous
collant|surn|+|susceptible de dire « tu peux pas me quitter, on a un Netflix »
collant|res|+|susceptible de rester ami avec la mère de son ex, surtout elle
collant|res|+|susceptible de faire un PowerPoint pour récupérer son ex
lit|int|-|susceptible de demander une note sur dix après l’amour
lit|res|-|susceptible de s’excuser pendant, après, et le lendemain
lit|int|-|susceptible de crier son propre prénom
lit|res|-|susceptible d’avoir laissé un avis négatif malgré lui
lit|int|-|susceptible de dire « merci à vous » après l’amour
lit|int|-|susceptible de lancer un podcast pendant l’amour
lit|surn|+|susceptible de mettre les voisins en arrêt maladie
lit|res|-|susceptible d’être décrit comme « gentil » par tous ses ex
lit|int|-|convaincu que ses ex en parlent encore
chaud|int|-|susceptible d’envoyer un nude au groupe du travail
chaud|int|+|susceptible de draguer à un enterrement
chaud|force|+|susceptible de ramener quelqu’un et de demander son prénom à l’avocat
chaud|surn|+|susceptible d’avoir un historique qui finirait en audience à huis clos
chaud|int|-|susceptible de matcher avec sa cousine et de réfléchir
chaud|int|+|susceptible de dire « je suis pas en couple » à son conjoint
chaud|int|-|susceptible de tomber amoureux de quelqu’un qui a juste dit bonjour
chaud|res|+|susceptible d’avoir un tableau Excel de ses conquêtes, à trois lignes
con|int|-|susceptible de mourir en faisant un selfie
con|int|-|susceptible de finir en exemple dans une formation sécurité
con|int|-|susceptible d’avoir une mort que la famille préfère pas raconter
con|int|-|susceptible de donner son code de carte par politesse
con|int|-|susceptible d’investir son livret A dans la crypto d’un inconnu
con|int|-|susceptible de payer 900 euros une formation pour devenir riche
con|int|-|susceptible de demander son chemin à ChatGPT dans un couloir
con|int|-|susceptible de se faire arnaquer deux fois par la même personne
con|int|-|susceptible de rater son permis en tant que passager
con|int|-|susceptible de tomber dans une secte à cause du buffet
con|int|-|susceptible de croire une vidéo avec une voix robot
con|int|-|susceptible de demander au mort s’il va mieux
con|res|-|susceptible de recevoir un Darwin Award à titre posthume
con|int|-|susceptible de dire « enchanté » à quelqu’un pour la sixième fois
ego|int|+|susceptible d’annoncer un décès en commençant par « moi, perso »
ego|int|+|susceptible de poster « fin d’une belle aventure » après un licenciement pour vol
ego|int|+|susceptible de faire un post LinkedIn sur la mort de son chien
ego|surn|+|susceptible de se prendre pour le personnage principal à ton enterrement
ego|int|+|susceptible de parler de son « parcours » à 23 ans
ego|int|+|susceptible de dire « je suis trop honnête » pour justifier d’être une merde
ego|int|+|susceptible de devenir dictateur et de garder les mêmes potes
ego|force|+|susceptible de se citer dans une dispute
ego|int|+|susceptible de lancer un podcast que personne n’a demandé
ego|int|+|susceptible de faire des excuses où c’est ta faute
ego|int|-|susceptible de dire « les gens sont jaloux » alors que non
ego|int|+|susceptible de corriger l’orthographe d’une lettre d’adieu
mytho|int|+|susceptible d’avoir tué trois fois la même grand-mère pour un jour de congé
mytho|int|+|susceptible de s’inventer un deuil pour pas venir ce soir
mytho|int|+|susceptible de dire « j’ai un truc » alors que son truc, c’est son lit
mytho|int|+|susceptible d’avoir deux familles et d’en décevoir deux
mytho|int|+|susceptible de mentir à son psy pour lui plaire
mytho|int|-|susceptible de dire « je connais du monde » en ne connaissant que vous
mytho|int|+|susceptible de raconter ton histoire comme si c’était la sienne, devant toi
mytho|int|+|susceptible d’avoir écrit « bilingue » et de le regretter en entretien
mytho|int|+|susceptible de faire semblant d’avoir vu ton message pendant deux ans
mytho|int|-|persuadé d’avoir « failli mourir » à chaque rhume
radin|int|+|susceptible de demander un Lydia pour une couronne mortuaire
radin|int|+|susceptible de venir à un enterrement pour le repas
radin|int|+|susceptible de choisir le cercueil d’expo, moins vingt pour cent
radin|int|+|susceptible de rompre le 13 février
radin|int|+|susceptible de réclamer trois euros à quelqu’un en soins intensifs
radin|int|+|susceptible de diviser l’addition au nombre de frites
radin|res|+|susceptible d’attendre l’héritage à voix haute
radin|int|+|susceptible d’utiliser le Netflix d’un mort
beauf|int|-|susceptible de dire « on peut plus rien dire » pendant deux heures
beauf|int|-|susceptible de filmer un accident à la verticale, avec commentaires
beauf|int|-|susceptible de demander « et sinon, ça paye ? » à une veuve
beauf|force|+|susceptible de régler ça dehors et de perdre
beauf|int|-|susceptible de mettre un smiley qui rit sous un avis de décès
beauf|int|-|susceptible d’avoir une théorie sur tout, et un casier
beauf|int|-|susceptible de donner son avis sur une grossesse
beauf|force|+|susceptible de gâcher un mariage dès la mairie
fete|res|+|susceptible de disparaître trois jours et de revenir avec un bracelet d’hôpital
fete|int|-|susceptible d’appeler son ex, puis le nouveau, puis la mère
fete|res|-|susceptible de dormir dans l’ambulance de quelqu’un d’autre
fete|int|-|susceptible de demander un after à la police
fete|int|-|susceptible de pleurer aux toilettes avec quelqu’un dont il ignore le nom
fete|res|-|susceptible d’être « la raison pour laquelle on invite plus de monde »
fete|int|-|susceptible de faire un discours et de détruire une famille
fete|res|+|susceptible de connaître les urgentistes par leur prénom
survie|int|+|capable de te manger dès le premier jour, au cas où
survie|int|-|susceptible de mourir avant le générique dans un film d’horreur
survie|int|+|susceptible de survivre à tout le monde, juste pour faire chier
survie|res|+|susceptible d’enterrer tous les gens de cette pièce
survie|int|+|susceptible de proposer le tirage au sort et de tricher
survie|int|-|susceptible de suivre le bruit bizarre en disant « y a quelqu’un ? »
survie|res|-|susceptible de survivre au crash et de mourir en sortant
survie|res|+|susceptible de regretter le confinement
crade|res|-|susceptible d’être retrouvé grâce à l’odeur
crade|int|-|susceptible d’avoir une vaisselle qui intéresse les archéologues
crade|res|+|susceptible de vivre avec une bouteille jaune à côté de l’ordi
crade|int|-|susceptible de laisser une chambre d’hôtel sous scellés
crade|res|+|capable de manger la part du mort
crade|int|-|susceptible d’avoir des draps qui tiennent debout
bizarre|surn|+|susceptible de regarder les gens dormir, pour vérifier
bizarre|surn|+|susceptible de rire au mauvais moment d’un enterrement
bizarre|surn|+|susceptible de connaître beaucoup trop bien les forêts du coin
bizarre|int|+|susceptible de s’y connaître bizarrement en chaux vive
bizarre|surn|+|susceptible de dire « le sang, ça part à l’eau froide » trop vite
bizarre|surn|+|susceptible d’avoir une collection qu’il faut pas voir
bizarre|int|+|susceptible d’écouter du true crime pour prendre des notes
bizarre|surn|+|susceptible de manger seul en face d’une chaise habillée
bizarre|int|+|susceptible de garder tes messages « au cas où »
con|int|-|perdu dans la vie
traitre|int|+|faux cul
bizarre|surn|+|flippant quand la lumière s’éteint
ego|res|-|mauvais perdant
prison|force|+|proche du fait divers
fragile|res|-|proche de craquer
collant|surn|+|flippant en ex
chaud|force|+|dangereux pour un couple stable
fete|res|+|proche de la cure
mytho|int|+|fort pour faire semblant de bosser
prison|int|+|susceptible de demander « c’est filmé ? » avant de répondre
prison|int|-|susceptible de laisser un avis Google sur la scène de crime
prison|int|+|susceptible d’avoir préparé sa phrase pour les journalistes
prison|force|+|susceptible de dire « il est tombé » quatre fois
prison|int|-|susceptible de confondre l’indic avec un pote
prison|int|+|susceptible d’avoir un alibi pour un truc que personne n’a encore trouvé
traitre|int|+|susceptible de t’aider à déménager pour repérer
traitre|int|+|susceptible de mettre « RIP » en story avant de prévenir ta famille
traitre|int|+|susceptible de dire « on verra » pour te sauver la vie
traitre|int|+|susceptible de garder une capture d’écran de 2017 pour le bon moment
traitre|int|+|susceptible de dire « moi j’ai rien dit » avant qu’on demande
traitre|int|+|susceptible de se marier avec ton ex et de te demander d’être témoin
traitre|int|+|susceptible de récupérer ton chien, tes potes et ta mère
fragile|res|-|susceptible de demander à une IA si elle l’aime bien
fragile|res|-|susceptible de se faire ghoster par son propre notaire
fragile|res|-|susceptible de dire « c’est rien » avec le regard d’un chien d’autoroute
fragile|res|-|susceptible de réserver pour deux et de manger pour trois
fragile|res|-|susceptible d’avoir préparé son discours pour un mariage où on l’a pas invité
fragile|res|-|susceptible de recevoir un « bon courage » de son horoscope
fragile|res|-|susceptible de remercier son ravisseur pour l’écoute
collant|res|+|susceptible d’apprendre la rupture par la nouvelle
collant|surn|+|susceptible de regarder si son ex est en ligne pendant un accouchement
collant|int|-|susceptible de dire « nous » au bout de deux heures
collant|res|+|susceptible de liker toutes les photos jusqu’au baptême
collant|int|+|susceptible de changer de boulot pour croiser quelqu’un à la machine à café
lit|res|-|susceptible de s’entendre dire « t’inquiète, c’est la fatigue » un dimanche matin
lit|int|-|susceptible de demander si c’est bon, puis si c’est fini
lit|surn|+|susceptible de regarder dans les yeux beaucoup trop longtemps
lit|res|-|susceptible de prévenir « dans deux minutes » et d’avoir déjà terminé
lit|int|-|susceptible de parler de sa mère au pire moment
chaud|int|+|susceptible de sortir de thérapie de couple avec la psy
chaud|int|-|susceptible de draguer son avocat pendant l’audience
chaud|int|-|susceptible de dire « je cherche rien de sérieux » à son propre mariage
chaud|force|+|susceptible de se faire bannir d’une appli par la modération humaine
con|int|-|susceptible de poser pour la photo de son propre avis de recherche
con|int|-|susceptible de rappeler l’arnaqueur parce que ça a coupé
con|int|-|susceptible de demander un remboursement à la secte
con|int|-|susceptible de se faire tatouer un prénom le mardi et larguer le jeudi
con|int|-|susceptible d’appeler le numéro d’urgence pour demander l’heure
con|int|-|susceptible de confondre le plan d’évacuation avec le menu
con|int|-|susceptible de signer un contrat « pour faire plaisir »
ego|int|+|susceptible de demander qui était là, à son propre enterrement
ego|int|+|susceptible de se présenter par son nombre d’abonnés, soit 212
ego|int|+|susceptible d’appeler ça « une pause » alors que c’est un licenciement
ego|int|+|susceptible de faire une minute de silence sur lui-même
ego|int|+|susceptible de quitter une soirée pour voir si on le remarque
ego|int|-|susceptible d’écrire une autobiographie de neuf pages, dont deux de photos
mytho|int|+|susceptible de dire « je suis presque là » depuis sa baignoire
mytho|int|+|susceptible de citer un ami mort qui répond encore aux messages
mytho|int|+|susceptible de dire « j’ai arrêté » avec le truc à la main
mytho|int|+|susceptible d’avoir un CV classé au rayon fiction
radin|int|+|susceptible de demander un acompte pour donner un rein
radin|int|+|susceptible de revendre la bague avant la réponse
radin|int|+|susceptible de proposer un covoiturage au corbillard
radin|int|+|susceptible de t’offrir ton propre pull pour Noël
beauf|int|-|susceptible de dire « elle est bien conservée » devant un cercueil
beauf|int|-|susceptible de donner des conseils de couple entre deux divorces
beauf|force|+|susceptible de se faire exclure d’un groupe de voisins en une matinée
fete|int|-|susceptible de se réveiller marié, propriétaire ou recherché
fete|res|-|susceptible de demander pardon à une plante verte
fete|int|-|susceptible d’apprendre sa soirée dans le journal local
fete|res|+|susceptible de rentrer avec les chaussures de quelqu’un, et pas la personne
survie|int|+|susceptible de cacher la dernière barre de céréales et de prier avec vous
survie|int|-|susceptible de mourir de soif à côté du robinet
survie|int|+|susceptible de rejoindre les zombies pour l’ambiance
bizarre|surn|+|susceptible de dire « belle peau » à un inconnu, sans contexte
bizarre|int|+|susceptible de connaître l’odeur d’un grenier fermé depuis 1998
bizarre|surn|+|susceptible d’être sur toutes les photos des années 1900
crade|res|+|susceptible de considérer la douche comme une opinion
crade|int|-|susceptible d’avoir un frigo classé scène de crime
`;
export const QUESTIONS = LISTE.trim().split('\n').map((l, id) => {
  const [theme, stat, sens, texte] = l.split('|');
  return { id, theme, stat, sens: sens === '-' ? -1 : 1, texte };
});
