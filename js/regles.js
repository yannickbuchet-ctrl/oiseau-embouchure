// Règles du jeu : lecture des mélodies, obstacles, collisions, étoiles. Sans affichage, testable avec Node.
(function (racine) {
  'use strict';

  const DEGRES = { do: 0, 'ré': 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };

  // souffle : durée d'une respiration, en secondes (1 s au plus) ; un trompettiste met 0,6 à 1 s à reprendre son souffle
  // ouverture : demi-hauteur du passage, en demi-tons ; vies : la troisième note ratée met fin à la partie
  const NIVEAUX = {
    facile: { nom: 'Facile', ouverture: 2.6, vitesse: 0.8, souffle: 1, vies: 3 },
    normal: { nom: 'Normal', ouverture: 1.8, vitesse: 1, souffle: 1, vies: 3 },
    expert: { nom: 'Expert', ouverture: 1.1, vitesse: 1.1, souffle: 0.9, enchaine: true, vies: 3 },
  };

  const largeurMin = (duree) => Math.min(duree * 0.4, 1.5);   // en temps

  /**
   * Texte d'une mélodie → { notes: [{ demiTons (0 = do), debut, duree }], respirations: [début], temps, duree },
   * en temps. Une respiration « v » se prend sur la fin de la note ;
   * si la note est trop courte à ce tempo, on ajoute juste assez de temps entiers ; en Expert, celles notées « (v) » sont ignorées.
   */
  function lire(texte, niveau = NIVEAUX.facile, bpm = 80) {
    let debut = 0, mesure = 0;
    const notes = [], respirations = [], temps = [];
    const mots = texte.trim().split(/\s+/);
    for (const [i, mot] of mots.entries()) {
      if (mot === 'v' || mot === '(v)') {
        if (mot === '(v)' && niveau.enchaine) continue;
        const note = notes.at(-1);
        note.respire = true;
        respirations.push(debut);
        let silence = 0;
        for (let k = i + 1; mots[k]?.startsWith('-'); k++) silence += Number(mots[k].split(':')[1] || 1);
        while ((debut + silence - note.debut - largeurMin(note.duree)) * 60 / bpm < niveau.souffle - 0.02) debut++;
        continue;
      }
      const m = /^(-|do|ré|mi|fa|sol|la|si)(b|#)?([,']*)(?::([\d.]+))?$/.exec(mot);
      if (!m) throw new Error(`Note illisible : « ${mot} »`);
      const duree = m[4] ? Number(m[4]) : 1;
      if (m[1] !== '-') {
        let demiTons = DEGRES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
        for (const signe of m[3]) demiTons += signe === "'" ? 12 : -12;
        notes.push({ demiTons, debut, duree, diese: m[2] === '#' });
      }
      for (let k = Math.ceil(mesure); k < mesure + duree; k++) temps.push({ debut: debut + k - mesure, rang: k });
      debut += duree;
      mesure += duree;
    }
    return { notes, respirations, temps, duree: debut };
  }

  function etendue(notes) {
    const v = notes.map((n) => n.demiTons);
    return { bas: Math.min(...v), haut: Math.max(...v) };
  }

  // Une trompette en si bémol lit « do » quand on entend si bémol : la note écrite est 2 demi-tons au-dessus du son.
  const INSTRUMENTS = { sib: { nom: 'Trompette en si♭', ecart: 2 }, do: { nom: 'Notes réelles, comme au piano', ecart: 0 } };
  // Tonalités écrites admises (do, ré, fa, sol, si♭) et leur nombre d'altérations : moins il y en a, mieux c'est.
  const ALTERATIONS = { 0: 0, 2: 2, 5: 1, 7: 1, 10: 2 };
  const DIESES = ['do', 'do♯', 'ré', 'ré♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'];
  const BEMOLS = ['do', 'ré♭', 'ré', 'mi♭', 'mi', 'fa', 'sol♭', 'sol', 'la♭', 'la', 'si♭', 'si'];
  const reste = (n) => ((n % 12) + 12) % 12;

  /** Nom de la note que lit le musicien quand on entend midi. midiDo : premier degré de la gamme, si on la connaît. */
  function nommer(midi, instrument, midiDo, diese) {
    const { ecart } = INSTRUMENTS[instrument];
    const dieses = diese || midiDo !== undefined && [2, 7].includes(reste(midiDo + ecart));
    return (dieses ? DIESES : BEMOLS)[reste(Math.round(midi) + ecart)];
  }

  /** Note MIDI du « do » de la mélodie : au plus près de la note confortable, dans une tonalité facile à lire. */
  function transposer(notes, confortable, instrument) {
    const { bas, haut } = etendue(notes);
    const ideal = confortable - (bas + haut) / 2;
    let choix = null, cout = Infinity;
    for (let d = Math.floor(ideal) - 4; d <= ideal + 5; d++) {
      // Une altération de moins vaut bien un décalage d'un peu plus d'un demi-ton.
      const c = Math.abs(d - ideal) + 1.2 * ALTERATIONS[reste(d + INSTRUMENTS[instrument].ecart)];
      if (c < cout) { cout = c; choix = d; }
    }
    return choix;
  }

  /** Un obstacle par note, en secondes. Il s'arrête avant la note suivante : le temps de bouger ou de respirer. */
  function obstacles(notes, midiDo, bpm, niveau, instrument = 'sib') {
    const temps = 60 / bpm;
    const depart = (n) => (n.debut + Math.min(0.12 * n.duree, 0.12)) * temps;
    return notes.map((n, rang) => {
      const debut = depart(n);
      // Avant une respiration, la note est tenue jusqu'à ce qu'il reste juste le temps de respirer.
      // Même sans respiration, on n'attend jamais plus longtemps que cela entre deux obstacles.
      const largeur = Math.max((n.respire ? largeurMin(n.duree) : Math.min(n.duree * 0.5, 1.5)) * temps,
        notes[rang + 1] ? depart(notes[rang + 1]) - debut - niveau.souffle : 0);
      return {
        rang, nom: nommer(midiDo + n.demiTons, instrument, midiDo, n.diese), midi: midiDo + n.demiTons, debut, fin: debut + largeur,
        ouverture: niveau.ouverture, dehors: 0, sonne: 0, etat: 'attente',
      };
    });
  }

  /**
   * Fait vivre un obstacle pendant dt secondes. midi : hauteur de la trompette ; sonne : l'élève joue.
   * Renvoie 'passe' ou 'touche' au moment où le sort de l'obstacle est décidé, sinon null.
   */
  function juger(o, t, dt, midi, sonne) {
    if (o.etat !== 'attente' || t < o.debut) return null;
    const largeur = o.fin - o.debut;
    if (t <= o.fin) {
      if (Math.abs(midi - o.midi) > o.ouverture) o.dehors += dt;
      if (sonne) o.sonne += dt;
      // Petite tolérance : une attaque qui met un instant à se poser n'est pas une faute.
      if (o.dehors > Math.min(Math.max(0.14, largeur * 0.1), largeur * 0.4)) return (o.etat = 'touche');
      return null;
    }
    // Traverser en silence ne compte pas.
    return (o.etat = o.sonne >= largeur * 0.4 ? 'passe' : 'touche');
  }

  /** Trois étoiles sans faute ; chaque note ratée en coûte une, et la troisième met fin à la partie. */
  const etoiles = (ratees) => Math.max(0, 3 - ratees);

  // Combo : notes réussies à la suite. Il s'affiche à partir de 3, et la traînée d'étoiles grandit à chaque palier.
  const PALIERS_COMBO = [3, 8, 15];
  const enchainer = (combo, sort) => (sort === 'passe' ? combo + 1 : sort === 'touche' ? 0 : combo);
  const eclat = (combo) => PALIERS_COMBO.filter((p) => combo >= p).length;

  // Récompenses, dans l'ordre où elles se débloquent. etoiles : total gagné, toutes mélodies et difficultés réunies.
  const RECOMPENSES = [
    { type: 'qui', cle: 'trompette', nom: 'Trompette', etoiles: 0 }, { type: 'metal', cle: 'laiton', nom: 'Laiton', etoiles: 0 },
    { type: 'accessoire', cle: 'chapeau', nom: 'Chapeau', etoiles: 2 }, { type: 'qui', cle: 'cornet', nom: 'Cornet', etoiles: 5 },
    { type: 'accessoire', cle: 'lunettes', nom: 'Lunettes', etoiles: 9 }, { type: 'qui', cle: 'trombone', nom: 'Trombone', etoiles: 14 },
    { type: 'accessoire', cle: 'cape', nom: 'Cape', etoiles: 19 }, { type: 'qui', cle: 'cor', nom: "Cor d'harmonie", etoiles: 25 },
    { type: 'metal', cle: 'argent', nom: 'Argent', etoiles: 31 }, { type: 'qui', cle: 'tuba', nom: 'Tuba', etoiles: 38 },
    { type: 'metal', cle: 'arc', nom: 'Arc-en-ciel', etoiles: 46 }, { type: 'qui', cle: 'soubassophone', nom: 'Soubassophone', etoiles: 55 },
  ];
  const totalEtoiles = (records) => Object.values(records).reduce((a, b) => a + b, 0);
  const gagnees = (avant, apres) => RECOMPENSES.filter((x) => x.etoiles > avant && x.etoiles <= apres);

  // Progression. Une étoile, à n'importe quelle difficulté, ouvre la mélodie suivante ; toutes les mélodies d'un monde
  // ouvrent le monde suivant ; deux étoiles ouvrent la difficulté suivante de la même mélodie.
  const POUR_LA_SUITE = 1, POUR_LE_NIVEAU = 2;
  function progression(mondes, records) {
    const niveaux = Object.keys(NIVEAUX);
    const etoilesDe = (m, n) => records[`${m.id}/${n}`] || 0;
    const finie = (m) => niveaux.some((n) => etoilesDe(m, n) >= POUR_LA_SUITE);
    const mondeOuvert = (monde) => { const i = mondes.indexOf(monde); return i <= 0 || (mondeOuvert(mondes[i - 1]) && mondes[i - 1].melodies.every(finie)); };
    const mondeDe = (m) => mondes.find((x) => x.melodies.includes(m));
    const melodieOuverte = (m) => { const monde = mondeDe(m), i = monde.melodies.indexOf(m); return mondeOuvert(monde) && (!i || (melodieOuverte(monde.melodies[i - 1]) && finie(monde.melodies[i - 1]))); };
    const niveauOuvert = (m, n) => { const i = niveaux.indexOf(n); return melodieOuverte(m) && (!i || etoilesDe(m, niveaux[i - 1]) >= POUR_LE_NIVEAU); };
    return { etoilesDe, finie, mondeOuvert, melodieOuverte, niveauOuvert };
  }
  /** Ce qui vient de s'ouvrir entre deux états des records, en toutes lettres. */
  function nouveautes(mondes, avant, apres) {
    const a = progression(mondes, avant), b = progression(mondes, apres), liste = [];
    for (const monde of mondes) {
      const mondeNeuf = b.mondeOuvert(monde) && !a.mondeOuvert(monde);
      if (mondeNeuf) liste.push(`le monde « ${monde.nom} »`);
      for (const m of monde.melodies) {
        if (!mondeNeuf && b.melodieOuverte(m) && !a.melodieOuverte(m)) liste.push(`« ${m.titre} » (${m.detail})`);
        for (const [cle, n] of Object.entries(NIVEAUX).slice(1)) if (b.niveauOuvert(m, cle) && !a.niveauOuvert(m, cle)) liste.push(`le mode ${n.nom}`);
      }
    }
    return liste;
  }

  const Regles = { NIVEAUX, INSTRUMENTS, nommer, lire, etendue, transposer, obstacles, juger, etoiles, enchainer, eclat, RECOMPENSES, totalEtoiles, gagnees, progression, nouveautes };
  if (typeof module !== 'undefined') module.exports = Regles;
  else racine.Regles = Regles;
})(this);
