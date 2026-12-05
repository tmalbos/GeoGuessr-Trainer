"""Tests for t — namespaced translation with lazy catalog loading."""

import pytest

import i18n.lang as _lang_mod
from i18n.lang import t


@pytest.mark.asyncio
async def test_t_returns_english_copy_when_no_language_is_selected() -> None:
    """t() reads the English catalog and returns the stored copy."""
    assert await t("common.sync.button") == "Sync games"


@pytest.mark.asyncio
async def test_t_returns_the_key_when_it_does_not_exist() -> None:
    """An unknown key is visible instead of silently empty."""
    assert await t("common.nope.missing") == "common.nope.missing"


@pytest.mark.asyncio
async def test_t_interpolates_kwargs() -> None:
    """Placeholders are filled from the caller's values."""
    _lang_mod._catalogs["common"] = {"greeting": "Hello {name}"}
    _lang_mod._loaded.add("common")

    assert await t("common.greeting", name="Ana") == "Hello Ana"


@pytest.mark.asyncio
async def test_t_without_a_namespace_returns_the_key() -> None:
    """Keys must be namespaced; a bare word is not a lookup."""
    assert await t("Hello") == "Hello"
