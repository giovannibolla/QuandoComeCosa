/* Testi italiani. Per aggiungere una lingua: copiare il file (es. en.js), registrarlo
 * in window.I18N, includerlo in index.html e tradurre i nomi in data.js. */
window.I18N = window.I18N || {};
window.I18N.it = (() => {
  const glue = a => a && !a.endsWith('’') ? a + ' ' : a;
  /* '3 milioni' -> '3 milioni di volte' */
  const nOf = (n, w) => n + (/(milion|miliard)/.test(n) ? ' di ' : ' ') + w;

  /* Plurale dei nomi del catalogo: "11 Terre", "0,48 ghepardi". Si volgono al plurale il nome e gli
   * aggettivi, fino alla prima preposizione; i nomi propri restano uguali, salvo quelli in NOMI. */
  const NOMI = { Terra: 'Terre', Luna: 'Lune', Sole: 'Soli', Torre: 'Torri', Duomo: 'Duomi', Piramide: 'Piramidi', Fossa: 'Fosse', Via: 'Vie', Lattea: 'Lattee', Bomba: 'Bombe', Stazione: 'Stazioni', Spaziale: 'Spaziali', Lago: 'Laghi', Ponte: 'Ponti', Fondo: 'Fondi', Impero: 'Imperi', Divina: 'Divine', Commedia: 'Commedie', Unione: 'Unioni', Italia: 'Italie', Sardegna: 'Sardegne', Africa: 'Afriche', Russia: 'Russie',
    pubblico: 'pubblici', miglio: 'miglia', migliaio: 'migliaia', centinaio: 'centinaia', oncia: 'once' };
  const FISSI = /^(bruteforce|euro|foto|auto|luce|peso|stilo|software|joule|chilowattora|\w*byte)$/;
  const STOP = /^(di|del|dello|della|dei|degli|delle|da|dal|dalla|dallo|dall|con|a|al|allo|alla|in|nel|per|su|sullo|sulla|attorno)$|’/;
  function plural(name) {
    let stop = false;
    return name.split(' ').map(w => {
      if (stop || (stop = STOP.test(w))) return w;
      if (NOMI[w]) return NOMI[w];
      if (FISSI.test(w) || !/^[a-z]+$/.test(w)) return w;
      return w.replace(/([cg])a$/, '$1he').replace(/([cg])o$/, '$1hi').replace(/io$/, 'i').replace(/a$/, w.endsWith('gramma') || /^(programma|genoma)$/.test(w) ? 'i' : 'e').replace(/[o]$/, 'i').replace(/([^h])e$/, (m, c) => /a$/.test(w) ? m : c + 'i');
    }).join(' ');
  }
  /* "le parole di…", "la luce" non si contano: si dice "3 volte le parole di…" */
  const countable = (art, name) => !/^(i|gli|le)$/.test(art) && !/^(luce|suono)$/.test(name);

  return {
    /* oggetto usato come unità: voce del menu e valore */
    countOption: (art, name) => countable(art, name) ? `Numero di ${plural(name)}` : `Volte ${glue(art)}${name}`,
    countValue: (n, art, name) => countable(art, name) ? nOf(n, n === '1' ? name : plural(name)) : `${nOf(n, n === '1' ? 'volta' : 'volte')} ${glue(art)}${name}`,
    locale: 'it-IT',
    title: 'Comparatore',
    scopes: { dimensioni: 'Dimensioni', distanze: 'Distanze', pesi: 'Pesi', forza: 'Forza', soldi: 'Soldi', quantita: 'Quantità', memoria: 'Memoria', superfici: 'Superfici', tempo: 'Tempo', velocita: 'Velocità' },
    cats: { astri: 'Astri e cosmo', opere: 'Opere e oggetti', viventi: 'Esseri viventi', micro: 'Mondo microscopico', particelle: 'Particelle e microrganismi', percorsi: 'Percorsi e distanze', unita: 'Unità di misura', stati: 'Stati e conti pubblici', patrimoni: 'Patrimoni', progetti: 'Imprese e progetti', quotidiano: 'Vita quotidiana', persone: 'Persone', corpo: 'Corpo umano', natura: 'Natura e cosmo', giochi: 'Combinazioni', testi: 'Testi, in parole', contenuti: 'File e contenuti', programmi: 'Programmi, app e sistemi', spazio: 'Missioni spaziali', supporti: 'Supporti', archivi: 'Grandi archivi', forze: 'Forze', esplosioni: 'Esplosioni', oggetti: 'Oggetti e campi', territori: 'Territori', esperienze: 'Esperienze e durate', storia: 'Storia e cosmo', mezzi: 'Mezzi di trasporto', miei: 'I tuoi oggetti' },
    words: { thousand: 'mila', million: 'milioni', million1: 'milione', billion: 'miliardi', billion1: 'miliardo', thousands: ['migliaio', 'migliaia'], of: 'di' },
    time: { s: ['secondo', 'secondi'], min: ['minuto', 'minuti'], h: ['ora', 'ore'], d: ['giorno', 'giorni'], y: ['anno', 'anni'] },
    lightYear: ['anno luce', 'anni luce'], hectare: ['ettaro', 'ettari'], tnt: 't di TNT', and: 'e',
    ui: {
      remove: n => `Rimuovi ${n}`, choose: n => `Cambia oggetto: ${n}`, noResults: 'Nessun oggetto con questo nome.',
      focus: n => `Inquadra ${n}`,
      tiny: 'Troppo piccolo per vedersi',
      unit: 'Unità di misura', auto: 'Automatica', align: 'Stessa unità per tutti', alignTo: u => `Allinea in ${u}`, count: 'Usa un oggetto come unità',
      forceNote: 'Nel confronto 1 newton vale 1 joule: il lavoro in un metro.', step: (n) => `Ogni tessera vale ${nOf(n, 'copie')}`,
      zoom: n => `×${n}`, copied: 'Link copiato', copyFail: 'Copia il link dalla barra degli indirizzi',
      exported: 'Immagine scaricata', exportFail: 'Non è stato possibile creare l’immagine',
      max: 'Puoi confrontare fino a 8 oggetti', badValue: 'Inserisci un numero maggiore di zero, per esempio 1.500 o 2,5.',
      noName: 'Dai un nome all’oggetto.', valueIs: s => `Valore: ${s}`, deleteMine: n => `Elimina ${n}`, mine: 'Inserito da te', shared: 'Oggetto personalizzato',
      footer: 'Scala reale', source: 'Fonte', openWiki: 'Apri su Wikipedia', searchWiki: 'Cerca su Wikipedia', frame: t => `Voce di Wikipedia: ${t}`,
      noPage: 'Questo oggetto è stato creato da te: non ha una voce associata.', english: 'in inglese',
      toDark: 'Passa al tema scuro', toLight: 'Passa al tema chiaro', vs: ' · '
    }
  };
})();
