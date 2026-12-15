# Pablo’s Bangkok

A personal guide to Bangkok for visiting friends, in Spanish and English. Spanish opens first. You can change languages in the header.

[Watch the 19-second walkthrough](docs/preview.mp4) · [Photo credits](assets/food/credits.html)

## Run the guide

Open [index.html](index.html) directly or serve this directory from a static server. No build, secret keys or package installation are required. For a local HTTP preview, run `npx serve .` from the project root. The [GitHub Pages address](https://balpomorelitm.github.io/mibangkok/) reflects the last published revision.

## Navigation

| Tab | Link fragment | Contents |
| --- | --- | --- |
| Explorar | `#explore` | Animated Chinatown cover and a random recommendation |
| Lugares | `#map-section` | Full-width Bangkok map, category filters, text search, nearby spots |
| Ver lista | `#explorer` | Shortcut to the grid of 33 places below the map, with the same filters |
| Comida | `#food-guide` | 21 dishes with photos, five regional or dessert categories and heat filters |
| Consejos | `#tips-section` | Seven groups of practical notes |
| Datos | `#vibe-check` | Interactive price, energy and category charts |
| Mi ruta | `#itinerary-section` | Saved places, drag-and-drop and arrow controls for reordering |

To share an individual place, append `#lugar-` followed by its ID to the published address. For example, [Roti Mataba Tha Phra Chan](https://balpomorelitm.github.io/mibangkok/#lugar-33).

The language and ordered list of saved spot IDs are stored in the current browser if local storage is available. Location is requested only when you use the nearby button. Distances are calculated on the device. The dotted line joins stops in the selected order and does not provide walking directions.

## Maps and artwork

- [Leaflet 1.9.4](https://leafletjs.com/) and two local WebP maps keep the overview and central Bangkok detail available even if the external tile service is unreachable. The second image loads at zoom 13.5. When served via HTTP(S), the guide requests detailed street tiles from [OpenStreetMap](https://www.openstreetmap.org/copyright) at zoom 14 and above. A direct file preview uses only the local layers, up to zoom 15.
- The local maps were rendered from [OpenFreeMap](https://openfreemap.org/) vector data using the [OpenMapTiles](https://openmaptiles.org/) schema, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Geographic bounds and attribution live in [js/map.js](js/map.js).
- The [Yaowarat cover](assets/art/README.md) uses an original AI-generated pixel illustration and a canvas animation. The animation supports pause, reduced motion and automatic suspension when out of view.
- The 21 dish photographs are illustrative and may come from different venues. The Roti Mataba Tha Phra Chan gallery shows the actual restaurant. See [photo credits](assets/food/credits.html) for the Wikimedia Commons and Flickr sources and licenses.
- The marker for Roti Mataba Tha Phra Chan uses the restaurant pin on the map linked from [Austin Bush’s article](https://www.austinbushphotography.com/blog/blog/roti-mataba.html). The family history also appears in [this profile of the third generation](https://www.youtube.com/watch?v=O_vJ1ldAjDU).
- Leaflet and [Chart.js 3.9.1](https://www.chartjs.org/) include licenses in `assets/vendor/`. Anton, DM Sans, Kalam and Permanent Marker are served from `assets/fonts/` with their font licenses.

## Editing

Edit [data/spots.js](data/spots.js) for the bilingual directory. Keep the shared fields in [data/spots.json](data/spots.json) in sync with this JS data. Keep IDs stable so existing saved routes continue to work. [data/dishes.js](data/dishes.js) holds both languages, spice scores (0–5), recommendations and optional spot links. [data/tips.js](data/tips.js) holds the bilingual tips. General labels and navigation are in [index.html](index.html) and [js/app.js](js/app.js).

To check changes, open the map, select a cluster and open a place. Save two places, reorder them in Mi ruta and reload. Check the route order on the map. In Comida, combine a region and heat level and switch languages. Try both mobile and desktop widths.
