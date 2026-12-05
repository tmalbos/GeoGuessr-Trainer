import { useCallback, useEffect, useState } from "react";
import ErrorBox from "../components/ErrorBox.jsx";
import DecksCard from "../components/DecksCard.jsx";
import MapSourceCard from "../components/MapSourceCard.jsx";
import ProjectionsCard from "../components/ProjectionsCard.jsx";
import { Skeleton } from "../components/Skeleton.jsx";
import StatusGrid from "../components/StatusGrid.jsx";
import { useToast } from "../components/Toast.jsx";
import { api, errorText } from "../lib/api.js";
import { useI18n, useNamespace } from "../lib/i18n.jsx";
import { DEFAULT_DRAW_LEVEL_SHORTCUTS } from "../lib/shortcut.js";

const MODS = ["Control", "Shift", "Alt", "Meta"];
function ShortcutBind({ value, onChange }) {
  const { t } = useI18n();
  useNamespace("settings");
  const [binding, setBinding] = useState(false);
  useEffect(() => {
    if (!binding) return undefined;
    const onKey = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") { setBinding(false); return; }
      if (MODS.includes(e.key)) return;
      const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;
      const parts = [e.ctrlKey && "Ctrl", e.shiftKey && "Shift", e.altKey && "Alt", e.metaKey && "Meta", key].filter(Boolean);
      onChange(parts.join("+"));
      setBinding(false);
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [binding, onChange]);
  return <p style={{ margin: 0 }}>
    <button type="button" className="btn ghost" onClick={() => setBinding((b) => !b)}>{binding ? t("settings.shortcuts.pressKeys") : value || t("settings.shortcuts.notSet")}</button>
  </p>;
}

export default function Settings() {
  const toast = useToast();
  const { t, setLang } = useI18n();
  useNamespace("settings");
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState({ cookie: "", userId: "", lang: "en", mergeShortcut: "Shift+G", stainColor: "#c8283a", drawLevels: DEFAULT_DRAW_LEVEL_SHORTCUTS });
  const [loadErr, setLoadErr] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoadErr("");
    return api("/settings")
      .then((s) => { setSaved(s); setDraft({ cookie: "", userId: s.user_id, lang: s.lang, mergeShortcut: s.merge_shortcut, stainColor: s.stain_color, drawLevels: s.draw_level_shortcuts }); })
      .catch((e) => setLoadErr(errorText(e)));
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }));
  const idEmpty = !draft.userId.trim();
  const mergeEmpty = !draft.mergeShortcut.trim();
  const dirty = !!saved && (draft.cookie.trim() !== "" || draft.userId.trim() !== saved.user_id || draft.lang !== saved.lang
    || draft.mergeShortcut.trim() !== saved.merge_shortcut || draft.stainColor !== saved.stain_color
    || draft.drawLevels.join() !== saved.draw_level_shortcuts.join());

  const save = async () => {
    setSaving(true);
    try {
      if (draft.cookie.trim()) await api("/settings/cookie", { method: "PUT", body: { cookie: draft.cookie } });
      if (draft.userId.trim() !== saved.user_id) await api("/settings/user", { method: "PUT", body: { user_id: draft.userId } });
      if (draft.lang !== saved.lang) {
        await api("/settings/lang", { method: "PUT", body: { lang: draft.lang } });
        setLang(draft.lang);
      }
      if (draft.mergeShortcut.trim() !== saved.merge_shortcut) await api("/settings/merge-shortcut", { method: "PUT", body: { shortcut: draft.mergeShortcut.trim() } });
      if (draft.drawLevels.join() !== saved.draw_level_shortcuts.join()) await api("/settings/draw-levels", { method: "PUT", body: { shortcuts: draft.drawLevels } });
      if (draft.stainColor !== saved.stain_color) await api("/settings/stain-color", { method: "PUT", body: { color: draft.stainColor } });
      toast.push(t("settings.toasts.saved"), { kind: "ok" });
      await load();
    } catch (e) {
      toast.push(errorText(e), { kind: "err", ms: 6000 });
    } finally { setSaving(false); }
  };

  const refreshCookie = async () => {
    try { await api("/settings/cookie/refresh", { method: "POST" }); toast.push(t("settings.toasts.cookieRefreshed"), { kind: "ok" }); load(); }
    catch (e) { toast.push(errorText(e), { kind: "err", ms: 6000 }); }
  };

  return <><h2>{t("settings.title")}</h2>
    <h3>{t("settings.systemStatus.heading")}</h3>
    <StatusGrid />
    <h3>{t("settings.configuration.heading")}</h3>
    {loadErr ? <ErrorBox message={loadErr} onRetry={load} /> : !saved ? <div className="skel-rows"><Skeleton h={40} r={8} /><Skeleton h={40} r={8} /><Skeleton h={40} r={8} /></div> : <>
      <label htmlFor="ck">{t("settings.configuration.cookie.label")} {saved.cookie && <span className="muted">{t("settings.configuration.cookie.saved")}</span>}</label>
      <input id="ck" type="password" value={draft.cookie} onChange={set("cookie")} placeholder={saved.cookie ? t("settings.configuration.cookie.placeholderNew") : t("settings.configuration.cookie.placeholder")} />
      <p><button type="button" className="btn ghost" onClick={refreshCookie}>{t("settings.configuration.cookie.refresh")}</button></p>
      <label htmlFor="uid">{t("settings.configuration.userId.label")}</label>
      <input id="uid" value={draft.userId} onChange={set("userId")} aria-invalid={idEmpty} />
      {idEmpty && <p className="err">{t("settings.configuration.userId.empty")}</p>}
      <label htmlFor="lang">{t("settings.configuration.language.label")}</label>
      <select id="lang" value={draft.lang} onChange={set("lang")}>
        <option value="en">{t("settings.configuration.language.en")}</option><option value="es">{t("settings.configuration.language.es")}</option></select>
      <label htmlFor="merge-shortcut">{t("settings.configuration.mergeShortcut.label")}</label>
      <ShortcutBind value={draft.mergeShortcut} onChange={(v) => setDraft((d) => ({ ...d, mergeShortcut: v }))} />
      {mergeEmpty && <p className="err">{t("settings.configuration.mergeShortcut.empty")}</p>}
      <label>{t("settings.configuration.adminLevels.label")}</label>
      {draft.drawLevels.map((v, i) => <div key={i} style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <span className="muted">{t("settings.configuration.adminLevels.item", { level: i + 1 })}</span>
        <ShortcutBind value={v} onChange={(x) => setDraft((d) => ({ ...d, drawLevels: d.drawLevels.map((y, j) => (j === i ? x : y)) }))} />
      </div>)}
      <label htmlFor="stain-color">{t("settings.configuration.stainColor.label")}</label>
      <select id="stain-color" value={draft.stainColor} onChange={set("stainColor")}>
        <option value="#c8283a">{t("settings.configuration.stainColor.red")}</option>
        <option value="#2f6fd0">{t("settings.configuration.stainColor.blue")}</option>
        <option value="#e8c020">{t("settings.configuration.stainColor.yellow")}</option>
        <option value="#7b3fa0">{t("settings.configuration.stainColor.purple")}</option>
        <option value="#1f6b3a">{t("settings.configuration.stainColor.darkGreen")}</option>
        <option value="#e0559a">{t("settings.configuration.stainColor.pink")}</option>
        <option value="#7ac142">{t("settings.configuration.stainColor.lightGreen")}</option>
        <option value="#e07820">{t("settings.configuration.stainColor.orange")}</option>
      </select>
      <p style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <button type="button" className="btn" disabled={!dirty || idEmpty || mergeEmpty || saving} onClick={save}>{saving ? t("settings.saving") : t("settings.save")}</button>
        {dirty && <button type="button" className="btn ghost" disabled={saving} onClick={() => setDraft({ cookie: "", userId: saved.user_id, lang: saved.lang, mergeShortcut: saved.merge_shortcut, stainColor: saved.stain_color, drawLevels: saved.draw_level_shortcuts })}>{t("settings.discard")}</button>}
      </p>
    </>}
    <h3>{t("settings.clues.heading")}</h3>
    <DecksCard />
    <h3>{t("settings.maps.heading")}</h3>
    <MapSourceCard />
    <ProjectionsCard />
  </>;
}
