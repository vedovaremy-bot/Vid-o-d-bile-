// Plans photoréalistes (images générées, voir lib/gen_photo.py) montés comme un film :
// cadrage "cover" + zoom lent vers un point, caméra à l'épaule, étalonnage (teinte, grain, vignette).
// Les images sont en data URL (window.PH, fichier photos.js) pour ne pas « salir » le canvas en file://.
window.PHOTO = (() => {
  const IM = {}; let grainC;
  for (const k in (window.PH || {})) { const i = new Image(); i.src = PH[k]; IM[k] = i; }
  const ready = () => Object.values(IM).every(i => i.complete && i.naturalWidth);
  // shot(nom, {fx, fy}: point visé en 0-1 dans l'image, zoom, t pour le tremblé, shake)
  function shot(name, o = {}) {
    const im = IM[name], z = o.zoom || 1, t = o.t || 0, sh = o.shake ?? 1;
    const base = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z, dw = im.naturalWidth * base, dh = im.naturalHeight * base;
    const fx = o.fx ?? .5, fy = o.fy ?? .5;
    let x = W / 2 - fx * dw, y = H / 2 - fy * dh;
    x += (Math.sin(t * 1.3) * 6 + Math.sin(t * 3.1 + 1) * 2.5) * sh; y += (Math.sin(t * 1.7 + 2) * 6 + Math.sin(t * 2.7) * 2.5) * sh;
    if (!o.free) { x = Math.min(0, Math.max(W - dw, x)); y = Math.min(0, Math.max(H - dh, y)); }
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = o.alpha ?? 1; ctx.drawImage(im, x, y, dw, dh); ctx.restore();
  }
  function post(t, o = {}) {
    if (!grainC) { grainC = document.createElement('canvas'); grainC.width = grainC.height = 256; const x = grainC.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = o.tint || 'rgba(255,160,80,.16)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(10,70,100,.14)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = o.grain ?? .09; const ox = Math.floor(t * 977) % 256, oy = Math.floor(t * 613) % 256;
    for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) ctx.drawImage(grainC, x, y);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const v = ctx.createRadialGradient(540, 900, 500, 540, 960, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${o.vignette ?? .5})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // bandes noires très fines façon film
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 6); ctx.fillRect(0, H - 6, W, 6);
    ctx.restore();
  }
  // flash blanc / cut de transition
  function flash(lt, at, dur = .12) { const k = (lt - at) / dur; if (k > 0 && k < 1) { ctx.fillStyle = `rgba(255,255,255,${(1 - k) * .5})`; ctx.fillRect(0, 0, W, H); } }
  return { IM, ready, shot, post, flash };
})();
