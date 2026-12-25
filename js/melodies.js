// Les mondes et leurs mélodies, de la plus facile à la plus difficile. Toutes sont traditionnelles ou du domaine public.
//
// Écriture : le nom de la note, puis « : » et sa durée en temps (1 si rien n'est écrit).
//   sol,  = octave du dessous     do'  = octave du dessus
//   sib   = bémol                 fa#  = dièse                 -  = silence
//   +     = prolonge la note d'avant (+:2 l'allonge de 2 temps)
//   v = respiration, prise sur la fin de la note d'avant : la mettre de préférence après une note longue.
//   (v) = respiration supprimée en Expert.
// Deux espaces séparent les mesures. Le jeu transpose chaque mélodie autour de la note confortable de l'élève.
// Pour ajouter une mélodie, l'écrire dans son monde, à la bonne place : l'ordre décide de ce qui se débloque.
(function (racine) {
  'use strict';

  const LISTE_MONDES = [
    {
      id: 'noel', nom: 'Noël', melodies: [
        {
          id: 'vent-debut', titre: 'Vive le vent', detail: 'le début', bpm: 88, temps: 4,
          notes: `mi mi mi:2  mi mi mi:2 v  mi sol do:1.5 ré:0.5  mi:4 v
                  fa fa fa:1.5 v fa:0.5  fa mi mi mi:0.5 mi:0.5  mi ré ré mi  ré:2 v sol:2`,
        },
        {
          id: 'anges', titre: 'Les anges dans nos campagnes', detail: 'le couplet', bpm: 88, temps: 4,
          notes: `mi mi mi sol  sol:1.5 fa:0.5 mi:2 (v)  mi ré mi sol  mi:1.5 ré:0.5 do:2 v
                  mi mi mi sol  sol:1.5 fa:0.5 mi:2 (v)  mi ré mi sol  mi:1.5 ré:0.5 do:2`,
        },
        {
          id: 'nuit', titre: 'Douce nuit', detail: 'le début', bpm: 84, temps: 3,
          notes: `sol:1.5 la:0.5 sol  mi:3 (v)  sol:1.5 la:0.5 sol  mi:3 v  ré':2 ré'  si:3 (v)  do':2 do'  sol:3 v
                  la:2 la  do':1.5 si:0.5 la (v)  sol:1.5 la:0.5 sol  mi:3`,
        },
        {
          id: 'sapin', titre: 'Mon beau sapin', detail: 'en entier', bpm: 80, temps: 3,
          notes: `- - sol,  do:0.5 do:0.5 do ré  mi:0.5 mi:0.5 mi:1.5 (v) mi:0.5  ré:0.5 mi:0.5 fa si,  ré do v sol,
                  do:0.5 do:0.5 do ré  mi:0.5 mi:0.5 mi:1.5 (v) mi:0.5  ré:0.5 mi:0.5 fa si,  ré do v -:0.5 sol:0.5
                  sol:0.5 mi:0.5 la:1.5 sol:0.5  sol:0.5 fa:0.5 fa:1.5 (v) fa:0.5  fa:0.5 ré:0.5 sol:1.5 fa:0.5  fa:0.5 mi:0.5 mi v sol,
                  do:0.5 do:0.5 do ré  mi:0.5 mi:0.5 mi:1.5 (v) mi:0.5  ré:0.5 mi:0.5 fa si,  ré do:2`,
        },
        {
          id: 'vent', titre: 'Vive le vent', detail: 'le refrain', bpm: 96, temps: 4,
          notes: `mi mi mi:2  mi mi mi:2 (v)  mi sol do:1.5 ré:0.5  mi:4 v
                  fa fa fa:1.5 v fa:0.5  fa mi mi mi:0.5 mi:0.5  mi ré ré mi  ré:2 v sol:2 v
                  mi mi mi:2  mi mi mi:2 (v)  mi sol do:1.5 ré:0.5  mi:4 v
                  fa fa fa:1.5 fa:0.5  fa mi v mi mi:0.5 mi:0.5  sol sol fa ré  do:4`,
        },
        {
          id: 'wish', titre: 'We Wish You a Merry Christmas', detail: 'le couplet', bpm: 92, temps: 3,
          notes: `- - sol,  do do:0.5 ré:0.5 do:0.5 si,:0.5  la, la, v la,  ré ré:0.5 mi:0.5 ré:0.5 do:0.5  si, sol, v sol,
                  mi mi:0.5 fa:0.5 mi:0.5 ré:0.5  do la, v sol,:0.5 sol,:0.5  la, ré si,  do:3`,
        },
      ],
    },
    {
      id: 'lune', nom: 'Comptines', melodies: [
        {
          id: 'clair-debut', titre: 'Au clair de la lune', detail: 'le début', bpm: 80, temps: 4,
          notes: `do do do ré  mi:2 ré:2 v  do mi ré ré  do:4 v
                  do do do ré  mi:2 ré:2 v  do mi ré ré  do:4`,
        },
        {
          id: 'maman', titre: 'Ah ! vous dirai-je, maman', detail: 'traditionnel', bpm: 88, temps: 4,
          notes: `do do sol sol  la la sol:2 (v)  fa fa mi mi  ré ré do:2 v
                  sol sol fa fa  mi mi ré:2 (v)  sol sol fa fa  mi mi ré:2 v
                  do do sol sol  la la sol:2 (v)  fa fa mi mi  ré ré do:2`,
        },
        {
          id: 'clair', titre: 'Au clair de la lune', detail: 'en entier', bpm: 80, temps: 4,
          notes: `do do do ré  mi:2 ré:2 v  do mi ré ré  do:4 v
                  do do do ré  mi:2 ré:2 v  do mi ré ré  do:4 v
                  ré ré ré ré  la,:2 la,:2 v  ré do si, la,  sol,:4 v
                  do do do ré  mi:2 ré:2 v  do mi ré ré  do:4`,
        },
        {
          id: 'pont', titre: 'Sur le pont d\'Avignon', detail: 'le refrain', bpm: 92, temps: 4,
          notes: `do do do:2  ré ré ré:2 (v)  mi fa sol do  si, do ré sol, v
                  do do do:2  ré ré ré:2 (v)  mi fa sol do  ré si, do:2`,
        },
        {
          id: 'jacques', titre: 'Frère Jacques', detail: 'grands sauts', bpm: 88, temps: 4,
          notes: `do ré mi do  do ré mi do v  mi fa sol:2  mi fa sol:2 v
                  sol:0.5 la:0.5 sol:0.5 fa:0.5 mi do  sol:0.5 la:0.5 sol:0.5 fa:0.5 mi do v
                  do sol, do:2  do sol, do:2`,
        },
      ],
    },
    {
      id: 'jazz', nom: 'La Nouvelle-Orléans', melodies: [
        {
          id: 'saints', titre: 'When the Saints', detail: 'traditionnel', bpm: 104, temps: 4,
          notes: `- do mi fa  sol:4 v  - do mi fa  sol:4 v  - do mi fa  sol:2 mi:2 (v)  do:2 mi:2  ré:4 v
                  - mi mi ré  do:3 (v) do  mi:2 sol sol  fa:4  + v - mi fa  sol:2 mi:2 (v)  do:2 ré:2  do:4`,
        },
        {
          id: 'michael', titre: 'Michael, Row the Boat Ashore', detail: 'negro spiritual', bpm: 96, temps: 4,
          notes: `- - do mi  sol:1.5 mi:0.5 sol la  sol:2 (v) mi sol  la:4  sol:2 v mi sol
                  sol:1.5 mi:0.5 fa mi  ré:2 (v) do ré  mi:2 ré:2  do:4`,
        },
        {
          id: 'moise', titre: 'Go Down Moses', detail: 'le couplet', bpm: 88, temps: 4,
          notes: `- - - mi,  do do si, si,  do do la,:2 v  - mi,:0.5 mi,:0.5 sol#, sol#,  la,:3 v mi,
                  do do si, si,  do do la,:2 v  - mi,:0.5 mi,:0.5 sol#, sol#,  la,:4`,
        },
        {
          id: 'grace', titre: 'Amazing Grace', detail: 'gospel', bpm: 84, temps: 3,
          notes: `- - sol,  do:2 mi:0.5 do:0.5  mi:2 (v) ré  do:2 la,  sol,:2 v sol,  do:2 mi:0.5 do:0.5  mi:2 (v) ré  sol:3
                  +:2 v mi  sol:2 mi:0.5 do:0.5  mi:2 (v) ré  do:2 la,  sol,:2 v sol,  do:2 mi:0.5 do:0.5  mi:2 (v) ré  do:3`,
        },
      ],
    },
    {
      id: 'classique', nom: 'Le grand concert', melodies: [
        {
          id: 'largo', titre: 'Symphonie du Nouveau Monde', detail: 'Dvořák', bpm: 80, temps: 4,
          notes: `mi:1.5 sol:0.5 sol:2 (v)  mi:1.5 ré:0.5 do:2 v  ré mi sol:1.5 mi:0.5  ré:4 v
                  mi:1.5 sol:0.5 sol:2 (v)  mi:1.5 ré:0.5 do:2 v  ré mi ré:1.5 do:0.5  do:4`,
        },
        {
          id: 'joie', titre: 'Ode à la joie', detail: 'Beethoven', bpm: 88, temps: 4,
          notes: `mi mi fa sol  sol fa mi ré (v)  do do ré mi  mi:1.5 ré:0.5 ré:2 v
                  mi mi fa sol  sol fa mi ré (v)  do do ré mi  ré:1.5 do:0.5 do:2`,
        },
        {
          id: 'berceuse', titre: 'Berceuse', detail: 'Brahms', bpm: 80, temps: 3,
          notes: `- - mi:0.5 mi:0.5  sol:2 (v) mi:0.5 mi:0.5  sol:2 v mi:0.5 sol:0.5  do' si:1.5 la:0.5  la sol v ré:0.5 mi:0.5
                  fa ré ré:0.5 mi:0.5  fa:2 v ré:0.5 fa:0.5  si:0.5 la:0.5 sol si  do':3`,
        },
        {
          id: 'surprise', titre: 'La Surprise', detail: 'Haydn', bpm: 92, temps: 4,
          notes: `do do mi mi  sol sol mi:2 (v)  fa fa ré ré  si, si, sol,:2 v
                  do do mi mi  sol sol mi:2 (v)  fa fa ré ré  si, si, sol,:2`,
        },
        {
          id: 'toreador', titre: 'Toréador', detail: 'Bizet, le début', bpm: 88, temps: 4,
          notes: `sol la:0.5 sol:0.5 mi mi  mi:0.5 ré:0.5 mi:0.5 fa:0.5 mi:2 v  fa ré:0.5 sol:0.5 mi:2 v  do la,:0.5 ré:0.5 sol,:2`,
        },
      ],
    },
  ];
  for (const monde of LISTE_MONDES) monde.melodies.forEach((m, i) => { m.monde = monde.id; m.rang = i + 1; });
  const MELODIES = LISTE_MONDES.flatMap((monde) => monde.melodies);

  if (typeof module !== 'undefined') module.exports = MELODIES, module.exports.LISTE_MONDES = LISTE_MONDES;
  else Object.assign(racine, { MELODIES, LISTE_MONDES });
})(this);
