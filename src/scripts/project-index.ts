// The list of projects (ProjectIndex): the cover of the project pointed at follows the cursor in
// one frame, which slides to the next cover as the cursor changes row, and its preview plays.
// From the keyboard, and under reduced motion, the frame sits still against the row instead.
// The frame only exists with a mouse on a wide screen (CSS); it stops as soon as it has caught up.

/** Share of the remaining distance covered per 60 Hz frame: a short trail, not a lag. */
const FOLLOW = 0.18;
const FRAME = 1000 / 60;
/** Against a row, the frame's centre: this far across the list, clear of the names. */
const RESTING_X = 0.72;
/** The frame's centre sits this share of its width to the right of the cursor, so the frame
    starts just past it and leaves the name readable. */
const CURSOR_OFFSET = 0.55;

const bindProjectIndex = () => {
  const list = document.querySelector<HTMLElement>("[data-project-index]");
  const reel = list?.querySelector<HTMLElement>("[data-project-reel]");
  if (!list || !reel) return;

  const entries = [...list.querySelectorAll<HTMLElement>("[data-project-entry]")];
  const videos = [...reel.querySelectorAll<HTMLElement>("[data-project-frame]")].map((frame) =>
    frame.querySelector("video"),
  );
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const position = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let active = -1;
  let frame = 0;
  let last = 0;

  const place = () => {
    reel.style.setProperty("--reel-x", `${position.x.toFixed(1)}px`);
    reel.style.setProperty("--reel-y", `${position.y.toFixed(1)}px`);
  };

  const follow = (now: number) => {
    const share = 1 - (1 - FOLLOW) ** (Math.min(now - last, 100) / FRAME);
    last = now;
    position.x += (target.x - position.x) * share;
    position.y += (target.y - position.y) * share;
    const arrived = Math.hypot(target.x - position.x, target.y - position.y) < 0.5;
    if (arrived) Object.assign(position, target);
    place();
    frame = arrived ? 0 : requestAnimationFrame(follow);
  };

  const moveTo = (x: number, y: number) => {
    const half = reel.offsetWidth / 2;
    target.x = Math.max(half, Math.min(x, list.clientWidth - half));
    target.y = y;
    if (still.matches || !reel.hasAttribute("data-active")) {
      Object.assign(position, target);
      place();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(follow);
    }
  };

  // Under the row, or over it near the end of the list: the row's own facts stay in sight.
  const moveAgainst = (entry: HTMLElement) => {
    const half = reel.offsetHeight / 2;
    const below = entry.offsetTop + entry.offsetHeight + half;
    const fits = below + half <= list.clientHeight;
    moveTo(list.clientWidth * RESTING_X, fits ? below : entry.offsetTop - half);
  };

  const moveToCursor = (event: PointerEvent) => {
    const box = list.getBoundingClientRect();
    moveTo(event.clientX - box.left + reel.offsetWidth * CURSOR_OFFSET, event.clientY - box.top);
  };

  const stop = (index: number) => {
    const video = videos[index];
    video?.pause();
    video?.classList.remove("is-playing");
  };

  const show = (index: number) => {
    if (index === active) return;
    stop(active);
    active = index;
    reel.style.setProperty("--reel-index", String(index));
    // The first cover is set in the frame before it shows: only the next ones slide in.
    void reel.offsetWidth;
    reel.setAttribute("data-active", "");
    const video = videos[index];
    if (!video || still.matches || !reel.offsetWidth) return;
    video.preload = "auto";
    video.currentTime = 0;
    void video.play().catch(() => undefined);
  };

  const hide = () => {
    stop(active);
    active = -1;
    reel.removeAttribute("data-active");
    cancelAnimationFrame(frame);
    frame = 0;
  };

  entries.forEach((entry, index) => {
    entry.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      if (still.matches) moveAgainst(entry);
      else moveToCursor(event);
      show(index);
    });
    entry.addEventListener("focusin", (event) => {
      if (!(event.target instanceof Element) || !event.target.matches(":focus-visible")) return;
      moveAgainst(entry);
      show(index);
    });
    entry.addEventListener("focusout", hide);
  });
  list.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse" && !still.matches && active >= 0) moveToCursor(event);
  });
  list.addEventListener("pointerleave", hide);
};

// A module runs once: the list swapped in by a later navigation is bound after the swap.
bindProjectIndex();
document.addEventListener("astro:after-swap", bindProjectIndex);
