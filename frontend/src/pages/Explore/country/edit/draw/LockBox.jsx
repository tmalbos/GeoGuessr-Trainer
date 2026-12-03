import { useRef } from "react";
import { MAX_ZOOM, W, unitClamp } from "./view.js";

// Lock = keep the zoom and position on screen right now: the card then opens on that framing.
// Fractions of the map (same as ZoomableRegion), so they don't depend on the screen size.
export function lockView(view, H) {
  return {
    k: Math.round((W / view.w) * 1000) / 1000,
    fx: unitClamp(Math.round(((view.x + view.w / 2) / W) * 10000) / 10000),
    fy: unitClamp(Math.round(((view.y + (view.w * H) / W / 2) / H) * 10000) / 10000),
  };
}

// Drag the border of the locked box to move it, a corner to resize it (width and height are free).
export default function LockBox({ locked, setLocked, onView, proj, view, toSvg }) {
  const lockDrag = useRef(null);
  const lockBox = locked && proj ? (() => {
    const w = W / locked.k;
    const h = proj.H / (locked.kh ?? locked.k);
    return { w, h, x: Math.min(Math.max(locked.fx * W - w / 2, 0), W - w), y: Math.min(Math.max(locked.fy * proj.H - h / 2, 0), proj.H - h) };
  })() : null;
  const lockTo = (x, y, w, h) => {
    const next = {
      k: Math.round((W / w) * 1000) / 1000,
      kh: Math.round((proj.H / h) * 1000) / 1000,
      fx: unitClamp(Math.round(((x + w / 2) / W) * 10000) / 10000),
      fy: unitClamp(Math.round(((y + h / 2) / proj.H) * 10000) / 10000),
    };
    setLocked(next);
    onView?.(next);
  };
  const lockDown = (mode) => (e) => {
    if (e.button) return;
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    lockDrag.current = { mode, p: toSvg(e), box: lockBox };
  };
  const lockMove = (e) => {
    const d = lockDrag.current;
    const p = d && toSvg(e);
    if (!p) return;
    e.stopPropagation();
    const { x, y, w, h } = d.box;
    if (d.mode === "move") {
      lockTo(Math.min(Math.max(x + p[0] - d.p[0], 0), W - w), Math.min(Math.max(y + p[1] - d.p[1], 0), proj.H - h), w, h);
      return;
    }
    const hasX = /[ew]/.test(d.mode); // edge handles only change one axis, corners change both
    const hasY = /[ns]/.test(d.mode);
    const sx = d.mode.includes("e") ? 1 : -1;
    const sy = d.mode.includes("s") ? 1 : -1;
    const ax = sx > 0 ? x : x + w;
    const ay = sy > 0 ? y : y + h;
    const nw = hasX ? Math.min(Math.max(sx * (p[0] - ax), W / MAX_ZOOM), sx > 0 ? W - ax : ax) : w;
    const nh = hasY ? Math.min(Math.max(sy * (p[1] - ay), proj.H / MAX_ZOOM), sy > 0 ? proj.H - ay : ay) : h;
    lockTo(hasX ? (sx > 0 ? ax : ax - nw) : x, hasY ? (sy > 0 ? ay : ay - nh) : y, nw, nh);
  };
  const lockUp = (e) => {
    if (lockDrag.current) e.stopPropagation();
    lockDrag.current = null;
  };

  if (!lockBox) return null;
  return <>
    <rect x={lockBox.x} y={lockBox.y} width={lockBox.w} height={lockBox.h} fill="none" stroke="#ffd04d"
      strokeWidth="2" strokeDasharray="8 5" vectorEffect="non-scaling-stroke" style={{ pointerEvents: "none" }} />
    <rect x={lockBox.x} y={lockBox.y} width={lockBox.w} height={lockBox.h} fill="none" stroke="transparent" strokeWidth="14"
      vectorEffect="non-scaling-stroke" style={{ pointerEvents: "stroke", cursor: "move" }}
      onPointerDown={lockDown("move")} onPointerMove={lockMove} onPointerUp={lockUp} onPointerCancel={lockUp} />
    {[["nw", 0, 0], ["n", 0.5, 0], ["ne", 1, 0], ["e", 1, 0.5], ["se", 1, 1], ["s", 0.5, 1], ["sw", 0, 1], ["w", 0, 0.5]].map(([m, cx, cy]) => <rect key={m}
      x={lockBox.x + cx * lockBox.w - (view.w / W) * 12} y={lockBox.y + cy * lockBox.h - (view.w / W) * 12}
      width={(view.w / W) * 24} height={(view.w / W) * 24} fill="#ffd04d" stroke="#0d1117" strokeWidth="1" vectorEffect="non-scaling-stroke"
      style={{ cursor: { nw: "nwse-resize", se: "nwse-resize", ne: "nesw-resize", sw: "nesw-resize", n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize" }[m] }}
      onPointerDown={lockDown(m)} onPointerMove={lockMove} onPointerUp={lockUp} onPointerCancel={lockUp} />)}
  </>;
}
