/* Esporta il confronto visibile in un'immagine PNG. */
(function () {
  const resolve = (name, host) => { const p = document.createElement('i'); p.style.color = `var(${name})`; host.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };

  function wrap(ctx, text, max, lines) {
    const out = []; let line = '';
    for (const word of text.split(' ')) { const t = line ? line + ' ' + word : word; if (ctx.measureText(t).width > max && line) { out.push(line); line = word; } else line = t; }
    out.push(line);
    if (out.length > lines) { out.length = lines; out[lines - 1] = out[lines - 1].replace(/.{1,2}$/, '…'); }
    return out;
  }

  /* cols: [{ x, w, name, value }] */
  window.exportPng = async function ({ stage, title, note, cols }) {
    const W = stage.width.baseVal.value, H = stage.height.baseVal.value;
    const c = { ink: resolve('--ink', document.body), bg: resolve('--bg', document.body), field: resolve('--field', document.body), ground: resolve('--ground', document.body), pin: resolve('--pin', document.body), bar: resolve('--bar', document.body) };
    const TOP = 150, BOTTOM = 40, k = Math.min(3, Math.max(2, 1600 / W));

    const clone = stage.cloneNode(true);
    clone.removeAttribute('id'); clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.insertAdjacentHTML('afterbegin', Art.defsMarkup());
    const xml = new XMLSerializer().serializeToString(clone).replace(/var\(--pin\)/g, c.pin).replace(/var\(--bar\)/g, c.bar);
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    await img.decode();
    await document.fonts?.ready;

    const cv = document.createElement('canvas'); cv.width = W * k; cv.height = (TOP + H + BOTTOM) * k;
    const ctx = cv.getContext('2d'); ctx.scale(k, k);
    const font = (s, w) => ctx.font = `${w} ${s}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = c.field; ctx.fillRect(0, 0, W, TOP + H);
    ctx.fillStyle = c.ground; ctx.fillRect(0, TOP + H - Scene.GROUND, W, BOTTOM + Scene.GROUND);
    ctx.fillStyle = c.ink; ctx.textBaseline = 'alphabetic';
    font(26, 800); ctx.fillText(title, 18, 38);
    ctx.textAlign = 'center';
    for (const col of cols) {
      const cx = col.x + col.w / 2;
      font(17, 600); const lines = wrap(ctx, col.name, col.w - 16, 2);
      lines.forEach((l, i) => ctx.fillText(l, cx, 78 + (2 - lines.length) * 10 + i * 20));
      font(19, 700); ctx.fillText(col.value, cx, 128, col.w - 12);
    }
    ctx.drawImage(img, 0, TOP, W, H);
    ctx.textAlign = 'left'; font(14, 400); ctx.globalAlpha = .8; ctx.fillText(note, 18, TOP + H + BOTTOM - 14, W - 36);
    return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('png')), 'image/png'));
  };
})();
