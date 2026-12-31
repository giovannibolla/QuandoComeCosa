/* Stato, interfaccia e link condivisibili. */
(function () {
  const lang = 'it';                                   // unica lingua per ora: vedi README
  const T = window.T = window.I18N[lang];
  const $ = id => document.getElementById(id);
  const { esc } = Art;
  const MAX = 8, KEY = 'comparatore.miei', THEME = 'comparatore.tema';
  const PHONE = 560;                                   // sotto questa larghezza le voci scorrono a schede
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* memoria non disponibile */ } }
  };

  /* icone degli ambiti, 16 × 16 a tratto */
  const ICONS = {
    dimensioni: 'M3 13L13 3M9 3h4v4M7 13H3V9',
    distanze: 'M2 8h12M2 4.500v7M14 4.500v7M5 6L3 8l2 2M11 6l2 2-2 2',
    pesi: 'M4.800 5.500h6.400l2.300 8.500h-11zM8 5.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    forza: 'M9 1.500L3.500 9H8l-1 5.500L12.500 7H8z',
    soldi: 'M8 1.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM10.600 5.700a3.200 3.200 0 1 0 0 4.600M4.500 7.200h4M4.500 8.900h4',
    quantita: 'M6.200 2L4.800 14M11.200 2L9.800 14M2.500 5.800H14M2 10.200h11.500',
    memoria: 'M4.500 4.500h7v7h-7zM6.500 1.500v3M9.500 1.500v3M6.500 11.500v3M9.500 11.500v3M1.500 6.500h3M1.500 9.500h3M11.500 6.500h3M11.500 9.500h3',
    superfici: 'M2 2h12v12H2zM2 8h12M8 2v12',
    tempo: 'M8 1.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM8 4.500V8l2.500 1.700',
    velocita: 'M3.400 13a6.500 6.500 0 1 1 9.200 0M8 9.500l3-4M8 3.500v1M3 8.500h1M12 8.500h1'
  };

  /* ---------- oggetti ---------- */
  const scopeOf = id => Data.SCOPES.find(s => s.id === id);
  const parts = o => { if (!o.label) { const [a, n] = (typeof o.name === 'string' ? o.name : o.name[lang]).split('|'); o.art_ = a.trim(); o.inline = n; o.label = n[0].toUpperCase() + n.slice(1); } return o; };
  for (const q in Data.INDEX) Object.values(Data.INDEX[q]).forEach(parts);
  /* le forze stanno sulla scala dell'energia (1 N per un metro = 1 J) ma si leggono in newton */
  const valueOf = o => Fmt.value(o.cat === 'forze' ? 'force' : scope.q, o.value);
  /* valore mostrato nel confronto: naturale, in un'unità comune o contato in copie di un oggetto */
  function shown(o) {
    if (view.fill) { const u = parts(find(scope.q, view.fill)); return T.countValue(Fmt.big(o.value / u.value, 4), u.art_, u.inline || u.label); }
    return view.unit ? Fmt.inUnit(scope.q, view.unit, o.value) : valueOf(o);
  }
  /* chiave di un oggetto personalizzato: "~valore~simbolo~nome", contiene tutto e può viaggiare nel link */
  const mineKey = m => ['', m.value, m.icon || '', m.name].join('~');
  function fromKey(key) {
    const [, v, icon, ...name] = key.split('~'), value = Number(v), label = name.join('~').slice(0, 40).trim();
    if (!(value > 0) || !isFinite(value) || !label) return null;
    const sym = Array.from(icon || label).slice(0, icon ? 4 : 1).join('');
    return { id: key, label, art_: '', value, art: 't:' + (icon ? sym : sym.toUpperCase()), cat: 'miei', mine: true };
  }
  const memo = {};
  function find(q, id) {
    if (!id.startsWith('~')) return Data.INDEX[q][id] || null;
    return memo[q + id] ??= fromKey(id);
  }
  const mineOf = q => (store.get()[q] || []).map(m => find(q, mineKey(m))).filter(Boolean);

  /* ---------- stato ---------- */
  const start = s => ({ ids: [...s.start], fill: '', unit: '', zoom: 0 });
  const views = {};                                    // un confronto per ogni ambito
  let scope = Data.SCOPES[0], view = start(scope);
  views[scope.id] = view;
  const objs = () => view.ids.map(id => find(scope.q, id));

  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1)), s = scopeOf(p.get('a'));
    if (!s) return false;
    const ids = [...new Set(p.getAll('o'))].filter(id => find(s.q, id)).slice(0, MAX);
    const v = start(s);
    if (ids.length) v.ids = ids;
    if (v.ids.includes(p.get('c'))) v.fill = p.get('c');
    else if (Fmt.units(s.q).some(u => u.id === p.get('u'))) v.unit = p.get('u');
    v.zoom = Math.max(0, Number(p.get('z')) || 0);
    scope = s; view = views[s.id] = v;
    return true;
  }
  let hashTimer;
  function hashString() {
    const p = new URLSearchParams({ a: scope.id });
    view.ids.forEach(id => p.append('o', id));
    if (view.fill) p.set('c', view.fill);
    if (view.unit) p.set('u', view.unit);
    if (view.zoom > .001) p.set('z', view.zoom.toFixed(3));
    return '#' + p;
  }
  function writeHash() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => { try { history.replaceState(null, '', hashString()); } catch { /* cornice senza cronologia */ } }, 250);
  }

  /* ---------- disegno ---------- */
  const scene = new Scene($('stage'));
  let frames = [];

  function refresh() {
    const list = objs();
    if (!view.ids.includes(view.fill)) view.fill = '';
    scene.set(list, { draw: scope.draw, fill: view.fill ? find(scope.q, view.fill) : null });

    for (const b of $('scopes').children) b.setAttribute('aria-current', b.dataset.id === scope.id);
    unitMenu(list);
    $('add').disabled = list.length >= MAX;
    $('add').title = list.length >= MAX ? T.ui.max : '';

    $('feet').innerHTML = list.map((o, i) => footOf(o, i, list.length)).join('');
    pages(list); tries();
    $('summary').textContent = list.map(o => `${o.label}: ${shown(o)}`).join('; ');
    layout();
    writeHash();
  }

  /* sotto ogni figura: misura, selettore, avviso, nota e fonte */
  function footOf(o, i, n) {
    const val = esc(shown(o)).replace(view.fill ? /$^/ : / (di )?(\S+)$/, (_, d, u) => '\u00a0' + (d ? 'di\u00a0' : '') + u);
    const src = o.mine ? T.ui.shared : `${T.ui.source}: ` + (o.src.u ? `<a href="${esc(o.src.u)}" target="_blank" rel="noopener">${esc(o.src.t)}</a>` : esc(o.src.t));
    return `<div class="foot"><p class="val">${val}${view.fill ? `<small>${esc(valueOf(o))}</small>` : ''}</p>
      <div class="row"><button class="name" type="button" data-pick="${i}" aria-haspopup="dialog" aria-label="${esc(T.ui.choose(o.label))}">${Art.icon(o.art)}<span>${esc(o.label)}</span><svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg></button><div class="acts"><button class="fit" type="button" data-focus="${i}" aria-label="${esc(T.ui.focus(o.label))}" title="${esc(T.ui.focus(o.label))}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5.500V2h3.500M10.500 2H14v3.500M14 10.500V14h-3.500M5.500 14H2v-3.500"/></svg></button>${n > 1 ? `<button class="del" type="button" data-del="${i}" aria-label="${esc(T.ui.remove(o.label))}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>` : ''}</div></div>
      <span class="msg"></span>
      <div class="about">${o.note ? `<p>${esc(o.note)}</p>` : ''}${o.cat === 'forze' ? `<p>${T.ui.forceNote}</p>` : ''}<p>${src}</p></div></div>`;
  }

  /* un solo menu: valori nella stessa unità, oppure contati in copie di un oggetto del confronto */
  function unitMenu(list) {
    const now = view.fill ? 'c:' + view.fill : view.unit ? 'u:' + view.unit : '';
    const opt = (v, t) => `<option value="${esc(v)}"${v === now ? ' selected' : ''}>${esc(t)}</option>`;
    $('unit').innerHTML = opt('', now ? T.ui.auto : T.ui.unit) +
      `<optgroup label="${T.ui.align}">${Fmt.units(scope.q).map(u => opt('u:' + u.id, T.ui.alignTo(u.name))).join('')}</optgroup>` +
      (list.length > 1 ? `<optgroup label="${T.ui.count}">${list.map(o => opt('c:' + o.id, T.countOption(parts(o).art_, o.inline || o.label))).join('')}</optgroup>` : '');
    $('unit').title = $('unit').selectedOptions[0].text;
  }

  function layout() {
    const board = $('board'), phone = innerWidth <= PHONE;
    const minW = phone ? 120 : 250, n = view.ids.length;
    board.closest('main').style.setProperty('--col', Math.max(board.clientWidth, n * minW) / n + 'px');   // prima di misurare l'altezza
    const top = board.getBoundingClientRect().top + scrollY;
    const room = innerHeight - top - $('feet').offsetHeight - 44;   // lascia intravedere le voci
    const H = Math.max(phone ? 250 : 280, Math.min(620, room));
    scene.measure(board.clientWidth, H, minW);
    $('zoom').max = scene.maxZoom();
    view.zoom = Math.min(view.zoom, scene.maxZoom());
    paint();
  }

  function paint() {
    scene.zoom = view.zoom;
    frames = scene.render();
    const list = objs();
    frames.forEach((f, i) => {
      let msg = '';
      if (f.step > 1) msg = T.ui.step(Fmt.big(f.step));
      else if (f.tiny) msg = T.ui.tiny;
      const small = $('feet').children[i].querySelector('.msg');
      if (small.textContent !== msg) small.textContent = msg;
      $('feet').children[i].querySelector('[data-focus]').disabled = Math.abs(view.zoom - scene.zoomFor(i)) < .02;
    });
    $('zoom').value = view.zoom;
    $('zoomval').textContent = T.ui.zoom(Fmt.big(10 ** view.zoom, 2));
    $('zoom').setAttribute('aria-valuetext', $('zoomval').textContent);
    $('out').disabled = view.zoom < .001; $('in').disabled = view.zoom > scene.maxZoom() - .001;
    return list;
  }

  let anim;
  const stopAnim = () => cancelAnimationFrame(anim);
  function setZoom(z) { stopAnim(); view.zoom = Math.max(0, Math.min(scene.maxZoom(), z)); paint(); writeHash(); }
  function flyTo(z) {
    stopAnim();
    z = Math.max(0, Math.min(scene.maxZoom(), z));
    if (calm.matches) return setZoom(z);
    const from = view.zoom, t0 = performance.now(), ms = Math.min(2600, 350 + Math.abs(z - from) * 260), mine = view;
    const tick = now => {
      if (view !== mine) return;
      const t = Math.min(1, (now - t0) / ms), e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      view.zoom = from + (z - from) * e; paint();
      if (t < 1) anim = requestAnimationFrame(tick); else writeHash();
    };
    anim = requestAnimationFrame(tick);
  }

  /* ---------- voci di Wikipedia ---------- */
  const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  /* aspetto per schermi stretti, con il tema della pagina */
  const frameUrl = w => `${w.url}?useskin=minerva&minervanightmode=${dark() ? 1 : 0}`;
  const LINK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 2h5v5M14 2L7 9M12 9v5H2V4h5"/></svg>';

  function pageOf(o) {
    const el = document.createElement('article'), w = o.wiki;
    el.className = 'page'; el.setAttribute('aria-label', o.label); el.dataset.key = scope.q + '/' + o.id;
    const url = w ? w.url : `https://it.wikipedia.org/w/index.php?search=${encodeURIComponent(o.label)}`;
    el.innerHTML = `<div class="bar"><span>${w ? esc(w.title) + (w.lang === 'en' ? ` (${T.ui.english})` : '') : ''}</span><a href="${esc(url)}" target="_blank" rel="noopener">${w ? T.ui.openWiki : T.ui.searchWiki}${LINK}</a></div>` +
      (w ? `<div class="frame"><iframe title="${esc(T.ui.frame(w.title))}" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" src="${esc(frameUrl(w))}"></iframe></div>` : `<p class="none">${T.ui.noPage}</p>`);
    return el;
  }
  /* Le colonne già aperte non si toccano: spostare o ricreare una cornice la ricaricherebbe. */
  function pages(list) {
    const host = $('pages'), keys = list.map(o => scope.q + '/' + o.id);
    [...host.children].forEach(el => { if (!keys.includes(el.dataset.key)) el.remove(); });
    list.forEach((o, i) => { if (host.children[i]?.dataset.key !== keys[i]) host.insertBefore(pageOf(o), host.children[i] || null); });
    while (host.children.length > list.length) host.lastChild.remove();
  }

  /* ---------- tema ---------- */
  function paintTheme() {
    const d = dark(), b = $('theme');
    b.setAttribute('aria-label', d ? T.ui.toLight : T.ui.toDark); b.title = b.getAttribute('aria-label');
    b.classList.toggle('dark', d);
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem(THEME, t); } catch { /* memoria non disponibile */ }
    retheme();
  }
  function retheme() {
    paintTheme();
    /* una cornice nuova, invece di un nuovo indirizzo, non aggiunge passi al tasto "indietro" */
    objs().forEach((o, i) => { const f = $('pages').children[i]?.querySelector('iframe'); if (f) { const n = f.cloneNode(); n.src = frameUrl(o.wiki); f.replaceWith(n); } });
  }

  /* ---------- suggerimenti ---------- */
  function tries() {
    $('tries').length = 1;                             // resta solo l'etichetta "Suggerimenti"
    scope.tries.forEach((ids, i) => $('tries').add(new Option(ids.map(id => parts(find(scope.q, id)).label).join(T.ui.vs), i)));
    $('tries').value = '';
  }

  /* ---------- selettore ---------- */
  let slot = -1, active = -1;                          // slot -1 = nuova colonna
  const picker = $('picker');
  function openPicker(i, anchor) {
    slot = i;
    if (!picker.matches(':popover-open')) picker.showPopover();
    $('q').value = ''; fillList();
    const r = anchor.getBoundingClientRect(), w = picker.offsetWidth, h = picker.offsetHeight;
    picker.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
    /* sotto il pulsante; se non ci sta, sopra */
    picker.style.top = Math.max(8, r.bottom + 6 + h > innerHeight - 8 && r.top - h - 6 >= 8 ? r.top - h - 6 : Math.min(innerHeight - h - 8, r.bottom + 6)) + 'px';
    $('q').focus({ preventScroll: true });
  }
  function closePicker(back) {
    if (!picker.matches(':popover-open')) return;
    picker.hidePopover();
    if (back) (slot < 0 ? $('add') : $('feet').querySelector(`[data-pick="${slot}"]`))?.focus();
  }
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase();
  function fillList() {
    const term = fold($('q').value.trim()), q = scope.q, groups = [['miei', mineOf(q)], ...scope.cats.map(c => [c, Data.CATALOG[q][c]])];
    const now = view.ids[slot];
    let n = 0;
    $('list').innerHTML = groups.map(([cat, list]) => {
      const hits = list.filter(o => (o.id === now || !view.ids.includes(o.id)) && (!term || fold(parts(o).label + ' ' + T.cats[cat]).includes(term)));
      return hits.length ? `<h3>${T.cats[cat]}</h3>` + hits.map(o => `<div class="opt" role="option" id="opt${n++}" data-id="${esc(o.id)}" aria-selected="${o.id === now}">${Art.icon(o.art)}<span>${esc(o.label)}</span><small>${valueOf(o)}</small>${o.mine ? `<button type="button" tabindex="-1" data-forget="${esc(o.id)}" aria-label="${esc(T.ui.deleteMine(o.label))}"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg></button>` : ''}</div>`).join('') : '';
    }).join('') || `<p>${T.ui.noResults}</p>`;
    const opts = [...$('list').querySelectorAll('.opt')];
    mark(term ? 0 : Math.max(0, opts.findIndex(o => o.getAttribute('aria-selected') === 'true')));
  }
  function mark(i) {
    const opts = $('list').querySelectorAll('.opt');
    opts[active]?.classList.remove('on');
    active = opts.length ? (i + opts.length) % opts.length : -1;
    const el = opts[active];
    $('q').setAttribute('aria-activedescendant', el ? el.id : '');
    if (el) { el.classList.add('on'); el.scrollIntoView({ block: 'nearest' }); }
  }
  function choose(id) {
    const add = slot < 0;
    if (add) { if (view.ids.length >= MAX) return; view.ids.push(id); slot = view.ids.length - 1; }
    else { const old = view.ids[slot]; view.ids[slot] = id; if (view.fill === old) view.fill = id; }
    view.zoom = 0;
    refresh(); closePicker(true);
    if (add) $('board').scrollTo({ left: 1e5, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  /* ---------- oggetto personalizzato ---------- */
  function openCustom() {
    closePicker();
    $('form').reset();
    $('cunit').innerHTML = Data.UNITS[scope.q].map(([u, f, d]) => `<option value="${f}"${d ? ' selected' : ''}>${u}</option>`).join('');
    say(''); $('custom').showModal(); $('cname').focus();
  }
  const say = (s, err) => { $('cmsg').textContent = s; $('cmsg').classList.toggle('err', !!err); };
  const customValue = () => Fmt.parse($('cvalue').value) * Number($('cunit').value);
  function preview() { const v = customValue(); say(v > 0 && isFinite(v) ? T.ui.valueIs(Fmt.value(scope.q, v)) : ''); }
  function saveCustom(e) {
    e.preventDefault();
    const name = $('cname').value.replace(/[~|]/g, ' ').trim(), value = customValue(), icon = Array.from($('cicon').value.replace(/~/g, '').trim()).slice(0, 4).join('');
    if (!name) { say(T.ui.noName, true); return $('cname').focus(); }
    if (!(value > 0) || !isFinite(value)) { say(T.ui.badValue, true); return $('cvalue').focus(); }
    const m = { name, value, icon }, all = store.get(), key = mineKey(m);
    all[scope.q] = [...(all[scope.q] || []).filter(x => mineKey(x) !== key), m];
    store.set(all);
    $('custom').close();
    if (!view.ids.includes(key)) choose(key);
  }

  /* ---------- azioni ---------- */
  let toastTimer;
  function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2600); }
  function linkNow() {
    try { history.replaceState(null, '', hashString()); } catch { /* vedi writeHash */ }
    return location.href.split('#')[0] + hashString();
  }
  /* menu di condivisione del sistema; dove manca, un'email già pronta */
  async function send() {
    const url = linkNow(), title = `${T.title}: ${objs().map(o => o.label).join(', ')}`;
    if (!navigator.share) { location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`; return; }
    try { await navigator.share({ title, url }); } catch (e) { if (e.name !== 'AbortError') copy(); }
  }
  async function copy() {
    const url = linkNow();
    try { await navigator.clipboard.writeText(url); toast(T.ui.copied); } catch { toast(T.ui.copyFail); }
  }
  async function savePng() {
    try {
      const list = objs(), blob = await exportPng({
        stage: $('stage'), title: T.scopes[scope.id], note: T.ui.footer + (view.zoom > .01 ? ' · zoom ' + $('zoomval').textContent : ''),
        cols: frames.map((f, i) => ({ ...f, name: list[i].label, value: shown(list[i]) }))
      });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `confronto-${scope.id}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast(T.ui.exported);
    } catch (e) { console.error(e); toast(T.ui.exportFail); }
  }
  function show(id) { stopAnim(); scope = scopeOf(id); view = views[id] ??= start(scope); refresh(); $('board').scrollLeft = $('pages').scrollLeft = 0; }

  /* ---------- eventi ---------- */
  $('scopes').innerHTML = Data.SCOPES.map(s => `<button type="button" data-id="${s.id}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICONS[s.id]}"/></svg>${T.scopes[s.id]}</button>`).join('');
  $('scopes').onclick = e => { const b = e.target.closest('button'); if (b) { show(b.dataset.id); b.scrollIntoView({ block: 'nearest', inline: 'center' }); } };
  $('feet').onclick = e => {
    const p = e.target.closest('[data-pick]'), d = e.target.closest('[data-del]');
    const z = e.target.closest('[data-focus]');
    if (p) openPicker(+p.dataset.pick, p);
    if (d) { view.ids.splice(+d.dataset.del, 1); view.zoom = 0; refresh(); $('add').focus({ preventScroll: true }); }
    if (z) flyTo(scene.zoomFor(+z.dataset.focus));
  };
  $('tries').onchange = e => {
    if (e.target.value === '') return;
    stopAnim();
    const ids = [...scope.tries[+e.target.value]];
    view = views[scope.id] = { ...start(scope), ids, unit: view.unit };
    refresh();
  };
  $('theme').onclick = () => setTheme(dark() ? 'light' : 'dark');
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!document.documentElement.dataset.theme) retheme(); });
  /* figure e voci scorrono insieme quando le colonne non stanno nello schermo */
  for (const [a, b] of [['board', 'pages'], ['pages', 'board']]) $(a).addEventListener('scroll', () => { if (innerWidth > PHONE && Math.abs($(b).scrollLeft - $(a).scrollLeft) > 1) $(b).scrollLeft = $(a).scrollLeft; }, { passive: true });
  $('add').onclick = e => openPicker(-1, e.currentTarget);
  $('unit').onchange = e => { const v = e.target.value; view.unit = v.startsWith('u:') ? v.slice(2) : ''; view.fill = v.startsWith('c:') ? v.slice(2) : ''; refresh(); };
  $('zoom').oninput = e => setZoom(+e.target.value);
  $('in').onclick = () => flyTo(view.zoom + .5);
  $('out').onclick = () => flyTo(view.zoom - .5);
  const menu = $('sharemenu');
  menu.addEventListener('toggle', e => {
    if (e.newState !== 'open') return;
    const r = $('share').getBoundingClientRect();
    menu.style.left = Math.max(8, r.right + scrollX - menu.offsetWidth) + 'px'; menu.style.top = r.bottom + scrollY + 6 + 'px';
    menu.querySelector('button').focus({ preventScroll: true });
  });
  menu.onkeydown = e => {
    const all = [...menu.children], i = all.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); all[(i + d + all.length) % all.length].focus(); }
  };
  for (const [id, run] of [['export', savePng], ['copy', copy], ['send', send]]) $(id).onclick = () => { menu.hidePopover(); run(); };

  $('q').oninput = fillList;
  $('q').onkeydown = e => {
    if (e.key === 'ArrowDown') mark(active + 1); else if (e.key === 'ArrowUp') mark(active - 1);
    else if (e.key === 'Enter') { const el = $('list').querySelectorAll('.opt')[active]; if (el) choose(el.dataset.id); }
    else return;
    e.preventDefault();
  };
  picker.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); closePicker(true); } };
  $('list').onclick = e => {
    const x = e.target.closest('[data-forget]'), o = e.target.closest('.opt');
    if (x) { const all = store.get(); all[scope.q] = (all[scope.q] || []).filter(m => mineKey(m) !== x.dataset.forget); store.set(all); fillList(); } else if (o) choose(o.dataset.id);
  };
  $('closepick').onclick = () => closePicker(true);
  $('new').onclick = openCustom;
  document.addEventListener('pointerdown', e => { if (!picker.contains(e.target) && !e.target.closest('[data-pick],#add')) closePicker(); });
  $('form').onsubmit = saveCustom;
  $('ccancel').onclick = () => $('custom').close();
  $('cvalue').oninput = $('cunit').onchange = preview;

  /* zoom con la rotella sulle figure (o gesto sul trackpad), due dita, tasti + e -.
   * Se lo zoom è già al minimo o al massimo quando il gesto comincia, la rotella scorre la pagina. */
  let wheelAt = 0, wheelZooms = false;
  $('stage').addEventListener('wheel', e => {
    const pinching = e.ctrlKey || e.metaKey;
    if (!pinching && (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))) return;   // scorrimento laterale
    const dz = -e.deltaY * (e.deltaMode ? .05 : pinching && Math.abs(e.deltaY) < 50 ? .01 : .0015 * Math.min(4, Math.max(1, scene.maxZoom() / 3))), next = view.zoom + dz;   // passi più lunghi se le scale sono lontanissime
    const free = dz < 0 ? view.zoom > .001 : view.zoom < scene.maxZoom() - .001;
    if (e.timeStamp - wheelAt > 250) wheelZooms = free;
    wheelAt = e.timeStamp;
    if (!wheelZooms && !pinching) return;
    e.preventDefault();
    if (free) setZoom(next);
  }, { passive: false });
  let pinch = null;
  const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  $('board').addEventListener('touchstart', e => { pinch = e.touches.length === 2 ? { d: gap(e.touches), z: view.zoom } : null; }, { passive: true });
  $('board').addEventListener('touchmove', e => { if (pinch && e.touches.length === 2) { e.preventDefault(); setZoom(pinch.z + Math.log10(gap(e.touches) / pinch.d) * 2); } }, { passive: false });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,select,dialog,#picker')) return;
    if (e.key === '+') flyTo(view.zoom + .5); else if (e.key === '-') flyTo(view.zoom - .5); else if (e.key === '0') flyTo(0);
  });
  addEventListener('resize', layout);
  addEventListener('hashchange', () => { if (readHash()) refresh(); });
  document.fonts?.ready.then(layout);

  readHash();
  paintTheme();
  refresh();
  { const n = $('scopes'), b = n.querySelector('[aria-current=true]'); n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; }   // ambito attivo in vista
})();
