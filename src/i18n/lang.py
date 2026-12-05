"""lang.py — Locale catalogs loaded lazily, one namespace at a time.

Layout: locales/{lang}/{namespace}.yaml

Nested YAML keys become dotted keys, and the namespace is the first segment:
t("history.title") reads locales/es/history.yaml -> title. Nothing is read at
startup and nothing is read synchronously: load() only switches the language,
and the first t()/catalog() call for a namespace reads that one file.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

import aiofiles
import yaml

_LOCALES_DIR = Path(__file__).parents[2] / "locales"
_LANG_CODES: dict[str, str] = {"en": "eng", "es": "spa"}

_current_lang: str = "en"
_catalogs: dict[str, dict[str, str]] = {}  # namespace -> key -> translation
_loaded: set[str] = set()
_generation = 0  # bumped on language change, so in-flight reads cannot cache stale copy


def _flatten(data: dict[str, Any], prefix: str = "") -> dict[str, str]:
    """Collect leaf values keyed by their full dotted path."""
    result: dict[str, str] = {}
    for key, value in data.items():
        name = f"{prefix}{key}"
        if isinstance(value, dict):
            result.update(_flatten(value, f"{name}."))
        elif isinstance(value, str):
            result[name] = value
    return result


async def _read(lang: str, namespace: str) -> dict[str, Any]:
    path = _LOCALES_DIR / lang / f"{namespace}.yaml"
    if not path.is_file():
        return {}
    async with aiofiles.open(path, encoding="utf-8") as f:
        contents = await f.read()
    data = yaml.safe_load(contents)
    return data if isinstance(data, dict) else {}


async def ensure(namespace: str) -> None:
    """Read one namespace for the active language, once. Missing files cache as empty."""
    if namespace in _loaded:
        return
    generation = _generation
    messages = _flatten(await _read(_current_lang, namespace))
    if generation != _generation:  # the language changed while the file was being read
        return
    _catalogs[namespace] = messages
    _loaded.add(namespace)


async def load(lang: str) -> None:
    """Switch language and drop the catalog cache. Unknown languages fall back to English."""
    global _current_lang, _generation
    _generation += 1
    _catalogs.clear()
    _loaded.clear()
    _current_lang = lang if lang in _LANG_CODES else "en"


async def catalog(namespace: str) -> dict[str, str]:
    """Return every message in a namespace for the active language."""
    await ensure(namespace)
    return dict(_catalogs.get(namespace, {}))


async def t(key: str, **kwargs: Any) -> str:
    """Translate a namespaced key such as "history.title". Unknown keys return the key."""
    namespace, sep, rest = key.partition(".")
    if not sep:
        return key
    await ensure(namespace)
    text = _catalogs.get(namespace, {}).get(rest, key)
    return text.format(**kwargs) if kwargs else text


def lang_code() -> str:
    """Return the ISO 639-2 code for the active language (e.g. 'eng', 'spa')."""
    return _LANG_CODES.get(_current_lang, "eng")


def current_lang() -> str:
    """Return the active language code (e.g. 'en', 'es')."""
    return _current_lang
