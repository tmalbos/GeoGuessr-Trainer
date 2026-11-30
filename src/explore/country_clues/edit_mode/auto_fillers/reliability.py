"""reliability.py — Clue reliability: 10 - "same as" links (national), 10 - (separate pieces - 1) (regional)."""

from src.explore.country_clues.edit_mode.auto_fillers.ease import _rate


def reliability(*, regional: bool, same_as: int = 0, components: int | None = None) -> str:
    """10 - same_as links; for a region, 10 - (separate pieces after merging all polygons - 1), 10 without stats."""
    if not regional:
        return _rate(10 - same_as)
    return _rate(10 - max(0, (1 if components is None else components) - 1))
