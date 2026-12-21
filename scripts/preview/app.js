/* Anzeyl preview app: one page, hash routes, no framework.
   The real site is the Next.js build in web/. This file only exists so the design can be clicked
   through on a static preview host: accounts, enquiries and scores stay in this browser. */
{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOVER = matchMedia('(hover:hover)').matches;
const DATA = JSON.parse($('#data').textContent);
const ROUTES = JSON.parse($('#routes').textContent); // name -> title
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const main = $('#main');
let disposers = [];
const onDispose = f => disposers.push(f);

/* ---------- storage (falls back to memory when the browser blocks it) ---------- */
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return k in mem ? mem[k] : d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { mem[k] = v; } },
  del(k) { try { localStorage.removeItem(k); } catch { delete mem[k]; } },
};
const db = () => store.get('anz_demo', { users: {}, me: null, leads: [], practice: {}, attempts: [] });
const save = d => store.set('anz_demo', d);
const me = () => { const d = db(); return d.me ? d.users[d.me] : null; };

/* ---------- visitor name (opt-in) ---------- */
const okName = v => typeof v === 'string' && v.length > 0 && v.length <= 40 && /^[\p{L}\p{M} .'-]+$/u.test(v);
const getName = () => { const v = store.get('anz_name', null); return okName(v) ? v : null; };
const nameListeners = new Set();
const setName = full => { const f = String(full).trim().split(/\s+/)[0]; if (okName(f)) { store.set('anz_name', f); nameListeners.forEach(f => f()); } };
const forgetName = () => { store.del('anz_name'); nameListeners.forEach(f => f()); };

/* ---------- canvas loop, only while visible ---------- */
function loop(cv, draw) {
  const ctx = cv.getContext('2d'); if (!ctx) return;
  let w = 0, h = 0, seen = false, raf = 0, rt = 0, alive = true;
  const t0 = performance.now();
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); draw(ctx, w, h, (performance.now() - t0) / 1000); };
  const onResize = () => { clearTimeout(rt); rt = setTimeout(size, 150); };
  size(); addEventListener('resize', onResize, { passive: true });
  const run = () => alive && seen && !document.hidden && !RM;
  const tick = now => { draw(ctx, w, h, (now - t0) / 1000); if (run()) raf = requestAnimationFrame(tick); };
  const sync = () => { cancelAnimationFrame(raf); if (run()) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; sync(); }); io.observe(cv);
  document.addEventListener('visibilitychange', sync);
  onDispose(() => { alive = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', sync); });
}

/* ---------- hero orb ---------- */
let px = 0, py = 0;
if (!RM && HOVER) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
let stirOrb = () => {};
function orb(cv, k, cap) {
  const box = cv.parentElement, N = 2200, P = [], g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i, u = Math.random() * 2 - 1, v = Math.random() * Math.PI * 2, w = Math.sqrt(1 - u * u);
    P.push({ b: [Math.cos(th) * r, y, Math.sin(th) * r], d: [w * Math.cos(v), u, w * Math.sin(v)], s: .4 + Math.random() * .9, ox: 0, oy: 0, vx: 0, vy: 0 }); }
  let chaos = 0, target = 0, pulse = 0, idle = 0, state = 'idle', mx = -1e4, my = -1e4, last = 0, cs = '';
  const say = (t, force) => { if (!cap || (!force && cs === t)) return; cs = t; const n = getName();
    cap.textContent = { idle: n ? `Hi ${n}. Type today's problem and watch it get solved.` : 'Move through it. Type a problem and watch it get solved.', busy: n ? `Reading your problem, ${n}` : 'Reading your problem', solved: n ? `Solved, ${n}. That is what we do.` : 'Solved. That is what we do.' }[t]; };
  say('idle');
  const onName = () => say(cs || 'idle', true); nameListeners.add(onName); onDispose(() => nameListeners.delete(onName));
  const stir = a => { target = Math.min(1, target + a); state = 'busy'; say('busy'); clearTimeout(idle); idle = setTimeout(() => { target = 0; state = 'solving'; }, 900); };
  stirOrb = () => stir(.22);
  box.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  box.addEventListener('pointerleave', () => { mx = my = -1e4; });
  box.addEventListener('pointerdown', () => stir(.9));
  onDispose(() => { clearTimeout(idle); stirOrb = () => {}; });
  loop(cv, (c, w, h, t) => {
    const dt = Math.min(.05, Math.max(0, t - last)); last = t;
    chaos += (target - chaos) * Math.min(1, dt * (target > chaos ? 8 : 2.2));
    if (state === 'solving' && chaos < .04) { state = 'solved'; pulse = 1; say('solved'); setTimeout(() => { if (state === 'solved') { state = 'idle'; say('idle'); } }, 3200); }
    pulse = Math.max(0, pulse - dt * .9);
    c.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * .34 / 1.5 * k, cx = w / 2, cy = h / 2, a = t * .25 + px * .8, ca = Math.cos(a), sa = Math.sin(a), tl = .35 + py * .5, ct = Math.cos(tl), st = Math.sin(tl);
    if (pulse > 0) { c.beginPath(); c.arc(cx, cy, R * (1.1 + (1 - pulse) * .9), 0, Math.PI * 2); c.strokeStyle = `rgba(255,106,43,${pulse * .5})`; c.lineWidth = 2; c.stroke(); }
    for (const q of P) {
      const p = q.b, n = 1 + .11 * Math.sin(p[0] * 3 + t * 1.1) * Math.cos(p[1] * 4 - t * .8) + .08 * Math.sin(p[2] * 5 + t * 1.4);
      const kk = chaos * q.s * (.9 + .25 * Math.sin(t * 3 + q.s * 9));
      const x = p[0] * n + q.d[0] * kk, y = p[1] * n + q.d[1] * kk, z = p[2] * n + q.d[2] * kk;
      const x1 = x * ca - z * sa, z1 = x * sa + z * ca, y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      const s = 1 / (1.9 - z2 * .5); let X = cx + x1 * R * s * 2.05, Y = cy + y2 * R * s * 2.05;
      const dx = X + q.ox - mx, dy = Y + q.oy - my, d2 = dx * dx + dy * dy, rad = 90;
      if (d2 < rad * rad) { const d = Math.sqrt(d2) || 1, f = (1 - d / rad) * 900 * dt; q.vx += dx / d * f; q.vy += dy / d * f; }
      q.vx += -q.ox * 12 * dt; q.vy += -q.oy * 12 * dt; q.vx *= .86; q.vy *= .86; q.ox += q.vx; q.oy += q.vy; X += q.ox; Y += q.oy;
      const dep = (z2 + 1.2) / 2.4, mix = Math.min(1, (x1 + 1) / 2 + chaos * .6 + pulse * .4);
      c.fillStyle = `rgba(${Math.round(80 + 175 * mix)},${Math.round(64 + 42 * mix)},${Math.round(240 - 197 * mix)},${.28 + dep * .72})`;
      const sz = .8 + dep * 2; c.fillRect(X - sz / 2, Y - sz / 2, sz, sz);
    }
  });
}

/* ---------- dot wave: gathers into the Anzeyl mark as it scrolls into view ---------- */
const MARK_A = 'M50.6 17.5 L89 80.5 L75.6 80.5 L50.2 37.5 L24.8 80.5 L11.4 80.5 Z';
const MARK_S = 'M10.6 84.4 C21 72 35.5 58.5 50.5 51.2 C63.5 45 78 39.5 93.8 34.6 C89.5 37.5 87 42.5 85.2 47 C75.5 51.5 62 58.5 48.4 69 C40.5 75 34.5 80.5 29.8 84.4 Z';
function wave(cv) {
  const wrap = cv.parentElement, cols = 90, rows = 26, N = cols * rows;
  const probe = document.createElement('canvas').getContext('2d'), A = new Path2D(MARK_A), S = new Path2D(MARK_S), marks = [];
  for (let y = 14; y <= 88; y += 1.55) for (let x = 8; x <= 96; x += 1.55) { const sw = probe.isPointInPath(S, x, y); if (sw || probe.isPointInPath(A, x, y)) marks.push({ x, y, sw }); }
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const order = marks.map((_, i) => i).sort(() => rnd() - .5), step = Math.max(1, marks.length / N);
  const target = Array.from({ length: N }, (_, i) => (i * step < marks.length ? marks[order[Math.floor(i * step)]] : null)), delay = Array.from({ length: N }, () => rnd());
  let prog = RM ? 1 : 0; const ease = v => 1 - Math.pow(1 - v, 3);
  // Interactive once formed (matches DotWave.tsx): dots scatter from the pointer and spring back, taps ripple.
  const ox = new Float32Array(N), oy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  let mx = -1e4, my = -1e4, mOn = false; const ripples = [], R = 95;
  const at = e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  if (!RM) {
    cv.addEventListener('pointermove', e => { at(e); mOn = true; });
    cv.addEventListener('pointerdown', e => { at(e); mOn = e.pointerType === 'mouse'; ripples.push({ x: mx, y: my, t0: performance.now() / 1000 }); if (ripples.length > 4) ripples.shift(); });
    cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mOn = false; });
    cv.addEventListener('pointerleave', () => { mOn = false; }); cv.addEventListener('pointercancel', () => { mOn = false; });
  }
  loop(cv, (c, w, h, t) => {
    const now = performance.now() / 1000; while (ripples.length && now - ripples[0].t0 > 1.4) ripples.shift();
    const sweep = ((t % 6) / 6) * 1.8 - .4;
    if (!RM) { const r = cv.getBoundingClientRect(); const want = Math.min(1, Math.max(0, (innerHeight * .92 - r.top) / (r.height * 1.15))); prog += (want - prog) * .06; }
    wrap.style.setProperty('--p', prog.toFixed(3)); c.clearRect(0, 0, w, h);
    const size = Math.min(h * .96, w * .62), cx = w / 2, cy = h / 2;
    for (let j = 0; j < rows; j++) { const z = j / (rows - 1); for (let i = 0; i < cols; i++) {
      const k = j * cols + i, x = i / (cols - 1);
      const y = Math.sin(x * 6 + t * .9 + z * 2) * .5 + Math.sin(x * 11 - t * .6 + z * 5) * .25 + Math.cos(z * 4 + t * .5) * .3;
      const pp = .45 + z * .55, wx = w / 2 + (x - .5) * w * 1.25 * pp, wy = h * .18 + z * h * .62 - y * h * .16 * pp, a0 = .08 + z * .75, s0 = .6 + z * 1.6;
      const tg = target[k], local = ease(Math.min(1, Math.max(0, prog * 1.35 - delay[k] * .35)));
      if (!tg) { const a = a0 * (1 - local); if (a < .01) continue; c.fillStyle = (y > .55 && z > .5) ? `rgba(255,106,43,${a})` : `rgba(255,255,255,${a * .85})`; c.fillRect(wx, wy, s0, s0); continue; }
      const br = Math.sin(t * 1.6 + delay[k] * 12) * .6 * local;
      const tx = cx + (tg.x - 50) / 100 * size + br, ty = cy + (tg.y - 50) / 100 * size;
      const px = wx + (tx - wx) * local, py = wy + (ty - wy) * local;
      let fx = 0, fy = 0;
      if (local > .3) {
        const qx = px + ox[k], qy = py + oy[k];
        if (mOn) { const dx = qx - mx, dy = qy - my, d = Math.hypot(dx, dy) || 1; if (d < R) { const f = (1 - d / R) ** 2 * 2.4; fx += dx / d * f; fy += dy / d * f; } }
        for (const rp of ripples) { const age = now - rp.t0, ring = age * 380, dx = px - rp.x, dy = py - rp.y, d = Math.hypot(dx, dy) || 1, off = Math.abs(d - ring);
          if (off < 36) { const f = (1 - off / 36) * 3.2 * (1 - age / 1.4); fx += dx / d * f; fy += dy / d * f; } }
      }
      vx[k] = (vx[k] + fx - ox[k] * .07) * .84; vy[k] = (vy[k] + fy - oy[k] * .07) * .84; ox[k] += vx[k]; oy[k] += vy[k];
      const push = Math.min(1, Math.hypot(ox[k], oy[k]) / 14);
      const glow = Math.max(0, 1 - Math.abs((tg.x + (100 - tg.y) * .45) / 145 - sweep) / .09) * local;
      const sz = (s0 + (2.3 - s0) * local) * (1 + push * .7 + glow * .45), a = Math.min(1, a0 + (.97 - a0) * local);
      const g = Math.round(116 + 30 * Math.sin(tg.x / 14) + 60 * Math.max(push, glow));
      c.fillStyle = local > .5 ? (tg.sw ? `rgba(255,${Math.min(220, g)},${Math.round(43 + 90 * glow)},${a})` : `rgba(255,255,255,${a})`) : ((y > .55 && z > .5) ? `rgba(255,106,43,${a})` : `rgba(255,255,255,${a * .85})`);
      c.fillRect(px + ox[k] - sz / 2, py + oy[k] - sz / 2, sz, sz); } }
  });
}
/* ---------- solver (matches web/src/components/Solver.tsx) ---------- */
// The examples are read from the page's hidden sizer spans, so the preview never drifts from the site's copy.
function solver(sv) {
  const col = c => $$(`.${c} .vs`, sv).map(x => x.textContent);
  const P = col('ask'), A = col('ai'), R = col('res'), N = P.length;
  const dots = $('.dots', sv.parentElement), askT = $('.ask .vt', sv), fA = $('.ai .vt', sv), fR = $('.res .vt', sv);
  const pp = $('.pp-btn', dots), pick = $$('button:not(.pp-btn)', dots);
  let si = 0, auto = 0, typer = 0, t1 = 0, t2 = 0, playing = !RM, held = false;
  const show = i => { si = i; pick.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    sv.classList.remove('s1', 's2'); clearInterval(typer); clearTimeout(t1); clearTimeout(t2);
    if (RM) askT.textContent = P[i]; else { let n = 0; askT.textContent = ''; typer = setInterval(() => { askT.textContent = P[i].slice(0, ++n); if (n >= P[i].length) clearInterval(typer); }, 26); }
    const d = RM ? 0 : P[i].length * 26 + 250;
    t1 = setTimeout(() => { fA.textContent = A[i]; fR.textContent = R[i]; sv.classList.add('s1'); }, d);
    t2 = setTimeout(() => sv.classList.add('s2'), RM ? 0 : d + 900); };
  const paint = () => { if (!pp) return; pp.textContent = playing ? '\u275A\u275A' : '\u25B6'; pp.setAttribute('aria-label', playing ? 'Pause examples' : 'Play examples'); pp.setAttribute('aria-pressed', String(!playing)); sv.setAttribute('aria-live', playing ? 'off' : 'polite'); };
  const start = () => { clearInterval(auto); paint(); if (playing) auto = setInterval(() => { if (!held && !document.hidden) show((si + 1) % N); }, 7000); };
  pick.forEach((b, i) => b.addEventListener('click', () => { playing = false; show(i); start(); }));
  pp?.addEventListener('click', () => { playing = !playing; start(); });
  const hold = v => () => { held = v; };
  sv.addEventListener('pointerenter', hold(true)); sv.addEventListener('pointerleave', hold(false));
  sv.addEventListener('focusin', hold(true)); sv.addEventListener('focusout', hold(false));
  show(0); start();
  onDispose(() => { clearInterval(auto); clearInterval(typer); clearTimeout(t1); clearTimeout(t2); });
}

/* ---------- chat demo (matches ChatDemo.tsx): starts in view, loops, Pause/Play ---------- */
function chat(el) {
  const b = $$('.bub', el), btn = $('.replay', el); let k = 0, tm = 0, paused = false, seen = false;
  const set = n => b.forEach((x, i) => x.classList.toggle('in', i < n));
  const step = () => { if (k < b.length) { set(++k); tm = setTimeout(step, k === 1 ? 600 : 1300); } else tm = setTimeout(() => { k = 0; set(0); tm = setTimeout(step, 700); }, 4200); };
  const paint = () => { if (btn) { btn.textContent = paused ? 'Play' : 'Pause'; btn.setAttribute('aria-pressed', String(paused)); } };
  if (RM) { set(b.length); paused = true; paint(); return; }
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { seen = true; io.disconnect(); if (!paused) tm = setTimeout(step, 300); } }); io.observe(el);
  btn?.addEventListener('click', () => { paused = !paused; paint(); clearTimeout(tm); if (!paused && seen) tm = setTimeout(step, 300); });
  onDispose(() => { clearTimeout(tm); io.disconnect(); });
}

/* ---------- internship pass (matches Pass.tsx): fills, holds on hover, stops after three rounds ---------- */
function pass(el) {
  const li = $$('li', el), bar = $('.pm i', el), pc = $$('.pp span', el)[1];
  const fill = n => { li.forEach((l, i) => l.classList.toggle('dn', i < n)); const p = Math.round(n / li.length * 100); bar.style.width = p + '%'; pc.textContent = p + '%'; };
  if (RM) return fill(li.length);
  let k = 0, rounds = 0, tm = 0, held = false;
  el.addEventListener('pointerenter', () => { held = true; }); el.addEventListener('pointerleave', () => { held = false; });
  const run = () => { if (held) { tm = setTimeout(run, 500); return; }
    if (k < li.length) { fill(++k); tm = setTimeout(run, k < li.length ? 900 : 3500); return; }
    if (++rounds >= 3) return; k = 0; fill(0); tm = setTimeout(run, 600); };
  fill(0); tm = setTimeout(run, 900); onDispose(() => clearTimeout(tm));
}

function greet(el) {
  // The orb "talks": typing dots, a time-of-day greeting, then the line from data-line.
  const box = el.querySelector('.gmsgs'), line = el.dataset.line || ''; const ts = [];
  const bubble = (html, cls = 'gb') => { const b = document.createElement('p'); b.className = cls; b.innerHTML = html; box.append(b); return b; };
  const typing = () => bubble('<i></i><i></i><i></i>', 'gb gtyping');
  const hello = () => { const h = new Date().getHours(), part = h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening', n = getName();
    const b = document.createElement('p'); b.className = 'gb'; b.textContent = n ? `${part}, ${n}.` : `${part}.`;
    if (n) { const x = document.createElement('button'); x.type = 'button'; x.textContent = 'Not you?'; x.addEventListener('click', forgetName); b.append(x); } return b; };
  const lineB = () => { const b = document.createElement('p'); b.className = 'gb'; b.textContent = line; return b; };
  const full = () => { box.replaceChildren(hello(), lineB()); };
  if (RM) full(); else {
    let t1 = typing(); ts.push(setTimeout(() => { t1.replaceWith(hello()); }, 1100));
    ts.push(setTimeout(() => { t1 = typing(); }, 1700));
    ts.push(setTimeout(() => { t1.replaceWith(lineB()); }, 2900));
  }
  const repaint = () => { const first = box.querySelector('.gb:not(.gtyping)'); if (first) first.replaceWith(hello()); };
  nameListeners.add(repaint); onDispose(() => { nameListeners.delete(repaint); ts.forEach(clearTimeout); });
}

/* ---------- hero ask box ---------- */
let prefill = '';
function ask(form) {
  const ai = $('input', form);
  ai.addEventListener('input', () => stirOrb());
  form.addEventListener('submit', e => { e.preventDefault(); const q = ai.value.trim(); const pb = $('#lead [name=problem]');
    if (!pb) { prefill = q; go('contact'); return; }
    if (q) pb.value = q; $('#contact')?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); setTimeout(() => $('#lead [name=name]')?.focus({ preventScroll: true }), RM ? 0 : 600); });
  if (RM) return;
  const ex = ['e.g. Invoices typed in by hand', 'e.g. Same customer questions all day', 'e.g. Stock keeps running out', 'e.g. Too many resumes to screen', 'e.g. Reports take a whole day'];
  let k = 0, c = 0, del = false, tm = 0;
  const tick = () => { if (document.activeElement === ai || ai.value) { tm = setTimeout(tick, 800); return; } const t = ex[k];
    if (!del) { c++; ai.placeholder = t.slice(0, c); if (c >= t.length) { del = true; tm = setTimeout(tick, 1800); return; } } else { c--; ai.placeholder = t.slice(0, Math.max(c, 5)); if (c <= 5) { del = false; k = (k + 1) % ex.length; } }
    tm = setTimeout(tick, del ? 22 : 45); };
  tm = setTimeout(tick, 1600); onDispose(() => clearTimeout(tm));
}

/* ---------- form rules (same as the real API) ---------- */
const RULES = {
  name: v => /^[\p{L}][\p{L}\p{M} .'-]{1,79}$/u.test(v) || 'Please enter your name (letters only).',
  phone: v => /^(?:\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s()-]/g, '')) || 'Please enter a valid 10-digit Indian mobile number.',
  email: v => /^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Please enter a valid email address.',
  company: v => v.length <= 120 || 'Please keep this under 120 characters.',
  problem: v => v.length <= 300 || 'Please keep this under 300 characters.',
  password: v => v.length < 10 ? 'Use at least 10 characters.' : v.length > 128 ? 'Use 128 characters or fewer.' : true,
};
function check(el, loginMode) {
  const v = el.name === 'password' ? el.value : el.value.trim();
  let msg = null;
  if (!v) msg = el.required ? (el.name === 'password' ? (loginMode ? 'Please enter your password.' : 'Please choose a password.') : 'Please fill this in.') : null;
  else if (RULES[el.name] && !(loginMode && el.name === 'password')) { const r = RULES[el.name](v); msg = r === true ? null : r; }
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  let err = el.parentElement.querySelector(':scope > .err') || el.closest('label')?.querySelector('.err');
  if (!err) { err = document.createElement('span'); err.className = 'err'; err.setAttribute('role', 'alert'); el.closest('label').append(err); }
  err.textContent = msg || ''; err.style.display = msg ? 'block' : 'none';
  return !msg;
}
const fields = f => $$('input[name]:not([type=checkbox]):not([type=radio]):not([name=website]),select', f);

/* ---------- enquiry form ---------- */
function lead(f) {
  const pb = $('[name=problem]', f); if (pb && prefill) { pb.value = prefill; prefill = ''; }
  fields(f).forEach(el => el.addEventListener('blur', () => check(el)));
  f.addEventListener('submit', e => { e.preventDefault();
    if (f.website?.value) return;
    const bad = fields(f).filter(el => !check(el)); if (bad.length) return bad[0].focus();
    const d = Object.fromEntries(new FormData(f)); const all = db();
    all.leads.unshift({ id: crypto.randomUUID?.() || String(Date.now()), createdAt: new Date().toISOString(), status: 'new', name: d.name, phone: d.phone, email: d.email || '', company: d.company || '', area: d.area, problem: d.problem || '', page: '#' + current, source: 'preview' });
    save(all);
    if (d.remember === 'on') setName(d.name);
    f.outerHTML = `<div id="lead" role="status" style="background:#fff;border-radius:28px;padding:48px;display:grid;gap:18px"><h3>Thanks, we have your enquiry.</h3><p class="mut">The team replies the same working day. In this preview it's saved in your browser, so you can see it on the leads dashboard.</p><p style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn pri" href="#admin">Open the leads dashboard</a></p></div>`; });
}

/* ---------- auth ---------- */
function auth(f, mode) {
  const pw = $('.pw button', f); pw?.addEventListener('click', () => { const i = $('.pw input', f); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; pw.textContent = show ? 'Hide' : 'Show'; pw.setAttribute('aria-pressed', show); });
  f.addEventListener('submit', e => { e.preventDefault(); $('.formerr', f)?.remove();
    const bad = fields(f).filter(el => !check(el, mode === 'login'));
    const consent = $('[name=consent]', f);
    if (mode === 'signup' && consent && !consent.checked) { bad.push(consent); fail('Please agree to the terms and privacy policy.'); }
    if (bad.length) return bad[0].focus();
    const d = Object.fromEntries(new FormData(f)), all = db(), email = String(d.email).trim().toLowerCase();
    if (mode === 'signup') { if (all.users[email]) return fail('An account with this email already exists. Try logging in.'); all.users[email] = { name: d.name.trim(), email, pw: d.password }; }
    else if (!all.users[email] || all.users[email].pw !== d.password) return fail("That email and password don't match. In this preview, create an account first.");
    all.me = email; save(all); paintNav(); go(next || 'dashboard'); next = null; });
  function fail(m) { $('.formerr', f)?.remove(); const p = document.createElement('p'); p.className = 'formerr'; p.setAttribute('role', 'alert'); p.textContent = m; $('button[type=submit]', f).before(p); }
}
let next = null;

/* ---------- practice ---------- */
const course = slug => DATA.courses.find(c => c.slug === slug);
const mockOf = slug => DATA.courses.find(c => c.mock.slug === slug);
function practice(root, c) {
  let picked = {};
  const paint = () => { const done = Object.keys(picked).length, right = c.practice.filter(q => picked[q.id] === q.answer).length;
    root.innerHTML = `<p class="mut" aria-live="polite">${done ? `${right} of ${done} right so far.` : 'Pick an answer to see if you got it. Log in to save your progress.'}</p>` +
    c.practice.map((q, n) => { const has = q.id in picked; return `<div class="qcard"><span class="qn">Question ${n + 1} of ${c.practice.length}</span><h3 id="q-${q.id}">${esc(q.q)}</h3><fieldset class="opts" aria-labelledby="q-${q.id}">` +
      q.options.map((o, i) => `<label class="opt${has ? (i === q.answer ? ' right' : picked[q.id] === i ? ' wrong' : '') : ''}"><input type="radio" name="${q.id}" value="${i}" ${picked[q.id] === i ? 'checked' : ''} ${has && picked[q.id] !== i ? 'disabled' : ''}>${esc(o)}</label>`).join('') +
      `</fieldset>${has ? `<p class="explain" role="status"><b>${picked[q.id] === q.answer ? 'Right.' : `Not quite. The answer is "${esc(q.options[q.answer])}".`}</b>${esc(q.explain)}</p>` : ''}</div>`; }).join('') +
    (done === c.practice.length ? `<div class="score"><div class="big">${right}/${c.practice.length}</div><p>Practice complete. Ready for the timed mock test?</p></div>` : '');
  };
  root.addEventListener('change', e => { const i = e.target; if (i.type !== 'radio' || i.name in picked) return;
    const q = c.practice.find(x => x.id === i.name); picked[i.name] = +i.value;
    if (me()) { const all = db(), p = all.practice[c.slug] ||= { answered: 0, correct: 0 }; p.answered++; if (+i.value === q.answer) p.correct++; save(all); }
    const y = scrollY; paint(); scrollTo(0, y); });
  paint();
}

/* ---------- mock test ---------- */
function mock(root, c) {
  const m = c.mock; let answers = {}, started = 0, timer = 0;
  onDispose(() => clearInterval(timer));
  const ready = () => { if (!me()) { root.innerHTML = `<div class="empty"><h3 style="color:var(--ink)">Log in to take this test</h3><p style="margin:16px 0 28px">Your score and review are saved to your dashboard.</p><p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn pri" href="#login" data-next="${current}">Log in</a><a class="btn gh" href="#signup" data-next="${current}">Create a free account</a></p></div>`; return; }
    root.innerHTML = `<div class="empty"><h3 style="color:var(--ink)">${esc(m.title)}</h3><p style="margin:16px 0 28px">${m.questions.length} questions · ${m.minutes} minutes. The test submits itself when time runs out.</p><button class="btn pri" type="button">Start the test</button></div>`;
    $('button', root).addEventListener('click', run); };
  const run = () => { answers = {}; started = Date.now();
    root.innerHTML = `<form class="quiz"><div class="timer" role="timer"><span class="tl"></span><span class="bar" aria-hidden="true"><i></i></span><span class="ct"></span></div>` +
      m.questions.map((q, n) => `<div class="qcard"><span class="qn">Question ${n + 1} of ${m.questions.length}</span><h3 id="m-${q.id}">${esc(q.q)}</h3><fieldset class="opts" aria-labelledby="m-${q.id}">${q.options.map((o, i) => `<label class="opt"><input type="radio" name="${q.id}" value="${i}">${esc(o)}</label>`).join('')}</fieldset></div>`).join('') +
      `<button class="btn pri" type="submit" style="justify-self:start">Submit test</button></form>`;
    const f = $('form', root), tick = () => { const left = Math.max(0, m.minutes * 60 - Math.floor((Date.now() - started) / 1000));
      $('.tl', f).textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')} left`; $('.bar i', f).style.width = left / (m.minutes * 60) * 100 + '%';
      $('.timer', f).classList.toggle('low', left < 60); $('.ct', f).textContent = `${Object.keys(answers).length}/${m.questions.length} answered`; if (!left) submit(); };
    f.addEventListener('change', e => { answers[e.target.name] = +e.target.value; tick(); });
    f.addEventListener('submit', e => { e.preventDefault(); submit(); });
    tick(); timer = setInterval(tick, 1000); };
  const submit = () => { clearInterval(timer);
    const review = m.questions.map(q => ({ ...q, chosen: q.id in answers ? answers[q.id] : null, correct: answers[q.id] === q.answer }));
    const score = review.filter(r => r.correct).length, all = db();
    all.attempts.unshift({ slug: m.slug, course: c.slug, at: new Date().toISOString(), score, total: review.length, seconds: Math.round((Date.now() - started) / 1000) }); save(all);
    root.innerHTML = `<div class="quiz"><div class="score"><div class="big">${score}/${review.length}</div><div><h3>${Math.round(score / review.length * 100)}%</h3><p>Saved to your dashboard. Review each question below.</p></div></div>` +
      review.map((r, n) => `<div class="qcard"><span class="qn">Question ${n + 1}</span><h3>${esc(r.q)}</h3><div class="opts">${r.options.map((o, i) => `<div class="opt${i === r.answer ? ' right' : i === r.chosen ? ' wrong' : ''}">${esc(o)}</div>`).join('')}</div><p class="explain"><b>${r.correct ? 'Right.' : r.chosen === null ? 'Not answered.' : 'Not quite.'}</b>${esc(r.explain)}</p></div>`).join('') +
      `<p style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn pri" href="#dashboard">Go to my dashboard</a><button class="btn gh" type="button">Try again</button></p></div>`;
    $('button.gh', root).addEventListener('click', ready); scrollTo(0, 0); };
  ready();
}

/* ---------- student dashboard ---------- */
function dashboard(root) {
  const u = me(); if (!u) { next = 'dashboard'; return go('login'); }
  const all = db(), answered = Object.values(all.practice).reduce((s, p) => s + p.answered, 0);
  const best = all.attempts.reduce((b, a) => Math.max(b, Math.round(a.score / a.total * 100)), 0);
  const title = s => mockOf(s)?.mock.title || s;
  root.innerHTML = `<div style="display:grid;gap:96px">
  <div style="display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap"><div><h2>Hi ${esc(u.name.split(' ')[0])}.</h2><p class="mut" style="margin-top:16px">Here is where you stand.</p></div>
  <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn or" href="#admin">Leads dashboard</a><button class="btn gh" type="button" id="logout">Log out</button></div></div>
  <div class="stats"><div class="stat"><span>Questions practised</span><b>${answered}</b></div><div class="stat"><span>Mock tests taken</span><b>${all.attempts.length}</b></div><div class="stat"><span>Best mock score</span><b>${best}%</b></div></div>
  <div><h3 style="margin-bottom:32px">Your courses</h3><div class="grid3">${DATA.courses.map(c => { const p = all.practice[c.slug], pct = p ? Math.min(100, Math.round(p.answered / c.practice.length * 100)) : 0;
    return `<div class="ccard" style="min-height:0"><span class="t">${c.weeks} weeks</span><h3>${esc(c.title)}</h3><p>${p ? `${p.correct} of ${p.answered} practice answers right` : 'Not started yet'}</p><div class="meterbar"><i style="width:${pct}%"></i></div><div class="meta"><a class="tag" href="#study-materials-${c.slug}-${c.lessons[0].slug}">Study</a><a class="tag" href="#practice-${c.slug}">Practise</a><a class="tag" href="#mock-tests-${c.mock.slug}">Mock test</a></div></div>`; }).join('')}</div></div>
  <div><h3 style="margin-bottom:32px">Recent mock tests</h3>${all.attempts.length ? `<div class="scrollx"><table class="table"><thead><tr><th>Test</th><th>Score</th><th>Time</th><th>Date</th></tr></thead><tbody>${all.attempts.map(a => `<tr><td>${esc(title(a.slug))}</td><td>${a.score}/${a.total} (${Math.round(a.score / a.total * 100)}%)</td><td>${Math.max(1, Math.round(a.seconds / 60))} min</td><td>${new Date(a.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">No tests yet. <a href="#mock-tests">Take your first mock test</a>.</div>`}</div>
  <p class="note">Preview: your account and scores are kept in this browser only. On the live site they are saved securely on the server.</p></div>`;
  $('#logout', root).addEventListener('click', () => { const d = db(); d.me = null; save(d); paintNav(); go('home'); });
}

/* ---------- owner leads dashboard ---------- */
function admin(root) {
  if (!me()) { next = 'admin'; return go('login'); }
  let filter = 'all', q = '';
  const paint = () => { const all = db(), L = all.leads, shown = L.filter(l => (filter === 'all' || l.status === filter) && (!q || `${l.name} ${l.phone} ${l.company} ${l.problem}`.toLowerCase().includes(q.toLowerCase())));
    root.innerHTML = `<div style="display:grid;gap:56px"><div class="stats"><div class="stat"><span>All leads</span><b>${L.length}</b></div><div class="stat"><span>New, not contacted</span><b>${L.filter(l => l.status === 'new').length}</b></div><div class="stat"><span>Won</span><b>${L.filter(l => l.status === 'won').length}</b></div><div class="stat"><span>From Google</span><b>${L.filter(l => /google/i.test(l.source)).length}</b></div></div>
    <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:end"><label style="flex:1 1 240px">Search<input id="lq" value="${esc(q)}" placeholder="Name, phone, company or problem"></label><label>Status<select id="lf">${['all', 'new', 'contacted', 'won', 'lost'].map(s => `<option ${s === filter ? 'selected' : ''}>${s}</option>`).join('')}</select></label><button class="btn gh" type="button" id="copy">Copy as CSV</button></div>
    ${shown.length ? `<div class="scrollx"><table class="table"><thead><tr><th>Received</th><th>Who</th><th>Interested in</th><th>Source</th><th>Status</th></tr></thead><tbody>${shown.map(l => `<tr><td style="white-space:nowrap">${new Date(l.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</td><td><b>${esc(l.name)}</b>${l.company ? ' · ' + esc(l.company) : ''}<br>${esc(l.phone)}${l.email ? ' · ' + esc(l.email) : ''}</td><td>${esc(l.area)}${l.problem ? `<br><span class="mut">${esc(l.problem)}</span>` : ''}</td><td>${esc(l.source)}<br><span class="mut">${esc(l.page)}</span></td><td><select data-id="${esc(l.id)}" aria-label="Status">${['new', 'contacted', 'won', 'lost'].map(s => `<option ${s === l.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">No leads yet. Send an enquiry from the <a href="#contact">contact page</a> and it shows up here.</div>`}
    <p class="note">Preview: these are enquiries sent from this browser. On the live site every enquiry is saved on the server, emailed to the team, and only owner accounts can open this page.</p></div>`;
    $('#lq', root).addEventListener('input', e => { q = e.target.value; const pos = e.target.selectionStart; paint(); const n = $('#lq', root); n.focus(); n.setSelectionRange(pos, pos); });
    $('#lf', root).addEventListener('change', e => { filter = e.target.value; paint(); });
    $$('select[data-id]', root).forEach(s => s.addEventListener('change', () => { const all = db(), l = all.leads.find(x => x.id === s.dataset.id); if (l) { l.status = s.value; save(all); paint(); } }));
    $('#copy', root).addEventListener('click', async e => { const cell = v => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
      const csv = [['Received', 'Status', 'Name', 'Phone', 'Email', 'Company', 'Area', 'Problem', 'Page', 'Source'].join(','), ...shown.map(l => [l.createdAt, l.status, l.name, l.phone, l.email, l.company, l.area, l.problem, l.page, l.source].map(v => cell(v || '')).join(','))].join('\r\n');
      try { await navigator.clipboard.writeText(csv); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Copy blocked here'; } });
  };
  paint();
}

/* ---------- nav ---------- */
const STUDENT_AREA = /^(students|courses|study-materials|practice|mock-tests|dashboard|login|signup)/;
const NAV = {
  business: [['ai', 'AI solutions'], ['services', 'Services'], ['how', 'How we work'], ['students', 'Students'], ['contact', 'Contact']],
  student: [['home', 'For business'], ['courses', 'Courses'], ['study-materials', 'Study materials'], ['practice', 'Practice'], ['mock-tests', 'Mock tests'], ['internships', 'Internships']],
};
function paintNav() {
  const student = STUDENT_AREA.test(current), list = $('#navlist'), cta = $('nav .btn.pri');
  list.innerHTML = NAV[student ? 'student' : 'business'].map(([h, t]) => `<li><a href="#${h}" ${h === current ? 'aria-current="page"' : ''}>${t}</a></li>`).join('');
  const c = student ? (me() ? ['dashboard', 'My dashboard'] : ['login', 'Student login']) : ['contact', 'Talk to us'];
  cta.setAttribute('href', '#' + c[0]); cta.textContent = c[1];
}
const menu = $('.menu'), navlist = $('#navlist');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); navlist.classList.toggle('open', open); });
navlist.addEventListener('click', e => { if (e.target.closest('a')) { menu.setAttribute('aria-expanded', 'false'); navlist.classList.remove('open'); } });

/* ---------- router ---------- */
let current = 'home';
const tpl = n => document.getElementById('r-' + n);
function render(name, anchor) {
  disposers.forEach(f => { try { f(); } catch {} }); disposers = [];
  current = name; main.innerHTML = tpl(name).innerHTML; document.title = ROUTES[name];
  paintNav();
  $$('.gchat', main).forEach(greet);
  $$('.orb canvas', main).forEach(cv => orb(cv, cv.parentElement.classList.contains('st') ? 1.35 : 1.25, $('.orbcap', cv.parentElement)));
  $$('canvas.dw', main).forEach(wave);
  $$('.solver', main).forEach(solver);
  $$('.chat', main).forEach(chat);
  $$('.pass', main).forEach(pass);
  $$('form.askbox', main).forEach(ask);
  $$('form#lead', main).forEach(lead);
  $$('.mq-pp', main).forEach(bt => bt.addEventListener('click', () => { const mq = bt.parentElement.querySelector('.mq'); const p = mq.classList.toggle('paused'); bt.textContent = p ? '\u25B6' : '\u275A\u275A'; bt.setAttribute('aria-pressed', String(p)); bt.setAttribute('aria-label', p ? 'Play the scrolling list' : 'Pause the scrolling list'); }));
  if (!RM && !CSS.supports('animation-timeline: view()')) {
    document.documentElement.classList.add('io');
    const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); ro.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    $$('.shead h2,.shead p,.band h2,.connect h2,.statement,.gridx>*,.bento .card,.rows div,.courses a,.step,.steps,.wave', main).forEach(x => ro.observe(x));
    onDispose(() => ro.disconnect());
  }
  if (name === 'login' || name === 'signup') auth($('form.formcard', main), name);
  // Password reset needs email, which the preview can't send: explain instead of a dead form.
  if (name === 'forgot-password') { const f = $('form.formcard', main); f?.addEventListener('submit', e => { e.preventDefault(); const em = $('[name=email]', f); if (!check(em)) return em.focus(); f.outerHTML = `<div class="formcard" role="status"><h1>Check your email.</h1><p class="mut">On the live site, a link to choose a new password goes to <b style="color:var(--ink)">${esc(em.value.trim())}</b> and works for 30 minutes. This preview doesn't send email.</p><a class="btn gh" href="#login">Back to log in</a></div>`; }); }
  if (name === 'reset-password') { const c = $('.formcard', main); if (c) c.innerHTML = '<h1>Choose a new password.</h1><p class="mut">On the live site, this page opens from the link in the reset email. This preview doesn\'t send email, so there is no link to follow.</p><a class="btn or" href="#forgot-password">Back to reset</a>'; }
  let m;
  if ((m = name.match(/^practice-(.+)$/)) && course(m[1])) practice($('.two-col > div, .two-col > .quiz', main) || $('.two-col', main).firstElementChild, course(m[1]));
  if ((m = name.match(/^mock-tests-(.+)$/)) && mockOf(m[1])) { const box = $('.page .w', main); box.innerHTML = '<div></div>'; mock(box.firstElementChild, mockOf(m[1])); }
  if (name === 'dashboard') dashboard($('.page .w', main));
  if (name === 'admin') { const p = $$('.page .w > p', main).find(x => /Loading leads/.test(x.textContent)); const box = document.createElement('div'); if (p) p.replaceWith(box); else $('.page .w', main).append(box); admin(box); }
  // count-up and meter reveal
  $$('[data-count]', main).forEach(el => { const to = +el.dataset.count; if (RM) return; const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(); const f = n => { const p = Math.min((n - t0) / 1200, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + '%'; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .5 }); io.observe(el); onDispose(() => io.disconnect()); });
  $$('.rv', main).forEach(el => { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: .12 }); io.observe(el); onDispose(() => io.disconnect()); });
  if (HOVER) $$('.card.dk,.chat', main).forEach(el => el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--x', `${e.clientX - r.left}px`); el.style.setProperty('--y', `${e.clientY - r.top}px`); }, { passive: true }));
  const target = anchor && document.getElementById(anchor);
  if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto' })); else scrollTo(0, 0);
}
function resolve(h) {
  h = (h || '').replace(/^#/, '') || 'home';
  if (ROUTES[h]) return [h, null];
  if (h === 'main') return [current || 'home', null];
  if (main.querySelector('#' + CSS.escape(h)) && current) return [current, h];
  for (const n of Object.keys(ROUTES)) if (tpl(n).content.getElementById(h)) return [n, h];
  return ['home', null];
}
function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
function route() {
  const [name, anchor] = resolve(location.hash);
  if (name === current && anchor && main.querySelector('#' + CSS.escape(anchor))) return main.querySelector('#' + CSS.escape(anchor)).scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  render(name, anchor);
}
document.addEventListener('click', e => { const a = e.target.closest('a[data-next]'); if (a) next = a.dataset.next; });
// On-page anchors from the real site (marked data-local by build.py): scroll to the section on this page,
// as the live site does, rather than routing to a page that shares the id (Home's "#contact" form vs the Contact page).
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-local]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const t = main.querySelector('#' + CSS.escape(a.getAttribute('href').slice(1)));
  if (!t) return;
  e.preventDefault();
  t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
});
{ const pv = $('#pvbar'); if (pv) { try { if (sessionStorage.getItem('anz_pv_hide')) pv.hidden = true; } catch {} $('button', pv)?.addEventListener('click', () => { pv.hidden = true; try { sessionStorage.setItem('anz_pv_hide', '1'); } catch {} }); } }
addEventListener('hashchange', route);
current = '';
route();
}
