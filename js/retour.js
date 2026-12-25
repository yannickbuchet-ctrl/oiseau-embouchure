// Aide aux testeurs : conseils selon le souci coché, et message de retour que le testeur envoie lui-même.
(function (racine) {
  'use strict';

  const VERSION = '0.7 (test), 25/12/2026';
  const SOUCIS = [
    ["La trompette ne réagit pas", "Vérifie que le navigateur a le droit d'utiliser le micro, puis rapproche l'embouchure. Dans les réglages, mets « Micro moins sensible » tout à gauche."],
    ["La trompette bouge alors que personne ne joue", 'Il y a sans doute du bruit autour. Dans les réglages, augmente « Micro moins sensible ».'],
    ["Je joue en rythme, mais la trompette arrive trop tard", 'Dans les réglages, augmente « Retard des obstacles ». Évite les écouteurs Bluetooth : ils ajoutent du retard.'],
    ["C'est trop aigu ou trop grave pour moi", 'Dans les réglages, choisis « Changer ma note de départ » et tiens un son plus confortable.'],
    ["La trompette saute brusquement très haut ou très bas", 'Ça se corrige dans le jeu, pas de ton côté. Précise dans ton avis si ton son était plutôt grave ou aigu.'],
    ["Je n'ai pas le temps de respirer", "On respire sur la fin des notes longues, là où une virgule est dessinée : lâche la note dès que la barre s'arrête. En Facile, le tempo est plus lent. Dis-nous à quel endroit de la mélodie tu manques d'air."],
    ['Les passages sont trop étroits', 'Essaie en Facile. Si tu y es déjà, dis-le dans ton avis.'],
    ['Les passages sont trop larges, trop facile', 'Gagne 2 étoiles pour ouvrir le mode Normal, puis le mode Expert.'],
    ["L'image est saccadée ou mal affichée", 'Ferme les autres applications et essaie de tourner le téléphone. Une capture d\'écran nous aidera.'],
  ].map((s) => s.map((t) => t.replace(/ ([:»!?])/g, '\u00a0$1').replace(/« /g, '«\u00a0')));

  const $ = (id) => document.getElementById(id);
  let etat = {};
  const coches = new Set();

  $('soucis').append(...SOUCIS.map(([souci, conseil], i) => {
    const bloc = document.createElement('div'), label = document.createElement('label');
    const coche = document.createElement('input'), aide = document.createElement('p');
    coche.type = 'checkbox';
    aide.textContent = conseil; aide.hidden = true; aide.id = `conseil-${i}`;
    coche.setAttribute('aria-describedby', aide.id);
    coche.onchange = () => {
      aide.hidden = !coche.checked;
      if (coche.checked) coches.add(souci); else coches.delete(souci);
      composer();
    };
    label.append(coche, souci);
    bloc.append(label, aide);
    return bloc;
  }));

  function composer() {
    $('message').textContent = [
      `Retour de test — La trompette volante ${VERSION}`,
      '',
      `Joué avec : ${$('source').value}`,
      `Remarqué : ${coches.size ? [...coches].map((s) => `\n- ${s}`).join('') : 'aucun souci coché'}`,
      `Avis : ${$('avis').value.trim() || '(rien)'}`,
      '',
      `Dernière partie : ${etat.partie}`,
      `Réglages : ${etat.reglages}`,
      `Note de départ : ${etat.depart}`,
      `Son : ${etat.son}`,
      `Écran : ${innerWidth} × ${innerHeight}`,
      `Navigateur : ${navigator.userAgent}`,
    ].join('\n');
    return $('message').textContent;
  }
  $('avis').oninput = $('source').onchange = composer;

  $('envoyer').onclick = async () => {
    const text = composer();
    const dire = (t) => { $('envoi').textContent = t; };
    // Sur téléphone : le menu de partage habituel (messages, mail…). Ailleurs : copie.
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ text }); return dire('Merci pour ton retour !'); }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      dire('Message copié. Colle-le dans un message à la personne qui t\'a donné le lien. Merci !');
    } catch {
      $('message').closest('details').open = true;
      dire('La copie n\'a pas marché : sélectionne le message ci-dessus et copie-le à la main.');
    }
  };

  racine.Retour = { actualiser(nouvelEtat) { etat = nouvelEtat; composer(); } };
})(this);
