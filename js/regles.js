// Règles du jeu : lecture des mélodies, obstacles, collisions, étoiles. Sans affichage, testable avec Node.
(function (racine) {
  'use strict';

  const DEGRES = { do: 0, 'ré': 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };

  // ouverture : demi-hauteur du passage, en demi-tons ; vies : 0 = on va toujours au bout
  const NIVEAUX = {
    facile: { nom: 'Facile', ouverture: 2.6, vitesse: 0.8, vies: 0 },
    normal: { nom: 'Normal', ouverture: 1.8, vitesse: 1, vies: 5 },
    expert: { nom: 'Expert', ouverture: 1.1, vitesse: 1.1, vies: 3 },
  };

  /** Texte d'une mélodie → [{ nom, demiTons (0 = do), debut, duree }], en temps, silences exclus. */
  function lire(texte) {
    let debut = 0;
    const notes = [];
    for (const mot of texte.trim().split(/\s+/)) {
      const m = /^(-|do|ré|mi|fa|sol|la|si)(b|#)?([,']*)(?::([\d.]+))?$/.exec(mot);
      if (!m) throw new Error(`Note illisible : « ${mot} »`);
      const duree = m[4] ? Number(m[4]) : 1;
      if (m[1] !== '-') {
        let demiTons = DEGRES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
        for (const signe of m[3]) demiTons += signe === "'" ? 12 : -12;
        notes.push({ nom: m[1] + (m[2] === '#' ? '♯' : m[2] === 'b' ? '♭' : ''), demiTons, debut, duree });
      }
      debut += duree;
    }
    return { notes, duree: debut };
  }

  function etendue(notes) {
    const v = notes.map((n) => n.demiTons);
    return { bas: Math.min(...v), haut: Math.max(...v) };
  }

  /** Note MIDI du « do » de la mélodie, pour la centrer sur la note confortable de l'élève. */
  function transposer(notes, confortable) {
    const { bas, haut } = etendue(notes);
    return Math.round(confortable - (bas + haut) / 2);
  }

  /** Un obstacle par note, en secondes. Il s'arrête avant la note suivante : le temps de bouger ou de respirer. */
  function obstacles(notes, midiDo, bpm, niveau) {
    const temps = 60 / bpm;
    return notes.map((n) => {
      const largeur = Math.min(n.duree * 0.5, 1.5) * temps;
      const debut = n.debut * temps + Math.min(0.12 * n.duree, 0.12) * temps;
      return {
        nom: n.nom, midi: midiDo + n.demiTons, debut, fin: debut + largeur,
        ouverture: niveau.ouverture, dehors: 0, sonne: 0, etat: 'attente',
      };
    });
  }

  /**
   * Fait vivre un obstacle pendant dt secondes. midi : hauteur de l'oiseau ; sonne : l'élève joue.
   * Renvoie 'passe' ou 'touche' au moment où le sort de l'obstacle est décidé, sinon null.
   */
  function juger(o, t, dt, midi, sonne) {
    if (o.etat !== 'attente' || t < o.debut) return null;
    const largeur = o.fin - o.debut;
    if (t <= o.fin) {
      if (Math.abs(midi - o.midi) > o.ouverture) o.dehors += dt;
      if (sonne) o.sonne += dt;
      // Petite tolérance : une attaque qui met un instant à se poser n'est pas une faute.
      if (o.dehors > Math.min(0.14, largeur * 0.4)) return (o.etat = 'touche');
      return null;
    }
    // Traverser en silence ne compte pas.
    return (o.etat = o.sonne >= largeur * 0.4 ? 'passe' : 'touche');
  }

  function etoiles(passes, total) {
    const part = total ? passes / total : 0;
    return part >= 0.95 ? 3 : part >= 0.8 ? 2 : part >= 0.6 ? 1 : 0;
  }

  const Regles = { NIVEAUX, lire, etendue, transposer, obstacles, juger, etoiles };
  if (typeof module !== 'undefined') module.exports = Regles;
  else racine.Regles = Regles;
})(this);
