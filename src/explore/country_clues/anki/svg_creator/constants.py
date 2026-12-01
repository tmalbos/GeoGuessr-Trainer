"""Shared constants for country_to_svg_v2.

Kept in one place because the same values (colors, tolerances, the output
canvas size) are each used from more than one of the other modules, and
duplicating them would risk the copies drifting apart.
"""

# ---- fixed style constants ----
COUNTRIES_COLORS = {
    "Albania": {"water_color": "#87D8EB", "land_color": "#CFF6DF"},
    "Andorra": {"water_color": "#90D9ED", "land_color": "#D3F8E1"},
    "AntiguaBarbuda": {"water_color": "#90D9ED", "land_color": "#D3F7E1"},
    "Argentina": {"water_color": "#75D3E7", "land_color": "#BAEBD6"},
    "Australia": {"water_color": "#76D3E7", "land_color": "#FBF8F2"},
    "Austria": {"water_color": "#87D7EB", "land_color": "#B4EFCD"},
    "Bangladesh": {"water_color": "#84D7EB", "land_color": "#CCF4DF"},
    "Belgium": {"water_color": "#88D8EB", "land_color": "#CFF6E1"},
    "Bhutan": {"water_color": "#8DD8ED", "land_color": "#CDF6DF"},
    "Bolivia": {"water_color": "#7ED5E9", "land_color": "#B2EBCF"},
    "Botswana": {"water_color": "#81D5E9", "land_color": "#F4EFE3"},
    "Brazil": {"water_color": "#77D3E7", "land_color": "#BAEBD6"},
    "Bulgaria": {"water_color": "#87D7EB", "land_color": "#C1F2D6"},
    "Cambodia": {"water_color": "#87D8EB", "land_color": "#BFF2D6"},
    "Canada": {"water_color": "#6DD1E5", "land_color": "#A6E5CA"},
    "Chile": {"water_color": "#74D3E7", "land_color": "#BAEBD6"},
    "Colombia": {"water_color": "#7CD5E9", "land_color": "#B0EACF"},
    "CostaRica": {"water_color": "#88D8EB", "land_color": "#C3F3D8"},
    "Croatia": {"water_color": "#85D7EB", "land_color": "#CDF5DF"},
    "Cyprus": {"water_color": "#90D9ED", "land_color": "#F4EFE3"},
    "Czechia": {"water_color": "#87D7EB", "land_color": "#CFF6DF"},
    "Denmark": {"water_color": "#84D7EB", "land_color": "#CDF5DF"},
    "DominicanRepublic": {"water_color": "#89D8EB", "land_color": "#D0F6E1"},
    "Ecuador": {"water_color": "#83D6EB", "land_color": "#A9EBC6"},
    "Estonia": {"water_color": "#87D7EB", "land_color": "#B0EFCA"},
    "Eswatini": {"water_color": "#8DD8ED", "land_color": "#D1F7E1"},
    "FaroeIslands": {"water_color": "#8BD8ED", "land_color": "#DDDDD4"},
    "Finland": {"water_color": "#7AD4E9", "land_color": "#ACE8CD"},
    "France": {"water_color": "#7ED5E9", "land_color": "#C4F0DA"},
    "Georgia": {"water_color": "#77D3E7", "land_color": "#BAEBD6"},
    "Germany": {"water_color": "#7FD5E9", "land_color": "#C6F1DA"},
    "Ghana": {"water_color": "#83D6EB", "land_color": "#CAF4DD"},
    "Greece": {"water_color": "#82D6EB", "land_color": "#C9F3DD"},
    "Guatemala": {"water_color": "#86D7EB", "land_color": "#BFF2D4"},
    "HongKong": {"water_color": "#90D9ED", "land_color": "#D3F7E1"},
    "Hungary": {"water_color": "#86D7EB", "land_color": "#CFF6DF"},
    "Iceland": {"water_color": "#82D6EB", "land_color": "#C9F3DD"},
    "India": {"water_color": "#79D4E9", "land_color": "#BEEDD8"},
    "Indonesia": {"water_color": "#7AD4E9", "land_color": "#96E3BE"},
    "Ireland": {"water_color": "#84D7EB", "land_color": "#BBEFD1"},
    "Israel": {"water_color": "#86D7EB", "land_color": "#F7F3EB"},
    "Italy": {"water_color": "#7ED5E9", "land_color": "#C3EFDA"},
    "Japan": {"water_color": "#7AD4E9", "land_color": "#98E3C1"},
    "Jordan": {"water_color": "#86D7EB", "land_color": "#F7F3EB"},
    "Kazakhstan": {"water_color": "#7AD4E9", "land_color": "#F4EFE3"},
    "Kenya": {"water_color": "#77D3E7", "land_color": "#F4EFE3"},
    "Kyrgyzstan": {"water_color": "#84D7EB", "land_color": "#CDF5DF"},
    "Latvia": {"water_color": "#86D7EB", "land_color": "#B0EFCA"},
    "Lithuania": {"water_color": "#86D7EB", "land_color": "#CEF5DF"},
    "Luxembourg": {"water_color": "#91D1E3", "land_color": "#CAEDD8"},
    "Macedonia": {"water_color": "#8BD8ED", "land_color": "#D0F7E1"},
    "Malaysia": {"water_color": "#81D5E9", "land_color": "#A3E9C6"},
    "Mexico": {"water_color": "#77D3E7", "land_color": "#BAEBD6"},
    "Montenegro": {"water_color": "#8BD8ED", "land_color": "#D0F7E1"},
    "Namibia": {"water_color": "#7FD5E9", "land_color": "#F4EFE3"},
    "Netherlands": {"water_color": "#77D3E7", "land_color": "#BAEBD6"},
    "NewZealand": {"water_color": "#7CD5E9", "land_color": "#B0EACF"},
    "Nigeria": {"water_color": "#80D5E9", "land_color": "#F4EFE3"},
    "Norway": {"water_color": "#78D4E9", "land_color": "#A9E7CA"},
    "Oman": {"water_color": "#81D5E9", "land_color": "#FAF7F2"},
    "Panama": {"water_color": "#88D8EB", "land_color": "#B9F1CF"},
    "Peru": {"water_color": "#7CD5E9", "land_color": "#9BE5C1"},
    "Philippines": {"water_color": "#7ED5E9", "land_color": "#B2ECCF"},
    "Poland": {"water_color": "#81D5E9", "land_color": "#C8F2DD"},
    "Portugal": {"water_color": "#83D6EB", "land_color": "#CAF4DD"},
    "PuertoRico": {"water_color": "#90D9ED", "land_color": "#D3F8E1"},
    "Qatar": {"water_color": "#8CD8ED", "land_color": "#F4EFE5"},
    "Romania": {"water_color": "#83D6EB", "land_color": "#CCF4DD"},
    "Russia": {"water_color": "#6ED1E5", "land_color": "#A6E5CA"},
    "Senegal": {"water_color": "#86D7EB", "land_color": "#F4EFE3"},
    "Serbia": {"water_color": "#85D7EB", "land_color": "#CEF5DF"},
    "Singapore": {"water_color": "#90D9ED", "land_color": "#F7F7F6"},
    "Slovenia": {"water_color": "#8BD8ED", "land_color": "#C4F4D6"},
    "SouthAfrica": {"water_color": "#7ED5E9", "land_color": "#F4EFE3"},
    "SouthKorea": {"water_color": "#84D6EB", "land_color": "#BAEECF"},
    "Spain": {"water_color": "#7FD5E9", "land_color": "#C6F1DA"},
    "SriLanka": {"water_color": "#87D7EB", "land_color": "#C1F2D6"},
    "Sweden": {"water_color": "#78D4E9", "land_color": "#A9E6CA"},
    "Switzerland": {"water_color": "#89D8EB", "land_color": "#C6F3DA"},
    "Taiwan": {"water_color": "#88D8EB", "land_color": "#B8F0CF"},
    "Thailand": {"water_color": "#7DD5E9", "land_color": "#C3EFDA"},
    "Tunisia": {"water_color": "#82D6EB", "land_color": "#FAF6F0"},
    "Turkey": {"water_color": "#81D5E9", "land_color": "#F4EFE3"},
    "Uganda": {"water_color": "#85D7EB", "land_color": "#CEF5DF"},
    "Ukraine": {"water_color": "#7FD5E9", "land_color": "#C6F0DA"},
    "UnitedArabEmirates": {"water_color": "#87D8EB", "land_color": "#F6F2E9"},
    "UnitedKingdom": {"water_color": "#7CD5E9", "land_color": "#C2EFDA"},
    "UnitedStates": {"water_color": "#78D4E9", "land_color": "#BCECD8"},
    "Uruguay": {"water_color": "#84D7EB", "land_color": "#CDF4DF"},
    "Vietnam": {"water_color": "#7ED5E9", "land_color": "#B2EBCF"},
}

# ISO 3166-1 alpha-2 code -> the COUNTRIES_COLORS key / maps folder name
COUNTRY_CODES = {
    "AL": "Albania", "AD": "Andorra", "AG": "AntiguaBarbuda", "AR": "Argentina", "AU": "Australia",
    "AT": "Austria", "BD": "Bangladesh", "BE": "Belgium", "BT": "Bhutan", "BO": "Bolivia",
    "BW": "Botswana", "BR": "Brazil", "BG": "Bulgaria", "KH": "Cambodia", "CA": "Canada",
    "CL": "Chile", "CO": "Colombia", "CR": "CostaRica", "HR": "Croatia", "CY": "Cyprus",
    "CZ": "Czechia", "DK": "Denmark", "DO": "DominicanRepublic", "EC": "Ecuador", "EE": "Estonia",
    "SZ": "Eswatini", "FO": "FaroeIslands", "FI": "Finland", "FR": "France", "GE": "Georgia",
    "DE": "Germany", "GH": "Ghana", "GR": "Greece", "GT": "Guatemala", "HK": "HongKong",
    "HU": "Hungary", "IS": "Iceland", "IN": "India", "ID": "Indonesia", "IE": "Ireland",
    "IL": "Israel", "IT": "Italy", "JP": "Japan", "JO": "Jordan", "KZ": "Kazakhstan",
    "KE": "Kenya", "KG": "Kyrgyzstan", "LV": "Latvia", "LT": "Lithuania", "LU": "Luxembourg",
    "MK": "Macedonia", "MY": "Malaysia", "MX": "Mexico", "ME": "Montenegro", "NA": "Namibia",
    "NL": "Netherlands", "NZ": "NewZealand", "NG": "Nigeria", "NO": "Norway", "OM": "Oman",
    "PA": "Panama", "PE": "Peru", "PH": "Philippines", "PL": "Poland", "PT": "Portugal",
    "PR": "PuertoRico", "QA": "Qatar", "RO": "Romania", "RU": "Russia", "SN": "Senegal",
    "RS": "Serbia", "SG": "Singapore", "SI": "Slovenia", "ZA": "SouthAfrica", "KR": "SouthKorea",
    "ES": "Spain", "LK": "SriLanka", "SE": "Sweden", "CH": "Switzerland", "TW": "Taiwan",
    "TH": "Thailand", "TN": "Tunisia", "TR": "Turkey", "UG": "Uganda", "UA": "Ukraine",
    "AE": "UnitedArabEmirates", "GB": "UnitedKingdom", "US": "UnitedStates", "UY": "Uruguay",
    "VN": "Vietnam",
}  # fmt: skip

BORDER_COLOR = "#000000"
GLACIER_COLOR = "#FFFFFF"
ROAD_COLOR = "#ACB7CD"
ROAD_STROKE_WIDTH = 1.5

NATIONAL_STROKE_WIDTH = 1
PROVINCE_STROKE_WIDTH = 1
PROVINCE_DASHARRAY = "2,3"

HEIGHT = 800
PADDING = 2
PRECISION = 5

MOSTLY_COVERS_THRESHOLD = 0.5
MINIMUM_AREA = 1e-10
OVERLAY_GAP_POINT_SPACING = 8  # px in the output SVG's coordinate space (HEIGHT=800)

NAME_FIELD_GUESSES = [
    "shapeName",
    "NAME_1",
    "NAME_2",
    "NAME_3",
    "NAME_4",
    "NAME",
    "name",
    "ref",
    "SUBDIVISION_NAME",
]

# For point datasets (e.g. gazetteers) that carry the whole admin hierarchy
# as columns on every row (NAME_1..NAME_4 plus the point's own name), we
# want the point's own, most specific name -- so this is the reverse of
# NAME_FIELD_GUESSES: try the finest NAME_X first, and only fall back to
# the coarse/generic fields if no NAME_X is present at all.
POINT_NAME_FIELD_GUESSES = ["NAME_4", "NAME_3", "NAME_2", "NAME_1", "shapeName", "NAME", "name"]
