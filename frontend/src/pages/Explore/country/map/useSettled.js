import { useEffect, useState } from "react";

/** `key` after it has stopped changing for `ms`: while it changes, the old value is returned. */
export function useSettled(key, ms) {
  const [settled, setSettled] = useState(key);
  useEffect(() => {
    if (key === settled) return undefined;
    const t = setTimeout(() => setSettled(key), ms);
    return () => clearTimeout(t);
  }, [key, settled, ms]);
  return settled;
}
