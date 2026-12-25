// Outils communs aux mondes, le monde « Au clair de la lune » et la scène de fin de partie. Les autres mondes : js/monde-*.js
// Un monde offre decor() et obstacle(). ambiance : { t, eclat (0 à 3), progres (0 à 1), sonne }
(function (racine) {
  'use strict';
  const ENCRE = '#141233', IVOIRE = '#fff3d6', LAITON = '#f2b134';
  const modulo = (a, b) => ((a % b) + b) % b;
  const sort = (n) => modulo(Math.sin(n * 127.1) * 43758.5453, 1);   // hasard fixe : même dessin à chaque image

  // Halo lumineux dessiné une seule fois, puis recopié
  const halo = document.createElement('canvas'); halo.width = halo.height = 128;
  { const c = halo.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,214,120,.85)'); g.addColorStop(0.35, 'rgba(255,190,90,.35)'); g.addColorStop(1, 'rgba(255,180,80,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  const lueur = (ctx, x, y, r) => ctx.drawImage(halo, x - r, y - r, r * 2, r * 2);

  // -------------------------------------------------------------- Au clair de la lune
  const ciels = {};
  /** Fond en dégradé, calculé une fois par taille d'écran. */
  function fond(ctx, l, h, id, couleurs) {
    const c = ciels[id] ||= document.createElement('canvas');
    if (c.width !== Math.ceil(l) || c.height !== Math.ceil(h)) {
      c.width = Math.ceil(l); c.height = Math.ceil(h);
      const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h);
      for (const [p, teinte] of couleurs) g.addColorStop(p, teinte);
      x.fillStyle = g; x.fillRect(0, 0, l, h);
    }
    ctx.drawImage(c, 0, 0, l, h);
  }

  /** Visage des grands compagnons du décor : il dort, puis ouvre les yeux et rit avec le combo. */
  function mine(ctx, x, y, r, eclat, trait = '#7a4b3a', joues = '#ffb39a') {
    ctx.strokeStyle = trait; ctx.lineWidth = Math.max(2, r * 0.05); ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.fillStyle = joues; ctx.beginPath(); ctx.arc(x + s * r * 0.52, y + r * 0.16, r * 0.12, 0, 7); ctx.fill();
      ctx.fillStyle = trait; ctx.beginPath();
      if (eclat === 0) { ctx.arc(x + s * r * 0.3, y - r * 0.12, r * 0.13, 0.2, Math.PI - 0.2); ctx.stroke(); }
      else if (eclat === 1) { ctx.arc(x + s * r * 0.3, y - r * 0.08, r * 0.075, 0, 7); ctx.fill(); }
      else { ctx.arc(x + s * r * 0.3, y - r * 0.02, r * 0.14, Math.PI + 0.2, -0.2); ctx.stroke(); }
    }
    ctx.beginPath();
    if (eclat >= 2) { ctx.arc(x, y + r * 0.2, r * 0.24, 0, Math.PI); ctx.closePath(); ctx.fill(); }
    else { ctx.arc(x, y + r * 0.12, r * (0.16 + 0.04 * eclat), 0.35, Math.PI - 0.35); ctx.stroke(); }
  }

  function lune(ctx, x, y, r, { t, eclat, sonne }) {
    lueur(ctx, x, y, r * (2.3 + 0.25 * eclat));
    ctx.fillStyle = '#fff0bd'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#f5dc98';
    for (const [a, b, c] of [[-0.55, -0.45, 0.16], [0.6, -0.5, 0.11], [0.68, 0.3, 0.15], [-0.7, 0.25, 0.09], [0.05, -0.78, 0.09]]) { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 0, 7); ctx.fill(); }
    mine(ctx, x, y, r, eclat);
    if (eclat === 0 && !sonne) {
      ctx.fillStyle = IVOIRE; ctx.textAlign = 'left';
      for (let i = 0; i < 2; i++) { const v = modulo(t * 0.35 + i / 2, 1); ctx.globalAlpha = 1 - v; ctx.font = `700 ${r * (0.2 + 0.15 * v)}px ${racine.Dessin.POLICE}`; ctx.fillText('z', x + r * (0.85 + 0.4 * v), y - r * (0.6 + 0.6 * v)); }
      ctx.globalAlpha = 1;
    }
  }

  function village(ctx, l, h, avance, k, corps, toit, progres, graine) {
    const pas = 118 * k, sol = h - 36;
    for (let i = Math.floor(avance / pas) - 1; i * pas < avance + l + pas; i++) {
      const s = (n) => sort(i * 7 + n + graine), x = i * pas - avance, large = pas * (0.75 + 0.3 * s(1)), haut = (h * 0.13 + h * 0.13 * s(2)) * k, y = sol - haut;
      ctx.fillStyle = corps; ctx.fillRect(x, y, large, haut + 2);
      ctx.fillStyle = toit; ctx.fillRect(x + large * 0.68, y - haut * 0.42, large * 0.12, haut * 0.35);
      ctx.beginPath(); ctx.moveTo(x - 7 * k, y + 1);
      if (s(3) > 0.5) ctx.lineTo(x + large / 2, y - haut * (0.4 + 0.25 * s(4))); else { ctx.lineTo(x + large * 0.16, y - haut * 0.3); ctx.lineTo(x + large * 0.84, y - haut * 0.3); }
      ctx.lineTo(x + large + 7 * k, y + 1); ctx.fill();
      if (!graine) continue;
      for (let a = 0; a < 3; a++) for (let b = 0; b * 34 + 40 < haut; b++) {   // les fenêtres s'allument avec les notes réussies
        ctx.fillStyle = s(10 + a * 5 + b) < 0.12 + 0.88 * progres ? '#ffd77a' : '#2a2058';
        ctx.fillRect(x + large * (0.16 + a * 0.26), y + 14 + b * 34, large * 0.15, 18);
      }
      if (modulo(i, 4) === 1) chat(ctx, x + large * 0.5, y - (s(3) > 0.5 ? haut * (0.4 + 0.25 * s(4)) : haut * 0.3), k);
    }
  }
  function chat(ctx, x, y, k) {
    ctx.save(); ctx.translate(x, y + 3); ctx.scale(k, k); ctx.fillStyle = ENCRE;
    ctx.beginPath(); ctx.ellipse(0, -11, 9, 12, 0, 0, 7); ctx.arc(3, -27, 7.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-4, -30); ctx.lineTo(-2, -40); ctx.lineTo(3, -33); ctx.lineTo(8, -40); ctx.lineTo(10, -29); ctx.fill();
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-22, -4, -18, -20); ctx.stroke();
    ctx.fillStyle = '#ffd77a'; ctx.beginPath(); ctx.arc(1, -28, 1.6, 0, 7); ctx.arc(6.5, -28, 1.6, 0, 7); ctx.fill();
    ctx.restore();
  }

  function decorNuit(ctx, l, h, avance, a) {
    fond(ctx, l, h, 'lune', [[0, '#141549'], [0.45, '#3a2f86'], [0.75, '#8a4c9c'], [1, '#f08a86']]);
    ctx.fillStyle = IVOIRE;
    const nombre = Math.min(70, l / 12);
    for (let i = 0; i < nombre; i++) {
      const x = modulo(sort(i) * l - avance * 0.02, l), y = sort(i + 99) * h * 0.55, e = 1 + 1.5 * sort(i + 7) + (a.eclat ? 0.6 * a.eclat : 0);
      ctx.globalAlpha = 0.45 + 0.5 * Math.sin(a.t * (1 + sort(i + 3) * 2) + i);
      if (ctx.globalAlpha > 0.1) { ctx.fillRect(x - e / 2, y - e * 1.5, e, e * 3); ctx.fillRect(x - e * 1.5, y - e / 2, e * 3, e); }
    }
    ctx.globalAlpha = 1;
    lune(ctx, l * 0.7, h * 0.27 + Math.sin(a.t * 0.6) * 5, Math.min(l * 0.17, h * 0.13), a);
    ctx.fillStyle = 'rgba(190,160,235,.28)';
    for (let i = 0; i < 4; i++) { const w = l + 320; racine.Dessin.nuage(ctx, modulo((i * w) / 4 - avance * 0.1, w) - 160, h * (0.14 + 0.12 * ((i * 2) % 4)), 18 + 6 * (i % 3)); }
    village(ctx, l, h, avance * 0.18, 1.15, '#54388a', '#46307a', 0, 0);
    village(ctx, l, h, avance * 0.4, 0.95, '#33266b', '#241a55', a.progres, 31);
    clavier(ctx, l, h, avance, a, '#e4dcff');
  }

  /** Clavier du bas de l'écran : une vague de touches colorées court dessus pendant un combo. */
  function clavier(ctx, l, h, avance, a, blanc, teintes = ['#ff8fb1', '#ffd166', '#7fe3d4', '#c9b3ff']) {
    const touche = 34, haut = h - 38;
    ctx.fillStyle = ENCRE; ctx.fillRect(0, haut - 3, l, 41);
    for (let i = Math.floor(avance / touche); i * touche < avance + l; i++) {
      const vague = a.eclat && modulo(i - Math.floor(a.t * 7), 9 - a.eclat * 2) === 0;
      ctx.fillStyle = vague ? teintes[modulo(i, 4)] : blanc; ctx.fillRect(i * touche - avance + 1, haut, touche - 2, 38);
    }
    ctx.fillStyle = ENCRE;
    for (let i = Math.floor(avance / touche); i * touche < avance + l + touche; i++) if (![0, 3].includes(modulo(i, 7))) ctx.fillRect(i * touche - avance - 9, haut, 18, 22);
  }

  const GRIS = { a: '#8a86a8', b: '#6d6990', c: '#a19dbd' };
  function rebord(ctx, x, y, large, couleur) { ctx.fillStyle = couleur; ctx.beginPath(); ctx.roundRect(x, y, large, 11, 5.5); ctx.fill(); ctx.stroke(); }
  function flamme(ctx, x, y, t, taille) {
    const v = Math.sin(t * 13 + x) * 2;
    lueur(ctx, x, y - 8, taille * 4);
    ctx.fillStyle = '#ff9a3d'; ctx.beginPath(); ctx.moveTo(x - taille * 0.5, y); ctx.quadraticCurveTo(x - taille * 0.7, y - taille, x + v, y - taille * 2); ctx.quadraticCurveTo(x + taille * 0.7, y - taille, x + taille * 0.5, y); ctx.fill();
    ctx.fillStyle = '#fff0a8'; ctx.beginPath(); ctx.ellipse(x, y - taille * 0.5, taille * 0.25, taille * 0.55, 0, 0, 7); ctx.fill();
  }

  // En bas : chandelles, réverbère ou livres avec une plume. En haut : cloche, lanterne ou rideau.
  const chandelles = function (ctx, x, large, y, h, etat, t) {
      const n = Math.max(1, Math.round(large / 62)), pas = large / n, mort = etat === 'touche';
      for (let i = 0; i < n; i++) {
        const cx = x + pas * (i + 0.5), c = Math.min(34, pas * 0.62), fin = Math.min(h, y + 150);
        ctx.fillStyle = mort ? GRIS.c : IVOIRE; ctx.fillRect(cx - c / 2, y + 6, c, fin - y); ctx.strokeRect(cx - c / 2, y + 6, c, fin - y);
        ctx.fillStyle = mort ? GRIS.a : '#f1d9a6'; ctx.fillRect(cx + c * 0.18, y + 12, c * 0.2, fin - y - 8);
        ctx.fillStyle = mort ? GRIS.b : LAITON; ctx.beginPath(); ctx.roundRect(cx - c * 0.8, fin - 6, c * 1.6, 14, 6); ctx.fill(); ctx.stroke();
        ctx.fillRect(cx - 7, fin + 8, 14, h - fin); ctx.strokeRect(cx - 7, fin + 8, 14, h - fin);
        if (etat === 'passe') flamme(ctx, cx, y - 1, t, 11);
      }
      rebord(ctx, x, y, large, mort ? GRIS.a : '#ffe2a3');
  };
  const reverbere = function (ctx, x, large, y, h, etat) {
      const cx = x + large / 2, w = Math.min(large * 0.72, 58), allume = etat === 'passe';
      ctx.fillStyle = etat === 'touche' ? GRIS.b : '#4a6fa8'; ctx.fillRect(cx - 6, y + 74, 12, h - y); ctx.strokeRect(cx - 6, y + 74, 12, h - y);
      ctx.beginPath(); ctx.roundRect(cx - 14, y + 104, 28, 10, 5); ctx.fill(); ctx.stroke();
      if (allume) lueur(ctx, cx, y + 40, 90);
      ctx.fillStyle = allume ? '#ffe27a' : etat === 'touche' ? GRIS.c : '#b9d3ee';
      ctx.beginPath(); ctx.moveTo(cx - w / 2, y + 10); ctx.lineTo(cx + w / 2, y + 10); ctx.lineTo(cx + w * 0.3, y + 74); ctx.lineTo(cx - w * 0.3, y + 74); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, y + 10); ctx.lineTo(cx, y + 74); ctx.stroke();
      rebord(ctx, x, y, large, etat === 'touche' ? GRIS.a : '#6f97d1');
  };
  const livres = (couleurs) => function (ctx, x, large, y, h, etat, t, rang) {
      if (etat === 'passe') {
        ctx.save(); ctx.translate(x + large * 0.55, y); ctx.rotate(0.35 + Math.sin(t * 4) * 0.12); ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-18, -34, 4, -66); ctx.quadraticCurveTo(20, -32, 0, 0); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3, -52); ctx.stroke(); ctx.restore();
      }
      for (let i = 0, yy = y; yy < h; i++) {
        const e = 24 + 8 * sort(rang * 5 + i), retrait = i ? large * 0.1 * sort(rang + i * 3) : 0;
        ctx.fillStyle = etat === 'touche' ? [GRIS.a, GRIS.b, GRIS.c][i % 3] : couleurs[(rang + i) % 5];
        ctx.beginPath(); ctx.roundRect(x + retrait, yy, large - retrait * 1.6, e, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = IVOIRE; ctx.fillRect(x + large * 0.2, yy + 6, 5, e - 12); ctx.fillRect(x + large * 0.7, yy + 6, 5, e - 12);
        yy += e;
      }
  };
  const cloche = function (ctx, x, large, y, etat, t) {
      const cx = x + large / 2, g = Math.min(large * 0.95, 96), haut = y - g * 0.95;
      ctx.strokeStyle = ENCRE; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, -5); ctx.lineTo(cx, haut); ctx.stroke();
      ctx.strokeStyle = '#d9a5c8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, -5); ctx.lineTo(cx, haut); ctx.stroke();
      ctx.save(); ctx.strokeStyle = ENCRE; ctx.lineWidth = 3; ctx.translate(cx, haut); if (etat === 'passe') { lueur(ctx, 0, g * 0.5, g); ctx.rotate(Math.sin(t * 9) * 0.16); }
      ctx.fillStyle = etat === 'touche' ? GRIS.a : LAITON;
      ctx.beginPath(); ctx.moveTo(-g / 2, g * 0.88); ctx.quadraticCurveTo(-g * 0.34, g * 0.7, -g * 0.3, g * 0.35); ctx.quadraticCurveTo(-g * 0.26, 0, 0, 0); ctx.quadraticCurveTo(g * 0.26, 0, g * 0.3, g * 0.35); ctx.quadraticCurveTo(g * 0.34, g * 0.7, g / 2, g * 0.88); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = etat === 'touche' ? GRIS.c : '#ffe2a3'; ctx.beginPath(); ctx.ellipse(-g * 0.14, g * 0.42, g * 0.05, g * 0.2, 0.15, 0, 7); ctx.fill();
      ctx.restore();
      rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.b : '#d98e1f');
  };
  const lanterne = function (ctx, x, large, y, etat) {
      const cx = x + large / 2, w = Math.min(large * 0.8, 74), hh = Math.min(84, w * 1.15);
      ctx.save(); ctx.setLineDash([9, 5]); ctx.lineWidth = 5; ctx.strokeStyle = '#c9b3ff'; ctx.beginPath(); ctx.moveTo(cx, -5); ctx.lineTo(cx, y - hh - 8); ctx.stroke(); ctx.restore();
      if (etat === 'passe') lueur(ctx, cx, y - hh / 2, 95);
      ctx.fillStyle = etat === 'touche' ? GRIS.c : etat === 'passe' ? '#ffb35c' : '#ef6f8e';
      ctx.beginPath(); ctx.ellipse(cx, y - hh / 2 - 6, w / 2, hh / 2, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, y - hh / 2 - 6, w * 0.22, hh / 2, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 3;
      ctx.fillStyle = LAITON; ctx.beginPath(); ctx.roundRect(cx - w * 0.24, y - hh - 12, w * 0.48, 10, 4); ctx.fill(); ctx.stroke();
      rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.b : LAITON);
  };
  const rideau = (clair, fonce) => function (ctx, x, large, y, etat, t) {
      const n = Math.max(2, Math.round(large / 26)), pas = large / n;
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = etat === 'touche' ? (i % 2 ? GRIS.a : GRIS.b) : i % 2 ? fonce : clair;
        ctx.beginPath(); ctx.roundRect(x + i * pas, -12, pas, y + 4, [0, 0, 9, 9]); ctx.fill(); ctx.stroke();
      }
      rebord(ctx, x, y - 11, large, etat === 'touche' ? GRIS.c : LAITON);
      if (etat === 'passe') lueur(ctx, x + large / 2, y - 20, 80);
  };

  /** Assemble les obstacles d'un monde. hauts et bas : trois formes chacun ; les notes longues prennent la forme large. */
  const fabrique = (hauts, bas_, longHaut, longBas) => function (ctx, x, large, haut, bas, h, o, t) {
    ctx.lineWidth = 3; ctx.strokeStyle = ENCRE; ctx.lineJoin = 'round';
    const long = large > 120;
    ctx.save(); (long ? longHaut : hauts[o.rang % 3])(ctx, x, large, haut, o.etat, t, o.rang); ctx.restore();
    ctx.save(); (long ? longBas : bas_[(o.rang + Math.floor(o.rang / 3)) % 3])(ctx, x, large, bas, h, o.etat, t, o.rang); ctx.restore();
    if (o.etat === 'attente') {
      ctx.font = `800 20px ${racine.Dessin.POLICE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 6; ctx.strokeText(o.nom, x + Math.min(large / 2, 60), (haut + bas) / 2);
      ctx.fillStyle = '#fff'; ctx.fillText(o.nom, x + Math.min(large / 2, 60), (haut + bas) / 2);
    }
  };

  const MONDES = {
    lune: {
      decor: decorNuit,
      obstacle: fabrique([cloche, lanterne, rideau('#e4557a', '#c9365d')], [chandelles, reverbere, livres(['#e0567a', '#3fa796', '#f2b134', '#6d6be0', '#ef8354'])], rideau('#e4557a', '#c9365d'), chandelles),
    },
  };

  // -------------------------------------------------------------- Le salut final
  function scene(ctx, l, h, t, { etoiles, bosses = 0, tenue, resultat }) {
    ctx.fillStyle = '#5d1440'; ctx.fillRect(0, 0, l, h);
    for (let x = 0, i = 0; x < l; x += 46, i++) { ctx.fillStyle = i % 2 ? '#8f1f4f' : '#761846'; ctx.beginPath(); ctx.roundRect(x, -10, 46, h * 0.74, 14); ctx.fill(); }
    ctx.fillStyle = '#c98246'; ctx.fillRect(0, h * 0.7, l, h * 0.3); ctx.fillStyle = '#9c5b30'; ctx.fillRect(0, h * 0.7, l, 6);
    const r = Math.min(l * 0.1, h * 0.075), monte = Math.min(1, resultat), cy = h * 0.5 + (Math.max(r * 2.6, h * 0.15) - h * 0.5) * monte * monte * (3 - 2 * monte);
    ctx.fillStyle = 'rgba(255,236,170,.2)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(l / 2 + s * l * 0.45, -20); ctx.lineTo(l / 2 - r * 3.6, cy + r * 2); ctx.lineTo(l / 2 + r * 3.6, cy + r * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,236,170,.35)'; ctx.beginPath(); ctx.ellipse(l / 2, cy + r * 2, r * 3.6, r * 0.5, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#e4557a' : '#c9365d'; ctx.beginPath(); ctx.ellipse((i + 0.5) * l / 9, 0, l / 17, 30, 0, 0, 7); ctx.fill(); }
    const salut = Math.max(0, Math.sin(Math.min(t, 2.4) / 2.4 * Math.PI * 2 - 0.4)) * 0.45;
    racine.Personnages.dessiner(ctx, l / 2, cy + Math.sin(t * 3) * 4, r, { t, bosses, pente: salut, eclat: etoiles ? Math.min(3, etoiles) : 0 }, tenue);
    // Le public : plus il y a d'étoiles, plus il y a de monde et plus il s'agite
    const habits = ['#3f6fb5', '#d9577f', '#3fa796', '#e0963a', '#7a5bd0'], peaux = ['#f3c9a5', '#c98d62', '#8a5a3c', '#e8b48a'], pas = 66;
    const places = Math.ceil(l / pas), part = [0.3, 0.6, 0.85, 1][etoiles];
    for (let rangee = 0; rangee < 3; rangee++) for (let i = 0; i <= places; i++) {
      const g = rangee * 100 + i; if (sort(g + 1) > part) continue;
      const x = i * pas + (rangee % 2) * pas / 2, saut = Math.abs(Math.sin(t * (3 + etoiles) + g * 2)) * etoiles * 5, y = h * (0.82 + rangee * 0.085) - saut;
      const habit = habits[Math.floor(sort(g + 2) * 5)], peau = peaux[Math.floor(sort(g + 3) * 4)];
      ctx.lineCap = 'round';
      if (sort(g + 5) < etoiles / 4) {   // bras levés
        const e = 24 + 5 * Math.sin(t * 12 + g);
        for (const s of [-1, 1]) {
          ctx.strokeStyle = habit; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x + s * 17, y + 32); ctx.lineTo(x + s * e, y - 12); ctx.stroke();
          ctx.fillStyle = peau; ctx.beginPath(); ctx.arc(x + s * e, y - 16, 6, 0, 7); ctx.fill();
        }
      }
      ctx.fillStyle = habit; ctx.beginPath(); ctx.roundRect(x - 23, y + 16, 46, h, 18); ctx.fill();
      ctx.fillStyle = peau; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
      ctx.fillStyle = ['#2a1c33', '#5b3420', '#d9a441', '#8c3b2a'][Math.floor(sort(g + 4) * 4)];   // de dos : on voit surtout les cheveux
      ctx.beginPath(); ctx.arc(x, y - 3, 17, Math.PI * 0.9, Math.PI * 2.1); ctx.quadraticCurveTo(x, y + 14, x - 16, y + 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(40,8,50,.28)'; ctx.fillRect(0, h * 0.76, l, h * 0.24);
  }

  const outils = { ENCRE, IVOIRE, LAITON, GRIS, modulo, sort, lueur, fond, mine, village, clavier, rebord, flamme, fabrique, chandelles, reverbere, livres, cloche, lanterne, rideau };
  racine.Mondes = { MONDES, scene, outils };
})(this);
