/* Catalogo degli oggetti e degli ambiti.
 *
 * Una riga = un oggetto:
 *   [id, nome, valore, illustrazione, voce, fonte, nota, extra]
 *   - id: breve e stabile, finisce nei link condivisi;
 *   - nome: 'articolo |nome' (l'articolo serve per frasi come "3 volte le stelle della Via Lattea");
 *           nomi comuni in minuscolo: la maiuscola iniziale la mette l'interfaccia;
 *           per altre lingue: { it: 'la |Terra', en: '|Earth' };
 *   - valore: nell'unità base della grandezza (m, kg, €, unità, byte, m², s, m/s, J);
 *   - illustrazione: chiave di art.js, oppure 't:testo' per un'etichetta;
 *   - voce: titolo della voce di Wikipedia in italiano mostrata sotto la colonna
 *           ('en:Titolo' per quella inglese);
 *   - fonte del valore:
 *       'wp'            la voce stessa        'wp:Titolo' o 'wp:en:Titolo'   un'altra voce
 *       'wd:Q123'       l'elemento Wikidata   'calc'      calcolo, spiegato nella nota
 *       'def'           definizione           altrimenti  una chiave di SOURCES;
 *   - nota: precisazione facoltativa;
 *   - extra: { debt: true } colora di rosso le monete.
 *
 * Valori controllati il 31 dicembre 2026.
 */
(function () {
  const SOURCES = {
    def: { t: 'Definizione' },
    calc: { t: 'Calcolo su dati di Wikipedia e Wikidata' },
    eurostat: { t: 'Eurostat, PIL 2025', u: 'https://ec.europa.eu/eurostat/statistics-explained/index.php/National_accounts_and_GDP' },
    inps: { t: 'INPS, Osservatorio dipendenti privati, novembre 2026', u: 'https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.11.online-l-osservatorio-sui-lavoratori-del-settore-privato-non-agricolo.html' },
    mef: { t: 'MEF, Relazione sull’economia non osservata 2026' },
    wikisource: { t: 'Conteggio sul testo di Wikisource', u: 'https://it.wikisource.org/wiki/Divina_Commedia' },
    costituzione: { t: 'Conteggio sul testo di Wikisource', u: 'https://it.wikisource.org/wiki/Italia,_Repubblica_-_Costituzione' },
    eurlex: { t: 'Conteggio sul testo ufficiale, EUR-Lex', u: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj?locale=it' },
    instagram: { t: 'Conteggio sul testo ufficiale', u: 'https://help.instagram.com/581066165581870' },
    facebook: { t: 'Conteggio sul testo ufficiale', u: 'https://www.facebook.com/legal/terms' },
    whatsapp: { t: 'Conteggio sul testo ufficiale', u: 'https://www.whatsapp.com/legal/terms-of-service-eea?lang=it' },
    tiktok: { t: 'Conteggio sul testo ufficiale', u: 'https://www.tiktok.com/legal/page/eea/terms-of-service/it' },
    spotify: { t: 'Conteggio sul testo ufficiale', u: 'https://www.spotify.com/it/legal/end-user-agreement/' },
    appstore: { t: 'App Store di Apple, dicembre 2026', u: 'https://www.apple.com/it/app-store/' },
    indicativo: { t: 'Valore indicativo, senza una fonte puntuale' }
  };

  /* Cambi usati per convertire i dollari in euro (BCE). */
  const USD = 1 / 1.0733;      // 15 dicembre 2026: patrimoni e valori recenti
  const USD25 = 1 / 1.13;      // media 2025: PIL 2025
  const NOTE_USD = 'Convertito al cambio BCE del 15 dicembre 2026 (1 € = 1,0733 $).';
  const AU = 1.495978707e11, LY = 9.4607304725808e15, Y = 31557600, D = 86400;
  const since = (y, m, d) => (Date.now() - Date.UTC(y, m - 1, d)) / 1000;      // secondi trascorsi da una data, sempre aggiornati
  /* forza bruta su una password di 12 caratteri (95 possibili per posto), a 2,8 miliardi di tentativi al secondo */
  const KEYS = 95 ** 12, RATE = 2.8e9;
  const SUN = 1.988475e30, G = 9.80665, TNT = 4.184e9;      // kg, m/s², joule per tonnellata di TNT
  /* gravità all'orizzonte degli eventi, c⁴/(4GM), per M masse solari */
  const HOLE = m => 299792458 ** 4 / (4 * 6.6743e-11 * m * SUN);
  const TERMS = 'Parole del testo italiano in vigore, contate il 31 dicembre 2026 e arrotondate.';

  const CATALOG = {
    len: {
      astri: [
        ['cerere', '|Cerere', 9.394e5, 'cerere', 'Cerere (astronomia)', 'wd:Q596', 'Diametro.'],
        ['plutone', '|Plutone', 2.376e6, 'plutone', 'Plutone (astronomia)', 'wd:Q339', 'Diametro.'],
        ['luna', 'la |Luna', 3.4742e6, 'luna', 'Luna', 'wd:Q405', 'Diametro medio.'],
        ['mercurio', '|Mercurio', 4.8794e6, 'mercurio', 'Mercurio (astronomia)', 'wd:Q308', 'Diametro medio.'],
        ['marte', '|Marte', 6.779e6, 'marte', 'Marte (astronomia)', 'wd:Q111', 'Diametro medio.'],
        ['venere', '|Venere', 1.21036e7, 'venere', 'Venere (astronomia)', 'wd:Q313', 'Diametro medio.'],
        ['terra', 'la |Terra', 1.2742e7, 'terra', 'Terra', 'wd:Q2', 'Diametro medio.'],
        ['nettuno', '|Nettuno', 4.9244e7, 'nettuno', 'Nettuno (astronomia)', 'wd:Q332', 'Diametro medio.'],
        ['urano', '|Urano', 5.0724e7, 'urano', 'Urano (astronomia)', 'wd:Q324', 'Diametro medio.'],
        ['saturno', '|Saturno', 1.16464e8, 'saturno', 'Saturno (astronomia)', 'wd:Q193', 'Diametro medio del pianeta, anelli esclusi.'],
        ['giove', '|Giove', 1.39822e8, 'giove', 'Giove (astronomia)', 'wd:Q319', 'Diametro medio.'],
        ['sole', 'il |Sole', 1.3914e9, 'sole', 'Sole', 'wd:Q525', 'Diametro.'],
        ['sgra', 'il |buco nero Sagittarius A*', 2.36e10, 'buconero', 'Sagittarius A*', 'wp', 'Diametro: il doppio del raggio di Schwarzschild, 11,8 milioni di km.'],
        ['betelgeuse', '|Betelgeuse', 768 * 1.3914e9, 'betelgeuse', 'Betelgeuse', 'wd:Q12124', 'Diametro: 768 volte quello del Sole. Le stime variano molto.'],
        ['vialattea', 'la |Via Lattea', 1e5 * LY, 'galassia', 'Via Lattea', 'wd:Q321', 'Diametro del disco, circa 100.000 anni luce.'],
        ['universo', 'l’|universo osservabile', 9.3e10 * LY, 'universo', 'Universo osservabile', 'wd:Q221392', 'Diametro, circa 93 miliardi di anni luce.']
      ],
      opere: [
        ['euro1', 'la |moneta da 1 €', .02325, 'moneta', '1 euro', 'wd:Q684722', 'Diametro.'],
        ['pallone', 'il |pallone da calcio', .2196, 'pallone', 'Pallone da calcio', 'wd:Q12252328', 'Diametro.'],
        ['auto', 'la |Fiat 500', 3.546, 'auto', 'Fiat 500 (2007)', 'wp:en:Fiat 500 (2007)', 'Lunghezza del modello del 2007.'],
        ['pisa', 'la |Torre di Pisa', 58.36, 'pisa', 'Torre di Pisa', 'wd:Q39054', 'Altezza.'],
        ['duomo', 'il |Duomo di Milano', 108.5, 'duomo', 'Duomo di Milano', 'wd:Q18068', 'Altezza.'],
        ['colosseo', 'il |Colosseo', 187, 'colosseo', 'Colosseo', 'wd:Q10285', 'Lunghezza dell’asse maggiore.'],
        ['titanic', 'il |Titanic', 269.1, 'nave', 'RMS Titanic', 'wd:Q25173', 'Lunghezza.'],
        ['eiffel', 'la |Torre Eiffel', 330, 'eiffel', 'Torre Eiffel', 'wd:Q243', 'Altezza con le antenne.'],
        ['burj', 'il |Burj Khalifa', 828, 'burj', 'Burj Khalifa', 'wd:Q12495', 'Altezza.'],
        ['everest', 'l’|Everest', 8848.86, 'everest', 'Everest', 'wd:Q513', 'Altitudine sul livello del mare.']
      ],
      viventi: [
        ['formica', 'la |formica', .005, 'formica', 'Formicidae', 'indicativo', 'Lunghezza. Secondo Wikipedia le operaie misurano da 1 a circa 30 mm.'],
        ['coccinella', 'la |coccinella', .0072, 'coccinella', 'Coccinella septempunctata', 'wp:en:Coccinella septempunctata', 'Lunghezza: valore centrale tra 6,5 e 7,8 mm.'],
        ['gatto', 'il |gatto', .485, 'gatto', 'Felis silvestris catus', 'wp', 'Lunghezza senza coda: valore centrale tra 46 e 51 cm.'],
        ['umano', 'l’|essere umano', 1.7, 'umano', 'Homo sapiens', 'indicativo', 'Altezza di un adulto: varia molto secondo sesso e Paese.'],
        ['elefante', 'l’|elefante africano', 3.2, 'elefante', 'Loxodonta africana', 'wp', 'Altezza media al garrese di un maschio.'],
        ['giraffa', 'la |giraffa', 5, 'giraffa', 'Giraffa camelopardalis', 'wp:en:Giraffe', 'Altezza: valore centrale tra 4,3 e 5,7 m.'],
        ['trex', 'il |tirannosauro', 12, 'trex', 'Tyrannosaurus', 'wd:Q14332', 'Lunghezza.'],
        ['balena', 'la |balenottera azzurra', 27.1, 'balena', 'Balaenoptera musculus', 'wd:Q42196', 'Lunghezza.']
      ],
      micro: [
        ['dna', 'il |filamento di DNA', 2.4e-9, 'dna', 'DNA', 'wp', 'Larghezza: valore centrale tra 2,2 e 2,6 nm.'],
        ['covid', 'il |virus SARS-CoV-2', 1e-7, 'virus', 'SARS-CoV-2', 'wp:en:SARS-CoV-2', 'Diametro: valore centrale tra 60 e 140 nm.'],
        ['ecoli', 'il |batterio E. coli', 2e-6, 'batterio', 'Escherichia coli', 'wp:en:Escherichia coli', 'Lunghezza.'],
        ['globulo', 'il |globulo rosso', 7.5e-6, 'globulo', 'Eritrocita', 'wp', 'Diametro medio.'],
        ['capello', 'il |capello', 8e-5, 'capello', 'Capelli', 'wp', 'Spessore: valore centrale tra 0,06 e 0,1 mm.'],
        ['sabbia', 'il |granello di sabbia', 5e-4, 'sabbia', 'Sabbia', 'indicativo', 'Diametro, sabbia media. Secondo Wikipedia i granelli vanno da 0,06 a 2 mm.']
      ],
      particelle: [
        ['protone', 'il |protone', 1.68123e-15, 'protone', 'Protone', 'wp', 'Doppio del raggio di carica.'],
        ['elettrone', 'l’|elettrone', 5.63588e-15, 'elettrone', 'Elettrone', 'wp:Raggio classico dell\'elettrone', 'Valore convenzionale: è il “diametro classico”. Per la fisica attuale l’elettrone è puntiforme, quindi non è davvero più grande di un protone.'],
        ['uranio', 'il |nucleo di uranio', 1.17e-14, 'nucleo', 'Nucleo atomico', 'wp:en:Atomic nucleus', 'Diametro.'],
        ['atomo', 'l’|atomo di idrogeno', 1.0583544e-10, 'atomo', 'Atomo di idrogeno', 'wp:Raggio di Bohr', 'Doppio del raggio di Bohr.']
      ],
      percorsi: [
        ['marianne', 'la |Fossa delle Marianne', 10935, 'goccia', 'Fossa delle Marianne', 'wd:Q510', 'Profondità massima: le misure variano di qualche decina di metri.'],
        ['maratona', 'la |maratona', 42195, 'scarpa', 'Maratona (atletica leggera)', 'wp', 'Lunghezza della gara.'],
        ['iss', 'l’|altezza della Stazione Spaziale', 4.2e5, 'satellite', 'Stazione spaziale internazionale', 'wp', 'Quota dell’orbita a settembre 2026, tra 416 e 422 km.'],
        ['miro', 'la |distanza Milano–Roma', 4.77e5, 'treno', 'Milano', 'calc', 'In linea d’aria, dalle coordinate delle due città.'],
        ['equatore', 'la |circonferenza della Terra', 4.0075e7, 'terra', 'Equatore', 'wd:Q23538', 'All’equatore.'],
        ['terraluna', 'la |distanza Terra–Luna', 3.844e8, 'luna', 'Distanza lunare', 'wd:Q405', 'Semiasse maggiore dell’orbita.'],
        ['terrasole', 'la |distanza Terra–Sole', AU, 'sole', 'Unità astronomica', 'def', 'È l’unità astronomica.'],
        ['solenettuno', 'la |distanza Sole–Nettuno', 30.07 * AU, 'nettuno', 'Nettuno (astronomia)', 'wd:Q332', 'Semiasse maggiore dell’orbita.'],
        ['voyager', 'la |distanza di Voyager 1', 173.1467 * AU, 'satellite', 'Voyager 1', 'wd:Q48469', 'Dalla Terra, il 18 novembre 2026.'],
        ['proxima', 'la |distanza di Proxima Centauri', 1.3019 * 3.0856776e16, 'betelgeuse', 'Proxima Centauri', 'wd:Q14266', 'La stella più vicina al Sole.'],
        ['andromeda', 'la |distanza di Andromeda', 2.538e6 * LY, 'galassia', 'Galassia di Andromeda', 'wp', 'Circa 2,5 milioni di anni luce.']
      ],
      unita: [
        ['nm', 'il |nanometro', 1e-9, 't:nm', 'Nanometro', 'def'], ['um', 'il |micrometro', 1e-6, 't:µm', 'Micrometro (unità di misura)', 'def'],
        ['mm', 'il |millimetro', .001, 't:mm', 'Metro', 'def'], ['cm', 'il |centimetro', .01, 't:cm', 'Metro', 'def'],
        ['pollice', 'il |pollice', .0254, 't:in', 'Pollice (unità di misura)', 'def'], ['m', 'il |metro', 1, 't:m', 'Metro', 'def'],
        ['km', 'il |chilometro', 1000, 't:km', 'Chilometro', 'def'], ['miglio', 'il |miglio', 1609.344, 't:mi', 'Miglio (unità di misura)', 'def'],
        ['ua', 'l’|unità astronomica', AU, 't:ua', 'Unità astronomica', 'def'], ['al', 'l’|anno luce', LY, 't:al', 'Anno luce', 'def'],
        ['pc', 'il |parsec', 3.0856776e16, 't:pc', 'Parsec', 'def']
      ]
    },

    mass: {
      particelle: [
        ['elettrone', 'l’|elettrone', 9.1093837e-31, 'elettrone', 'Elettrone', 'wd:Q2225'],
        ['protone', 'il |protone', 1.67262193e-27, 'protone', 'Protone', 'wd:Q2294'],
        ['uranio', 'l’|atomo di uranio', 238.02891 * 1.66053907e-27, 'nucleo', 'Uranio', 'wd:Q1098', 'Peso atomico medio: 238,03 dalton.'],
        ['ecoli', 'il |batterio E. coli', 1e-15, 'batterio', 'Escherichia coli', 'wp:en:Orders of magnitude (mass)', 'Circa un picogrammo.'],
        ['globulo', 'il |globulo rosso', 1e-13, 'globulo', 'Eritrocita', 'calc', 'Volume medio di 90 femtolitri, con una densità di circa 1,1 g/ml.']
      ],
      viventi: [
        ['formica', 'la |formica', 3e-6, 'formica', 'Formicidae', 'indicativo', 'Varia molto secondo la specie.'],
        ['coccinella', 'la |coccinella', 3e-5, 'coccinella', 'Coccinella septempunctata', 'indicativo'],
        ['gatto', 'il |gatto', 4.5, 'gatto', 'Felis silvestris catus', 'wp:en:Orders of magnitude (mass)', 'Valore centrale tra 4 e 5 kg.'],
        ['umano', 'l’|essere umano', 70, 'umano', 'Homo sapiens', 'wp:en:Orders of magnitude (mass)', 'Adulto.'],
        ['giraffa', 'la |giraffa', 1192, 'giraffa', 'Giraffa camelopardalis', 'wp:en:Giraffe', 'Media di un maschio adulto.'],
        ['elefante', 'l’|elefante africano', 6000, 'elefante', 'Loxodonta africana', 'wp', 'Media di un maschio.'],
        ['trex', 'il |tirannosauro', 8400, 'trex', 'Tyrannosaurus', 'wp', 'Stima massima per uno degli esemplari più grandi conosciuti.'],
        ['balena', 'la |balenottera azzurra', 1.5e5, 'balena', 'Balaenoptera musculus', 'wp', 'Esemplare di 30 metri: le stime vanno da 150 a 180 tonnellate.']
      ],
      opere: [
        ['euro1', 'la |moneta da 1 €', .0075, 'moneta', '1 euro', 'wd:Q684722'],
        ['mela', 'la |mela', .18, 'mela', 'Mela', 'indicativo'],
        ['pallone', 'il |pallone da calcio', .43, 'pallone', 'Pallone da calcio', 'wd:Q12252328'],
        ['auto', 'la |Fiat 500', 865, 'auto', 'Fiat 500 (2007)', 'wp:en:Fiat 500 (2007)', 'Versione più leggera del modello del 2007.'],
        ['a380', 'l’|Airbus A380', 5.75e5, 'aereo', 'Airbus A380', 'wp:en:Airbus A380', 'Massa massima al decollo.'],
        ['eiffel', 'la |Torre Eiffel', 1.01e7, 'eiffel', 'Torre Eiffel', 'wd:Q243', 'Massa totale.'],
        ['titanic', 'il |Titanic', 5.231e7, 'nave', 'RMS Titanic', 'wd:Q25173', 'Dislocamento.'],
        ['cheope', 'la |Piramide di Cheope', 6e9, 'piramide', 'Piramide di Cheope', 'wp:en:Great Pyramid of Giza', 'Stima.']
      ],
      astri: [
        ['cerere', '|Cerere', 9.393e20, 'cerere', 'Cerere (astronomia)', 'wd:Q596'], ['plutone', '|Plutone', 1.305e22, 'plutone', 'Plutone (astronomia)', 'wd:Q339'],
        ['luna', 'la |Luna', 7.34767e22, 'luna', 'Luna', 'wd:Q405'], ['mercurio', '|Mercurio', 3.3e23, 'mercurio', 'Mercurio (astronomia)', 'wd:Q308'],
        ['marte', '|Marte', 6.41691e23, 'marte', 'Marte (astronomia)', 'wd:Q111'], ['venere', '|Venere', 4.8675e24, 'venere', 'Venere (astronomia)', 'wd:Q313'],
        ['terra', 'la |Terra', 5.97237e24, 'terra', 'Terra', 'wd:Q2'], ['urano', '|Urano', 8.681e25, 'urano', 'Urano (astronomia)', 'wd:Q324'],
        ['nettuno', '|Nettuno', 1.0243e26, 'nettuno', 'Nettuno (astronomia)', 'wd:Q332'], ['saturno', '|Saturno', 5.6836e26, 'saturno', 'Saturno (astronomia)', 'wd:Q193'],
        ['giove', '|Giove', 1.89813e27, 'giove', 'Giove (astronomia)', 'wd:Q319'], ['sole', 'il |Sole', SUN, 'sole', 'Sole', 'wd:Q525'],
        ['sgra', 'il |buco nero Sagittarius A*', 4.297e6 * SUN, 'buconero', 'Sagittarius A*', 'wp:en:Sagittarius A*', 'Circa 4,3 milioni di masse solari.'],
        ['vialattea', 'la |Via Lattea', 1.2e12 * SUN, 'galassia', 'Via Lattea', 'wd:Q321', 'Circa 1.200 miliardi di masse solari: le stime variano molto.']
      ],
      unita: [
        ['mg', 'il |milligrammo', 1e-6, 't:mg', 'Chilogrammo', 'def'], ['g', 'il |grammo', .001, 't:g', 'Grammo', 'def'],
        ['oncia', 'l’|oncia', .028349523125, 't:oz', 'Oncia (unità di misura)', 'def'], ['libbra', 'la |libbra', .45359237, 't:lb', 'Libbra', 'def'],
        ['kg', 'il |chilogrammo', 1, 't:kg', 'Chilogrammo', 'def'], ['t', 'la |tonnellata', 1000, 't:t', 'Tonnellata', 'def']
      ]
    },

    money: {
      stati: [
        ['pil-it', 'il |PIL italiano', 2.265003e12, 'it', 'Economia d\'Italia', 'wp:Dati macroeconomici italiani', 'Anno 2025, prezzi correnti.'],
        ['pil-ue', 'il |PIL dell’Unione europea', 1.88e13, 'ue', 'Unione europea', 'eurostat', 'Anno 2025, prezzi correnti, 27 Paesi. Wikidata si ferma al 2022.'],
        ['pil-us', 'il |PIL degli Stati Uniti', 3.07697e13 * USD25, 'us', 'Economia degli Stati Uniti d\'America', 'wd:Q30', 'Anno 2025, circa 30.770 miliardi di dollari, convertiti al cambio medio BCE del 2025 (1 € = 1,13 $).'],
        ['debito-it', 'il |debito pubblico italiano', 3.097093e12, 'it', 'Dati macroeconomici italiani', 'wp', 'Fine 2025.', { debt: true }],
        ['pnrr', 'il |PNRR', 1.944e11, 'ponte', 'Piano nazionale di ripresa e resilienza', 'wp', 'Dotazione totale, tra sovvenzioni e prestiti.'],
        ['ssn', 'il |Fondo sanitario nazionale', 1.429e11, 'salute', 'Servizio sanitario nazionale (Italia)', 'wp', 'Anno 2026.'],
        ['evasione', 'l’|evasione fiscale italiana', 1.128e11, 'busta', 'Evasione fiscale', 'mef', 'Imposte e contributi non versati nel 2023: è l’estremo superiore della stima (107,9–112,8 miliardi).', { debt: true }]
      ],
      patrimoni: [
        ['musk', 'il |patrimonio di Elon Musk', 8.39e11 * USD, 'razzo', 'Elon Musk', 'wp:en:The World\'s Billionaires', '839 miliardi di dollari nella classifica Forbes di marzo 2026. ' + NOTE_USD],
        ['bezos', 'il |patrimonio di Jeff Bezos', 2.24e11 * USD, 'pacco', 'Jeff Bezos', 'wp:en:The World\'s Billionaires', '224 miliardi di dollari nella classifica Forbes di marzo 2026. ' + NOTE_USD],
        ['devasini', 'il |patrimonio di Giancarlo Devasini', 8.93e10 * USD, 'moneta', 'Giancarlo Devasini', 'wp', '89,3 miliardi di dollari nel 2026. ' + NOTE_USD],
        ['ferrero', 'il |patrimonio di Giovanni Ferrero', 4.83e10 * USD, 'nocciola', 'en:Giovanni Ferrero', 'wp', '48,3 miliardi di dollari nel 2026. ' + NOTE_USD]
      ],
      progetti: [
        ['apple', 'il |valore in borsa di Apple', 5.177e12 * USD, 'mela', 'Apple', 'wd:Q312', '5.177 miliardi di dollari al 14 novembre 2026. ' + NOTE_USD],
        ['artemis', 'il |programma Artemis', 9.3e10 * USD, 'luna', 'Programma Artemis', 'wp:en:Artemis program', 'Costo dal 2012 al 2025: 93 miliardi di dollari. ' + NOTE_USD],
        ['stretto', 'il |Ponte sullo Stretto', 1.35e10, 'ponte', 'Ponte sullo stretto di Messina', 'wp', 'Costo stimato, opere collegate incluse.'],
        ['avatar', 'l’|incasso di Avatar', 2.924e9 * USD, 'ciak', 'Avatar (film 2009)', 'wp:en:Avatar (2009 film)', '2,924 miliardi di dollari in tutto il mondo. ' + NOTE_USD]
      ],
      quotidiano: [
        ['caffe', 'il |caffè al bar', 1.25, 'caffe', 'Caffè espresso', 'indicativo', 'Prezzo in Italia.'],
        ['stipendio', 'la |retribuzione media annua', 25176, 'busta', 'Retribuzione', 'inps', 'Lorda, dipendenti privati nel 2025, part-time e contratti brevi inclusi.'],
        ['jackpot', 'il |jackpot record del SuperEnalotto', 3.71e8, 'dado', 'SuperEnalotto', 'wp', 'Oltre 371 milioni di euro.']
      ],
      unita: [
        ['eur1', 'l’|euro', 1, 't:1 €', 'Euro', 'def'], ['eur100', 'la |banconota da 100 €', 100, 'banconota', 'Banconota da 100 euro', 'def'],
        ['mln', 'il |milione di euro', 1e6, 't:1 mln', 'Milione', 'def'], ['mld', 'il |miliardo di euro', 1e9, 't:1 mld', 'Miliardo', 'def']
      ]
    },

    count: {
      testi: [
        ['w-whatsapp', 'le |parole dei termini di WhatsApp', 4100, 'contratto', 'WhatsApp', 'whatsapp', TERMS],
        ['w-instagram', 'le |parole delle condizioni di Instagram', 4400, 'contratto', 'Instagram', 'instagram', TERMS],
        ['w-tiktok', 'le |parole dei termini di TikTok', 5400, 'contratto', 'TikTok', 'tiktok', TERMS],
        ['w-facebook', 'le |parole delle condizioni di Facebook', 6200, 'contratto', 'Facebook', 'facebook', TERMS],
        ['w-spotify', 'le |parole dei termini di Spotify', 7600, 'contratto', 'Spotify', 'spotify', TERMS],
        ['w-costituzione', 'le |parole della Costituzione italiana', 9900, 'legge', 'Costituzione della Repubblica Italiana', 'costituzione', 'Testo vigente, con titoli e disposizioni transitorie. Conteggio arrotondato.'],
        ['w-aiact', 'le |parole dell’AI Act', 95500, 'legge', 'Legge sull\'intelligenza artificiale', 'eurlex', 'Regolamento (UE) 2024/1689 in italiano, con premesse e allegati. Conteggio arrotondato.'],
        ['commedia', 'le |parole della Divina Commedia', 96500, 'libro', 'Divina Commedia', 'wikisource', 'Parole separate da spazi, come negli altri testi. Separando anche le elisioni (“ch’i’”) si arriva a circa 101.500.']
      ],
      persone: [
        ['sansiro', 'i |posti dello stadio San Siro', 75817, 'stadio', 'Stadio Giuseppe Meazza', 'wd:Q133566'],
        ['pop-it', 'gli |abitanti dell’Italia', 5.8907354e7, 'it', 'Demografia d\'Italia', 'wp', '1° gennaio 2026.'],
        ['pop-us', 'gli |abitanti degli Stati Uniti', 3.40110988e8, 'us', 'Stati Uniti d\'America', 'wd:Q30', '1° luglio 2024.'],
        ['pop-ue', 'gli |abitanti dell’Unione europea', 4.5038032e8, 'ue', 'Unione europea', 'wd:Q458', 'Anno 2025.'],
        ['pop-mondo', 'gli |abitanti della Terra', 8.3e9, 'terra', 'Popolazione mondiale', 'wp:en:World population', 'Anno 2026.'],
        ['mai-nati', 'gli |esseri umani mai nati finora', 1.17e11, 'folla', 'Popolazione mondiale', 'wp:en:World population', 'Stima del Population Reference Bureau.']
      ],
      corpo: [
        ['capelli', 'i |capelli su una testa', 1e5, 'capelli', 'Capelli', 'wp', 'Da 90.000 a 150.000 secondo il colore.'],
        ['neuroni', 'i |neuroni di un cervello', 8.6e10, 'neurone', 'Neurone', 'wp:en:Neuron'],
        ['sinapsi', 'le |sinapsi di un cervello', 3e14, 'sinapsi', 'Sinapsi', 'wp:en:Neuron', 'Adulto: valore centrale tra 100.000 e 500.000 miliardi.'],
        ['cellule', 'le |cellule del corpo umano', 3e13, 'globulo', 'Corpo umano', 'wp', 'Da 30.000 a 37.000 miliardi.'],
        ['batteri', 'i |batteri del corpo umano', 3.8e13, 'batterio', 'Microbiota umano', 'wp'],
        ['atomicorpo', 'gli |atomi del corpo umano', 7e27, 'umano', 'Corpo umano', 'wp:en:Composition of the human body', 'Per un adulto di 70 kg.']
      ],
      natura: [
        ['alberi', 'gli |alberi sulla Terra', 3.04e12, 'albero', 'Albero', 'wp:en:Tree', 'Stima del 2015.'],
        ['formiche', 'le |formiche sulla Terra', 2e16, 'formica', 'Formicidae', 'wp:en:Ant', 'Stima prudente.'],
        ['granelli', 'i |granelli di sabbia delle spiagge', 1e21, 'sabbia', 'Sabbia', 'wp:en:Orders of magnitude (numbers)', 'Stima molto approssimativa.'],
        ['molecole', 'le |molecole in un cucchiaino d’acqua', 1.67e23, 'goccia', 'Acqua', 'calc', '5 grammi d’acqua, con massa molare di 18,02 g/mol.'],
        ['stelle-lmc', 'le |stelle della Grande Nube di Magellano', 2e10, 'galassia', 'Grande Nube di Magellano', 'wp', 'Galassia satellite della Via Lattea.'],
        ['stelle', 'le |stelle della Via Lattea', 2e11, 'galassia', 'Via Lattea', 'wp', 'Le stime vanno da 200 a 400 miliardi.'],
        ['stelle-m31', 'le |stelle di Andromeda', 1e12, 'galassia', 'Galassia di Andromeda', 'wp', 'Circa mille miliardi.'],
        ['stelle-universo', 'le |stelle dell’universo osservabile', 1e24, 'universo', 'Universo osservabile', 'wp:en:Observable universe', 'Stima massima.'],
        ['galassie', 'le |galassie dell’universo osservabile', 2e12, 'universo', 'Galassia', 'wp', 'Stima massima: altre si fermano ad alcune centinaia di miliardi.'],
        ['atomiuni', 'gli |atomi dell’universo osservabile', 1e80, 'atomo', 'Universo osservabile', 'wp:en:Observable universe', 'Ordine di grandezza.']
      ],
      giochi: [
        ['rubik', 'le |combinazioni del cubo di Rubik', 43252003274489856000, 'cubo', 'Cubo di Rubik', 'wp'],
        ['mazzo', 'gli |ordini di un mazzo di 52 carte', 8.0658175e67, 'carte', 'Fattoriale', 'calc', '52 fattoriale.']
      ],
      unita: [
        ['cento', 'il |centinaio', 100, 't:100', '100 (numero)', 'def'], ['mille', 'il |migliaio', 1000, 't:1.000', '1000 (numero)', 'def'],
        ['milione', 'il |milione', 1e6, 't:1 mln', 'Milione', 'def'], ['miliardo', 'il |miliardo', 1e9, 't:1 mld', 'Miliardo', 'def'],
        ['mole', 'la |mole', 6.02214076e23, 't:mol', 'Mole', 'def']
      ]
    },

    data: {
      spazio: [
        ['agc', 'il |software della missione Apollo', 36864 * 2, 'chip', 'Apollo Guidance Computer', 'wp:en:Apollo Guidance Computer', 'Memoria fissa del computer di bordo che portò gli astronauti sulla Luna: 36.864 parole da 16 bit.'],
        ['agc-ram', 'la |memoria di lavoro del computer Apollo', 2048 * 2, 'chip', 'Apollo Guidance Computer', 'wp:en:Apollo Guidance Computer', '2.048 parole da 16 bit.'],
        ['voyager', 'la |memoria di Voyager 1', 68000, 'satellite', 'Voyager 1', 'wp:en:Voyager 1', 'Memoria totale dei computer di bordo.']
      ],
      contenuti: [
        ['sms', 'l’|SMS', 140, 'busta', 'SMS', 'wp', 'Dimensione massima di un singolo messaggio.'],
        ['commedia', 'la |Divina Commedia in formato testo', 5.46e5, 'libro', 'Divina Commedia', 'wikisource', 'Solo i 14.233 versi, in un file .txt con codifica UTF-8.'],
        ['foto', 'la |foto da 12 megapixel', 3.6e7, 'foto', 'Fotografia digitale', 'calc', 'Non compressa: 12 milioni di pixel da 3 byte. In JPEG scende di solito a pochi megabyte.'],
        ['genoma', 'il |genoma umano', 8e8, 'dna', 'Genoma umano', 'calc', '3,2 miliardi di paia di basi, 2 bit ciascuna.'],
        ['titanic', 'il |film Titanic in streaming HD', 194 * 60 * 5e6 / 8, 'ciak', 'Titanic (film 1997)', 'calc', '194 minuti a 5 Mbit/s, la velocità consigliata per l’alta definizione.'],
        ['titanic-dcp', 'il |film Titanic per il cinema', 194 * 60 * 250e6 / 8, 'ciak', 'Titanic (film 1997)', 'calc', '194 minuti a 250 Mbit/s, il massimo previsto per le copie digitali destinate alle sale.'],
        ['wikipedia', 'la |Wikipedia in inglese', 2.68e10, 'mappa', 'Wikipedia in inglese', 'wp:en:Wikipedia:Size of Wikipedia', 'Testo di tutte le voci, compresso e senza immagini.']
      ],
      programmi: [
        ['smb', 'il |videogioco Super Mario Bros.', 40 * 1024, 'gioco', 'Super Mario Bros.', 'wp:en:Super Mario Bros.', '32 KiB di programma e 8 KiB di grafica.'],
        ['win95', '|Windows 95', 5e7, 'finestra', 'Windows 95', 'wp:en:Windows 95', 'Spazio minimo richiesto su disco.'],
        ['blender', 'il |programma Blender', 1.99e8, 'finestra', 'Blender (programma)', 'wd:Q173136', 'Versione 2.92 per Windows, archivio ZIP da scaricare.'],
        ['discord', 'l’|app Discord', 2.155e8, 'app', 'Discord', 'wd:Q22907849', 'Versione per iPhone.'],
        ['winxp', '|Windows XP', 1.5e9, 'finestra', 'Windows XP', 'wp', 'Spazio minimo richiesto su disco.'],
        ['win11', '|Windows 11', 6.4e10, 'finestra', 'Windows 11', 'wp', 'Spazio minimo richiesto su disco.'],
        ['app-whatsapp', 'l’|app WhatsApp', 464516096, 'app', 'WhatsApp', 'appstore', 'Versione 26.49.75 per iPhone.'],
        ['app-instagram', 'l’|app Instagram', 744621056, 'app', 'Instagram', 'appstore', 'Versione 460.0.0 per iPhone.'],
        ['app-tiktok', 'l’|app TikTok', 1189850112, 'app', 'TikTok', 'appstore', 'Versione 48.3.0 per iPhone.'],
        ['gta5', 'il |videogioco Grand Theft Auto V', 1.023e11, 'gioco', 'Grand Theft Auto V', 'wd:Q17452', 'Dato di gennaio 2022: cambia secondo la piattaforma.']
      ],
      supporti: [
        ['ibm350', 'il |primo disco rigido', 5e6, 'server', 'Disco rigido', 'wp', 'IBM 350 del 1956: pesava oltre una tonnellata.'],
        ['floppy', 'il |floppy disk', 1474560, 'floppy', 'Floppy disk', 'wp', 'Da 3½ pollici ad alta densità: “1,44 MB”.'],
        ['cd', 'il |CD-ROM', 7.5e8, 'disco', 'CD-ROM', 'wp', 'Capacità massima prevista dalle specifiche.'],
        ['dvd', 'il |DVD', 4.7e9, 'disco', 'DVD', 'wp', 'Un lato, uno strato.'],
        ['bluray', 'il |Blu-ray', 2.5e10, 'disco', 'Blu-ray Disc', 'wp', 'Uno strato.']
      ],
      archivi: [
        ['archive', 'l’|Internet Archive', 1.45e17, 'server', 'Internet Archive', 'wp:en:Internet Archive', 'Oltre 145 petabyte nel 2024.'],
        ['lhc', 'i |dati annui del CERN', 2e17, 'server', 'Large Hadron Collider', 'wp:en:Large Hadron Collider', 'Dati e simulazioni dell’acceleratore LHC, stima.']
      ],
      unita: [
        ['byte', 'il |byte', 1, 't:B', 'Byte', 'def'], ['kb', 'il |kilobyte', 1e3, 't:kB', 'Byte', 'def'], ['mb', 'il |megabyte', 1e6, 't:MB', 'Byte', 'def'],
        ['gb', 'il |gigabyte', 1e9, 't:GB', 'Byte', 'def'], ['tb', 'il |terabyte', 1e12, 't:TB', 'Byte', 'def'], ['pb', 'il |petabyte', 1e15, 't:PB', 'Byte', 'def']
      ]
    },

    area: {
      oggetti: [
        ['a4', 'il |foglio A4', .06237, 'foglio', 'Formato carta', 'def'],
        ['pelle', 'la |pelle di una persona', 2, 'pelle', 'Pelle', 'wp'],
        ['basket', 'il |campo da basket', 420, 'pallone', 'Campo da pallacanestro', 'wp', '28 × 15 metri.'],
        ['calcio', 'il |campo da calcio', 105 * 67.5, 'campo', 'Campo da calcio', 'wd:Q8524', '105 × 67,5 metri.']
      ],
      territori: [
        ['vaticano', 'la |Città del Vaticano', 4.4e5, 'cupola', 'Città del Vaticano', 'wd:Q237'],
        ['garda', 'il |Lago di Garda', 3.6998e8, 'goccia', 'Lago di Garda', 'wd:Q6414'],
        ['sardegna', 'la |Sardegna', 2.3949e10, 'isola', 'Sardegna', 'wd:Q1462'],
        ['italia', 'l’|Italia', 3.02068e11, 'it', 'Italia', 'wd:Q38'],
        ['ue', 'l’|Unione europea', 4.236351e12, 'ue', 'Unione europea', 'wd:Q458'],
        ['amazzonia', 'la |foresta amazzonica', 6e12, 'albero', 'Amazzonia', 'wp'],
        ['usa', 'gli |Stati Uniti', 9.833517e12, 'us', 'Stati Uniti d\'America', 'wd:Q30', 'Acque interne e costiere incluse.'],
        ['russia', 'la |Russia', 1.7098246e13, 'mappa', 'Russia', 'wd:Q159'],
        ['africa', 'l’|Africa', 3.0271e13, 'giraffa', 'Africa', 'wd:Q15', 'Altre misure danno 29,6 milioni di km².']
      ],
      astri: [
        ['luna', 'la |Luna', 3.793e13, 'luna', 'Luna', 'wd:Q405', 'Superficie totale.'],
        ['terra', 'la |Terra', 5.10072e14, 'terra', 'Terra', 'wd:Q2', 'Superficie totale, oceani inclusi.'],
        ['giove', '|Giove', 6.21796e16, 'giove', 'Giove (astronomia)', 'wd:Q319', 'Superficie totale.'],
        ['sole', 'il |Sole', 6.082e18, 'sole', 'Sole', 'wd:Q525', 'Superficie totale.']
      ],
      unita: [
        ['cm2', 'il |centimetro quadrato', 1e-4, 't:cm²', 'Metro quadrato', 'def'], ['m2', 'il |metro quadrato', 1, 't:m²', 'Metro quadrato', 'def'],
        ['ha', 'l’|ettaro', 1e4, 't:ha', 'Ettaro', 'def'], ['km2', 'il |chilometro quadrato', 1e6, 't:km²', 'Chilometro quadrato', 'def']
      ]
    },

    time: {
      esperienze: [
        ['ciglia', 'il |battito di ciglia', .2, 'occhio', 'Ammiccamento', 'wd:Q1044679'],
        ['luce', 'il |viaggio della luce dal Sole', AU / 299792458, 'raggio', 'Unità astronomica', 'calc', 'Dal Sole alla Terra: distanza media divisa per la velocità della luce.'],
        ['film', 'il |film Titanic', 194 * 60, 'ciak', 'Titanic (film 1997)', 'wd:Q44578', '3 ore e 14 minuti.'],
        ['apollo', 'la |missione Apollo 11', 8 * D + 3 * 3600 + 18 * 60 + 35, 'luna', 'Apollo 11', 'wp', 'Dal lancio al rientro.'],
        ['gravidanza', 'la |gravidanza', 280 * D, 'calendario', 'Gravidanza', 'wp', '40 settimane dall’ultima mestruazione.'],
        ['vita', 'la |vita media in Italia', 84 * Y, 'umano', 'Speranza di vita', 'wd:Q38', 'Speranza di vita alla nascita, 2024.'],
        ['giornata', 'la |giornata lavorativa italiana', 8 * 3600, 'valigetta', 'Orario di lavoro', 'wp', '8 ore: 40 alla settimana su cinque giorni.'],
        ['triennale', 'la |laurea triennale', 3 * Y, 'tocco', 'Laurea', 'wp', 'Durata prevista dal corso, 180 crediti.'],
        ['quinquennale', 'la |laurea quinquennale', 5 * Y, 'tocco', 'Laurea magistrale', 'wp', 'Durata prevista: ciclo unico di 5 anni, oppure triennale più magistrale. 300 crediti.'],
        ['sonno', 'il |sonno di una vita', 84 * Y * 8 / 24, 'letto', 'Sonno', 'calc', '8 ore per notte per 84 anni, la vita media in Italia: un terzo della vita.'],
        ['forzabruta', 'l’|attacco bruteforce con un computer normale', KEYS / 2 / RATE, 'lucchetto', 'Metodo forza bruta', 'wp:en:Password cracking', 'Tempo medio per una password casuale di 12 caratteri, a 2,8 miliardi di tentativi al secondo (scheda grafica del 2011, hash NTLM). Con meno caratteri crolla.'],
        ['forzaquantica', 'l’|attacco bruteforce con un computer quantistico', Math.PI / 4 * Math.sqrt(KEYS) / RATE, 'atomo', 'Computer quantistico', 'wp:en:Grover\'s algorithm', 'Teorico: stessa password e stessa velocità, ma con l’algoritmo di Grover bastano circa π/4·√N tentativi. Nessun computer quantistico di oggi ci riesce.']
      ],
      storia: [
        ['guerra2', 'il |tempo dalla fine della seconda guerra mondiale', since(1945, 9, 2), 'elmetto', 'Seconda guerra mondiale', 'wp', 'Dal 2 settembre 1945 a oggi. Era cominciata il 1° settembre 1939.'],
        ['guerra1', 'il |tempo dalla fine della prima guerra mondiale', since(1918, 11, 11), 'elmetto', 'Prima guerra mondiale', 'wp', 'Dall’11 novembre 1918 a oggi. Era cominciata il 28 luglio 1914.'],
        ['cristo', 'il |tempo dalla nascita di Cristo', 2030 * Y, 'cometa', 'Data di nascita di Gesù', 'wp', 'Gli studiosi la collocano tra il 7 e il 4 a.C., qualche anno prima dell’inizio del calendario.'],
        ['civilta', 'il |tempo dalla nascita della civiltà', 5500 * Y, 'ziggurat', 'Sumeri', 'wp', 'Prime città e scrittura dei Sumeri, dal 3500 a.C. circa.'],
        ['neanderthal-fine', 'il |tempo dalla scomparsa dei Neanderthal', 4e4 * Y, 'cranio', 'Homo neanderthalensis', 'wp:en:Neanderthal', 'Circa 40.000 anni fa; alcuni gruppi potrebbero essere sopravvissuti più a lungo.'],
        ['neanderthal', 'il |tempo dalla comparsa dei Neanderthal', 2.43e5 * Y, 'cranio', 'Homo neanderthalensis', 'wp:en:Neanderthal', 'Primi Neanderthal riconoscibili, circa 243.000 anni fa. I loro antenati risalgono ad almeno 430.000.'],
        ['roma', 'l’|Impero romano', 502 * Y, 'tempio', 'Impero romano', 'calc', 'Dal 27 a.C. al 476 d.C., in Occidente.'],
        ['cheope', 'l’|età della Piramide di Cheope', 4585 * Y, 'piramide', 'Piramide di Cheope', 'wp', 'Costruita intorno al 2560 a.C.'],
        ['sapiens', 'l’|età di Homo sapiens', 3e5 * Y, 'cranio', 'Homo sapiens', 'wp'],
        ['estinzione', 'il |tempo dall’estinzione dei dinosauri', 6.6e7 * Y, 'trex', 'Estinzione di massa del Cretaceo-Paleogene', 'wp:en:Cretaceous–Paleogene extinction event', 'Circa 66 milioni di anni.'],
        ['dinosauri', 'l’|era dei dinosauri', 1.64e8 * Y, 'trex', 'Dinosauria', 'calc', 'Da circa 230 a 66 milioni di anni fa.'],
        ['terra', 'l’|età della Terra', 4.54e9 * Y, 'terra', 'Età della Terra', 'wp'],
        ['universo', 'l’|età dell’universo', 1.3787e10 * Y, 'universo', 'Età dell\'universo', 'wp']
      ],
      unita: [
        ['ms', 'il |millisecondo', .001, 't:ms', 'Millisecondo', 'def'], ['s', 'il |secondo', 1, 't:s', 'Secondo', 'def'],
        ['min', 'il |minuto', 60, 't:min', 'Minuto', 'def'], ['h', 'l’|ora', 3600, 'orologio', 'Ora', 'def'],
        ['giorno', 'il |giorno', D, 't:24h', 'Giorno', 'def'], ['anno', 'l’|anno', Y, 'calendario', 'Anno', 'def'],
        ['secolo', 'il |secolo', 100 * Y, 't:100 a', 'Secolo', 'def'], ['milleanni', 'il |millennio', 1000 * Y, 't:1000 a', 'Millennio', 'def']
      ]
    },

    speed: {
      viventi: [
        ['capelli', 'la |crescita dei capelli', .01 / (Y / 12), 'capelli', 'Capelli', 'wp', 'Circa 1 cm al mese.'],
        ['lumaca', 'la |chiocciola', .0099 / 3.6, 'lumaca', 'Chiocciola', 'wp', 'Record di velocità.'],
        ['cammino', 'la |camminata', 5 / 3.6, 'scarpa', 'Deambulazione', 'wp:en:Walking'],
        ['bolt', '|Usain Bolt', 44.72 / 3.6, 'umano', 'Usain Bolt', 'wp', 'Velocità di punta.'],
        ['ghepardo', 'il |ghepardo', 93 / 3.6, 'ghepardo', 'Acinonyx jubatus', 'wp', 'Massimo misurato nel 2013 con collari satellitari. Le vecchie stime arrivavano a 120 km/h.'],
        ['falco', 'il |falco pellegrino', 385 / 3.6, 'falco', 'Falco peregrinus', 'wp', 'In picchiata.']
      ],
      mezzi: [
        ['autostrada', 'l’|auto in autostrada', 130 / 3.6, 'auto', 'Autostrada', 'wp', 'Limite in Italia.'],
        ['frecciarossa', 'il |Frecciarossa', 300 / 3.6, 'treno', 'Frecciarossa 1000', 'wp', 'Velocità commerciale massima sulla rete italiana.'],
        ['f1', 'la |Formula 1', 372.6 / 3.6, 'monoposto', 'Formula 1', 'wp:en:Formula One', 'Record in gara, Gran Premio d’Italia 2005.'],
        ['linea', 'l’|aereo di linea', 900 / 3.6, 'aereo', 'Aereo di linea', 'wp:en:Orders of magnitude (speed)', 'In crociera.'],
        ['concorde', 'il |Concorde', 2179 / 3.6, 'aereo', 'Concorde', 'wp', 'In crociera.'],
        ['iss', 'la |Stazione Spaziale', 27600 / 3.6, 'satellite', 'Stazione spaziale internazionale', 'wp', 'Velocità media.'],
        ['parker', 'la |sonda Parker', 192000, 'satellite', 'Parker Solar Probe', 'wp', 'Al massimo avvicinamento al Sole.']
      ],
      natura: [
        ['placche', 'l’|allargamento dell’Atlantico', .025 / Y, 'continenti', 'Dorsale medio atlantica', 'wp:en:Mid-Atlantic Ridge', 'Circa 2,5 cm l’anno.'],
        ['suono', 'il |suono', 343.4, 'suono', 'Velocità del suono', 'wp', 'In aria a 20 °C.'],
        ['fuga', 'la |velocità di fuga dalla Terra', 11186, 'razzo', 'Velocità di fuga', 'wd:Q166530'],
        ['orbita', 'la |Terra attorno al Sole', 29780, 'terra', 'Moto di rivoluzione', 'wp:en:Earth\'s orbit', 'Velocità media.'],
        ['luce', 'la |luce', 299792458, 'raggio', 'Velocità della luce', 'def', 'Nel vuoto.']
      ],
      unita: [
        ['kmh', 'il |chilometro orario', 1 / 3.6, 't:km/h', 'Chilometro orario', 'def'], ['ms', 'il |metro al secondo', 1, 't:m/s', 'Metro al secondo', 'def'],
        ['nodo', 'il |nodo', 1852 / 3600, 't:kn', 'Nodo (unità di misura)', 'def']
      ]
    },

    /* Forze ed esplosioni non hanno la stessa unità di misura: per metterle in un'unica scala
     * si usa l'energia. Una forza di N newton compie N joule di lavoro in un metro. */
    energy: {
      forze: [
        ['mela', 'la |forza peso di una mela', .18 * G, 'mela', 'Forza peso', 'calc', 'Forza: circa 1,8 newton (180 grammi).'],
        ['leva', 'la |leva del meccanico', 392, 'chiave', 'Chiave dinamometrica', 'calc', 'Forza della mano: circa 392 newton all’estremità di una chiave da 25 cm, per una coppia di 98 N·m (10 kg·m).'],
        ['peso-umano', 'la |forza peso di una persona', 70 * G, 'umano', 'Forza peso', 'calc', 'Forza: 686 newton (70 kg).'],
        ['morso', 'il |morso umano', 720, 'cranio', 'Mandibola', 'wp:en:Orders of magnitude (force)', 'Forza: 720 newton, misurata ai molari.'],
        ['sollevatore', 'il |sollevatore di pesi', 8000, 'manubrio', 'Sollevamento pesi', 'wp:en:Orders of magnitude (force)', 'Forza massima nello slancio: 8.000 newton.'],
        ['coccodrillo', 'il |morso del coccodrillo marino', 16500, 'coccodrillo', 'Crocodylus porosus', 'wp:en:Orders of magnitude (force)', 'Forza: 16.500 newton, per un esemplare di 5,2 metri.'],
        ['elefante', 'la |forza peso di un elefante', 6000 * G, 'elefante', 'Loxodonta africana', 'calc', 'Forza: 58.840 newton (6 tonnellate).'],
        ['trex', 'il |morso del tirannosauro', 64000, 'trex', 'Tyrannosaurus', 'wp', 'Forza stimata: 64.000 newton.'],
        ['jet', 'il |motore di un jet', 569000, 'aereo', 'General Electric GE90', 'wp:en:Orders of magnitude (force)', 'Spinta massima: 569.000 newton.'],
        ['locomotiva', 'la |locomotiva', 890000, 'treno', 'Locomotiva', 'wp:en:Orders of magnitude (force)', 'Forza di trazione massima di una grande locomotiva diesel: 890.000 newton.'],
        ['saturnv', 'il |razzo Saturn V', 3.402e7, 'razzo', 'Saturn V', 'wp', 'Spinta del primo stadio: 34 milioni di newton.'],
        ['sgra', 'il |risucchio del buco nero Sagittarius A*', 70 * HOLE(4.297e6), 'buconero', 'Sagittarius A*', 'wp:en:Surface gravity', 'Forza: circa 248 milioni di newton su una persona di 70 kg all’orizzonte degli eventi, con la formula c⁴/(4GM).'],
        ['cygnus', 'il |risucchio del buco nero Cygnus X-1', 70 * HOLE(21.2), 'buconero', 'Cygnus X-1', 'wp:en:Surface gravity', 'Forza: circa 50.000 miliardi di newton su una persona di 70 kg all’orizzonte degli eventi. Più il buco nero è piccolo, più all’orizzonte attira. Massa: 21,2 soli; altre stime partono da 14.']
      ],
      esplosioni: [
        ['srcm', 'la |bomba a mano SRCM', 43e-6 * TNT, 'granata', 'SRCM Mod. 35', 'calc', 'Energia di 43 grammi di tritolo.'],
        ['granata', 'la |bomba a mano M67', 180e-6 * 1.33 * TNT, 'granata', 'M67 (granata)', 'calc', 'Energia di 180 grammi di Composition B, 1,33 volte il tritolo.'],
        ['dinamite', 'il |candelotto di dinamite', 1e6, 'dinamite', 'Dinamite', 'wp:en:Dynamite', 'Circa un megajoule.'],
        ['beirut', 'l’|esplosione di Beirut', 1100 * TNT, 'esplosione', 'Esplosione di Beirut', 'wp:en:2020 Beirut explosion', 'Circa 1,1 chilotoni; altre stime partono da 0,5.'],
        ['hiroshima', 'la |bomba atomica di Hiroshima', 15000 * TNT, 'fungo', 'Little Boy', 'wd:Q181013', 'Little Boy, 15 chilotoni.'],
        ['nagasaki', 'la |bomba atomica di Nagasaki', 21000 * TNT, 'fungo', 'Fat Man', 'wd:Q188163', 'Fat Man, 21 chilotoni.'],
        ['zar', 'la |Bomba Zar', 5e7 * TNT, 'fungo', 'Bomba Zar', 'wp', '50 megatoni: la più potente mai fatta esplodere. Altre stime arrivano a 57.']
      ],
      natura: [
        ['fulmine', 'il |fulmine', 1e9, 'fulmine', 'Fulmine', 'wp:en:Lightning', 'Valore medio, circa un gigajoule.'],
        ['chicxulub', 'l’|asteroide dei dinosauri', 3e23, 'cerere', 'Cratere di Chicxulub', 'wp', 'Valore intermedio: le stime vanno da 10²³ a 10²⁴ joule.'],
        ['sole', 'il |Sole in un secondo', 3.828e26, 'sole', 'Sole', 'wp:en:Orders of magnitude (energy)', 'Energia irradiata ogni secondo.']
      ],
      quotidiano: [
        ['pila', 'la |pila stilo', 9000, 'batteria', 'Batteria AA', 'wp:en:Orders of magnitude (energy)', 'Energia di una pila alcalina AA.'],
        ['cibo', 'il |cibo di un giorno', 8.4e6, 'mela', 'Caloria', 'wp:en:Orders of magnitude (energy)', 'Circa 2.000 chilocalorie.'],
        ['benzina', 'il |pieno di benzina', 2e9, 'auto', 'Benzina', 'wp:en:Orders of magnitude (energy)', 'Energia di 61 litri.']
      ],
      unita: [
        ['j', 'il |joule', 1, 't:J', 'Joule', 'def', 'Lavoro di una forza di 1 newton in un metro.'], ['kcal', 'la |chilocaloria', 4184, 't:kcal', 'Caloria', 'def'],
        ['kwh', 'il |chilowattora', 3.6e6, 't:kWh', 'Wattora', 'def'], ['kt', 'il |chilotone', 1000 * TNT, 't:kt', 'Chilotone', 'def']
      ]
    }
  };

  /* Ambiti della toolbar. draw:
   *   art   illustrazione in scala lineare      seg   segmento verticale (lineare)
   *   coin / disc / crowd / tile / data / force   figure in cui è proporzionale l'AREA */
  const SCOPES = [
    { id: 'dimensioni', q: 'len', draw: 'art', cats: ['astri', 'opere', 'viventi', 'micro', 'particelle', 'percorsi', 'unita'], start: ['giove', 'terra'],
      tries: [['sole', 'terra', 'luna'], ['covid', 'globulo', 'capello'], ['umano', 'giraffa', 'trex', 'balena'], ['atomo', 'terra']] },
    { id: 'distanze', q: 'len', draw: 'seg', cats: ['percorsi', 'unita', 'astri', 'opere', 'viventi', 'micro', 'particelle'], start: ['miro', 'iss'],
      tries: [['mm', 'cm', 'pollice'], ['terraluna', 'equatore'], ['everest', 'marianne', 'maratona'], ['terrasole', 'al']] },
    { id: 'pesi', q: 'mass', draw: 'disc', cats: ['viventi', 'opere', 'astri', 'particelle', 'unita'], start: ['elefante', 'auto'],
      tries: [['terra', 'luna', 'marte'], ['balena', 'a380'], ['protone', 'elettrone'], ['umano', 'gatto', 'mela']] },
    { id: 'forza', q: 'energy', draw: 'force', cats: ['forze', 'esplosioni', 'natura', 'quotidiano', 'unita'], start: ['elefante', 'coccodrillo', 'leva'],
      tries: [['zar', 'nagasaki', 'hiroshima'], ['granata', 'srcm', 'elefante'], ['trex', 'coccodrillo', 'morso'], ['saturnv', 'locomotiva', 'jet'], ['cygnus', 'sgra', 'peso-umano'], ['hiroshima', 'beirut', 'granata']] },
    { id: 'soldi', q: 'money', draw: 'coin', cats: ['stati', 'patrimoni', 'progetti', 'quotidiano', 'unita'], start: ['pil-it', 'musk'],
      tries: [['pil-us', 'pil-ue', 'pil-it'], ['debito-it', 'pil-it', 'pnrr'], ['musk', 'bezos', 'ferrero'], ['mld', 'mln', 'stipendio']] },
    { id: 'quantita', q: 'count', draw: 'crowd', cats: ['testi', 'persone', 'corpo', 'natura', 'giochi', 'unita'], start: ['pop-mondo', 'pop-ue'],
      tries: [['w-aiact', 'w-costituzione', 'w-instagram'], ['w-spotify', 'w-facebook', 'w-tiktok', 'w-instagram', 'w-whatsapp'], ['stelle-m31', 'stelle', 'neuroni'], ['sinapsi', 'cellule', 'alberi'], ['pop-us', 'pop-it'], ['molecole', 'granelli', 'rubik']] },
    { id: 'memoria', q: 'data', draw: 'data', cats: ['contenuti', 'programmi', 'spazio', 'supporti', 'archivi', 'unita'], start: ['titanic', 'app-instagram', 'foto'],
      tries: [['floppy', 'commedia', 'agc'], ['agc', 'smb', 'sms'], ['gta5', 'win11', 'titanic'], ['bluray', 'dvd', 'cd'], ['win11', 'winxp', 'win95'], ['titanic-dcp', 'wikipedia', 'genoma']] },
    { id: 'superfici', q: 'area', draw: 'tile', cats: ['territori', 'oggetti', 'astri', 'unita'], start: ['africa', 'usa', 'ue'],
      tries: [['italia', 'sardegna'], ['luna', 'africa'], ['vaticano', 'calcio'], ['terra', 'russia']] },
    { id: 'tempo', q: 'time', draw: 'seg', cats: ['storia', 'esperienze', 'unita'], start: ['universo', 'terra'],
      tries: [['dinosauri', 'estinzione', 'sapiens'], ['cheope', 'roma'], ['vita', 'secolo'], ['film', 'luce'], ['vita', 'sonno', 'quinquennale', 'triennale'], ['cristo', 'guerra1', 'guerra2'], ['neanderthal', 'neanderthal-fine', 'civilta'], ['forzabruta', 'forzaquantica']] },
    { id: 'velocita', q: 'speed', draw: 'seg', cats: ['viventi', 'mezzi', 'natura', 'unita'], start: ['ghepardo', 'bolt'],
      tries: [['falco', 'frecciarossa', 'f1'], ['concorde', 'suono'], ['luce', 'parker'], ['cammino', 'lumaca']] }
  ];

  /* Unità proposte nel modulo "oggetto personalizzato" (fattore verso l'unità base). */
  const UNITS = {
    len: [['mm', .001], ['cm', .01], ['m', 1, true], ['km', 1000], ['µm', 1e-6], ['nm', 1e-9], ['ua', AU], ['anni luce', LY]],
    mass: [['mg', 1e-6], ['g', .001], ['kg', 1, true], ['t', 1000]],
    money: [['€', 1, true], ['mila €', 1e3], ['milioni di €', 1e6], ['miliardi di €', 1e9]],
    count: [['unità', 1, true], ['mila', 1e3], ['milioni', 1e6], ['miliardi', 1e9]],
    data: [['byte', 1], ['kB', 1e3], ['MB', 1e6, true], ['GB', 1e9], ['TB', 1e12]],
    area: [['cm²', 1e-4], ['m²', 1, true], ['ettari', 1e4], ['km²', 1e6]],
    time: [['secondi', 1], ['minuti', 60], ['ore', 3600, true], ['giorni', D], ['anni', Y]],
    speed: [['km/h', 1 / 3.6, true], ['m/s', 1], ['km/s', 1000]],
    energy: [['newton (per un metro)', 1, true], ['joule', 1], ['kJ', 1e3], ['MJ', 1e6], ['kWh', 3.6e6], ['kg di TNT', 4.184e6], ['chilotoni', 4.184e12]]
  };

  /* Categorie disegnate come righello nell'ambito "dimensioni". */
  const RULER = new Set(['percorsi', 'unita']);

  /* 'en:Titolo' -> { lang: 'en', title: 'Titolo' } */
  const page = s => { const en = s.startsWith('en:'), title = en ? s.slice(3) : s, lang = en ? 'en' : 'it'; return { lang, title, url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}` }; };
  function sourceOf(src, wiki) {
    if (src.startsWith('wd:')) return { t: 'Wikidata', u: 'https://www.wikidata.org/wiki/' + src.slice(3) };
    if (src === 'wp' || src.startsWith('wp:')) {
      const p = src === 'wp' ? wiki : page(src.slice(3));
      return { t: 'Wikipedia' + (p.lang === 'en' ? ' in inglese' : '') + (src === 'wp' ? '' : `, “${p.title}”`), u: p.url };
    }
    return SOURCES[src];
  }

  const INDEX = {};
  for (const q in CATALOG) {
    INDEX[q] = {};
    for (const cat in CATALOG[q]) {
      CATALOG[q][cat] = CATALOG[q][cat].map(([id, name, value, art, voce, src, note, extra]) => {
        const wiki = page(voce);
        return INDEX[q][id] = { id, name, value, art, cat, note, wiki, src: sourceOf(src, wiki), ruler: RULER.has(cat), ...extra };
      });
    }
  }

  window.Data = { SCOPES, CATALOG, INDEX, UNITS };
})();
