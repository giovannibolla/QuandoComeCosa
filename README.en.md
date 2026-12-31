# Comparatore

<p>
  <a href="README.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/italiano-scuro.svg"><img align="right" src="docs/italiano-chiaro.svg" height="38" alt="Italiano"></picture></a>
  <a href="https://giovannibolla.github.io/QuandoComeCosa/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/open-scuro.svg"><img src="docs/open-chiaro.svg" height="38" alt="Open Comparatore"></picture></a>
</p>

A static page that compares things from different worlds on the same scale: a virus and the Sun, Italy's GDP and Musk's net worth, an elephant and the Earth. Plain HTML, CSS and JavaScript: no framework, no build. The only external server it contacts is Wikipedia, for the articles shown below the comparison. The interface and the content are in Italian.

![Jupiter filled with Earths: its diameter holds 10.97 of them](docs/copie.png)

| | |
|---|---|
| ![A human, a Tyrannosaurus and a blue whale on the same scale](docs/animali.png)<br>Size: everything on the same real scale | ![Italy's GDP and Elon Musk's net worth as coins](docs/soldi.png)<br>Money: the area of each coin is proportional to its value |
| ![The film Titanic, the Instagram app and a photo compared](docs/memoria.png)<br>Memory: a film, an app and a photo, in the dark theme | ![Africa, the United States and the European Union as squares](docs/superfici.png)<br>Surface: Africa, the United States and the European Union |
| ![Bite of a Tyrannosaurus, a saltwater crocodile and a human](docs/forza.png)<br>Force: three bites, from Tyrannosaurus to human | ![Life expectancy, a lifetime of sleep and a bachelor's degree](docs/tempo.png)<br>Time: how much we sleep in a lifetime |

## Publishing on GitHub Pages

1. Upload the contents of this folder to the root of a repository.
2. In **Settings → Pages** choose *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. After a few minutes the page is at `https://<user>.github.io/<repository>/`.

To try it locally, just open `index.html` in a browser.

## How to read the figures

| Scope | Figure | What is proportional |
|---|---|---|
| Dimensioni (size) | illustration | height or length |
| Distanze, Tempo, Velocità (distance, time, speed) | vertical segment | length |
| Soldi, Pesi, Quantità, Forza (money, weight, quantity, force) | coin, disc, circle | **area** |
| Superfici, Memoria (surface, memory) | square | area |

- **Scale**: always the real one. An object under 4 pixels is marked by an arrow; the frame button next to its name zooms to it. The one of the largest object shows everything again. You can also zoom with the mouse wheel over the figures, two fingers or the `+`, `-`, `0` keys. At minimum or maximum zoom the wheel goes back to scrolling the page.
- **Force**: forces and explosions are different quantities. To compare them, a force counts as the work it does over one metre: 1 newton equals 1 joule. Forces are still shown in newtons.
- **Memory**: 1 kB = 1,000 bytes.
- **Below each figure** are the measure, the object picker with the buttons to zoom to it and remove it, the note and the source.
- **Condividi (share)**: downloads a PNG, copies the link or sends it. Sending uses the system share menu; where the browser has none, it prepares an email.
- **Unità di misura (units)**: a single menu to express all values the same way.
  - *Allinea in km*, *in m*, *in milioni di €*…: the same unit in every column.
  - *Numero di Terre*, *di ghepardi*…: counts the other objects in copies of the chosen one and splits the larger ones into tiles of its size. If there are too many, one tile stands for 10, 100, 1,000… copies, and the page says so.
  - *Automatica*: the most readable unit for each value.

## Wikipedia articles

The object's Wikipedia article opens below each column. Wikipedia can currently be embedded in other sites, but it is testing a rule that could forbid it: if that happens, the frames stay empty and the **Apri su Wikipedia** link keeps working.

Opening the page therefore contacts Wikimedia's servers. Custom objects send no request: there is only a link to search for them.

## Adding an object

Add a line to `js/data.js`, in the right category:

```js
['matita', 'la |matita', .19, 't:✏️', 'Matita', 'wp', 'Lunghezza da nuova.'],
// id       article|name  value   figure   entry    source  note (optional)
```

- The value is in the base unit: metres, kilograms, euros, units, bytes, joules (or newtons), square metres, seconds, metres per second.
- The figure is a key of `js/art.js`, or `t:` followed by an emoji or a few letters.
- The entry is the exact title on Italian Wikipedia, or `en:Title` for the English one.
- The source is `wp` (the entry itself), `wp:Title` or `wp:en:Title` (another article), `wd:Q123` (Wikidata), `calc` (calculation), `def` (definition) or a key of `SOURCES`.
- Do not change existing `id`s: shared links use them.
- The plural (“11 Terre”) is derived from the name in `js/i18n/it.js`. If it is wrong, add the word to `NOMI` (irregular plural or proper noun) or `FISSI` (invariable).

## Updating the economic data

GDP, debt and net worths change. Values, dates and the two euro/dollar rates are in `js/data.js` (`USD` for recent values, `USD25` for 2025 GDP). Last update: December 2026.

## Adding a language

1. Copy `js/i18n/it.js` to `js/i18n/en.js`, register `window.I18N.en`, translate the texts and include the file in `index.html`.
2. In `js/data.js` turn the names into `{ it: 'la |Terra', en: 'the |Earth' }`. Notes and sources are only in Italian for now.
3. Translate the fixed texts in `index.html` and set `lang` in `js/app.js`.

## Files

- `index.html`, `css/style.css`: structure and style (light and dark theme)
- `js/data.js`: catalogue, sources, scopes, units
- `js/art.js`: SVG illustrations
- `js/scene.js`: common scale, zoom, figures, filling
- `js/format.js`: numbers, units and common units (`units`)
- `js/export.js`: PNG export
- `js/app.js`: state, interface, links
- `docs/`: buttons and screenshots of this README
