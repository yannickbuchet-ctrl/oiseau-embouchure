// Monde « Le grand concert » : une salle d'opéra dont les loges se remplissent, et un compositeur de marbre qui se réveille.
(function (racine) {
  'use strict';
  const { Mondes } = racine;
  const { ENCRE, LAITON, GRIS, modulo, sort, lueur, fond, mine, clavier, rebord, flamme, fabrique, livres, rideau } = Mondes.outils;
  const VIVES = ['#ffd166', '#ff9aa8', '#9be8c8', '#a9c8ff'];

  function buste(ctx, x, y, r, a, h) {
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(x - r * 1.05, y + r * 2.1, r * 2.1, 14); ctx.fillStyle = '#e9e2d0'; ctx.fillRect(x - r * 0.85, y + r * 2.1 + 14, r * 1.7, h);
    ctx.fillStyle = '#d3cab4'; for (const k of [-0.5, 0, 0.5]) ctx.fillRect(x + k * r - 4, y + r * 2.1 + 14, 8, h);
    lueur(ctx, x, y, r * (2 + 0.35 * a.eclat));
    ctx.fillStyle = '#ddd5c2'; ctx.beginPath(); ctx.ellipse(x, y + r * 2, r * 1.35, r * 0.85, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x - r * 0.35, y + r * 0.7, r * 0.7, r * 0.7);
    ctx.fillStyle = '#fffaf0'; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + s * r * (0.72 + 0.13 * k), y - r * 0.55 + k * r * 0.4, r * 0.33, 0, 7); ctx.fill(); }   // perruque
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(x + k * r * 0.32, y - r * (0.95 - Math.abs(k) * 0.1), r * 0.32, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#f0e8d6'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, r * 0.95, 0, 0, 7); ctx.fill();
    mine(ctx, x, y + r * 0.08, r * 0.95, a.eclat, '#6d5a3c', '#f3bfa8');
    ctx.fillStyle = '#e8445a'; ctx.beginPath(); ctx.moveTo(x, y + r * 1.3); ctx.lineTo(x - r * 0.45, y + r * 1.02); ctx.lineTo(x - r * 0.45, y + r * 1.58); ctx.lineTo(x + r * 0.45, y + r * 1.02); ctx.lineTo(x + r * 0.45, y + r * 1.58); ctx.fill();
  }
  function decor(ctx, l, h, avance, a) {
    fond(ctx, l, h, 'classique', [[0, '#072b33'], [0.5, '#12594f'], [1, '#3c8a63']]);
    // Loges : le public arrive à mesure que les notes sont réussies
    const pas = 148, d = avance * 0.2, e = h * 0.24;
    for (let i = Math.floor(d / pas) - 1; i * pas < d + l + pas; i++) for (let b = 0; b < 3; b++) {
      const x = i * pas - d, y = h * 0.13 + b * e;
      ctx.fillStyle = '#0a2f33'; ctx.beginPath(); ctx.roundRect(x + 16, y, pas - 32, e * 0.72, [50, 50, 0, 0]); ctx.fill();
      ctx.fillStyle = '#9c2f45'; ctx.beginPath(); ctx.moveTo(x + 16, y + 30); ctx.quadraticCurveTo(x + 36, y + 6, x + 60, y + 2); ctx.quadraticCurveTo(x + 50, y + e * 0.4, x + 16, y + e * 0.6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + pas - 16, y + 30); ctx.quadraticCurveTo(x + pas - 36, y + 6, x + pas - 60, y + 2); ctx.quadraticCurveTo(x + pas - 50, y + e * 0.4, x + pas - 16, y + e * 0.6); ctx.fill();
      for (let k = 0; k < 2; k++) { const s = i * 7 + b * 3 + k; if (sort(s) > 0.15 + 0.85 * a.progres) continue;
        const px = x + 54 + k * 38, py = y + e * 0.5 - Math.abs(Math.sin(a.t * 4 + s)) * 4 * a.eclat;
        ctx.fillStyle = ['#d98b5f', '#8a5a3c', '#f0c39b'][modulo(s, 3)]; ctx.beginPath(); ctx.arc(px, py, 10, 0, 7); ctx.fill(); ctx.fillStyle = ['#3d6fb0', '#c9a24a', '#8d5bb0'][modulo(s, 3)]; ctx.beginPath(); ctx.ellipse(px, py + 22, 14, 14, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(px - 14, py + 21, 28, 14); }
      ctx.fillStyle = '#b98f3a'; ctx.beginPath(); ctx.roundRect(x + 4, y + e * 0.66, pas - 8, e * 0.2, 6); ctx.fill(); ctx.fillStyle = '#e2bd66'; ctx.fillRect(x + 4, y + e * 0.66, pas - 8, 5);
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + 28 + k * 31, y + e * 0.78, 5, 0, 7); ctx.fill(); }
    }
    buste(ctx, l * 0.7, h * 0.33, Math.min(l * 0.15, h * 0.115), a, h);
    // Lampes de scène au premier plan
    for (let i = Math.floor(avance * 0.5 / 120) - 1; i * 120 < avance * 0.5 + l + 120; i++) {
      const x = i * 120 - avance * 0.5, on = sort(i + 5) < 0.2 + 0.8 * a.progres; if (on) lueur(ctx, x, h - 54, 46);
      ctx.fillStyle = on ? '#ffe9a0' : '#7d6a3a'; ctx.beginPath(); ctx.arc(x, h - 46, 13, Math.PI, 0); ctx.fill();
    }
    clavier(ctx, l, h, avance, a, '#fbf3df', VIVES);
  }

  function colonnes(ctx, x, large, y, h, etat) {
    const n = Math.max(1, Math.round(large / 80)), pas = large / n, mort = etat === 'touche';
    for (let i = 0; i < n; i++) {
      const cx = x + pas * (i + 0.5), w = Math.min(pas * 0.62, 50);
      if (etat === 'passe') lueur(ctx, cx, y + 30, 80);
      ctx.fillStyle = mort ? GRIS.c : '#f6eedb'; ctx.fillRect(cx - w / 2, y + 26, w, h - y); ctx.strokeRect(cx - w / 2, y + 26, w, h - y);
      ctx.fillStyle = mort ? GRIS.a : '#d9ccac'; for (const k of [-0.28, 0, 0.28]) ctx.fillRect(cx + k * w - 2.5, y + 34, 5, h - y);
      ctx.fillStyle = mort ? GRIS.b : LAITON; ctx.beginPath(); ctx.roundRect(cx - w * 0.68, y + 8, w * 1.36, 20, 7); ctx.fill(); ctx.stroke();
    }
    rebord(ctx, x, y, large, mort ? GRIS.c : '#fff6df');
  }
  function metronome(ctx, x, large, y, h, etat, t) {
    const cx = x + large / 2, w = Math.min(large * 0.86, 84), e = w * 1.45, mort = etat === 'touche';
    ctx.fillStyle = mort ? GRIS.b : '#e9e2d0'; ctx.fillRect(cx - w * 0.36, y + e, w * 0.72, h - y); ctx.strokeRect(cx - w * 0.36, y + e, w * 0.72, h - y);
    ctx.fillStyle = mort ? GRIS.a : '#a8522f'; ctx.beginPath(); ctx.moveTo(cx - w * 0.24, y + 8); ctx.lineTo(cx + w * 0.24, y + 8); ctx.lineTo(cx + w / 2, y + e); ctx.lineTo(cx - w / 2, y + e); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mort ? GRIS.c : '#ffe9bd'; ctx.beginPath(); ctx.moveTo(cx - w * 0.14, y + 18); ctx.lineTo(cx + w * 0.14, y + 18); ctx.lineTo(cx + w * 0.3, y + e * 0.76); ctx.lineTo(cx - w * 0.3, y + e * 0.76); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(cx, y + e * 0.74); ctx.rotate(etat === 'passe' ? Math.sin(t * 6) * 0.35 : 0.2); ctx.fillStyle = ENCRE; ctx.fillRect(-2, -e * 0.6, 4, e * 0.6); ctx.fillStyle = LAITON; ctx.beginPath(); ctx.roundRect(-8, -e * 0.42, 16, 13, 3); ctx.fill(); ctx.stroke(); ctx.restore();
    rebord(ctx, x, y, large, mort ? GRIS.c : LAITON);
  }
  function lustre(ctx, x, large, y, etat, t) {
    const cx = x + large / 2, w = large * 0.84, haut = y - 62; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, -5); ctx.lineTo(cx, y - 12); ctx.stroke();
    if (etat === 'passe') lueur(ctx, cx, haut + 10, w);
    for (const [c, ep] of [[ENCRE, 9], [etat === 'touche' ? GRIS.a : LAITON, 5]]) { ctx.strokeStyle = c; ctx.lineWidth = ep; ctx.beginPath(); ctx.moveTo(cx - w / 2, haut + 12); ctx.quadraticCurveTo(cx - w * 0.4, y - 14, cx, y - 16); ctx.quadraticCurveTo(cx + w * 0.4, y - 14, cx + w / 2, haut + 12); ctx.moveTo(cx, haut + 6); ctx.lineTo(cx, y - 16); ctx.stroke(); }
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5;
    for (const k of [-0.5, 0, 0.5]) { ctx.fillStyle = etat === 'touche' ? GRIS.c : '#fff6df'; ctx.fillRect(cx + k * w - 5, haut - 8, 10, 22); ctx.strokeRect(cx + k * w - 5, haut - 8, 10, 22); if (etat === 'passe') flamme(ctx, cx + k * w, haut - 9, t, 7); }
    ctx.lineWidth = 3; rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.b : '#d98e1f');
  }
  function violon(ctx, x, large, y, etat, t) {
    const cx = x + large / 2, r = Math.min(large * 0.36, 32), mort = etat === 'touche', bas = y - r - 8;
    ctx.save(); ctx.strokeStyle = '#e2bd66'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, -5); ctx.lineTo(cx, bas - r * 4); ctx.stroke(); ctx.restore();
    if (etat === 'passe') lueur(ctx, cx, bas - r * 0.6, r * 3);
    ctx.save(); ctx.translate(cx, bas); if (etat === 'passe') ctx.rotate(Math.sin(t * 7) * 0.05);
    ctx.fillStyle = ENCRE; ctx.fillRect(-r * 0.15, -r * 4.2, r * 0.3, r * 3); ctx.beginPath(); ctx.arc(0, -r * 4.2, r * 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = mort ? GRIS.a : '#c8642f'; ctx.beginPath(); ctx.arc(0, 0, r, -0.95, Math.PI + 0.95); ctx.quadraticCurveTo(-r * 0.38, -r * 1.1, -r * 0.72, -r * 1.45); ctx.arc(0, -r * 1.75, r * 0.78, Math.PI * 0.86, Math.PI * 0.14); ctx.quadraticCurveTo(r * 0.38, -r * 1.1, r * 0.58, -r * 0.81); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ENCRE; ctx.fillRect(-r * 0.12, -r * 2.6, r * 0.24, r * 1.9); ctx.fillRect(-r * 0.35, -r * 0.35, r * 0.7, 4); ctx.fillRect(-r * 0.1, r * 0.2, r * 0.2, r * 0.6);
    ctx.restore(); rebord(ctx, x, y - 11, large, mort ? GRIS.b : LAITON);
  }
  Mondes.MONDES.classique = { decor, obstacle: fabrique([lustre, violon, rideau('#4a78d0', '#345cab')], [colonnes, metronome, livres(['#a8344a', '#f0dfb4', '#35558f', '#c9a24a', '#6b3f7d'])], rideau('#4a78d0', '#345cab'), colonnes) };
})(this);
