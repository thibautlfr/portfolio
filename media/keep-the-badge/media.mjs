// Keep the Badge's media. The cover is the live site's first screen, set in the sheet. The body
// figure shows the three replacements the tool offers for one address, with the badges those
// addresses serve. The loop fixes the site's example README, from the first screen to the badges
// repaired and the new text; it closes on a crossfade, since the tool ends filled in.
import { join } from "node:path";

const host = "https://badges.thibaut-lefrancois.com";
// What the project's migrate() (src/core/migrate.ts) returns in each mode for
// https://forthebadge.com/images/badges/made-with-python.svg. Written here because /media-kit/
// loads every recipe, so none can depend on another repository being there.
const hosted = `${host}/images/badges/made-with-python.svg`;
const copied = ".github/badges/made-with-python.svg";
const shields = "https://img.shields.io/badge/made%20with-Python-c1282d?style=for-the-badge&labelColor=ef4041";

// The ratio of the cell a capture fills in a 16:10 frame, with the data row.
const viewport = { width: 1440, height: 793 };
const data = [new URL(host).host, "1440 × 793"];

// The loop, in seconds: down to the tool, the example loaded, then the fixed text opened and shown.
// Everything stays clear of the crossfade's first 0.6 s, so it opens on the cover, its poster.
const FPS = 30;
const STEPS = { tool: 0.9, example: 2.1, open: 3.6 };
const MOVE = 1;
const prepare = async (page) => {
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await page.evaluate(() => {
    const top = () => document.querySelector("#tool").getBoundingClientRect().top + window.scrollY;
    window.places = {
      tool: top,
      // The end of the tool on the last line of the screen.
      text: () => top() + document.querySelector("#tool").offsetHeight - window.innerHeight,
    };
  });
};
const fix = async (page, t) => {
  const frame = Math.round(t * FPS);
  if (frame === Math.round(STEPS.example * FPS)) {
    await page.locator("#try").click();
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll("#found img")];
      return images.length > 0 && images.every((image) => image.complete && image.naturalWidth > 0);
    });
  }
  if (frame === Math.round(STEPS.open * FPS)) await page.locator("#ready details summary").click();
  const eased = (start) => {
    const x = Math.min(1, Math.max(0, (t - start) / MOVE));
    return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  };
  await page.evaluate(
    ([tool, text]) => {
      const y = window.places.tool() * tool;
      window.scrollTo(0, y + (window.places.text() - y) * text);
    },
    [eased(STEPS.tool), eased(STEPS.open)],
  );
};

const capture = (name) => join(import.meta.dirname, `captures/${name}.png`);

export default {
  out: "src/content/projects/keep-the-badge",
  scene: "/media/keep-the-badge/scene.js",
  captures: [
    { name: "home", url: `${host}/`, viewport },
    { name: "fix", url: `${host}/`, viewport, prepare, loop: { seconds: 7, fps: FPS, onFrame: fix } },
    // The two badges at their own sizes.
    { name: "kept", url: hosted, viewport: { width: 231, height: 35 }, scale: 6 },
    { name: "shields", url: shields, viewport: { width: 173, height: 28 }, scale: 6 },
  ],
  outputs: [
    { file: "cover.png", src: "captures/home.png", data },
    { file: "preview.mp4", src: "captures/fix.mp4", data, crossfade: 0.6 },
    {
      file: "replacements.png",
      width: 720,
      ratio: "16:10",
      params: { hosted, copied, shields, kept: capture("kept"), similar: capture("shields") },
      time: 0,
    },
  ],
};
