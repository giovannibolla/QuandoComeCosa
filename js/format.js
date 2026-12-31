/* Numeri e unità leggibili. Le potenze usano caratteri in apice (10¹²). */
(function () {
  const T = () => window.T;
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => (n < 0 ? '⁻' : '') + String(Math.abs(n)).replace(/\d/g, d => SUP[d]);
  function plain(n, sig = 3) {
    const a = Math.abs(n);
    const dec = a === 0 ? 0 : Math.max(0, Math.min(12, sig - 1 - Math.floor(Math.log10(a))));
    /* oltre le cifre significative si arrotonda all'intero: 142.984, non 143.000 */
    return new Intl.NumberFormat(T().locale, { maximumFractionDigits: dec, useGrouping: 'always' }).format(n);
  }
  function power(n) {
    let e = Math.floor(Math.log10(n)), m = n / 10 ** e;
    if (m >= 9.995) { m = 1; e++; }
    const mant = plain(m, 3);
    return (mant === '1' ? '' : mant + ' × ') + '10' + sup(e);
  }
  /* 12.345 · 3,2 milioni · 8,3 miliardi · 2.265 miliardi · 2 × 10²³ */
  function big(n, sig = 3) {
    const w = T().words;
    if (n >= 1e15 || (n > 0 && n < 1e-4)) return power(n);
    if (n >= 999.5e6) { const x = n / 1e9; return plain(x, sig) + ' ' + (plain(x, sig) === '1' ? w.billion1 : w.billion); }
    if (n >= 999500) { const x = n / 1e6; return plain(x, sig) + ' ' + (plain(x, sig) === '1' ? w.million1 : w.million); }
    return plain(n, sig);
  }
  let digits = 4;                    // cifre significative dei valori, impostate da Fmt.value
  const ends = s => /(milion|miliard)/.test(s) ? ` ${T().words.of} ` : ' ';
  const withUnit = (n, u) => { const s = big(n, digits); if (Array.isArray(u)) u = s === '1' ? u[0] : u[1]; return s + ends(s) + u; };
  const pick = (v, steps) => { for (const [min, f, u] of steps) if (v >= min) return withUnit(v / f, u); const [, f, u] = steps[steps.length - 1]; return withUnit(v / f, u); };

  function time(v) {
    const t = T().time;
    const one = (x, u) => { const s = big(x, digits); return s + ends(s) + (s === '1' ? t[u][0] : t[u][1]); };
    if (v >= 31557600 * .995) return one(v / 31557600, 'y');
    if (v >= 86400) return one(v / 86400, 'd');
    /* 3 ore e 14 minuti, 8 minuti e 19 secondi */
    const two = (a, u, b, w) => one(a, u) + (b ? ` ${T().and} ${one(b, w)}` : '');
    const min = Math.round(v / 60), sec = Math.round(v);
    if (sec >= 3600) return min >= 1440 ? one(1, 'd') : two(Math.floor(min / 60), 'h', min % 60, 'min');
    if (sec >= 60) return two(Math.floor(sec / 60), 'min', sec % 60, 's');
    if (v >= 1) return one(v, 's');
    return pick(v, [[1e-3, 1e-3, 'ms'], [1e-6, 1e-6, 'µs'], [1e-9, 1e-9, 'ns'], [0, 1, 's']]);
  }
  const Q = {
    len: v => pick(v, [[9.4607e15 * .995, 9.4607e15, T().lightYear], [v % 1000 ? 1e4 : 1000, 1000, 'km'], [1, 1, 'm'], [.01, .01, 'cm'], [1e-4, .001, 'mm'], [1e-6, 1e-6, 'µm'], [1e-9, 1e-9, 'nm'], [1e-12, 1e-12, 'pm'], [1e-15, 1e-15, 'fm'], [0, 1, 'm']]),
    mass: v => pick(v, [[1e15, 1, 'kg'], [1000, 1000, 't'], [1, 1, 'kg'], [.001, .001, 'g'], [1e-6, 1e-6, 'mg'], [1e-9, 1e-9, 'µg'], [0, 1, 'kg']]),
    money: v => v < 1e4 && v % 1 ? new Intl.NumberFormat(T().locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }).format(v) + ' €' : withUnit(v, '€'),
    count: v => big(v),
    data: v => pick(v, [[1e18, 1e18, 'EB'], [1e15, 1e15, 'PB'], [1e12, 1e12, 'TB'], [1e9, 1e9, 'GB'], [1e6, 1e6, 'MB'], [1e3, 1e3, 'kB'], [0, 1, 'byte']]),
    energy: v => pick(v, [[1e21, 1, 'J'], [1e18, 1e18, 'EJ'], [1e15, 1e15, 'PJ'], [1e12, 1e12, 'TJ'], [1e9, 1e9, 'GJ'], [1e6, 1e6, 'MJ'], [1e3, 1e3, 'kJ'], [0, 1, 'J']]),
    force: v => pick(v, [[1e12, 1e12, 'TN'], [1e9, 1e9, 'GN'], [1e6, 1e6, 'MN'], [1e3, 1e3, 'kN'], [0, 1, 'N']]),
    area: v => pick(v, [[1e6 * .1, 1e6, 'km²'], [1, 1, 'm²'], [1e-4, 1e-4, 'cm²'], [0, 1e-6, 'mm²']]),
    time,
    speed: v => {
      if (v >= 2700) return pick(v, [[1000, 1000, 'km/s'], [0, 1, 'm/s']]);
      if (v >= .1 / 3.6) return withUnit(v * 3.6, 'km/h');
      if (v * 3600 >= .01) return withUnit(v * 3600, 'm/h');
      return withUnit(v * 31557600 * 100, 'cm/' + T().time.y[0]);
    }
  };
  /* Unità a cui si possono allineare tutti i valori di un confronto: [chiave, fattore, nome, già in milioni?] */
  const Y = 31557600;
  const units = q => {
    const t = T().time, w = T().words, eur = (a, b) => [a, b].map(x => `${x} ${w.of} €`);
    return ({
      len: [['nm', 1e-9, 'nm'], ['um', 1e-6, 'µm'], ['mm', .001, 'mm'], ['cm', .01, 'cm'], ['m', 1, 'm'], ['km', 1000, 'km'], ['al', 9.4607304725808e15, T().lightYear]],
      mass: [['mg', 1e-6, 'mg'], ['g', .001, 'g'], ['kg', 1, 'kg'], ['t', 1000, 't']],
      money: [['eur', 1, '€'], ['mln', 1e6, eur(w.million1, w.million), true], ['mld', 1e9, eur(w.billion1, w.billion), true]],
      count: [['mgl', 1e3, w.thousands, true], ['mln', 1e6, [w.million1, w.million], true], ['mld', 1e9, [w.billion1, w.billion], true]],
      data: [['byte', 1, 'byte'], ['kb', 1e3, 'kB'], ['mb', 1e6, 'MB'], ['gb', 1e9, 'GB'], ['tb', 1e12, 'TB']],
      energy: [['j', 1, 'J'], ['kj', 1e3, 'kJ'], ['mj', 1e6, 'MJ'], ['gj', 1e9, 'GJ'], ['kwh', 3.6e6, 'kWh'], ['tnt', 4.184e9, T().tnt]],
      area: [['cm2', 1e-4, 'cm²'], ['m2', 1, 'm²'], ['ha', 1e4, T().hectare], ['km2', 1e6, 'km²']],
      time: [['s', 1, t.s], ['min', 60, t.min], ['h', 3600, t.h], ['g', 86400, t.d], ['a', Y, t.y]],
      speed: [['ms', 1, 'm/s'], ['kmh', 1 / 3.6, 'km/h'], ['kms', 1000, 'km/s']]
    })[q].map(([id, f, u, scaled]) => ({ id, f, scaled, one: Array.isArray(u) ? u[0] : u, name: Array.isArray(u) ? u[1] : u }));
  };
  /* con un'unità comune le cifre restano per esteso, così si confrontano a colpo d'occhio */
  function inUnit(q, id, v) {
    if (id === 'eur' && v < 1e4) return Q.money(v);
    const u = units(q).find(x => x.id === id), n = v / u.f;
    const s = n >= (u.scaled ? 1e15 : 1e9) ? big(n, 4) : n < 1e-4 ? power(n) : plain(n, 4);
    return s + ends(s) + (s === '1' ? u.one : u.name);
  }
  /* "1.500" = millecinquecento, "1,5" = uno e mezzo, "2e6" ammesso. */
  function parse(str) {
    let s = String(str).trim().replace(/[\s']/g, '');
    if (!s) return NaN;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return /^\d*\.?\d+(e[+-]?\d+)?$/i.test(s) || /^\d+\.$/.test(s) ? Number(s) : NaN;
  }
  window.Fmt = { plain, big, value: (q, v, sig = 4) => { digits = sig; return Q[q](v); }, parse, units, inUnit };
})();
