// Keep the Badge's media. The cover is the live site's first screen, set in the sheet. The body
// figure shows the three replacements the tool offers for one address, with the badges those
// addresses serve.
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
const capture = (name) => join(import.meta.dirname, `captures/${name}.png`);

export default {
  out: "src/content/projects/keep-the-badge",
  scene: "/media/keep-the-badge/scene.js",
  captures: [
    { name: "home", url: `${host}/`, viewport },
    // The two badges at their own sizes.
    { name: "kept", url: hosted, viewport: { width: 231, height: 35 }, scale: 6 },
    { name: "shields", url: shields, viewport: { width: 173, height: 28 }, scale: 6 },
  ],
  outputs: [
    { file: "cover.png", src: "captures/home.png", data: [new URL(host).host, "1440 × 793"] },
    {
      file: "replacements.png",
      width: 720,
      ratio: "16:10",
      params: { hosted, copied, shields, kept: capture("kept"), similar: capture("shields") },
      time: 0,
    },
  ],
};
