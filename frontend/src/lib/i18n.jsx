import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

// One catalog per language and namespace. A namespace is fetched the first time a page needs it.
const cache = new Map(); // `${lang}/${namespace}` -> messages
const inflight = new Map(); // `${lang}/${namespace}` -> request

function loadNamespace(lang, namespace) {
  const key = `${lang}/${namespace}`;
  if (cache.has(key)) return Promise.resolve(cache.get(key));
  if (!inflight.has(key)) {
    const request = api(`/i18n/${namespace}`)
      .then((body) => {
        const messages = body.messages || {};
        cache.set(key, messages);
        return messages;
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, request);
  }
  return inflight.get(key);
}

const interpolate = (text, values) => (values
  ? text.replace(/\{(\w+)\}/g, (match, name) => (values[name] ?? match))
  : text);

/** Fetch a namespace before first render (the app shell's copy, for example). */
export const preloadNamespace = (lang, namespace) => loadNamespace(lang, namespace);

const Ctx = createContext(null);

/** Language state plus lazy, cached namespace loading. `t` reads what is loaded already. */
export function I18nProvider({ lang: initial, children }) {
  const [lang, setLang] = useState(initial || "en");
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => { loadNamespace(lang, "common").then(bump, bump); }, [lang, bump]);

  const ensure = useCallback(
    (namespace) => loadNamespace(lang, namespace).then(bump, bump),
    [lang, bump],
  );

  const t = useCallback((key, values) => {
    const [namespace, ...rest] = key.split(".");
    const text = cache.get(`${lang}/${namespace}`)?.[rest.join(".")] ?? key;
    return interpolate(text, values);
  }, [lang]);

  // `version` changes whenever a namespace arrives, so consumers re-render with the new copy.
  const value = useMemo(() => ({ lang, setLang, t, ensure }), [lang, t, ensure, version]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

/** Load a page's namespace on mount so its t() calls resolve. */
export function useNamespace(namespace) {
  const { ensure } = useI18n();
  useEffect(() => { ensure(namespace); }, [ensure, namespace]);
}
