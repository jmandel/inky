import { animals } from "./art.js";
import { imageURL } from "./blocks.js";
import { carveMap, drawBlock, turntable } from "./relief.js";

const $ = (id) => document.getElementById(id);
const dialog = $("workshop"),
  canvas = $("wood"),
  slider = $("cut");
const steps = ["Wood", "Base", "Contours", "Shadows", "Details"];
const notes = [
  "The first cuts will leave white spaces on the sheet.",
  "The raised shape prints first. The block faces the opposite way.",
  "The second ink covers only the areas left raised.",
  "The smaller raised surface adds the shadows.",
  "Only the last details remain high enough to take ink.",
];
const state = { position: 2 };
let request = 0,
  frame,
  settle,
  selectKey;
function render(quick = false) {
  cancelAnimationFrame(frame);
  clearTimeout(settle);
  if (!dialog.open || !state.depth) return;
  frame = requestAnimationFrame(() => drawBlock(canvas, state, view, quick));
  if (quick) settle = setTimeout(() => render(), 120);
}
const view = turntable(canvas, render);
new ResizeObserver(() => render()).observe(canvas);
const buttons = steps.map((label, i) => {
  const btn = document.createElement("button");
  btn.textContent = label;
  btn.onclick = () => setPosition(i);
  $("stops").append(btn);
  return btn;
});
function setPosition(value, quick = false) {
  state.position = value;
  slider.value = Math.round(value * 100);
  const done = Math.floor(value);
  const pass = Math.ceil(value);
  const partial = done !== pass;
  const progress = value - done;
  const title = partial
    ? "Printing pass " + pass
    : pass
    ? "Pass " + pass + " · " + steps[pass]
    : "Uncut block";
  $("pass-label").textContent = title;
  slider.setAttribute("aria-valuetext", title);
  $("pass-description").textContent = partial
    ? "Fresh cuts stay clear as ink rolls across the raised wood."
    : notes[pass];
  for (const [i, btn] of buttons.entries()) {
    btn.setAttribute("aria-pressed", !partial && i === pass);
    btn.style.setProperty("--color", i ? state.inks[i - 1] : "#e6bd87");
  }
  $("proof-label").textContent =
    animals.get(state.key).name + " · " + pass + " of 4";
  // Reveal the next cumulative proof over the last completed one.
  for (const [i, img] of state.proofs.entries()) {
    img.hidden = i + 1 !== done && i + 1 !== pass;
    img.style.clipPath =
      partial && i === done ? `inset(0 ${(1 - progress) * 100}% 0 0)` : "none";
  }
  $("proof").firstElementChild.hidden = pass !== 0;
  render(quick);
}
slider.oninput = () => setPosition(Number(slider.value) / 100, true);
slider.onchange = () => render();
function clearProofs() {
  for (const img of state.proofs || []) {
    URL.revokeObjectURL(img.src);
    img.remove();
  }
}
async function load(key, inks) {
  const id = ++request;
  clearProofs();
  state.key = key;
  state.inks = inks;
  state.depth = null;
  canvas.style.visibility = "hidden";
  state.proofs = inks.map((_, i) => {
    const img = new Image();
    img.alt = animals.get(key).name + ", after pass " + (i + 1);
    img.src = imageURL(key, (1 << (i + 1)) - 1, inks);
    $("proof").append(img);
    return img;
  });
  setPosition(state.position);
  try {
    const depth = await carveMap(key);
    if (id !== request) return;
    state.depth = depth;
    canvas.style.visibility = "visible";
    render();
  } catch {
    if (id === request)
      $("pass-description").textContent =
        "Could not load the block. Try another print.";
  }
}
export function openWorkshop(key, inks, choose) {
  selectKey = choose;
  state.position = 2;
  dialog.showModal();
  load(key, inks);
}
$("exit-studio").onclick = () => dialog.close();
dialog.onclose = () => {
  request++;
  cancelAnimationFrame(frame);
  clearTimeout(settle);
  state.depth = null;
  clearProofs();
};
dialog.onkeydown = (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const k = e.key.toUpperCase();
  if (animals.has(k)) {
    e.preventDefault();
    if (!e.repeat) load(k, selectKey(k));
  } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    setPosition(
      e.key === "ArrowRight"
        ? Math.min(4, Math.floor(state.position) + 1)
        : Math.max(0, Math.ceil(state.position) - 1)
    );
  }
};
