// desktop's media: the room captured and set in the sheet. The room's look is the point, so
// nothing is redrawn. The captures run against the desktop repository's dev server (`pnpm dev
// --port 5180` there, or DESKTOP_URL), which draws the same baked room as the live site and
// sends nothing to Umami. Every object is marked as tried, so no glint crosses a capture, and the
// settings panel of the dev build is hidden.
//
// The loop sits at the desk and stands up again, so it ends on the room shot it starts from. The
// body video switches the light: night falls, the VARMBLIXT goes off and on, day comes back.
const url = process.env.DESKTOP_URL ?? "http://localhost:5180/";
// The ratio of the cell a capture fills in a 16:10 frame: with the data row for the cover and the
// loop, without it for the gallery.
const viewport = { width: 1440, height: 793 };
const gallery = { width: 1440, height: 853 };
const data = ["desktop.thibaut-lefrancois.com", "1440 × 793"];
// The body video's 4:3 cell, without the data row. The room is fitted to the height, so it keeps
// its size and only moves left by half the width taken off.
const narrow = { width: 1098, height: 793 };

const quiet = async (page) => {
  await page.context().route(/cloud\.umami\.is/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem(
      "desktop:tried",
      JSON.stringify(["badge", "books", "cabinet", "lamp", "lightbar", "monitor", "records"]),
    );
    localStorage.setItem("desktop:settings-hidden", "1");
    localStorage.setItem("umami.disabled", "1");
  });
};

// The room, once the loader has flown to its corner and the portfolio on the monitor has loaded.
const open = (light) => async (page) => {
  await quiet(page);
  await page.goto(`${url}?light=${light}`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => !document.documentElement.classList.contains("is-loading"), null, {
    timeout: 60000,
  });
  await page.waitForTimeout(3500);
};

// The fake clock also runs in real time, which would leak into the loop while each frame is
// screenshotted: paused here, it moves only by the renderer's steps.
const pause = async (page) => page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);

// Where the monitor and the VARMBLIXT sit in the room shot, at 1440 × 793 and at 1098 × 793.
const MONITOR = { x: 580, y: 312 };
const LAMP = { x: 650 - (viewport.width - narrow.width) / 2, y: 232 };

// Sit at 0.5 s (a 2.2 s glide), read the portfolio, stand at 4.6 s (1.8 s), rest on the room.
const SIT = 15;
const STAND = 138;
const seat = async (page, t) => {
  const frame = Math.round(t * 30);
  if (frame === SIT) await page.mouse.click(MONITOR.x, MONITOR.y);
  if (frame === STAND) await page.keyboard.press("Escape");
};

const NIGHT = 30;
const LAMP_OFF = 78;
const LAMP_ON = 117;
const DAY = 162;
const switches = async (page, t) => {
  const frame = Math.round(t * 30);
  if (frame === NIGHT) await page.getByRole("button", { name: "Night" }).click();
  if (frame === LAMP_OFF || frame === LAMP_ON) await page.mouse.click(LAMP.x, LAMP.y);
  if (frame === DAY) await page.getByRole("button", { name: "Day" }).click();
};

const loop = (prepare) => async (page) => {
  await prepare(page);
  await pause(page);
  // Out of the way of the scene, so no hover lightens an object.
  const { width, height } = page.viewportSize();
  await page.mouse.move(width - 4, height - 4);
};

export default {
  out: "src/content/projects/desktop",
  captures: [
    { name: "day", url: "about:blank", viewport, prepare: open("day") },
    { name: "night", url: "about:blank", viewport: gallery, prepare: open("night") },
    {
      name: "seat",
      url: "about:blank",
      viewport,
      prepare: loop(open("day")),
      loop: { seconds: 7, fps: 30, onFrame: seat },
    },
    {
      name: "light",
      url: "about:blank",
      viewport: narrow,
      prepare: loop(open("day")),
      loop: { seconds: 7, fps: 30, onFrame: switches },
    },
  ],
  outputs: [
    { file: "cover.png", src: "captures/day.png", data },
    { file: "night.png", src: "captures/night.png" },
    { file: "preview.mp4", src: "captures/seat.mp4", data, seconds: 7 },
    // At the text width in the body: 4:3 and no data row, so the room is larger.
    { file: "light.mp4", ratio: "4:3", src: "captures/light.mp4", seconds: 7 },
  ],
};
