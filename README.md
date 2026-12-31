# Comparatore

<p>
  <a href="README.en.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/english-scuro.svg"><img align="right" src="docs/english-chiaro.svg" height="38" alt="English"></picture></a>
  <a href="https://giovannibolla.github.io/QuandoComeCosa/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/apri-scuro.svg"><img src="docs/apri-chiaro.svg" height="38" alt="Apri Comparatore"></picture></a>
</p>

Pagina statica per confrontare cose di mondi diversi nella stessa scala: un virus e il Sole, il PIL italiano e il patrimonio di Musk, un elefante e la Terra. HTML, CSS e JavaScript puri: niente framework, niente build. L’unico server esterno contattato è Wikipedia, per le voci mostrate sotto il confronto.

![Giove riempito di Terre: il suo diametro ne contiene 10,97](docs/copie.png)

| | |
|---|---|
| ![Essere umano, tirannosauro e balenottera azzurra nella stessa scala](docs/animali.png)<br>Dimensioni: tutto nella stessa scala reale | ![PIL italiano e patrimonio di Elon Musk come monete](docs/soldi.png)<br>Soldi: l’area delle monete è proporzionale al valore |
| ![Film Titanic, app Instagram e una foto a confronto](docs/memoria.png)<br>Memoria: un film, un’app e una foto, in tema scuro | ![Africa, Stati Uniti e Unione europea come quadrati](docs/superfici.png)<br>Superfici: Africa, Stati Uniti e Unione europea |
| ![Morso del tirannosauro, del coccodrillo marino e dell’uomo](docs/forza.png)<br>Forza: tre morsi, dal tirannosauro all’uomo | ![Vita media, sonno di una vita e laurea triennale](docs/tempo.png)<br>Tempo: quanto dormiamo in una vita |

## Pubblicare su GitHub Pages

1. Carica il contenuto di questa cartella nella radice di un repository.
2. In **Settings → Pages** scegli *Deploy from a branch*, ramo `main`, cartella `/ (root)`.
3. Dopo qualche minuto la pagina è su `https://<utente>.github.io/<repository>/`.

Per provarla in locale basta aprire `index.html` nel browser.

## Come si leggono le figure

| Ambito | Figura | Che cosa è proporzionale |
|---|---|---|
| Dimensioni | illustrazione | altezza o lunghezza |
| Distanze, Tempo, Velocità | segmento verticale | lunghezza |
| Soldi, Pesi, Quantità, Forza | moneta, disco, cerchio | **area** |
| Superfici, Memoria | quadrato | area |

- **Scala**: è sempre quella reale. Un oggetto sotto i 4 pixel è indicato da una freccia; il pulsante con la cornice accanto al suo nome lo inquadra. Quello dell’oggetto più grande mostra di nuovo tutto. Zoom anche con la rotella del mouse sulle figure, due dita o i tasti `+`, `-`, `0`. A zoom minimo o massimo la rotella torna a scorrere la pagina.
- **Forza**: forze ed esplosioni sono grandezze diverse. Per confrontarle, una forza vale il lavoro che compie in un metro: 1 newton equivale a 1 joule. Le forze si leggono comunque in newton.
- **Memoria**: 1 kB = 1.000 byte.
- **Sotto ogni figura** ci sono la misura, il selettore dell’oggetto con i pulsanti per inquadrarlo e rimuoverlo, la nota e la fonte.
- **Condividi**: scarica un PNG, copia il link o lo invia. L’invio usa il menu di condivisione del sistema; dove il browser non lo offre, prepara un’email.
- **Unità di misura**: un solo menu per esprimere tutti i valori nello stesso modo.
  - *Allinea in km*, *in m*, *in milioni di €*…: la stessa unità in tutte le colonne.
  - *Numero di Terre*, *di ghepardi*…: conta gli altri oggetti in copie di quello scelto e divide i più grandi in tessere grandi quanto lui. Se sono troppe, una tessera vale 10, 100, 1.000… copie, e la pagina lo scrive.
  - *Automatica*: per ogni valore l’unità più leggibile.

## Voci di Wikipedia

Sotto ogni colonna si apre la voce di Wikipedia dell’oggetto. Wikipedia oggi permette di essere incorporata in altri siti, ma sta sperimentando una regola che potrebbe vietarlo: se succede, le cornici restano vuote e il collegamento **Apri su Wikipedia** continua a funzionare.

Chi apre la pagina contatta quindi i server di Wikimedia. Per gli oggetti personalizzati non parte nessuna richiesta: c’è solo un collegamento per cercarli.

## Aggiungere un oggetto

Aggiungi una riga in `js/data.js`, nella categoria giusta:

```js
['matita', 'la |matita', .19, 't:✏️', 'Matita', 'wp', 'Lunghezza da nuova.'],
// id       articolo|nome  valore  figura   voce     fonte  nota (facoltativa)
```

- Il valore è nell'unità base: metri, chilogrammi, euro, unità, byte, joule (o newton), metri quadrati, secondi, metri al secondo.
- La figura è una chiave di `js/art.js` oppure `t:` seguito da un'emoji o da poche lettere.
- La voce è il titolo esatto su Wikipedia in italiano, oppure `en:Titolo` per quella inglese.
- La fonte è `wp` (la voce stessa), `wp:Titolo` o `wp:en:Titolo` (un’altra voce), `wd:Q123` (Wikidata), `calc` (calcolo), `def` (definizione) o una chiave di `SOURCES`.
- Non cambiare gli `id` esistenti: sono usati nei link condivisi.
- Il plurale (“11 Terre”) è ricavato dal nome in `js/i18n/it.js`. Se non torna, aggiungi la parola a `NOMI` (plurale irregolare o nome proprio) o a `FISSI` (invariabile).

## Aggiornare i dati economici

PIL, debito e patrimoni cambiano. Valori, date e i due cambi euro/dollaro sono in `js/data.js` (`USD` per i valori recenti, `USD25` per il PIL 2025). Ultimo aggiornamento: dicembre 2026.

## Aggiungere una lingua

1. Copia `js/i18n/it.js` in `js/i18n/en.js`, registra `window.I18N.en`, traduci i testi e includi il file in `index.html`.
2. In `js/data.js` trasforma i nomi in `{ it: 'la |Terra', en: 'the |Earth' }`. Note e fonti sono per ora solo in italiano.
3. Traduci i testi fissi di `index.html` e imposta `lang` in `js/app.js`.

## File

- `index.html`, `css/style.css`: struttura e stile (tema chiaro e scuro)
- `js/data.js`: catalogo, fonti, ambiti, unità
- `js/art.js`: illustrazioni SVG
- `js/scene.js`: scala comune, zoom, figure, riempimento
- `js/format.js`: numeri, unità e unità comuni (`units`)
- `js/export.js`: esportazione PNG
- `js/app.js`: stato, interfaccia, link
- `docs/`: bottoni e schermate di questo README
