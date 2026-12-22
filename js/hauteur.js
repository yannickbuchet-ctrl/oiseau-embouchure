// Détection de la hauteur d'un son (méthode de McLeod : autocorrélation normalisée).
// Aucun accès au navigateur ici : le fichier se teste avec Node.
(function (racine) {
  'use strict';

  const FREQ_MIN = 90;    // Hz, sous le plus grave d'un élève à l'embouchure
  const FREQ_MAX = 1200;  // Hz

  /**
   * Cherche la fréquence fondamentale d'un extrait sonore.
   * Renvoie { freq, nettete, niveau } ; freq vaut 0 si aucun son tenu n'est reconnu.
   */
  function detecter(echantillons, cadence, seuilNiveau) {
    const n = echantillons.length;
    let moyenne = 0;
    for (let i = 0; i < n; i++) moyenne += echantillons[i];
    moyenne /= n;
    let energie = 0;
    for (let i = 0; i < n; i++) energie += (echantillons[i] - moyenne) ** 2;
    const niveau = Math.sqrt(energie / n);
    if (niveau < seuilNiveau) return { freq: 0, nettete: 0, niveau };

    const decalMin = Math.max(2, Math.floor(cadence / FREQ_MAX));
    const decalMax = Math.min(Math.floor(n / 2), Math.ceil(cadence / FREQ_MIN));
    const courbe = new Float32Array(decalMax + 2);
    for (let d = 0; d <= decalMax + 1; d++) {
      let produit = 0, norme = 0;
      for (let i = 0; i < n - d; i++) {
        const a = echantillons[i] - moyenne, b = echantillons[i + d] - moyenne;
        produit += a * b;
        norme += a * a + b * b;
      }
      courbe[d] = norme > 0 ? (2 * produit) / norme : 0;
    }

    // Sommets situés après le premier passage sous zéro : le pic du décalage nul ne compte pas.
    let d = 1;
    while (d <= decalMax && courbe[d] > 0) d++;
    const sommets = [];
    let plusHaut = 0;
    for (d = Math.max(d, decalMin); d <= decalMax; d++) {
      if (courbe[d] > 0 && courbe[d] >= courbe[d - 1] && courbe[d] > courbe[d + 1]) {
        sommets.push(d);
        plusHaut = Math.max(plusHaut, courbe[d]);
      }
    }
    if (plusHaut < 0.8) return { freq: 0, nettete: plusHaut, niveau };

    // Le premier sommet presque aussi haut que le meilleur évite les erreurs d'octave.
    const choisi = sommets.find((s) => courbe[s] >= 0.92 * plusHaut);
    const a = courbe[choisi - 1], b = courbe[choisi], c = courbe[choisi + 1];
    const creux = a - 2 * b + c;
    const fin = creux === 0 ? 0 : (0.5 * (a - c)) / creux;
    return { freq: cadence / (choisi + fin), nettete: b, niveau };
  }

  /** Fréquence → numéro de note MIDI, à virgule (69 = la 440 Hz). */
  const versMidi = (freq) => 69 + 12 * Math.log2(freq / 440);
  const versFreq = (midi) => 440 * 2 ** ((midi - 69) / 12);

  /** Valeur du milieu : efface une mesure aberrante isolée. */
  function mediane(valeurs) {
    const triees = [...valeurs].sort((x, y) => x - y);
    return triees[triees.length >> 1];
  }

  const Hauteur = { detecter, versMidi, versFreq, mediane };
  if (typeof module !== 'undefined') module.exports = Hauteur;
  else racine.Hauteur = Hauteur;
})(this);
