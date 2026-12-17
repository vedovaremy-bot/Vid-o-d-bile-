// Miniature (couverture) TikTok / Instagram, 1080x1920, dessinée en 2x (2160x3840) puis réduite : traits nets.
// Usage (dans videoNN) : node ../lib/thumbnail.js <temps> "TITRE|LIGNE 2" ["ÉTIQUETTE"] [zoom=1] [dy=0]
// -> out/miniature.jpg (+ out/miniature_crop34.jpg = aperçu de la grille de profil 3:4)
//
// Dans scene.html, définis de préférence :
//   window.THUMB = {
//     sky: g => { ... },              // fond (ciel, sol) : dessiné SOUS les rayons
//     bg: g => { ... },               // objets du décor (machine, objets) : par-dessus les rayons, sous le héros
//     fg: g => { ... },               // le HÉROS en gros plan (visage expressif) : détouré façon autocollant
//     burst: { x: 700, y: 1350, c1: '#ffd32a', c2: '#ff9f1a' },  // rayons + halo derrière le héros (optionnel)
//   };
// (une simple fonction window.THUMB = g => {...} marche aussi, sans détourage ; sans THUMB : image de la vidéo au temps t)
// Tout ce qui compte reste dans la zone 3:4 centrale (y 240 -> 1680) : c'est ce que montrent les grilles de profil.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [tArg, title = '', tag = '', zArg = '1', dyArg = '0'] = process.argv.slice(2);
  if (tArg === undefined) { console.error('usage: node thumbnail.js <temps> "TITRE|LIGNE 2" ["ÉTIQUETTE"]'); process.exit(1); }
  fs.mkdirSync('out', { recursive: true });
  const timings = JSON.parse(fs.readFileSync('timings.json', 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.resolve('scene.html'));
  await page.waitForFunction(() => !window.PHOTO || PHOTO.ready(), null, { timeout: 60000 });
  await page.evaluate(async t => { await document.fonts.load('900 90px Mont'); await document.fonts.load('90px Anton'); init(t); }, timings);
  const res = await page.evaluate(({ t, title, tag, zoom, dy }) => {
    const S = 2, BW = 1080 * S, BH = 1920 * S;
    const mk = () => { const c = document.createElement('canvas'); c.width = BW; c.height = BH; return c; };
    const main = mk(), M = main.getContext('2d');
    const mainCtx = ctx;
    // dessine une fonction de la scène sur un calque 2x
    const layer = fn => { const c = mk(); ctx = c.getContext('2d'); ctx.setTransform(S, 0, 0, S, 0, 0); fn(t); ctx = mainCtx; return c; };
    window.hideSubs = () => true; window.HOOK_TITLE = null; window.HANDLE = ' ';
    const T = window.THUMB;
    let fgLayer = null;
    if (T && typeof T === 'object') {
      if (T.sky) M.drawImage(layer(T.sky), 0, 0);
      if (!T.sky) M.drawImage(layer(T.bg || (() => {})), 0, 0);
      if (T.burst) {
        const { x, y, c1 = '#ffd32a', c2 = '#ff9f1a', r = 1500 } = T.burst;
        M.save(); M.scale(S, S); M.translate(x, y);
        M.globalAlpha = .35;
        for (let i = 0; i < 24; i++) { M.beginPath(); M.moveTo(0, 0); M.arc(0, 0, r, i * Math.PI / 12, (i + .5) * Math.PI / 12); M.closePath(); M.fillStyle = i % 2 ? c1 : c2; M.fill(); }
        M.globalAlpha = 1;
        const gl = M.createRadialGradient(0, 0, 0, 0, 0, 700); gl.addColorStop(0, 'rgba(255,255,220,.85)'); gl.addColorStop(.45, 'rgba(255,240,150,.35)'); gl.addColorStop(1, 'rgba(255,240,150,0)');
        M.fillStyle = gl; M.beginPath(); M.arc(0, 0, 700, 0, 7); M.fill();
        M.restore();
      }
      if (T.sky && T.bg) M.drawImage(layer(T.bg), 0, 0); // objets du décor par-dessus les rayons
      if (T.fg) fgLayer = layer(T.fg);
    } else if (typeof T === 'function') {
      M.drawImage(layer(T), 0, 0);
    } else {
      frame(t); // image de la vidéo (1x) agrandie
      M.imageSmoothingQuality = 'high';
      const z = zoom; dy = Math.max(-960 * (z - 1), Math.min(960 * (z - 1), dy));
      M.drawImage(cv, (540 - 540 * z) * S, (960 - 960 * z + dy) * S, 1080 * z * S, 1920 * z * S);
    }
    // héros détouré : contour blanc épais + ombre portée
    if (fgLayer) {
      const sil = mk(), sc = sil.getContext('2d');
      sc.drawImage(fgLayer, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#fff'; sc.fillRect(0, 0, BW, BH);
      const R = 16 * S;
      M.save(); M.globalAlpha = .45; M.filter = `blur(${10 * S}px)`;
      const sh = mk(), shc = sh.getContext('2d'); shc.drawImage(sil, 0, 0); shc.globalCompositeOperation = 'source-in'; shc.fillStyle = '#000'; shc.fillRect(0, 0, BW, BH);
      M.drawImage(sh, 18 * S, 22 * S); M.restore();
      for (let a = 0; a < 24; a++) M.drawImage(sil, Math.cos(a * Math.PI / 12) * R, Math.sin(a * Math.PI / 12) * R);
      M.drawImage(fgLayer, 0, 0);
    }
    M.save(); M.scale(S, S);
    // vignette (assombrit les bords, attire l'œil au centre)
    const vg = M.createRadialGradient(540, 1050, 500, 540, 1050, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
    M.fillStyle = vg; M.fillRect(0, 0, 1080, 1920);
    // voile sombre derrière le titre
    const gr = M.createLinearGradient(0, 0, 0, 900);
    gr.addColorStop(0, 'rgba(8,8,28,.9)'); gr.addColorStop(.55, 'rgba(8,8,28,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    M.fillStyle = gr; M.fillRect(0, 0, 1080, 900);
    // titre : Anton, relief 3D, contour noir, blanc / dégradé jaune-orange
    const lines = title.toUpperCase().split(/\\n|\n|\|/).filter(Boolean);
    let size = 180;
    const setF = () => M.font = `${size}px Anton`; setF();
    const widest = () => Math.max(...lines.map(l => M.measureText(l).width));
    while (lines.length && widest() > 940 && size > 70) { size -= 4; setF(); }
    while (lines.length * size * 1.02 > 580 && size > 70) { size -= 4; setF(); }
    M.save(); M.translate(540, 290 + size * .55); M.rotate(-.04);
    M.textAlign = 'center'; M.textBaseline = 'middle'; M.lineJoin = 'round';
    lines.forEach((l, i) => {
      const y = i * size * 1.02, depth = Math.round(size * .07);
      M.save(); M.shadowColor = 'rgba(0,0,0,.6)'; M.shadowBlur = 30; M.shadowOffsetY = 12;
      M.lineWidth = size * .2; M.strokeStyle = '#000'; M.strokeText(l, depth * .6, y + depth); M.restore();
      for (let k = depth; k > 0; k--) { M.fillStyle = i % 2 ? '#b35900' : '#5a5a6e'; M.lineWidth = size * .16; M.strokeStyle = '#000'; M.strokeText(l, k * .6, y + k); M.fillText(l, k * .6, y + k); }
      M.lineWidth = size * .14; M.strokeStyle = '#000'; M.strokeText(l, 0, y);
      const fg = M.createLinearGradient(0, y - size / 2, 0, y + size / 2);
      if (i % 2) { fg.addColorStop(0, '#FFF36B'); fg.addColorStop(.5, '#FFD400'); fg.addColorStop(1, '#FF9500'); }
      else { fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(1, '#DDE6F5'); }
      M.fillStyle = fg; M.fillText(l, 0, y);
      // reflet
      M.save(); M.beginPath(); M.rect(-600, y - size * .5, 1200, size * .28); M.clip(); M.globalAlpha = .35; M.fillStyle = '#fff'; M.fillText(l, 0, y); M.restore();
    });
    M.restore();
    // étiquette (marque / épisode) juste sous le titre
    if (tag) {
      M.font = '900 60px Mont';
      const w = M.measureText(tag).width + 80, h = 104, y = 290 + size * .55 + lines.length * size * 1.02 - size * .3, x = 540 - w / 2;
      M.save(); M.translate(540, y + h / 2); M.rotate(.03); M.translate(-540, -(y + h / 2));
      M.shadowColor = 'rgba(0,0,0,.55)'; M.shadowBlur = 24; M.shadowOffsetY = 10;
      M.fillStyle = '#fff'; M.beginPath(); M.roundRect(x - 8, y - 8, w + 16, h + 16, 30); M.fill(); M.shadowColor = 'transparent';
      const tg = M.createLinearGradient(0, y, 0, y + h); tg.addColorStop(0, '#FF4D4D'); tg.addColorStop(1, '#C8101A');
      M.fillStyle = tg; M.beginPath(); M.roundRect(x, y, w, h, 24); M.fill();
      M.fillStyle = 'rgba(255,255,255,.18)'; M.beginPath(); M.roundRect(x + 6, y + 6, w - 12, h * .42, 18); M.fill();
      M.fillStyle = '#fff'; M.textAlign = 'center'; M.textBaseline = 'middle'; M.fillText(tag, 540, y + h / 2 + 3);
      M.restore();
    }
    M.restore();
    // réduction 2x -> 1x de haute qualité
    const outC = document.createElement('canvas'); outC.width = 1080; outC.height = 1920;
    const O = outC.getContext('2d'); O.imageSmoothingEnabled = true; O.imageSmoothingQuality = 'high'; O.drawImage(main, 0, 0, 1080, 1920);
    const crop = document.createElement('canvas'); crop.width = 1080; crop.height = 1440; crop.getContext('2d').drawImage(outC, 0, 240, 1080, 1440, 0, 0, 1080, 1440);
    return [outC.toDataURL('image/jpeg', .97), crop.toDataURL('image/jpeg', .9)];
  }, { t: Number(tArg), title, tag, zoom: Number(zArg), dy: Number(dyArg) });
  fs.writeFileSync('out/miniature.jpg', Buffer.from(res[0].split(',')[1], 'base64'));
  fs.writeFileSync('out/miniature_crop34.jpg', Buffer.from(res[1].split(',')[1], 'base64'));
  await browser.close();
  console.log('OK out/miniature.jpg (+ out/miniature_crop34.jpg)');
})();
