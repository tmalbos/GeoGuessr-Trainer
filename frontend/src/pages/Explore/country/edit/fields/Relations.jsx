import Flag from "../../../../../components/Flag.jsx";
import { fileUrl } from "../../url.js";
import { NOTE_TYPES } from "../../../../../lib/meta.js";
import { REL_LABEL, VERBS, joinNames, uniq, verbFor } from "../../relations.js";

const trunc = (s, n) => (s.length > n ? `${s.slice(0, n)}…` : s);

const ico = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
const LinkIcon = () => <svg {...ico}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>;
const LinkPlus = () => <svg {...ico} width="18" height="18"><path d="M10 14a4 4 0 0 0 5.7 0l2.3-2.3a4 4 0 0 0-5.7-5.7L11 7" /><path d="M14 10a4 4 0 0 0-5.7 0L6 12.3a4 4 0 0 0 5.7 5.7L13 17" /><path d="M19 2v4M17 4h4" /></svg>;
const REL_ICON = {
  same_as: <svg {...ico}><path d="M5 9h14M5 15h14" /></svg>,
  similar_to: <svg {...ico}><path d="M4 9c2-2 4-2 8 0s6 2 8 0M4 15c2-2 4-2 8 0s6 2 8 0" /></svg>,
  group: <LinkIcon />,
};

/** The relation chips under the media box. */
export function RelationChips({ relations, others, nameOf, onRemove, onOpen }) {
  const snippetOf = (r) => others[r.cc]?.find((c) => c.id === r.id);
  return <div className="ed-rels">
    {relations.map((r) => {
      const o = snippetOf(r);
      const thumb = o?.image ? fileUrl(r.cc, o.image, o.rev) : null;
      return <span key={`${r.type}-${r.cc}-${r.id}`} className={`rel-chip ed-rel ${r.type}`}
        title={`${REL_LABEL[r.type]}${r.type === "group" ? "" : ` · ${nameOf(r.cc)}`}${o ? ` — ${trunc(o.info, 80)}` : ""}`}>
        {REL_ICON[r.type]}
        {r.type !== "group" && <Flag code={r.cc} width={16} />}
        {thumb ? <img className="ed-rel-img" src={thumb} alt="" /> : o && <span>{trunc(o.info, 26)}</span>}
        <button type="button" aria-label="Remove relation" onClick={() => onRemove(r)}>×</button>
      </span>;
    })}
    <button type="button" className="ed-tool ed-add" aria-label="Relate to another clue" title="Relate to another clue" onClick={onOpen}><LinkPlus /></button>
  </div>;
}

/** The sentences the card shows under the text. */
export function RelationNotes({ relations, note, setNote, nameOf }) {
  const present = (t) => relations.some((r) => r.type === t);
  return NOTE_TYPES.filter(present).map((t) => {
    const codes = uniq(relations.filter((r) => r.type === t).map((r) => r.cc));
    const n = note(t);
    return <div className={`rel-note ${t}`} key={t}>
      <span>{joinNames(codes.map(nameOf))}</span>
      <select aria-label={`${REL_LABEL[t]} verb`} value={n.verb} onChange={(e) => setNote(t, { verb: e.target.value })}>
        {VERBS.map((v) => <option key={v} value={v}>{verbFor(v, codes.length)}</option>)}
      </select>
      {t === "similar_to" && <span>similar</span>}
      <input type="text" aria-label={`${REL_LABEL[t]} sentence`} value={n.text} placeholder="…finish the sentence"
        onChange={(e) => setNote(t, { text: e.target.value })} />
    </div>;
  });
}
