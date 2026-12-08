// The desktop room (desktop.thibaut-lefrancois.com) shows this site live on its monitor, in an
// iframe. Once the visitor clicks into the frame, the keys they type reach this document and
// never the room, so Escape could no longer stand them up: the frame forwards it. An Escape that
// closes the image viewer stays here, so the next one stands up. Visited directly, nothing binds.
// The router keeps one document, so one listener serves every page.
const room = "https://desktop.thibaut-lefrancois.com";

if (window.top !== window) {
  addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (document.querySelector("dialog[open]")) return;
    parent.postMessage("desktop:stand", room);
  });
}
