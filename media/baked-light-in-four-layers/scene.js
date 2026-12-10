// The figures of the note on desktop's baked light, set as sheets of the site around captures of
// the real room (media.mjs). Nothing is drawn on the canvas. Shots (`shot` of /media-kit/):
//   layers  the four lightmaps, each alone in the room, under its file name and its weight.
//   sum     the same four added up, by day and at night, under the weights of each.
// The captures come in as parameters named after them (sun, desk, lightbar, lamp, day, night).

function element(tag, className, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of [children].flat()) node.append(child);
  return node;
}

async function picture(src) {
  const image = element("img", "kit-picture");
  image.src = src;
  image.alt = "";
  await image.decode();
  return image;
}

const still = {
  duration: 1,
  frame() {
    return undefined;
  },
};

async function grid(kit, items, columns) {
  const images = await Promise.all(items.map((item) => picture(kit.params.get(item.capture))));
  const cell = (item, i) =>
    element("div", "kit-cell kit-specimen", [
      images[i],
      element("p", "kit-data", item.title),
      element("p", "kit-label", item.note),
    ]);
  const rows = [];
  for (let i = 0; i < items.length; i += columns)
    rows.push(
      element(
        "div",
        "kit-row",
        items.slice(i, i + columns).map((item, j) => cell(item, i + j)),
      ),
    );
  kit.layer.append(element("div", "kit-page", element("div", "kit-sheet", rows)));
  return still;
}

// The weights of src/light/light.ts in the desktop repository.
const layersShot = (kit) =>
  grid(
    kit,
    [
      { capture: "sun", title: "light-sun.webp", note: "Sun, fill and sky. × 1 by day" },
      { capture: "desk", title: "light-desk.webp", note: "Monitor, strips, picture lights. × 1.3 at night" },
      { capture: "lightbar", title: "light-lightbar.webp", note: "The lightbar. × 1.3 at night" },
      { capture: "lamp", title: "light-lamp.webp", note: "The VARMBLIXT. × 1.3 at night" },
    ],
    2,
  );

const sumShot = (kit) =>
  grid(
    kit,
    [
      { capture: "day", title: "Day", note: "sun × 1, lamps × 0.3" },
      { capture: "night", title: "Night", note: "sun × 0.2 tinted #5068b4, lamps × 1.3" },
    ],
    2,
  );

const shots = { layers: layersShot, sum: sumShot };

export default function setup(kit) {
  const shot = shots[kit.params.get("shot") ?? "layers"];
  if (!shot) throw new Error(`baked light note scene: unknown shot ${kit.params.get("shot")}`);
  return shot(kit);
}
