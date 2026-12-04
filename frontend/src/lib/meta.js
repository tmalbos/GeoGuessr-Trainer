// Values the backend owns (GET /clues/meta): the frontend must not keep its own copies.
// Filled by loadMeta() during boot, before anything renders.
import { api } from "./api.js";

export let LOCATION_TAGS = [];
export let GENERAL_TAGS = [];
export let DEFAULT_LOCATION = {};
export let REL_TYPES = [];
export let NOTE_TYPES = [];
export let SHADE_FACTORS = [];
export let MAX_SHADE = 0;
export let LAND_COLOR = "";
export let NEAR_UNITS = 0;
export let PROJECTION_KINDS = [];
export let PHOTO_ASPECT = 0;

export async function loadMeta() {
  const m = await api("/clues/meta");
  LOCATION_TAGS = m.location_tags ?? [];
  GENERAL_TAGS = m.general_tags ?? [];
  DEFAULT_LOCATION = m.default_location ?? {};
  REL_TYPES = m.relation_types ?? [];
  NOTE_TYPES = m.note_types ?? [];
  SHADE_FACTORS = m.shade_factors ?? [];
  MAX_SHADE = m.max_shade ?? 0;
  LAND_COLOR = m.land_color ?? "";
  NEAR_UNITS = m.near_units ?? 0;
  PROJECTION_KINDS = m.projection_kinds ?? [];
  PHOTO_ASPECT = m.photo_aspect ?? 0;
}
