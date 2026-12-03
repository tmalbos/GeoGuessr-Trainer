import { api } from "../../../lib/api.js";
import { fileUrl } from "./url.js";
import { isImageExtra } from "./map/dims.js";
import { refreshStainColor } from "./map/RegionPreview.jsx";

const CHUNK = 100; // clues asked for in one request
const PICTURES_WAIT_MS = 20000; // the next batch never waits longer than this for a picture that doesn't arrive
const memo = new Map(); // "CC/id" -> { v, clue }: clues already in memory, good while their version stays the same
const seen = new Set(); // countries loaded at least once in this session

const picturesOf = (cc, c) => {
  const urls = [];
  if (c.image) urls.push(fileUrl(cc, c.image, c.rev));
  else if (c.svg) urls.push(fileUrl(cc, c.svg, c.rev));
  if (c.overlay && !c.overlay_svg) urls.push(fileUrl(cc, c.overlay, c.rev));
  if (c.show_names !== false) for (const x of c.geo?.polygons?.extras ?? []) if (isImageExtra(x)) urls.push(x);
  return urls;
};
const loadPicture = (url) => new Promise((resolve) => {
  const img = new Image();
  img.onload = resolve;
  img.onerror = resolve;
  img.src = url;
});

/** Loads a country's clues: the index (one light stub per clue) together with the national clues, then the rest in
 *  batches, one at a time, in the order `groups(list)` gives (a list of id lists).
 *  `prioritize(ids)` makes those clues the next batch. It replaces any earlier priority and never interrupts a batch
 *  that is already running.
 *  `onItems(list)` gets the whole list, in saved order, every time something changes. A stub has `loading: true`;
 *  a clue that changed since it was loaded keeps its old data with `stale: true` until the new one arrives.
 *  A batch counts as loaded only when its pictures have loaded too: the next one does not start before that.
 *  `onError(error, fatal)`: fatal = the list itself could not be read. */
export function loadCountry(cc, { groups, onItems, onError }) {
  let stopped = false;
  let running = false;
  let ready = false; // the national clues, pictures included, are done: other batches may start
  let priority = [];
  let items = [];
  const versions = new Map(); // id -> version given by the index

  const pending = (c) => c.loading || c.stale;
  const emit = () => { if (!stopped) onItems(items); };

  // `asked` = ids that were requested: one the server did not return is gone (deleted meanwhile).
  const apply = (got, asked) => {
    const by = new Map(got.map((c) => [c.id, c]));
    got.forEach((c) => memo.set(`${cc}/${c.id}`, { v: versions.get(c.id), clue: c }));
    const gone = new Set(asked.filter((id) => !by.has(id)));
    items = items.filter((c) => !gone.has(c.id)).map((c) => by.get(c.id) ?? c);
    emit();
  };

  const pictures = (clues) => {
    const urls = [...new Set(clues.flatMap((c) => picturesOf(cc, c)))];
    return Promise.race([Promise.all(urls.map(loadPicture)), new Promise((resolve) => setTimeout(resolve, PICTURES_WAIT_MS))]);
  };

  const nextBatch = () => {
    const wait = new Set(items.filter(pending).map((c) => c.id));
    const take = (ids) => ids.filter((id) => wait.has(id)).slice(0, CHUNK);
    let ids = take(priority);
    for (const g of groups(items)) {
      if (ids.length) break;
      ids = take(g);
    }
    return ids.length ? ids : [...wait].slice(0, CHUNK);
  };

  const run = async () => {
    if (running || !ready) return;
    running = true;
    try {
      while (!stopped) {
        const ids = nextBatch();
        if (!ids.length) break;
        const got = await api(`/clues/${cc}?ids=${ids.join(",")}`);
        apply(got, ids);
        await pictures(got);
      }
    } catch (e) {
      if (!stopped) onError(e, false);
    } finally {
      running = false;
    }
  };

  const start = async () => {
    let nat = [];
    try {
      refreshStainColor();
      const natRequest = seen.has(cc) ? Promise.resolve([]) : api(`/clues/${cc}?scope=nat`);
      natRequest.catch(() => {});
      const index = await api(`/clues/${cc}/index`);
      if (stopped) return;
      seen.add(cc);
      index.forEach((s) => versions.set(s.id, s.v));
      items = index.map((s) => {
        const hit = memo.get(`${cc}/${s.id}`);
        if (!hit) return { ...s, loading: true };
        return hit.v === s.v ? hit.clue : { ...hit.clue, stale: true };
      });
      emit(); // every clue is on the page now, as a placeholder of its real size
      nat = await natRequest;
      if (stopped) return;
      if (nat.length) apply(nat, index.filter((s) => s.scope === "nat").map((s) => s.id));
    } catch (e) {
      if (!stopped) onError(e, !items.length);
      if (!items.length) return;
    }
    await pictures(nat);
    ready = true;
    run();
  };

  start();
  return {
    prioritize(ids) { priority = ids; run(); },
    stop() { stopped = true; },
  };
}
