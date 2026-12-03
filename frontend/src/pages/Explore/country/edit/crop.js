// The crop box maths of the clue image editor: the handles, what a press grabs, and how a drag moves it.

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Crop box handles: [id, x, y, cursor]
export const HANDLES = [
  ["nw", 0, 0, "nwse-resize"], ["n", 0.5, 0, "ns-resize"], ["ne", 1, 0, "nesw-resize"], ["e", 1, 0.5, "ew-resize"],
  ["se", 1, 1, "nwse-resize"], ["s", 0.5, 1, "ns-resize"], ["sw", 0, 1, "nesw-resize"], ["w", 0, 0.5, "ew-resize"],
];

// A press this many pixels from a side (or corner) of the crop box resizes it; anything further
// inside moves the whole box. Wide enough that the edges are easy to grab, on the handles or not.
const EDGE_PX = 12;

/** Which drag starts at (px, py) — pixels inside the crop area. "w"/"e"/"n"/"s" (or two of them for a
 *  corner) resize, "move" moves the box, "" does nothing. */
export function hitKind(s, px, py, w, h) {
  const l = s.x * w, r = (s.x + s.w) * w, t = s.y * h, b = (s.y + s.h) * h;
  const inX = px >= l - EDGE_PX && px <= r + EDGE_PX;
  const inY = py >= t - EDGE_PX && py <= b + EDGE_PX;
  const kx = !inY ? "" : px <= l + EDGE_PX ? "w" : px >= r - EDGE_PX ? "e" : "";
  const ky = !inX ? "" : py <= t + EDGE_PX ? "n" : py >= b - EDGE_PX ? "s" : "";
  return kx + ky || (inX && inY ? "move" : "");
}

export const cursorOf = (k) =>
  k === "move" ? "move"
    : k.length === 2 ? (k === "wn" || k === "es" ? "nwse-resize" : "nesw-resize")
      : k === "n" || k === "s" ? "ns-resize" : k ? "ew-resize" : "";

/** s = start rect in fractions (0..1) of the image; dx, dy = pointer movement in the same fractions. */
export function dragCrop(kind, s, dx, dy, min) {
  if (kind === "move") return { ...s, x: clamp(s.x + dx, 0, 1 - s.w), y: clamp(s.y + dy, 0, 1 - s.h) };
  let x0 = s.x, y0 = s.y, x1 = s.x + s.w, y1 = s.y + s.h;
  if (kind.includes("w")) x0 = clamp(x0 + dx, 0, x1 - min.w);
  if (kind.includes("e")) x1 = clamp(x1 + dx, x0 + min.w, 1);
  if (kind.includes("n")) y0 = clamp(y0 + dy, 0, y1 - min.h);
  if (kind.includes("s")) y1 = clamp(y1 + dy, y0 + min.h, 1);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
