"""ease.py — Clue ease: 10 - log2(n), n = concepts in the text + "similar to" links (+ region parts when regional)."""

import math
import re

# Each clause of the text that says something is one concept. The text is cut at sentence ends, commas,
# semicolons, brackets, slashes and linking words (and, or, but, with...); a piece counts when it still has
# a word that isn't filler. Repeated pieces count once.
STOP = frozenset(
    [
        "a",
        "an",
        "the",
        "is",
        "are",
        "was",
        "were",
        "be",
        "been",
        "being",
        "am",
        "of",
        "in",
        "on",
        "at",
        "to",
        "for",
        "from",
        "by",
        "it",
        "its",
        "this",
        "that",
        "these",
        "those",
        "there",
        "here",
        "as",
        "so",
        "very",
        "can",
        "may",
        "might",
        "will",
        "would",
        "should",
        "could",
        "also",
        "often",
        "usually",
        "mostly",
        "mainly",
        "only",
        "some",
        "all",
        "any",
        "has",
        "have",
        "had",
        "do",
        "does",
        "did",
        "not",
        "no",
        "if",
        "than",
        "you",
        "your",
        "they",
        "their",
        "them",
        "he",
        "she",
        "his",
        "her",
        "we",
        "our",
        "i",
        "about",
        "into",
        "over",
        "under",
        "near",
        "around",
        "which",
        "who",
        "whom",
        "what",
        "when",
        "where",
        "how",
        "just",
        "more",
        "most",
        "many",
        "much",
        "such",
        "other",
        "another",
        "both",
        "each",
        "every",
        "always",
        "never",
        "sometimes",
        "seen",
        "found",
        "see",
        "look",
        "looks",
        "looking",
        "called",
        "known",
        "like",
        "get",
        "gets",
        "el",
        "la",
        "los",
        "las",
        "de",
        "del",
        "en",
        "y",
        "o",
        "un",
        "una",
        "que",
        "es",
        "son",
    ]
)

_SPLIT = re.compile(
    r"[.!?]+(?=\s|$)|:(?=\s|$)|[;,\n()\[\]\"“”•·|/&+]|\s[-–—]+\s"
    r"|\s(?:and|or|but|also|plus|while|whereas|then|with|without|except|unless|instead)\s",
    re.IGNORECASE,
)
_WORD = re.compile(r"[^\W_][^\W_'’-]*")


def _plain(text: str) -> str:
    """The text without notes, link targets, bare urls and emphasis marks."""
    t = re.sub(r"\bNOTES?\s*:[^\n]*", " ", text, flags=re.IGNORECASE)
    t = re.sub(r"\[([^\]]+)\]\(https?://[^\s)]+\)", r"\1", t)
    t = re.sub(r"https?://\S+", " ", t)
    return re.sub(r"[*_]{1,2}", "", t)


def _rate(n: float) -> str:
    """The rating as a "1".."10" string, rounded half up."""
    return str(max(1, min(10, math.floor(n + 0.5))))


def count_concepts(text: str | None) -> int:
    """How many distinct concepts the text has (no LLM, just a cheap guess)."""
    seen: set[str] = set()
    for piece in _SPLIT.split(_plain(text or "")):
        words = [
            w
            for w in _WORD.findall(piece.lower())
            if w not in STOP and (len(w) > 1 or any(c.isdigit() for c in w))
        ]
        if words:
            seen.add(" ".join(words))
    return len(seen)


def region_parts(polygons: int | None, shades: int | None) -> int:
    """(polygons - 1) + (shades - 1), each floored at 0; 0 without region stats."""
    if polygons is None or shades is None:
        return 0
    return max(0, polygons - 1) + max(0, shades - 1)


def ease(
    *,
    concepts: int,
    similar: int = 0,
    regional: bool = False,
    polygons: int | None = None,
    shades: int | None = None,
) -> str:
    """10 - log2(concepts + "similar to" links + region parts); "" when the text has no concept."""
    if not concepts:
        return ""
    parts = region_parts(polygons, shades) if regional else 0
    return _rate(10 - math.log2(concepts + similar + parts))
