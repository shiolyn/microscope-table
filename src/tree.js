// Reading and changing a plain state tree by path. No DOM, no network.
export function getPath(o, path) { return path.split('/').reduce((x, k) => (x == null ? x : x[k]), o); }
const isEmpty = v => v == null || (typeof v === 'object' && Object.keys(v).length === 0);
/** Same shape Firebase would store: no undefined, no empty branches. */
export function tidy(v) {
  if (v === undefined || v === null) return null;
  if (typeof v !== 'object') return v;
  const o = {}; for (const k in v) { const x = tidy(v[k]); if (x !== null) o[k] = x; }
  return isEmpty(o) ? null : o;
}
export function applyPatch(root, patch) {
  let out = { ...root };
  for (const path in patch) {
    const keys = path.split('/'), v = tidy(patch[path]), trail = [];
    let node = out;
    for (let i = 0; i < keys.length - 1; i++) { trail.push(node); node[keys[i]] = { ...(node[keys[i]] || {}) }; node = node[keys[i]]; }
    const last = keys[keys.length - 1];
    if (v === null) { delete node[last]; for (let i = trail.length - 1; i >= 0; i--) if (isEmpty(trail[i][keys[i]])) delete trail[i][keys[i]]; } else node[last] = v;
  }
  return out;
}
