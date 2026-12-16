// Miniature (couverture) TikTok / Instagram, 1080x1920.
// Usage (dans videoNN) : node ../lib/thumbnail.js <temps> "TITRE|SUR 2 LIGNES" ["ÉTIQUETTE"] [zoom=1] [dy=0]
//   zoom / dy : agrandit l'image de la scène et la remonte (dy négatif) pour mettre le personnage dans la zone visible.
// -> out/miniature.jpg
// Tout ce qui compte reste dans la zone 3:4 centrale (y 240 -> 1680) : c'est ce que montrent les grilles de profil.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [tArg, title = '', tag = '', zArg = '1', dyArg = '0'] = process.argv.slice(2);
  if (tArg === undefined) { console.error('usage: node thumbnail.js <temps> "TITRE" ["ÉTIQUETTE"]'); process.exit(1); }
  fs.mkdirSync('out', { recursive: true });
  const timings = JSON.parse(fs.readFileSync('timings.json', 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.resolve('scene.html'));
  await page.evaluate(async t => { await document.fonts.load('900 90px Mont'); await document.fonts.load('90px Anton'); init(t); }, timings);
  const out = await page.evaluate(({ t, title, tag, zoom, dy }) => {
    window.hideSubs = () => true; window.HOOK_TITLE = null; window.HANDLE = ' ';
    // window.THUMB(g) dans scene.html = miniature composée exprès (gros personnage expressif) ; sinon image de la vidéo au temps t
    if (window.THUMB) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1080, 1920); window.THUMB(t); } else frame(t);
    const c = document.querySelector('canvas'), g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (zoom !== 1 || dy) {
      const tmp = document.createElement('canvas'); tmp.width = 1080; tmp.height = 1920; tmp.getContext('2d').drawImage(c, 0, 0);
      g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
      dy = Math.max(-960 * (zoom - 1), Math.min(960 * (zoom - 1), dy)); // jamais de bande noire
      g.drawImage(tmp, 540 - 540 * zoom, 960 - 960 * zoom + dy, 1080 * zoom, 1920 * zoom);
    }
    // voile sombre derrière le titre pour la lisibilité
    const gr = g.createLinearGradient(0, 0, 0, 950);
    gr.addColorStop(0, 'rgba(10,10,30,.92)'); gr.addColorStop(.6, 'rgba(10,10,30,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 1080, 950);
    // titre : Anton, majuscules, lignes alternées blanc / jaune, gros contour noir
    const lines = title.toUpperCase().split(/\\n|\n|\|/).filter(Boolean);
    let size = 170;
    g.font = `${size}px Anton`;
    const widest = () => Math.max(...lines.map(l => g.measureText(l).width));
    while (lines.length && widest() > 960 && size > 70) { size -= 4; g.font = `${size}px Anton`; }
    while (lines.length * size * 1.05 > 560 && size > 70) { size -= 4; }
    g.font = `${size}px Anton`;
    g.save(); g.translate(540, 300 + size * .55); g.rotate(-.035);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    lines.forEach((l, i) => {
      const y = i * size * 1.05;
      g.lineWidth = Math.max(14, size * .13); g.strokeStyle = '#000'; g.strokeText(l, 0, y);
      g.fillStyle = i % 2 ? '#FFD400' : '#FFFFFF'; g.fillText(l, 0, y);
    });
    g.restore();
    // étiquette (marque / épisode) en bas de la zone visible
    if (tag) {
      g.font = '900 62px Mont';
      const w = g.measureText(tag).width + 70, h = 100, x = 540 - w / 2, y = 300 + size * .55 + lines.length * size * 1.05 - size * .35; // juste sous le titre, loin du visage
      g.save(); g.translate(540, y + h / 2); g.rotate(.025); g.translate(-540, -(y + h / 2));
      g.fillStyle = '#000'; g.beginPath(); g.roundRect(x + 8, y + 10, w, h, 24); g.fill();
      g.fillStyle = '#E8202A'; g.beginPath(); g.roundRect(x, y, w, h, 24); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tag, 540, y + h / 2 + 3);
      g.restore();
    }
    return c.toDataURL('image/jpeg', .93);
  }, { t: Number(tArg), title, tag, zoom: Number(zArg), dy: Number(dyArg) });
  fs.writeFileSync('out/miniature.jpg', Buffer.from(out.split(',')[1], 'base64'));
  await browser.close();
  console.log('OK out/miniature.jpg');
})();
