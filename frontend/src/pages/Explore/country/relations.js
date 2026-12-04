// Relations between clues.
export const REL_LABEL = { same_as: "Same as", similar_to: "Similar to", group: "Group" };

export const VERBS = ["has", "uses"];
const PLURAL = { has: "have", uses: "use" };
/** "uses" -> "use" when more than one country shares the clue. */
export const verbFor = (verb, n) => (n === 1 ? verb : PLURAL[verb] ?? verb);

/** ["A"] -> "A", ["A","B"] -> "A and B", ["A","B","C"] -> "A, B and C" */
export const joinNames = (names) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export const uniq = (a) => [...new Set(a)];
export const relsOf = (clue, type) => (clue.relations ?? []).filter((r) => r.type === type);
export const sameRel = (a, b) => a.type === b.type && a.cc === b.cc && a.id === b.id;
