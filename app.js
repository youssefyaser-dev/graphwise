import { compile, sample, niceStep, roots } from './src/expr.js';
const $ = s => document.querySelector(s), cv = $('#cv'), ctx = cv.getContext('2d');
const COLORS = ['#7c5cff', '#ff4d8d', '#12b886', '#f59f00'];
let fns = [{ s: 'sin(x)*x/2' }, { s: 'x^2/6-2' }, { s: 'cos(2x)' }];
let view = { cx: 0, cy: 0, sx: 48 };
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function build() { fns.forEach(f => { try { f.f = compile(f.s); f.err = null; } catch (e) { f.f = null; f.err = e.message; } }); }
function drawList() {
  $('#fns').innerHTML = fns.map((f, i) => `<div class="fn ${f.err ? 'bad' : ''}"><i style="background:${COLORS[i % 4]}"></i><span>y =</span><input data-i="${i}" value="${f.s.replace(/"/g, '&quot;')}" spellcheck="false"><button data-x="${i}" aria-label="Remove">×</button></div>${f.err ? `<small class="err">${f.err}</small>` : ''}`).join('');
}
function size() { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(); }
const X = x => cv.clientWidth / 2 + (x - view.cx) * view.sx, Y = y => cv.clientHeight / 2 - (y - view.cy) * view.sx;
function draw() {
  const W = cv.clientWidth, H = cv.clientHeight; ctx.clearRect(0, 0, W, H);
  const x0 = view.cx - W / 2 / view.sx, x1 = view.cx + W / 2 / view.sx, y0 = view.cy - H / 2 / view.sx, y1 = view.cy + H / 2 / view.sx;
  const st = niceStep(Math.max(x1 - x0, 1e-9), 10); ctx.font = '11px ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 1;
  for (let x = Math.ceil(x0 / st) * st; x <= x1; x += st) { ctx.strokeStyle = css('--grid'); ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), H); ctx.stroke(); if (Math.abs(x) > st / 2) { ctx.fillStyle = css('--mut'); ctx.fillText(+x.toFixed(6), X(x), Math.min(H - 6, Math.max(14, Y(0) + 15))); } }
  ctx.textAlign = 'right';
  for (let y = Math.ceil(y0 / st) * st; y <= y1; y += st) { ctx.strokeStyle = css('--grid'); ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(W, Y(y)); ctx.stroke(); if (Math.abs(y) > st / 2) { ctx.fillStyle = css('--mut'); ctx.fillText(+y.toFixed(6), Math.min(W - 6, Math.max(34, X(0) - 6)), Y(y) + 4); } }
  ctx.strokeStyle = css('--axis'); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.stroke();
  fns.forEach((f, i) => {
    if (!f.f) return; const pts = sample(f.f, x0, x1, Math.ceil(W * 1.5)); ctx.strokeStyle = COLORS[i % 4]; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.shadowColor = COLORS[i % 4]; ctx.shadowBlur = 8; ctx.beginPath(); let pen = false, py = 0;
    for (const [x, y] of pts) { if (y === null || Math.abs(Y(y)) > 1e5 || (pen && Math.abs(Y(y) - py) > H * 1.5)) { pen = false; continue; } pen ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); pen = true; py = Y(y); }
    ctx.stroke(); ctx.shadowBlur = 0;
  });
  const f = fns[0] && fns[0].f; const rs = f ? roots(f, x0, x1, 600).slice(0, 8) : [];
  rs.forEach(r => { ctx.fillStyle = '#fff'; ctx.strokeStyle = COLORS[0]; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(X(r), Y(0), 5, 0, 7); ctx.fill(); ctx.stroke(); });
  $('#roots').innerHTML = rs.length ? rs.map(r => `<span>${(+r.toFixed(4))}</span>`).join('') : '<em>none in view</em>';
}
let drag = null;
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); const mx = view.cx + (e.clientX - r.left - r.width / 2) / view.sx; if (drag) { view.cx = drag.cx - (e.clientX - drag.x) / view.sx; view.cy = drag.cy + (e.clientY - drag.y) / view.sx; draw(); } const f = fns[0] && fns[0].f; $('#ro').textContent = f ? `x = ${mx.toFixed(2)}   y = ${(f(mx)).toFixed(3)}` : ''; });
cv.addEventListener('pointerup', () => drag = null);
cv.addEventListener('wheel', e => { e.preventDefault(); const k = Math.exp(-e.deltaY * 0.0015); view.sx = Math.min(4000, Math.max(4, view.sx * k)); draw(); }, { passive: false });
$('#fns').addEventListener('input', e => { const i = e.target.dataset.i; if (i === undefined) return; fns[i].s = e.target.value; build(); const errs = fns.map(f => f.err); const old = document.querySelectorAll('.err'); old.forEach(n => n.remove()); document.querySelectorAll('.fn').forEach((n, j) => { n.classList.toggle('bad', !!errs[j]); }); draw(); });
$('#fns').addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) { fns.splice(+b.dataset.x, 1); build(); drawList(); draw(); } });
$('#add').onclick = () => { if (fns.length < 4) { fns.push({ s: 'x' }); build(); drawList(); draw(); } };
$('#theme').onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; draw(); };
window.addEventListener('resize', size);
window.__view = (cx, cy, sx) => { view = { cx, cy, sx }; draw(); };
build(); drawList(); size(); window.__ready = true;
