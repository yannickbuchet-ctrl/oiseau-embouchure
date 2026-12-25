// Mélodies du jeu, toutes traditionnelles ou du domaine public.
//
// Écriture : le nom de la note, puis « : » et sa durée en temps (1 si rien n'est écrit).
//   sol,  = octave du dessous     do'  = octave du dessus
//   sib   = bémol                 fa#  = dièse                 -  = silence
//   v = pause pour respirer ; (v) = pause supprimée en Expert. Elles s'ajoutent aux temps de la mesure.
// Le jeu transpose chaque mélodie autour de la note confortable de l'élève.
(function (racine) {
  'use strict';

  const MELODIES = [
    {
      id: 'clair-debut', monde: 'nuit', titre: 'Au clair de la lune', detail: 'le début', bpm: 80, temps: 4,
      notes: `do do do ré  mi:2 ré:2 v  do mi ré ré  do:4 v
              do do do ré  mi:2 ré:2 v  do mi ré ré  do:4`,
    },
    {
      id: 'clair', monde: 'nuit', titre: 'Au clair de la lune', detail: 'en entier', bpm: 80, temps: 4,
      notes: `do do do ré  mi:2 ré:2 v  do mi ré ré  do:4 v
              do do do ré  mi:2 ré:2 v  do mi ré ré  do:4 v
              ré ré ré ré  la,:2 la,:2 v  ré do si, la,  sol,:4 v
              do do do ré  mi:2 ré:2 v  do mi ré ré  do:4`,
    },
    {
      id: 'joie', titre: 'Ode à la joie', detail: 'Beethoven', bpm: 88, temps: 4,
      notes: `mi mi fa sol  sol fa mi ré (v)  do do ré mi  mi:1.5 ré:0.5 ré:2 v
              mi mi fa sol  sol fa mi ré (v)  do do ré mi  ré:1.5 do:0.5 do:2`,
    },
    {
      id: 'vent', titre: 'Vive le vent', detail: 'le refrain', bpm: 96, temps: 4,
      notes: `mi mi mi:2  mi mi mi:2 (v)  mi sol do:1.5 ré:0.5  mi:4 v
              fa fa fa:1.5 fa:0.5  fa mi mi mi:0.5 mi:0.5 (v)  mi ré ré mi  ré:2 sol:2 v
              mi mi mi:2  mi mi mi:2 (v)  mi sol do:1.5 ré:0.5  mi:4 v
              fa fa fa:1.5 fa:0.5  fa mi mi mi:0.5 mi:0.5 (v)  sol sol fa ré  do:4`,
    },
    {
      id: 'saints', titre: 'When the Saints', detail: 'traditionnel', bpm: 104, temps: 4,
      notes: `- do mi fa  sol:4 v  - do mi fa  sol:4 v  - do mi fa  sol:2 mi:2 (v)  do:2 mi:2  ré:4 v
              - mi mi ré  do:3 (v) do  mi:2 sol sol  fa:4 v  - - mi fa  sol:2 mi:2 (v)  do:2 ré:2  do:4`,
    },
    {
      id: 'maman', titre: 'Ah ! vous dirai-je, maman', detail: 'traditionnel', bpm: 88, temps: 4,
      notes: `do do sol sol  la la sol:2 (v)  fa fa mi mi  ré ré do:2 v
              sol sol fa fa  mi mi ré:2 (v)  sol sol fa fa  mi mi ré:2 v
              do do sol sol  la la sol:2 (v)  fa fa mi mi  ré ré do:2`,
    },
    {
      id: 'jacques', titre: 'Frère Jacques', detail: 'grands sauts', bpm: 88, temps: 4,
      notes: `do ré mi do  do ré mi do v  mi fa sol:2  mi fa sol:2 v
              sol:0.5 la:0.5 sol:0.5 fa:0.5 mi do  sol:0.5 la:0.5 sol:0.5 fa:0.5 mi do v
              do sol, do:2  do sol, do:2`,
    },
  ];

  if (typeof module !== 'undefined') module.exports = MELODIES;
  else racine.MELODIES = MELODIES;
})(this);
