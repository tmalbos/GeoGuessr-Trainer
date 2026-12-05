"""user_identity.py — Which GeoGuessr account the sync pipeline reads from.

There is no default account: each user enters their own ID in Settings (saved in
data/local_settings.json). The GEOGUESSR_USER_ID environment variable is a fallback.
"""

import os

from src.shared import prefs


def user_id() -> str:
    return str(prefs.load().get("user_id") or os.environ.get("GEOGUESSR_USER_ID") or "").strip()
