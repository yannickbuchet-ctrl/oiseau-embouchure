// Dessin de la scène : portées, clavier, pistons, pavillons et trompette volante. Tout est tracé, sans image.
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

  // Une portée qui ondule comme un ruban, avec des notes posées dessus.
  function portee(ctx, l, base, avance) {
    const onde = (x) => 14 * Math.sin((x + avance) / 130) + 6 * Math.sin((x + avance) / 57);
    ctx.strokeStyle = C.portee; ctx.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      for (let x = 0; x <= l + 12; x += 12) ctx.lineTo(x, base + k * 11 + onde(x));
      ctx.stroke();
    }
    ctx.fillStyle = C.portee;
    const pas = 150;
    for (let i = Math.floor(avance / pas) - 1; i * pas < avance + l + pas; i++) {
      const x = i * pas - avance;
      noteDecor(ctx, x, base + 11 * modulo(i * 3, 5) + onde(x), i % 2 === 0);
    }
  }

  function clavier(ctx, l, h, avance) {
    const touche = 34, haut = h - 38;
    ctx.fillStyle = C.nacre; ctx.fillRect(0, haut, l, 38);
    ctx.fillStyle = C.encre; ctx.fillRect(0, haut - 3, l, 3);
    for (let i = Math.floor(avance / touche); i * touche < avance + l; i++) {
      const x = i * touche - avance;
      ctx.fillRect(x - 1, haut, 2, 38);
      if (![0, 3].includes(modulo(i, 7))) ctx.fillRect(x - 9, haut, 18, 22);   // pas de touche noire entre si et do, mi et fa
    }
  }

  function decor(ctx, l, h, avance) {
    ctx.fillStyle = C.ciel;
    ctx.fillRect(0, 0, l, h);
    ctx.fillStyle = C.nuage;
    for (let i = 0; i < 4; i++) {
      const large = l + 260;
      nuage(ctx, modulo((i * large) / 4 - avance * 0.12, large) - 130, h * (0.16 + 0.13 * ((i * 2) % 3)), 16 + 5 * (i % 3));
    }
    portee(ctx, l, h * 0.3, avance * 0.25);
    portee(ctx, l, h * 0.68, avance * 0.4);
    clavier(ctx, l, h, avance);
  }

  const teinte = (etat) => (etat === 'passe' ? C.passe : etat === 'touche' ? C.gris : C.laiton);

  function tube(ctx, x, y0, large, y1, couleur, brillant) {
    const haut = Math.min(y0, y1), h = Math.abs(y1 - y0);
    ctx.fillStyle = couleur; ctx.beginPath(); ctx.rect(x, haut, large, h); ctx.fill(); ctx.stroke();
    if (brillant) { ctx.fillStyle = C.reflet; ctx.fillRect(x + large * 0.18, haut, Math.max(2, large * 0.14), h); }
  }

  // En haut : un piston. Chemise, bague, tige fine et touche de nacre au bord du passage.
  function piston(ctx, x, large, bord, etat) {
    const vif = etat === 'attente', couleur = teinte(etat), corps = Math.min(large, 64) * 0.8, cx = x + large / 2;
    tube(ctx, cx - corps / 2, -10, corps, bord - 40, couleur, vif);
    ctx.fillStyle = vif ? C.ombre : couleur;
    for (const y of [bord - 74, bord - 120]) { ctx.beginPath(); ctx.roundRect(cx - corps / 2 - 3, y, corps + 6, 9, 3); ctx.fill(); ctx.stroke(); }
    tube(ctx, cx - Math.min(5, corps / 4), bord - 32, Math.min(10, corps / 2), bord - 10, C.nacre, false);
    ctx.fillStyle = couleur;
    ctx.beginPath(); ctx.roundRect(cx - corps / 2 - 3, bord - 46, corps + 6, 15, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.nacre;
    ctx.beginPath(); ctx.roundRect(x, bord - 12, large, 12, 6); ctx.fill(); ctx.stroke();
  }

  // En bas : un pavillon ouvert vers le haut.
  function pavillon(ctx, x, large, bord, h, etat) {
    const couleur = teinte(etat), cx = x + large / 2, col = Math.min(large * 0.26, 16), prof = Math.min(95, 40 + large * 0.5);
    ctx.fillStyle = couleur;
    ctx.beginPath();
    ctx.moveTo(x, bord + 9);
    ctx.quadraticCurveTo(cx - col, bord + prof * 0.35, cx - col, bord + prof);
    ctx.lineTo(cx - col, h + 10); ctx.lineTo(cx + col, h + 10); ctx.lineTo(cx + col, bord + prof);
    ctx.quadraticCurveTo(cx + col, bord + prof * 0.35, x + large, bord + 9);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (etat === 'attente') { ctx.fillStyle = C.reflet; ctx.fillRect(cx - col * 0.55, bord + prof, Math.max(2, col * 0.4), h); }
    ctx.fillStyle = etat === 'attente' ? C.reflet : couleur;
    ctx.beginPath(); ctx.roundRect(x, bord, large, 11, 5.5); ctx.fill(); ctx.stroke();
  }

  function obstacle(ctx, x, large, haut, bas, h, o) {
    ctx.lineWidth = 3; ctx.strokeStyle = C.encre; ctx.lineJoin = 'round';
    piston(ctx, x, large, haut, o.etat);
    pavillon(ctx, x, large, bas, h, o.etat);
    if (o.etat === 'attente') {
      ctx.fillStyle = C.encre;
      ctx.font = `700 17px ${POLICE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.nom, x + large / 2, (haut + bas) / 2);
    }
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

  function aile(ctx, x, y, r, battement, couleur) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(battement);
    ctx.fillStyle = couleur;
    ctx.beginPath(); ctx.moveTo(r * 0.3, 0);
    ctx.quadraticCurveTo(r * 0.2, -r * 1.3, -r * 1.1, -r * 1.45);
    ctx.quadraticCurveTo(-r * 0.75, -r * 1.1, -r * 1.05, -r * 0.95);
    ctx.quadraticCurveTo(-r * 0.7, -r * 0.7, -r * 0.85, -r * 0.45);
    ctx.quadraticCurveTo(-r * 0.4, -r * 0.3, -r * 0.35, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  // La trompette volante : embouchure à gauche, pavillon à droite, trois pistons et deux ailes.
  function trompette(ctx, x, y, r, { pente, sonne, choc, t, inspire }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.max(-0.45, Math.min(0.45, pente)) + (choc > 0 ? Math.sin(t * 50) * 0.35 * choc : 0));
    const g = inspire ? 1.08 + 0.06 * Math.sin(t * 5) : 1;
    ctx.scale(g, g);
    const metal = choc > 0 ? '#f7a79d' : C.laiton, bat = Math.sin(t * (sonne ? 20 : 8)) * 0.4;
    ctx.lineWidth = 2.5; ctx.strokeStyle = C.encre; ctx.lineJoin = ctx.lineCap = 'round';
    aile(ctx, -r * 0.2, -r * 0.2, r * 0.85, bat + 0.35, C.nuage);
    const trait = (chemin) => {
      ctx.beginPath(); chemin(); ctx.strokeStyle = C.encre; ctx.lineWidth = r * 0.5; ctx.stroke();
      ctx.beginPath(); chemin(); ctx.strokeStyle = metal; ctx.lineWidth = r * 0.24; ctx.stroke();
      ctx.strokeStyle = C.encre; ctx.lineWidth = 2.5;
    };
    trait(() => ctx.roundRect(-r * 1.15, -r * 0.2, r * 2.1, r * 0.8, r * 0.35));
    trait(() => { ctx.moveTo(-r * 1.8, -r * 0.2); ctx.lineTo(r * 0.9, -r * 0.2); });
    ctx.fillStyle = C.nacre;   // embouchure
    ctx.beginPath(); ctx.roundRect(-r * 2.15, -r * 0.5, r * 0.42, r * 0.6, r * 0.12); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const px = -r * 0.62 + i * r * 0.44, enfonce = sonne && Math.sin(t * 9 + i * 2) > 0.2 ? r * 0.16 : 0;
      ctx.fillStyle = C.nacre; ctx.beginPath(); ctx.roundRect(px, -r * 0.95 + enfonce, r * 0.32, r * 0.3, r * 0.1); ctx.fill(); ctx.stroke();
      ctx.fillStyle = metal; ctx.beginPath(); ctx.roundRect(px, -r * 0.62, r * 0.32, r * 1.4, r * 0.08); ctx.fill(); ctx.stroke();
    }
    const p = r * (sonne ? 0.95 : 0.7);
    ctx.fillStyle = metal;
    ctx.beginPath(); ctx.moveTo(r * 0.75, -r * 0.4); ctx.quadraticCurveTo(r * 1.6, -r * 0.35, r * 2, -r * 0.15 - p);
    ctx.lineTo(r * 2, -r * 0.15 + p); ctx.quadraticCurveTo(r * 1.6, r * 0.1, r * 0.75, r * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ombre; ctx.beginPath(); ctx.ellipse(r * 2, -r * 0.15, r * 0.2, p, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.95, -r * 0.55, r * 0.34, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.encre; ctx.beginPath(); ctx.arc(r * 1.06, -r * 0.52, r * 0.15, 0, 7); ctx.fill();
    aile(ctx, -r * 0.35, r * 0.1, r, bat, C.nacre);
    if (sonne) {
      ctx.fillStyle = C.rouge;
      ctx.translate(r * 2.7 + r * 0.8 * ((t * 1.7) % 1), -r * 0.3 - r * ((t * 1.7) % 1)); ctx.scale(0.5, 0.5);
      noteDecor(ctx, 0, 0, false);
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

  racine.Dessin = { decor, obstacle, respiration, trompette, trainee, annonce };
})(this);
