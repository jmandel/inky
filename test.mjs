import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { once } from "node:events";

const mime = {
  woff2: "font/woff2",
  js: "text/javascript",
  svg: "image/svg+xml",
  html: "text/html",
  css: "text/css",
};
const server = createServer(async (req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  try {
    if (
      file !== "type/bricolage.woff2" &&
      !/^[a-z]+\.(js|css|html|svg)$/.test(file)
    )
      throw Error();
    const data = await readFile(new URL("./" + file, import.meta.url));
    res.writeHead(200, { "Content-Type": mime[file.split(".")[1]] });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("http://127.0.0.1:" + server.address().port + "/");
  await page.waitForSelector("#letter:not(:empty)");
  assert(
    await page.evaluate(() =>
      [...document.fonts].some(
        (f) => f.family.includes("Bricolage Grotesque") && f.status === "loaded"
      )
    )
  );
  const tested = await page.evaluate(async () => {
    const { keys, inks, imageURL } = await import("./blocks.js");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 100;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let checked = 0;
    const failures = [];
    for (const k of keys) {
      const samples = new Set();
      for (let bits = 1; bits <= 15; bits++) {
        const url = imageURL(k, bits, inks.Honey),
          im = new Image();
        im.src = url;
        await im.decode();
        ctx.clearRect(0, 0, 100, 100);
        ctx.drawImage(im, 0, 0, 100, 100);
        const pixels = new Uint32Array(
          ctx.getImageData(0, 0, 100, 100).data.buffer
        );
        if (!pixels.some((v) => v)) failures.push(k + " blank " + bits);
        // Count connected silhouettes in the final pass, ignoring small ink flecks.
        if (bits === 8 && (k === "7" || k === "9")) {
          const ink = pixels.map((value) => (value >>> 24 > 80 ? 1 : 0));
          let shapes = 0;
          for (let i = 0; i < ink.length; i++) {
            if (!ink[i]) continue;
            let size = 0;
            const stack = [i];
            while (stack.length) {
              const j = stack.pop();
              if (!ink[j]) continue;
              ink[j] = 0;
              size++;
              for (const d of [-101, -100, -99, -1, 1, 99, 100, 101])
                if (ink[j + d]) stack.push(j + d);
            }
            if (size >= 6) shapes++;
          }
          if (shapes !== (k === "7" ? 7 : 18))
            failures.push(k + " final pass has " + shapes + " shapes");
        }
        samples.add(
          pixels.reduce((sum, pixel) => (sum + pixel) % 2147483647, 0)
        );
        checked++;
        URL.revokeObjectURL(url);
      }
      if (samples.size !== 15) failures.push(k + " only " + samples.size);
    }
    return { checked, failures };
  });
  assert.deepEqual(tested, { checked: 540, failures: [] });
  const combos = new Set();
  for (let i = 0; i < 15; i++) {
    combos.add(
      await page
        .locator("#layers button")
        .evaluateAll((items) =>
          items.map((x) => x.getAttribute("aria-pressed")).join("")
        )
    );
    await page.keyboard.press("Space");
  }
  assert.equal(combos.size, 15);
  await page.keyboard.press("Space");
  for (const key of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") {
    await page.keyboard.press(key.toLowerCase());
    assert(
      await page.evaluate(() => {
        const auto = [...document.querySelectorAll("#auto-inks i")].map(
          (i) => i.style.backgroundColor
        );
        const swatches = [...document.querySelectorAll("#layers button")].map(
          (i) => getComputedStyle(i).getPropertyValue("--ink").trim()
        );
        const probe = document.createElement("span");
        return (
          auto.length === 4 &&
          auto.every((value, i) => {
            probe.style.backgroundColor = swatches[i];
            return value === probe.style.backgroundColor;
          })
        );
      })
    );
    await page.waitForFunction(
      (k) => document.getElementById("letter").textContent === k,
      key
    );
    if (/^[A-Z]$/.test(key)) {
      const caption = await page.locator("#caption").textContent();
      const animal = await page.locator("#print").getAttribute("alt");
      assert.equal(caption.trim(), animal.toUpperCase());
      assert(
        await page.evaluate(() => {
          const letter = getComputedStyle(document.getElementById("letter"));
          const name = getComputedStyle(document.getElementById("name"));
          const ink = getComputedStyle(
            document.querySelector("#layers button:nth-child(3)")
          )
            .getPropertyValue("--ink")
            .trim();
          return (
            name.opacity === "0.9" &&
            letter.opacity === "1" &&
            name.color === letter.color &&
            letter.getPropertyValue("--ink").trim() === ink
          );
        })
      );
    }
    assert.equal(await page.locator("#layers [aria-pressed=true]").count(), 3);
  }
  const expectPrint = async (key) => {
    await page.waitForFunction(
      (k) => document.getElementById("letter").textContent === k,
      key,
      { timeout: 3000 }
    );
    assert.deepEqual(
      await page
        .locator("#layers button")
        .evaluateAll((buttons) =>
          buttons.map((b) => b.getAttribute("aria-pressed"))
        ),
      ["true", "true", "false", "true"]
    );
  };
  await page.click("#next");
  await expectPrint("A");
  await page.keyboard.press("ArrowRight");
  await expectPrint("B");
  await page.click("#prev");
  await expectPrint("A");
  await page.keyboard.press("ArrowLeft");
  await expectPrint("9");
  await page.click("#gallery");
  assert.equal(await page.locator("#collection button").count(), 36);
  await page.keyboard.press("Escape");
  await page.click("#colors");
  await page.getByText("Lagoon", { exact: true }).click();
  await page.click("#full");
  await page.waitForSelector("body.immersive");
  // The swatches should still be usable after the fullscreen chrome fades.
  await page.mouse.move(500, 400);
  await page.waitForTimeout(2100);
  assert(
    await page.evaluate(() =>
      [...document.querySelectorAll("#layers button")].every((btn) => {
        const r = btn.getBoundingClientRect();
        return (
          btn.checkVisibility({ checkOpacity: true }) &&
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) ===
            btn
        );
      })
    )
  );
  const mask = () =>
    page
      .locator("#layers button")
      .evaluateAll((btns) =>
        btns
          .map((btn) =>
            btn.getAttribute("aria-pressed") === "true" ? "1" : "0"
          )
          .join("")
      );
  assert.equal(await mask(), "1101");
  await page.click("#layers button:nth-child(3)");
  assert.equal(await mask(), "1111");
  await page.click("#stage");
  assert.equal(await mask(), "1101");
  await page.keyboard.press("ArrowLeft");
  await expectPrint("8");
  await page.click("#layers button:nth-child(3)");
  assert.equal(await mask(), "1111");
  await page.mouse.move(540, 350);
  await page.mouse.down();
  await page.mouse.move(440, 350);
  await page.mouse.up();
  assert.equal(await mask(), "1101");
  await page.hover("#layers button:first-child");
  await page.mouse.down();
  await page.waitForTimeout(450);
  assert.equal(await mask(), "1000");
  await page.mouse.up();
  assert.equal(await mask(), "1101");
  await page.evaluate(() => document.exitFullscreen());
  const levels = await page.evaluate(async () => {
    const { carveMap } = await import("./relief.js");
    const { keys } = await import("./blocks.js");
    const results = [];
    for (const key of keys)
      results.push([key, new Set(await carveMap(key)).size]);
    return results;
  });
  for (const [key, count] of levels)
    assert.equal(count, 5, "Carved levels for " + key);

  await page.click("#behind");
  await page.waitForSelector("#wood:visible");
  const proof = page.locator("#proof-label");
  const block = page.locator("#wood");
  await page.waitForFunction(() => document.getElementById("wood").width > 300);
  const before = await block.screenshot();
  const box = await block.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.6);
  await page.mouse.up();
  await page.waitForTimeout(200);
  assert(!before.equals(await block.screenshot()), "Dragging turns the block");
  await page.keyboard.press("w");
  await page.waitForSelector("#wood:visible");
  assert.match(await proof.textContent(), /whale · 2 of 4/);
  for (const value of [50, 250, 290, 225, 350]) {
    const pass = Math.ceil(value / 100);
    await page.locator("#cut").evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event("input"));
    }, value);
    assert.equal(
      await page.textContent("#pass-label"),
      "Printing pass " + pass
    );
    assert.equal(await proof.textContent(), "whale · " + pass + " of 4");
    const sheets = page.locator("#proof img:visible");
    assert.equal(await sheets.count(), Math.min(pass, 2));
    assert.equal(
      await sheets.last().evaluate((el) => el.style.clipPath),
      "inset(0px " + (100 - (value % 100)) + "% 0px 0px)"
    );
    if (pass > 1)
      assert.equal(
        await sheets.first().evaluate((el) => el.style.clipPath),
        "none"
      );
  }
  for (let i = 0; i <= 4; i++) {
    await page.locator("#stops button").nth(i).click();
    assert.equal(await proof.textContent(), "whale · " + i + " of 4");
    assert.equal(await page.locator("#proof img:visible").count(), i ? 1 : 0);
  }
  await page.keyboard.press("Escape");
  await page.waitForSelector("#workshop", { state: "hidden" });
  assert.equal(await mask(), "1101");
  for (const [width, height] of [
    [300, 565],
    [320, 640],
    [360, 700],
    [393, 850],
    [390, 844],
    [768, 768],
    [820, 1024],
    [1024, 768],
    [1440, 900],
    [840, 395],
  ]) {
    await page.setViewportSize({ width, height });
    for (const k of ["A", "J", "X", "Y", "8"]) {
      await page.keyboard.press(k.toLowerCase());
      await page.waitForFunction(
        (letter) => document.getElementById("letter").textContent === letter,
        k
      );
      const fits = await page.evaluate(() => {
        const caption = document
          .getElementById("caption")
          .getBoundingClientRect();
        const suffix = document.getElementById("name").getBoundingClientRect();
        const initial = document
          .getElementById("letter")
          .getBoundingClientRect();
        return (
          initial.left >= caption.left - 2 &&
          suffix.right <= caption.right + 2 &&
          caption.left >= 0 &&
          caption.right <= innerWidth
        );
      });
      assert(fits, "Caption " + k + " at " + width + "×" + height);
    }
    const result = await page.evaluate(() => {
      const center = (selector) => {
        const { left, right } = document
          .querySelector(selector)
          .getBoundingClientRect();
        return Math.abs(left + right - innerWidth) < 1;
      };
      return (
        document.body.scrollWidth <= innerWidth &&
        document.body.scrollHeight <= innerHeight &&
        center("#layers") &&
        center("#controls") &&
        (innerWidth > innerHeight ||
          (center("#stage") && center("#caption"))) &&
        document.querySelectorAll("footer button").length === 6
      );
    });
    await page.click("#behind");
    assert(
      await page
        .locator("#workshop")
        .evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth &&
            el.scrollHeight <= el.clientHeight
        ),
      "Workshop at " + width + "×" + height
    );
    await page.click("#exit-studio");
    assert(result, "Layout at " + width + "×" + height);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Verified 540 distinct-per-character renders, 36 carved blocks, workshop controls, keyboard controls, gallery, palette, fullscreen, and ten viewport sizes."
  );
} finally {
  server.close();
  await browser.close();
}
