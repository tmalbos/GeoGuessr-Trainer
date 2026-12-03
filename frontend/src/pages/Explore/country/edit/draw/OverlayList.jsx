// Phone number clues: the overlays of one category (shown on the card only after its area is clicked).
export default function OverlayList({ items, onChange }) {
  const set = (i, v) => onChange(items.map((x, k) => (k === i ? v : x)));
  return <div className="dm-ovl">
    <div className="dm-ovl-head"><b>Overlays</b>
      <button type="button" className="btn ghost" onClick={() => onChange([...items, ""])}>+ Add</button></div>
    {items.map((t, i) => <div className="dm-ovl-row" key={i}>
      <input type="text" value={t} aria-label={`Overlay ${i + 1}`} placeholder="e.g. 41" onChange={(e) => set(i, e.target.value)} />
      <button type="button" className="rate-clear" aria-label={`Remove overlay ${i + 1}`} onClick={() => onChange(items.filter((_, k) => k !== i))}>×</button>
    </div>)}
  </div>;
}
