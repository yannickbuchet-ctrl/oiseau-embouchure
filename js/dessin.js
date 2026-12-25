// Dessins communs à tous les mondes : nuages, notes, bulle de respiration, traînée du combo, décompte. Tout est tracé, sans image.
(function (racine) {
  'use strict';

  const C = { encre: '#102a33', ciel: '#8fd0dc', portee: '#5fa9b8', nuage: '#c9ebef', loin: '#6fb7b4', laiton: '#f2b134',
    reflet: '#ffdf8f', ombre: '#c07f12', nacre: '#f4fbfa', rouge: '#e8503f', passe: '#7ccf8a', gris: '#9fb0b3' };
  const POLICE = 'ui-rounded, "Arial Rounded MT Bold", Nunito, "Segoe UI", system-ui, sans-serif';
  const modulo = (a, b) => ((a % b) + b) % b;

  function nuage(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7); ctx.arc(x + r * 1.1, y - r * 0.35, r * 1.2, 0, 7); ctx.arc(x + r * 2.4, y, r * 0.9, 0, 7);
    ctx.fill();
  }

  function noteDecor(ctx, x, y, double) {
    const tete = (dx) => { ctx.beginPath(); ctx.ellipse(x + dx, y, 7, 5, -0.35, 0, 7); ctx.fill(); ctx.fillRect(x + dx + 4.5, y - 28, 2.5, 27); };
    tete(0);
    if (double) { tete(22); ctx.fillRect(x + 4.5, y - 30, 24.5, 6); }
    else { ctx.beginPath(); ctx.moveTo(x + 6, y - 28); ctx.quadraticCurveTo(x + 18, y - 20, x + 13, y - 9); ctx.quadraticCurveTo(x + 13, y - 18, x + 6, y - 19); ctx.fill(); }
  }

  // Pause pour respirer : une bulle d'air entre deux obstacles.
  function respiration(ctx, x0, x1, y) {
    y += 62;   // sous la trompette, pour rester lisible
    const cx = (x0 + x1) / 2;
    ctx.font = `700 17px ${POLICE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = C.nacre; ctx.strokeStyle = C.encre; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cx - 46, y - 18, 92, 36, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.encre; ctx.fillText('respire', cx, y);
  }

  // Traînée d'étoiles du combo, derrière la trompette. force : de 0 (rien) à 3.
  function trainee(ctx, x, y, r, force, t) {
    const nombre = force * 5;
    ctx.save();
    ctx.lineWidth = 1.5; ctx.strokeStyle = C.encre; ctx.lineJoin = 'round';
    for (let i = 0; i < nombre; i++) {
      const vie = modulo(t * 0.9 + i / nombre, 1), taille = r * (0.2 + 0.08 * force) * (1 - vie * 0.5);
      ctx.save();
      ctx.globalAlpha = 1 - vie;
      ctx.translate(x - r * (1 + vie * (2 + force)), y + r * (0.5 + vie) * Math.sin(i * 2.4));
      ctx.rotate(t * 2 + i);
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const rayon = k % 2 ? taille * 0.45 : taille, a = (k * Math.PI) / 5;
        ctx.lineTo(rayon * Math.sin(a), -rayon * Math.cos(a));
      }
      ctx.closePath(); ctx.fillStyle = i % 3 ? C.reflet : C.nacre; ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function annonce(ctx, l, h, texte) {
    ctx.font = `700 ${Math.min(96, h * 0.2)}px ${POLICE}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 12; ctx.strokeStyle = C.nacre; ctx.strokeText(texte, l / 2, h * 0.3);
    ctx.fillStyle = C.encre; ctx.fillText(texte, l / 2, h * 0.3);
  }

  racine.Dessin = { respiration, trainee, annonce, nuage, noteDecor, POLICE };
})(this);
