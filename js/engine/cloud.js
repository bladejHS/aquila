// HYBRID ↔ NUTRIX through Supabase (project "workshift"), without accounts (2026-12-13, the user: no e-mail, the code
// typed only once). HYBRID makes a random link code on first use; the cloud keeps one row per code and app, reachable only
// through the functions sync_put / sync_get, which store the code's SHA-256. NUTRIX gets the code once, pasted in Plan.
export const CLOUD_URL = 'https://djbxltgdxaxvuvxdaivx.supabase.co';
const API_KEY = 'sb_publishable_xBN03Tq9_tLZy2hNtgkEUA_jtDF0wr8';
const CODE_KEY = 'hybrid:link';
const SYNC_KEY = 'hybrid:sync';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const readJson = (k, fallback) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : fallback; } catch { return fallback; } };
const writeJson = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full: the next save retries */ } };

export const syncInfo = () => ({ modified: 0, pushed: 0, ...readJson(SYNC_KEY, {}) });
export const setSyncInfo = (patch) => writeJson(SYNC_KEY, { ...syncInfo(), ...patch });

/** XXXX-XXXX-XXXX-XXXX from 16 characters of a 32-letter alphabet without look-alikes (80 bits). */
export function normalizeCode(raw) {
  const c = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return c.length === 16 && [...c].every((ch) => ALPHABET.includes(ch)) ? c.match(/.{4}/g).join('-') : null;
}
export function linkCode() { try { return normalizeCode(localStorage.getItem(CODE_KEY)); } catch { return null; } }
export function setLinkCode(code) { try { localStorage.setItem(CODE_KEY, code); } catch { /* storage blocked: sync stays off */ } writeJson(SYNC_KEY, null); }
export function ensureCode() {
  const have = linkCode(); if (have) return have;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const code = normalizeCode([...bytes].map((b) => ALPHABET[b % 32]).join(''));
  setLinkCode(code); return code;
}

async function rpc(fn, body) {
  const res = await fetch(`${CLOUD_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) { const err = new Error(data?.message || `HTTP ${res.status}`); err.status = res.status; throw err; }
  return data;
}

/** The row of one app ('hybrid' or 'nutrix') for a code, or null. */
export async function pull(app, code = linkCode()) {
  if (!code) return null;
  const rows = await rpc('sync_get', { p_key: code, p_app: app });
  return Array.isArray(rows) && rows[0] ? rows[0] : null;
}

export async function push(app, data, code = linkCode()) {
  if (!code) return false;
  await rpc('sync_put', { p_key: code, p_app: app, p_data: data });
  return true;
}
