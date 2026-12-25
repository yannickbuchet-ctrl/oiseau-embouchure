// Monde « La Nouvelle-Orléans » : soleil couchant, maisons à balcons et ampoules qui s'allument.
(function (racine) {
  'use strict';
  const { Mondes, Dessin } = racine;
  const { ENCRE, LAITON, GRIS, modulo, sort, lueur, fond, mine, village, clavier, rebord, fabrique, reverbere, rideau } = Mondes.outils;
  const VIVES = ['#ffd166', '#9b6bff', '#3ddc97', '#ff6f91'];

  function soleil(ctx, x, y, r, a) {
    y += Math.abs(Math.sin(a.t * 3)) * -5 * a.eclat;
    lueur(ctx, x, y, r * (2.6 + 0.2 * a.eclat));
    ctx.save(); ctx.translate(x, y); ctx.rotate(a.t * 0.15); ctx.fillStyle = '#ffb02e';
    for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.beginPath(); ctx.moveTo(-r * 0.16, -r * 0.98); ctx.lineTo(0, -r * (1.3 + 0.06 * a.eclat)); ctx.lineTo(r * 0.16, -r * 0.98); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#ffdc6b'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    mine(ctx, x, y + r * 0.1, r, a.eclat, '#7c2d2d', '#ff9a6b');
    ctx.fillStyle = ENCRE;
    if (a.eclat >= 1) {   // lunettes noires dès que ça swingue
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + s * r * 0.32 - r * 0.26, y - r * 0.2, r * 0.52, r * 0.36, r * 0.12); ctx.fill(); }
      ctx.fillRect(x - r * 0.7, y - r * 0.17, r * 1.4, r * 0.07);
    }
    ctx.save(); ctx.translate(x, y - r * 0.72); ctx.rotate(0.1 + Math.sin(a.t * 3) * 0.04 * a.eclat);   // canotier
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.roundRect(-r * 0.55, -r * 0.5, r * 1.1, r * 0.5, 6); ctx.fill(); ctx.fillStyle = '#e8445a'; ctx.fillRect(-r * 0.55, -r * 0.22, r * 1.1, r * 0.17);
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.95, r * 0.13, 0, 0, 7); ctx.fill(); ctx.restore();
  }

  function decor(ctx, l, h, avance, a) {
    fond(ctx, l, h, 'jazz', [[0, '#3a1250'], [0.35, '#97265f'], [0.7, '#ee6a45'], [1, '#ffc46b']]);
    soleil(ctx, l * 0.7, h * 0.33, Math.min(l * 0.16, h * 0.125), a);
    ctx.fillStyle = 'rgba(255,190,150,.3)';
    for (let i = 0; i < 4; i++) { const w = l + 320; Dessin.nuage(ctx, modulo((i * w) / 4 - avance * 0.08, w) - 160, h * (0.14 + 0.12 * ((i * 2) % 4)), 18 + 6 * (i % 3)); }
    village(ctx, l, h, avance * 0.15, 1.35, '#a63a5e', '#8b2d57', 0, 0);
    // Maisons créoles
    const pas = 172, d = avance * 0.4, sol = h - 36, haut = Math.min(h * 0.3, 230);
    for (let i = Math.floor(d / pas) - 1; i * pas < d + l + pas; i++) {
      const x = i * pas - d, e = haut * (0.82 + 0.25 * sort(i)), y = sol - e, mur = ['#6d2c6b', '#2f5f7e', '#8b3a4c', '#3c6d62'][modulo(i, 4)];
      ctx.fillStyle = mur; ctx.fillRect(x, y, pas - 6, e); ctx.fillStyle = '#4a1a4c'; ctx.fillRect(x - 5, y - 10, pas + 4, 12);
      for (let b = 0; b < 2; b++) for (let k = 0; k < 3; k++) {
        const fx = x + 16 + k * 50, fy = y + 16 + b * e * 0.5, on = sort(i * 9 + b * 3 + k) < 0.12 + 0.88 * a.progres;
        ctx.fillStyle = '#231237'; ctx.fillRect(fx - 7, fy, 40, e * 0.29); ctx.fillStyle = on ? '#ffdf80' : '#40235a'; ctx.beginPath(); ctx.roundRect(fx + 2, fy, 22, e * 0.29, [11, 11, 0, 0]); ctx.fill();
      }
      ctx.strokeStyle = '#231237'; ctx.lineWidth = 2; const by = y + e * 0.47;   // balcon de fer forgé
      ctx.beginPath(); for (let k = 0; k <= 16; k++) { const bx = x - 6 + (k * (pas + 6)) / 16; ctx.moveTo(bx, by - 22); ctx.lineTo(bx, by); } ctx.stroke();
      ctx.fillStyle = '#231237'; ctx.fillRect(x - 8, by - 25, pas + 10, 4); ctx.fillRect(x - 8, by, pas + 10, 7);
    }
    // Guirlande d'ampoules
    const g = avance * 0.4, arc = 230;
    ctx.strokeStyle = '#231237'; ctx.lineWidth = 2;
    for (let i = Math.floor(g / arc) - 1; i * arc < g + l; i++) {
      const x = i * arc - g, y = sol - haut * 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + arc / 2, y + 60, x + arc, y); ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const v = (k + 0.5) / 6, bx = x + v * arc, bh = y + 120 * v * (1 - v) + 7, on = sort(i * 6 + k + 50) < 0.15 + 0.85 * a.progres;
        if (on) lueur(ctx, bx, bh, 17); ctx.fillStyle = on ? VIVES[(modulo(i, 4) + k) % 4] : '#5a2a55'; ctx.beginPath(); ctx.arc(bx, bh, 5.5, 0, 7); ctx.fill();
      }
    }
    clavier(ctx, l, h, avance, a, '#fff0d9', VIVES);
  }

  function fut(ctx, x, y, w, e, couleur, mort) {
    ctx.fillStyle = couleur; ctx.fillRect(x, y, w, e); ctx.strokeRect(x, y, w, e);
    ctx.save(); ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.beginPath(); const n = Math.max(2, Math.round(w / 22)) * 2; for (let k = 0; k <= n; k++) ctx.lineTo(x + (k * w) / n, y + (k % 2 ? e - 10 : 10)); ctx.stroke(); ctx.restore();
    ctx.fillStyle = mort ? GRIS.c : LAITON; for (const yy of [y, y + e - 8]) { ctx.beginPath(); ctx.roundRect(x - 3, yy, w + 6, 8, 4); ctx.fill(); ctx.stroke(); }
  }
  function tambours(ctx, x, large, y, h, etat, t, rang) {
    const n = Math.max(1, Math.round(large / 85)), pas = large / n, mort = etat === 'touche';
    for (let c = 0; c < n; c++) for (let i = 0, yy = y; yy < h; i++) {
      const e = 50 + 16 * sort(rang + i * 2 + c), saut = !i && etat === 'passe' ? Math.abs(Math.sin(t * 9 + c)) * 6 : 0;
      fut(ctx, x + c * pas + 5, yy - saut, pas - 10, e, mort ? [GRIS.a, GRIS.b][i % 2] : ['#d8344f', '#2b7fa8', '#7a4fd0', '#2c9a72'][(rang + i + c) % 4], mort); yy += e;
    }
  }
  function grosseCaisse(ctx, x, large, y, h, etat, t) {
    const cx = x + large / 2, r = Math.min(large * 0.46, 48) * (etat === 'passe' ? 1 + 0.04 * Math.sin(t * 18) : 1), cy = y + r + 8, mort = etat === 'touche';
    ctx.fillStyle = mort ? GRIS.b : '#4a1a4c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 6, cy); ctx.lineTo(cx + s * r * 0.8, h); ctx.lineTo(cx + s * r * 0.8 - s * 12, h); ctx.lineTo(cx - s * 4, cy); ctx.fill(); ctx.stroke(); }
    if (etat === 'passe') lueur(ctx, cx, cy, r * 2.2);
    ctx.fillStyle = mort ? GRIS.a : '#d8344f'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = mort ? GRIS.c : '#fff3d6'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, 7); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(cx - r * 0.12, cy + r * 0.3); ctx.scale(r / 34, r / 34); ctx.fillStyle = mort ? GRIS.b : '#7a4fd0'; Dessin.noteDecor(ctx, 0, 0, false); ctx.restore();
    rebord(ctx, x, y, large, mort ? GRIS.c : LAITON);
  }
  function enseigne(ctx, x, large, y, etat, t, rang) {
    const mot = ['JAZZ', 'SWING', 'BLUES', 'BOP'][rang % 4], w = Math.max(56, large), cx = x + large / 2, e = Math.min(58, w * 0.62), on = etat === 'passe', c = etat === 'touche' ? GRIS.c : ['#ff6fae', '#5ce1ff', '#ffe066'][rang % 3];
    ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * w * 0.33, -5); ctx.lineTo(cx + s * w * 0.33, y - e); ctx.stroke(); }
    if (on) lueur(ctx, cx, y - e / 2, w);
    ctx.lineWidth = 3; ctx.fillStyle = '#2a1238'; ctx.beginPath(); ctx.roundRect(cx - w / 2, y - e - 8, w, e, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = c; ctx.globalAlpha = on ? 0.8 + 0.2 * Math.sin(t * 5) : 0.55; ctx.beginPath(); ctx.roundRect(cx - w / 2 + 5, y - e - 3, w - 10, e - 10, 7); ctx.stroke();
    ctx.fillStyle = c; ctx.font = `800 ${Math.min(26, (w * 1.15) / mot.length)}px ${Dessin.POLICE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(mot, cx, y - e / 2 - 8); ctx.globalAlpha = 1;
    ctx.strokeStyle = ENCRE; rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.b : LAITON);
  }
  function perles(ctx, x, large, y, etat, t) {
    ctx.lineCap = 'round'; const n = Math.max(3, Math.round(large / 24));
    for (let i = 0; i < n; i++) {
      const px = x + (large * (i + 0.5)) / n, c = etat === 'touche' ? [GRIS.a, GRIS.c][i % 2] : ['#9b6bff', '#3ddc97', '#ffd166'][i % 3], d = etat === 'passe' ? Math.sin(t * 6 + i) * 5 : 0;
      for (const [couleur, ep] of [[ENCRE, 16], [c, 11]]) { ctx.strokeStyle = couleur; ctx.lineWidth = ep; ctx.setLineDash([0, 15]); ctx.beginPath(); ctx.moveTo(px, 0); ctx.quadraticCurveTo(px + d, y / 2, px, y - 16); ctx.stroke(); }
    }
    ctx.setLineDash([]); ctx.lineWidth = 3; ctx.strokeStyle = ENCRE; rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.b : '#9b6bff');
  }
  Mondes.MONDES.jazz = { decor, obstacle: fabrique([enseigne, perles, rideau('#fff0d2', '#e8584a')], [tambours, grosseCaisse, reverbere], rideau('#fff0d2', '#e8584a'), tambours) };
})(this);
