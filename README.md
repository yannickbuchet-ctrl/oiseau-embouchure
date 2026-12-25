# La trompette volante

Jeu musical pour les élèves de trompette, sur le principe de Flappy Bird. L'élève joue **avec l'embouchure seule** :
plus le son est aigu, plus la trompette monte. Elle traverse quatre
mondes, entre des obstacles placés au rythme d'une mélodie connue.

**Version de test** (0.7, décembre 2026) : <https://yannickbuchet-ctrl.github.io/oiseau-embouchure/>

## Vous testez le jeu ?

Ouvrez le lien sur un téléphone ou un ordinateur et autorisez le micro. Le bouton « Aide et retour de test » donne des
conseils selon le souci rencontré et prépare un message à envoyer à la personne qui vous a donné le lien.

## Lancer le jeu

- **Sur un PC avec micro** : double-cliquer sur `index.html` (Chrome ou Edge), puis autoriser le micro.
- **Sur un téléphone** : utiliser le lien ci-dessus, car le navigateur n'ouvre le micro que sur une adresse en `https`.

## Déroulement

1. L'élève tient une note confortable. Chaque mélodie est transposée autour d'elle.
2. Il choisit un monde, une mélodie et une difficulté. Au départ, seule la première mélodie de Noël est ouverte, en Facile.
3. Une mesure de décompte donne le tempo et la première note.
4. Il obtient 3 étoiles sans faute, puis une de moins à chaque note ratée. Chaque faute cabosse la trompette ; à la troisième, la
   partie s'arrête sur un gag (piston, explosion ou ballon qui se dégonfle).

Une étoile ouvre la mélodie suivante, toutes les mélodies d'un monde ouvrent le monde suivant, et deux étoiles ouvrent la
difficulté suivante de la même mélodie. Ces règles sont dans `progression`, dans `js/regles.js`.

Réussir plusieurs notes à la suite fait monter un **combo**, affiché à partir de 3. Une traînée d'étoiles grandit derrière
la trompette à 3, 8 et 15 notes. Une note ratée le remet à zéro ; une pause pour respirer ne le casse pas. Le meilleur combo
est gardé pour chaque mélodie et chaque difficulté. Il ne change pas les étoiles.

Les étoiles gagnées débloquent des personnages (cornet, trombone, cor, tuba, soubassophone), des couleurs et des accessoires.
La liste est dans `RECOMPENSES`, dans `js/regles.js`.

| Difficulté | Passage | Vitesse | Respirations | Vies |
|---|---|---|---|---|
| Facile | ± 2,6 demi-tons | 80 % | toutes | 3 |
| Normal | ± 1,8 demi-ton | 100 % | toutes | 3 |
| Expert | ± 1,1 demi-ton | 110 % | moins souvent | 3 |

Chaque note porte une barre de la longueur exacte de sa durée, découpée en temps (« do 2 3 4 »). Elle s'allume avec l'obstacle
pendant que la note dure, et se remplit d'or là où l'élève la tient vraiment.

Comme avec un vrai instrument, on respire sur la fin des notes longues : la note est coupée d'un temps (d'un demi-temps sur une
noire), et ce temps sert à respirer. La phrase garde son nombre de temps et le tempo ne s'arrête jamais. Une respiration dure
une seconde au plus.

Le début de chaque note doit être joué, à la bonne hauteur. Sur une note longue, on peut se taire pendant le dernier temps,
même sans respiration notée. Entre deux obstacles, la trompette plane
sans tomber.

Les notes sont nommées pour une **trompette en si♭** : l'élève lit « do » quand on entend si♭. Un réglage affiche les notes
réelles. La mélodie est placée dans une tonalité facile à lire, en do
de préférence.

Pendant la partie, seul un tic marque les temps : une mélodie sortant du haut-parleur serait reprise par le micro.
Avec un casque, elle peut être jouée (dans les réglages). Traverser un passage en silence ne compte pas.

Le son du micro est analysé dans l'appareil. Rien n'est enregistré ni envoyé. La note de départ, les réglages, les
étoiles et les combos restent dans le navigateur.

## Fichiers

Ni bibliothèque, ni étape de construction. Pas de modules ni de `fetch` : le jeu doit s'ouvrir par double-clic.

- `js/hauteur.js` : reconnaissance de la hauteur (méthode de McLeod)
- `js/melodies.js` : les mélodies ; la notation est expliquée en tête du fichier
- `js/regles.js` : transposition, obstacles, collisions, étoiles
- `js/dessin.js` : dessins communs (notes, bulles, décompte)
- `js/mondes.js` : outils communs, monde « Comptines » et scène finale ; les autres mondes sont dans `js/monde-*.js`
- `js/gags.js` : les fins ratées
- `js/personnages.js` : les cuivres, leurs mines et leurs accessoires
- `js/effets.js` : étincelles, feux d'artifice, confettis
- `js/retour.js` : aide et message des testeurs ; **y mettre à jour `VERSION` à chaque publication**, ainsi que les `?v=` d'`index.html`
- `js/jeu.js` : écrans, micro, sons et animation
- `tests/tests.js` : `node tests/tests.js`

Réalisé par Claude Code, sous la direction de Yannick Buchet.
