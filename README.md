# Inky

[Play Inky](https://joshuamandel.com/inky/)

Type a letter for an animal or a digit for a counting scene. The pictures are original SVG illustrations in four inks. Try an octopus in Lagoon, a lion in Honey, or a zebra with just the last impression.

![The alphabet and counting prints](collection.png)

## Count the prints

Try **0** and **3** to see the same nest empty and full. Hold the last swatch on **7** to see the fish skeletons, or on **9** to see nine pairs of eyes.

| Key | What to count |
| --- | --- |
| 0 | An empty nest |
| 1 | One peacock |
| 2 | Two swans |
| 3 | Three hatchlings |
| 4 | Four frogs around a lily pad |
| 5 | Five arms on a starfish |
| 6 | Six beetle legs |
| 7 | Seven fish in a spiral |
| 8 | Eight octopus arms |
| 9 | Nine owls in three rows |

## Play

| Input | Action |
| --- | --- |
| A–Z, 0–9 | Pick a print |
| Space, tap the picture, or swipe sideways | Cycle through 15 ink combinations |
| Arrow keys, on-screen arrows, or vertical swipe | Move between prints with the same layers selected |
| Tap a swatch | Toggle one impression. Turning off the last ink restores all four. |
| Hold a swatch | See just that impression until release |
| Enter | Toggle fullscreen |
| ? | Read the controls |

Swatches stay visible in fullscreen and always follow the print order from left to right. The base comes first, followed by contours, shadows, and details. A hollow swatch marks a skipped pass. The rightmost filled swatch is the last ink printed.

The grid opens the collection. The palette lets you choose a color scheme, mix four custom inks, or download the current SVG. **Auto** chooses colors for each animal. Manual colors and selected layers carry over as you type.

## How the prints work

In a reduction woodcut, each carving removes material before the next pass. In Inky each mark has a depth from zero to four. A depth of zero lets the background show through from the start. A depth of four receives every ink. Skipping an impression leaves the later cuts intact.

The original bear in `bear.svg` uses nested masks. The other designs in `art.js` use paths, ellipses, and tapered cuts. `blocks.js` turns those marks into four SVG masks and reuses the bear’s edge and grain texture. Everything runs in the browser.

## Lettering

The wordmark, captions, and gallery use [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) under the [SIL Open Font License](type/OFL.txt). The bundled WOFF2 subset contains the Latin letters, numerals, space, and hyphen, with optical size 42 and weights 550–800.

The app measures the lettering before fitting each word. The first letter uses the third ink at full strength and the rest use that same ink at 90% opacity. A light custom ink falls back to a darker choice for legibility.

## Behind the scenes

Open the cube to see how a single woodblock makes all four impressions. Drag sideways to turn the block and vertically to tilt it. With the block focused, the arrow keys do the same.

Slide from **Wood** toward **Details**. Pale wood marks fresh cuts. The cuts lead the ink by a small distance. The block and print both reveal the new color from left to right as you slide. Slide back to undo the sweep. Tap a color to jump to that pass. Type a letter or digit to compare another block at the same stage. The workshop shows the full sequence and keeps your layer selection intact when you close it.

The 3D view mirrors the four SVG masks so the impression reads the right way around. Cut depth, grain and the path across the wood are illustrative.

## Run locally

No build or install is needed. Serve the directory over HTTP.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/).

## Test

With Node.js 20 or newer, run `npm ci`, `npx playwright install chromium`, and `npm test`. To use an existing Chromium installation, set `CHROMIUM_PATH` to the executable instead of downloading Chromium.

The test renders all 540 combinations, checks that the 15 results for each character differ, and exercises keyboard input, fullscreen, the gallery, and responsive layouts.
