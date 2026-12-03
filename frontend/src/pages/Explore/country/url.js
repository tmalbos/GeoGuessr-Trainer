// URL helpers shared by the clue cards, the editors and the region pickers.

/** URL of one of a clue's asset files. `rev` (the file's mtime, sent by the list endpoint) is a
 *  cache-buster: files can be overwritten in place under the same name, so without ?v= the browser
 *  would keep showing the old image until a manual reload. */
export function fileUrl(cc, name, rev) {
  return rev != null ? `/api/clues/${cc}/files/${name}?v=${rev}` : `/api/clues/${cc}/files/${name}`;
}

// The site's own host, taken from its domain. Empty when the link can't be read.
export const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

// A source link: http:// or https:// and no spaces.
export const URL_OK = /^https?:\/\/\S+$/i;
