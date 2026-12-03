import { useState } from "react";
import { api, errorText } from "../../../lib/api.js";

/** Drag a clue by its grip onto another one in the same block: it takes that clue's place.
 *  The saved order is the country's full list, so only the dragged clue moves in it. */
export function useReorder({ id, items, setItems, toast }) {
  const [drag, setDrag] = useState(null); // { id, key } of the clue being dragged
  const [over, setOver] = useState(null); // id of the clue it is hovering

  const moveTo = async (fromId, toId) => {
    if (!items) return;
    const ids = items.map((x) => x.id);
    const a = ids.indexOf(fromId);
    const b = ids.indexOf(toId);
    if (a < 0 || b < 0 || a === b) return;
    ids.splice(b, 0, ids.splice(a, 1)[0]);
    const byId = new Map(items.map((x) => [x.id, x]));
    const previous = items;
    setItems(ids.map((i) => byId.get(i)));
    try { await api(`/clues/${id}/reorder`, { method: "POST", body: { ids } }); }
    catch (ex) { setItems(previous); toast.push(errorText(ex), { kind: "err", ms: 6000 }); }
  };
  const release = () => { setDrag(null); setOver(null); };
  const grab = (e, c, key) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", c.id);
    const card = e.currentTarget.closest("article");
    if (card) {
      const r = card.getBoundingClientRect();
      e.dataTransfer.setDragImage(card, e.clientX - r.left, e.clientY - r.top);
    }
    setDrag({ id: c.id, key });
  };
  const hover = (e, c, key) => {
    if (!drag || drag.key !== key || drag.id === c.id) return; // only inside the same block
    e.preventDefault();
    setOver(c.id);
  };
  const drop = (e, c, key) => {
    e.preventDefault();
    if (drag && drag.key === key && drag.id !== c.id) moveTo(drag.id, c.id);
    release();
  };

  return { drag, over, moveTo, release, grab, hover, drop };
}
