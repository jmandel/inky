import { openWorkshop } from "./workshop.js";
import { animals } from "./art.js";
import { keys, inks, paletteFor, imageURL } from "./blocks.js";
// Fit the actual lettering, including kerning, instead of counting characters.
const ruler = document.createElement("canvas").getContext("2d");
const typeReady = document.fonts.load('100px "Bricolage Grotesque"');
// Pair adjustments across the two sizes, in units of the initial's em.
const spacing = {
  YA: -0.08,
  TI: -0.028,
  FO: -0.015,
  PA: -0.04,
  "X-": -0.03,
  VU: -0.015,
  WH: -0.012,
};
const smallCap = 0.83;
function measureWord(key, rest) {
  ruler.font = '730 100px "Bricolage Grotesque", sans-serif';
  const initial = ruler.measureText(key).width;
  ruler.font = `590 ${smallCap * 100}px "Bricolage Grotesque", sans-serif`;
  return (initial + ruler.measureText(rest).width) / 100;
}
const $ = (id) => document.getElementById(id);
const combinations = [15, 11, 9, 1, 3, 7, 5, 13, 12, 4, 6, 2, 10, 14, 8];
let key = "B",
  bits = 15,
  palette = "Auto",
  custom,
  held,
  activeURL,
  revision = 0;
const colors = () =>
  palette === "Custom"
    ? custom
    : inks[palette === "Auto" ? paletteFor(key) : palette];
// Prefer the third ink. A custom palette may put a very light color there.
function captionInk(shades) {
  function lightness(hex) {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map((c) => {
        const v = parseInt(c, 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  return (
    [shades[2], shades[3], shades[1], shades[0]].find(
      (c) => lightness(c) < 0.21
    ) ?? "#354050"
  );
}
const wells = [],
  layers = [];
function paint(visible = bits) {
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
    const { name, description } = animals.get(key);
    const animal = /^[A-Z]$/.test(key);
    img.alt = description || name;
    $("caption").classList.toggle("word", animal);

    $("caption").setAttribute("aria-label", name + " · Open print gallery");
    $("letter").textContent = key;
    $("name").textContent = animal ? name.slice(1).toUpperCase() : name;
    if (animal) {
      const gap = spacing[name.slice(0, 2).toUpperCase()] ?? 0;
      $("letter").style.marginRight = gap + "em";
      $("caption").style.setProperty(
        "--measure",
        measureWord(key, $("name").textContent) + gap
      );
    } else $("letter").style.removeProperty("margin-right");
    $("caption").style.setProperty("--ink", captionInk(shades));
  };
  preload.src = url;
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
function update() {
  clearTimeout(held);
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
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
["Base", "Contours", "Shadows", "Details"].forEach((name, i) => {
  const button = document.createElement("button");
  const bit = 1 << i;
  button.title = "Pass " + (i + 1) + " · " + name + " · Hold to isolate";
  button.setAttribute("aria-label", "Pass " + (i + 1) + " · " + name);
  button.oncontextmenu = (e) => e.preventDefault();
  let isolated = false;
  button.onpointerdown = (e) => {
    if (e.button !== 0) return;
    clearTimeout(held);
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
    bits = bits ^ bit || 15;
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
        thumb.alt = animals.get(k).description || animals.get(k).name;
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
$("about").onclick = () => showPanel("help", "Playing Inky");
$("behind").onclick = () => {
  update();
  openWorkshop(key, colors(), (k) => {
    choose(k);
    return colors();
  });
};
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
  if ($("workshop").open) return;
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
      case " ":
        step(1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        move(-1);
        break;
      case "ArrowRight":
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
$("caption").style.setProperty("--small-cap", smallCap + "em");
typeReady.then(update, update);
