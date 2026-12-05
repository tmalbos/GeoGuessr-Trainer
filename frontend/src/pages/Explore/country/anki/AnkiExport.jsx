import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useToast } from "../../../../components/Toast.jsx";
import { api, errorText } from "../../../../lib/api.js";
import { useI18n, useNamespace } from "../../../../lib/i18n.jsx";
import { fileUrl } from "../url.js";
import RichText from "../richText.jsx";
import "./anki-export.css";

const Icon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3" />
  <path d="M12 8l1.2 2.8 3 .3-2.3 2 .7 3-2.6-1.6-2.6 1.6.7-3-2.3-2 3-.3z" fill="currentColor" stroke="none" /></svg>;

/** Square button (top right of a national clue) + the popup that sends the clue to Anki through AnkiConnect. */
export default function AnkiExport({ cc, clue }) {
  const toast = useToast();
  const { t } = useI18n();
  useNamespace("anki");
  const [open, setOpen] = useState(false);
  const [invert, setInvert] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const reg = clue.scope === "reg";
  const [card, setCard] = useState(null);
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const [decks, setDecks] = useState(null);
  const [deck, setDeck] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    let off = false;
    setErr(""); setDecks(null);
    api("/anki/decks").then((d) => { if (!off) { setDecks(d.decks); setDeck(d.default); } })
      .catch((e) => !off && setErr(errorText(e)));
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => { off = true; document.removeEventListener("keydown", onKey); };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    let off = false;
    setCard(null);
    api(`/anki/preview/${cc}/${clue.id}?invert=${invert}`).then((c) => { if (!off) { setCard(c); setQ(c.question); setA(c.answer); } }).catch((e) => !off && setErr(errorText(e)));
    return () => { off = true; };
  }, [open, invert, cc, clue.id]);

  const send = async () => {
    setBusy(true); setErr("");
    try {
      await api("/anki/export", { method: "POST", body: { cc, clue_id: clue.id, invert, highlight, deck, question: q, answer: invert || reg ? a : undefined } });
      toast.push(t("anki.added"), { kind: "ok" });
      setOpen(false);
    } catch (e) { setErr(errorText(e)); } finally { setBusy(false); }
  };

  return <>
    <button type="button" className="anki-btn" aria-label={t("anki.title")} title={t("anki.title")} onClick={() => setOpen(true)}><Icon /></button>
    {open && createPortal(<div className="confirm-back" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="confirm anki-dlg" role="dialog" aria-modal="true" aria-label={t("anki.title")}>
        <h3>{t("anki.title")}</h3>
        <label htmlFor="anki-deck">{t("anki.deck")}</label>
        <select id="anki-deck" value={deck} disabled={!decks} onChange={(e) => setDeck(e.target.value)}>
          {(decks ?? []).map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        {reg
          ? <label className="anki-inv"><input type="checkbox" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} /> {t("anki.highlight")}</label>
          : <label className="anki-inv"><input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} /> {t("anki.invert")}</label>}
        {card && <div className="anki-prev">
          <input value={q} aria-label={t("anki.question")} onChange={(e) => setQ(e.target.value)} />
          {card.image && <img src={fileUrl(card.cc, card.image)} alt="" />}
          {card.svg && <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(card.svg)}`} alt="" />}
          <hr />
          {invert || reg
            ? <textarea value={a} aria-label={t("anki.answer")} rows={4} onChange={(e) => setA(e.target.value)} />
            : <p><RichText text={card.answer} /></p>}
        </div>}
        {err && <p className="err">{err}</p>}
        <div className="confirm-actions">
          <button type="button" className="btn ghost" onClick={() => setOpen(false)}>{t("anki.cancel")}</button>
          <button type="button" className="btn" disabled={busy || !card || !decks} onClick={send}>{busy ? t("anki.adding") : t("anki.add")}</button>
        </div>
      </div>
    </div>, document.body)}
  </>;
}
