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
`;
export const QUESTIONS = LISTE.trim().split('\n').map((l, id) => {
  const [theme, stat, sens, texte] = l.split('|');
  return { id, theme, stat, sens: sens === '-' ? -1 : 1, texte };
});
