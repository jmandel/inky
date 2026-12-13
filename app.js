import { animals } from "./art.js";
import { keys, inks, paletteFor, imageURL } from "./blocks.js";
const $ = (id) => document.getElementById(id);
const combinations = [15, 11, 9, 1, 3, 7, 5, 13, 12, 4, 6, 2, 10, 14, 8];
let key = "B",
  bits = 15,
  palette = "Auto",
  custom,
  sequence,
  held,
  activeURL,
  revision = 0;
const colors = () =>
  palette === "Custom"
    ? custom
    : inks[palette === "Auto" ? paletteFor(key) : palette];
const wells = [],
  layers = [];
let displayed = bits;
function paint(visible = bits) {
  displayed = visible;
  const shades = colors();
  const img = $("print");
  const ticket = ++revision;
  const url = imageURL(key, visible, shades);
  const preload = new Image();
  preload.onload = () => {
    if (ticket !== revision) {
      URL.revokeObjectURL(url);
      return;
    }
    img.src = url;
    if (activeURL) URL.revokeObjectURL(activeURL);
    activeURL = url;
    img.alt = animals.get(key).name;
    $("letter").textContent = key;
    $("name").textContent = img.alt;
    document.body.style.setProperty("--accent", shades[1]);
    document.body.style.setProperty("--dark", shades[3]);
  };
  preload.src = url;
  $("counter").textContent = combinations.indexOf(visible) + 1 + " / 15";
  layers.forEach((btn, i) => {
    btn.style.setProperty("--ink", shades[i]);
    btn.setAttribute("aria-pressed", !!(visible & (1 << i)));
    wells[i].value = shades[i];
  });
  document.querySelectorAll("#auto-inks i").forEach((dot, i) => {
    dot.style.background = inks[paletteFor(key)][i];
  });
  for (const btn of $("palettes").children)
    btn.setAttribute("aria-current", btn.textContent === palette);
}
function cancel() {
  clearInterval(sequence);
  sequence = null;
  clearTimeout(held);
  held = null;
}
function update() {
  cancel();
  paint();
}
function choose(k) {
  key = k;
  update();
}
function move(direction) {
  choose(keys[(keys.indexOf(key) + direction + keys.length) % keys.length]);
}
function step(direction) {
  bits = combinations[(combinations.indexOf(bits) + direction + 15) % 15];
  update();
}
$("prev").onclick = () => step(-1);
$("next").onclick = () => step(1);
$("order").onclick = () => {
  if (sequence) {
    update();
    return;
  }
  const passes = layers.map((_, i) => 1 << i).filter((b) => bits & b);
  let visible = 0;
  function impression() {
    visible |= passes.shift();
    paint(visible);
    if (!passes.length) cancel();
  }
  sequence = setInterval(impression, 690);
  impression();
};
["Base", "Contours", "Shadows", "Details"].forEach((name, i) => {
  const button = document.createElement("button");
  const bit = 1 << i;
  button.title = "Pass " + (i + 1) + " · " + name + " · Hold to isolate";
  button.setAttribute("aria-label", "Pass " + (i + 1) + " · " + name);
  button.oncontextmenu = (e) => e.preventDefault();
  let isolated = false;
  button.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (sequence) bits = displayed;
    cancel();
    isolated = false;
    button.setPointerCapture(e.pointerId);
    held = setTimeout(() => {
      isolated = true;
      paint(bit);
    }, 350);
  };
  button.onlostpointercapture = () => {
    clearTimeout(held);
    if (isolated) paint();
  };
  button.onclick = (e) => {
    if (e.detail && isolated) {
      isolated = false;
      return;
    }
    bits = displayed ^ bit || 15;
    update();
  };
  $("layers").append(button);
  layers.push(button);
  const input = document.createElement("input");
  input.type = "color";
  input.setAttribute("aria-label", name + " color");
  input.oninput = () => {
    custom = [...colors()];
    palette = "Custom";
    custom[i] = input.value;
    update();
  };
  wells.push(input);
  $("wells").append(input);
});
for (const name of ["Auto", ...Object.keys(inks)]) {
  const btn = document.createElement("button");
  btn.append(name);
  const strip = document.createElement("span");
  if (name === "Auto") strip.id = "auto-inks";
  for (const color of inks[name] || inks[paletteFor(key)]) {
    const dot = document.createElement("i");
    dot.style.background = color;
    strip.append(dot);
  }
  btn.append(strip);
  btn.onclick = () => {
    palette = name;
    update();
    $("panel").close();
  };
  $("palettes").append(btn);
}
$("save").onclick = () => {
  const link = document.createElement("a");
  link.download = "inky-" + animals.get(key).name.replaceAll(" ", "-") + ".svg";
  link.href = imageURL(key, bits, colors());
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};
function showPanel(id, title) {
  update();
  if (id === "collection") {
    if (!$("collection").children.length)
      for (const k of keys) {
        const btn = document.createElement("button");
        const thumb = new Image();
        thumb.alt = animals.get(k).name;
        thumb.src = imageURL(k, 15, inks[paletteFor(k)]);
        btn.append(thumb, k);
        btn.onclick = () => {
          choose(k);
          $("panel").close();
        };
        $("collection").append(btn);
      }
    for (const btn of $("collection").children)
      btn.setAttribute("aria-current", btn.textContent === key);
  }
  for (const section of ["help", "collection", "picker"])
    $(section).hidden = section !== id;
  document.querySelector("h2").textContent = title;
  $("panel").showModal();
}
$("caption").onclick = $("gallery").onclick = () =>
  showPanel("collection", "All prints");
$("about").onclick = $("hint").onclick = () =>
  showPanel("help", "Playing Inky");
$("colors").onclick = () => showPanel("picker", "Choose inks");
$("close").onclick = () => $("panel").close();
$("panel").onclick = (e) => {
  const rect = $("panel").getBoundingClientRect();
  if (
    e.target === $("panel") &&
    (e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom)
  )
    $("panel").close();
};
let hideControls;
document.addEventListener("pointermove", (e) => {
  if (
    !document.body.classList.contains("immersive") ||
    e.pointerType === "touch"
  )
    return;
  clearTimeout(hideControls);
  document.body.classList.add("show-controls");
  hideControls = setTimeout(
    () => document.body.classList.remove("show-controls"),
    1800
  );
});
async function fullscreen() {
  $("full").blur();
  document.body.classList.remove("show-controls");
  if (document.fullscreenElement) await document.exitFullscreen();
  else if (document.fullscreenEnabled)
    await document.documentElement
      .requestFullscreen()
      .catch(() => document.body.classList.toggle("immersive"));
  else document.body.classList.toggle("immersive");
}
$("full").onclick = fullscreen;
document.addEventListener("fullscreenchange", () =>
  document.body.classList.toggle("immersive", !!document.fullscreenElement)
);
document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
  const k = e.key.toUpperCase();
  if ($("panel").open) {
    if (!$("collection").hidden && animals.has(k)) {
      $("panel").close();
      choose(k);
    }
    return;
  }
  if (
    (e.key === "Enter" || e.key === " ") &&
    e.target.matches("button:focus-visible")
  )
    return;
  if (e.repeat && e.key !== "ArrowRight" && e.key !== "ArrowLeft") {
    e.preventDefault();
    return;
  }
  if (animals.has(k)) choose(k);
  else
    switch (e.key) {
      case "ArrowLeft":
        step(-1);
        break;
      case "ArrowRight":
      case " ":
        step(1);
        break;
      case "ArrowUp":
        move(-1);
        break;
      case "ArrowDown":
        move(1);
        break;
      case "Enter":
        fullscreen();
        break;
      case "Escape":
        document.body.classList.remove("immersive");
        break;
      case "?":
        $("about").click();
        break;
      default:
        return;
    }
  e.preventDefault();
});
let start;
$("stage").onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  start = e;
  $("stage").setPointerCapture(e.pointerId);
};
$("stage").onpointercancel = () => (start = null);
$("stage").onpointerup = (e) => {
  if (!start || start.pointerId !== e.pointerId) return;
  const dx = e.clientX - start.clientX,
    dy = e.clientY - start.clientY;
  start = null;
  if (Math.abs(dy) > Math.max(30, Math.abs(dx))) move(dy < 0 ? 1 : -1);
  else step(dx > 30 ? -1 : 1);
};
paint();
