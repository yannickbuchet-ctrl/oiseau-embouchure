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

  // Respiration : la fin de la note longue, laissée vide. En pointillé dans l'alignement de la barre, avec la virgule des partitions.
  function respiration(ctx, x0, x1, y, active) {
    const e = 28, large = x1 - x0 - 6, cx = (x0 + x1) / 2;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x0 + 3, y - e / 2, large, e, 9);
    ctx.fillStyle = active ? 'rgba(255,255,255,.95)' : 'rgba(244,251,250,.72)'; ctx.fill();
    ctx.setLineDash([6, 5]); ctx.lineWidth = active ? 3 : 2; ctx.strokeStyle = C.encre; ctx.stroke();
    ctx.fillStyle = C.encre; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (large > 72) { ctx.font = `700 16px ${POLICE}`; ctx.fillText('respire', cx, y + 1); }
    ctx.font = `900 40px ${POLICE}`; ctx.lineWidth = 6; ctx.setLineDash([]); ctx.strokeStyle = C.nacre; ctx.lineJoin = 'round';
    ctx.strokeText(',', cx, y - 34); ctx.fillText(',', cx, y - 34);
    ctx.restore();
  }

  /**
   * La durée d'une note : une barre aussi longue que la note, découpée en temps. Elle s'allume temps par temps pendant que
   * la note dure ; la partie dorée est celle que l'élève a vraiment tenue.
   */
  function duree(ctx, o, xDe, parSeconde, y, tVu) {
    const e = 28, x0 = xDe + 2, large = (o.a - o.de) * parSeconde - 4, pas = ((o.a - o.de) * parSeconde) / o.temps, actif = tVu >= o.de && tVu < o.a;
    const barre = () => { ctx.beginPath(); ctx.roundRect(x0, y - e / 2, large, e, 9); };
    ctx.save();
    if (actif) { barre(); ctx.strokeStyle = 'rgba(255,224,130,.55)'; ctx.lineWidth = 14; ctx.stroke(); }
    barre(); ctx.fillStyle = o.etat === 'touche' ? '#77738f' : tVu >= o.a ? '#3a3560' : '#2a2352'; ctx.fill();
    ctx.save(); ctx.clip();
    if (actif) {   // le temps en cours
      const k = Math.floor((tVu - o.de) * parSeconde / pas);
      ctx.fillStyle = '#7d6bd6'; ctx.fillRect(x0 - 2 + k * pas, y - e / 2, pas, e);
    }
    ctx.fillStyle = '#ffcf4d';
    for (const [a, b] of o.eclaire) ctx.fillRect(xDe + (a - o.de) * parSeconde - 1, y - e / 2, (b - a) * parSeconde + 2, e);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x0, y - e / 2 + 3, large, 4);
    ctx.fillStyle = '#fff'; for (let k = 1; k < o.temps; k++) ctx.fillRect(xDe + k * pas - 1.5, y - e / 2, 3, e);
    ctx.restore();
    barre(); ctx.strokeStyle = actif ? '#fff' : C.nacre; ctx.lineWidth = actif ? 3.5 : 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#17123a'; ctx.fillStyle = '#fff';
    for (let k = 0; k < o.temps; k++) {   // le nom de la note, puis on compte les temps : do 2 3 4
      const w = Math.min(1, o.temps - k) * pas; if (k && w < pas) continue;
      ctx.font = `800 ${k ? 15 : Math.min(18, w * 0.42)}px ${POLICE}`;
      const texte = k ? String(k + 1) : o.nom, x = xDe + k * pas + w / 2;
      ctx.strokeText(texte, x, y + 1); ctx.fillText(texte, x, y + 1);
    }
    ctx.restore();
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

  racine.Dessin = { duree, respiration, trainee, annonce, nuage, noteDecor, POLICE };
})(this);
