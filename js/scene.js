/* Disegno del palco: calcola la scala comune, la larghezza delle colonne e le figure.
 *
 * Una sola scala vale per tutte le colonne. Per ogni oggetto:
 *   lato = valore          (illustrazioni e segmenti: conta la lunghezza)
 *   lato = radice(valore)  (monete, dischi, cerchi, quadrati: conta l'area)
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const LINEAR = { art: 1, seg: 1 };
  const TINY = 4;            // sotto questi pixel si mostra il segnaposto
  const HUGE = [7, 16];      // da 7 a 16 schermi si sfuma verso la "superficie"
  const GROUND = 26, TOP = 22, PAD = 32;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* ---------- figure composte ---------- */
  const plate = (o, x) => `<circle cx="50" cy="50" r="${x}" fill="#fff"/>`;
  const COMPOSED = {
    coin: o => `<circle cx="50" cy="50" r="50" fill="${o.debt ? '#a83a32' : '#b98a2f'}"/><circle cx="50" cy="50" r="45.500" fill="none" stroke="#fff" stroke-width="1" opacity=".55"/>${plate(o, 38)}${Art.fit(o.art, 27, 27, 46)}`,
    disc: o => `<circle cx="50" cy="50" r="50" fill="#4a5568"/><circle cx="50" cy="50" r="45.500" fill="none" stroke="#fff" stroke-width="1" opacity=".4"/>${plate(o, 38)}${Art.fit(o.art, 27, 27, 46)}`,
    force: o => `<circle cx="50" cy="50" r="50" fill="#b4532a"/><circle cx="50" cy="50" r="45.500" fill="none" stroke="#fff" stroke-width="1" opacity=".45"/>${plate(o, 38)}${Art.fit(o.art, 27, 27, 46)}`,
    crowd: o => {
      let dots = '';
      for (let i = 0; i < 260; i++) {
        const r = 48 * Math.sqrt((i + .5) / 260);
        if (r < 31) continue;
        dots += `<circle cx="${(50 + r * Math.cos(i * 2.39996)).toFixed(1)}" cy="${(50 + r * Math.sin(i * 2.39996)).toFixed(1)}" r="1.500"/>`;
      }
      return `<circle cx="50" cy="50" r="50" fill="#2f5d8c"/><g fill="#fff" opacity=".6">${dots}</g>${plate(o, 30)}${Art.fit(o.art, 32, 32, 36)}`;
    },
    tile: o => `<rect width="100" height="100" fill="#4d7c5a"/><g stroke="#fff" stroke-width=".6" opacity=".3"><path d="M20 0v100M40 0v100M60 0v100M80 0v100M0 20h100M0 40h100M0 60h100M0 80h100"/></g>${plate(o, 32)}${Art.fit(o.art, 30, 30, 40)}`,
    data: o => `<rect width="100" height="100" fill="#3b4a7a"/><g fill="#fff" opacity=".22">${Array.from({ length: 100 }, (_, i) => (i * 37 + (i >> 3)) % 3 ? '' : `<rect x="${i % 10 * 10 + 2.5}" y="${Math.floor(i / 10) * 10 + 2.5}" width="5" height="5"/>`).join('')}</g>${plate(o, 32)}${Art.fit(o.art, 30, 30, 40)}`
  };
  const BASE = { coin: '#b98a2f', disc: '#4a5568', crowd: '#2f5d8c', tile: '#4d7c5a', data: '#3b4a7a', force: '#b4532a' };
  const SQUARE = { tile: 1, data: 1 };
  const COPY = ['#1f4e8c', '#6f97c8'];       // colori alternati delle copie

  function bodyOf(o, draw) {
    if (draw === 'art') {
      const key = o.ruler ? 'righello' : o.art, a = Art.symbol(key);
      return { w: a.w, h: a.h, base: a.base, axis: a.axis, svg: `<use href="#${a.id}"/>` };
    }
    return { w: 100, h: 100, base: draw === 'coin' && o.debt ? '#a83a32' : BASE[draw], svg: COMPOSED[draw](o) };
  }

  /* ---------- riempimento con tessere di area identica ---------- */
  function split(total, rows) {            // celle intere per fila, somma = total
    const out = []; let sum = 0, acc = 0; const all = rows.reduce((a, b) => a + b, 0);
    rows.forEach(r => { acc += r; const c = Math.round(total * acc / all) - sum; out.push(c); sum += c; });
    return out.filter(c => c > 0);
  }
  function cells(N, round) {
    const n = Math.ceil(N - 1e-9), last = N - (n - 1), out = [];
    const rings = round ? Math.max(1, Math.round(Math.sqrt(n / Math.PI))) : Math.max(1, Math.round(Math.sqrt(n)));
    const counts = split(n, Array.from({ length: rings }, (_, j) => round ? 2 * j + 1 : 1));
    let used = 0;
    counts.forEach((c, j) => {
      const isLast = j === counts.length - 1, amount = isLast ? c - 1 + last : c;
      const a = used / N, b = (used + amount) / N; used += amount;
      let t = 0;
      for (let i = 0; i < c; i++) {
        const share = (isLast && i === c - 1 ? last : 1) / amount;
        out.push(round ? ring(50 * Math.sqrt(a), 50 * Math.sqrt(b), t, t + share, c) : `M${f(t * 100)} ${f(100 - b * 100)}h${f(share * 100)}v${f((b - a) * 100)}h${f(-share * 100)}z`);
        t += share;
      }
    });
    return out;
  }
  const f = n => n.toFixed(3);
  function ring(r0, r1, t0, t1, c) {
    if (c === 1) return `M50 ${f(50 - r1)}a${f(r1)} ${f(r1)} 0 1 1 -.01 0z` + (r0 > 0 ? `M50 ${f(50 - r0)}a${f(r0)} ${f(r0)} 0 1 0 .01 0z` : '');
    const A = t0 * 2 * Math.PI - Math.PI / 2, B = t1 * 2 * Math.PI - Math.PI / 2, big = t1 - t0 > .5 ? 1 : 0;
    const p = (r, a) => `${f(50 + r * Math.cos(a))} ${f(50 + r * Math.sin(a))}`;
    return `M${p(r1, A)}A${f(r1)} ${f(r1)} 0 ${big} 1 ${p(r1, B)}L${p(r0, B)}` + (r0 > .001 ? `A${f(r0)} ${f(r0)} 0 ${big} 0 ${p(r0, A)}` : '') + 'z';
  }
  const stepFor = (n, max) => n <= max ? 1 : 10 ** Math.ceil(Math.log10(n / max));

  /* ---------- palco ---------- */
  class Scene {
    constructor(svg) { this.svg = svg; this.cols = []; this.zoom = 0; }

    /* objs: oggetti; opts: { draw, fill } (fill = oggetto usato come copia) */
    set(objs, opts) {
      Object.assign(this, { objs, ...opts });
      const lin = LINEAR[this.draw];
      const side = objs.map(o => lin ? o.value : Math.sqrt(o.value));
      const max = Math.max(...side);
      this.frac = side.map(s => s / max);
      /* stessa taglia di tessera in tutte le colonne */
      this.tileStep = this.fill ? stepFor(Math.max(...objs.map(o => o.value)) / this.fill.value, 2500) : 1;
      this.svg.replaceChildren();
      this.cols = objs.map((o, i) => this.column(o, i));
    }

    column(o, i) {
      const g = document.createElementNS(NS, 'svg');
      g.setAttribute('overflow', 'hidden');
      const c = { g, o };
      if (this.draw === 'seg') {
        g.innerHTML = `<g class="bar"></g><g class="pin"></g><g class="tag">${Art.fit(o.art, 0, 0, 46)}</g>`;
        c.body = { w: 0, h: 100, base: '#000' };
        c.color = 'var(--bar)';
      } else {
        const b = c.body = bodyOf(o, this.draw);
        let fill = '';
        if (this.fill && this.fill !== o && !LINEAR[this.draw] && o.value > this.fill.value * 1.0001) {
          const N = o.value / this.fill.value, step = this.tileStep, n = N / step, list = cells(n, !SQUARE[this.draw]);
          c.step = step; c.copies = N;
          const k = clamp(1.1 / Math.sqrt(n) * 2, .12, .9);
          fill = `<g class="cells" stroke="#fff" stroke-width="${k}" stroke-linejoin="round"><path d="${list.filter((_, j) => j % 2 === 0).join('')}" fill="${COPY[0]}"/><path d="${list.filter((_, j) => j % 2).join('')}" fill="${COPY[1]}"/></g>`;
        }
        g.innerHTML = `<rect class="surface"/><g class="hatch"></g><svg class="art" overflow="hidden"><g${fill ? ' opacity=".18"' : ''}>${b.svg}</g>${fill}</svg><g class="stack"></g><g class="pin"></g>`;
        c.art = g.querySelector('.art'); c.surface = g.querySelector('.surface'); c.hatch = g.querySelector('.hatch'); c.stack = g.querySelector('.stack');
      }
      c.pin = g.querySelector('.pin'); c.bar = g.querySelector('.bar'); c.tag = g.querySelector('.tag');
      this.svg.append(g);
      return c;
    }

    /* Colonne di uguale larghezza; il lato a zoom 1 fa stare per intero la figura più grande. */
    measure(W, H, minW) {
      const n = this.cols.length, seg = this.draw === 'seg';
      this.W = W = Math.max(W, n * minW); this.H = H; this.colW = W / n;
      this.unit = Math.max(1, Math.min(...this.cols.map((c, i) => Math.min(
        (H - TOP - GROUND) / (this.frac[i] * c.body.h / 100),
        seg ? Infinity : (this.colW - PAD) / (this.frac[i] * c.body.w / 100)))));
      return W;
    }
    sizeOf(i) { return this.unit * this.frac[i] * 10 ** this.zoom; }
    /* zoom (log10) che porta l'oggetto i a riempire la sua colonna */
    zoomFor(i) {
      const b = this.cols[i].body, target = Math.min((this.H - TOP - GROUND) / (b.h / 100), this.draw === 'seg' ? Infinity : (this.colW - PAD) / (b.w / 100));
      return Math.max(0, Math.log10(target / (this.unit * this.frac[i])));
    }
    maxZoom() { return Math.max(1, ...this.cols.map((_, i) => this.zoomFor(i))) + .3; }

    /* Disegna un fotogramma e restituisce lo stato di ogni colonna. */
    render() {
      const w = this.colW, H = this.H, base = H - GROUND, out = [];
      this.svg.setAttribute('width', this.W); this.svg.setAttribute('height', H);
      let x = 0;
      this.cols.forEach((c, i) => {
        const d = this.sizeOf(i), px = d * c.body.h / 100;
        set(c.g, { x, y: 0, width: w, height: base });
        const st = { x, w, px, tiny: d < TINY, step: c.step, copies: c.copies };
        this.draw === 'seg' ? this.segment(c, w, base, d, st) : this.figure(c, w, base, d, st, i);
        c.pin.innerHTML = st.tiny ? `<g transform="translate(${this.draw === 'seg' ? w / 2 - 22 : w / 2} ${base})"><path d="M0-10l-9-15h18z" fill="var(--pin)"/><path d="M0-25v-24" stroke="var(--pin)" stroke-width="3" stroke-linecap="round"/><circle cy="-2" r="2.200" fill="var(--pin)"/></g>` : '';
        out.push(st); x += w;
      });
      return out;
    }

    figure(c, w, base, d, st, i) {
      const b = c.body, k = 100 / d, screens = Math.max(d / base, d / w / 2);
      const far = clamp((Math.log(screens) - Math.log(HUGE[0])) / (Math.log(HUGE[1]) - Math.log(HUGE[0])), 0, 1);
      if (far < 1 && d > .3) {
        set(c.art, { x: 0, y: 0, width: w, height: base, viewBox: `${b.w / 2 - w / 2 * k} ${b.h - base * k} ${w * k} ${base * k}`, preserveAspectRatio: 'none', display: 'inline', opacity: 1 - far * .999 });
      } else set(c.art, { display: 'none' });
      set(c.surface, { x: 0, y: 0, width: w, height: base, fill: b.base, opacity: far, display: far ? 'inline' : 'none' });
      c.hatch.innerHTML = far > .5 ? `<path d="M${w / 2} ${TOP + 6}v34M${w / 2 - 11} ${TOP + 17}l11-11 11 11" fill="none" stroke="#fffc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : '';
      /* ambito "dimensioni": pila di copie lungo la misura */
      if (this.draw !== 'art') return;
      const u = this.fill;
      if (!u || u === c.o || c.o.value <= u.value * 1.0001) { c.stack.innerHTML = ''; return; }
      const j = this.objs.indexOf(u), du = this.sizeOf(j);
      st.copies = c.o.value / u.value;
      if (d < 8) { c.stack.innerHTML = ''; return; }
      const step = stepFor(8 / du, 1), s = du * step; st.step = step;
      const across = c.body.axis === 'x', thick = clamp(s, 14, 54), ub = this.cols[j].body;
      const x0 = across ? w / 2 - d / 2 : w / 2, end = across ? w : base;
      let html = '';
      const from = across ? Math.max(0, Math.floor(-x0 / s)) : 0, N = st.copies / step;
      for (let q = from, m = 0; q < N && m < 400; q++, m++) {
        const part = Math.min(1, N - q), a = q * s;
        if ((across ? x0 + a : a) > end) break;
        if (step === 1 && s >= 20) {
          const big = Math.max(ub.w, ub.h), z = Math.min(s, w - 8) / 100, cx = across ? x0 + a + s / 2 : w / 2, cy = across ? base - s / 2 : base - a - s / 2;
          const turn = !across && ub.axis === 'x' ? 'rotate(-90)' : across && ub.axis !== 'x' ? 'rotate(90)' : '';
          /* l'ultima copia può essere tagliata: si vede solo la parte che ci sta */
          const cut = across ? `x="${x0 + a}" y="0" width="${s * part}" height="${base}" viewBox="${x0 + a} 0 ${s * part} ${base}"` : `x="0" y="${base - a - s * part}" width="${w}" height="${s * part}" viewBox="0 ${base - a - s * part} ${w} ${s * part}"`;
          if (big && s < base * 3) html += `<svg ${cut} overflow="hidden"><g transform="translate(${cx} ${cy}) ${turn} scale(${z}) translate(${-ub.w / 2} ${-ub.h / 2})">${ub.svg}</g></svg>`;
        } else html += across
          ? `<rect x="${x0 + a + .75}" y="${base - thick}" width="${Math.max(.5, s * part - 1.5)}" height="${thick}" rx="2" fill="${COPY[q % 2]}"/>`
          : `<rect x="${w / 2 - thick / 2}" y="${base - a - s * part + .75}" width="${thick}" height="${Math.max(.5, s * part - 1.5)}" rx="2" fill="${COPY[q % 2]}"/>`;
      }
      c.stack.innerHTML = html;
      c.art.setAttribute('opacity', (1 - far * .999) * .38);
    }

    segment(c, w, base, d, st) {
      const cx = w / 2 - 22, h = Math.min(d, base + 40), y = base - h, over = d > base;
      let html = '';
      const u = this.fill;
      if (!st.tiny) {
        const copies = u && u !== c.o && c.o.value > u.value * 1.0001;
        if (copies) {
          const du = this.sizeOf(this.objs.indexOf(u)), step = stepFor(6 / du, 1), s = du * step, N = c.o.value / u.value / step;
          st.copies = N * step; st.step = step;
          for (let q = 0; q < N && q * s < base; q++) { const p = Math.min(1, N - q); html += `<rect x="${cx - 9}" y="${base - q * s - s * p + .75}" width="18" height="${Math.max(.5, s * p - 1.5)}" rx="${Math.min(3, s / 4)}" fill="${COPY[q % 2]}"/>`; }
        } else html = `<rect x="${cx - 6}" y="${y}" width="12" height="${h}" fill="${c.color}"/><rect x="${cx}" y="${y}" width="6" height="${h}" fill="#0002"/>`;
        if (d > 14) html += `<path d="M${cx - 19} ${base - 2.500}h38${over ? '' : `M${cx - 19} ${y + 2.500}h38`}" stroke="${c.color}" stroke-width="5" stroke-linecap="round"/>`;
        if (over) html += `<path d="M${cx - 11} ${TOP + 11}l11-11 11 11" fill="none" stroke="var(--pin)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      c.bar.innerHTML = html;
      const mid = clamp(base - Math.min(d, base) / 2 - 23, TOP, base - 52);
      c.tag.setAttribute('transform', `translate(${cx + 28} ${mid})`);
    }
  }
  const set = (el, a) => { for (const k in a) el.setAttribute(k, a[k]); };

  window.Scene = Scene; window.Scene.GROUND = GROUND;
})();
