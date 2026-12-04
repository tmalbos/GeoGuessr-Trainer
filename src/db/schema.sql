-- =============================================================
-- GeoGuessr Trainer DB — SQLite schema
-- Enumerations are CHECK constraints. Dates are UTC ISO-8601 text.
-- "NULLS NOT DISTINCT" uniques are unique indexes over COALESCE(...).
-- =============================================================

-- 1. STRONG ENTITIES
CREATE TABLE IF NOT EXISTS country (
    code             TEXT PRIMARY KEY CHECK (length(code) = 2),
    continent        TEXT NOT NULL CHECK (continent IN (
                         'Africa', 'Antarctica', 'Asia', 'Europe',
                         'North America', 'Oceania', 'South America')),
    name             TEXT NOT NULL UNIQUE,
    flag_url         TEXT NOT NULL UNIQUE,
    web_domain       TEXT NOT NULL UNIQUE,
    capital          TEXT,
    driving_side     TEXT NOT NULL CHECK (driving_side IN ('L', 'R')),
    currency_symbols TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(currency_symbols))
);

CREATE TABLE IF NOT EXISTS biome (
    biome_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name     TEXT NOT NULL,

    CONSTRAINT uq_biome_name UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS game (
    challenge_token TEXT NOT NULL,
    game_id         TEXT NOT NULL,
    map_name        TEXT NOT NULL,
    match_type      TEXT NOT NULL CHECK (match_type IN ('daily', 'challenge', 'duel')),
    round_count     INTEGER NOT NULL,
    time_limit_sec  INTEGER,
    move_type       TEXT NOT NULL CHECK (move_type IN ('moving', 'no_move', 'nmpz')),
    played_at       TEXT NOT NULL,

    PRIMARY KEY (challenge_token, game_id),
    CONSTRAINT chk_game_round_count_positive CHECK (round_count > 0),
    CONSTRAINT chk_game_time_limit_positive CHECK (time_limit_sec IS NULL OR time_limit_sec > 0)
);

CREATE TABLE IF NOT EXISTS road_line (
    road_line_id  INTEGER PRIMARY KEY AUTOINCREMENT,
    rule          TEXT NOT NULL CHECK (rule IN ('whole-country', 'region-dependant', 'urban', 'rural')),

    inner_color   TEXT CHECK (inner_color IN (
                      'white', 'faded white', 'yellow', 'orange-tinted yellow', 'green', 'red', 'orange')),
    inner_count   INTEGER NOT NULL,
    inner_pattern TEXT CHECK (inner_pattern IN ('solid', 'dashed', 'short-dashed', 'squares')),

    outer_color   TEXT CHECK (outer_color IN (
                      'white', 'faded white', 'yellow', 'orange-tinted yellow', 'green', 'red', 'orange')),
    outer_count   INTEGER NOT NULL,
    outer_pattern TEXT CHECK (outer_pattern IN ('solid', 'dashed', 'short-dashed', 'squares')),

    extra_color   TEXT CHECK (extra_color IN (
                      'white', 'faded white', 'yellow', 'orange-tinted yellow', 'green', 'red', 'orange')),
    extra_pattern TEXT CHECK (extra_pattern IN ('solid', 'dashed', 'short-dashed', 'squares')),

    CONSTRAINT chk_road_line_inner_count_range CHECK (inner_count BETWEEN 0 AND 2),
    CONSTRAINT chk_road_line_outer_count_range CHECK (outer_count BETWEEN 0 AND 2),
    CONSTRAINT chk_road_line_inner_fields_consistency CHECK (
        inner_count > 0 OR (inner_color IS NULL AND inner_pattern IS NULL)
    ),
    CONSTRAINT chk_road_line_outer_fields_consistency CHECK (
        outer_count > 0 OR (outer_color IS NULL AND outer_pattern IS NULL)
    ),
    CONSTRAINT chk_road_line_extra_fields_consistency CHECK (extra_color IS NULL OR extra_pattern IS NOT NULL)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_road_line_configuration ON road_line (
    rule,
    COALESCE(inner_color, ''),
    inner_count,
    COALESCE(inner_pattern, ''),
    COALESCE(outer_color, ''),
    outer_count,
    COALESCE(outer_pattern, ''),
    COALESCE(extra_color, ''),
    COALESCE(extra_pattern, '')
);

CREATE TABLE IF NOT EXISTS license_plate (
    license_plate_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    car_type            TEXT NOT NULL CHECK (car_type IN (
                            'normal', 'commercial', 'taxi', 'motorcycle', 'military', 'government', 'electric')),

    front_is_required   INTEGER NOT NULL DEFAULT 1 CHECK (front_is_required IN (0, 1)),
    front_color         TEXT NOT NULL CHECK (front_color IN (
                            'white', 'yellow', 'pastel yellow', 'blue', 'light blue',
                            'green', 'orange', 'brown', 'red', 'black')),
    front_strip_color_1 TEXT CHECK (front_strip_color_1 IN (
                            'white', 'yellow', 'pastel yellow', 'blue', 'light blue',
                            'green', 'orange', 'brown', 'red', 'black')),
    front_strip_side_1  TEXT CHECK (front_strip_side_1 IN ('left', 'right', 'top', 'bottom')),
    front_strip_color_2 TEXT CHECK (front_strip_color_2 IN (
                            'white', 'yellow', 'pastel yellow', 'blue', 'light blue',
                            'green', 'orange', 'brown', 'red', 'black')),
    front_strip_side_2  TEXT CHECK (front_strip_side_2 IN ('left', 'right', 'top', 'bottom')),
    front_letter_color  TEXT NOT NULL CHECK (front_letter_color IN (
                            'white', 'yellow', 'pastel yellow', 'blue', 'light blue',
                            'green', 'orange', 'brown', 'red', 'black')),
    front_shape         TEXT NOT NULL CHECK (front_shape IN ('wide', 'short', 'tall', 'standard')),

    back_color          TEXT CHECK (back_color IN (
                            'white', 'yellow', 'pastel yellow', 'blue', 'light blue',
                            'green', 'orange', 'brown', 'red', 'black')),
    back_strip_color_1  TEXT CHECK (back_strip_color_1 IN (
                            'white', 'yellow', 'pastel yellow', 'blue', 'light blue',
                            'green', 'orange', 'brown', 'red', 'black')),
    back_strip_side_1   TEXT CHECK (back_strip_side_1 IN ('left', 'right', 'top', 'bottom')),
    back_strip_color_2  TEXT CHECK (back_strip_color_2 IN (
                            'white', 'yellow', 'pastel yellow', 'blue', 'light blue',
                            'green', 'orange', 'brown', 'red', 'black')),
    back_strip_side_2   TEXT CHECK (back_strip_side_2 IN ('left', 'right', 'top', 'bottom')),
    back_letter_color   TEXT CHECK (back_letter_color IN (
                            'white', 'yellow', 'pastel yellow', 'blue', 'light blue',
                            'green', 'orange', 'brown', 'red', 'black')),
    back_shape          TEXT CHECK (back_shape IN ('wide', 'short', 'tall', 'standard')),

    CONSTRAINT chk_back_null_when_front_not_required CHECK (
        front_is_required = 1
        OR (
            back_color IS NULL AND
            back_strip_color_1 IS NULL AND
            back_strip_side_1 IS NULL AND
            back_strip_color_2 IS NULL AND
            back_strip_side_2 IS NULL AND
            back_letter_color IS NULL AND
            back_shape IS NULL
        )
    ),
    CONSTRAINT chk_front_colors_distinct CHECK (
        front_color <> front_letter_color
        AND (front_strip_color_1 IS NULL OR front_color <> front_strip_color_1)
        AND (front_strip_color_2 IS NULL OR front_color <> front_strip_color_2)
    ),
    CONSTRAINT chk_back_colors_distinct CHECK (
        back_color IS NULL OR (
            back_color <> back_letter_color
            AND (back_strip_color_1 IS NULL OR back_color <> back_strip_color_1)
            AND (back_strip_color_2 IS NULL OR back_color <> back_strip_color_2)
        )
    ),
    CONSTRAINT chk_front_strip_order CHECK (front_strip_color_2 IS NULL OR front_strip_color_1 IS NOT NULL),
    CONSTRAINT chk_back_strip_order CHECK (back_strip_color_2 IS NULL OR back_strip_color_1 IS NOT NULL),
    CONSTRAINT chk_front_strip1_both_or_none CHECK ((front_strip_color_1 IS NULL) = (front_strip_side_1 IS NULL)),
    CONSTRAINT chk_front_strip2_both_or_none CHECK ((front_strip_color_2 IS NULL) = (front_strip_side_2 IS NULL)),
    CONSTRAINT chk_back_strip1_both_or_none CHECK ((back_strip_color_1 IS NULL) = (back_strip_side_1 IS NULL)),
    CONSTRAINT chk_back_strip2_both_or_none CHECK ((back_strip_color_2 IS NULL) = (back_strip_side_2 IS NULL)),
    CONSTRAINT chk_front_strip_sides_distinct CHECK (
        front_strip_side_1 IS NULL
        OR front_strip_side_2 IS NULL
        OR front_strip_side_1 <> front_strip_side_2
    ),
    CONSTRAINT chk_back_strip_sides_distinct CHECK (
        back_strip_side_1 IS NULL
        OR back_strip_side_2 IS NULL
        OR back_strip_side_1 <> back_strip_side_2
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_license_plate_configuration ON license_plate (
    car_type,
    front_is_required,
    front_color,
    COALESCE(front_strip_color_1, ''),
    COALESCE(front_strip_side_1, ''),
    COALESCE(front_strip_color_2, ''),
    COALESCE(front_strip_side_2, ''),
    front_letter_color,
    front_shape,
    COALESCE(back_color, ''),
    COALESCE(back_strip_color_1, ''),
    COALESCE(back_strip_side_1, ''),
    COALESCE(back_strip_color_2, ''),
    COALESCE(back_strip_side_2, ''),
    COALESCE(back_letter_color, ''),
    COALESCE(back_shape, '')
);

-- 2. WEAK ENTITIES
CREATE TABLE IF NOT EXISTS state (
    state_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    country_code TEXT NOT NULL REFERENCES country(code) ON DELETE CASCADE,
    name         TEXT NOT NULL,

    UNIQUE (country_code, state_id)
);

CREATE TABLE IF NOT EXISTS city (
    city_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    country_code TEXT NOT NULL REFERENCES country(code) ON DELETE CASCADE,
    state_id     INTEGER,
    county       TEXT,
    name         TEXT NOT NULL,
    area_code    TEXT,
    geometry     TEXT NOT NULL,

    UNIQUE (country_code, city_id),
    FOREIGN KEY (country_code, state_id) REFERENCES state(country_code, state_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_city_identity
    ON city (country_code, COALESCE(state_id, -1), COALESCE(county, ''), name);
CREATE INDEX IF NOT EXISTS idx_city_country_code ON city (country_code);
CREATE INDEX IF NOT EXISTS idx_city_country_area_code ON city (country_code, area_code);

CREATE TABLE IF NOT EXISTS round (
    challenge_token    TEXT NOT NULL,
    game_id            TEXT NOT NULL,
    round_number       INTEGER NOT NULL,

    guess_latitude     REAL,
    guess_longitude    REAL,
    guess_country_code TEXT REFERENCES country(code) ON DELETE RESTRICT,
    guess_state        TEXT,
    guess_subregion    TEXT,
    guess_city         TEXT,
    guess_biome_id     INTEGER,
    guess_area_type    TEXT CHECK (guess_area_type IN ('urban', 'rural')),

    real_latitude      REAL NOT NULL,
    real_longitude     REAL NOT NULL,
    real_country_code  TEXT NOT NULL REFERENCES country(code) ON DELETE RESTRICT,
    real_state         TEXT,
    real_subregion     TEXT,
    real_city          TEXT,
    real_biome_id      INTEGER NOT NULL,
    real_area_type     TEXT NOT NULL CHECK (real_area_type IN ('urban', 'rural')),

    score              INTEGER NOT NULL,
    distance_km        REAL,  -- NULL = no guess was made (counts as 0 points in analysis)
    steps              INTEGER NOT NULL,
    time_sec           INTEGER NOT NULL,

    PRIMARY KEY (challenge_token, game_id, round_number),
    FOREIGN KEY (challenge_token, game_id) REFERENCES game(challenge_token, game_id) ON DELETE CASCADE,
    CONSTRAINT fk_round_guess_biome FOREIGN KEY (guess_biome_id) REFERENCES biome(biome_id) ON DELETE RESTRICT,
    CONSTRAINT fk_round_real_biome  FOREIGN KEY (real_biome_id)  REFERENCES biome(biome_id) ON DELETE RESTRICT,

    CONSTRAINT chk_round_round_number_unsigned CHECK (round_number >= 0),
    CONSTRAINT chk_round_score_range CHECK (score BETWEEN 0 AND 5000),
    CONSTRAINT chk_round_steps_unsigned CHECK (steps >= 0),
    CONSTRAINT chk_round_time_sec_unsigned CHECK (time_sec >= 0),
    CONSTRAINT chk_round_distance_unsigned CHECK (distance_km >= 0),
    CONSTRAINT chk_round_guess_latitude_range CHECK (guess_latitude IS NULL OR guess_latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_round_guess_longitude_range CHECK (guess_longitude IS NULL OR guess_longitude BETWEEN -180 AND 180),
    CONSTRAINT chk_round_real_latitude_range CHECK (real_latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_round_real_longitude_range CHECK (real_longitude BETWEEN -180 AND 180)
);

CREATE INDEX IF NOT EXISTS idx_game_played_at ON game (played_at);

CREATE TABLE IF NOT EXISTS round_replay (
    challenge_token TEXT NOT NULL,
    game_id         TEXT NOT NULL,
    round_number    INTEGER NOT NULL,
    events          TEXT NOT NULL,

    PRIMARY KEY (challenge_token, game_id, round_number),
    FOREIGN KEY (challenge_token, game_id, round_number)
        REFERENCES round (challenge_token, game_id, round_number) ON DELETE CASCADE
);

-- 3. MANY-TO-MANY RELATIONSHIP TABLES
CREATE TABLE IF NOT EXISTS state_designs_license_plate (
    country_code     TEXT NOT NULL,
    state_id         INTEGER NOT NULL,
    license_plate_id INTEGER NOT NULL REFERENCES license_plate(license_plate_id) ON DELETE CASCADE,

    PRIMARY KEY (country_code, state_id, license_plate_id),
    FOREIGN KEY (country_code, state_id) REFERENCES state(country_code, state_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS country_issues_license_plate (
    country_code     TEXT NOT NULL REFERENCES country(code) ON DELETE CASCADE,
    license_plate_id INTEGER NOT NULL REFERENCES license_plate(license_plate_id) ON DELETE CASCADE,

    PRIMARY KEY (country_code, license_plate_id)
);

CREATE TABLE IF NOT EXISTS country_paints_road_line (
    country_code TEXT NOT NULL REFERENCES country(code) ON DELETE CASCADE,
    road_line_id INTEGER NOT NULL REFERENCES road_line(road_line_id) ON DELETE CASCADE,

    PRIMARY KEY (country_code, road_line_id)
);
