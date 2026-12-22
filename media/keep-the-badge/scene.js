// One forthebadge.com address after each of the three replacements the tool offers: the badge a
// reader sees, and the address the migration module writes for it.
// Parameters: `hosted`, `copied` and `shields` (the addresses), `kept` and `similar` (captures of
// the badge served by Keep the Badge and by Shields.io).

function element(tag, className, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of [children].flat()) node.append(child);
  return node;
}

// The height of the badges in CSS px: 35 and 28 units at the same scale.
const SCALE = 1.1;

export default async function setup(kit) {
  const param = (name) => {
    const value = kit.params.get(name);
    if (!value) throw new Error(`keep-the-badge: no ${name} parameter`);
    return value;
  };

  const rows = [
    { title: "From Keep the Badge", address: param("hosted"), src: param("kept"), height: 35 },
    { title: "Saved in the repository", address: param("copied"), src: param("kept"), height: 35 },
    { title: "From Shields.io", address: param("shields"), src: param("similar"), height: 28 },
  ];

  const sheet = element("div", "kit-sheet");
  sheet.style.gridTemplateColumns = "44% 1fr";
  sheet.style.gridTemplateRows = "repeat(3, minmax(0, 1fr))";

  const loading = [];
  for (const { title, address, src, height } of rows) {
    const image = document.createElement("img");
    image.style.blockSize = `${height * SCALE}px`;
    loading.push(new Promise((done, fail) => Object.assign(image, { onload: done, onerror: fail })));
    image.src = src;
    const picture = element("div", "kit-cell", image);
    picture.style.display = "grid";
    picture.style.placeItems = "center";
    picture.style.padding = "0";

    // An address breaks after a slash or before its query, never inside its host.
    const parts = address.split(/(?<=[^/:]\/)|(?=\?)/).flatMap((part) => [part, element("wbr")]);
    const written = element("p", "kit-data", parts);
    const heading = element("p", "kit-title", title);
    heading.style.fontSize = "var(--font-size-step-1)";
    const text = element("div", "kit-cell", [heading, written]);
    text.style.display = "grid";
    text.style.gap = "var(--space-2)";
    text.style.alignContent = "center";
    for (const line of [heading, written]) line.style.margin = "0";
    sheet.append(picture, text);
  }
  kit.layer.append(element("div", "kit-page", sheet));
  await Promise.all(loading);
  return {
    duration: 0,
    frame() {
      // A still: the sheet above is the whole picture.
    },
  };
}
