"""Integration tests for load()/t() — reads real locale files from the filesystem."""

import pytest

import i18n.lang as _lang_mod
from i18n.lang import catalog, load, t


@pytest.fixture(autouse=True)
def reset_lang_state():
    _lang_mod._catalogs = {}
    _lang_mod._loaded = set()
    _lang_mod._current_lang = "en"
    yield
    _lang_mod._catalogs = {}
    _lang_mod._loaded = set()
    _lang_mod._current_lang = "en"


@pytest.mark.asyncio
async def test_load_does_not_read_any_catalog() -> None:
    """Switching language does no file I/O; namespaces arrive on first use."""
    await load("es")

    assert _lang_mod._catalogs == {}
    assert _lang_mod._loaded == set()


@pytest.mark.asyncio
async def test_t_loads_only_the_namespace_it_needs() -> None:
    """First lookup reads that namespace; other namespaces stay unread."""
    await load("es")

    assert await t("common.nav.explore") == "Explorar"
    assert set(_lang_mod._catalogs) == {"common"}


@pytest.mark.asyncio
async def test_t_returns_spanish_for_a_known_key() -> None:
    """The Spanish catalog supplies the translated copy."""
    await load("es")

    assert await t("analysis.levels.country") == "País"


@pytest.mark.asyncio
async def test_unknown_language_falls_back_to_english() -> None:
    """An unsupported code does not raise and leaves the module in English mode."""
    await load("xx")

    assert await t("common.sync.button") == "Sync games"


@pytest.mark.asyncio
async def test_language_switches_correctly_at_runtime() -> None:
    """Switching back to English drops the Spanish catalogs."""
    await load("es")
    assert await t("common.nav.explore") == "Explorar"

    await load("en")

    assert await t("common.nav.explore") == "Explore"


@pytest.mark.asyncio
async def test_catalog_returns_every_message_in_a_namespace() -> None:
    """catalog() exposes the flattened keys the API serves."""
    messages = await catalog("analysis")

    assert messages["ranks.clueless"] == "Clueless"
    assert messages["levels.country"] == "Country"
