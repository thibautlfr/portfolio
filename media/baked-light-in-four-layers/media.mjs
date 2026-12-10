// The figures of the note on desktop's baked light: the real room, captured from the desktop
// repository's dev server (`pnpm dev --port 5180` there, or DESKTOP_URL), and laid out in the
// sheet by scene.js.
//
// Each layer is shown alone by answering the requests for the three other lightmaps with a black
// pixel: the page still adds up its four layers, three of them are empty. The sun layer is shot
// by day (weight 1), the lamp layers at night (weight 1.3), each on its own page ground. The
// glowing parts (the monitor, the strips, the lamp's glass) are drawn unlit by the page, so they
// glow in every shot; only the light they throw is in the layers.
import { fileURLToPath } from "node:url";

const url = process.env.DESKTOP_URL ?? "http://localhost:5180/";
// A square window: the room fills it, as in desktop's own link preview.
const viewport = { width: 900, height: 900 };
const LAYERS = ["sun", "desk", "lightbar", "lamp"];
const BLACK = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==",
  "base64",
);

// The room alone: no taped labels, no settings panel, no glint, nothing sent to Umami.
const ROOM_CSS = ".title, .settings, .back, .loader { display: none !important; }";

const open = (light, only) => async (page) => {
  const context = page.context();
  await context.route(/cloud\.umami\.is/, (route) => route.abort());
  if (only)
    await context.route(/\/bake\/light-(\w+)\.webp/, (route) => {
      const layer = route
        .request()
        .url()
        .match(/light-(\w+)\.webp/)[1];
      if (layer === only) return route.continue();
      return route.fulfill({ body: BLACK, contentType: "image/png" });
    });
  await page.addInitScript(() => {
    localStorage.setItem(
      "desktop:tried",
      JSON.stringify(["badge", "cabinet", "lamp", "lightbar", "monitor", "records"]),
    );
    localStorage.setItem("desktop:settings-hidden", "1");
    localStorage.setItem("umami.disabled", "1");
  });
  await page.goto(`${url}?palette=brique&finish=baked&light=${light}&hints-hold=-3`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(() => !document.documentElement.classList.contains("is-loading"), null, {
    timeout: 60000,
  });
  await page.addStyleTag({ content: ROOM_CSS });
  await page.waitForTimeout(3500);
};

const captures = [
  ...LAYERS.map((layer) => ({
    name: layer,
    url: "about:blank",
    viewport,
    prepare: open(layer === "sun" ? "day" : "night", layer),
  })),
  { name: "day", url: "about:blank", viewport, prepare: open("day") },
  { name: "night", url: "about:blank", viewport, prepare: open("night") },
];

const file = (name) => fileURLToPath(new URL(`./captures/${name}.png`, import.meta.url));
const shots = Object.fromEntries(captures.map(({ name }) => [name, file(name)]));

export default {
  out: "src/content/notes/baked-light-in-four-layers",
  scene: "/media/baked-light-in-four-layers/scene.js",
  captures,
  outputs: [
    { file: "layers.png", width: 720, ratio: "4:5", params: { shot: "layers", ...shots }, time: 0 },
    { file: "day-night.png", width: 720, ratio: "16:10", params: { shot: "sum", ...shots }, time: 0 },
  ],
};
