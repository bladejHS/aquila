const KEY = 'hybrid:skin';
const PICS = ['emblem', 'hero', 'strength', 'endurance'];
const isPic = (v) => typeof v === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
const isText = (v) => typeof v === 'string' && v.length <= 60;

export function parseSkin(raw) {
  if (!raw || typeof raw !== 'object' || raw.kind !== 'hybrid-skin') return null;
  const out = { title: isText(raw.title) ? raw.title.trim() : '' };
  for (const k of PICS) if (isPic(raw[k])) out[k] = raw[k];
  return out.title || PICS.some((k) => out[k]) ? out : null;
}
export function loadSkin() {
  try { return parseSkin(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { return null; }
}
export function saveSkin(skin) {
  if (!skin) { localStorage.removeItem(KEY); return true; }
  try { localStorage.setItem(KEY, JSON.stringify({ kind: 'hybrid-skin', ...skin })); return true; } catch { return false; }
}
