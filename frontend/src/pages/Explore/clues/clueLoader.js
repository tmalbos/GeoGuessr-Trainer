import { api } from "../../../lib/api.js";

const CHUNK = 100; // clues asked for in one request
const memo = new Map(); // "CC/id" -> { v, clue }: clues already in memory, good while their version stays the same
const seen = new Set(); // countries loaded at least once in this session

/** Loads a country's clues: the index (one light stub per clue) together with the national clues, then the rest in
 *  batches, one at a time, in the order `groups(list)` gives (a list of id lists).
 *  `prioritize(ids)` makes those clues the next batch. It replaces any earlier priority and never interrupts a batch
 *  that is already running.
 *  `onItems(list)` gets the whole list, in saved order, every time something changes. A stub has `loading: true`;
 *  a clue that changed since it was loaded keeps its old data with `stale: true` until the new one arrives.
 *  `onError(error, fatal)`: fatal = the list itself could not be read. */
export function loadCountry(cc, { groups, onItems, onError }) {
  let stopped = false;
  let running = false;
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
    if (running) return;
    running = true;
    try {
      while (!stopped) {
        const ids = nextBatch();
        if (!ids.length) break;
        apply(await api(`/clues/${cc}?ids=${ids.join(",")}`), ids);
      }
    } catch (e) {
      if (!stopped) onError(e, false);
    } finally {
      running = false;
    }
  };

  const start = async () => {
    try {
      const cold = !seen.has(cc);
      const [index, nat] = await Promise.all([api(`/clues/${cc}/index`), cold ? api(`/clues/${cc}?scope=nat`) : []]);
      if (stopped) return;
      seen.add(cc);
      index.forEach((s) => versions.set(s.id, s.v));
      items = index.map((s) => {
        const hit = memo.get(`${cc}/${s.id}`);
        if (!hit) return { ...s, loading: true };
        return hit.v === s.v ? hit.clue : { ...hit.clue, stale: true };
      });
      if (nat.length) apply(nat, index.filter((s) => s.scope === "nat").map((s) => s.id));
      else emit();
    } catch (e) {
      if (!stopped) onError(e, true);
      return;
    }
    run();
  };

  start();
  return {
    prioritize(ids) { priority = ids; run(); },
    stop() { stopped = true; },
  };
}
