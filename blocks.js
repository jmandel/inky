import { animals } from "./art.js";
export const keys = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"];
export const inks = {
  Honey: ["#ffb524", "#ec531c", "#a42b20", "#301a28"],
  Lagoon: ["#8ce4c5", "#09a89b", "#1665a0", "#102842"],
  Berry: ["#ffb4be", "#f34366", "#ab2855", "#381638"],
  Fern: ["#e7dc52", "#83bb38", "#177863", "#122e36"],
  Dusk: ["#ffbc67", "#b761bf", "#614ac0", "#26204c"],
  Ink: ["#d9dcdd", "#8797a0", "#475464", "#101925"],
};
export function paletteFor(key) {
  if (/\d/.test(key))
    return [
      "Honey",
      "Lagoon",
      "Dusk",
      "Honey",
      "Fern",
      "Honey",
      "Fern",
      "Lagoon",
      "Berry",
      "Dusk",
    ][Number(key)];
  return (
    Object.entries({
      Fern: "AGS",
      Lagoon: "EKNOXW",
      Dusk: "HJU",
      Berry: "IPR",
      Ink: "Z",
    }).find(([, set]) => set.includes(key))?.[0] || "Honey"
  );
}
// Reuse the first block's edge and grain for consistent scale across the collection.
const bear = await fetch(new URL("bear.svg", import.meta.url)).then((r) =>
  r.text()
);
const texture = bear.slice(bear.indexOf("<filter"), bear.indexOf("<mask"));
const cache = new Map();
function block(key) {
  if (cache.has(key)) return cache.get(key);
  const { name, art, description } = animals.get(key);
  if (!art) return bear;
  // A mark stays raised until its cut. The same geometry is thresholded at
  // each pass, so omitted inks never change the shape of later impressions.
  const cuts = [1, 2, 3, 4].map((depth) => {
    const layer = art.replace(
      /(fill|stroke)="([0-4])"/g,
      (_, attr, tone) => attr + '="' + (tone >= depth ? "white" : "black") + '"'
    );
    return `<mask id="state${
      depth - 1
    }" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><g transform="scale(2)">${layer}</g></mask>`;
  });
  const passes = inks.Honey.map(
    (color, i) =>
      `<g mask="url(#state${i})"><g class="impression"><rect width="400" height="400" fill="${color}"/></g></g>`
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><title>${
    description || name
  }</title>
 <defs>${texture}${cuts.join("")}
 <mask id="paper"><rect width="400" height="400" fill="white"/><rect width="400" height="400" fill="url(#grain)"/></mask></defs>
 <g filter="url(#edge)" mask="url(#paper)">${passes.join("")}</g></svg>`;
  cache.set(key, svg);
  return svg;
}
export function printSVG(key, bits, colors) {
  let i = 0;
  return block(key).replace(
    /<g class="impression"><rect [^>]*\/><\/g>/g,
    (pass) => {
      const index = i++;
      return bits & (1 << index)
        ? pass.replace(/fill="[^"]+"/, 'fill="' + colors[index] + '"')
        : "";
    }
  );
}
export function imageURL(key, bits, colors) {
  return URL.createObjectURL(
    new Blob([printSVG(key, bits, colors)], { type: "image/svg+xml" })
  );
}
