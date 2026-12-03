import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import RegionPreview from "./RegionPreview.jsx";

const MAX_K = 64;
const WHEEL_SPEED = 0.002; // zoom per wheel pixel (one mouse notch is about 1.2x)
const BLOCK_MS = 400; // the wheel only zooms a map once the page has been still for this long

// When the page last scrolled. Every wheel turn that is not used to zoom a map scrolls the page, so it counts too
// (even when the page can't move any further). A map that is zooming marks its own wheel events as handled.
let lastScroll = 0;
if (typeof document !== "undefined") {
  document.addEventListener("scroll", () => { lastScroll = performance.now(); }, { capture: true, passive: true });
  document.addEventListener("wheel", (e) => { if (!e.defaultPrevented) lastScroll = performance.now(); }, { passive: true });
}

// Keeps a zoom window ({ k, kh, fx, fy }) inside the locked window, or inside the map when nothing is locked.
// The locked window is the containment box: neither the wheel nor a drag can bring the view outside it.
function contain(z, lock) {
  const lk = lock?.k ?? 1;
  const lkh = lock?.kh ?? lk;
  const fit = (v, c, l, k) => {
    const mid = Math.min(1 - 0.5 / l, Math.max(0.5 / l, c)); // the lock window is itself kept inside the map
    const room = Math.max(0, 0.5 / l - 0.5 / k); // how far the centre may move while the window stays inside it
    return Math.min(mid + room, Math.max(mid - room, v));
  };
  return { ...z, fx: fit(z.fx, lock?.fx ?? 0.5, lk, z.k), fy: fit(z.fy, lock?.fy ?? 0.5, lkh, z.kh ?? z.k) };
}

/** RegionPreview with mouse-wheel zoom and drag-to-pan (once zoomed in). Same props as RegionPreview.
 *  The wheel zooms around the cursor, but only when the page has not scrolled for BLOCK_MS: while the user is
 *  scrolling down the list, a map passing under the cursor never grabs the wheel. At the minimum / maximum zoom
 *  the wheel goes back to scrolling the page.
 *  The zoom is a window of 1/k of the map centred on (fx, fy), both as fractions of the map.
 *  `initial` = the window it starts on (a clue's locked view); without it, the whole map.
 *  `lock` = a locked view: its window is the furthest the map zooms out (zooming in further is free). */
export default function ZoomableRegion({ initial, lock, ...props }) {
  const [zoom, setZoom] = useState(initial ?? { k: 1, fx: 0.5, fy: 0.5 });
  const pan = useRef({ drag: null, moved: false });
  const box = useRef(null);
  const lastZoom = useRef(0); // when this map last zoomed, or tried to (a swallowed wheel turn at the limit counts)
  const zoomRef = useRef(zoom);
  const lockRef = useRef(lock);
  zoomRef.current = zoom;
  lockRef.current = lock;

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      if (e.ctrlKey || performance.now() - lastScroll < BLOCK_MS) return; // browser zoom, or the page is being scrolled
      const z = zoomRef.current;
      const zh = z.kh ?? z.k;
      const lk = lockRef.current?.k ?? 1;
      const lkh = lockRef.current?.kh ?? lk;
      const maxK = Math.max(MAX_K, lk, lkh);
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      // Zoom factor, kept between "the lock window" (furthest out) and MAX_K (furthest in).
      const f = Math.min(maxK / Math.max(z.k, zh), Math.max(lk / z.k, lkh / zh, Math.exp(-dy * WHEEL_SPEED)));
      if (Math.abs(f - 1) < 1e-6) {
        // At the min / max zoom: if the user was zooming this map moments ago, they can't know where the limit is, so swallow
        // the wheel (no-op) and restart the timer. Only after BLOCK_MS without any wheel turn on the map does the page scroll again.
        const now = performance.now();
        if (now - lastZoom.current < BLOCK_MS) { e.preventDefault(); lastZoom.current = now; }
        return;
      }
      const k = z.k * f;
      const kh = zh * f;
      const svg = el.querySelector("svg.cl-svg");
      const m = svg?.getScreenCTM();
      if (!m) return;
      e.preventDefault();
      // Map point under the cursor, kept under the cursor after the zoom.
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      const vb = svg.viewBox.baseVal;
      const W = vb.width * z.k;
      const H = vb.height * zh;
      const w = W / k;
      const h = H / kh;
      const x = p.x - ((p.x - vb.x) / vb.width) * w;
      const y = p.y - ((p.y - vb.y) / vb.height) * h;
      const lox = 0.5 / k;
      const loy = 0.5 / kh;
      const clamp = (v, lo) => Math.min(1 - lo, Math.max(lo, v));
      const next = { k, fx: clamp((x + w / 2) / W, lox), fy: clamp((y + h / 2) / H, loy) };
      if (Math.abs(kh - k) > 0.01) next.kh = kh;
      if (k <= lk + 1e-6 && kh <= lkh + 1e-6) { // fully zoomed out: back on the lock window (or the whole map)
        next.fx = lockRef.current?.fx ?? 0.5;
        next.fy = lockRef.current?.fy ?? 0.5;
      }
      lastZoom.current = performance.now();
      flushSync(() => setZoom(contain(next, lockRef.current))); // drawn right away, so the next wheel event reads an up-to-date map
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return <div className="cl-zoomwrap" ref={box}>
    <RegionPreview {...props} zoom={zoom} onZoom={(z) => setZoom(contain(z, lock))} pan={pan} />
  </div>;
}
