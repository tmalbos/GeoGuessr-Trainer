import { GENERAL_TAGS, LOCATION_TAGS } from "../../../../../lib/meta.js";
import { CATEGORY_ICONS, tagHue } from "../../tags.js";
import { LocationIcon } from "../../tagUi.jsx";

const ico = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
const TagPlus = () => <svg {...ico} width="18" height="18"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><path d="M8 8h.01M16 16v4M14 18h4" /></svg>;

// kind "cat" = neutral chip with an emoji; anything else is a location (icon + color).
const Tag = ({ t, kind, on, caret, onClick, ...rest }) =>
  <button type="button" title={t} className={`tag ${kind === "cat" ? "neutral" : "loc-only"} ${on ? "on" : ""}`} style={{ "--h": tagHue(t) }}
    aria-pressed={caret ? undefined : on} onClick={onClick} {...rest}>
    {kind === "cat" ? <><span aria-hidden="true">{CATEGORY_ICONS[t]}</span> {t}</> : <><LocationIcon t={t} /><span className="sr">{t}</span></>}
    {caret && <span aria-hidden="true"> ▾</span>}
  </button>;

export default function Tags({ grouped, general, location, menu, toggle, pickCategory, pickLocation, slotRef }) {
  return <div className="ed-tagrow">
    <div className="clue-tags tag-slot" ref={slotRef}>
      {general
        ? grouped
          ? <>
              <Tag t={location} kind="loc" on disabled aria-pressed={undefined} title="Tags come from the grouped clue — ungroup to change them" />
              <Tag t={general} kind="cat" on disabled aria-pressed={undefined} title="Tags come from the grouped clue — ungroup to change them" />
            </>
          : <>
              <Tag t={location} kind="loc" on caret aria-haspopup="true" aria-expanded={menu === "loc"} onClick={() => toggle("loc")} />
              <Tag t={general} kind="cat" on caret aria-haspopup="true" aria-expanded={menu === "cat"} onClick={() => toggle("cat")} />
            </>
        : <button type="button" className="tag-empty" aria-label="Add tag" title="Add tag" aria-haspopup="true" aria-expanded={menu === "cat"}
            onClick={() => toggle("cat")}><TagPlus /></button>}
      {menu === "cat" && <div className="tag-pop" role="group" aria-label="Category">
        {GENERAL_TAGS.map((t) => <Tag key={t} t={t} kind="cat" on={general === t} onClick={() => pickCategory(t)} />)}
      </div>}
      {menu === "loc" && <div className="tag-pop small" role="group" aria-label="Where it applies">
        {LOCATION_TAGS.map((t) => <Tag key={t} t={t} kind="loc" on={location === t} onClick={() => pickLocation(t)} />)}
      </div>}
    </div>
  </div>;
}
