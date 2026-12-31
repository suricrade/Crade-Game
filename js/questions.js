// Les questions : « Lequel des deux est le plus… ? »
// Une ligne = 'thème | stat | sens | texte'.
//   stat : int (intelligence), force, res (résistance), surn (pouvoir surnaturel) ; départage les égalités.
//   sens : + la stat la plus haute l'emporte, - la plus basse (ex. : le plus con = le moins d'intelligence).
//   thème : guide le vote des bots.
// L'identifiant est le numéro de ligne : ajoute les nouvelles À LA FIN.
// Plus tard, on pourra associer une animation à chaque identifiant.
const LISTE = `
crade|force|+|dégueulasse
radin|int|+|radin
prison|force|+|susceptible de finir en prison
lit|res|-|nul au lit
collant|res|+|collant
traitre|int|+|capable de vendre sa mère
con|int|-|con
fragile|res|-|susceptible de pleurer en soirée
beauf|int|-|beauf
mytho|int|+|mytho
survie|res|+|susceptible de survivre à l’apocalypse
chaud|force|+|chaud du cul
crade|res|+|capable de remettre un slip sale
crade|surn|+|capable de tuer quelqu’un avec un pet
crade|res|-|susceptible de boucher les toilettes chez des inconnus
crade|int|-|susceptible de pisser sous la douche des autres
crade|res|+|capable de manger un truc tombé par terre dans le métro
crade|force|+|poilu du cul
crade|res|-|susceptible de vomir dans un taxi
crade|int|-|susceptible de sentir ses doigts après s’être gratté
radin|int|+|susceptible de disparaître au moment de l’addition
radin|int|+|capable de réclamer 40 centimes
radin|res|+|susceptible de réutiliser un préservatif
radin|int|-|capable d’offrir un cadeau qu’on lui a offert
prison|int|+|susceptible de monter une secte
prison|force|+|capable de cacher un cadavre
prison|int|+|capable de frauder les impôts en dormant bien
prison|int|-|susceptible de se faire arrêter à poil
prison|force|+|dangereux avec une perceuse
lit|res|-|rapide au lit
lit|int|-|susceptible de s’endormir pendant l’amour
lit|surn|+|bruyant au lit
lit|int|-|susceptible de se tromper de prénom au lit
lit|int|-|convaincu à tort d’être un bon coup
collant|res|+|susceptible d’envoyer 47 messages sans réponse
collant|surn|+|flippant en ex
collant|int|-|susceptible de dire « je t’aime » au premier rendez-vous
collant|res|+|impossible à virer d’une soirée
traitre|int|+|susceptible de coucher avec l’ex de son meilleur pote
traitre|int|+|capable de balancer ses potes pour une pizza
traitre|int|+|sournois
traitre|res|-|incapable de garder un secret
traitre|surn|+|susceptible de pactiser avec le diable
con|int|-|susceptible de mourir d’une façon ridicule
con|int|-|capable de se coincer la tête dans une barrière
con|int|-|susceptible de croire que la Terre est plate
con|int|-|susceptible de perdre contre un pigeon
con|int|-|susceptible de se blesser avec une cuillère
con|int|-|perdu dans la vie
fragile|res|-|douillet
fragile|res|-|susceptible de pleurer devant une pub
fragile|res|-|susceptible d’appeler sa mère au secours
fragile|res|-|insupportable avec un rhume
fragile|force|-|susceptible de fuir devant une araignée
fragile|res|-|rancunier
beauf|force|+|susceptible de finir torse nu au mariage
beauf|int|-|susceptible de porter des claquettes-chaussettes à un enterrement
beauf|force|+|insupportable au camping
beauf|int|-|susceptible de se faire tatouer une faute d’orthographe
beauf|force|+|dangereux à un karaoké
beauf|int|-|lourd en boîte
mytho|int|+|susceptible de s’inventer une maladie pour éviter un repas
mytho|int|+|capable de mentir sur la taille de son sexe
mytho|int|+|susceptible de dire « j’arrive » alors qu’il est sous la douche
mytho|int|-|persuadé d’être une star
mytho|int|+|fort pour faire semblant de bosser
survie|force|+|capable de manger ses potes pour survivre
survie|force|+|capable de tuer un ours à mains nues
survie|res|+|increvable
survie|res|+|capable de tenir une semaine sans se plaindre
survie|int|+|capable de survivre à un repas de famille
survie|surn|+|susceptible de revenir hanter ses potes
chaud|force|+|susceptible de finir dans une partouze par erreur
chaud|res|+|susceptible d’avoir déjà tout essayé
chaud|int|+|dangereux sur une appli de rencontre
chaud|force|+|susceptible de se déshabiller après deux verres
chaud|surn|+|capable d’exciter un mur
chaud|int|-|susceptible d’envoyer un nude au mauvais contact
ego|int|+|insupportable quand il a raison
ego|force|+|amoureux de lui-même
ego|int|+|persuadé d’être plus malin que tout le monde
ego|surn|+|susceptible de se prendre pour Dieu
ego|int|+|susceptible de devenir dictateur
ego|res|-|mauvais perdant
fete|res|+|dangereux après trois verres
fete|res|-|bourré avec une seule bière
fete|force|+|susceptible de casser un truc en dansant
fete|res|+|susceptible de finir la soirée dans un fossé
fete|int|-|susceptible de se réveiller dans une autre ville
fete|surn|+|susceptible d’invoquer un démon en soirée
bizarre|surn|+|chelou
bizarre|surn|+|susceptible de parler aux morts
bizarre|surn|+|susceptible d’être un reptilien
bizarre|int|+|susceptible d’avoir une cave secrète
bizarre|surn|+|gênant dans un ascenseur
bizarre|int|-|susceptible d’épouser un objet
ego|force|+|susceptible de se battre pour une place de parking
prison|int|-|susceptible de voler dans un supermarché et de se faire choper
fragile|res|-|susceptible de s’évanouir pendant une prise de sang
survie|int|+|capable de s’en sortir en racontant n’importe quoi
beauf|int|-|susceptible de mettre du ketchup dans des pâtes au saumon
beauf|force|+|susceptible de faire un barbecue en slip
beauf|int|-|capable de klaxonner devant une école pour dire bonjour
beauf|force|+|fier de son rot
beauf|int|-|susceptible d’applaudir quand l’avion atterrit
beauf|res|+|capable de porter le même survêt dix jours d’affilée
beauf|int|-|susceptible de dire « c’est pas faux » sans avoir compris
beauf|force|+|susceptible de montrer ses muscles à un serveur
beauf|int|+|capable de négocier le prix d’une baguette
beauf|int|-|susceptible d’appeler son gosse Dylan-Merguez
beauf|force|+|susceptible de hurler sur un arbitre de 12 ans
beauf|res|-|susceptible de choper un coup de soleil en forme de marcel
beauf|int|-|capable de garer sa voiture sur deux places handicapées et de râler
beauf|surn|+|convaincu que le pastis soigne tout
con|int|-|susceptible de pousser une porte où c’est écrit « tirez »
con|int|-|susceptible de chercher ses lunettes avec ses lunettes sur le nez
con|int|-|capable de se perdre dans un rond-point
con|int|-|susceptible de demander si le thon, c’est du poulet
con|int|-|susceptible de lécher un poteau gelé
con|int|-|capable de mettre du papier alu au micro-ondes deux fois
con|int|-|susceptible de répondre à un mail du prince du Nigeria
con|int|-|susceptible de mettre un DVD dans le grille-pain
con|res|-|susceptible de s’étouffer avec de l’eau
con|int|-|capable de rater un œuf dur
con|int|-|susceptible de croire que le nord, c’est toujours devant
crade|res|+|susceptible de garder ses rognures d’ongles
crade|int|-|susceptible de se moucher dans le rideau
crade|res|+|capable de finir le kebab d’hier retrouvé dans la voiture
crade|force|+|susceptible de transpirer sur ton canapé et de laisser sa forme
crade|surn|+|capable de vider une rame de métro rien qu’en levant les bras
crade|res|+|susceptible de se laver une fois par trimestre
crade|int|-|susceptible de roter ton prénom
crade|res|-|susceptible d’avoir un accident sur un trampoline
crade|force|+|susceptible de boucher une douche avec ses poils
crade|int|-|susceptible de goûter la pâtée du chien
crade|int|+|capable de péter et d’accuser mamie
crade|res|+|fier de l’odeur de ses pieds
lit|int|-|susceptible de demander « alors, heureuse ? » à son oreiller
lit|res|-|susceptible d’avoir une crampe au pire moment
lit|int|-|susceptible de garder ses chaussettes au lit
lit|surn|+|susceptible de faire des bruits d’animaux au lit
lit|force|+|susceptible de casser le lit tout seul
lit|int|-|susceptible de regarder son téléphone pendant l’amour
chaud|int|-|susceptible de draguer un mannequin en plastique
chaud|surn|+|susceptible d’avoir un tiroir qu’il ne faut pas ouvrir
chaud|int|-|susceptible de tomber amoureux d’une voix de GPS
chaud|force|+|susceptible de se rouler tout seul des pelles devant la glace
fete|res|-|susceptible de s’endormir dans les manteaux
fete|int|-|susceptible de pleurer sur du Patrick Sébastien
fete|force|+|susceptible de lancer une chenille à un enterrement
fete|int|-|susceptible d’appeler son ex à 4 h du matin
fete|res|+|susceptible de proposer un after chez des inconnus
fete|int|-|susceptible de perdre une seule chaussure
fete|surn|+|susceptible de se réveiller avec une chèvre
fete|res|-|susceptible de vomir dans son propre bonnet
fete|int|-|susceptible de prendre le micro et de le garder
radin|int|+|susceptible de piquer le savon de l’hôtel, et les rideaux
radin|int|+|susceptible de dire « on se fera un virement » et de déménager
radin|res|+|susceptible de couper le chauffage en janvier
radin|int|+|susceptible d’inviter au resto un jour où c’est fermé
radin|int|-|capable de faire sécher un essuie-tout
mytho|int|+|susceptible de dire qu’il a failli être footballeur pro
mytho|int|-|susceptible de raconter une bagarre qu’il a perdue comme une victoire
mytho|int|+|susceptible d’inventer un cousin dans la mafia
mytho|surn|+|persuadé d’avoir déjà vu un ovni en rentrant de boîte
ego|int|-|susceptible de s’applaudir après avoir garé sa voiture
ego|force|+|susceptible de se mettre en photo de profil torse nu dans une salle de bain sale
ego|int|+|susceptible de corriger tes fautes pendant une dispute
prison|int|-|susceptible de braquer une banque avec sa carte d’identité sur lui
prison|force|+|susceptible de se battre dans un magasin de jouets
prison|int|-|susceptible de voler une plante verte en sortant de boîte
fragile|res|-|susceptible de pleurer parce que le pain est trop dur
fragile|res|-|susceptible d’appeler le Samu pour une écharde
fragile|force|-|susceptible de perdre un bras de fer contre un enfant
fragile|res|-|susceptible de mourir d’un courant d’air
bizarre|surn|+|susceptible de parler à ses plantes, et d’attendre la réponse
bizarre|int|+|susceptible de garder ses dents de lait dans un bocal
bizarre|surn|+|susceptible de regarder les gens dormir
bizarre|int|-|susceptible d’appeler sa maîtresse maman, à 40 ans
bizarre|surn|+|susceptible d’aboyer sur un chien et de gagner
collant|int|-|susceptible de commenter « belle photo » sous un avis de décès
collant|res|+|susceptible de rester trois heures de plus que tout le monde
traitre|int|+|susceptible de finir ton assiette quand tu vas pisser
traitre|int|+|susceptible de te pousser pour échapper à un ours
survie|force|+|susceptible de gagner une bagarre contre une oie
survie|int|-|susceptible de mourir le premier dans un film d’horreur
survie|res|+|capable de vivre une semaine avec un paquet de chips
`;
export const QUESTIONS = LISTE.trim().split('\n').map((l, id) => {
  const [theme, stat, sens, texte] = l.split('|');
  return { id, theme, stat, sens: sens === '-' ? -1 : 1, texte };
});
