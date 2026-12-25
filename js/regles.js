// Règles du jeu : lecture des mélodies, obstacles, collisions, étoiles. Sans affichage, testable avec Node.
(function (racine) {
  'use strict';

  const DEGRES = { do: 0, 'ré': 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };

  // ouverture : demi-hauteur du passage, en demi-tons ; vies : la troisième note ratée met fin à la partie
  const NIVEAUX = {
    facile: { nom: 'Facile', ouverture: 2.6, vitesse: 0.8, vies: 3 },
    normal: { nom: 'Normal', ouverture: 1.8, vitesse: 1, vies: 3 },
    expert: { nom: 'Expert', ouverture: 1.1, vitesse: 1.1, enchaine: true, vies: 3 },
  };

  const APRES_SOUFFLE = 0.05;   // en temps : après une pause, l'obstacle suit de tout près le début de la note

  /**
   * Texte d'une mélodie → { notes: [{ demiTons (0 = do), debut, duree }], respirations: [début], temps, duree },
   * en temps. La mélodie garde toujours son nombre de temps : une respiration « v » est prise
   * sur la fin de la note qui précède (un temps sur une note longue, un demi-temps sur une noire), comme le fait un
   * instrumentiste. Un silence écrit d'un temps suffit à respirer : la note n'est pas coupée. En Expert, « (v) » est ignorée.
   */
  function lire(texte, niveau = NIVEAUX.facile) {
    let debut = 0, mesure = 0;
    const notes = [], respirations = [], temps = [];
    const mots = texte.trim().split(/\s+/);
    for (const [i, mot] of mots.entries()) {
      if (mot === 'v' || mot === '(v)') {
        if (mot === '(v)' && niveau.enchaine) continue;
        const note = notes.at(-1);
        let silence = 0;
        for (let k = i + 1; mots[k]?.startsWith('-'); k++) silence += Number(mots[k].split(':')[1] || 1);
        const coupe = Math.max(0, Math.min(note.duree >= 2 ? 1 : 0.5, 1 - silence));
        note.duree -= coupe;
        note.respire = true;
        respirations.push(debut - coupe);
        continue;
      }
      const m = /^(-|\+|do|ré|mi|fa|sol|la|si)(b|#)?([,']*)(?::([\d.]+))?$/.exec(mot);
      if (!m) throw new Error(`Note illisible : « ${mot} »`);
      const duree = m[4] ? Number(m[4]) : 1;
      if (m[1] === '+') { if (notes.length) notes.at(-1).duree += duree; }   // prolonge la note d'avant
      else if (m[1] !== '-') {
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

  /**
   * Un obstacle par note, en secondes. de et a : durée exacte de la note, celle qui s'allume à l'écran.
   * debut et fin : la partie jugée, un peu plus courte quand la note suivante s'enchaîne, pour laisser le temps de bouger.
   * attaque : dernier moment pour faire entendre le début de la note.
   * libre : à partir de là, se taire n'est pas une faute. Sur une note longue sans respiration notée, c'est le dernier temps.
   */
  function obstacles(notes, midiDo, bpm, niveau, instrument = 'sib') {
    const temps = 60 / bpm;
    return notes.map((n, rang) => {
      const avant = notes[rang - 1], apres = notes[rang + 1], bout = n.debut + n.duree;
      const enchainee = avant && avant.debut + avant.duree > n.debut - 0.01, suivie = apres && apres.debut < bout + 0.01;
      const debut = (n.debut + (enchainee ? Math.min(0.12, 0.12 * n.duree) : APRES_SOUFFLE)) * temps;
      const fin = (bout - (suivie ? Math.min(0.38, 0.38 * n.duree) : 0)) * temps;
      const souffle = n.respire ? 0 : n.duree >= 2 ? 1 : n.duree > 1 ? 0.5 : 0;
      const libre = Math.min(fin, (bout - souffle) * temps);
      return {
        rang, nom: nommer(midiDo + n.demiTons, instrument, midiDo, n.diese), midi: midiDo + n.demiTons, temps: n.duree,
        de: n.debut * temps, a: bout * temps,
        debut, fin, libre, attaque: debut + Math.min(0.45 * temps, (libre - debut) * 0.6), attaquee: false,
        ouverture: niveau.ouverture, dehors: 0, sonne: 0, etat: 'attente', eclaire: [],
      };
    });
  }

  /** Note tenue juste à l'instant t : retenu pour allumer la barre là où l'élève a vraiment joué. */
  function eclairer(o, t) {
    if (t < o.de || t > o.a) return;
    const dernier = o.eclaire.at(-1);
    if (dernier && t - dernier[1] < 0.12) dernier[1] = t; else o.eclaire.push([t, t]);
  }

  /**
   * Fait vivre un obstacle pendant dt secondes. midi : hauteur de la trompette ; sonne : l'élève joue.
   * Renvoie 'passe' ou 'touche' au moment où le sort de l'obstacle est décidé, sinon null.
   */
  function juger(o, t, dt, midi, sonne) {
    if (o.etat !== 'attente' || t < o.debut) return null;
    const largeur = o.libre - o.debut, juste = Math.abs(midi - o.midi) <= o.ouverture;
    if (t <= o.fin) {
      if (t > o.libre && !sonne) return null;   // il respire
      if (sonne && juste) o.attaquee = true;
      // Le début de la note doit être joué, et à la bonne hauteur.
      if (!o.attaquee && t > o.attaque) return (o.etat = 'touche');
      if (!juste) o.dehors += dt;
      if (sonne) o.sonne += dt;
      // Petite tolérance : une attaque qui met un instant à se poser n'est pas une faute.
      if (o.dehors > Math.min(Math.max(0.14, largeur * 0.1), largeur * 0.4)) return (o.etat = 'touche');
      return null;
    }
    // Traverser en silence ne compte pas.
    return (o.etat = o.attaquee && o.sonne >= largeur * 0.4 ? 'passe' : 'touche');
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

  const Regles = { NIVEAUX, INSTRUMENTS, nommer, lire, etendue, transposer, obstacles, eclairer, juger, etoiles, enchainer, eclat, RECOMPENSES, totalEtoiles, gagnees, progression, nouveautes };
  if (typeof module !== 'undefined') module.exports = Regles;
  else racine.Regles = Regles;
})(this);
