import { useCallback, useEffect, useState } from "react";
import { api, errorText } from "../lib/api.js";
import { useI18n, useNamespace } from "../lib/i18n.jsx";
import ErrorBox from "./ErrorBox.jsx";
import { SkeletonCard } from "./Skeleton.jsx";
import StatusIcon from "./StatusIcon.jsx";

export default function StatusGrid() {
  const { t } = useI18n();
  useNamespace("settings");
  const [{ data, error }, setState] = useState({ data: null, error: "" });
  const load = useCallback(() =>
    api("/status").then((d) => setState({ data: d, error: "" })).catch((e) => setState((s) => ({ ...s, error: errorText(e) }))), []);
  useEffect(() => { load(); const timer = setInterval(load, 5000); return () => clearInterval(timer); }, [load]);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <div className="grid">{[0, 1, 2, 3].map((i) => <SkeletonCard key={i} lines={1} />)}</div>;

  const geo = { ready: "ok", loading: "wait", error: "bad" }[data.geodata];
  const geoMsg = {
    ready: t("settings.systemStatus.geodata.ok"),
    loading: t("settings.systemStatus.geodata.loading"),
    error: t("settings.systemStatus.geodata.error"),
  }[data.geodata];
  const items = [
    [t("settings.systemStatus.database.label"), data.db ? "ok" : "bad", data.db ? t("settings.systemStatus.database.ok") : t("settings.systemStatus.database.bad")],
    [t("settings.systemStatus.anki.label"), data.anki ? "ok" : "warn", data.anki ? t("settings.systemStatus.anki.ok") : t("settings.systemStatus.anki.warn")],
    [t("settings.systemStatus.geodata.label"), geo, geoMsg],
    [t("settings.systemStatus.cookie.label"), data.cookie ? "ok" : "bad", data.cookie ? t("settings.systemStatus.cookie.ok") : t("settings.systemStatus.cookie.bad")],
  ];
  return <div className="grid">{items.map(([label, k, m]) =>
    <div className="card" key={label}><b><StatusIcon kind={k} />{label}</b><div className="muted">{m}</div></div>)}</div>;
}
