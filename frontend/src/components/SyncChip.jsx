import { useEffect, useState } from "react";
import { useI18n } from "../lib/i18n.jsx";
import { useSync } from "../lib/sync.jsx";
import StatusIcon from "./StatusIcon.jsx";
import "./sync-button.css";

const AUTO_HIDE_MS = 6000; // a successful result disappears on its own; errors stay until dismissed

/** Sync status, visible on every page: progress while running, then the result or the error. */
export default function SyncChip() {
  const { t } = useI18n();
  const { running, report, err, dismiss } = useSync();
  const [details, setDetails] = useState(false);

  const error = err ? { message: err, detail: "" } : !running ? report?.errors[0] : null;
  const succeeded = !running && !!report && !error;
  useEffect(() => {
    if (!succeeded) return undefined;
    const timer = setTimeout(dismiss, AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [succeeded, dismiss]);

  if (!running && !report && !err) return null;

  const kind = running ? "run" : error ? "err" : "ok";
  let text;
  if (running) text = report?.found ? t("common.sync.progress", { saved: report.saved, found: report.found }) : t("common.sync.running");
  else if (error) text = error.message;
  else text = report?.saved ? (report.saved === 1 ? t("common.synced.one", { count: report.saved }) : t("common.synced.other", { count: report.saved })) : t("common.synced.up_to_date");

  return <div className={`sync-chip ${kind}`} role="status">
    <div className="sync-chip-row">
      {running ? <span className="split-icon spin" aria-hidden="true">↻</span> : <StatusIcon kind={kind === "err" ? "bad" : "ok"} />}
      <span className="sync-chip-text">{text}{running && report?.current && <span className="muted"> · {report.current}</span>}</span>
      {!running && <button type="button" aria-label={t("common.dismiss")} onClick={() => { dismiss(); setDetails(false); }}>×</button>}
    </div>
    {running && report?.found > 0 && <div className="bar"><i style={{ width: `${Math.min(100, (report.saved / report.found) * 100)}%` }} /></div>}
    {error?.detail && <>
      <button type="button" className="link-btn" onClick={() => setDetails((d) => !d)}>{details ? t("common.hide_details") : t("common.details")}</button>
      {details && <pre>{error.detail}</pre>}
    </>}
  </div>;
}
