// Les cuivres volants, leurs mines et leurs accessoires. Tout est tracé, en unités de r (rayon du personnage), tourné vers la droite.
(function (racine) {
  'use strict';

  const ENCRE = '#102a33', NACRE = '#f4fbfa';
  const METAUX = {
    laiton: { clair: '#f2b134', fonce: '#c07f12' },
    argent: { clair: '#dfe7f0', fonce: '#8798ad' },
    arc: { clair: '#ff9d5c', fonce: '#8d5bd6' },
  };

  function teinte(ctx, metal, r) {
    if (metal !== 'arc') return METAUX[metal].clair;
    const g = ctx.createLinearGradient(-r * 1.8, 0, r * 2, 0);
    ['#ff6f91', '#ffb347', '#ffe66d', '#6fdc9a', '#5cc8f2', '#b78bff'].forEach((c, i) => g.addColorStop(i / 5, c));
    return g;
  }

  // Outils communs aux instruments : p = { ctx, r, clair, fonce, sonne, t, grave }
  function tuyau(p, epais, chemin) {
    const { ctx, r } = p;
    ctx.beginPath(); chemin(ctx); ctx.strokeStyle = ENCRE; ctx.lineWidth = r * epais + 5; ctx.stroke();
    ctx.beginPath(); chemin(ctx); ctx.strokeStyle = p.clair; ctx.lineWidth = r * epais; ctx.stroke();
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5;
  }
  function pavillon(p, x, y, angle, long, rayon) {
    const { ctx, r } = p, b = r * rayon * (p.sonne ? 1.08 + 0.05 * Math.sin(p.t * 25) : 0.95), l = r * long, c = r * 0.16;
    ctx.save(); ctx.translate(x * r, y * r); ctx.rotate(angle);
    ctx.fillStyle = p.clair;
    ctx.beginPath(); ctx.moveTo(0, -c); ctx.quadraticCurveTo(l * 0.7, -c, l, -b); ctx.lineTo(l, b); ctx.quadraticCurveTo(l * 0.7, c, 0, c);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = p.fonce; ctx.beginPath();
    if (!p.bosses) ctx.ellipse(l, 0, b * 0.25, b, 0, 0, 7);
    else for (let i = 0; i < 16; i++) {   // bord froissé
      const a = (i * Math.PI) / 8, f = 1 - (i % 3 === 1 ? 0.14 : i % 5 === 2 ? 0.1 : 0) * p.bosses;
      ctx.lineTo(l + Math.cos(a) * b * 0.27 * f + (i % 2 ? 0.05 * b * p.bosses : 0), Math.sin(a) * b * f);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function pistons(p, x, y, h) {
    const { ctx, r } = p;
    for (let i = 0; i < 3; i++) {
      const px = (x + i * 0.44) * r, enfonce = p.sonne && Math.sin(p.t * 9 + i * 2) > 0.2 ? r * 0.16 : 0;
      ctx.fillStyle = NACRE; ctx.beginPath(); ctx.roundRect(px, (y - 0.33) * r + enfonce, r * 0.32, r * 0.3, r * 0.1); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p.clair; ctx.beginPath(); ctx.roundRect(px, y * r, r * 0.32, h * r, r * 0.08); ctx.fill(); ctx.stroke();
    }
  }
  function embouchure(p, x, y) {
    const { ctx, r } = p;
    ctx.fillStyle = NACRE; ctx.beginPath(); ctx.roundRect((x - 0.35) * r, (y - 0.3) * r, r * 0.42, r * 0.6, r * 0.12); ctx.fill(); ctx.stroke();
  }

  // Chaque instrument donne ses repères : visage [x, y, taille], chapeau [x, y], sortie du son [x, y].
  const INSTRUMENTS = {
    trompette: {
      nom: 'Trompette', visage: [0.95, -0.42, 1], chapeau: [0.95, -0.72], sortie: [2.4, -0.3],
      corps(p) {
        const { r } = p;
        tuyau(p, 0.24, (c) => c.roundRect(-r * 1.15, -r * 0.2, r * 2.1, r * 0.8, r * 0.35));
        tuyau(p, 0.24, (c) => { c.moveTo(-r * 1.8, -r * 0.2); c.lineTo(r * 0.9, -r * 0.2); });
        embouchure(p, -1.8, -0.2); pistons(p, -0.75, -0.62, 1.4); pavillon(p, 0.6, -0.15, 0, 1.45, 0.85);
      },
    },
    cornet: {
      nom: 'Cornet', visage: [0.7, -0.45, 1], chapeau: [0.7, -0.75], sortie: [2, -0.3],
      corps(p) {
        const { r } = p;
        tuyau(p, 0.22, (c) => c.roundRect(-r * 1.05, -r * 0.2, r * 1.8, r * 1.15, r * 0.5));
        tuyau(p, 0.2, (c) => c.roundRect(-r * 0.7, r * 0.12, r * 1.15, r * 0.55, r * 0.25));
        tuyau(p, 0.22, (c) => { c.moveTo(-r * 1.4, -r * 0.2); c.lineTo(r * 0.5, -r * 0.2); });
        embouchure(p, -1.4, -0.2); pistons(p, -0.85, -0.62, 1.5); pavillon(p, 0.4, -0.15, 0, 1.25, 0.95);
      },
    },
    trombone: {
      nom: 'Trombone', visage: [0.35, -0.6, 1], chapeau: [0.35, -0.9], sortie: [1.9, -0.7],
      corps(p) {
        const { r } = p, bout = 1.1 + 1.2 * p.grave;   // la coulisse s'allonge vers le grave, comme la vraie
        tuyau(p, 0.18, (c) => { c.moveTo(-r * 1.5, r * 0.15); c.lineTo(r * bout, r * 0.15); c.arc(r * bout, r * 0.4, r * 0.25, -Math.PI / 2, Math.PI / 2); c.lineTo(-r * 1.1, r * 0.65); });
        tuyau(p, 0.22, (c) => { c.moveTo(-r * 1.1, r * 0.65); c.arc(-r * 1.2, r * 0.12, r * 0.55, Math.PI / 2, Math.PI * 1.5); c.lineTo(r * 0.2, -r * 0.43); });
        tuyau(p, 0.16, (c) => { c.moveTo(-r * 0.5, r * 0.15); c.lineTo(-r * 0.5, r * 0.65); });
        embouchure(p, -1.5, 0.15); pavillon(p, 0, -0.43, 0, 1.6, 0.8);
      },
    },
    cor: {
      nom: 'Cor d\'harmonie', visage: [0.05, -0.1, 1.15], chapeau: [0.05, -0.95], sortie: [1.8, 0.7],
      corps(p) {
        const { ctx, r } = p;
        ctx.fillStyle = p.fonce; ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0, 7); ctx.fill();
        tuyau(p, 0.24, (c) => c.arc(0, 0, r * 1.08, 0, 7));
        tuyau(p, 0.18, (c) => c.arc(0, 0, r * 0.76, 0, 7));
        tuyau(p, 0.16, (c) => { c.moveTo(-r * 1.65, -r * 0.75); c.quadraticCurveTo(-r * 1.1, -r * 0.8, -r * 0.75, -r * 0.7); });
        embouchure(p, -1.65, -0.75); pavillon(p, 0.35, 0.75, 0.12, 1.25, 1);
      },
    },
    tuba: {
      nom: 'Tuba', visage: [0.35, -0.05, 1.15], chapeau: [0.35, -0.42], sortie: [0.8, -2.1],
      corps(p) {
        const { ctx, r } = p;
        pavillon(p, 0.4, -0.5, -Math.PI / 2 + 0.2, 1.3, 1.05);
        ctx.fillStyle = p.clair; ctx.beginPath(); ctx.roundRect(-r * 0.95, -r * 0.7, r * 1.95, r * 2.05, r * 0.75); ctx.fill(); ctx.stroke();
        tuyau(p, 0.18, (c) => c.roundRect(-r * 0.65, r * 0.55, r * 1.35, r * 0.5, r * 0.25));
        tuyau(p, 0.16, (c) => { c.moveTo(-r * 1.45, -r * 0.55); c.quadraticCurveTo(-r * 1.1, -r * 0.6, -r * 0.8, -r * 0.3); });
        embouchure(p, -1.45, -0.55);
      },
    },
    soubassophone: {
      nom: 'Soubassophone', visage: [0, 0.1, 1.25], chapeau: [-0.15, -0.85], sortie: [2.1, -1.4],
      corps(p) {
        const { ctx, r } = p;
        ctx.fillStyle = p.fonce; ctx.beginPath(); ctx.arc(0, r * 0.25, r * 1.1, 0, 7); ctx.fill();
        tuyau(p, 0.4, (c) => c.arc(0, r * 0.25, r * 1.15, -0.3, Math.PI * 1.75));
        tuyau(p, 0.34, (c) => { c.moveTo(r * 1.1, -r * 0.1); c.quadraticCurveTo(r * 1.15, -r * 1.2, r * 0.6, -r * 1.3); });
        tuyau(p, 0.16, (c) => { c.moveTo(-r * 1.7, -r * 0.55); c.quadraticCurveTo(-r * 1.2, -r * 0.6, -r * 0.9, -r * 0.4); });
        embouchure(p, -1.7, -0.55); pavillon(p, 0.55, -1.35, 0, 1.15, 1.2);
      },
    },
  };

  function aile(ctx, x, y, r, battement, couleur) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(battement);
    ctx.fillStyle = couleur; ctx.beginPath();
    ctx.moveTo(r * 0.45, 0);
    ctx.quadraticCurveTo(r * 0.2, -r * 1.3, -r * 1.1, -r * 1.45);
    ctx.quadraticCurveTo(-r * 0.75, -r * 1.1, -r * 1.05, -r * 0.95);
    ctx.quadraticCurveTo(-r * 0.7, -r * 0.7, -r * 0.85, -r * 0.45);
    ctx.quadraticCurveTo(-r * 0.4, -r * 0.3, -r * 0.35, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  function cape(ctx, r, t) {
    const v = (k) => Math.sin(t * 7 + k) * r * 0.2;
    ctx.fillStyle = '#d8344f'; ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 0.45);
    ctx.quadraticCurveTo(-r * 1.3, -r * 0.7 + v(0), -r * 2.5, -r * 0.3 + v(1.5));
    ctx.lineTo(-r * 2.2, r * 0.35 + v(2.2)); ctx.lineTo(-r * 2.6, r * 0.95 + v(3));
    ctx.quadraticCurveTo(-r * 1.2, r * 1.1 + v(1), r * 0.1, r * 0.35);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  function visage(ctx, r, { bosses, sonne, choc, inspire, t, eclat, lunettes }) {
    const trait = (f) => { ctx.beginPath(); f(); ctx.stroke(); };
    ctx.lineWidth = Math.max(2, r * 0.1);
    // Joues : gonflées quand il joue, encore plus quand il prend de l'air
    const joue = r * (inspire ? 0.3 + 0.04 * Math.sin(t * 5) : sonne ? 0.27 + 0.03 * Math.sin(t * 22) : 0.17);
    ctx.fillStyle = choc > 0 ? '#e8503f' : '#ff8a8a';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * r * 0.5, r * 0.42, joue, 0, 7); ctx.fill(); }
    // Bouche
    if (choc > 0) trait(() => { for (let i = 0; i <= 4; i++) ctx.lineTo((i - 2) * r * 0.13, r * (0.5 + (i % 2 ? 0.1 : 0))); });
    else if (inspire || sonne) { ctx.fillStyle = '#7c1d3a'; ctx.beginPath(); ctx.ellipse(0, r * 0.5, r * (inspire ? 0.15 : 0.09), r * (inspire ? 0.17 : 0.09), 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (eclat >= 1) { ctx.fillStyle = '#7c1d3a'; ctx.beginPath(); ctx.arc(0, r * 0.4, r * 0.24, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else trait(() => ctx.arc(0, r * 0.34, r * 0.2, 0.3, Math.PI - 0.3));
    // Yeux
    const cligne = t % 3.7 < 0.12;
    for (const s of [-1, 1]) {
      const x = s * r * 0.31, y = 0, e = r * 0.13;
      if (choc > 0) trait(() => { ctx.moveTo(x - e, y - e); ctx.lineTo(x + e, y + e); ctx.moveTo(x + e, y - e); ctx.lineTo(x - e, y + e); });
      else if (inspire || cligne) trait(() => ctx.arc(x, y - e * 0.4, r * 0.19, 0.3, Math.PI - 0.3));
      else if (eclat >= 2 && !lunettes) trait(() => ctx.arc(x, y + e * 0.8, r * 0.2, Math.PI + 0.2, -0.2));
      else {
        if (s > 0 && bosses >= 2) { ctx.fillStyle = '#7a5bb0'; ctx.beginPath(); ctx.arc(x, y + r * 0.03, r * 0.4, 0, 7); ctx.fill(); }   // œil au beurre noir
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.29, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ENCRE; ctx.beginPath(); ctx.arc(x + r * 0.08, y + r * 0.02, r * 0.15, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + r * 0.12, y - r * 0.05, r * 0.05, 0, 7); ctx.fill();
      }
      if (lunettes) {
        ctx.fillStyle = '#2b2350'; ctx.beginPath(); ctx.roundRect(x - r * 0.3, y - r * 0.24, r * 0.6, r * 0.44, r * 0.14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff8fd0'; ctx.beginPath(); ctx.moveTo(x - r * 0.2, y + r * 0.1); ctx.lineTo(x - r * 0.02, y - r * 0.16); ctx.lineTo(x + r * 0.1, y - r * 0.16); ctx.lineTo(x - r * 0.08, y + r * 0.1); ctx.fill();
      }
    }
  }

  // Une bosse de plus à chaque note ratée : creux et pansement, puis ressort et bosse sur la tête.
  function degats(ctx, r, [vx, vy, taille], bosses, t) {
    ctx.lineWidth = 2.5; ctx.strokeStyle = ENCRE;
    const creux = (x, y, k, a) => {
      ctx.save(); ctx.translate(x * r, y * r); ctx.rotate(a);
      ctx.fillStyle = '#6b451099'; ctx.beginPath(); ctx.moveTo(-k * r, 0); ctx.lineTo(-k * r * 0.4, -k * r * 0.55); ctx.lineTo(k * r * 0.1, -k * r * 0.2); ctx.lineTo(k * r * 0.6, -k * r * 0.6); ctx.lineTo(k * r, k * r * 0.1); ctx.lineTo(k * r * 0.2, k * r * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    };
    const bas = vy > -0.2 ? 0.55 : 0;   // sous le visage, sans cacher la bouche
    creux(-0.35, 0.45 + bas, 0.42, 0.3);
    ctx.save(); ctx.translate((vx + 0.45 * taille) * r, (vy - 0.42 * taille) * r); ctx.rotate(0.5);
    for (const a of [0, Math.PI / 2]) { ctx.save(); ctx.rotate(a); ctx.fillStyle = '#ffd9b0'; ctx.beginPath(); ctx.roundRect(-r * 0.36, -r * 0.12, r * 0.72, r * 0.24, r * 0.1); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    if (bosses < 2) return;
    creux(0.2, 0.62 + bas, 0.36, -0.5);
    ctx.fillStyle = '#ff7b7b'; ctx.beginPath(); ctx.ellipse((vx - 0.4 * taille) * r, (vy - 0.5 * taille) * r, r * 0.24, r * 0.4, -0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(-r * 0.85, -r * 0.3); ctx.rotate(-0.4 + Math.sin(t * 13) * 0.25);   // un ressort qui dépasse
    ctx.beginPath(); for (let i = 0; i <= 9; i++) ctx.lineTo((i % 2 ? 0.2 : -0.2) * r, -i * r * 0.14); ctx.strokeStyle = ENCRE; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#dfe7f0'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    ctx.strokeStyle = ENCRE; ctx.lineWidth = 2.5; ctx.fillStyle = '#e8e4f0';
    for (let i = 0; i < 3; i++) { const v = (t * 0.8 + i / 3) % 1; ctx.globalAlpha = 0.6 * (1 - v); ctx.beginPath(); ctx.arc(-r * (0.5 + v), -r * (0.7 + v * 1.2), r * (0.15 + 0.25 * v), 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  function chapeau(ctx, r) {
    ctx.save(); ctx.rotate(0.12);
    ctx.fillStyle = '#4b2e83';
    ctx.beginPath(); ctx.moveTo(-r * 0.4, 0); ctx.lineTo(-r * 0.48, -r * 0.85); ctx.lineTo(r * 0.48, -r * 0.85); ctx.lineTo(r * 0.4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff6f91'; ctx.fillRect(-r * 0.41, -r * 0.27, r * 0.82, r * 0.18);
    ctx.fillStyle = '#4b2e83'; ctx.beginPath(); ctx.roundRect(-r * 0.75, -r * 0.1, r * 1.5, r * 0.18, r * 0.09); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  /** etat : { pente, sonne, choc, t, inspire, eclat (0 à 3), grave (0 à 1) } ; tenue : { qui, metal, chapeau, lunettes, cape } */
  function dessiner(ctx, x, y, r, etat, tenue) {
    const { pente = 0, sonne = false, choc = 0, t = 0, inspire = false, eclat = 0, grave = 0.3, bosses = 0 } = etat;
    const inst = INSTRUMENTS[tenue.qui] || INSTRUMENTS.trompette;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.max(-0.45, Math.min(0.45, pente)) + (choc > 0 ? Math.sin(t * 50) * 0.35 * choc : 0));
    const g = inspire ? 1.08 + 0.06 * Math.sin(t * 5) : 1, rebond = sonne ? 1 + 0.03 * Math.sin(t * 20) : 1;
    ctx.scale(g * rebond, g / rebond);
    if (bosses) ctx.transform(1, 0.07 * bosses, -0.1 * bosses, 1 - 0.05 * bosses, 0, 0);   // il se tord un peu plus à chaque bosse
    ctx.lineWidth = 2.5; ctx.strokeStyle = ENCRE; ctx.lineJoin = ctx.lineCap = 'round';
    const bat = Math.sin(t * (sonne ? 20 : 8)) * 0.4;
    if (tenue.cape) cape(ctx, r, t);
    aile(ctx, -r * 0.2, -r * 0.2, r * 0.85, bat + 0.35, '#c9ebef');
    inst.corps({ ctx, r, bosses, sonne, t, grave, clair: teinte(ctx, tenue.metal, r), fonce: METAUX[tenue.metal].fonce });
    aile(ctx, -r * 0.5, r * 0.1, r * 0.95, bat, NACRE);
    const [vx, vy, taille] = inst.visage;
    ctx.save(); ctx.translate(vx * r, vy * r); visage(ctx, r * taille, { bosses, sonne, choc, inspire, t, eclat, lunettes: tenue.lunettes }); ctx.restore();
    if (bosses) degats(ctx, r, inst.visage, bosses, t);
    ctx.lineWidth = 2.5;
    if (tenue.chapeau) { ctx.save(); ctx.translate(inst.chapeau[0] * r, inst.chapeau[1] * r); chapeau(ctx, r); ctx.restore(); }
    if (inspire) {   // filets d'air aspirés
      ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const v = (t * 1.6 + i / 3) % 1, d = r * (3.4 - 1.4 * v), dy = r * (i - 1) * 0.5 * (1 - v);
        ctx.beginPath(); ctx.moveTo(-d, dy); ctx.lineTo(-d + r * 0.5, dy * 0.8); ctx.stroke();
      }
    }
    if (sonne) {
      const v = (t * 1.7) % 1, [sx, sy] = inst.sortie;
      ctx.globalAlpha = 1 - v * 0.6; ctx.fillStyle = '#ff6f91';
      ctx.translate(r * (sx + 0.8 * v), r * (sy - v)); ctx.scale(0.55, 0.55);
      racine.Dessin.noteDecor(ctx, 0, 0, false);
    }
    ctx.restore();
  }

  racine.Personnages = { dessiner, INSTRUMENTS };
})(this);
