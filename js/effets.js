// Étincelles, mots d'encouragement, étoiles filantes, feux d'artifice et confettis.
(function (racine) {
  'use strict';
  const COULEURS = ['#ff8fb1', '#ffd166', '#7fe3d4', '#c9b3ff', '#fff3d6'];
  const MOTS = ['Bien !', 'Super !', 'Bravo !', 'Magnifique !', 'Incroyable !'];
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const MAX = 220;
  let grains = [], mots = [], fusee = 0, filante = 0;
  const hasard = (a, b) => a + Math.random() * (b - a);
  const couleur = () => COULEURS[Math.floor(Math.random() * COULEURS.length)];
  const ajouter = (g) => { if (grains.length < MAX) grains.push({ vx: 0, vy: 0, poids: 0, age: 0, taille: 4, angle: 0, forme: 'rond', ...g }); };

  function vider() { grains = []; mots = []; fusee = filante = 0; }
  function eclore(x, y, force) {
    const n = calme.matches ? 4 : 8 + force * 4;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28, v = hasard(70, 150 + force * 40);
      ajouter({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, poids: 170, vie: hasard(0.6, 1.1), couleur: couleur(), forme: i % 2 ? 'note' : 'rond', taille: hasard(3, 5) });
    }
  }
  function mot(x, y, combo) { mots.push({ x, y, age: 0, texte: MOTS[Math.min(MOTS.length, combo / 5) - 1] }); }
  function crier(x, y, texte) { mots.push({ x, y, age: 0, texte }); }
  function rater(x, y) {
    for (let i = 0; i < 7; i++) ajouter({ x, y, vx: hasard(-90, 40), vy: hasard(-70, 50), poids: 60, vie: hasard(0.4, 0.8), couleur: '#a7a4bf', taille: hasard(4, 8) });
  }
  function feu(x, y) {
    const c = couleur(), c2 = couleur(), n = calme.matches ? 10 : 34;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28, v = i % 2 ? 130 : 85;
      ajouter({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, poids: 45, vie: hasard(0.9, 1.4), couleur: i % 2 ? c : c2, forme: 'trait', taille: 3 });
    }
  }
  function confetti(l) {
    ajouter({ x: hasard(0, l), y: -10, vx: hasard(-30, 30), vy: hasard(70, 140), poids: 15, vie: 5, couleur: couleur(), forme: 'papier', taille: hasard(5, 8), angle: hasard(0, 6) });
  }
  function animer(dt, l, h, eclat) {
    if (calme.matches) return;
    if (eclat >= 2 && (filante -= dt) <= 0) {
      filante = hasard(0.8, 1.8);
      ajouter({ x: hasard(l * 0.3, l), y: hasard(20, h * 0.3), vx: -420, vy: 170, vie: 0.8, couleur: '#fff3d6', forme: 'filante', taille: 3 });
    }
    if (eclat >= 3 && (fusee -= dt) <= 0) { fusee = hasard(0.7, 1.2); feu(hasard(l * 0.25, l * 0.95), hasard(h * 0.12, h * 0.42)); }
  }
  function avancer(dt, defile = 0) {
    for (const g of grains) { g.age += dt; g.vy += g.poids * dt; g.x += (g.vx - (g.forme === 'filante' ? 0 : defile)) * dt; g.y += g.vy * dt; g.angle += dt * 4; }
    grains = grains.filter((g) => g.age < g.vie);
    for (const m of mots) { m.age += dt; m.y -= 45 * dt; }
    mots = mots.filter((m) => m.age < 1.1);
  }
  function dessiner(ctx) {
    ctx.save(); ctx.lineCap = 'round';
    for (const g of grains) {
      ctx.globalAlpha = Math.min(1, (1 - g.age / g.vie) * 1.6); ctx.fillStyle = ctx.strokeStyle = g.couleur;
      if (g.forme === 'note') { ctx.save(); ctx.translate(g.x, g.y); ctx.scale(0.7, 0.7); racine.Dessin.noteDecor(ctx, 0, 0, false); ctx.restore(); }
      else if (g.forme === 'trait' || g.forme === 'filante') {
        const k = g.forme === 'filante' ? 0.16 : 0.07;
        ctx.lineWidth = g.taille; ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - g.vx * k, g.y - g.vy * k); ctx.stroke();
      } else if (g.forme === 'papier') { ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.angle); ctx.fillRect(-g.taille / 2, -g.taille / 4, g.taille, g.taille * Math.abs(Math.cos(g.angle))); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(g.x, g.y, g.taille, 0, 7); ctx.fill(); }
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const m of mots) {
      const s = Math.min(1, m.age * 8);
      ctx.globalAlpha = Math.min(1, (1.1 - m.age) * 3);
      ctx.font = `800 ${Math.round(28 * s) + 1}px ${racine.Dessin.POLICE}`;
      ctx.lineWidth = 7; ctx.strokeStyle = '#102a33'; ctx.strokeText(m.texte, m.x, m.y); ctx.fillStyle = '#ffd166'; ctx.fillText(m.texte, m.x, m.y);
    }
    ctx.restore();
  }
  racine.Effets = { vider, eclore, mot, crier, rater, feu, confetti, animer, avancer, dessiner, calme };
})(this);
