// Monde « Noël » : forêt sous la neige et grand sapin qui s'illumine avec les notes réussies.
(function (racine) {
  'use strict';
  const { Mondes, Dessin } = racine;
  const { ENCRE, LAITON, GRIS, modulo, sort, lueur, fond, mine, clavier, rebord, fabrique } = Mondes.outils;
  const VIVES = ['#ff5d6c', '#ffd166', '#6fe0c8', '#ff9de2', '#8fc7ff'];

  function sapin(ctx, x, sol, large, haut, vert, neige) {
    ctx.fillStyle = '#6b4a35'; ctx.fillRect(x - large * 0.07, sol - haut * 0.12, large * 0.14, haut * 0.12);
    for (let k = 0; k < 4; k++) {
      const y0 = sol - haut + k * haut * 0.2, y1 = y0 + haut * 0.31, w = large * (0.2 + 0.1 * k);
      ctx.fillStyle = vert; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + w, y1); ctx.lineTo(x - w, y1); ctx.fill();
      if (neige) { ctx.fillStyle = '#f2fbff'; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + w * 0.42, y0 + haut * 0.13); ctx.quadraticCurveTo(x, y0 + haut * 0.08, x - w * 0.42, y0 + haut * 0.13); ctx.fill(); }
    }
  }
  function etoile(ctx, x, y, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const d = k % 2 ? r * 0.62 : r * 1.15, a = (k * Math.PI) / 5; ctx.lineTo(x + d * Math.sin(a), y - d * Math.cos(a)); } ctx.closePath(); }

  function traineau(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 8); ctx.rotate(-0.08);
    ctx.fillStyle = ctx.strokeStyle = '#4b1f3f'; ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-26, -14); ctx.quadraticCurveTo(-24, 8, 0, 8); ctx.lineTo(22, 8); ctx.quadraticCurveTo(30, -4, 24, -12); ctx.lineTo(8, -4); ctx.lineTo(-14, -4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-28, 15); ctx.lineTo(26, 15); ctx.quadraticCurveTo(38, 14, 36, 4); ctx.stroke();
    ctx.fillStyle = '#ff5d6c'; ctx.beginPath(); ctx.arc(-14, -14, 11, 0, 7); ctx.fill(); ctx.fillStyle = LAITON; ctx.beginPath(); ctx.arc(-4, -9, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4b1f3f'; ctx.beginPath(); ctx.moveTo(26, -4); ctx.lineTo(120, -6); ctx.stroke();
    ctx.fillStyle = '#7a4b34'; ctx.strokeStyle = '#7a4b34';
    for (const d of [66, 116]) {
      const p = Math.sin(t * 9 + d) * 6;
      ctx.beginPath(); ctx.ellipse(d, -2, 15, 8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(d + 18, -14, 8, 5, 0.3, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(d + 10, -4); ctx.lineTo(d + 15, -12); ctx.moveTo(d - 9, 4); ctx.lineTo(d - 13 - p, 16); ctx.moveTo(d + 9, 4); ctx.lineTo(d + 13 + p, 16); ctx.moveTo(d + 14, -18); ctx.lineTo(d + 9, -30); ctx.moveTo(d + 12, -24); ctx.lineTo(d + 18, -30); ctx.stroke();
    }
    ctx.fillStyle = '#ff3b4e'; ctx.beginPath(); ctx.arc(142, -13, 3.5, 0, 7); ctx.fill();
    ctx.restore();
  }

  function decor(ctx, l, h, avance, a) {
    fond(ctx, l, h, 'noel', [[0, '#0f3560'], [0.45, '#2f7fa6'], [0.75, '#a5dbe6'], [1, '#fff1e6']]);
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    for (let i = 0; i < 4; i++) { const w = l + 320; Dessin.nuage(ctx, modulo((i * w) / 4 - avance * 0.08, w) - 160, h * (0.13 + 0.1 * ((i * 2) % 4)), 20 + 6 * (i % 3)); }
    if (a.eclat >= 2) traineau(ctx, modulo(a.t * 90, l + 500) - 250, h * 0.17, a.t);
    // Montagnes
    for (let i = Math.floor(avance * 0.1 / 260) - 1; i * 260 < avance * 0.1 + l + 260; i++) {
      const x = i * 260 - avance * 0.1, y = h * (0.42 + 0.1 * sort(i));
      ctx.fillStyle = '#6fa9c6'; ctx.beginPath(); ctx.moveTo(x - 60, h); ctx.lineTo(x + 130, y); ctx.lineTo(x + 330, h); ctx.fill();
      ctx.fillStyle = '#eefaff'; ctx.beginPath(); ctx.moveTo(x + 130, y); ctx.lineTo(x + 178, y + 72); ctx.lineTo(x + 146, y + 58); ctx.lineTo(x + 126, y + 82); ctx.lineTo(x + 106, y + 56); ctx.lineTo(x + 88, y + 70); ctx.fill();
    }
    // Le grand sapin : ses lampes s'allument une à une
    const gx = l * 0.7, sol = h - 30, haut = h * 0.68, large = Math.min(l * 0.62, h * 0.52), r = Math.min(l * 0.1, h * 0.075);
    sapin(ctx, gx, sol, large, haut, '#1d6f5c', true);
    for (let i = 0; i < 30; i++) {
      const v = 0.14 + 0.72 * ((i + 0.5) / 30), x = gx + (sort(i + 4) - 0.5) * large * 0.78 * v, y = sol - haut + haut * v, allume = sort(i + 11) < 0.1 + 0.9 * a.progres;
      if (allume) lueur(ctx, x, y, 20 + 5 * Math.sin(a.t * 4 + i));
      ctx.fillStyle = allume ? VIVES[i % 5] : '#134d42'; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill();
    }
    lueur(ctx, gx, sol - haut, r * (2.2 + 0.4 * a.eclat));
    ctx.fillStyle = '#ffd95e'; etoile(ctx, gx, sol - haut, r); ctx.fill(); mine(ctx, gx, sol - haut, r * 0.85, a.eclat, '#7a4b1f');
    // Forêt et chalets
    for (let i = Math.floor(avance * 0.35 / 92) - 1; i * 92 < avance * 0.35 + l + 92; i++) {
      const x = i * 92 - avance * 0.35, k = 0.7 + 0.5 * sort(i + 2);
      if (modulo(i, 5) === 2) {
        const y = sol - 62;
        ctx.fillStyle = '#8a4b38'; ctx.fillRect(x - 42, y, 84, 66); ctx.fillStyle = '#5f3028'; ctx.fillRect(x + 18, y - 48, 13, 30);
        ctx.fillStyle = '#f7fdff'; ctx.beginPath(); ctx.moveTo(x - 56, y + 6); ctx.lineTo(x, y - 40); ctx.lineTo(x + 56, y + 6); ctx.fill();
        for (const d of [-24, 8]) { const on = sort(i * 3 + d) < 0.2 + 0.8 * a.progres; ctx.fillStyle = on ? '#ffe07f' : '#54302b'; ctx.fillRect(x + d, y + 18, 17, 20); }
      } else sapin(ctx, x, sol, 78 * k, h * 0.2 * k, modulo(i, 2) ? '#2d8a77' : '#237464', true);
    }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= l + 24; x += 24) ctx.lineTo(x, h - 52 + 7 * Math.sin((x + avance) / 70)); ctx.lineTo(l + 24, h); ctx.fill();
    clavier(ctx, l, h, avance, a, '#f3fbff', VIVES);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < Math.min(90, l / 9); i++) {
      const x = modulo(sort(i) * l - avance * 0.3 + Math.sin(a.t + i) * 14, l), y = modulo(sort(i + 40) * h + a.t * (28 + 45 * sort(i + 7)), h);
      ctx.beginPath(); ctx.arc(x, y, 1.5 + 2 * sort(i + 3), 0, 7); ctx.fill();
    }
  }

  const corde = (ctx, cx, y, c) => { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, -5); ctx.lineTo(cx, y); ctx.stroke(); ctx.restore(); };
  function sucre(ctx, x, large, y, h, etat) {
    const n = Math.max(1, Math.round(large / 90)), pas = large / n, mort = etat === 'touche';
    for (let i = 0; i < n; i++) {
      const c = Math.min(38, pas * 0.5), x0 = x + pas * (i + 0.5) - c / 2;
      if (etat === 'passe') lueur(ctx, x0 + c / 2, y + 40, 80);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y + 5, c, h - y); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
      ctx.fillStyle = mort ? GRIS.a : '#f0384f';
      for (let k = y - 20; k < h + 40; k += 34) { ctx.beginPath(); ctx.moveTo(x0 - 2, k + 22); ctx.lineTo(x0 + c + 2, k); ctx.lineTo(x0 + c + 2, k + 16); ctx.lineTo(x0 - 2, k + 38); ctx.fill(); }
      ctx.restore(); ctx.strokeRect(x0, y + 5, c, h - y);
    }
    rebord(ctx, x, y, large, mort ? GRIS.c : '#fff');
  }
  function cadeaux(ctx, x, large, y, h, etat, t, rang) {
    const n = Math.max(1, Math.round(large / 85)), pas = large / n;
    for (let c = 0; c < n; c++) for (let i = 0, yy = y; yy < h; i++) {
      const e = 46 + 18 * sort(rang * 3 + i + c * 7), k = (rang + i * 2 + c * 3) % 5, retrait = i ? pas * 0.09 * sort(i + c + rang) : 0, w = pas - retrait * 2;
      ctx.fillStyle = etat === 'touche' ? [GRIS.a, GRIS.b, GRIS.c][i % 3] : ['#e8445a', '#2f9e87', '#f2b134', '#7a6be0', '#3d93d1'][k];
      ctx.beginPath(); ctx.roundRect(x + c * pas + retrait, yy, w, e, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = etat === 'touche' ? '#d5d2e3' : k === 2 ? '#e8445a' : '#ffe9a8'; ctx.fillRect(x + (c + 0.5) * pas - 6, yy + 2, 12, e - 4);
      if (!i && etat === 'passe') { const s = 1 + 0.12 * Math.sin(t * 8); for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + (c + 0.5) * pas + d * 13 * s, yy - 9, 13 * s, 8, d * -0.5, 0, 7); ctx.fill(); ctx.stroke(); } }
      yy += e;
    }
  }
  function bonhomme(ctx, x, large, y, h, etat, t) {
    const cx = x + large / 2, r = Math.min(large * 0.36, 34), mort = etat === 'touche', blanc = mort ? '#cfcddd' : '#fff';
    ctx.fillStyle = blanc;
    for (const [d, k] of [[r * 7.4, 2.1], [r * 4.3, 1.75], [r * 1.35, 1]]) { ctx.beginPath(); ctx.arc(cx, y + d, r * k, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillRect(cx - r * 2, y + r * 8, r * 4, h);
    ctx.fillStyle = mort ? GRIS.b : '#e8445a'; ctx.beginPath(); ctx.roundRect(cx - r, y + r * 2.15, r * 2, r * 0.5, 6); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(cx + r * 0.3, y + r * 2.4, r * 0.45, r * 1.4, 5); ctx.fill(); ctx.stroke();
    mine(ctx, cx, y + r * 1.35, r, etat === 'passe' ? 2 : 1, ENCRE);
    ctx.fillStyle = '#ff9a3d'; ctx.beginPath(); ctx.moveTo(cx, y + r * 1.3); ctx.lineTo(cx + r * 0.62, y + r * 1.45); ctx.lineTo(cx, y + r * 1.55); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = ENCRE; rebord(ctx, x, y, large, mort ? GRIS.b : '#2f9e87');
  }
  function boule(ctx, x, large, y, etat, t, rang) {
    const cx = x + large / 2, r = Math.min(large * 0.44, 44), g = etat === 'passe' ? Math.sin(t * 6) * 4 : 0;
    corde(ctx, cx, y - r * 2, '#ffe9a8'); if (etat === 'passe') lueur(ctx, cx, y - r, r * 2.4);
    ctx.fillStyle = etat === 'touche' ? GRIS.a : ['#e8445a', '#f2b134', '#7a6be0'][rang % 3]; ctx.beginPath(); ctx.arc(cx + g, y - r - 6, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(cx + g - r * 0.35, y - r * 1.35 - 6, r * 0.16, r * 0.28, 0.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(cx + g - r, y - r - 6); for (let k = 0; k <= 8; k++) ctx.lineTo(cx + g - r + (k * r) / 4, y - r - 6 + (k % 2 ? 7 : -7)); ctx.stroke();
    ctx.fillStyle = LAITON; ctx.beginPath(); ctx.roundRect(cx + g - 8, y - r * 2 - 14, 16, 12, 3); ctx.fill(); ctx.stroke();
    rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.b : '#fff');
  }
  function chaussette(ctx, x, large, y, etat, t) {
    const w = Math.min(large * 0.44, 38), cx = x + large / 2 - w * 0.3, haut = y - w * 2.7;
    corde(ctx, cx, haut, '#ffe9a8'); if (etat === 'passe') lueur(ctx, cx, y - w, w * 3);
    ctx.save(); ctx.translate(cx, haut); if (etat === 'passe') ctx.rotate(Math.sin(t * 7) * 0.08);
    ctx.fillStyle = etat === 'touche' ? GRIS.a : '#e8445a'; ctx.beginPath(); ctx.moveTo(-w / 2, 8); ctx.lineTo(-w / 2, w * 1.9); ctx.quadraticCurveTo(-w / 2, w * 2.6, w * 0.2, w * 2.6); ctx.lineTo(w * 0.9, w * 2.6); ctx.quadraticCurveTo(w * 1.5, w * 2, w * 0.8, w * 1.75); ctx.quadraticCurveTo(w / 2, w * 1.6, w / 2, w * 1.3); ctx.lineTo(w / 2, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-w * 0.65, -2, w * 1.3, w * 0.55, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.b : '#2f9e87');
  }
  function glacons(ctx, x, large, y, etat) {
    const n = Math.max(3, Math.round(large / 20)), pas = large / n;
    if (etat === 'passe') lueur(ctx, x + large / 2, y - 20, 90);
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = etat === 'touche' ? (i % 2 ? GRIS.a : GRIS.c) : i % 2 ? '#bfeaf6' : '#e9fbff';
      ctx.beginPath(); ctx.moveTo(x + i * pas, -12); ctx.lineTo(x + i * pas, y - 34 - 20 * sort(i)); ctx.lineTo(x + (i + 0.5) * pas, y - 6); ctx.lineTo(x + (i + 1) * pas, y - 34 - 20 * sort(i)); ctx.lineTo(x + (i + 1) * pas, -12); ctx.fill(); ctx.stroke();
    }
    rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.b : '#fff');
  }
  Mondes.MONDES.noel = { decor, obstacle: fabrique([boule, chaussette, glacons], [sucre, cadeaux, bonhomme], glacons, cadeaux) };
})(this);
