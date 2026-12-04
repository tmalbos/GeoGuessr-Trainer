"""meta.py — The values the clue UI and the backend both need, served once from GET /clues/meta.

The frontend used to keep its own copy of these tables and constants. They are rules, not looks, so the
backend stays their single source and the UI reads them from the API.
"""

from src.explore.country_clues.clue_imports.clue_titles import DEFAULT_LOCATION
from src.explore.country_clues.clue_relations import NOTE_TYPES, REL_TYPES
from src.explore.country_clues.edit_mode.auto_fillers.tags import GENERAL_TAGS, LOCATION_TAGS
from src.explore.country_clues.edit_mode.draw.canvas import PALE
from src.explore.country_clues.edit_mode.uploads.geospatial_files import MAX_SHADE
from src.explore.country_clues.projections import KINDS
from src.explore.country_clues.regional_map_overlay import NEAR_UNITS, SHADE_FACTORS
from src.geo.map_providers import PHOTO_ASPECT


def payload() -> dict:
    return {
        "location_tags": LOCATION_TAGS,
        "general_tags": GENERAL_TAGS,
        "default_location": DEFAULT_LOCATION,
        "relation_types": list(REL_TYPES),
        "note_types": list(NOTE_TYPES),
        "shade_factors": list(SHADE_FACTORS),
        "max_shade": MAX_SHADE,
        "land_color": PALE,
        "near_units": NEAR_UNITS,
        "projection_kinds": list(KINDS),
        "photo_aspect": PHOTO_ASPECT,
    }
