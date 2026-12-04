"""tags.py — The clue tag tables: the one source for the backend and the frontend."""

# Served to the frontend by GET /clues/meta; it reads them from there.
LOCATION_TAGS = ["Urban", "Rural", "Anywhere"]
GENERAL_TAGS = [
    "Architecture", "Phone Numbers", "Postal Codes", "Landscape", "Vegetation",
    "Infrastructure", "Vehicle", "License Plate", "Flags", "Roads", "Subdivision Names",
    "Cities", "Agriculture", "Soil", "Brand", "Language", "Script", "Road Sign",
    "Electricity Pole", "Bollard", "National Parks", "Biome", "Religion",
    "Animals", "Google Car", "Copyright", "Camera Generation", "Camera", "Coverage",
]  # fmt: skip
