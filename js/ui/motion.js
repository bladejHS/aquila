// Sistemul de mișcare GRIND: scurt, precis, fără animații permanente; totul se oprește la „Reduce Motion”.
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let hapticsOn = true;
export const setHaptics = (on) => { hapticsOn = on; };
// vibrație doar la acțiunile importante (Android; Safari pe iPhone nu expune vibrația paginilor web)
export function haptic(p = 12) { if (hapticsOn && navigator.vibrate) try { navigator.vibrate(p); } catch { /* */ } }

const host = () => document.getElementById('overlay');

/* ───── 2. începutul antrenamentului: tranziție de 520 ms ───── */
export function cinematicStart(label, then) {
  haptic(25);
  if (reduced()) { then?.(); return; }
  const el = document.createElement('div'); el.className = 'wstart'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<i class="ws-bar"></i><p class="brush ws-t">${label}</p>`;
  document.body.appendChild(el);
  setTimeout(() => then?.(), 300);
  setTimeout(() => el.remove(), 620);
}

/* ───── 7. numărătoare animată ───── */
export function countTo(el, to, ms = 900, from = 0) {
  if (!el) return;
  if (reduced()) { el.textContent = to.toLocaleString('ro-RO'); return; }
  const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / ms); const e = 1 - (1 - k) ** 3; el.textContent = Math.round(from + (to - from) * e).toLocaleString('ro-RO'); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ───── 6 / 8 / 9. momente de celebrare, afișate pe rând ───── */
const queue = []; let showing = false;
export function celebrate(item) { queue.push(item); if (!showing) next(); }
function next() {
  const it = queue.shift(); if (!it) { showing = false; return; }
  showing = true;
  const el = document.createElement('div'); el.className = `cele k-${it.kind}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', it.title);
  el.innerHTML = it.kind === 'level'
    ? `<div class="cele-in"><div class="cele-crown">${it.icon}</div><p class="tagline">Nivel nou</p><p class="brush cele-lv">Nivelul ${it.level}</p><p class="cele-sub">${it.title}</p><button class="btn pri mt24" data-c="ok">Continuă</button></div>`
    : `<div class="cele-in"><div class="badge big on">${it.icon}</div><p class="tagline">Realizare deblocată</p><p class="brush cele-name">${it.title}</p><p class="cele-sub">${it.desc}</p><p class="cele-xp">+${it.xp} XP</p><button class="btn pri mt24" data-c="ok">Continuă</button></div>`;
  host().appendChild(el);
  haptic(it.kind === 'level' ? [30, 60, 30] : 20);
  const close = () => { el.classList.add('out'); setTimeout(() => { el.remove(); next(); }, reduced() ? 0 : 220); };
  el.addEventListener('click', (e) => { if (e.target.closest('[data-c="ok"]') || e.target === el) close(); });
}

/* ───── 10. mesajul antrenorului: indicator de scriere, apoi textul apare treptat ───── */
export function typeIn(el, ms = 850) {
  if (!el) return;
  const text = el.dataset.msg || el.textContent;
  if (reduced()) { el.textContent = text; return; }
  el.innerHTML = '<span class="typing" aria-label="Antrenorul scrie"><i></i><i></i><i></i></span>';
  setTimeout(() => {
    el.innerHTML = text.split(' ').map((w, i) => `<span class="w" style="animation-delay:${Math.min(i * 28, 900)}ms">${w} </span>`).join('');
  }, ms);
}

/* ───── 11. parallax foarte subtil pe imaginile mari ───── */
let px = false;
export function parallax() {
  if (px || reduced()) return; px = true;
  let tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      document.querySelectorAll('.ghero-img, .chero-img, .tcard > img').forEach((img) => { img.style.transform = `translate3d(0, ${Math.min(48, y * 0.12).toFixed(1)}px, 0)`; });
      tick = false;
    });
  }, { passive: true });
}
