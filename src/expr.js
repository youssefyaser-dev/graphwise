const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh };
const CONST = { pi: Math.PI, e: Math.E, tau: Math.PI * 2 };
export function tokenize(s) {
  const out = []; const re = /\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|([A-Za-z_]\w*)|(.))/gy; let m;
  while (re.lastIndex < s.length && (m = re.exec(s))) {
    if (m[1] !== undefined) out.push({ t: 'num', v: parseFloat(m[1]) });
    else if (m[2] !== undefined) out.push({ t: 'id', v: m[2].toLowerCase() });
    else if (m[3] !== undefined) { if ('+-*/^(),'.includes(m[3])) out.push({ t: 'op', v: m[3] }); else throw new Error(`Unexpected "${m[3]}"`); }
  }
  return out;
}
export function parse(src) {
  const toks = tokenize(src); let i = 0;
  const peek = () => toks[i], next = () => toks[i++], isOp = v => peek() && peek().t === 'op' && peek().v === v;
  function primary() {
    const t = next(); if (!t) throw new Error('Unexpected end');
    if (t.t === 'num') return { k: 'n', v: t.v };
    if (t.t === 'id') {
      if (isOp('(')) { next(); const arg = expr(); if (!isOp(')')) throw new Error('Missing )'); next(); if (!FN[t.v]) throw new Error(`Unknown function ${t.v}`); return { k: 'f', n: t.v, a: arg }; }
      if (t.v === 'x') return { k: 'x' }; if (t.v in CONST) return { k: 'n', v: CONST[t.v] };
      throw new Error(`Unknown name ${t.v}`);
    }
    if (t.v === '(') { const e = expr(); if (!isOp(')')) throw new Error('Missing )'); next(); return e; }
    throw new Error(`Unexpected "${t.v}"`);
  }
  function unary() { if (isOp('-')) { next(); return { k: 'neg', a: unary() }; } if (isOp('+')) { next(); return unary(); } return power(); }
  function power() { let b = implicit(); if (isOp('^')) { next(); return { k: 'b', o: '^', l: b, r: unary() }; } return b; }
  function implicit() { const p = primary(); const n = peek(); if (n && (n.t === 'id' || (n.t === 'op' && n.v === '('))) return { k: 'b', o: '*', l: p, r: implicit() }; if (n && n.t === 'num' && p.k === 'n' && false) return p; return p; }
  function term() { let l = unary(); while (isOp('*') || isOp('/')) { const o = next().v; l = { k: 'b', o, l, r: unary() }; } return l; }
  function expr() { let l = term(); while (isOp('+') || isOp('-')) { const o = next().v; l = { k: 'b', o, l, r: term() }; } return l; }
  const ast = expr(); if (i < toks.length) throw new Error(`Unexpected "${toks[i].v}"`); return ast;
}
export function evaluate(ast, x) {
  switch (ast.k) {
    case 'n': return ast.v; case 'x': return x; case 'neg': return -evaluate(ast.a, x); case 'f': return FN[ast.n](evaluate(ast.a, x));
    case 'b': { const l = evaluate(ast.l, x), r = evaluate(ast.r, x); return ast.o === '+' ? l + r : ast.o === '-' ? l - r : ast.o === '*' ? l * r : ast.o === '/' ? l / r : Math.pow(l, r); }
  }
}
export function compile(src) { const ast = parse(src); return x => evaluate(ast, x); }
export function sample(f, x0, x1, n) {
  const pts = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; const y = f(x); pts.push([x, Number.isFinite(y) ? y : null]); } return pts;
}
export function niceStep(range, target = 8) { const raw = range / target, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p; }
export function roots(f, x0, x1, n = 400) {
  const out = []; let px = x0, py = f(px);
  for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = f(x); if (Number.isFinite(py) && Number.isFinite(y) && py * y < 0) { let a = px, b = x; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } const r = (a + b) / 2; if (Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(r))) out.push(r); } else if (y === 0) out.push(x); px = x; py = y; }
  return out;
}
export function derivative(f, x, h = 1e-5) { return (f(x + h) - f(x - h)) / (2 * h); }
