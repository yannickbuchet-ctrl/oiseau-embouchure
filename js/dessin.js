// Dessin de la scène : ciel, collines, pistons de trompette et oiseau. Tout est tracé, sans image à charger.
(function (racine) {
  'use strict';

  const C = { encre: '#102a33', ciel: '#8fd0dc', loin: '#6fb7b4', pres: '#2c7d6b', laiton: '#f2b134', reflet: '#ffdf8f',
    ombre: '#c07f12', nacre: '#f4fbfa', rouge: '#e8503f', passe: '#7ccf8a', gris: '#9fb0b3' };
  const POLICE = 'ui-rounded, "Arial Rounded MT Bold", Nunito, "Segoe UI", system-ui, sans-serif';

  function colline(ctx, l, h, base, ampleur, pas, decalage, couleur) {
    ctx.fillStyle = couleur;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= l + 8; x += 8) {
      const a = (x + decalage) / pas;
      ctx.lineTo(x, base - ampleur * (0.6 * Math.sin(a) + 0.4 * Math.sin(a * 2.3 + 1)));
    }
    ctx.lineTo(l, h);
    ctx.fill();
  }

  function nuage(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7); ctx.arc(x + r * 1.1, y - r * 0.35, r * 1.2, 0, 7); ctx.arc(x + r * 2.4, y, r * 0.9, 0, 7);
    ctx.fill();
  }

  function decor(ctx, l, h, avance) {
    ctx.fillStyle = C.ciel;
    ctx.fillRect(0, 0, l, h);
    ctx.fillStyle = '#c9ebef';
    for (let i = 0; i < 4; i++) {
      const large = l + 260;
      nuage(ctx, (((i * large) / 4 - avance * 0.12) % large + large) % large - 130, h * (0.16 + 0.13 * ((i * 2) % 3)), 16 + 5 * (i % 3));
    }
    colline(ctx, l, h, h * 0.84, 26, 120, avance * 0.25, C.loin);
    colline(ctx, l, h, h * 0.94, 16, 80, avance * 0.6, C.pres);
  }

  // Un piston : tige de laiton, avec sa touche nacrée au bord du passage. sens : -1 vers le haut, 1 vers le bas.
  function piston(ctx, x, large, bord, bout, sens, etat) {
    const touche = 16;
    const corps = etat === 'passe' ? C.passe : etat === 'touche' ? C.gris : C.laiton;
    const marge = Math.min(6, large * 0.12);
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.encre;
    ctx.fillStyle = corps;
    const y0 = bord + sens * touche;
    ctx.beginPath();
    ctx.rect(x + marge, Math.min(y0, bout), large - 2 * marge, Math.max(0, Math.abs(bout - y0)));
    ctx.fill(); ctx.stroke();
    if (etat === 'attente') {
      ctx.fillStyle = C.reflet;
      ctx.fillRect(x + marge + 5, Math.min(y0, bout), Math.min(6, large * 0.15), Math.abs(bout - y0));
      ctx.fillStyle = C.ombre;
      for (let y = y0 + sens * 22; sens * (bout - y) > 0; y += sens * 46) ctx.fillRect(x + marge + 1.5, y, large - 2 * marge - 3, 4);
    }
    ctx.fillStyle = C.nacre;
    ctx.beginPath();
    ctx.roundRect(x, Math.min(bord, y0), large, touche, 6);
    ctx.fill(); ctx.stroke();
  }

  function obstacle(ctx, x, large, haut, bas, h, o) {
    piston(ctx, x, large, haut, -10, -1, o.etat);
    piston(ctx, x, large, bas, h + 10, 1, o.etat);
    if (o.etat === 'attente') {
      ctx.fillStyle = C.encre;
      ctx.font = `700 17px ${POLICE}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.nom, x + large / 2, (haut + bas) / 2);
    }
  }

  // Un oiseau rond dont le bec est un pavillon ; le bec s'ouvre quand l'élève joue.
  function oiseau(ctx, x, y, r, { pente, sonne, choc, t }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.max(-0.5, Math.min(0.5, pente)) + (choc > 0 ? Math.sin(t * 50) * 0.35 * choc : 0));
    ctx.lineWidth = 3; ctx.strokeStyle = C.encre; ctx.lineJoin = 'round';
    ctx.fillStyle = '#b5341f';
    ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.1); ctx.lineTo(-r * 1.65, -r * 0.55); ctx.lineTo(-r * 1.45, r * 0.35); ctx.closePath();
    ctx.fill(); ctx.stroke();
    const pavillon = r * (sonne ? 0.75 : 0.38);
    ctx.fillStyle = C.laiton;
    ctx.beginPath();
    ctx.moveTo(r * 0.7, -r * 0.18); ctx.quadraticCurveTo(r * 1.3, -r * 0.15, r * 1.6, -pavillon);
    ctx.lineTo(r * 1.6, pavillon); ctx.quadraticCurveTo(r * 1.3, r * 0.25, r * 0.7, r * 0.28); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = choc > 0 ? '#f7a79d' : C.rouge;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b5341f';
    const aile = Math.sin(t * (sonne ? 22 : 7)) * r * 0.35;
    ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.quadraticCurveTo(-r * 0.3, r * 0.5 + aile, r * 0.25, r * 0.12); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(r * 0.35, -r * 0.35, r * 0.32, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.encre;
    ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.33, r * 0.13, 0, 7); ctx.fill();
    ctx.restore();
  }

  function annonce(ctx, l, h, texte) {
    ctx.font = `700 ${Math.min(96, h * 0.2)}px ${POLICE}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 12; ctx.strokeStyle = C.nacre; ctx.strokeText(texte, l / 2, h * 0.3);
    ctx.fillStyle = C.encre; ctx.fillText(texte, l / 2, h * 0.3);
  }

  racine.Dessin = { decor, obstacle, oiseau, annonce };
})(this);
