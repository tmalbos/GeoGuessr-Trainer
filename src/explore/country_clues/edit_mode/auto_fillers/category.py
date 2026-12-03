"""category.py — Guesses the category tag of a clue from its text, ported from autoTags.js.

autoTags.js moved here: the backend owns the guess now. Same META / RULES order and the same
tie-break, so it returns exactly what the editor used to show.
"""

import operator
import re

SEASON = re.compile(r"\b(snow\w*|winter\w*|summer\w*|spring\w*|autumn\w*|fall)\b", re.IGNORECASE)

_GOOGLE_CAR = re.compile(
    r"\b(google car|street view car|snorkel|roof ?rack|antenn?as?)\b", re.IGNORECASE
)
_CAR = re.compile(r"\bcar\b", re.IGNORECASE)
_BACK = re.compile(r"\bback\b", re.IGNORECASE)
_CAMERA_GEN = re.compile(r"\b(camera\s+)?gen(eration)?\.?\s*[1-4]\b", re.IGNORECASE)
_COVERAGE = re.compile(r"\bcoverage\b", re.IGNORECASE)
_TREKKERS = re.compile(r"\btrekkers?\b", re.IGNORECASE)
_COPYRIGHT = re.compile(r"(©|\bcopyright\b)", re.IGNORECASE)
_CAMERA = re.compile(r"\b(smudges?|rifts?|dead pixels?)\b", re.IGNORECASE)

_URL = re.compile(r"https?://\S+")


def _at(rx: re.Pattern, t: str) -> int:
    """The position of the regex's first match, or -1."""
    m = rx.search(t)
    return m.start() if m else -1


def _earliest(*xs: int) -> int:
    found = [i for i in xs if i >= 0]
    return min(found) if found else -1


def _both(a: re.Pattern, b: re.Pattern, t: str) -> int:
    i, j = _at(a, t), _at(b, t)
    return -1 if i < 0 or j < 0 else min(i, j)


META = [
    ("Google Car", lambda t: _earliest(_at(_GOOGLE_CAR, t), _both(_CAR, _BACK, t))),
    ("Camera Generation", lambda t: _at(_CAMERA_GEN, t)),
    ("Coverage", lambda t: _earliest(_both(SEASON, _COVERAGE, t), _at(_TREKKERS, t))),
    ("Copyright", lambda t: _at(_COPYRIGHT, t)),
    ("Camera", lambda t: _at(_CAMERA, t)),
]
WEAK = {"Subdivision Names"}

RULES = [
    (
        "License Plate",
        re.compile(
            r"\b(licen[sc]e plates?|number plates?|plates?|placas?|matr[ií]culas?)\b", re.IGNORECASE
        ),
    ),
    (
        "Phone Numbers",
        re.compile(r"\b(phone numbers?|telephone|phone|area codes?|tel[eé]fono)\b", re.IGNORECASE),
    ),
    (
        "Postal Codes",
        re.compile(r"\b(postal codes?|post ?codes?|zip codes?|c[oó]digo postal)\b", re.IGNORECASE),
    ),
    ("Bollard", re.compile(r"\bbollards?\b", re.IGNORECASE)),
    (
        "Electricity Pole",
        re.compile(
            r"\b(electric(ity)? poles?|utility poles?|power poles?|poles?|power lines?|pylons?)\b",
            re.IGNORECASE,
        ),
    ),
    ("Road Sign", re.compile(r"\b(road signs?|signs?|signage|se[nñ]al(es)?)\b", re.IGNORECASE)),
    ("Flags", re.compile(r"\b(flags?|banderas?)\b", re.IGNORECASE)),
    (
        "Religion",
        re.compile(
            r"\b(religion|religious|church(es)?|mosques?|temples?|cathedrals?|shrines?|cemeter(y|ies)|christian|muslim|orthodox|hindu|buddhis[mt])\b",
            re.IGNORECASE,
        ),
    ),
    ("Language", re.compile(r"\b(language|spoken|speaks?|dialect|idioma)\b", re.IGNORECASE)),
    (
        "Script",
        re.compile(
            r"\b(scripts?|alphabets?|cyrillic|arabic|diacritics?|accents?|letters?|characters?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Brand",
        re.compile(
            r"\b(brands?|shops?|stores?|supermarkets?|gas stations?|petrol|logos?|banks?|chains?|marcas?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Cities",
        re.compile(r"\b(city names?|town names?|cit(y|ies)|towns?|villages?)\b", re.IGNORECASE),
    ),
    (
        "Subdivision Names",
        re.compile(
            r"\b(provinces?|subdivisions?|prefectures?|counties|county|districts?|states?|regions? names?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "National Parks",
        re.compile(r"\b(national parks?|nature reserves?|protected areas?)\b", re.IGNORECASE),
    ),
    (
        "Biome",
        re.compile(
            r"\b(biomes?|tundra|savann?ahs?|rainforests?|taiga|steppe|jungle)\b", re.IGNORECASE
        ),
    ),
    (
        "Animals",
        re.compile(
            r"\b(animals?|cows?|cattle|horses?|goats?|sheep|dogs?|storks?|birds?|camels?|donkeys?|llamas?|monkeys?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Agriculture",
        re.compile(
            r"\b(farm(s|ing|land)?|crops?|fields?|agricultur\w*|plantations?|livestock|irrigation)\b",
            re.IGNORECASE,
        ),
    ),
    ("Soil", re.compile(r"\b(soil|dirt|clay|sandy|laterite|red earth)\b", re.IGNORECASE)),
    (
        "Vegetation",
        re.compile(
            r"\b(vegetation|trees?|forests?|palms?|pines?|eucalyptus|grass|bushes|shrubs?|plants?|cactus|cacti|sunflowers?|flora)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Landscape",
        re.compile(
            r"\b(landscapes?|mountains?|hills?|hilly|flat|plains?|valleys?|volcano(es)?|terrain|elevation|coast(al)?|desert|topography|grassland|lakes?|rocks?|salt pans?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Architecture",
        re.compile(
            r"\b(architecture|buildings?|houses?|roofs?|facades?|walls?|bricks?|concrete|tiles?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Infrastructure",
        re.compile(
            r"\b(infrastructure|bridges?|sewers?|drains?|gutters?|kerbs?|curbs?|sidewalks?|water towers?|wires?|cables?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Roads",
        re.compile(
            r"\b(roads?|asphalt|lanes?|highways?|line markings?|road lines?|cent(re|er) ?lines?|gravel|pavements?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Vehicle",
        re.compile(
            r"\b(vehicles?|cars?|trucks?|buses|bus|taxis?|motorbikes?|scooters?|tuk[- ]?tuks?|bikes?)\b",
            re.IGNORECASE,
        ),
    ),
]


def guess_category(text: str) -> str | None:
    """The category tag the text points at, or None. The trigger closest to the start wins; on a tie
    META comes before RULES, then the order of RULES. "Subdivision Names" only counts when nothing
    else matches (it just says where).
    """
    t = _URL.sub(" ", text or "")
    hits = []  # (position, order, tag)
    for i, (tag, find) in enumerate(META):
        p = find(t)
        if p >= 0:
            hits.append((p, i, tag))
    for i, (tag, rx) in enumerate(RULES):
        p = _at(rx, t)
        if p >= 0:
            hits.append((p, len(META) + i, tag))
    strong = [h for h in hits if h[2] not in WEAK]
    best = min(strong or hits, key=operator.itemgetter(0, 1), default=None)
    return best[2] if best else None
