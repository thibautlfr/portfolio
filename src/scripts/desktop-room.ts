// The desktop room (desktop.thibaut-lefrancois.com) shows this site live on its monitor, in an
// iframe. Visited directly, nothing here binds. The router keeps one document, so one listener
// serves every page.
const room = "https://desktop.thibaut-lefrancois.com";

if (window.top !== window) {
  // Once the visitor clicks into the frame, the keys they type reach this document and never the
  // room, so Escape could no longer stand them up: the frame forwards it. An Escape that closes the
  // image viewer stays here, so the next one stands up.
  addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (document.querySelector("dialog[open]")) return;
    parent.postMessage("desktop:stand", room);
  });

  // The room loads the frame with itself, whether the visitor sits at the desk or not. Umami holds
  // what it sends (`data-before-send` on its tag) until the room says the visitor sat down, so the
  // visit counts only when the page is seen. It keeps the room as its referrer.
  let sit: (() => void) | undefined;
  const seated = new Promise<void>((resolve) => (sit = resolve));
  addEventListener("message", (event) => {
    if (event.origin === room && event.data === "desktop:seated") sit?.();
  });
  Object.assign(window, { umamiBeforeSend: (_type: string, payload: unknown) => seated.then(() => payload) });
}
