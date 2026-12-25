// À lancer avec : node tests/tests.js
const assert = require('node:assert');
const Hauteur = require('../js/hauteur.js');
const Regles = require('../js/regles.js');
const MELODIES = require('../js/melodies.js');

const N = 2048;
let reussis = 0;
function test(nom, f) { f(); reussis++; console.log('ok  ' + nom); }

// Bourdonnement de lèvres imité : beaucoup d'harmoniques et un peu de souffle.
let graine = 1;
const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647) * 2 - 1;
function bourdon(freq, cadence, souffle, harmoniques) {
  return Float32Array.from({ length: N }, (_, i) => {
    let v = 0;
    harmoniques.forEach((a, k) => { v += a * Math.sin(2 * Math.PI * freq * (k + 1) * i / cadence + k); });
    return 0.1 * v + souffle * hasard();
  });
}

test('hauteur juste au tiers de demi-ton près, de 110 à 1000 Hz', () => {
  for (const cadence of [44100, 48000])
    for (const h of [[1], [1, .8, .6, .5, .3], [.3, 1, .7, .5, .4, .3]])
      for (let f = 110; f < 1000; f *= 1.037) {
        const r = Hauteur.detecter(bourdon(f, cadence, 0.02, h), cadence, 0.005);
        assert(r.freq > 0, `rien trouvé à ${f}`);
        const ecart = Math.abs(Hauteur.versMidi(r.freq) - Hauteur.versMidi(f));
        assert(ecart < 0.35, `${f.toFixed(1)} Hz lu ${r.freq.toFixed(1)}`);
      }
});
test('ni le silence ni le souffle seul ne donnent une note', () => {
  assert.equal(Hauteur.detecter(new Float32Array(N), 48000, 0.005).freq, 0);
  for (let i = 0; i < 50; i++) assert.equal(Hauteur.detecter(bourdon(200, 48000, 0.2, [0]), 48000, 0.005).freq, 0);
});
test('mélodies lisibles, en mesures complètes', () => {
  for (const m of MELODIES) {
    const { notes, duree } = Regles.lire(m.notes);
    assert(notes.length > 10);
    assert(duree >= 16);
    for (const mesure of m.notes.trim().split(/\s{2,}/))
      assert.equal(Regles.lire(mesure.replace(/\(?v\)?/g, '')).duree, m.temps, `${m.id} : mesure « ${mesure} »`);
    const { bas, haut } = Regles.etendue(notes);
    console.log(`      ${m.titre} : ${notes.length} notes, ${haut - bas} demi-tons`);
  }
});
test('les obstacles ne se chevauchent pas', () => {
  for (const m of MELODIES) {
    const o = Regles.obstacles(Regles.lire(m.notes).notes, 60, m.bpm, Regles.NIVEAUX.normal);
    for (let i = 1; i < o.length; i++) assert(o[i].debut > o[i - 1].fin);
  }
});
function partie(m, midiJoue, sonne) {
  const o = Regles.obstacles(Regles.lire(m.notes).notes, 60, m.bpm, Regles.NIVEAUX.expert);
  let passes = 0;
  for (let t = 0; t < 90; t += 1 / 60)
    for (const x of o) if (Regles.juger(x, t, 1 / 60, midiJoue(x), sonne) === 'passe') passes++;
  assert(o.every((x) => x.etat !== 'attente'));
  return passes / o.length;
}
test('collisions : juste = tout passe, faux ou muet = rien ne passe', () => {
  for (const m of MELODIES) {
    assert.equal(partie(m, (x) => x.midi + 0.5, true), 1);
    assert.equal(partie(m, (x) => x.midi + 3, true), 0);
    assert.equal(partie(m, (x) => x.midi, false), 0);
  }
});
test('trompette en si♭ : on lit do quand on entend si♭', () => {
  assert.equal(Regles.nommer(58, 'sib'), 'do');
  assert.equal(Regles.nommer(58, 'do'), 'si♭');
  const gamme = (d, i) => [0, 2, 4, 5, 7, 9, 11].map((x) => Regles.nommer(d + x, i, d)).join(' ');
  assert.equal(gamme(58, 'sib'), 'do ré mi fa sol la si');
  assert.equal(gamme(60, 'sib'), 'ré mi fa♯ sol la si do♯');
  assert.equal(gamme(56, 'sib'), 'si♭ do ré mi♭ fa sol la');
  assert.equal(gamme(63, 'sib'), 'fa sol la si♭ do ré mi');
});
test('la mélodie reste à 3 demi-tons au plus de la note confortable', () => {
  assert.equal(Regles.transposer(Regles.lire(MELODIES.find((m) => m.id === 'clair').notes).notes, 59.75, 'sib'), 58);   // le prof : do écrit
  for (const m of MELODIES) for (const i of ['sib', 'do']) for (let c = 45; c < 75; c += 0.25) {
    const { notes } = Regles.lire(m.notes), { bas, haut } = Regles.etendue(notes);
    assert(Math.abs(Regles.transposer(notes, c, i) + (bas + haut) / 2 - c) <= 3);
  }
});
test('de quoi respirer : assez long, assez souvent', () => {
  for (const m of MELODIES) for (const [cle, n] of Object.entries(Regles.NIVEAUX)) {
    const l = Regles.lire(m.notes, n), bpm = m.bpm * n.vitesse, o = Regles.obstacles(l.notes, 60, bpm, n);
    let reprise = 0, pire = 0, courte = 9;
    for (const r of l.respirations) {
      const a = o.findLast((x) => x.debut < r * 60 / bpm), b = o.find((x) => x.debut > r * 60 / bpm);
      courte = Math.min(courte, b.debut - a.fin); pire = Math.max(pire, a.fin - reprise); reprise = b.debut;
    }
    pire = Math.max(pire, o.at(-1).fin - reprise);
    console.log(`      ${m.id} ${cle} : pause d'au moins ${courte.toFixed(1)} s, souffle de ${pire.toFixed(1)} s au plus`);
    for (let i = 1; i < o.length; i++) assert(o[i].debut - o[i - 1].fin <= 1.001, `${m.id} ${cle} : trou de ${(o[i].debut - o[i - 1].fin).toFixed(2)} s`);
    assert(courte >= 0.3, `${m.id} ${cle} : pause de ${courte.toFixed(2)} s`);
  }
});
test('rythme : chaque note s\'allume exactement sa durée, et la partie jugée y tient', () => {
  for (const m of MELODIES) for (const n of Object.values(Regles.NIVEAUX)) {
    const bpm = m.bpm * n.vitesse, { notes } = Regles.lire(m.notes, n), o = Regles.obstacles(notes, 60, bpm, n);
    o.forEach((x, i) => {
      assert(Math.abs((x.a - x.de) * bpm / 60 - notes[i].duree) < 1e-9);
      assert(x.debut >= x.de && x.fin <= x.a + 1e-9 && x.fin > x.debut);
      if (o[i + 1]) assert(o[i + 1].de >= x.a - 1e-9);
    });
  }
  const o = { de: 1, a: 3, eclaire: [] };
  for (const t of [0.9, 1, 1.05, 1.1, 2, 2.05, 3.2]) Regles.eclairer(o, t);
  assert.deepEqual(o.eclaire, [[1, 1.1], [2, 2.05]]);
});
test('respirer ne change ni le nombre de temps, ni le moment où chaque note commence', () => {
  for (const m of MELODIES) {
    const sans = Regles.lire(m.notes.replace(/\(?v\)?/g, ''));
    for (const n of Object.values(Regles.NIVEAUX)) {
      const avec = Regles.lire(m.notes, n);
      assert.equal(avec.duree, sans.duree); assert.equal(avec.duree % m.temps, 0);
      assert.deepEqual(avec.notes.map((x) => x.debut), sans.notes.map((x) => x.debut));
      assert.deepEqual(avec.temps, sans.temps);
      avec.notes.forEach((x, i) => { const c = sans.notes[i].duree - x.duree; assert([0, 0.5, 1].includes(c) && x.duree >= c); });
    }
  }
});
test('note longue : on peut lâcher le dernier temps, mais le début doit être joué', () => {
  const jouer = (texte, sonne) => {
    const o = Regles.obstacles(Regles.lire(texte).notes, 60, 60, Regles.NIVEAUX.facile);
    for (let t = 0; t < 12; t += 1 / 60) for (const x of o) Regles.juger(x, t, 1 / 60, sonne(t) ? x.midi : x.midi - 6, sonne(t));
    return o.map((x) => x.etat);
  };
  assert.deepEqual(jouer('do:4 do', () => true), ['passe', 'passe']);
  assert.deepEqual(jouer('do:4 do', (t) => t < 3.02 || t > 3.98), ['passe', 'passe']);      // respire sur le 4e temps
  assert.deepEqual(jouer('do:4 v do', (t) => t < 3 || t > 3.98), ['passe', 'passe']);       // respiration notée
  assert.deepEqual(jouer('do:2 do', (t) => t < 1.02 || t > 1.98), ['passe', 'passe']);
  assert.deepEqual(jouer('do:4 do', (t) => t < 2 || t > 3.98), ['touche', 'passe']);        // lâche trop tôt
  assert.deepEqual(jouer('do:4 do', (t) => t > 0.9), ['touche', 'passe']);                  // début manqué
  assert.deepEqual(jouer('do:4 do', (t) => t < 3 || t > 4.7), ['passe', 'touche']);         // reprise en retard
});
test('étoiles', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(Regles.etoiles), [3, 2, 1, 0, 0]);
  assert(Object.values(Regles.NIVEAUX).every((n) => n.vies === 3));
});
test('combo : monte à chaque note passée, retombe à zéro après une faute', () => {
  const suite = (sorts) => sorts.reduce(Regles.enchainer, 0);
  assert.equal(suite(['passe', null, 'passe', 'passe']), 3);
  assert.equal(suite(['passe', 'passe', 'touche']), 0);
  assert.equal(suite(['passe', 'touche', 'passe']), 1);
  assert.deepEqual([0, 2, 3, 7, 8, 14, 15, 50].map(Regles.eclat), [0, 0, 1, 1, 2, 2, 3, 3]);
});
test('récompenses : tout se débloque avec les étoiles du jeu', () => {
  assert.equal(Regles.totalEtoiles({ a: 3, b: 2 }), 5);
  assert.deepEqual(Regles.gagnees(0, 3).map((x) => x.cle), ['chapeau']);
  assert(Regles.RECOMPENSES.every((x, i, t) => !i || x.etoiles >= t[i - 1].etoiles));
  assert(Regles.RECOMPENSES.at(-1).etoiles <= MELODIES.length * 9);
});
test('progression : une seule mélodie au départ, puis tout s\'ouvre pas à pas', () => {
  const mondes = MELODIES.LISTE_MONDES, records = {};
  const ouvertes = () => MELODIES.filter(Regles.progression(mondes, records).melodieOuverte).length;
  assert.equal(new Set(MELODIES.map((m) => m.id)).size, MELODIES.length);
  assert.equal(ouvertes(), 1);
  const p = () => Regles.progression(mondes, records), [a] = MELODIES;
  assert.deepEqual(['facile', 'normal', 'expert'].map((n) => p().niveauOuvert(a, n)), [true, false, false]);
  records[`${a.id}/facile`] = 1; assert(!p().niveauOuvert(a, 'normal'));
  records[`${a.id}/facile`] = 2; assert(p().niveauOuvert(a, 'normal') && !p().niveauOuvert(a, 'expert'));
  for (let i = 1; i < MELODIES.length; i++) {
    assert.equal(ouvertes(), i + 1, MELODIES[i].id);
    records[`${MELODIES[i].id}/facile`] = 1;
  }
  assert(mondes.every(p().mondeOuvert));
  const avant = {}; for (const m of mondes[0].melodies.slice(0, -1)) avant[`${m.id}/facile`] = 1;
  assert.deepEqual(Regles.nouveautes(mondes, avant, { ...avant, [`${mondes[0].melodies.at(-1).id}/facile`]: 3 }), ['le mode Normal', `le monde « ${mondes[1].nom} »`]);
});
console.log(`\n${reussis} tests réussis`);
