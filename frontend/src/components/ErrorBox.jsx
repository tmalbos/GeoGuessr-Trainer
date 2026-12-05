import { useI18n } from "../lib/i18n.jsx";

export default function ErrorBox({ message, detail, onRetry }) {
  const { t } = useI18n();
  return <div className="err-box" role="alert">
    <p>{message}</p>
    {onRetry && <button type="button" className="btn ghost" onClick={onRetry}>{t("common.retry")}</button>}
    {detail && <details><summary>{t("common.details")}</summary><pre>{detail}</pre></details>}
  </div>;
}
