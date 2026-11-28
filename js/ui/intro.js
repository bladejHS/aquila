// Melodia de pornire: fișierul ales de utilizator stă doar în IndexedDB, pe dispozitiv.
const DB = 'aquila-media';
const KEY = 'intro';

function open() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function putSong(file) {
  const d = await open();
  await new Promise((res, rej) => {
    const tx = d.transaction('files', 'readwrite');
    tx.objectStore('files').put({ blob: file, name: file.name, type: file.type, size: file.size }, KEY);
    tx.oncomplete = res; tx.onerror = () => rej(tx.error);
  });
}

export async function getSong() {
  try {
    const d = await open();
    return await new Promise((res) => {
      const r = d.transaction('files').objectStore('files').get(KEY);
      r.onsuccess = () => res(r.result || null); r.onerror = () => res(null);
    });
  } catch { return null; }
}

export async function delSong() {
  try {
    const d = await open();
    await new Promise((res) => { const tx = d.transaction('files', 'readwrite'); tx.objectStore('files').delete(KEY); tx.oncomplete = res; tx.onerror = res; });
  } catch { /* nimic de șters */ }
}

let cur = null;
// Trebuie apelată direct din gestul utilizatorului (atingere), altfel browserul blochează sunetul.
export function playSong(rec, start = 0, dur = 25) {
  stopSong(true);
  const url = URL.createObjectURL(rec.blob);
  const a = new Audio(url);
  a.preload = 'auto'; a.muted = true; a.playsInline = true;
  let ctx = null; let gain = null;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    gain = ctx.createGain(); gain.gain.value = 1;
    ctx.createMediaElementSource(a).connect(gain).connect(ctx.destination);
  } catch { /* fără Web Audio: fără fade */ }
  const unmute = () => { a.muted = false; };
  a.addEventListener('loadedmetadata', () => { try { a.currentTime = Math.min(start, Math.max(0, a.duration - 1)); } catch { unmute(); } }, { once: true });
  a.addEventListener('seeked', unmute, { once: true });
  if (!start) a.addEventListener('playing', unmute, { once: true });
  a.play().catch(() => {});
  const me = { a, ctx, gain, url, t: setTimeout(() => fadeOut(me, 2500), Math.max(1, dur - 2.5) * 1000) };
  cur = me;
  return me;
}

function fadeOut(me, ms) {
  clearTimeout(me.t);
  const end = () => { try { me.a.pause(); } catch { /* */ } URL.revokeObjectURL(me.url); try { me.ctx?.close(); } catch { /* */ } };
  if (me.gain && me.ctx) {
    const t = me.ctx.currentTime;
    me.gain.gain.cancelScheduledValues(t); me.gain.gain.setValueAtTime(me.gain.gain.value, t);
    me.gain.gain.linearRampToValueAtTime(0.0001, t + ms / 1000);
    setTimeout(end, ms + 50);
  } else end();
}

export function stopSong(fast = false) {
  if (!cur) return;
  fadeOut(cur, fast ? 200 : 800); cur = null;
}
