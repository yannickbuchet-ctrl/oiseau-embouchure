# L'oiseau à l'embouchure

Jeu musical pour les élèves de trompette, sur le principe de Flappy Bird. L'élève joue **avec l'embouchure seule** :
plus le son est aigu, plus l'oiseau monte. Il passe entre des pistons placés au rythme d'une mélodie connue.

**Version de test** (0.1, décembre 2026) : <https://yannickbuchet-ctrl.github.io/oiseau-embouchure/>

## Vous testez le jeu ?

Ouvrez le lien sur un téléphone ou un ordinateur et autorisez le micro. Le bouton « Aide et retour de test » donne des
conseils selon le souci rencontré et prépare un message à envoyer à la personne qui vous a donné le lien.

## Lancer le jeu

- **Sur un PC avec micro** : double-cliquer sur `index.html` (Chrome ou Edge), puis autoriser le micro.
- **Sur un téléphone** : utiliser le lien ci-dessus, car le navigateur n'ouvre le micro que sur une adresse en `https`.

## Déroulement

1. L'élève tient une note confortable. Chaque mélodie est transposée autour d'elle.
2. Il choisit une difficulté et une mélodie, qu'il peut écouter avec ♪.
3. Une mesure de décompte donne le tempo et la première note.
4. Il obtient de 0 à 3 étoiles : 60 %, 80 % ou 95 % d'obstacles passés.

| Difficulté | Passage | Vitesse | Vies |
|---|---|---|---|
| Facile | ± 2,6 demi-tons | 80 % | la mélodie va jusqu'au bout |
| Normal | ± 1,8 demi-ton | 100 % | 5 |
| Expert | ± 1,1 demi-ton | 110 % | 3 |

Pendant la partie, seul un tic marque les temps : une mélodie sortant du haut-parleur serait reprise par le micro.
Avec un casque, elle peut être jouée (dans les réglages). Traverser un passage en silence ne compte pas.

Le son du micro est analysé dans l'appareil. Rien n'est enregistré ni envoyé. La note de départ, les réglages et les
étoiles restent dans le navigateur.

## Fichiers

Ni bibliothèque, ni étape de construction. Pas de modules ni de `fetch` : le jeu doit s'ouvrir par double-clic.

- `js/hauteur.js` : reconnaissance de la hauteur (méthode de McLeod)
- `js/melodies.js` : les mélodies ; la notation est expliquée en tête du fichier
- `js/regles.js` : transposition, obstacles, collisions, étoiles
- `js/dessin.js` : le décor, les pistons et l'oiseau
- `js/retour.js` : aide et message des testeurs ; **y mettre à jour `VERSION` à chaque publication**
- `js/jeu.js` : écrans, micro, sons et animation
- `tests/tests.js` : `node tests/tests.js`

Réalisé par Claude Code, sous la direction de Yannick Buchet.
