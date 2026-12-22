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
    assert.equal(duree % m.temps, 0, `${m.id} : ${duree} temps`);
    for (const mesure of m.notes.trim().split(/\s{2,}/))
      assert.equal(Regles.lire(mesure).duree, m.temps, `${m.id} : mesure « ${mesure} »`);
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
test('transposition autour de la note confortable, et étoiles', () => {
  assert.equal(Regles.transposer(Regles.lire('do sol').notes, 60), 57);
  assert.deepEqual([1, .9, .7, .2].map((p) => Regles.etoiles(p * 100, 100)), [3, 2, 1, 0]);
});
console.log(`\n${reussis} tests réussis`);
