// Déroulement du jeu : écrans, micro, sons et boucle d'animation.
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const toile = $('scene');
  const ctx = toile.getContext('2d');
  const { NIVEAUX } = Regles;
  const AIDES = {
    facile: 'Plus lent, grands passages. La mélodie va toujours jusqu\'au bout.',
    normal: 'À la vraie vitesse, avec 5 vies.',
    expert: 'Un peu plus rapide, passages étroits, 3 vies.',
  };

  // ---------------------------------------------------------------- Mémoire
  const CLE = 'oiseau-embouchure';
  const memoire = { confortable: null, niveau: 'facile', casque: false, seuil: 0.006, retard: 110, instrument: 'sib', records: {}, combos: {}, tenue: {}, toutOuvert: false };
  try { Object.assign(memoire, JSON.parse(localStorage.getItem(CLE)) || {}); } catch { /* navigation privée */ }
  if (!NIVEAUX[memoire.niveau]) memoire.niveau = 'facile';
  if (!Regles.INSTRUMENTS[memoire.instrument]) memoire.instrument = 'sib';
  const ESSAI = 'essai' in document.body.dataset;   // page d'essai : on peut tout débloquer d'un coup
  const tenue = memoire.tenue = { qui: 'trompette', metal: 'laiton', chapeau: false, lunettes: false, cape: false, ...memoire.tenue };
  const ouvert = (x) => (ESSAI && memoire.toutOuvert) || Regles.totalEtoiles(memoire.records) >= x.etoiles;
  for (const type of ['qui', 'metal']) if (!Regles.RECOMPENSES.some((x) => x.type === type && x.cle === tenue[type] && ouvert(x))) tenue[type] = type === 'qui' ? 'trompette' : 'laiton';
  function memoriser() { try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch { /* idem */ } }

  // ---------------------------------------------------------------- Son
  let audio = null, sortie = null, analyseur = null, flux = null;
  const tampon = new Float32Array(2048);

  async function ouvrirAudio() {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      sortie = audio.createGain();
      sortie.connect(audio.destination);
    }
    await audio.resume();
  }

  async function ouvrirMicro() {
    if (flux && flux.getAudioTracks()[0].readyState === 'live') return;
    // Ces traitements sont faits pour la voix : ils effaceraient une partie du son de l'embouchure.
    flux = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    analyseur = audio.createAnalyser();
    analyseur.fftSize = tampon.length;
    audio.createMediaStreamSource(flux).connect(analyseur);
  }

  function fermerMicro() {
    if (flux) flux.getTracks().forEach((p) => p.stop());
    flux = analyseur = null;
  }

  // Tic sans hauteur précise : le micro ne peut pas le prendre pour une note.
  function tic(quand, fort) {
    const duree = 0.03;
    const bruit = audio.createBuffer(1, audio.sampleRate * duree, audio.sampleRate);
    const d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    const source = audio.createBufferSource(), filtre = audio.createBiquadFilter(), gain = audio.createGain();
    source.buffer = bruit;
    filtre.type = 'highpass'; filtre.frequency.value = fort ? 2500 : 4500;
    gain.gain.value = fort ? 0.7 : 0.35;
    source.connect(filtre).connect(gain).connect(sortie);
    source.start(quand);
  }

  function noteGuide(quand, duree, midi) {
    const osc = audio.createOscillator(), filtre = audio.createBiquadFilter(), gain = audio.createGain();
    osc.type = 'sawtooth'; osc.frequency.value = Hauteur.versFreq(midi);
    filtre.type = 'lowpass'; filtre.frequency.value = 1400;
    gain.gain.setValueAtTime(0, quand);
    gain.gain.linearRampToValueAtTime(0.16, quand + 0.03);
    gain.gain.setValueAtTime(0.13, quand + duree * 0.75);
    gain.gain.linearRampToValueAtTime(0, quand + duree * 0.95);
    osc.connect(filtre).connect(gain).connect(sortie);
    osc.start(quand); osc.stop(quand + duree);
  }

  // Applaudissements : des claquements de bruit, plus nombreux avec les étoiles. Le micro ne sert plus à ce moment-là.
  function applaudir(etoiles) {
    const cadence = audio.sampleRate, duree = 2.6, son = audio.createBuffer(1, cadence * duree, cadence), d = son.getChannelData(0);
    for (let n = 0; n < [14, 60, 150, 320][etoiles]; n++) {
      const debut = Math.floor(Math.random() * (duree - 0.1) * cadence), long = Math.floor(cadence * 0.018), force = 0.12 + Math.random() * 0.2;
      for (let i = 0; i < long; i++) d[debut + i] += (Math.random() * 2 - 1) * force * (1 - i / long) ** 2;
    }
    const source = audio.createBufferSource(), filtre = audio.createBiquadFilter(), gain = audio.createGain(), t = audio.currentTime;
    source.buffer = son; filtre.type = 'bandpass'; filtre.frequency.value = 1500; filtre.Q.value = 0.6;
    gain.gain.setValueAtTime(0.5, t); gain.gain.setValueAtTime(0.5, t + 1.7); gain.gain.linearRampToValueAtTime(0, t + duree);
    source.connect(filtre).connect(gain).connect(sortie); source.start();
  }

  // Tous les sons d'une écoute ou d'une partie sont programmés d'avance ; on les coupe en changeant de sortie.
  function couperSons() {
    if (!audio) return;
    sortie.disconnect();
    sortie = audio.createGain();
    sortie.connect(audio.destination);
  }

  // ---------------------------------------------------------------- Hauteur jouée
  let modeDoigt = false, doigtY = null;
  let sauts = 0, brutAvant = null;        // sauts d'octave soudains, pour le retour des testeurs
  let recentes = [], derniereNote = -1;   // dernières mesures ; instant de la dernière note entendue

  /** Hauteur jouée maintenant (MIDI), ou null. */
  function ecouterMicro() {
    if (!analyseur) return null;
    analyseur.getFloatTimeDomainData(tampon);
    const r = Hauteur.detecter(tampon, audio.sampleRate, memoire.seuil);
    if (!r.freq) { recentes = []; brutAvant = null; return null; }
    const brut = Hauteur.versMidi(r.freq);
    if (brutAvant !== null && Math.abs(Math.abs(brut - brutAvant) - 12) < 0.7) sauts++;
    brutAvant = brut;
    recentes.push(brut);
    if (recentes.length > 3) recentes.shift();
    return Hauteur.mediane(recentes);
  }

  // ---------------------------------------------------------------- Écrans
  let ecran = 'accueil', partie = null;
  function montrer(nom) {
    ecran = nom;
    document.querySelectorAll('.ecran').forEach((e) => { e.hidden = e.id !== nom; });
    $('bandeau').hidden = nom !== 'jeu';
    if (nom === 'choix') remplirChoix();
    const premier = $(nom)?.querySelector('.principal');
    if (premier) premier.focus({ preventScroll: true });
  }

  function erreur(texte) { $('erreur').textContent = texte; $('erreur').hidden = !texte; }

  const PANNES = {
    NotAllowedError: 'Le micro est bloqué. Autorise-le dans les réglages du navigateur pour cette page, puis recommence.',
    NotFoundError: 'Aucun micro trouvé sur cet appareil.',
    NotReadableError: 'Le micro est déjà utilisé par une autre application. Ferme-la, puis recommence.',
  };

  $('avec-micro').onclick = async () => {
    erreur('');
    if (!navigator.mediaDevices) return erreur('Le micro ne marche que sur une page sécurisée (adresse en https).');
    try {
      await ouvrirAudio();
      await ouvrirMicro();
    } catch (e) {
      return erreur(PANNES[e.name] || `Le micro n'a pas pu démarrer (${e.name}).`);
    }
    modeDoigt = false;
    commencerReglage();
  };

  $('au-doigt').onclick = async () => {
    erreur('');
    fermerMicro();
    await ouvrirAudio();
    modeDoigt = true;
    montrer('choix');
  };

  // Note confortable : il faut la tenir une seconde et demie, sans trop bouger.
  let tenues = [], tempsTenu = 0;
  function commencerReglage() {
    tenues = []; tempsTenu = 0;
    $('passer-reglage').hidden = memoire.confortable === null;
    montrer('reglage');
  }
  function suivreReglage(midi, dt) {
    if (midi === null) tempsTenu = Math.max(0, tempsTenu - dt);
    else {
      if (tenues.length && Math.abs(midi - Hauteur.mediane(tenues)) > 2) { tenues = []; tempsTenu = 0; }
      tenues.push(midi);
      tempsTenu += dt;
    }
    if (tempsTenu === 0) tenues = [];
    $('tenue').style.width = `${Math.min(100, (tempsTenu / 1.5) * 100)}%`;
    if (tempsTenu >= 1.5) {
      memoire.confortable = Hauteur.mediane(tenues);
      memoriser();
      montrer('choix');
    }
  }
  $('passer-reglage').onclick = () => montrer('choix');
  $('refaire-reglage').onclick = () => (modeDoigt ? montrer('accueil') : commencerReglage());
  $('retour-accueil').onclick = () => { couperSons(); montrer('accueil'); };

  const dessinEtoiles = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

  function remplirChoix() {
    $('niveaux').replaceChildren(...Object.entries(NIVEAUX).map(([cle, n]) => {
      const b = document.createElement('button');
      b.textContent = n.nom;
      b.setAttribute('aria-pressed', cle === memoire.niveau);
      b.onclick = () => { memoire.niveau = cle; memoriser(); remplirChoix(); };
      return b;
    }));
    $('aide-niveau').textContent = AIDES[memoire.niveau];
    $('liste').replaceChildren(...MELODIES.map((m) => {
      const li = document.createElement('li');
      const jouer = document.createElement('button'), ecoute = document.createElement('button');
      const nom = document.createElement('span'), detail = document.createElement('small'), score = document.createElement('span');
      const combo = memoire.combos[`${m.id}/${memoire.niveau}`] || 0;
      nom.textContent = m.titre; detail.textContent = m.detail + (combo >= 3 ? ` · combo ${combo}` : ''); nom.append(detail);
      score.className = 'score';
      score.textContent = dessinEtoiles(memoire.records[`${m.id}/${memoire.niveau}`] || 0);
      jouer.className = 'jouer'; jouer.append(nom, score);
      jouer.onclick = () => lancer(m);
      ecoute.className = 'ecouter'; ecoute.textContent = '♪';
      ecoute.setAttribute('aria-label', `Écouter ${m.titre}`);
      ecoute.onclick = () => ecouterMelodie(m);
      li.append(jouer, ecoute);
      return li;
    }));
    $('casque').checked = memoire.casque;
    $('seuil').value = memoire.seuil;
    $('retard').value = memoire.retard;
    $('instrument').value = memoire.instrument;
    $('valeur-retard').textContent = `${memoire.retard} ms`;
  }
  $('casque').onchange = (e) => { memoire.casque = e.target.checked; memoriser(); };
  $('instrument').onchange = (e) => { memoire.instrument = e.target.value; memoriser(); };
  $('seuil').oninput = (e) => { memoire.seuil = Number(e.target.value); memoriser(); };
  $('retard').oninput = (e) => {
    memoire.retard = Number(e.target.value); $('valeur-retard').textContent = `${memoire.retard} ms`; memoriser();
  };

  function preparer(m) {
    const niveau = NIVEAUX[memoire.niveau];
    const lecture = Regles.lire(m.notes, niveau, m.bpm * niveau.vitesse);
    const midiDo = Regles.transposer(lecture.notes, memoire.confortable ?? 62, memoire.instrument);
    return { m, niveau, notes: lecture.notes, respirations: lecture.respirations, battements: lecture.temps, duree: lecture.duree, midiDo, bpm: m.bpm * niveau.vitesse };
  }

  let ecouteEnCours = null;
  async function ecouterMelodie(m) {
    await ouvrirAudio();
    couperSons();
    if (ecouteEnCours && ecouteEnCours.m === m && audio.currentTime < ecouteEnCours.fin) { ecouteEnCours = null; return; }
    const p = preparer(m), temps = 60 / p.bpm, t0 = audio.currentTime + 0.1;
    for (const n of p.notes) noteGuide(t0 + n.debut * temps, n.duree * temps, p.midiDo + n.demiTons);
    ecouteEnCours = { m, fin: t0 + p.duree * temps };
  }

  // ---------------------------------------------------------------- Partie
  let verrouEcran = null;
  async function lancer(m) {
    await ouvrirAudio();
    couperSons();
    ecouteEnCours = null;
    Effets.vider();
    mondeMenu = m.monde || 'jour';
    const p = preparer(m), temps = 60 / p.bpm;
    const { bas, haut } = Regles.etendue(p.notes);
    const depart = audio.currentTime + 0.3 + m.temps * temps;   // après une mesure de décompte
    // Première note donnée pendant le décompte, pour que l'élève sache d'où partir.
    noteGuide(audio.currentTime + 0.3, temps * 2, p.midiDo + p.notes[0].demiTons);
    for (let i = -m.temps; i < 0; i++) tic(depart + i * temps, i === -m.temps);
    // Rien pendant les respirations : le tic reprend avec la phrase suivante, sur le bon temps.
    for (const b of p.battements) tic(depart + b.debut * temps, b.rang % m.temps === 0);
    if (memoire.casque) for (const n of p.notes) noteGuide(depart + n.debut * temps, n.duree * temps, p.midiDo + n.demiTons);

    partie = {
      ...p, temps, depart, obstacles: Regles.obstacles(p.notes, p.midiDo, p.bpm, p.niveau, memoire.instrument),
      bas: p.midiDo + bas - 5, haut: p.midiDo + haut + 5,
      vies: p.niveau.vies, passes: 0, combo: 0, meilleurCombo: 0, choc: 0, dernier: null,
      midi: p.midiDo + p.notes[0].demiTons, pente: 0, sonne: false,
    };
    doigtY = null; derniereNote = -1; recentes = []; sauts = 0; brutAvant = null;
    $('titre-partie').textContent = m.titre;
    majBandeau();
    montrer('jeu');
    try { verrouEcran = await navigator.wakeLock?.request('screen'); } catch { /* facultatif */ }
  }

  function majBandeau() {
    $('vies').textContent = '♥'.repeat(partie.vies);
    $('compte').textContent = `${partie.passes} / ${partie.obstacles.length}`;
    const texte = partie.combo >= 3 ? `Combo ${partie.combo}` : '', badge = $('combo');
    if (badge.textContent === texte) return;
    badge.textContent = texte;
    badge.className = `eclat-${Regles.eclat(partie.combo)}`;
    // Petit bond à chaque note, plus grand toutes les 5 notes.
    const bond = partie.combo % 5 === 0 ? 1.6 : 1.15;
    if (texte && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      badge.animate([{ transform: `scale(${bond})` }, { transform: 'scale(1)' }], { duration: 350, easing: 'ease-out' });
    }
  }

  function terminer(auBout) {
    couperSons();
    verrouEcran?.release(); verrouEcran = null;
    const total = partie.obstacles.length, n = auBout ? Regles.etoiles(partie.passes, total) : 0;
    const cle = `${partie.m.id}/${memoire.niveau}`, avant = Regles.totalEtoiles(memoire.records);
    if (n > (memoire.records[cle] || 0)) { memoire.records[cle] = n; memoriser(); }
    const combo = partie.meilleurCombo, ancien = memoire.combos[cle] || 0, record = combo >= 3 && combo > ancien;
    if (record) { memoire.combos[cle] = combo; memoriser(); }
    $('combo-resultat').hidden = combo < 3;
    $('combo-resultat').textContent = combo === total ? `Combo parfait : les ${total} notes à la suite !`
      : `Meilleur combo : ${combo} notes à la suite.${record && ancien ? ' Nouveau record !' : ''}`;
    const nouveau = Regles.gagnees(avant, Regles.totalEtoiles(memoire.records));
    $('gagne').hidden = !nouveau.length;
    $('gagne').textContent = nouveau.length ? `Débloqué : ${nouveau.map((x) => x.nom).join(', ')} !` : '';
    $('vers-loge').hidden = !nouveau.length;
    $('titre-resultat').textContent = !auBout ? 'Plus de vies !' : ['Continue, ça vient !', 'Bien joué !', 'Très beau vol !', 'Vol parfait !'][n];
    $('etoiles').textContent = dessinEtoiles(n);
    $('etoiles').setAttribute('aria-label', `${n} étoile${n > 1 ? 's' : ''} sur 3`);
    $('detail-resultat').textContent = `${partie.passes} obstacle${partie.passes > 1 ? 's' : ''} passé${partie.passes > 1 ? 's' : ''} sur ${total}.`
      + (!auBout ? ' Essaie en Facile : la mélodie va toujours jusqu\'au bout.' : n === 0 ? ' Écoute la mélodie avec ♪ avant de recommencer.' : '');
    fin = { debut: performance.now() / 1000, etoiles: n };
    Effets.vider();
    applaudir(n);
    montrer('finale');
  }

  // ---------------------------------------------------------------- Aide et retour des testeurs
  let ecranAvantAide = 'accueil';
  document.querySelectorAll('.vers-aide').forEach((b) => {
    b.onclick = () => { ecranAvantAide = ecran;
      if (ecran === 'choix') { couperSons(); ecouteEnCours = null; }
      montrer('aide'); $('aide').scrollTop = 0; Retour.actualiser(etatPourRetour()); };
  });
  $('fermer-aide').onclick = () => montrer(ecranAvantAide);

  function etatPourRetour() {
    const ms = (s) => (s ? `${Math.round(s * 1000)} ms` : 'inconnu');
    return {
      reglages: `${NIVEAUX[memoire.niveau].nom}, retard ${memoire.retard} ms, seuil micro ${memoire.seuil}, casque ${memoire.casque ? 'oui' : 'non'}, notes ${memoire.instrument === 'sib' ? 'en si♭' : 'réelles'}`,
      depart: memoire.confortable === null ? 'pas réglée' : `${Math.round(Hauteur.versFreq(memoire.confortable))} Hz`,
      son: audio ? `${audio.sampleRate} Hz, sortie ${ms(audio.outputLatency || audio.baseLatency)}` : 'pas démarré',
      partie: partie ? `${partie.m.titre}, ${partie.passes} / ${partie.obstacles.length} passés, meilleur combo ${partie.meilleurCombo}, ${sauts} saut(s) d'octave` : 'aucune',
    };
  }

  function montrerEcoute() {
    let texte = 'Pour tester le micro ici, lance d\'abord «\u00a0Jouer à l\'embouchure\u00a0».';
    if (analyseur && audio.state === 'suspended') texte = 'Le micro attend\u00a0: la partie est en pause.';
    else if (analyseur) {
      const midi = ecouterMicro();
      texte = midi === null ? 'Micro\u00a0: aucune note entendue. Joue un son pour vérifier.' : `Micro\u00a0: j'entends «\u00a0${Regles.nommer(midi, memoire.instrument)}\u00a0» (${Math.round(Hauteur.versFreq(midi))} Hz).`;
    }
    if ($('ecoute').textContent !== texte) $('ecoute').textContent = texte;
  }

  // audio.suspend() arrête l'horloge du jeu et les sons programmés : tout reprend exactement au même endroit.
  async function mettreEnPause() {
    if (ecran !== 'jeu') return;
    montrer('en-pause');
    await audio.suspend();
  }
  $('pause').onclick = mettreEnPause;
  toile.addEventListener('click', () => { if (ecran === 'finale' && performance.now() / 1000 - fin.debut > 0.5) montrer('resultat'); });
  $('reprendre').onclick = async () => { partie.dernier = null; montrer('jeu'); await audio.resume(); };
  $('recommencer').onclick = $('rejouer').onclick = () => lancer(partie.m);
  $('quitter').onclick = $('autre').onclick = async () => { couperSons(); await audio.resume(); montrer('choix'); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) mettreEnPause(); });

  // ---------------------------------------------------------------- La loge : personnages, couleurs et accessoires
  let ecranAvantLoge = 'choix';
  const boutonsLoge = Regles.RECOMPENSES.map((x) => {
    const b = document.createElement('button');
    b.onclick = () => {
      if (x.type === 'accessoire') tenue[x.cle] = !tenue[x.cle]; else tenue[x.type] = x.cle;
      memoriser(); remplirLoge();
    };
    $(`loge-${x.type}`).append(b);
    return b;
  });
  function remplirLoge() {
    const total = Regles.totalEtoiles(memoire.records), suivant = Regles.RECOMPENSES.find((x) => !ouvert(x));
    $('bilan').textContent = suivant ? `Tu as ${total} ★. Prochaine surprise à ${suivant.etoiles} ★.` : 'Tout est débloqué !';
    Regles.RECOMPENSES.forEach((x, i) => {
      const b = boutonsLoge[i], libre = ouvert(x);
      b.disabled = !libre;
      b.textContent = libre ? x.nom : `${x.nom} · ${x.etoiles} ★`;
      b.setAttribute('aria-pressed', x.type === 'accessoire' ? tenue[x.cle] : tenue[x.type] === x.cle);
    });
    $('tout-ouvrir').hidden = !ESSAI || memoire.toutOuvert;
  }
  function ouvrirLoge() { ecranAvantLoge = ecran; couperSons(); ecouteEnCours = null; remplirLoge(); montrer('loge'); }
  $('vers-loge-choix').onclick = $('vers-loge').onclick = ouvrirLoge;
  $('fermer-loge').onclick = () => montrer(ecranAvantLoge);
  $('tout-ouvrir').onclick = () => { memoire.toutOuvert = true; memoriser(); remplirLoge(); };
  const apercu = $('apercu').getContext('2d');

  // Commande au doigt, à la souris ou au clavier
  const touches = new Set();
  toile.addEventListener('pointerdown', (e) => { doigtY = e.clientY; toile.setPointerCapture(e.pointerId); });
  toile.addEventListener('pointermove', (e) => { if (doigtY !== null) doigtY = e.clientY; });
  for (const fin of ['pointerup', 'pointercancel']) toile.addEventListener(fin, () => { doigtY = null; });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') mettreEnPause();
    if (ecran === 'finale') montrer('resultat');
    if (ecran === 'jeu' && e.key.startsWith('Arrow')) { touches.add(e.key); e.preventDefault(); }
  });
  addEventListener('keyup', (e) => touches.delete(e.key));

  // ---------------------------------------------------------------- Animation
  let largeur = 0, hauteur = 0;
  function dimensionner() {
    const echelle = Math.min(devicePixelRatio || 1, 2);
    largeur = innerWidth; hauteur = innerHeight;
    toile.width = largeur * echelle; toile.height = hauteur * echelle;
    ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  }
  addEventListener('resize', dimensionner);
  dimensionner();

  const HAUT_LIBRE = 60;   // place du bandeau
  const versY = (midi) => HAUT_LIBRE + ((partie.haut - midi) / (partie.haut - partie.bas)) * (hauteur - HAUT_LIBRE - 20);
  const depuisY = (y) => partie.haut - ((y - HAUT_LIBRE) / (hauteur - HAUT_LIBRE - 20)) * (partie.haut - partie.bas);
  const parSeconde = () => Math.max(95, Math.min(largeur * 0.2, 190)) / partie.temps;
  const abscisse = () => Math.max(70, largeur * 0.22);
  const rayon = () => borner(Math.min(largeur, hauteur) * 0.03, 19, 27);
  let mondeMenu = 'nuit', fin = null;
  const borner = (v, a, b) => Math.min(b, Math.max(a, v));

  function avancer(t, dt) {
    const p = partie, retard = modeDoigt ? 0 : memoire.retard / 1000;
    let cible = null;
    if (modeDoigt) {
      if (doigtY !== null) cible = depuisY(doigtY);
      else if (touches.has('ArrowUp')) cible = p.midi + 1.5;
      else if (touches.has('ArrowDown')) cible = p.midi - 1.5;
      else if (touches.has('ArrowRight')) cible = p.midi;
    // Pendant le décompte, le haut-parleur donne la première note : on n'écoute pas encore.
    } else if (t > -p.temps) {
      cible = ecouterMicro();
      // Une inspiration peut siffler dans l'aigu : ce qui est très loin de la mélodie n'est pas une note.
      if (cible !== null && (cible > p.haut + 7 || cible < p.bas - 7)) cible = null;
    }

    const avant = p.midi;
    if (cible !== null) {
      derniereNote = t;
      p.midi += (borner(cible, p.bas - 1, p.haut + 1) - p.midi) * (1 - Math.exp(-dt / 0.035));
    } else if (t - derniereNote > 0.3 && p.obstacles.some((o) => o.etat === 'attente' && t - retard >= o.debut && t - retard <= o.fin)) {
      p.midi = Math.max(p.bas, p.midi - 5 * dt);   // la trompette ne descend qu'au passage d'une note ; entre deux, elle plane
    }
    p.sonne = cible !== null;
    p.pente += ((-(p.midi - avant) / Math.max(dt, 0.001)) * 0.03 - p.pente) * Math.min(1, dt * 10);
    p.choc = Math.max(0, p.choc - dt * 2.5);

    for (const o of p.obstacles) {
      const sort = Regles.juger(o, t - retard, dt, p.midi, t - derniereNote < 0.12);
      p.combo = Regles.enchainer(p.combo, sort);
      p.meilleurCombo = Math.max(p.meilleurCombo, p.combo);
      if (sort === 'passe') {
        p.passes++;
        Effets.eclore(abscisse() + 20, versY(p.midi), Regles.eclat(p.combo));
        if (p.combo % 5 === 0) Effets.mot(borner(abscisse() + 60, 100, largeur - 100), versY(p.midi) - 55, p.combo);
      }
      if (sort === 'touche') {
        p.choc = 1;
        Effets.rater(abscisse(), versY(p.midi));
        if (p.niveau.vies && --p.vies === 0) { majBandeau(); return terminer(false); }
      }
      if (sort) majBandeau();
    }
    if (t > p.duree * p.temps + 0.6) terminer(true);
  }

  function dessinerPartie(t) {
    const p = partie;
    const vitesse = parSeconde(), xTrompette = abscisse(), monde = Mondes.MONDES[p.m.monde || 'jour'], eclat = Regles.eclat(p.combo);
    const tVu = t - (modeDoigt ? 0 : memoire.retard / 1000);
    ctx.save();
    if (p.choc > 0 && !Effets.calme.matches) ctx.translate(Math.sin(t * 60) * 5 * p.choc, Math.cos(t * 47) * 3 * p.choc);
    monde.decor(ctx, largeur, hauteur, t * vitesse, { t: t + 60, eclat, progres: p.passes / p.obstacles.length, sonne: p.sonne });
    Effets.dessiner(ctx);
    for (const o of p.obstacles) {
      const x = xTrompette + (o.debut - tVu) * vitesse, l = (o.fin - o.debut) * vitesse;
      if (x > largeur || x + l < 0) continue;
      monde.obstacle(ctx, x, l, versY(o.midi + o.ouverture), versY(o.midi - o.ouverture), hauteur, o, t + 60);
    }
    let inspire = false;
    for (const debut of p.respirations) {
      const avant = p.obstacles.findLast((o) => o.debut < debut * p.temps), apres = p.obstacles.find((o) => o.debut > debut * p.temps);
      if (tVu > avant.fin && tVu < apres.debut) inspire = !p.sonne;
      const x0 = xTrompette + (avant.fin - tVu) * vitesse, x1 = xTrompette + (apres.debut - tVu) * vitesse;
      if (x1 > 0 && x0 < largeur) Dessin.respiration(ctx, x0, x1, (versY(avant.midi) + versY(apres.midi)) / 2);
    }
    Dessin.trainee(ctx, xTrompette, versY(p.midi), rayon(), eclat, t);
    Personnages.dessiner(ctx, xTrompette, versY(p.midi), rayon(), { pente: p.pente, sonne: p.sonne, choc: p.choc, t: t + 60, inspire, eclat,
      grave: borner((p.haut - p.midi) / (p.haut - p.bas), 0, 1) }, tenue);
    ctx.restore();
    if (t < 0) Dessin.annonce(ctx, largeur, hauteur, String(borner(Math.ceil(-t / p.temps), 1, p.m.temps)));
  }

  let avantImage = 0;
  function image(maintenant) {
    requestAnimationFrame(image);
    const dtImage = Math.min(0.1, (maintenant - avantImage) / 1000);
    avantImage = maintenant;
    if (ecran === 'jeu') {
      const t = audio.currentTime - partie.depart;
      const dt = partie.dernier === null ? 0 : borner(t - partie.dernier, 0, 0.1);
      partie.dernier = t;
      avancer(t, dt);
      if (ecran === 'jeu') {
        Effets.animer(dt, largeur, hauteur, Regles.eclat(partie.combo));
        Effets.avancer(dt, parSeconde());
        dessinerPartie(t);
      }
    } else if (ecran === 'en-pause') {
      dessinerPartie(partie.dernier ?? 0);
    } else if (ecran === 'finale' || ecran === 'resultat') {
      const s = maintenant / 1000 - fin.debut;
      if (ecran === 'finale' && s > 3) montrer('resultat');
      fin.monte = ecran === 'resultat' ? (fin.monte || 0) + dtImage * 2.5 : 0;
      Mondes.scene(ctx, largeur, hauteur, s, { etoiles: fin.etoiles, tenue, resultat: fin.monte });
      if (fin.etoiles && Math.random() < fin.etoiles * dtImage * 9 && !Effets.calme.matches) Effets.confetti(largeur);
      Effets.avancer(dtImage); Effets.dessiner(ctx);
    } else {
      const s = maintenant / 1000;
      Mondes.MONDES[mondeMenu].decor(ctx, largeur, hauteur, s * 30, { t: s, eclat: 1, progres: 0.6 });
      if (ecran === 'loge') {
        const toile2 = $('apercu'), l = toile2.clientWidth * 2, h = toile2.clientHeight * 2;
        if (toile2.width !== l) { toile2.width = l; toile2.height = h; }
        apercu.setTransform(2, 0, 0, 2, 0, 0); apercu.clearRect(0, 0, l, h);
        Personnages.dessiner(apercu, l / 4, h / 4 + 10 + Math.sin(s * 3) * 4, 31, { t: s, eclat: 1, sonne: s % 4 > 2.6, grave: 0.5 + 0.5 * Math.sin(s * 2) }, tenue);
        return;
      }
      let midi = null;
      if (ecran === 'aide' && Math.floor(s * 5) !== Math.floor((s - dtImage) * 5)) montrerEcoute();
      if (ecran === 'reglage') { midi = ecouterMicro(); suivreReglage(midi, dtImage); }
      Personnages.dessiner(ctx, largeur * 0.5, Math.max(46, hauteur * 0.09) + Math.sin(s * 2) * 8, 22, { sonne: midi !== null, t: s, eclat: 1 }, tenue);
    }
  }
  requestAnimationFrame(image);
})();
