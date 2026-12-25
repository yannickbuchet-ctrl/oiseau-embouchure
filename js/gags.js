// Les fins ratées : trois gags au hasard. s : secondes depuis le début du gag ; d : { x, y, r } au moment du choc.
(function (racine) {
  'use strict';
  const ENCRE = '#102a33', LAITON = '#f2b134', NACRE = '#f4fbfa';
  const DUREE = 4.2;
  const { sin, cos, min, max, abs, PI } = Math;
  const entre = (a, b, v) => a + (b - a) * min(1, max(0, v));
  const phase = (s, debut, fin) => min(1, max(0, (s - debut) / (fin - debut)));

  function pose(ctx, x, y, r, sx, sy, angle, etat, tenue) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(sx, sy);
    racine.Personnages.dessiner(ctx, 0, 0, r, etat, tenue); ctx.restore();
  }
  function bulle(ctx, texte, x, y, taille, angle = 0, couleur = '#ffd166') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.font = `900 ${Math.round(taille)}px ${racine.Dessin.POLICE}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = taille * 0.24; ctx.strokeStyle = ENCRE; ctx.strokeText(texte, 0, 0); ctx.fillStyle = couleur; ctx.fillText(texte, 0, 0); ctx.restore();
  }
  function etoilesQuiTournent(ctx, x, y, r, s) {
    ctx.fillStyle = '#ffe066'; ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = s * 4 + (i * PI * 2) / 5, ex = x + cos(a) * r * 1.7, ey = y + sin(a) * r * 0.45;
      ctx.beginPath(); for (let k = 0; k < 10; k++) { const d = r * (k % 2 ? 0.13 : 0.29), b = (k * PI) / 5 + s * 3; ctx.lineTo(ex + d * sin(b), ey - d * cos(b)); } ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  function drapeau(ctx, x, y, r, s) {   // le drapeau blanc de la reddition
    ctx.save(); ctx.translate(x, y); ctx.rotate(sin(s * 6) * 0.22); ctx.strokeStyle = ENCRE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 2.6); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -r * 2.6); ctx.quadraticCurveTo(r * 0.7, -r * (2.8 + 0.2 * sin(s * 9)), r * 1.6, -r * 2.5); ctx.lineTo(r * 1.6, -r * 1.6); ctx.quadraticCurveTo(r * 0.7, -r * 1.9, 0, -r * 1.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function fumee(ctx, x, y, r, n, s) {
    ctx.fillStyle = '#5d5a6e';
    for (let i = 0; i < n; i++) { const v = (s * 0.6 + i / n) % 1; ctx.globalAlpha = 0.6 * (1 - v); ctx.beginPath(); ctx.arc(x + sin(i * 9 + s * 2) * r * 0.5, y - v * r * 3.2, r * (0.25 + 0.5 * v), 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  // 1. Un piston géant lui tombe dessus et l'aplatit comme une crêpe.
  function piston(ctx, l, h, s, d, tenue) {
    const sol = h - 40, R = d.r * 1.6, large = R * 5, x = min(l - large * 0.55, max(large * 0.55, d.x + (l / 2 - d.x) * phase(s, 0, 0.6)));
    const r = entre(d.r, R, s / 0.5), ombre = phase(s, 0.2, 0.95), chute = phase(s, 0.95, 1.12), leve = phase(s, 1.9, 2.5);
    const bas = entre(-60, sol - R * 0.3, chute * chute) - leve * leve * (h + 80);
    ctx.fillStyle = `rgba(20,10,40,${0.35 * ombre * (1 - leve)})`; ctx.beginPath(); ctx.ellipse(x, sol + 8, large * 0.55 * ombre, 14, 0, 0, 7); ctx.fill();
    if (s < 1.12) {
      const y = max(entre(d.y, h * 0.55, s / 0.6), min(bas + R, sol - R * 0.3));
      pose(ctx, x, y, r, 1, chute > 0.8 ? 0.4 : 1, 0, { t: s, eclat: 0, choc: s > 0.75 ? 0.01 : 0, bosses: 2 }, tenue);
      if (s > 0.5) bulle(ctx, s > 0.8 ? 'Oh non…' : '?', x + R * 1.8, y - R * 2, 30, 0.1, '#fff');
    } else if (s < 2.6) {
      const v = phase(s, 1.12, 1.25);
      pose(ctx, x, sol - R * 0.18, R, 1 + v, 0.16, 0, { t: 0.05, choc: 0.01, bosses: 2 }, tenue);
    } else {   // il se redresse d'un coup, en accordéon
      const v = s - 2.6, ressort = sin(v * 22) * 0.55 * Math.exp(-v * 3);
      pose(ctx, x, sol - R * 1.1, R, 1.25 - ressort, 0.72 + ressort, sin(s * 3) * 0.12, { t: s, choc: 0.01, bosses: 3 }, tenue);
      etoilesQuiTournent(ctx, x, sol - R * 2.9, R, s);
      if (v > 0.5) drapeau(ctx, x - R * 1.9, sol, R, s);
    }
    if (bas > -60 && s > 0.95) {
      ctx.strokeStyle = ENCRE; ctx.lineWidth = 4; ctx.fillStyle = LAITON; ctx.fillRect(x - large * 0.34, -20, large * 0.68, bas - R * 1.4); ctx.strokeRect(x - large * 0.34, -20, large * 0.68, bas - R * 1.4);
      ctx.fillStyle = '#ffdf8f'; ctx.fillRect(x - large * 0.24, -20, large * 0.1, bas - R * 1.5);
      ctx.fillStyle = '#c07f12'; for (const k of [1.9, 3.1]) { ctx.beginPath(); ctx.roundRect(x - large * 0.38, bas - R * k, large * 0.76, R * 0.45, 6); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = NACRE; ctx.fillRect(x - large * 0.09, bas - R * 1.45, large * 0.18, R); ctx.strokeRect(x - large * 0.09, bas - R * 1.45, large * 0.18, R);
      ctx.beginPath(); ctx.roundRect(x - large / 2, bas - R * 0.6, large, R * 0.6, R * 0.25); ctx.fill(); ctx.stroke();
    }
    if (s > 1.12 && s < 2) bulle(ctx, 'SPROTCH !', l / 2, h * 0.36, min(l * 0.14, 84) * entre(0.4, 1, (s - 1.12) * 8), -0.08);
  }

  // 2. Elle gonfle, gonfle… et explose en pièces détachées.
  function explosion(ctx, l, h, s, d, tenue) {
    const sol = h - 40, R = d.r * 1.5, v = phase(s, 0, 0.5), x = entre(d.x, l / 2, v), y = entre(d.y, h * 0.48, v), boum = 1.5;
    if (s < boum) {
      const k = 1 + 1.3 * phase(s, 0.3, boum) ** 2, tremble = phase(s, 0.6, boum) * 7;
      ctx.fillStyle = `rgba(255,70,50,${0.35 * phase(s, 0.5, boum)})`; ctx.beginPath(); ctx.arc(x, y, R * 2.4 * k, 0, 7); ctx.fill();
      pose(ctx, x + sin(s * 70) * tremble, y + cos(s * 83) * tremble, R, k * (1 + 0.05 * sin(s * 30)), k, 0, { t: s, inspire: true, bosses: 2 }, tenue);
      if (s > 0.7) bulle(ctx, 'gnnnnn…', x, y - R * 3.6 * k, 28 + 14 * phase(s, 0.7, boum), sin(s * 40) * 0.05, '#fff');
      return;
    }
    const t = s - boum;
    fumee(ctx, l / 2, sol - R * 0.7, R, 6, s);
    // Les morceaux retombent et rebondissent
    const vol = (vx, vy, taille) => {
      const g = 900, plafond = h * 0.48, fond_ = sol - taille; let py = plafond + vy * t + (g * t * t) / 2;
      const impact = (-vy + Math.sqrt(vy * vy + 2 * g * (fond_ - plafond))) / g;
      if (t > impact) { const u = t - impact, haut = (h * 0.12) * Math.exp(-u * 2.2); py = fond_ - abs(sin(u * 6)) * haut; }
      return [l / 2 + vx * min(l / 900, 1.1) * min(t, impact + 0.5), py, t > impact + 1.2 ? 0 : 1];
    };
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    const metal = tenue.metal === 'argent' ? '#dfe7f0' : tenue.metal === 'arc' ? '#b78bff' : LAITON;
    const piece = (vx, vy, tour, dessin) => { const [px, py, bouge] = vol(vx, vy, R * 0.4); ctx.save(); ctx.translate(px, py); ctx.rotate(bouge ? t * tour : tour); dessin(); ctx.restore(); };
    for (let i = 0; i < 3; i++) piece([-330, 140, 390][i], -520 - i * 60, 5 + i * 2, () => {
      ctx.fillStyle = metal; ctx.beginPath(); ctx.roundRect(-R * 0.2, -R * 0.6, R * 0.4, R * 1.2, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = NACRE; ctx.beginPath(); ctx.roundRect(-R * 0.24, -R * 0.9, R * 0.48, R * 0.3, 4); ctx.fill(); ctx.stroke();
    });
    piece(250, -640, 6, () => { ctx.fillStyle = metal; ctx.beginPath(); ctx.moveTo(-R, -R * 0.15); ctx.quadraticCurveTo(R * 0.4, -R * 0.2, R * 0.8, -R); ctx.lineTo(R * 0.8, R); ctx.quadraticCurveTo(R * 0.4, R * 0.2, -R, R * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c07f12'; ctx.beginPath(); ctx.ellipse(R * 0.8, 0, R * 0.25, R, 0, 0, 7); ctx.fill(); ctx.stroke(); });
    piece(-220, -700, 4, () => { ctx.strokeStyle = ENCRE; ctx.lineWidth = R * 0.42; ctx.beginPath(); ctx.arc(0, 0, R * 0.7, 0, PI * 1.3); ctx.stroke(); ctx.strokeStyle = metal; ctx.lineWidth = R * 0.22; ctx.stroke(); });
    for (const c of [-1, 1]) {   // les deux ailes redescendent comme des plumes
      const px = l / 2 + c * R * 2.6 + sin(t * 3 + c) * 40, py = min(sol - 6, h * 0.3 + t * 75);
      ctx.save(); ctx.translate(px, py); ctx.rotate(sin(t * 3 + c) * 0.7); ctx.fillStyle = NACRE; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(R * 0.6, -R * 1.1, R * 1.7, -R * 0.6); ctx.quadraticCurveTo(R, R * 0.2, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // Il ne reste que l'embouchure, toute noire, qui cligne des yeux
    const cy = sol - R * 0.75;
    ctx.fillStyle = '#3a3744'; ctx.beginPath(); ctx.moveTo(l / 2 - R * 0.75, cy - R * 0.75); ctx.quadraticCurveTo(l / 2 - R * 0.6, cy + R * 0.3, l / 2 - R * 0.22, cy + R * 0.75); ctx.lineTo(l / 2 + R * 0.22, cy + R * 0.75); ctx.quadraticCurveTo(l / 2 + R * 0.6, cy + R * 0.3, l / 2 + R * 0.75, cy - R * 0.75); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(l / 2, cy - R * 0.75, R * 0.78, R * 0.2, 0, 0, 7); ctx.fill(); ctx.stroke();
    if (t > 0.8) for (const c of [-1, 1]) {
      const ferme = t % 0.9 < 0.14; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(l / 2 + c * R * 0.28, cy - R * 0.2, R * 0.24, ferme ? 2 : R * 0.27, 0, 0, 7); ctx.fill();
      if (!ferme) { ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.arc(l / 2 + c * R * 0.28 + sin(t * 2) * 3, cy - R * 0.18, R * 0.1, 0, 7); ctx.fill(); }
    }
    if (t < 0.55) {   // le nuage de bande dessinée
      const k = min(1, t * 9) * (1 - phase(t, 0.35, 0.55) * 0.4), q = min(l * 0.42, 300) * k; ctx.globalAlpha = 1 - phase(t, 0.35, 0.55);
      for (const [taille, couleur] of [[1, '#ff7a3d'], [0.76, '#ffd166'], [0.5, '#fff3d6']]) { ctx.fillStyle = couleur; ctx.beginPath(); for (let i = 0; i < 26; i++) { const a = (i * PI) / 13, rr = q * taille * (i % 2 ? 0.68 : 1 + 0.12 * sin(i * 7)); ctx.lineTo(l / 2 + rr * cos(a), h * 0.48 + rr * sin(a)); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    if (t < 1.1) bulle(ctx, 'BOUM !', l / 2, h * 0.46 - t * 30, min(l * 0.17, 110) * min(1, t * 10), -0.1);
    if (t > 1.5) bulle(ctx, '…oups.', l / 2 + R * 2.6, cy - R * 1.2, 26, 0.08, '#fff');
  }

  // 3. Elle se dégonfle comme un ballon de baudruche et file dans tous les sens.
  function ballon(ctx, l, h, s, d, tenue) {
    const sol = h - 40, R = d.r * 1.5, part = 0.8, arrive = 3;
    const chemin = (t) => { const u = phase(t, part, arrive), a = 1 - u * 0.75; return [l / 2 + sin(u * 17) * l * 0.4 * a * min(1, u * 8), h * 0.45 + cos(u * 23) * h * 0.32 * a * min(1, u * 8)]; };
    if (s < part) {
      const v = s / part; pose(ctx, entre(d.x, l / 2, v), entre(d.y, h * 0.45, v), R, 1 + 0.9 * v, 1 + 0.9 * v, 0, { t: s, inspire: true, bosses: 2 }, tenue);
      if (s > 0.35) bulle(ctx, 'hhhhhh…', l / 2, h * 0.2, 34, 0, '#fff'); return;
    }
    if (s < arrive) {
      const [x, y] = chemin(s), [x2, y2] = chemin(s + 0.02), k = entre(1.9, 0.6, phase(s, part, arrive));
      ctx.fillStyle = '#ffffff';
      for (let i = 1; i < 16; i++) { if (s - i * 0.035 < part) break; const [px, py] = chemin(s - i * 0.035); ctx.globalAlpha = 0.5 * (1 - i / 16); ctx.beginPath(); ctx.arc(px, py, R * (0.3 + i * 0.05), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      pose(ctx, x, y, R, k * (1 + 0.25 * sin(s * 45)), k * (1 - 0.25 * sin(s * 45)), Math.atan2(y2 - y, x2 - x), { t: s, choc: 0.01, bosses: 2 }, tenue);
      bulle(ctx, 'PFFFRRRRT !', l / 2, h * 0.16, min(l * 0.12, 70), sin(s * 30) * 0.06); return;
    }
    const v = phase(s, arrive, arrive + 0.25), y = entre(chemin(arrive)[1], sol - R * 0.45, v * v), x = chemin(arrive)[0];
    pose(ctx, x, y, R, 1.25, v < 1 ? 0.8 : 0.38 + 0.06 * sin((s - arrive) * 25) * Math.exp(arrive - s), 0, { t: s, choc: 0.01, bosses: 3 }, tenue);
    if (v === 1) { bulle(ctx, 'plop.', x, y - R * 2.2, 30, 0.1, '#fff'); drapeau(ctx, x - R * 2, sol, R, s); }
  }

  racine.Gags = { LISTE: { piston, explosion, ballon }, DUREE };
})(this);
