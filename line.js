/* One line. It never breaks: every chapter is the same points in a new shape.
   Each section has a .slot; its shape is fitted to that box, so layout stays in CSS. */
(() => {
const N = 900, TAU = Math.PI * 2;
const cv = document.getElementById('line'), cx = cv.getContext('2d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- shapes ---------- */
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
function trace(d, n = 500) {
  probe.setAttribute('d', d);
  const L = probe.getTotalLength(), out = [];
  for (let i = 0; i <= n; i++) { const p = probe.getPointAtLength(L * i / n); out.push([p.x, p.y]); }
  return out;
}
function resample(pts, n = N) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc[i] = acc[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]);
  const L = acc[acc.length-1] || 1, out = new Float32Array(n * 2);
  for (let i = 0, j = 1; i < n; i++) {
    const s = L * i / (n - 1);
    while (j < pts.length - 1 && acc[j] < s) j++;
    const k = clamp((s - acc[j-1]) / ((acc[j] - acc[j-1]) || 1));
    out[i*2] = mix(pts[j-1][0], pts[j][0], k); out[i*2+1] = mix(pts[j-1][1], pts[j][1], k);
  }
  return out;
}
const place = (pts, x, y, s, deg) => { const c = Math.cos(deg*TAU/360), n = Math.sin(deg*TAU/360);
  return pts.map(([a, b]) => [x + s*(a*c - b*n), y + s*(a*n + b*c)]); };

function squiggle() {           // tangled on the left, resolved on the right
  const p = [];
  for (let i = 0; i <= 1400; i++) {
    const t = i / 1400, turn = 7*Math.pow(t, .92), th = TAU*turn, a = Math.pow(clamp(1 - t*1.12), .9) * ease(clamp(t*9 + .1));
    const loop = 1 - ease(clamp((turn - 3.6)/.8));   // loops open up between two crossings, so no kinks
    p.push([-40 + 1070*t + 62*loop*ease(clamp(t*30))*Math.sin(th), 150 - 138*a*Math.cos(th)*(.8 + .2*Math.sin(turn*2.3 + 1)) + 20*Math.sin(t*5)*(1-t)]);
  }
  return p;
}
function radar() {
  const p = [];
  for (let i = 0; i <= 900; i++) { const t = i/900, r = 5 + 91*t, a = TAU*5.12*t; p.push([100 + r*Math.cos(a), 100 + r*Math.sin(a)]); }
  p.push([100, 100]); return p;
}
function plane() {
  const half = [[0,-95]].concat(trace('M0 -95C9 -86 11 -72 11 -56L11 -24L84 26L84 40L11 20L8 60L32 78L32 89L0 80', 240));
  const body = half.slice().reverse().concat(half.map(([x, y]) => [-x, y]));   // tail, nose, tail
  const P = place(body, 730, 190, 1.75, 62), [tx, ty] = P[0];
  return trace(`M-60 440C190 450 390 430 420 300C440 200 320 165 300 255C282 350 470 345 ${tx} ${ty}`, 400).concat(P);
}
function pencil() {
  const P = place([[0,0],[-13,-32],[-13,-150],[13,-150],[13,-32],[-13,-32],[13,-32],[0,0]], 262, 226, 1.15, 32);
  return trace('M30 236C40 130 120 120 108 200C98 262 170 250 178 196C186 150 214 176 218 206C222 236 240 240 262 226', 300).concat(P);
}
const pin = (x, y, s) => `C${x-8*s} ${y-26*s} ${x-36*s} ${y-44*s} ${x-36*s} ${y-78*s}A${36*s} ${36*s} 0 1 1 ${x+36*s} ${y-78*s}C${x+36*s} ${y-44*s} ${x+8*s} ${y-26*s} ${x} ${y}L${x} ${y-64*s}A${14*s} ${14*s} 0 1 1 ${x+.1} ${y-64*s}`;

const S = {
  squiggle: { w: 1000, h: 300, fit: 'fill', p: squiggle() },
  route: { w: 1000, h: 600, fit: 'fill', p: trace('M-40 560C120 590 250 570 330 520C420 460 380 400 450 390C560 372 520 560 640 540C760 520 690 300 780 250C850 210 880 270 872 215' + pin(872, 215, 1.12), 900) },
  routeS: { w: 1000, h: 600, fit: 'contain', p: trace('M-40 520C160 560 300 520 300 400C300 280 130 300 170 180C210 70 420 130 440 290C460 460 600 560 720 470' + pin(720, 470, 3.6), 900) },
  wallet: { w: 420, h: 280, p: trace('M-40 240C10 240 40 236 70 220L70 80Q70 56 94 56L310 36Q332 34 332 56L332 70L94 70Q70 70 70 90L70 220Q70 244 94 244L346 244Q370 244 370 220L370 94Q370 70 346 70L94 70M370 128L296 128Q272 128 272 156Q272 184 296 184L370 184M306 156A8 8 0 1 0 306.1 156', 900) },
  radar: { w: 200, h: 200, p: radar() },
  plane: { w: 1000, h: 480, p: plane() },
  door: { w: 330, h: 430, p: trace('M-40 380L85 380L85 40L160 80L160 236A8 8 0 1 0 159.9 236.1L160 418L85 380L85 40L245 40L245 380L370 380', 900) },
  doorClosed: { w: 330, h: 430, p: trace('M-40 380L85 380L85 40L245 40L245 380L370 380L245 380L230 364L230 56L100 56L100 364L230 364L230 210L218 210A8 8 0 1 0 217.9 210.1', 900) },
  car: { w: 620, h: 240, p: trace('M-60 192L42 192C30 150 48 128 104 120C166 70 230 48 322 50C396 52 436 88 478 114C540 120 580 138 578 192L516 192A42 42 0 1 1 432 192A42 42 0 1 1 516 192A42 42 0 1 0 432 192L194 192A42 42 0 1 1 110 192A42 42 0 1 1 194 192A42 42 0 1 0 110 192L42 192', 900) },
  pencil: { w: 400, h: 280, p: pencil() },
  adib: { w: 460, h: 200, dot: [273, 62], p: trace('M-20 166C24 166 50 150 62 122C74 94 104 86 122 102C100 84 64 96 62 132C60 172 104 176 121 134L125 94C120 138 118 170 138 167C158 162 154 118 184 100C200 92 216 98 222 108C204 88 168 98 166 134C164 174 206 176 222 134L232 16C222 110 216 170 240 167C258 162 266 126 270 96C264 140 264 170 284 167C308 160 322 80 326 16C322 90 316 132 320 156C336 178 376 166 374 130C372 100 336 100 324 134C334 160 400 160 480 142', 900) },
};
for (const k in S) S[k].u = resample(S[k].p);

const small = () => innerWidth <= 820;
function fitted(sec, out) {     // shape -> viewport pixels
  const r = sec.slot.getBoundingClientRect();
  if (sec.name === 'path') return pathShape(sec, r, out);
  let s = S[sec.name === 'route' && small() ? 'routeS' : sec.name];
  if (mine && (sec.name === 'pencil' || sec.name === 'adib')) s = mine;
  if (sec.name === 'door' && doorShut) s = S.doorClosed;
  let kx = r.width / s.w, ky = r.height / s.h;
  if (s.fit !== 'fill') kx = ky = Math.min(kx, ky);
  const ox = r.left + (r.width - s.w*kx)/2, oy = r.top + (r.height - s.h*ky)/2;
  for (let i = 0; i < N; i++) { out[i*2] = ox + s.u[i*2]*kx; out[i*2+1] = oy + s.u[i*2+1]*ky; }
  sec.dot = s.dot && [ox + s.dot[0]*kx, oy + s.dot[1]*ky];
}
let pathU = null;
function buildPath(sec) {       // a rail with one loop per job, measured from the real rows
  const r = sec.slot.getBoundingClientRect(), x = r.width/2, p = [[x, -40]];
  document.querySelectorAll('.path ol li').forEach(li => {
    const y = li.getBoundingClientRect().top - r.top + 15, R = Math.min(11, x - 3);
    for (let a = 0; a <= 32; a++) p.push([x - R + R*Math.cos(a/32*TAU), y + R*Math.sin(a/32*TAU)]);
  });
  p.push([x, p[p.length-1][1] + 70]);
  pathU = resample(p);
}
function pathShape(sec, r, out) { for (let i = 0; i < N; i++) { out[i*2] = r.left + pathU[i*2]; out[i*2+1] = r.top + pathU[i*2+1]; } }

/* ---------- state ---------- */
const secs = [...document.querySelectorAll('.ch')].map(el => ({ el, name: el.dataset.shape, slot: el.querySelector('.slot') }));
const A = new Float32Array(N*2), B = new Float32Array(N*2), P = new Float32Array(N*2);
const O = new Float32Array(N*2), V = new Float32Array(N*2);
let doorShut = false;
let W, H, dpr, mine = null, stroke = null, soft = 0, born = performance.now(), first = true, raf = 0;

function measure() {
  dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W*dpr; cv.height = H*dpr;
  for (const s of secs) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.bottom = s.top + r.height; }
  buildPath(secs.find(s => s.name === 'path')); wake();
}
const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

function frame(now) {
  raf = 0;
  const still = reduce.matches, vh = innerHeight, y = scrollY;
  let i = 0; while (i < secs.length - 1 && y >= secs[i].bottom) i++;
  const a = secs[i], b = secs[i+1];
  let t = b ? clamp((y - (a.bottom - vh)) / vh) : 0;
  if (still) t = Math.round(t);
  fitted(a, A); if (t > 0) fitted(b, B);

  // the change travels along the line, like a thread being pulled
  const follow = stroke || now < soft ? .24 : 1;
  for (let k = 0; k < N; k++) {
    const u = k/(N-1), e = t > 0 ? ease(clamp(t*1.5 - u*.5)) : 0, x = k*2;
    let tx = t > 0 ? mix(A[x], B[x], e) : A[x], ty = t > 0 ? mix(A[x+1], B[x+1], e) : A[x+1];
    const f = first ? 1 : follow;
    P[x] += (tx - P[x])*f; P[x+1] += (ty - P[x+1])*f;
  }
  first = false;

  // string physics
  let energy = 0;
  if (!still) for (let pass = 0; pass < 2; pass++) for (let x = 2; x < N*2 - 2; x++) {
    V[x] = (V[x] + (O[x-2] + O[x+2] - 2*O[x])*.42 - O[x]*.012) * .972;
  if (pass) energy = Math.max(energy, Math.abs(V[x]), Math.abs(O[x])*.1);
  }
  if (!still) for (let x = 2; x < N*2 - 2; x++) O[x] += V[x];

  // colour: the page floods once, when the pen is handed over
  const pi = secs.findIndex(s => s.name === 'pencil');
  const flood = i >= pi ? 1 : i === pi - 1 ? ease(clamp((t - .35)/.4)) : 0;
  const c = [[255,27],[255,43],[255,220]];
  const bg = c.map(([p, q]) => Math.round(mix(p, q, flood))), fg = c.map(([p, q]) => Math.round(mix(q, p, flood)));
  document.body.style.backgroundColor = `rgb(${bg})`;
  document.documentElement.style.setProperty('--bg', `rgb(${bg})`);
  document.documentElement.style.setProperty('--flood', flood);
  document.documentElement.style.setProperty('--navc', flood > .5 ? '#fff' : '#0c0d12');

  // draw
  const grow = still ? 1 : ease(clamp((now - born - 150)/1700));
  const end = Math.max(2, Math.round(N*grow));
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  cx.lineWidth = clamp(W*.0046, 3.5, 7); cx.lineCap = cx.lineJoin = 'round';
  cx.strokeStyle = cx.fillStyle = `rgb(${fg})`;
  cx.beginPath(); cx.moveTo(P[0]+O[0], P[1]+O[1]);
  for (let k = 1; k < end; k++) cx.lineTo(P[k*2]+O[k*2], P[k*2+1]+O[k*2+1]);
  cx.stroke();
  const last = secs[secs.length-1];
  if (last.dot && !mine && (a === last || (b === last && t > .97))) { cx.beginPath(); cx.arc(...last.dot, cx.lineWidth*.95, 0, TAU); cx.fill(); }

  if (grow < 1 || energy > .02 || stroke || now < soft) wake();
}

/* ---------- pluck ---------- */
let px = null, py = null;
function pluck(x, y, dx, dy, R = 70) {
  if (reduce.matches) return;
  for (let k = 1; k < N-1; k++) {
    const d = Math.hypot(P[k*2]+O[k*2]-x, P[k*2+1]+O[k*2+1]-y);
    if (d < R) { const f = (1 - d/R)**2 * .2; V[k*2] += clamp(dx, -40, 40)*f; V[k*2+1] += clamp(dy, -40, 40)*f; }
  }
  wake();
}
addEventListener('pointermove', e => {
  if (px !== null && !stroke) pluck(e.clientX, e.clientY, e.clientX - px, e.clientY - py);
  px = e.clientX; py = e.clientY;
}, { passive: true });

/* ---------- OMNI ---------- */
let inside = 2; const cap = 4;
function omni(d) {
  inside = clamp(inside + d, 0, cap);
  const full = inside === cap;
  if (full !== doorShut) { doorShut = full; if (!reduce.matches) soft = performance.now() + 600; wake(); }
  document.querySelector('.demo').dataset.state = full ? 'wait' : 'go';
  $('omniWord').textContent = full ? 'Wait' : 'Go';
  $('omniCount').textContent = full ? `Full, ${cap} inside` : `${inside} of ${cap} inside`;
  $('omniIn').disabled = full; $('omniOut').disabled = inside === 0;
  if (full) $('omniOut').focus({ preventScroll: true });
  if (!inside) $('omniIn').focus({ preventScroll: true });
  const r = document.querySelector('.omni .slot').getBoundingClientRect();   // someone brushes past the door
  pluck(r.left + r.width/2, r.top + r.height*.55, 26*d, 0, r.height*.4);
}
$('omniIn').onclick = () => omni(1); $('omniOut').onclick = () => omni(-1);

/* ---------- the visitor's line ---------- */
const pad = $('pad'), ask = $('ask'), ask0 = ask.textContent, end0 = $('endTitle').textContent;
function take(pts) { const r = pad.getBoundingClientRect(); mine = { w: r.width, h: r.height, u: resample(pts) }; }
function done(msg) {
  soft = performance.now() + 900; ask.textContent = msg;
  $('save').hidden = $('undo').hidden = false; $('endTitle').textContent = 'Where shall we take your line?'; wake();
}
function reset(msg = ask0) {
  mine = null; soft = performance.now() + 900; ask.textContent = msg;
  $('save').hidden = $('undo').hidden = true; $('endTitle').textContent = end0; wake();
}
const at = e => { const r = pad.getBoundingClientRect(); return [clamp(e.clientX - r.left, 0, r.width), clamp(e.clientY - r.top, 0, r.height)]; };
pad.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); pad.setPointerCapture(e.pointerId); stroke = [at(e)]; O.fill(0); V.fill(0); });
pad.addEventListener('pointermove', e => {
  if (!stroke) return;
  const all = e.getCoalescedEvents?.();   // some browsers return an empty list
  for (const q of (all?.length ? all : [e])) stroke.push(at(q));
  if (stroke.length > 2) take(stroke); wake();
});
const lift = () => {
  if (!stroke) return;
  let L = 0; for (let i = 1; i < stroke.length; i++) L += Math.hypot(stroke[i][0]-stroke[i-1][0], stroke[i][1]-stroke[i-1][1]);
  stroke = null;
  L < 60 ? reset('That was a dot. Press, then keep moving to draw a line.') : done('That’s the line now. Keep scrolling, it’s coming with you.');
};
pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);
$('auto').onclick = () => {
  const r = pad.getBoundingClientRect(), p = [], a = 2 + Math.floor(Math.random()*4), b = a + 1 + Math.floor(Math.random()*3), f = Math.random()*TAU;
  for (let i = 0; i <= 700; i++) { const t = i/700*TAU*.985; p.push([r.width*(.5 + .4*Math.sin(a*t + f)), r.height*(.5 + .38*Math.sin(b*t))]); }
  take(p); done('Drawn for you. Keep scrolling, it’s coming with you.');
};
$('undo').onclick = () => { reset(); $('auto').focus({ preventScroll: true }); };
$('save').onclick = () => {
  let d = 'M'; for (let k = 0; k < N; k += 2) d += `${mine.u[k*2].toFixed(1)} ${mine.u[k*2+1].toFixed(1)} `;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 ${Math.ceil(mine.w)+20} ${Math.ceil(mine.h)+20}"><path d="${d.trim()}" fill="none" stroke="#1b2bdc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = 'my-line.svg'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

addEventListener('scroll', wake, { passive: true });
addEventListener('resize', measure);
addEventListener('load', measure);
document.fonts.ready.then(measure);
new ResizeObserver(measure).observe(document.getElementById('main'));
measure();
})();
