// Rembobine's media: the app captured and set in the sheet. The cartoon living room is the
// interface, so nothing is redrawn. Rembobine is not deployed: the captures run against a demo
// copy started by hand (see README below), one household named "À deux" following the public
// "Disney Classics" list, on a database of its own so nothing personal shows.
//
//   cd rembobine/backend && PORT=8090 DATABASE_PATH=/tmp/demo.db HOUSEHOLDS="À deux" \
//     SYNC_SCHEDULED=false node --env-file-if-exists=../.env src/server.ts
//   cd rembobine/frontend && API_TARGET=http://localhost:8090 npx vite --port 5180 --strictPort
//   then follow the list (POST /api/lists, PUT /api/households/1/lists/<id>) and POST /api/sync.
//
// The loop draws a tape, shows its sleeve and keeps it on the stool. The room at rest is the
// cover, its poster; the stool's count differs at the end, so the loop closes on a crossfade.
const url = process.env.REMBOBINE_URL ?? "http://localhost:5180/";
const household = { id: 1, name: "À deux" };
// The ratio of the cell a capture fills in a 16:10 frame: with the data row for the cover and the
// loop, without it for the gallery.
const viewport = { width: 1440, height: 793 };
const gallery = { width: 1440, height: 853 };
// A phone held upright, cropped to the ratio of the figure's cell.
const phone = { width: 430, height: 560 };
const data = ["Work in progress, running locally", "1440 × 793"];

// Every tape kept by an earlier capture goes back on the shelf, so each run starts on an empty stool.
const reset = async (page) => {
  const api = new URL(`api/households/${household.id}/`, url);
  const stool = await (await page.request.get(new URL("stool", api).href)).json();
  for (const movie of stool) await page.request.post(new URL(`movies/${movie.tmdbId}/release`, api).href);
};

const open = async (page) => {
  await reset(page);
  await page.evaluate((value) => localStorage.setItem("rembobine.household", JSON.stringify(value)), household);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Tirer une cassette" }).waitFor({ state: "visible", timeout: 60000 });
  // The loader's iris and the camera's glide into the room.
  await page.waitForTimeout(3500);
};

// The fake clock also runs in real time, which would leak into the loop while each frame is
// screenshotted: paused here, it moves only by the renderer's steps.
const pause = async (page) => page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);

// Both clicks stay clear of the crossfade's first 0.6 s, so the loop opens on the room at rest.
const DRAW = 36;
const KEEP = 114;
const ritual = async (page, t) => {
  const frame = Math.round(t * 30);
  if (frame === DRAW) await page.getByRole("button", { name: "Tirer une cassette" }).click();
  if (frame === KEEP) await page.getByRole("button", { name: "On la garde" }).click();
};

export default {
  out: "src/content/projects/rembobine",
  captures: [
    { name: "room", url, viewport, prepare: open },
    {
      name: "sleeve",
      url,
      viewport: gallery,
      prepare: async (page) => {
        await open(page);
        await page.getByRole("button", { name: "Tirer une cassette" }).click();
        await page.waitForTimeout(3000);
      },
    },
    // The room on a phone: the app is laid out for it first.
    { name: "phone", url, viewport: phone, prepare: open },
    {
      name: "draw",
      url,
      viewport,
      prepare: async (page) => {
        await open(page);
        await pause(page);
      },
      loop: { seconds: 7, fps: 30, onFrame: ritual },
    },
  ],
  outputs: [
    { file: "cover.png", src: "captures/room.png", data },
    { file: "sleeve.png", src: "captures/sleeve.png" },
    { file: "phone.png", ratio: "3:4", width: 640, src: "captures/phone.png", data: ["430 × 560"] },
    { file: "preview.mp4", src: "captures/draw.mp4", data, crossfade: 0.6 },
  ],
};
