"""frequency.py — Clue frequency: the mapmaking region's spread, the category tag (nudged by the text), the fallback."""

import re

from src.explore.country_clues.edit_mode.auto_fillers.ease import _plain, _rate

# [max average distance in km, frequency]. Above the last step the frequency would be 0; the dots start at 1.
FREQ_STEPS: list[tuple[float, int]] = [
    (2, 10), (4, 9), (6, 8), (10, 7), (16, 6), (26, 5), (42, 4), (68, 3), (110, 2), (178, 1),
]  # fmt: skip

# Base frequency per category tag, nudged by words in the text (see tag_frequency).
TAG_FREQ: dict[str, int] = {
    "Architecture": 10, "Phone Numbers": 5, "Postal Codes": 1, "Landscape": 10, "Vegetation": 10,
    "Infrastructure": 8, "Vehicle": 6, "License Plate": 9, "Flags": 3, "Roads": 10,
    "Subdivision Names": 2, "City Names": 2, "Agriculture": 8, "Soil": 8, "Brand": 3,
    "Language": 8, "Script": 9, "Road Sign": 9, "Electricity Pole": 10, "Bollard": 7,
    "National Parks": 2, "Biome": 10, "Religion": 9, "Animals": 1, "Google Car": 10,
    "Copyright": 10, "Camera Generation": 9, "Camera": 7, "Coverage": 7,
}  # fmt: skip

_FREQ_UP = re.compile(
    r"\b(common|commonly|everywhere|widespread|ubiquitous|frequent|frequently)\b", re.IGNORECASE
)
_FREQ_DOWN = re.compile(
    r"\b(rare|rarely|some|occasional|occasionally|uncommon|sporadic)\b", re.IGNORECASE
)
WORD_NUDGE = 2  # the words never move the frequency more than this


def frequency_from_km(km: float) -> int:
    """The frequency for an average distance in km; 1 above the last step (the dots start at 1)."""
    return next((freq for max_km, freq in FREQ_STEPS if km <= max_km), 1)


def tag_frequency(general: str | None, info: str | None) -> str | None:
    """Frequency from the category tag, +1 per "common / everywhere" word and -1 per "rare / some / occasionally"
    word. None when the clue has no known tag.
    """
    base = TAG_FREQ.get(general) if general else None
    if base is None:
        return None
    t = _plain(info or "")
    nudge = len(_FREQ_UP.findall(t)) - len(_FREQ_DOWN.findall(t))
    return _rate(base + max(-WORD_NUDGE, min(WORD_NUDGE, nudge)))


def frequency(
    *,
    regional: bool,
    from_mapmaking: bool = False,
    spread_km: float | None = None,
    general: str | None = None,
    info: str | None = None,
) -> str:
    """The clue's frequency: a mapmaking region's spread when there is one, else the tag, else 5 regional / 10."""
    if regional and from_mapmaking and spread_km is not None:
        return _rate(frequency_from_km(spread_km))
    return tag_frequency(general, info) or ("5" if regional else "10")
