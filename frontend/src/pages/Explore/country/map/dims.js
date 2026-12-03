import { useEffect, useState } from "react";

export const isImageExtra = (s) => typeof s === "string" && (s.startsWith("data:image/") || s.startsWith("/api/clues/"));

// Natural size of every miniature, read once (the area's `extra` is a data URI).
export const DIMS = new Map(); // uri -> [w, h], or null when it can't be read
const LOADING = new Set();
const SUBS = new Set();
export function loadDims(uri) {
  if (DIMS.has(uri) || LOADING.has(uri)) return;
  LOADING.add(uri);
  const img = new Image();
  const done = (v) => { LOADING.delete(uri); DIMS.set(uri, v); SUBS.forEach((f) => f()); };
  img.onload = () => done([img.naturalWidth, img.naturalHeight]);
  img.onerror = () => done(null);
  img.src = uri;
}

export const fitBox = ([w, h], side) => (w >= h ? [side, (side * h) / w] : [(side * w) / h, side]);

/** Reads the size of the miniatures among `uris` (data URIs; anything else is ignored). Re-renders when one is known. */
export function useImageDims(uris) {
  const [ver, setVer] = useState(0);
  useEffect(() => {
    const bump = () => setVer((n) => n + 1);
    SUBS.add(bump);
    return () => SUBS.delete(bump);
  }, []);
  useEffect(() => { for (const uri of uris) if (isImageExtra(uri)) loadDims(uri); });
  return ver;
}
