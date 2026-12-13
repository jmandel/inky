# Inky

[Play Inky](https://joshuamandel.com/inky/)

Type a letter for an animal or a digit for a carved numeral. The pictures are original SVG illustrations in four inks. Try an octopus in Lagoon, a lion in Honey, or a zebra with just the last impression.

![The alphabet and counting prints](collection.png)

## Play

| Input | Action |
| --- | --- |
| A–Z, 0–9 | Pick a print |
| Left and right arrows, Space, tap the picture, or swipe sideways | Cycle through 15 ink combinations |
| Up and down arrows or vertical swipe | Move between prints |
| Tap a swatch | Toggle one impression. Turning off the last ink restores all four. |
| Hold a swatch | See just that impression until release |
| Palette → Print in order | Print the selected inks in order |
| Enter | Toggle fullscreen |
| ? | Read the controls |

Swatches stay visible in fullscreen and always follow the print order from left to right. The base comes first, followed by contours, shadows, and details. A hollow swatch marks a skipped pass. The rightmost filled swatch is the last ink printed.

The grid opens the collection. The palette lets you choose a color scheme, mix four custom inks, or download the current SVG. **Auto** chooses colors for each animal. Manual colors and selected layers carry over as you type.

## How the prints work

In a reduction woodcut, each carving removes material before the next pass. In Inky each mark has a depth from zero to four. A depth of zero lets the background show through from the start. A depth of four receives every ink. Skipping an impression leaves the later cuts intact.

The original bear in `bear.svg` uses nested masks. The other designs in `art.js` use paths, ellipses, and tapered cuts. `blocks.js` turns those marks into four SVG masks and reuses the bear’s edge and grain texture. Everything runs in the browser.

## Run locally

No build or install is needed. Serve the directory over HTTP.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/).

## Test

With Node.js 20 or newer, run `npm ci`, `npx playwright install chromium`, and `npm test`. To use an existing Chromium installation, set `CHROMIUM_PATH` to the executable instead of downloading Chromium.

The test renders all 540 combinations, checks that the 15 results for each character differ, and exercises keyboard input, fullscreen, the gallery, and responsive layouts.
