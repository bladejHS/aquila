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
  // IndexedDB poate să nu răspundă deloc (Safari privat): după 1,5 s mergem mai departe fără melodie
  const timeout = new Promise((res) => setTimeout(() => res(null), 1500));
  return Promise.race([getSongRaw(), timeout]);
}
async function getSongRaw() {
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
  if (!me.ctx) return fadeOutVol(me, ms);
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

/* ───────── melodie din link: YouTube (player oficial, vizibil) sau fișier audio direct ───────── */
export function parseLink(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  let u;
  try { u = new URL(s); } catch { return null; }
  const host = u.hostname.replace(/^www\.|^m\./, '');
  const t = u.searchParams.get('t') || u.searchParams.get('start');
  const start = t ? (/^\d+$/.test(t) ? +t : ((+(t.match(/(\d+)m/) || [])[1] || 0) * 60 + (+(t.match(/(\d+)s/) || [])[1] || 0))) : null;
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (/(^|\.)youtube\.com$/.test(host) || host === 'music.youtube.com') {
    id = u.searchParams.get('v') || (u.pathname.match(/^\/(shorts|embed|live)\/([\w-]{6,})/) || [])[2] || null;
  }
  if (id && /^[\w-]{6,20}$/.test(id)) return { type: 'yt', id, start };
  if (/^https?:$/.test(u.protocol) && /\.(mp3|m4a|aac|ogg|oga|wav|opus)(\?|$)/i.test(u.pathname + u.search)) return { type: 'audio', url: u.href, start };
  if (/spotify\.com|apple\.com|deezer\.com|soundcloud\.com/.test(host)) return { type: 'unsupported', host };
  return null;
}

let ytReady = null;
function loadYT() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytReady) return ytReady;
  ytReady = new Promise((res, rej) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
    sc.onerror = () => rej(new Error('yt')); document.head.appendChild(sc);
  });
  return ytReady;
}

// Pregătește playerul (fără sunet încă). play() trebuie chemat din atingerea utilizatorului.
export function prepareLink(link, el, start, dur, { onEnd } = {}) {
  if (link.type === 'audio') {
    const a = new Audio(); a.src = link.url; a.preload = 'auto'; a.playsInline = true;
    let timer;
    const stop = () => { clearTimeout(timer); try { a.pause(); } catch { /* */ } };
    return {
      play() {
        a.play().then(() => { try { a.currentTime = start; } catch { /* */ } }).catch(() => {});
        timer = setTimeout(() => { stop(); onEnd?.(); }, dur * 1000);
      },
      playing: () => !a.paused, stop,
    };
  }
  let player = null; let want = false; let timer;
  const api = {
    play() { want = true; if (player) { try { player.playVideo(); } catch { /* */ } } timer = setTimeout(() => { api.stop(); onEnd?.(); }, (dur + 1) * 1000); },
    playing: () => { try { return player?.getPlayerState?.() === 1; } catch { return false; } },
    stop() { clearTimeout(timer); try { player?.stopVideo?.(); player?.destroy?.(); } catch { /* */ } player = null; },
  };
  loadYT().then((YT) => {
    player = new YT.Player(el, {
      width: '100%', height: '100%', videoId: link.id,
      host: 'https://www.youtube-nocookie.com',
      playerVars: { start: Math.floor(start), end: Math.floor(start + dur), playsinline: 1, rel: 0, controls: 1, modestbranding: 1 },
      events: {
        onReady: () => { if (want) { try { player.playVideo(); } catch { /* */ } } },
        onStateChange: (e) => { if (e.data === 0) { api.stop(); onEnd?.(); } },
      },
    });
  }).catch(() => {});
  return api;
}

/* ───────── melodia AQUILA, criptată în aplicație: se deblochează o singură dată cu codul primit ───────── */
function b32(code) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const s = String(code).toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, val = 0; const out = [];
  for (const c of s) { val = (val << 5) | A.indexOf(c); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return new Uint8Array(out);
}
export async function decryptBundled(code, bytes) {
  const key = b32(code);
  if (key.length !== 16) throw new Error('cod');
  const buf = new Uint8Array(bytes);
  if (String.fromCharCode(...buf.slice(0, 4)) !== 'AQI1') throw new Error('fișier');
  const k = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['decrypt']);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(4, 16), additionalData: new TextEncoder().encode('aquila-intro-v1') }, k, buf.slice(16));
}
export async function unlockBundled(code) {
  const res = await fetch('assets/intro.bin', { cache: 'no-store' });
  if (!res.ok) throw new Error('rețea');
  const pt = await decryptBundled(code, await res.arrayBuffer());
  const file = new File([pt], 'Câștig fiecare secundă.mp3', { type: 'audio/mpeg' });
  await putSong(file);
  return file.name;
}

/* ───────── pornire automată la deschidere (fără atingere) ─────────
   Browserele permit sunet fără atingere doar uneori (ex. aplicație instalată pe Android). Pe iPhone e blocat mereu,
   așa că, dacă nu merge, întoarcem null și deschiderea cere o atingere. Fără Web Audio aici: un AudioContext pornit fără
   gest rămâne suspendat și ar tăia sunetul. */
export function tryAutoplay(rec, start = 0, dur = 25) {
  return new Promise((resolve) => {
    stopSong(true);
    const url = URL.createObjectURL(rec.blob);
    const a = new Audio(url); a.preload = 'auto'; a.playsInline = true;
    let settled = false;
    const done = (ok) => { if (settled) return; settled = true; if (!ok) { try { a.pause(); a.removeAttribute('src'); a.load(); } catch { /* */ } URL.revokeObjectURL(url); resolve(null); return; } 
      const me = { a, ctx: null, gain: null, url, t: setTimeout(() => fadeOutVol(me, 2500), Math.max(1, dur - 2.5) * 1000) };
      cur = me; resolve(me); };
    a.addEventListener('loadedmetadata', () => {
      if (settled) return;
      try { a.currentTime = Math.min(start, Math.max(0, a.duration - 1)); } catch { /* */ }
      a.play().then(() => done(true)).catch(() => done(false));
    }, { once: true });
    a.addEventListener('error', () => done(false), { once: true });
    setTimeout(() => done(false), 2500);
  });
}
function fadeOutVol(me, ms) {
  clearTimeout(me.t);
  const steps = 25; let i = 0; const v0 = me.a.volume;
  const iv = setInterval(() => { i++; try { me.a.volume = Math.max(0, v0 * (1 - i / steps)); } catch { /* */ } if (i >= steps) { clearInterval(iv); try { me.a.pause(); } catch { /* */ } URL.revokeObjectURL(me.url); } }, ms / steps);
}
export const songPlaying = () => !!cur && !cur.a.paused;
