// Motion helpers. Every effect is skipped when the phone asks for reduced motion.
export const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let hapticOn = true;
let iosSwitch = null;
export const setHaptics = (on) => { hapticOn = on; };
/** Android vibrates; iPhone Safari has no vibration API, but toggling a native switch gives a light tap on iOS 18+. */
export function haptic(ms = 8) {
  if (!hapticOn) return;
  if (navigator.vibrate) { navigator.vibrate(ms); return; }
  if (!iosSwitch) {
    iosSwitch = document.createElement('label');
    iosSwitch.setAttribute('aria-hidden', 'true');
    iosSwitch.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0';
    const input = document.createElement('input'); input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
    iosSwitch.appendChild(input); document.body.appendChild(iosSwitch);
  }
  iosSwitch.click();
}

const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/** Number rolling: counts quickly and settles on the value. */
export function roll(el, to, { ms = 650, suffix = '%', from = 0 } = {}) {
  if (calm()) { el.textContent = `${to}${suffix}`; return; }
  const t0 = performance.now();
  const step = (now) => {
    const k = easeOutExpo(Math.min(1, (now - t0) / ms));
    el.textContent = `${Math.round(from + (to - from) * k)}${suffix}`;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Smoothly moves a displayed number to a new value (chart scrubbing). */
export function tweenText(el, to, fmt, ms = 220) {
  const from = Number(el.dataset.v ?? to);
  el.dataset.v = String(to);
  if (calm() || from === to) { el.textContent = fmt(to); return; }
  const t0 = performance.now(); const id = Symbol('tween'); el._tw = id;
  const step = (now) => {
    if (el._tw !== id) return;
    const k = easeOutExpo(Math.min(1, (now - t0) / ms));
    el.textContent = fmt(from + (to - from) * k);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Liquid dual-ring fill from 12 o'clock. */
export function fillRings(root) {
  const arcs = root.querySelectorAll('.arc');
  if (calm()) { arcs.forEach((a) => { a.style.strokeDashoffset = a.dataset.to; }); return; }
  arcs.forEach((a) => { a.style.transition = 'none'; a.style.strokeDashoffset = a.dataset.len; });
  void root.getBoundingClientRect();
  requestAnimationFrame(() => arcs.forEach((a, i) => {
    a.style.transition = `stroke-dashoffset 650ms ${EASE} ${i * 70}ms`;
    a.style.strokeDashoffset = a.dataset.to;
  }));
  root.querySelectorAll('[data-roll]').forEach((el) => roll(el, Number(el.dataset.roll)));
}

/** A physical pendulum: the knob swings, the swing dies out, then it locks on the value. */
export function pendulum(knob, target) {
  if (calm()) { knob.style.left = `${target}%`; return; }
  const t0 = performance.now(); const A = 16; const ms = 1250;
  const step = (now) => {
    const t = (now - t0) / 1000;
    const x = target + A * Math.exp(-t / 0.28) * Math.cos(2 * Math.PI * t / 0.5);
    knob.style.left = `${Math.max(2, Math.min(98, x))}%`;
    if (now - t0 < ms) requestAnimationFrame(step);
    else { knob.style.left = `${target}%`; knob.classList.add('lock'); }
  };
  requestAnimationFrame(step);
}

/** Shared element transition: the button grows to fill the screen, then the next screen takes its place. */
export function expandFrom(el, bg, onCovered) {
  if (calm() || !el.animate) { onCovered(); return; }
  const r = el.getBoundingClientRect();
  const m = document.createElement('div'); m.className = 'morph';
  document.body.appendChild(m);
  const from = { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: getComputedStyle(el).borderRadius, opacity: 1 };
  const to = { left: '0px', top: '0px', width: `${innerWidth}px`, height: `${innerHeight}px`, borderRadius: '0px', opacity: 1 };
  m.animate([{ ...from, backgroundColor: getComputedStyle(el).backgroundColor }, { ...to, backgroundColor: bg }], { duration: 560, easing: EASE, fill: 'forwards' })
    .finished.then(() => {
      onCovered();
      m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }).finished.then(() => m.remove());
    });
}

/** A soft radial wave where the finger touched an SVG. */
export function ripple(svg, clientX, clientY, color = '#FF9A52') {
  if (calm() || !(svg instanceof SVGSVGElement)) return;
  const pt = svg.createSVGPoint(); pt.x = clientX; pt.y = clientY;
  const m = svg.getScreenCTM(); if (!m) return;
  const p = pt.matrixTransform(m.inverse());
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('cx', String(p.x)); c.setAttribute('cy', String(p.y)); c.setAttribute('r', '2');
  c.setAttribute('fill', 'none'); c.setAttribute('stroke', color); c.setAttribute('stroke-width', '1.4');
  svg.appendChild(c);
  c.animate([{ r: '2px', opacity: 0.8 }, { r: '30px', opacity: 0 }], { duration: 700, easing: EASE }).finished.then(() => c.remove());
}

/** Cards in a horizontal scroller drift against the scroll a little: depth without extra motion. */
export function parallax(scroller) {
  const cards = [...scroller.querySelectorAll('.cr')];
  const update = () => {
    const mid = scroller.getBoundingClientRect().left + scroller.clientWidth / 2;
    for (const c of cards) {
      const r = c.getBoundingClientRect(); const d = (r.left + r.width / 2 - mid) / scroller.clientWidth;
      const inner = c.firstElementChild;
      if (inner instanceof HTMLElement) inner.style.transform = `translateX(${(-d * 18).toFixed(1)}px)`;
      c.style.opacity = String(Math.max(0.55, 1 - Math.abs(d) * 0.5).toFixed(2));
    }
  };
  if (!calm()) scroller.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
}

/** Collapses an element upward and fades it, then calls done. */
export function collapseUp(el, done) {
  if (calm() || !el.animate) { done(); return; }
  const h = el.getBoundingClientRect().height;
  el.style.overflow = 'hidden';
  el.animate([{ height: `${h}px`, opacity: 1, transform: 'translateY(0)' }, { height: '0px', opacity: 0, transform: 'translateY(-16px)', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px' }], { duration: 420, easing: EASE, fill: 'forwards' })
    .finished.then(done);
}
