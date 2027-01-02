// Cidade dos roubos em 3D: WebGL2 puro, só redesenha quando algo muda.
// Posição é a do jogo (lng para leste, lat para o norte); altura e forma dos prédios são nossas.

// Ligar quando existir data/cidade.json (desenho das ruas vindo das capturas do dono):
// {chao:[[[lng,lat]…]], ruas:[{larg,pts:[[lng,lat]…]}], predios:[{at,base:[[lng,lat]…],alt}]}
const CIDADE = false;

/* ---------- contas ---------- */
const { sin, cos, tan, hypot, min, max, abs, PI } = Math;
const entre = (v, a, b) => min(b, max(a, v));
const vezes = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) o[c * 4 + l] = a[l] * b[c * 4] + a[l + 4] * b[c * 4 + 1] + a[l + 8] * b[c * 4 + 2] + a[l + 12] * b[c * 4 + 3]; return o; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = a => { const d = hypot(...a) || 1; return [a[0] / d, a[1] / d, a[2] / d]; };
const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const olha = (o, a, c) => { const z = norma(sub(o, a)), x = norma(cruz(c, z)), y = cruz(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -ponto(x, o), -ponto(y, o), -ponto(z, o), 1]); };
const area = p => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) / 2;
const dentro = (p, x, y) => { let d = false; for (let i = 0, k = p.length - 1; i < p.length; k = i++) { const [a, b] = p[i], [u, v] = p[k]; if ((b > y) !== (v > y) && x < ((u - a) * (y - b)) / (v - b) + a) d = !d; } return d; };
// polígono (anti-horário) em triângulos, cortando orelhas
function corta(p) {
  const r = [], n = p.map((_, i) => i), lado = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let volta = 0; n.length > 3 && volta < 5000; volta++) {
    const q = n.findIndex((k, i) => { const a = p[n.at(i - 1)], b = p[k], c = p[n[(i + 1) % n.length]]; return lado(a, b, c) > 1e-9 && !n.some(o => p[o] !== a && p[o] !== b && p[o] !== c && lado(a, b, p[o]) >= 0 && lado(b, c, p[o]) >= 0 && lado(c, a, p[o]) >= 0); });
    const i = q < 0 ? 0 : q; r.push(n.at(i - 1), n[i], n[(i + 1) % n.length]); n.splice(i, 1);
  }
  return n.length === 3 ? [...r, ...n] : r;
}

/* ---------- peças ---------- */
const cores = {}, rgb = h => (cores[h] ||= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
class Malha {
  v = []; a = []; s = []; T = [0, 0, 0, 1, 0];
  P(p) { const [x, y, z, c, s] = this.T; return [x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c]; }
  aqui(x, y, z, g, f) { const t = this.T, [a, b, d] = this.P([x, y, z]), c = cos(g), s = sin(g); this.T = [a, b, d, t[3] * c - t[4] * s, t[3] * s + t[4] * c]; f(); this.T = t; }
  tri(a, b, c, cr, br = 0, ns) {
    const p = [a, b, c].map(q => this.P(q)), n = ns ? ns.map(q => { const [, , , co, si] = this.T; return [q[0] * co + q[2] * si, q[1], -q[0] * si + q[2] * co]; }) : Array(3).fill(norma(cruz(sub(p[1], p[0]), sub(p[2], p[0])))), k = rgb(cr);
    for (let i = 0; i < 3; i++) this.v.push(...p[i], ...n[i], ...k, br * 255);
  }
  quad(a, b, c, d, cr, br, ns) { this.tri(a, b, c, cr, br, ns && [ns[0], ns[1], ns[2]]); this.tri(a, c, d, cr, br, ns && [ns[0], ns[2], ns[3]]); }
  traco(...l) { for (const [a, b] of l) this.a.push(...this.P(a), ...this.P(b)); }
  caixa(x, y, z, l, h, p, cr, { topo = cr, br = 0, a = true } = {}) {
    const [x0, x1, y1, z0, z1] = [x - l / 2, x + l / 2, y + h, z - p / 2, z + p / 2], q = (i, j, k) => [i ? x1 : x0, j ? y1 : y, k ? z1 : z0];
    this.quad(q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1), cr, br); this.quad(q(1, 0, 0), q(0, 0, 0), q(0, 1, 0), q(1, 1, 0), cr, br);
    this.quad(q(1, 0, 1), q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), cr, br); this.quad(q(0, 0, 0), q(0, 0, 1), q(0, 1, 1), q(0, 1, 0), cr, br);
    this.quad(q(0, 1, 1), q(1, 1, 1), q(1, 1, 0), q(0, 1, 0), topo, br);
    if (a) for (const j of y > .6 ? [0, 1] : [1]) this.traco([q(0, j, 0), q(1, j, 0)], [q(1, j, 0), q(1, j, 1)], [q(1, j, 1), q(0, j, 1)], [q(0, j, 1), q(0, j, 0)]);
    if (a) for (const [i, k] of [[0, 0], [1, 0], [1, 1], [0, 1]]) this.traco([q(i, 0, k), q(i, 1, k)]);
  }
  // pts [x,z]: sobe na vertical
  prisma(pts, y, h, cr, topo = cr, a = true) {
    const p = area(pts) > 0 ? [...pts].reverse() : pts, n = p.length;
    for (let i = 0; i < n; i++) { const [a0, b0] = p[i], [a1, b1] = p[(i + 1) % n]; this.quad([a0, y, b0], [a1, y, b1], [a1, y + h, b1], [a0, y + h, b0], cr); if (a) this.traco([[a0, y + h, b0], [a1, y + h, b1]], [[a0, y, b0], [a0, y + h, b0]]); }
    const t = corta(p.map(([x, z]) => [x, -z])); for (let i = 0; i < t.length; i += 3) this.tri(...[0, 1, 2].map(k => [p[t[i + k]][0], y + h, p[t[i + k]][1]]), topo);
  }
  // pts [x,y]: figura em pé, de frente
  chapa(pts, x, y, z, e, cr, br = 0, lado = cr) {
    const p = (area(pts) < 0 ? [...pts].reverse() : pts).map(([a, b]) => [a + x, b + y]), n = p.length, z0 = z - e / 2, z1 = z + e / 2, t = corta(p);
    for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => p[t[i + k]]); this.tri([...a, z1], [...b, z1], [...c, z1], cr, br); this.tri([...c, z0], [...b, z0], [...a, z0], cr, br); }
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; this.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], lado, br * .6); this.traco([[...a, z1], [...b, z1]], [[...a, z0], [...b, z0]], [[...a, z0], [...a, z1]]); }
  }
  cil(x, y, z, r0, r1, h, n, cr, { topo = cr, br = 0, a = false } = {}) {
    const q = (i, r, yy) => { const t = (-2 * PI * i) / n; return [x + r * cos(t), yy, z + r * sin(t)]; }, k = (r0 - r1) / h, nn = i => { const t = (-2 * PI * i) / n; return norma([cos(t), k, sin(t)]); };
    for (let i = 0; i < n; i++) {
      this.quad(q(i, r0, y), q(i + 1, r0, y), q(i + 1, r1, y + h), q(i, r1, y + h), cr, br, [nn(i), nn(i + 1), nn(i + 1), nn(i)]);
      if (r1 > .01) this.tri([x, y + h, z], q(i, r1, y + h), q(i + 1, r1, y + h), topo, br);
      if (a) this.traco([q(i, r1, y + h), q(i + 1, r1, y + h)]);
    }
  }
  cupula(x, y, z, r, cr, { k = 1, n = 24, m = 6, br = 0 } = {}) {
    const q = (i, j) => { const t = (-2 * PI * i) / n, u = (PI / 2) * (j / m); return [cos(t) * cos(u), sin(u), sin(t) * cos(u)]; }, p = a => [x + a[0] * r, y + a[1] * r * k, z + a[2] * r];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const l = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]; this.quad(...l.map(p), cr, br, l); }
  }
  duas(x, y, z, l, h, p, cr, { eixo = 'x', oitao = cr } = {}) {
    if (eixo === 'z') return this.aqui(x, y, z, PI / 2, () => this.duas(0, 0, 0, p, h, l, cr, { oitao }));
    const [x0, x1, z0, z1, c] = [x - l / 2, x + l / 2, z - p / 2, z + p / 2, y + h];
    this.quad([x0, y, z1], [x1, y, z1], [x1, c, z], [x0, c, z], cr); this.quad([x1, y, z0], [x0, y, z0], [x0, c, z], [x1, c, z], cr);
    this.tri([x1, y, z1], [x1, y, z0], [x1, c, z], oitao); this.tri([x0, y, z0], [x0, y, z1], [x0, c, z], oitao);
    this.traco([[x0, c, z], [x1, c, z]], [[x0, y, z1], [x1, y, z1]], [[x0, y, z0], [x1, y, z0]], ...[x0, x1].flatMap(k => [[[k, y, z1], [k, c, z]], [[k, y, z0], [k, c, z]]]));
  }
  quatro(x, y, z, l, h, p, cr) {
    const [x0, x1, z0, z1, c, r] = [x - l / 2, x + l / 2, z - p / 2, z + p / 2, y + h, max(.01, (l - p) / 2)];
    this.quad([x0, y, z1], [x1, y, z1], [x + r, c, z], [x - r, c, z], cr); this.quad([x1, y, z0], [x0, y, z0], [x - r, c, z], [x + r, c, z], cr);
    this.tri([x1, y, z1], [x1, y, z0], [x + r, c, z], cr); this.tri([x0, y, z0], [x0, y, z1], [x - r, c, z], cr);
    this.traco([[x - r, c, z], [x + r, c, z]], [[x0, y, z1], [x1, y, z1]], [[x1, y, z1], [x1, y, z0]], [[x1, y, z0], [x0, y, z0]], [[x0, y, z0], [x0, y, z1]], [[x0, y, z1], [x - r, c, z]], [[x0, y, z0], [x - r, c, z]], [[x1, y, z1], [x + r, c, z]], [[x1, y, z0], [x + r, c, z]]);
  }
  // grade de janelas em volta de uma caixa; parte acesa, parte apagada, sempre igual
  janelas(x, y, z, l, h, p, nx, nz, ny, { luz = '#ffd58a', off = '#31434c', acesas = .6, kl = .56, kh = .58, lados = 'ftde' } = {}) {
    const faces = { f: [l, nx, (u, w) => [x + u, w, z + p / 2 + .07], 1], t: [l, nx, (u, w) => [x - u, w, z - p / 2 - .07], 1], d: [p, nz, (u, w) => [x + l / 2 + .07, w, z - u]], e: [p, nz, (u, w) => [x - l / 2 - .07, w, z + u]] };
    let s = 7;
    for (const k of lados) { const [lar, n, q] = faces[k], cl = lar / n, ch = h / ny; for (let i = 0; i < n; i++) for (let j = 0; j < ny; j++) { s = (s * 73 + 41) % 1009; const on = s / 1009 < acesas, a = -lar / 2 + cl * (i + .5 - kl / 2), b = y + ch * (j + .5 - kh / 2); this.quad(q(a, b), q(a + cl * kl, b), q(a + cl * kl, b + ch * kh), q(a, b + ch * kh), on ? luz : off, on ? .9 : .12); } }
  }
  vidro(x, y, z, l, h, cr = '#ffe2a6', br = .85, n = 1) { const c = l / n; for (let i = 0; i < n; i++) { const a = x - l / 2 + c * i + .18, b = a + c - .36; this.quad([a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z], cr, br); } }
  letra(txt, x, y, z, alt, cr = '#ffffff', { br = .9, deitado = false, costas = false } = {}) {
    const o = this.P([0, 0, 0]), v = (a, b, c) => sub(this.P([a, b, c]), o);
    this.s.push({ txt, c: this.P([x, y, z]), d: v(1, 0, 0), u: deitado ? v(0, 0, -1) : [0, 1, 0], alt, cr, br });
    if (costas) this.s.push({ txt, c: this.P([x, y, 2 * (costas - z) + z]), d: v(-1, 0, 0), u: [0, 1, 0], alt, cr, br });
  }
  lote(l, p, cr = '#54636a') { this.caixa(0, 0, 0, l, .6, p, cr, { a: false }); this.traco([[-l / 2, .6, -p / 2], [l / 2, .6, -p / 2]], [[l / 2, .6, -p / 2], [l / 2, .6, p / 2]], [[l / 2, .6, p / 2], [-l / 2, .6, p / 2]], [[-l / 2, .6, p / 2], [-l / 2, .6, -p / 2]]); }
  arvore(x, z, h = 5) { this.cil(x, .6, z, .35, .3, h * .35, 6, '#6b5140'); this.cil(x, .6 + h * .25, z, h * .34, h * .16, h * .4, 9, '#4f8a58'); this.cil(x, .6 + h * .55, z, h * .27, 0, h * .5, 9, '#5c9c63'); }
  palmeira(x, z, h = 9) {
    this.cil(x, .6, z, .42, .28, h, 7, '#8d7356');
    for (let i = 0; i < 7; i++) this.aqui(x, .6 + h, z, (i / 7) * 2 * PI, () => { for (const [a, b] of [[1, 0], [0, 1]]) { const p = [[0, 0, -.5], [0, 0, .5], [2, .5, .75], [2, .5, -.75], [3.9, -1.3, 0]], cr = i % 2 ? '#4f9a5a' : '#5fae68'; if (a) { this.quad(p[1], p[2], p[3], p[0], cr); this.tri(p[2], p[4], p[3], cr); } if (b) { this.quad(p[0], p[3], p[2], p[1], cr); this.tri(p[3], p[4], p[2], cr); } } });
  }
  carro(x, z, g, cr, { teto = '#1d2529', sirene = false } = {}) {
    this.aqui(x, .6, z, g, () => { this.caixa(0, .35, 0, 4.8, 1, 2, cr, { a: false }); this.caixa(-.2, 1.35, 0, 2.5, .8, 1.75, teto, { topo: cr, a: false }); for (const i of [-1.5, 1.5]) this.caixa(i, 0, 0, 1, .7, 2.1, '#15191b', { a: false }); if (sirene) { this.caixa(-.2, 2.15, -.42, .5, .35, .8, '#ff3b30', { br: 1, a: false }); this.caixa(-.2, 2.15, .42, .5, .35, .8, '#2f7bff', { br: 1, a: false }); } });
  }
  sol(x, z, cr) { this.cil(x, .6, z, .12, .12, 2.9, 5, '#d8dcd8'); this.cil(x, 3, z, 2.1, 0, 1.1, 10, cr); this.cil(x, .6, z, .9, .9, 1, 10, '#c9b18c'); }
  toldo(x, y, z, l, p, n, a, b) { const c = l / n; for (let i = 0; i < n; i++) { const x0 = x - l / 2 + c * i, x1 = x0 + c, k = i % 2 ? b : a; this.quad([x0, y, z + p], [x1, y, z + p], [x1, y + p * .62, z], [x0, y + p * .62, z], k, .15); this.quad([x0, y - .7, z + p], [x1, y - .7, z + p], [x1, y, z + p], [x0, y, z + p], k, .15); } this.traco([[x - l / 2, y, z + p], [x + l / 2, y, z + p]]); }
}

/* ---------- um prédio por tipo; frente para o sul ---------- */
const OURO = '#e9bf3a', PEDRA = '#ddd6c5', BRANCO = '#e6e8e4', ASFALTO = '#323b3f', GRAMA = '#44634c';
const ESTRELA = Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + (i * PI) / 5, r = i % 2 ? .42 : 1; return [cos(a) * r, sin(a) * r]; });
const PISTOLA = [[-6.2, 4.9], [-4.9, 4.3], [-6.1, -.2], [-2.9, -.2], [-1.9, 3], [.7, 3], [1.5, 4.9], [6.4, 4.9], [6.4, 7.7], [5.6, 7.7], [5.6, 8.1], [5, 8.1], [5, 7.7], [-5, 7.7], [-5, 8.2], [-5.9, 8.2], [-6.2, 7.5]];
const CRUZ = k => [[-k, -3 * k], [k, -3 * k], [k, -k], [3 * k, -k], [3 * k, k], [k, k], [k, 3 * k], [-k, 3 * k], [-k, k], [-3 * k, k], [-3 * k, -k], [-k, -k]];
const casa = (m, x, z, parede, telha) => {
  m.caixa(x, .6, z, 11.5, 5.6, 8.6, parede); m.duas(x, 6.2, z, 13.2, 4.6, 10.8, telha, { oitao: parede });
  m.caixa(x + 3.4, 7.6, z - 1.8, 1.5, 4.2, 1.5, '#8d5f4d'); m.caixa(x, .6, z + 4.4, 1.9, 3.6, .3, '#5d3b2c', { a: false });
  for (const i of [-3.7, 3.7]) { m.caixa(x + i, 2.2, z + 4.35, 2.9, 2.3, .2, BRANCO, { a: false }); m.vidro(x + i, 2.4, z + 4.5, 2.7, 1.9, '#ffd58a', .9, 2); }
  m.janelas(x, 1.8, z, 11.5, 3.2, 8.6, 1, 2, 1, { acesas: 1, lados: 'de', kl: .4, kh: .62 });
};
const PREDIO = {
  bank(m) {
    m.lote(50, 44, '#66737a');
    m.caixa(0, .6, 1, 45, 1.2, 38, PEDRA); m.caixa(0, 1.8, 1, 42, 1.2, 35, PEDRA); m.caixa(0, 3, 1, 39, 1, 32, PEDRA);
    m.caixa(0, 4, -4, 33, 14.4, 20, '#c4bba6'); m.janelas(0, 5.5, -4, 33, 11, 20, 1, 4, 1, { lados: 'de', acesas: 1, kl: .36, kh: .8 });
    m.caixa(0, 4, 6.1, 7, 11, .5, '#7c5a22'); m.vidro(0, 4.4, 6.4, 6.2, 10, '#ffcf70', .8, 2); for (const i of [-10.5, 10.5]) m.vidro(i, 6, 6.1, 4.6, 8, '#ffcf70', .8, 2);
    for (let i = 0; i < 6; i++) { const x = -16 + i * 6.4; m.caixa(x, 4, 13.4, 3.5, .8, 3.5, PEDRA, { a: false }); m.cil(x, 4.8, 13.4, 1.4, 1.2, 12.8, 14, '#eee8d9'); m.caixa(x, 17.6, 13.4, 3.5, .8, 3.5, PEDRA, { a: false }); }
    m.caixa(0, 18.4, 1, 39, 3, 31, PEDRA); m.letra('BANK', 0, 19.9, 16.6, 2.1, '#5a4310', { br: .2 });
    m.duas(0, 21.4, 10.5, 40, 7.4, 13, '#a59c86', { eixo: 'z', oitao: '#e7e0d0' });
    m.aqui(0, 24.3, 17.15, 0, () => m.chapa(Array.from({ length: 20 }, (_, i) => [cos((i * PI) / 10) * 2.3, sin((i * PI) / 10) * 2.3]), 0, 0, 0, .5, OURO, .35)); m.letra('$', 0, 24.3, 17.5, 3.1, '#5a4310', { br: .2 });
    m.caixa(0, 21.4, -5, 24, 2.4, 19, PEDRA); m.cil(0, 23.8, -5, 8.6, 8.6, 5, 24, '#eee8d9', { a: true });
    for (let i = 0; i < 12; i++) m.aqui(0, 0, -5, (i / 12) * 2 * PI, () => m.vidro(0, 24.7, 8.68, 1.9, 3.1, '#ffcf70', .85));
    m.cupula(0, 28.8, -5, 8.4, OURO, { br: .12 }); m.cil(0, 37, -5, 1.3, 1.3, 2, 10, '#eee8d9'); m.cupula(0, 39, -5, 1.5, OURO, { k: 1.6, n: 10, m: 4, br: .2 });
    return [50, 44, 41];
  },
  police(m) {
    m.lote(48, 38, ASFALTO);
    m.caixa(5, .6, -5, 34, 13, 20, '#c7d0d9', { topo: '#8d99a3' }); m.janelas(5, 1.2, -5, 34, 8.6, 20, 8, 5, 2, { acesas: .7 }); m.caixa(5, 10.2, -5, 34.4, 2, 20.4, '#2b63d6', { br: .25, a: false });
    m.caixa(-16, .6, -5, 10, 22, 14, '#aab7c4', { topo: '#7f8d99' }); m.janelas(-16, 2, -5, 10, 9, 14, 2, 3, 2, { acesas: .5, lados: 'dte' }); m.caixa(-16, 18.6, -5, 10.4, 2, 14.4, '#2b63d6', { br: .25, a: false });
    m.chapa(ESTRELA.map(([a, b]) => [a * 3.6, b * 3.6]), -16, 12.6, 2.4, .7, OURO, .35);
    m.caixa(-18, 22.6, -5, 2.6, 1.5, 2.2, '#ff3b30', { br: 1 }); m.caixa(-14, 22.6, -5, 2.6, 1.5, 2.2, '#2f7bff', { br: 1 }); m.cil(-16, 22.6, -9, .25, .12, 10, 6, '#d5dbe0');
    m.caixa(5, .6, 7.5, 14, .5, 6, '#8d99a3', { a: false }); for (const i of [-1, 11]) m.caixa(i, 1, 9.6, .9, 6.2, .9, '#e6eaee', { a: false });
    m.vidro(5, 1.1, 5.12, 8, 5, '#dff0ff', .8, 2); m.caixa(5, 7.2, 7.6, 15, 1.1, 6.4, '#2b63d6', { br: .2 }); m.letra('POLICE', 5, 9.9, 9.6, 3, '#ffffff', { br: 1, costas: 9.5 });
    m.cil(12, 13.6, -6, 7, 7, .25, 28, '#3b474e'); m.cil(12, 13.75, -6, 5.9, 5.9, .2, 28, '#f4d530', { topo: '#3b474e', br: .1 }); m.letra('H', 12, 14.1, -6, 7, '#f4f4ee', { deitado: true, br: .5 });
    m.carro(-15, 9, 0, '#eef1f3', { sirene: true }); m.carro(-15, 14, 0, '#eef1f3', { sirene: true }); m.carro(18, 14.5, 0, '#eef1f3', { sirene: true });
    return [48, 38, 25];
  },
  hotel(m, slug) {
    const placa = (y, z, cr) => { for (const i of [-6, 0, 6]) m.caixa(i, y, z - .3, .4, 1.6, .4, '#3a4449', { a: false }); m.letra('HOTEL', 0, y + 4, z, 5.2, cr, { br: 1, costas: z - .2 }); };
    if (slug === 'grand-hotel') {
      m.lote(40, 36, '#66737a'); m.caixa(0, .6, -1, 34, 7.4, 26, '#cdb78a', { topo: '#8c8068' }); m.vidro(0, 1.4, 12.1, 31, 5, '#ffd58a', .85, 8); m.janelas(0, 1.2, -1, 34, 6, 26, 8, 6, 1, { lados: 'tde', acesas: .9 });
      m.caixa(0, 8, -2, 27, 32, 19, '#e0cda0', { topo: '#8c8068' }); m.janelas(0, 9, -2, 27, 30, 19, 9, 6, 9, { acesas: .66 }); for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.caixa(i * 13.3, 8, -2 + k * 9.3, 1.6, 32.6, 1.6, '#f0e4c4', { a: false });
      m.caixa(0, 40, -3, 19, 6, 13, '#e0cda0', { topo: '#8c8068' }); m.janelas(0, 40.4, -3, 19, 5, 13, 6, 4, 1, { acesas: .9 }); m.caixa(0, 46, -3, 20, .9, 14, OURO, { br: .15 }); m.quatro(0, 46.9, -3, 17, 5, 11, '#7d3f35');
      placa(40, 6.9, '#ffd75a'); m.caixa(0, 6.4, 15, 12, .9, 6.5, '#9c2f2c', { br: .1 }); for (const i of [-5, 5]) m.cil(i, .6, 17.4, .35, .35, 5.9, 8, OURO); m.caixa(0, .6, 15.5, 5, .2, 7, '#b3322e', { a: false });
      for (const i of [-16, 16]) m.palmeira(i, 15, 9); m.carro(11, 15.6, 0, '#1f2629'); return [40, 36, 52];
    }
    const azul = slug === 'reef-hotel', cr = azul ? '#4f93cf' : '#ecc04b', cr2 = azul ? '#3b76ab' : '#c99b2f', n = azul ? 7 : 6, H = n * 3.7, l = azul ? 28 : 24;
    m.lote(35, 34, '#66737a'); m.caixa(0, .6, -5, l + 4, 5, 20, BRANCO, { topo: '#98a4a8' }); m.vidro(0, 1.2, 5.08, l, 3.8, '#ffd58a', .85, 8);
    m.caixa(0, 5.6, -6, l, H, 15, cr, { topo: cr2 }); m.janelas(0, 5.9, -6, l, H - .4, 15, azul ? 9 : 7, 4, n, { acesas: .6 }); for (let i = 1; i <= n; i++) m.caixa(0, 5.1 + i * 3.7 - 3.7, 2.4, l + .6, .55, 2.2, BRANCO, { a: false });
    m.caixa(azul ? 9 : -8, 5.6 + H, -7, 8, 3.2, 8, cr2); placa(5.6 + H, .8, azul ? '#bfe6ff' : '#fff0b8');
    m.caixa(-6, .6, 11.5, 15, .5, 8.5, '#e9dfc9', { a: false }); m.caixa(-6, .7, 11.5, 13, .55, 6.5, '#3cc4e6', { br: .55, a: false }); for (const i of [4.5, 8.8]) m.sol(i, 13, azul ? '#ffffff' : '#f0784a');
    for (const [i, k] of [[-15.6, 7], [15.6, 7], [14.6, 14]]) m.palmeira(i, k, 8); return [35, 34, 14 + H];
  },
  strip_club(m) {
    const R = '#ff4fa8';
    m.lote(34, 29, ASFALTO); m.caixa(0, .6, -3, 28, 10, 19, '#4a3168', { topo: '#2e2042' });
    m.caixa(0, 10.6, 6.5, 28.6, .7, .7, R, { br: 1, a: false }); m.caixa(0, 10.6, -12.5, 28.6, .7, .7, R, { br: 1, a: false }); for (const i of [-14, 14]) { m.caixa(i, 10.6, -3, .7, .7, 19, R, { br: 1, a: false }); m.caixa(i, .6, 6.5, .6, 10, .6, R, { br: 1, a: false }); }
    m.caixa(0, .6, 7, 7, 7.4, 1.4, '#22172f'); m.vidro(0, .8, 7.8, 5, 6, '#ff9fd0', .75, 2); m.caixa(0, 8, 8.6, 9, .7, 4.4, '#2e2042'); m.caixa(0, 8, 10.9, 9, .8, .3, R, { br: 1, a: false }); m.caixa(0, .6, 10.8, 3.6, .2, 6.4, '#a3264f', { a: false });
    m.letra('CLUB', -9.1, 7, 6.62, 3.1, '#ff7cc0', { br: 1 }); m.letra('BAR', 9.9, 7, 6.62, 3.1, '#7be3ff', { br: 1 });
    m.cil(0, 10.6, -3, 3.4, 3.4, .8, 20, '#2e2042', { a: true }); m.cil(0, 11.4, -3, 2.4, .5, .6, 18, '#ffc4e2', { br: .8 }); m.cil(0, 11.9, -3, .38, .38, 4.8, 8, '#ffc4e2', { br: .8 }); m.cil(0, 16.6, -3, .5, 5.2, 5.4, 22, '#ff8cc8', { topo: '#7be3ff', br: .7, a: true });
    m.aqui(1.6, 21.6, -3, 0, () => { m.cil(0, .2, 0, .14, .14, 3, 5, '#ffe9a8', { br: 1 }); m.cupula(0, .3, 0, 1, '#8fe07a', { n: 10, m: 3, br: .7 }); });
    m.carro(-11, 11, 0, '#c9d0d2'); m.carro(11.5, 11, 0, '#d1a52a'); return [34, 29, 24];
  },
  gas_station(m) {
    const V = '#e2483d';
    m.lote(40, 32, ASFALTO); m.caixa(0, .6, -10.5, 34, 6.6, 9, '#dfe3e0', { topo: '#8f9a9d' }); m.caixa(0, 5.7, -10.5, 34.4, 1.6, 9.4, V, { br: .15 });
    m.vidro(7.5, 1, -5.9, 17, 4.3, '#ffe2a6', .85, 6); for (const i of [-12.6, -6]) { m.caixa(i, .6, -5.95, 5.4, 4.8, .2, '#7c888c', { a: false }); for (let j = 0; j < 4; j++) m.caixa(i, 1.2 + j * 1.15, -5.85, 5, .25, .2, '#59656a', { a: false }); }
    m.caixa(4, 8, 4.5, 27, 1.9, 14, '#eceeea', { topo: '#d3d8d5' }); m.caixa(4, 8.5, 4.5, 27.4, .9, 14.4, V, { br: .3, a: false }); m.caixa(4, 7.9, 4.5, 24, .12, 11, '#fff3cf', { br: 1, a: false });
    for (const x of [-4, 12]) { m.caixa(x, .6, 4.5, 2.6, .5, 10, '#c8cfcc', { a: false }); for (const z of [0, 9]) m.cil(x, .6, z, .5, .5, 7.5, 8, '#f3f4f1'); for (const z of [2.6, 6.4]) { m.caixa(x, 1.1, z, 1.5, 3.2, 1.7, V, { br: .12 }); m.caixa(x, 2.7, z, 1.6, 1.1, 1.2, '#d8f4ff', { br: .8, a: false }); } }
    m.caixa(-16, .6, 11, 5.4, 15, 1.6, V, { br: .1 }); m.caixa(-16, 1.4, 11, 4.4, 8, 1.8, '#f3f4f1', { a: false }); m.letra('GAS', -16, 12.6, 11.9, 2.3, '#ffffff', { br: 1, costas: 11 }); for (let j = 0; j < 3; j++) m.caixa(-16, 2.2 + j * 2.4, 11, 3.4, 1.3, 2, '#20282b', { a: false });
    m.carro(.2, 4.6, PI / 2, '#4b8fd0'); m.carro(15.8, 5.4, PI / 2, '#e9ecea'); return [40, 32, 16];
  },
  jewellery_store(m) {
    m.lote(22, 20, '#66737a'); m.caixa(0, .6, -2, 18, 8.4, 13, '#e9ecec', { topo: '#9aa6aa' }); m.caixa(0, 7, -2, 18.5, 1.9, 13.5, '#17474d', { br: .1 }); m.caixa(0, 8.9, -2, 18.8, .5, 13.8, OURO, { topo: '#2a6a72', br: .1 });
    for (const i of [-5.8, 5.8]) { m.caixa(i, 1.5, 4.6, 5.4, 4.7, .4, OURO, { a: false }); m.vidro(i, 1.9, 4.9, 5, 3.9, '#c9f6ff', .9, 1); m.caixa(i, 2, 4.95, 1.3, 1.6, .3, '#17474d', { a: false }); } m.caixa(0, .6, 4.6, 3.6, 5.8, .4, '#17474d', { a: false }); m.vidro(0, .9, 4.9, 3, 5, '#ffe2a6', .85, 2);
    m.letra('JEWELRY', 0, 7.95, 4.82, 1.7, '#ffe08a', { br: 1 }); m.cil(0, 9.4, -2, 2, 1.1, 1.2, 12, OURO, { br: .15 });
    const n = 8, q = (i, r, y) => { const t = (-2 * PI * (i + .5)) / n; return [r * cos(t), y, r * sin(t) - 2]; }, C = ['#bff2ff', '#7fd8f2', '#a4e8fb', '#5fc2e4'], y = 10.4;
    for (let i = 0; i < n; i++) { m.quad(q(i, 5.1, y + 5), q(i + 1, 5.1, y + 5), q(i + 1, 3, y + 7.3), q(i, 3, y + 7.3), C[i % 4], .55); m.tri(q(i, 5.1, y + 5), [0, y, -2], q(i + 1, 5.1, y + 5), C[(i + 2) % 4], .45); m.tri([0, y + 7.3, -2], q(i, 3, y + 7.3), q(i + 1, 3, y + 7.3), '#dcfaff', .6); m.traco([q(i, 5.1, y + 5), q(i + 1, 5.1, y + 5)], [q(i, 3, y + 7.3), q(i + 1, 3, y + 7.3)], [q(i, 5.1, y + 5), q(i, 3, y + 7.3)], [q(i, 5.1, y + 5), [0, y, -2]]); }
    return [22, 20, 18];
  },
  gallery(m) {
    m.lote(50, 38, '#6d7a80'); m.caixa(0, .6, -10, 45, 10, 15, BRANCO, { topo: '#a9b3b5' }); m.caixa(-17, .6, 5, 11, 10, 15, '#d5d9d6', { topo: '#a9b3b5' });
    for (let i = 0; i < 6; i++) { const x = -17.5 + i * 7; m.quad([x - 2.8, 10.6, -4], [x + 2.8, 10.6, -4], [x + 2.8, 14.4, -15.4], [x - 2.8, 14.4, -15.4], '#a8dcec', .45); m.tri([x + 2.8, 10.6, -4], [x + 2.8, 10.6, -15.4], [x + 2.8, 14.4, -15.4], BRANCO); m.tri([x - 2.8, 10.6, -15.4], [x - 2.8, 10.6, -4], [x - 2.8, 14.4, -15.4], BRANCO); m.quad([x + 2.8, 10.6, -15.4], [x - 2.8, 10.6, -15.4], [x - 2.8, 14.4, -15.4], [x + 2.8, 14.4, -15.4], BRANCO); m.traco([[x - 2.8, 10.6, -4], [x + 2.8, 10.6, -4]], [[x - 2.8, 14.4, -15.4], [x + 2.8, 14.4, -15.4]], [[x - 2.8, 10.6, -4], [x - 2.8, 14.4, -15.4]], [[x + 2.8, 10.6, -4], [x + 2.8, 14.4, -15.4]]); }
    for (const [i, c] of [[-7, '#d8402f'], [-1, '#f0b429'], [14.5, '#2f7fd0'], [20, '#d8402f']]) m.caixa(i, 2, -2.3, 2.4, 7.4, .3, c, { br: .25, a: false }); m.vidro(6.6, .9, -2.4, 9, 6, '#ffe2a6', .85, 4); m.letra('ART', -17, 6, 12.6, 5.4, '#20282b', { br: .1 });
    const [x, z, r, h] = [7, 8.5, 9, 11.5], p = [[x - r, .7, z + r], [x + r, .7, z + r], [x + r, .7, z - r], [x - r, .7, z - r]], t = [x, .7 + h, z], V = ['#8fd4ea', '#5fb0cc', '#4a93ad', '#a6e2f4'];
    p.forEach((a, i) => { const b = p[(i + 1) % 4]; m.tri(a, b, t, V[i], .4); m.traco([a, b], [a, t]); for (const k of [.25, .5, .75]) { const u = a.map((w, j) => w + (t[j] - w) * k), v = b.map((w, j) => w + (t[j] - w) * k), g = a.map((w, j) => w + (b[j] - w) * k); m.traco([u, v], [g, t]); } });
    m.cil(21.5, .6, 12, 1.8, 1.8, 1, 16, '#a9b3b5'); m.cupula(21.5, 3.3, 12, 1.9, '#f0784a', { n: 16, m: 4 }); m.aqui(21.5, 3.3, 12, 0, () => m.cil(0, -1.8, 0, .9, 1.9, 1.8, 16, '#f0784a')); m.arvore(-7, 15, 6); m.arvore(21, 4, 6);
    return [50, 38, 15];
  },
  cafe(m, slug) {
    const mar = slug === 'ocean-breeze-cafe', A = mar ? '#1f9d9a' : '#d8402f';
    m.lote(21, 19, mar ? '#8f7350' : '#66737a'); if (mar) for (let i = 0; i < 9; i++) m.caixa(-9.3 + i * 2.33, .6, 0, .14, .06, 19, '#6e573b', { a: false });
    m.caixa(0, .6, -3, 16, 6.2, 11, mar ? '#eef2ec' : '#b85c42', { topo: mar ? '#a8b6b4' : '#7c4335' }); m.caixa(0, 6.6, -3, 16.4, .8, 11.4, mar ? '#1f9d9a' : '#f2e3c4', { a: false }); m.vidro(-2, 1, 2.58, 11, 3.6, '#ffdd9c', .9, 4); m.caixa(5.9, .6, 2.6, 2.6, 4.4, .2, '#4b3526', { a: false }); m.toldo(0, 4.5, 2.6, 16, 2.6, 10, A, '#f7f4ea');
    m.caixa(0, 6.5, 2.95, 8, 2.1, .5, A, { br: .2 }); m.letra('CAFE', 0, 7.55, 3.24, 1.9, '#ffffff', { br: 1 });
    if (mar) {
      m.cil(0, 7.4, -3, 5, 5.4, .7, 26, '#f7f4ea', { a: true }); m.cil(0, 8.1, -3, 2.5, 3.9, 5, 26, '#ffffff', { topo: '#5b3722', br: .08, a: true }); m.caixa(4.7, 11.9, -3, 2.6, .8, .9, '#ffffff', { a: false }); m.caixa(5.7, 9.4, -3, .8, 3.2, .9, '#ffffff', { a: false }); m.caixa(4.4, 9.2, -3, 2.9, .8, .9, '#ffffff', { a: false });
      m.sol(-6.5, 6.9, '#ffffff'); m.sol(-1, 7.2, A); m.palmeira(8.7, 7.4, 8);
    } else {
      m.cil(0, 7.4, -3, 1, 1, 1, 10, '#3a2a22'); m.cil(0, 8.2, -3, 4.3, 4.7, 1.5, 24, '#e0a050', { a: true }); m.cil(0, 9.7, -3, 5.1, 5.1, .55, 12, '#6cba4a', { br: .1 }); m.cil(0, 10.2, -3, 4.7, 4.7, 1.3, 24, '#6b3a22', { a: true }); m.aqui(0, 11.5, -3, PI / 4, () => m.caixa(0, 0, 0, 7.4, .4, 7.4, '#ffc935', { br: .2 })); m.cil(0, 11.9, -3, 4.8, 4.8, .6, 24, '#e8532f'); m.cupula(0, 12.5, -3, 4.8, '#e5a552', { k: .72 });
      m.sol(-7, 7, A); m.sol(-1.6, 7.2, '#f7f4ea'); m.carro(6.2, 7.6, 0, '#d9dcd6');
    }
    return [21, 19, 16];
  },
  equipment_store(m) {
    m.lote(23, 20, '#5d6a5b'); const R = 7.2, n = 14, z0 = -8.6, z1 = 3.6, q = (i, z, r = R) => [-2.6 - r * cos((PI * i) / n), .6 + r * 1.08 * sin((PI * i) / n), z], nn = i => [-cos((PI * i) / n), sin((PI * i) / n), 0];
    for (let i = 0; i < n; i++) { m.quad(q(i, z0), q(i, z1), q(i + 1, z1), q(i + 1, z0), i % 2 ? '#7b8a55' : '#73814f', 0, [nn(i), nn(i), nn(i + 1), nn(i + 1)]); m.tri(q(i + 1, z1), q(i, z1), [-2.6, .6, z1], '#c5cba6'); m.tri(q(i, z0), q(i + 1, z0), [-2.6, .6, z0], '#8d9670'); m.traco([q(i, z1), q(i + 1, z1)], [q(i, z0), q(i + 1, z0)]); for (const z of [-5.5, -2.5, .5]) m.traco([q(i, z), q(i + 1, z)]); }
    m.caixa(-2.6, .6, 3.5, 5, 4.2, .4, '#3f4a30'); m.vidro(-2.6, .8, 3.75, 4.2, 3.6, '#ffdd9c', .85, 2); m.letra('GEAR', -2.6, 6.1, 3.5, 1.9, '#2c3420', { br: .1 });
    for (const [x, y, z, c] of [[8, .6, -6, 0], [8, 3.4, -6.2, 1], [8.2, .6, -2.9, 1], [5.4, .6, -7.2, 1]]) { m.caixa(x, y, z, 2.8, 2.8, 2.8, c ? '#a98a55' : '#c09f66'); m.caixa(x, y + 1.1, z, 2.9, .5, 2.9, '#6c5631', { a: false }); }
    m.duas(7, .6, 5, 7, 4.8, 6.4, '#ef7d2d', { eixo: 'z', oitao: '#ffb35c' }); m.aqui(7, .7, 8.3, 0, () => m.tri([-1.3, 0, 0], [1.3, 0, 0], [0, 3.1, 0], '#4a2b14')); m.cil(-9.6, .6, 6.6, .9, .9, 2.4, 12, '#4b6b45'); m.cil(-7.4, .6, 7, .9, .9, 2.4, 12, '#b5452f');
    return [23, 20, 9];
  },
  electronics_store(m) {
    m.lote(17.4, 16, '#66737a'); m.caixa(0, .6, -2, 15, 8.4, 10.6, '#33435a', { topo: '#232e3e' }); m.caixa(0, 7, -2, 15.4, 2, 11, '#1b2430', { a: false });
    m.vidro(0, 1, 3.4, 14, 5.4, '#4cc8ff', .95, 4); for (const [i, c] of [[-5.2, '#ffffff'], [-1.7, '#1c5f9c'], [1.7, '#ffffff'], [5.2, '#1c5f9c']]) m.caixa(i, 2, 3.45, 1.7, 2, .16, c, { br: .6, a: false }); m.letra('TECH', 0, 8, 3.62, 1.7, '#9fe6ff', { br: 1 });
    m.caixa(0, 9, -2, 8.2, .8, 3, '#1b2430'); m.caixa(0, 9.8, -2, 7.4, 13, 1.5, '#12171c'); m.quad([-3.2, 10.6, -1.18], [3.2, 10.6, -1.18], [3.2, 22, -1.18], [-3.2, 22, -1.18], '#2476d8', .95); m.quad([3.2, 10.6, -2.82], [-3.2, 10.6, -2.82], [-3.2, 22, -2.82], [3.2, 22, -2.82], '#39434b', .1); m.caixa(0, 21.2, -1.15, 2, .45, .1, '#12171c', { a: false });
    const C = ['#ffffff', '#ffd02e', '#4be08a', '#ff5d4d', '#ffffff', '#c58bff', '#ffd02e', '#4be08a', '#7fe3ff']; for (let i = 0; i < 9; i++) m.caixa(-2 + (i % 3) * 2, 18.4 - ((i / 3) | 0) * 2.3, -1.1, 1.35, 1.35, .1, C[i], { br: .95, a: false }); m.caixa(0, 11.3, -1.1, 4.8, 1, .1, '#9fd0ff', { br: .8, a: false });
    return [17.4, 16, 23];
  },
  mini_market(m) {
    m.lote(23, 19, '#66737a'); m.caixa(0, .6, -3, 20, 7, 12, '#e6e8e4', { topo: '#98a4a8' }); for (const [y, c] of [[5.4, '#f0802b'], [6.3, '#f7f4ea'], [7.2, '#2f9e57']]) m.caixa(0, y, -3, 20.5, .9, 12.5, c, { br: .35, a: false }); m.traco([[-10.25, 8.1, 3.25], [10.25, 8.1, 3.25]], [[-10.25, 5.4, 3.25], [10.25, 5.4, 3.25]]);
    m.vidro(-1.8, 1, 3.1, 15, 4, '#fff0cc', .95, 5); for (const i of [-7, -4, -1]) m.caixa(i, 1, 3.15, 2.2, 1.4, .2, ['#e2483d', '#2f9e57', '#3b82d0'][(i + 7) / 3], { br: .3, a: false }); m.caixa(7.8, .6, 3.1, 3, 4.5, .3, '#39464b', { a: false }); m.vidro(7.8, .8, 3.3, 2.5, 4, '#dff6ff', .85, 2);
    for (const i of [-4, 4]) m.caixa(i, 8.1, -2, .5, 1.5, .5, '#3a4449', { a: false }); m.caixa(0, 9.4, -2, 13, 5.6, 1.2, '#f0802b', { br: .25 }); m.letra('24H', 0, 12.2, -1.3, 4.6, '#ffffff', { br: 1, costas: -2 });
    m.caixa(-8.7, .6, 5.2, 2.8, 2.4, 2, '#dff0f6', { topo: '#4c9ed0', br: .1 }); m.carro(4, 6.9, 0, '#c94b3c'); return [23, 19, 15.2];
  },
  pharmacy(m) {
    const V = '#25b765';
    m.lote(17, 16, '#66737a'); m.caixa(0, .6, -2, 14.6, 7, 10.6, '#f0f3ef', { topo: '#a5b0b0' }); m.caixa(0, 5.5, -2, 15, 1.8, 11, V, { br: .3 }); m.vidro(-1.6, 1, 3.4, 10, 4, '#e9fff3', .9, 4); m.caixa(5.1, .6, 3.4, 2.8, 4.5, .2, '#1b7a45', { a: false }); m.vidro(5.1, .8, 3.56, 2.4, 4, '#dffcec', .85, 2);
    m.letra('PHARMACY', 0, 6.4, 3.58, 1.5, '#ffffff', { br: 1 }); m.caixa(0, 7.6, -2, 3, .9, 2.6, '#a5b0b0', { a: false }); m.chapa(CRUZ(1.55), 0, 13.1, -2, 2.6, '#3ee07f', .8, '#22a65b'); return [17, 16, 18];
  },
  gun_shop(m) {
    m.lote(23, 19, '#5b6266'); m.caixa(0, .6, -3, 19, 7.6, 12, '#8b4438', { topo: '#4e332e' }); m.caixa(0, 6.2, -3, 19.5, 2.1, 12.5, '#23282a'); m.letra('GUNS', 0, 7.25, 3.4, 1.9, '#f4d530', { br: 1 });
    for (const i of [-5.6, 5.6]) { m.caixa(i, 1.4, 3, 6.4, 4, .3, '#23282a', { a: false }); m.vidro(i, 1.6, 3.2, 6, 3.6, '#ffcf80', .75, 1); for (let j = -2; j <= 2; j++) m.caixa(i + j * 1.15, 1.5, 3.3, .2, 3.8, .2, '#23282a', { a: false }); } m.caixa(0, .6, 3, 3, 5, .4, '#2e3538', { a: false }); m.caixa(0, 3.6, 3.25, 1.2, 1, .1, '#ffcf80', { br: .8, a: false });
    for (const i of [-3.5, 2.5]) m.caixa(i, 8.2, -3, .6, i < 0 ? 1.6 : 4.6, .6, '#23282a', { a: false }); m.chapa(PISTOLA.map(([a, b]) => [a * 1.18, b * 1.12]), 0, 9.3, -3, 1.9, '#d4dbdd', .18, '#77848a'); m.caixa(3.6, 15.6, -2, 5.6, .5, .1, '#77848a', { a: false });
    m.carro(-6, 6.9, 0, '#3d4a4f'); return [23, 19, 18.4];
  },
  house(m, slug) {
    const q = slug === 'cottage-no-5'; m.lote(23, 20, GRAMA); casa(m, -2.5, -2.5, q ? '#e6dcc4' : '#cfd9dc', q ? '#b5573c' : '#4d6f8f'); m.caixa(7, .6, -2, 6, 4.2, 7.4, q ? '#d5c9ae' : '#bcc8cc', { topo: '#7d898c' }); m.caixa(7, .6, 1.75, 4.6, 3.2, .2, '#f2f2ec', { a: false });
    m.caixa(7, .6, 5.9, 4.6, .12, 8.2, '#8c979a', { a: false }); m.caixa(-2.5, .6, 5.9, 1.8, .12, 8.2, '#c9bfa6', { a: false }); m.carro(7, 5.8, PI / 2, q ? '#c94b3c' : '#e9ecea'); m.arvore(-8.6, 6.4, 5.6); m.arvore(-9.4, -7.6, 6.6); m.arvore(2.2, 6.6, 3.6); return [23, 20, 12];
  },
  drug_house(m) {
    m.lote(27, 21, GRAMA); casa(m, -5.5, -3, '#c8c3ae', '#4a5b4a'); const g = '#8cf08a', [x, z] = [7, -1];
    m.caixa(x, .6, z, 9.6, 3.8, 13.5, g, { br: .5 }); m.duas(x, 4.4, z, 9.6, 3.2, 13.5, '#b9ffb0', { eixo: 'z', oitao: g }); for (const i of [-4.5, -1.5, 1.5, 4.5]) { m.traco([[x - 4.8, 4.4, z + i], [x, 7.6, z + i]], [[x + 4.8, 4.4, z + i], [x, 7.6, z + i]], [[x - 4.82, .6, z + i], [x - 4.82, 4.4, z + i]], [[x + 4.82, .6, z + i], [x + 4.82, 4.4, z + i]]); } for (const i of [-2.9, 2.9]) m.cil(x + i, .6, z + 6.9, 1.3, 0, 3.4, 8, '#2f7a3a'); m.caixa(x, .6, z + 6.85, 2, 3, .2, '#e9ffe4', { br: .7, a: false });
    m.caixa(-5.5, .6, 6, 1.8, .12, 8.6, '#c9bfa6', { a: false }); m.arvore(-11.6, 7, 5.4); m.arvore(-.6, 7.4, 4); return [27, 21, 12];
  },
  mansion(m, slug) {
    const q = slug === 'nobles-mansion', P = q ? '#efe4cb' : '#e8eaea', T = q ? '#8d3f36' : '#42596b'; m.lote(36, 28, GRAMA);
    m.caixa(0, .6, -5, 16, 10, 11, P); m.quatro(0, 10.6, -5, 18, 5, 13, T); m.janelas(0, 1.4, -5, 16, 9, 11, 5, 3, 2, { acesas: .85 });
    for (const i of [-12, 12]) { m.caixa(i, .6, -5, 8.4, 7, 9, P); m.quatro(i, 7.6, -5, 10, 4, 9.99, T); m.janelas(i, 1, -5, 8.4, 6.2, 9, 2, 2, 1, { acesas: .9, kl: .46 }); }
    for (const i of [-4.6, -1.6, 1.6, 4.6]) m.cil(i, .6, 3.4, .55, .5, 8, 10, '#ffffff'); m.caixa(0, 8.6, 2, 11.6, .9, 4.6, '#ffffff'); m.duas(0, 9.5, 2, 12, 3, 5, T, { eixo: 'z', oitao: '#ffffff' }); m.caixa(0, .6, 2.4, 11.6, .5, 5.4, '#c9c3b2', { a: false });
    m.caixa(-10, .6, 7.6, 11, .35, 7, '#e9dfc9', { a: false }); m.caixa(-10, .7, 7.6, 9, .4, 5, '#3cc4e6', { br: .6, a: false }); m.caixa(0, .6, 9.5, 3.4, .12, 8.6, '#c9bfa6', { a: false }); m.caixa(9.5, .6, 8, 9, .12, 6, '#c9bfa6', { a: false }); m.carro(9.5, 8, .25, q ? '#1f2629' : '#d8402f');
    for (const [i, k, h] of [[-15.5, 2.6, 6], [15.5, 2.6, 6], [16, 12, 5], [-16.2, -11.5, 7], [16.2, -11.5, 7]]) m.arvore(i, k, h); return [36, 28, 16];
  },
};
const OUTRO = m => { m.lote(20, 18); m.caixa(0, .6, -2, 15, 8, 11, '#b9c1c0'); m.janelas(0, 1.4, -2, 15, 6.4, 11, 4, 3, 2); return [20, 18, 9]; };

/* ---------- placa (shaders) ---------- */
const LUZ = norma([.5, 1, .6]);
const SOMBRA = `uniform highp sampler2DShadow S;uniform mat4 LM;uniform vec2 tx;
float sombra(vec3 p,vec3 n){vec4 q=LM*vec4(p+n*tx.y,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(S,vec3(c.xy+vec2(i,j)*tx.x,c.z-.0006));return s/9.;}`;
const CAB = '#version 300 es\nprecision highp float;\n', GLSL = {
  solido: [`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 c;uniform mat4 VP;uniform vec4 M;out vec3 P,N;out vec4 C;out float Y;void main(){P=p*M.w+M.xyz;N=n;C=vec4(pow(c.rgb,vec3(2.2)),c.a);Y=p.y;gl_Position=VP*vec4(P,1.);}`,
    `in vec3 P,N;in vec4 C;in float Y;uniform vec3 L;uniform vec4 D;uniform float claro;out vec4 o;${SOMBRA}
void main(){vec3 n=normalize(N);float k=max(dot(n,L),0.),s=k>0.?sombra(P,n):0.;vec3 a=C.rgb*(mix(vec3(.15,.18,.22),vec3(.30,.35,.41),n.y*.5+.5)+vec3(1.,.95,.86)*.84*k*s);
a*=mix(mix(.6,1.,smoothstep(0.,7.,Y)),1.,max(n.y,0.));a=mix(a,C.rgb*1.1,C.a);a=mix(a,D.rgb,D.a)*claro;o=vec4(pow(a,vec3(1./2.2)),1.);}`],
  chao: [`layout(location=0) in vec3 p;uniform mat4 VP;out vec3 P;void main(){P=p;gl_Position=VP*vec4(p,1.);}`,
    `in vec3 P;uniform vec3 fundo;out vec4 o;${SOMBRA}
void main(){vec2 g=(fract(P.xz/26.+.5)-.5)*26.;float px=length(vec2(length(dFdx(P.xz)),length(dFdy(P.xz))))*.7,d=1.-smoothstep(.5,1.5,length(inverse(mat2(dFdx(P.xz),dFdy(P.xz)))*g));d*=(1.-smoothstep(2.5,6.,px))*(1.-smoothstep(500.,1100.,length(P.xz-vec2(20.,-150.))));o=vec4(mix(fundo*mix(.45,1.,sombra(P,vec3(0,1,0))),vec3(1.),d*.16),1.);}`],
  prof: [`layout(location=0) in vec3 p;uniform mat4 VP;uniform vec4 M;void main(){gl_Position=VP*vec4(p*M.w+M.xyz,1.);}`, `void main(){}`],
  linha: [`layout(location=0) in vec3 A;layout(location=1) in vec3 B;uniform mat4 VP;uniform vec4 M;uniform vec2 tela;uniform float esp;out float t;
void main(){vec3 a3=A*M.w+M.xyz,b3=B*M.w+M.xyz;vec4 a=VP*vec4(a3,1.),b=VP*vec4(b3,1.);const float w=1.;if(a.w<w)a=mix(a,b,clamp((w-a.w)/(b.w-a.w),0.,1.));else if(b.w<w)b=mix(b,a,clamp((w-b.w)/(a.w-b.w),0.,1.));
vec2 d=(b.xy/b.w-a.xy/a.w)*tela;d=length(d)<1e-6?vec2(1,0):normalize(d);bool f=(gl_VertexID&1)==1;vec4 p=f?b:a;t=f?distance(a3,b3):0.;p.xy+=vec2(-d.y,d.x)*((gl_VertexID&2)==2?1.:-1.)*esp/tela*p.w;p.z-=.0003*p.w;gl_Position=p;}`,
    `in float t;uniform vec4 cor;uniform float trac;out vec4 o;void main(){if(trac>0.&&fract(t/trac)>.62)discard;o=cor;}`],
  mancha: [`layout(location=0) in vec2 p;uniform mat4 VP;uniform vec4 M;uniform vec3 T;out vec2 q;void main(){q=p*(T.xy+T.z);gl_Position=VP*vec4(M.x+q.x,M.y,M.z+q.y,1.);}`,
    `in vec2 q;uniform vec3 T;uniform vec4 cor;uniform float anel;out vec4 o;void main(){vec2 d=abs(q)-T.xy;float k=length(max(d,0.))+min(max(d.x,d.y),0.);float a=1.-smoothstep(0.,T.z,k);a*=a;if(anel>0.)a=max(a*.45,(1.-smoothstep(anel,anel*1.9,abs(k-anel*2.2))));o=vec4(cor.rgb,cor.a*a);}`],
  letra: [`layout(location=0) in vec3 p;layout(location=1) in vec2 u;layout(location=2) in vec4 c;uniform mat4 VP;uniform vec4 M;out vec2 U;out vec4 C;void main(){U=u;C=c;gl_Position=VP*vec4(p*M.w+M.xyz,1.);gl_Position.z-=.0002*gl_Position.w;}`,
    `in vec2 U;in vec4 C;uniform sampler2D A;uniform vec4 D;uniform float op;out vec4 o;void main(){float a=texture(A,U).a;o=vec4(mix(C.rgb*mix(.75,1.,C.a),D.rgb,D.a),a*op);}`],
};

/* ---------- chão: as mesmas placas por bairro do mapa plano ---------- */
const H0 = 3;
const BAIRROS = [['Downtown', q => q.x > 200], ['Sunny Beach', q => q.x < -240 && q.z > -250], ['Loraine Hills', q => q.x < 0 && q.z < -400]], ALT = 24;
const casco = l => { const s = [...l].sort((u, w) => u[0] - w[0] || u[1] - w[1]), lado = q => { const c = []; for (const z of q) { while (c.length > 1 && (c.at(-1)[0] - c.at(-2)[0]) * (z[1] - c.at(-2)[1]) - (c.at(-1)[1] - c.at(-2)[1]) * (z[0] - c.at(-2)[0]) <= 0) c.pop(); c.push(z); } return c.slice(0, -1); }; return [...lado(s), ...lado(s.reverse())]; };
function placas(m, lugares) {
  const r = 23, lx = r * Math.sqrt(3), cada = [];
  for (const [, q] of BAIRROS) {
    const l = lugares.filter(q), ct = []; cada.push(ct); if (!l.length) continue; const c = casco(l.map(y => [y.x, y.z]));
    for (let k = -30; k < 25; k++) for (let n = -18; n < 18; n++) { const x = (n + (k & 1) / 2) * lx, z = k * r * 1.5; if (!dentro(c, x, z) && !l.some(y => hypot(y.x - x, y.z - z) < 52)) continue; ct.push([x, z]); const t = ((k * 7 + n * 13) % 5 + 5) % 5; const hx = d => [0, 1, 2, 3, 4, 5].map(i => { const a = ((i * 60 + 30) * PI) / 180; return [x + cos(a) * (r - d), z + sin(a) * (r - d)]; }); m.prisma(hx(0), 0, H0 - .25, '#22323a', '#25363f', false); m.prisma(hx(.55), H0 - .3, .3, '#2a3c45', ['#2f434d', '#30444e', '#2e424c', '#31464f', '#2f434d'][t], false); }
  }
  return cada;
}
const pontas = v => { const r = new Set(); for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1, 2]) for (const k of [-1, 0, 1]) { let m = -1e9, q = 0; for (let n = 0; n < v.length; n += 10) { const d = v[n] * i + v[n + 1] * j + v[n + 2] * k; if (d > m) { m = d; q = n; } } r.add(q); } return [...r].map(n => [v[n], v[n + 1], v[n + 2]]); };
// onde o nome do bairro cabe: inteiro em cima das placas ou inteiro fora delas, do mais perto ao mais longe do meio
function vagas(ct, todas, larg, pe) {
  if (!ct.length) return []; const mx = ct.reduce((u, c) => u + c[0], 0) / ct.length, mz = ct.reduce((u, c) => u + c[1], 0) / ct.length, l = [], tem = (x, z, d) => todas.some(c => hypot(c[0] - x, c[1] - z) < d);
  for (let a = -300; a <= 300; a += 15) for (let b = -300; b <= 300; b += 15) { const p = []; for (let i = -5; i <= 5; i++) for (const k of [-.55, .55]) { const u = (i / 10) * larg, w = k * ALT; p.push([mx + a + (pe ? w : u), mz + b + (pe ? u : w)]); } const em = p.every(([x, z]) => tem(x, z, 22)); if ((em || !p.some(([x, z]) => tem(x, z, 27))) && ct.some(c => hypot(c[0] - mx - a, c[1] - mz - b) < 130)) l.push([mx + a, mz + b, hypot(a, b) - (em ? 120 : 0)]); }
  return l.sort((u, w) => u[2] - w[2]);
}
// desenho das ruas, quando existir
function planta(m, P, d, lugares) {
  const xz = l => l.map(([a, b]) => [a, -b]).filter(p => p.every(Number.isFinite));
  for (const c of d.chao || []) { const p = xz(c); if (p.length > 2) m.prisma(p, 0, H0, '#223037', '#2f434d', false); }
  for (const { larg = 8, pts = [] } of d.ruas || []) { const p = xz(pts), y = H0 + .12, w = larg / 2; p.forEach(([a, b], i) => { m.cil(a, H0, b, w, w, .12, 14, '#47575f'); if (!i) return; const [u, v] = p[i - 1], k = hypot(a - u, b - v) || 1, nx = (-(b - v) / k) * w, nz = ((a - u) / k) * w; m.quad([u + nx, y, v + nz], [a + nx, y, b + nz], [a - nx, y, b - nz], [u - nx, y, v - nz], '#47575f'); }); }
  for (const { at, base = [], alt = 8 } of d.predios || []) { const p = xz(base), c = at && [at[0], -at[1]]; if (p.length < 3 || lugares.some(y => dentro(p, y.x, y.z) || (c && hypot(c[0] - y.x, c[1] - y.z) < 10))) continue; P.aqui(0, H0, 0, 0, () => P.prisma(p, 0, alt, '#5a6b73', '#6b7d85')); }
}

/* ---------- mapa ---------- */
const FOV = .5, GIRO = -.5;
let lembra = null; // a mesma vista ao voltar da página de um lugar
const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// el: onde entra. lugares: [{slug,name,type,lat,lng,n,valor,peso}]. ficha(slug): html do cartão. txt: textos dos botões.
export function mapa3d(el, { lugares, ficha, txt, falhou }) {
  const v = document.createElement('div'); v.className = 'm3-v';
  v.innerHTML = `<canvas></canvas><div class="m3-r"></div><div class="m3-c" hidden></div><p class="m3-d" hidden></p><div class="m3-b">${[['mais', 'M12 5v14M5 12h14'], ['menos', 'M5 12h14'], ['centro', 'M12 2l4.5 10h-9z"/><path d="M12 22l-4.5-10h9z'], ['cheia', 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5']].map(([k, d]) => `<button data-b="${k}" aria-label="${txt[k]}" title="${txt[k]}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`).join('')}</div>`;
  const tela = v.firstChild, [, rot, cart, dica, bts] = v.children;
  let gl, fimRestos = [];
  try { gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) return null; } catch { return null; }

  const prog = {}, LS = lugares.map(y => ({ ...y, x: y.lng, z: -y.lat, y: BAIRROS.some(b => b[1]({ x: y.lng, z: -y.lat })) ? H0 : 0, fora: false })), por = Object.fromEntries(LS.map(y => [y.slug, y]));
  const tampao = (d, tipo = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, d, gl.STATIC_DRAW); return b; };
  const sobe = m => {
    const n = m.v.length / 10, b = new ArrayBuffer(n * 28), f = new Float32Array(b), c = new Uint8Array(b); for (let i = 0; i < n; i++) { for (let k = 0; k < 6; k++) f[i * 7 + k] = m.v[i * 10 + k]; for (let k = 0; k < 4; k++) c[i * 28 + 24 + k] = m.v[i * 10 + 6 + k]; }
    const o = { n, na: m.a.length / 6, vao: gl.createVertexArray() }; gl.bindVertexArray(o.vao); tampao(f); for (const [i, k, t, z, q] of [[0, 3, gl.FLOAT, false, 0], [1, 3, gl.FLOAT, false, 12], [2, 4, gl.UNSIGNED_BYTE, true, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, t, z, 28, q); }
    if (o.na) { o.va = gl.createVertexArray(); gl.bindVertexArray(o.va); tampao(new Float32Array(m.a)); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); gl.vertexAttribDivisor(i, 1); } }
    return o;
  };
  const fitas = (o, l, atlas) => { const f = []; for (const s of l) { const g = atlas.g[s.txt]; if (!g || !s.alt) continue; const w = (s.alt * g.k) / 2, h = s.alt / 2 / g.cheio, c = rgb(s.cr).map(x => x / 255), q = (a, b) => [...[0, 1, 2].map(i => s.c[i] + s.d[i] * a * w + s.u[i] * b * h), a < 0 ? g.u0 : g.u1, b < 0 ? g.v1 : g.v0, ...c, s.br]; f.push(...q(-1, -1), ...q(1, -1), ...q(1, 1), ...q(-1, -1), ...q(1, 1), ...q(-1, 1)); }
    o.nl = f.length / 9; if (!o.nl) return; o.vl = gl.createVertexArray(); gl.bindVertexArray(o.vl); tampao(new Float32Array(f)); for (const [i, k, p] of [[0, 3, 0], [1, 2, 12], [2, 4, 20]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 36, p); } };

  let chao, blocos = null, atlas, TS, SM, piso, quadrado, rota = null, nRota = 0, nomes;
  const monta = () => {
    for (const k in GLSL) { const p = gl.createProgram(); GLSL[k].forEach((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, CAB + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + ': ' + gl.getProgramInfoLog(p)); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } prog[k] = { p, u }; }
    const ms = LS.map(y => { const m = new Malha(), [l, p, h] = (PREDIO[y.type] || OUTRO)(m, y.slug); Object.assign(y, { l, p, h, pts: pontas(m.v) }); return m; });
    // vizinhos colados não crescem a ponto de um entrar no outro
    for (const y of LS) y.teto = min(9, ...LS.filter(w => w !== y).map(w => max((2 * abs(y.x - w.x)) / (y.l + w.l), (2 * abs(y.z - w.z)) / (y.p + w.p)) * .985));
    nomes = BAIRROS.map(([txt]) => ({ txt, m: [{ txt, c: [0, 0, 0], d: [1, 0, 0], u: [0, 0, -1], alt: ALT, cr: '#9fb0b6', br: 1 }] }));
    // letras num quadro só
    const pal = [...new Set([...ms.flatMap(m => m.s), ...nomes.flatMap(n => n.m)].map(s => s.txt))], cv = document.createElement('canvas'), cx = cv.getContext('2d'); cv.width = cv.height = 1024; cx.fillStyle = '#fff'; cx.textBaseline = 'alphabetic'; const g = {}; let px = 8, py = 8;
    for (const s of pal) { const bairro = BAIRROS.some(b => b[0] === s), T = 92; cx.font = `${bairro ? 600 : 700} ${T}px Bahnschrift,"DIN Alternate","Roboto Condensed","Arial Narrow",sans-serif`; const w = Math.ceil(cx.measureText(s).width) + 12, h = T * 1.16; if (px + w > 1016) { px = 8; py += h + 10; } cx.fillText(s, px + 6, py + T * .9); g[s] = { u0: px / 1024, u1: (px + w) / 1024, v0: py / 1024, v1: (py + h) / 1024, k: w / (T * .72), cheio: .72 / 1.16 }; px += w + 12; }
    atlas = { g, t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, atlas.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    LS.forEach((y, i) => { y.o = sobe(ms[i]); fitas(y.o, ms[i].s, atlas); }); for (const n of nomes) { n.o = {}; fitas(n.o, n.m, atlas); n.larg = g[n.txt].k * ALT; }
    const m = new Malha(), ct = placas(m, LS); chao = sobe(m); nomes.forEach((n, i) => { n.onde = [false, true].map(pe => vagas(ct[i], ct.flat(), n.larg, pe)); });
    piso = gl.createVertexArray(); gl.bindVertexArray(piso); tampao(new Float32Array([-4e3, 0, 4e3, 4e3, 0, 4e3, -4e3, 0, -4e3, 4e3, 0, -4e3])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    quadrado = gl.createVertexArray(); gl.bindVertexArray(quadrado); tampao(new Float32Array([-1, 1, 1, 1, -1, -1, 1, -1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    SM = 2048; TS = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, TS); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q);
    TS.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, TS.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, TS, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  const solta = () => { fimRestos.forEach(f => f()); fimRestos = []; gl.getExtension('WEBGL_lose_context')?.loseContext(); v.remove(); };
  try { monta(); } catch (er) { console.warn(er); solta(); return null; }
  el.prepend(v);

  /* câmera */
  let L = 0, A = 0, dpr = 1, cam = { x: 0, z: -150, d: 1500, g: GIRO, i: .62 }, VP, IV, olho, pxu = 1, longe = 2600, voo = null, pedido = 0, avista = true, morto = false;
  let alvo = null, sob = null, foco = null, plano = [], primeira = true;
  const incl = () => (L < 700 ? 1.02 : .62); // em pé no celular, olha mais de cima
  const base = c => { const f = [sin(c.g) * cos(c.i), sin(c.i), cos(c.g) * cos(c.i)]; return [c.x + f[0] * c.d, H0 + f[1] * c.d, c.z + f[2] * c.d]; };
  const lente = c => {
    const o = base(c), t = tan(FOV / 2), n = c.d * .12, f = c.d * 7 + 1500, as = L / A, pr = new Float32Array([1 / (t * as), 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]), V = olha(o, [c.x, H0, c.z], c.i > 1.55 ? [-sin(c.g), 0, -cos(c.g)] : [0, 1, 0]);
    return { o, V, VP: vezes(pr, V), t, as };
  };
  const naTela = (m, x, y, z) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * L, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * A, w]; };
  const raio = (c, px, py) => { const { o, V, t, as } = lente(c), a = (px / L * 2 - 1) * t * as, b = (1 - py / A * 2) * t; return [o, norma([V[0] * a + V[1] * b - V[2], V[4] * a + V[5] * b - V[6], V[8] * a + V[9] * b - V[10]])]; };
  const noChao = (c, px, py) => { const [o, d] = raio(c, px, py), k = d[1] < -.02 ? (H0 - o[1]) / d[1] : 1e9; return k < c.d * 6 ? [o[0] + d[0] * k, o[2] + d[2] * k] : null; };
  const LIM = [min(...LS.map(y => y.x)), max(...LS.map(y => y.x)), min(...LS.map(y => y.z)), max(...LS.map(y => y.z))];
  const prende = c => { c.d = entre(c.d, 95, longe); c.i = entre(c.i, .36, 1.5); c.x = entre(c.x, LIM[0] - 60, LIM[1] + 60); c.z = entre(c.z, LIM[2] - 60, LIM[3] + 60); return c; };
  const escala = (y, d = cam.d) => { const u = A / 2 / tan(FOV / 2) / d; return min(y.teto, L < 700 ? 9 : (y.type === 'hotel' ? 54 : 72) / y.h, entre((L < 700 ? 30 : 40) / (20 * u), 1.35, L < 700 ? 2.6 : 2)); };
  const folga = () => { const q = v.getBoundingClientRect(), r = { e: 24, d: L < 700 ? 24 : 70, c: 46, b: 42 }, p = el.querySelector('.plano')?.getBoundingClientRect(); if (p && p.width && p.right < q.left + L * .5 && p.top < q.bottom && p.bottom > q.top) r.e = p.right - q.left + 20; return r; };
  // vista que mostra todos os lugares pedidos dentro da área livre
  const enquadra = (l, g = cam.g, i = cam.i) => {
    const c = { x: 0, z: 0, d: 1400, g, i }, f = folga(); c.x = l.reduce((s, y) => s + y.x, 0) / l.length; c.z = l.reduce((s, y) => s + y.z, 0) / l.length;
    for (let n = 0; n < 24; n++) {
      const m = lente(c).VP, p = l.flatMap(y => { const s = escala(y, c.d); return [naTela(m, y.x - y.l * s / 2, y.y, y.z), naTela(m, y.x + y.l * s / 2, y.y, y.z), naTela(m, y.x, y.y + y.h * s, y.z), naTela(m, y.x, y.y, y.z + y.p * s / 2), naTela(m, y.x + 45 * sin(g), y.y, y.z + 45 * cos(g))]; }), [a, b, e, h] = [min(...p.map(q => q[0])), max(...p.map(q => q[0])), min(...p.map(q => q[1])), max(...p.map(q => q[1]))];
      const k = max((b - a) / (L - f.e - f.d), (h - e) / (A - f.c - f.b)), de = noChao(c, (a + b) / 2, (e + h) / 2), para = noChao(c, (f.e + L - f.d) / 2, (f.c + A - f.b) / 2); if (de && para) { c.x += de[0] - para[0]; c.z += de[1] - para[1]; } c.d = entre(c.d * (1 + (k - 1) * .8), 95, 6e3);
    }
    return c;
  };
  const voa = (c, ms = 420) => { if (calmo() || !avista || !ms) { cam = c; voo = null; return pede(); } let g = (c.g - cam.g) % (2 * PI); if (g > PI) g -= 2 * PI; if (g < -PI) g += 2 * PI; voo = { de: { ...cam }, para: { ...c, g: cam.g + g }, t0: performance.now(), ms }; pede(); };
  const aproxima = (k, px = L / 2, py = A / 2, leve) => { const c = { ...(voo?.para || cam) }, a = noChao(c, px, py); c.d = entre(c.d * k, 95, longe); const b = noChao(c, px, py); if (a && b) { c.x += a[0] - b[0]; c.z += a[1] - b[1]; } prende(c); if (leve) { cam = c; voo = null; pede(); } else voa(c, 220); };

  /* nomes por cima: nunca um sobre o outro; quem vale mais escolhe primeiro */
  for (const y of LS) { const a = document.createElement('a'); a.className = 'm3-n'; a.href = '#heists/' + y.slug; a.draggable = false; a.dataset.k = y.slug; a.append(Object.assign(document.createElement('i'), { className: 'n' }), Object.assign(document.createElement('span'), { textContent: y.name }), Object.assign(document.createElement('b'), { className: 'n', textContent: y.valor })); a.setAttribute('aria-label', `${y.name} · ${y.valor}`); y.a = a; rot.append(a); }
  const mede = () => { for (const k of [1, 2, 3]) { LS.forEach(y => { y.a.dataset.m = k; }); LS.forEach(y => { (y.w ||= [0])[k] = y.a.offsetWidth; y.ah = y.a.offsetHeight; }); } };
  const numera = () => LS.forEach(y => { const i = plano.indexOf(y.slug); y.a.firstChild.textContent = plano.length ? (i < 0 ? '' : i + 1) : y.n; y.a.classList.toggle('vai', i >= 0); });
  const apagado = y => y.fora || (plano.length > 0 && !plano.includes(y.slug) && y.slug !== alvo && y.slug !== sob && y.slug !== foco);
  const poeNomes = () => {
    const ocup = [], q = v.getBoundingClientRect(); for (const o of [bts, cart, el.querySelector('.plano')]) { const r = o && !o.hidden && o.getBoundingClientRect(); if (r && r.width && r.top < q.bottom && r.bottom > q.top) ocup.push([r.left - q.left, r.top - q.top, r.right - q.left, r.bottom - q.top]); }
    const bate = r => ocup.some(o => r[0] < o[2] + 3 && r[2] > o[0] - 3 && r[1] < o[3] + 3 && r[3] > o[1] - 3), pri = y => (y.slug === foco ? 4 : y.slug === alvo ? 3 : y.slug === sob ? 2 : plano.includes(y.slug) ? 1 : 0);
    for (const y of LS) { const s = y.s, c = y.pts.map(p => naTela(VP, y.x + p[0] * s, y.y + p[1] * s, y.z + p[2] * s)); y.q = c.some(p => p[2] < 1) ? [-1e6, -1e6, -1e6, -1e6] : [min(...c.map(p => p[0])), min(...c.map(p => p[1])), max(...c.map(p => p[0])), max(...c.map(p => p[1]))]; }
    const cobre = (y, r) => LS.reduce((a, w) => a + (w === y ? .3 : 1) * max(0, min(r[2], w.q[2]) - max(r[0], w.q[0])) * max(0, min(r[3], w.q[3]) - max(r[1], w.q[1])), 0);
    const tapa = (y, r) => LS.some(w => w !== y && !w.fora && r[0] < w.q[2] - 3 && r[2] > w.q[0] + 3 && r[1] < w.q[3] - 3 && r[3] > w.q[1] + 3);
    const l = [...LS].sort((a, b) => pri(b) - pri(a) || a.n - b.n), cabe = [];
    for (const y of l) {
      const s = y.s, t = naTela(VP, y.x, y.y + y.h * s, y.z), b = naTela(VP, y.x, y.y, y.z + y.p * s / 2); y.m = 0; y.r = null;
      if (t[2] < 1 || t[0] < -4 || t[0] > L + 4 || b[1] < 0 || t[1] > A + 4) continue;
      if (apagado(y)) continue;
      const h = y.ah, cima = max(4, y.q[1] - h - 2), meio = (y.q[1] + y.q[3] - h) / 2, tenta = (m, livre) => { const w = y.w[m]; let pouco = 1e9; for (const [x0, yy] of [[t[0] - w / 2, cima], [b[0] - w / 2, b[1] + 5], [y.q[2] + 3, meio], [y.q[0] - w - 3, meio], ...(livre ? [[y.q[0] - w / 2, cima], [y.q[2] - w / 2, cima], [y.q[0] - w / 2, b[1]], [y.q[2] - w / 2, b[1]]] : [])]) { const x = entre(x0, 4, L - w - 4), r = [x, yy, x + w, yy + h]; if (yy < 2 || yy + h > A - 2 || bate(r) || (!livre && (tapa(y, r) || (x !== x0 && yy === meio && r[0] < y.q[2] - 3 && r[2] > y.q[0] + 3)))) continue; const c = livre ? cobre(y, r) : 0; if (c >= pouco || c > w * h * .5) continue; pouco = c; y.m = m; y.r = r; if (!livre) return true; } return y.m > 0; };
      tenta(2) || tenta(1) || tenta(1, true);
      if (!y.m && pri(y) > 1) { const w = y.w[2], x = entre(t[0] - w / 2, 4, L - w - 4), yy = entre(t[1] - y.ah - 5, 4, A - y.ah - 4); y.m = 2; y.r = [x, yy, x + w, yy + y.ah]; }
      if (y.m) { ocup.push(y.r); if (y.m === 2) cabe.push(y); }
    }
    // sobrou lugar: mostra o valor também
    for (const y of cabe) { const i = ocup.indexOf(y.r), w = y.w[3], d = w - y.w[2], x = entre(y.r[0] - (y.r[0] > y.q[2] ? 0 : y.r[2] < y.q[0] ? d : d / 2), 4, L - w - 4), r = [x, y.r[1], x + w, y.r[3]]; ocup[i] = [-9, -9, -9, -9]; if (bate(r) || tapa(y, r)) ocup[i] = y.r; else { ocup[i] = y.r = r; y.m = 3; } }
    for (const y of LS) { const d = y.a.dataset; if (d.m !== String(y.m)) d.m = y.m; if (y.r) y.a.style.transform = `translate(${y.r[0].toFixed(1)}px,${y.r[1].toFixed(1)}px)`; y.a.classList.toggle('on', y.slug === alvo || y.slug === sob); y.a.classList.toggle('fraco', apagado(y)); }
    const qt = Math.round(cam.g / (PI / 2)), co = Math.round(cos(qt * PI / 2)), se = Math.round(sin(qt * PI / 2)); // o nome do bairro acompanha o giro, de quarto em quarto
    for (let i = 1; i < plano.length; i++) { const a = por[plano[i - 1]], b = por[plano[i]]; for (let k = 0; k <= 30; k++) { const p = naTela(VP, a.x + (b.x - a.x) * k / 30, H0, a.z + (b.z - a.z) * k / 30); if (p[2] > 1) ocup.push([p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4]); } }
    for (const n of nomes) { n.k = min(1, 42 / (ALT * pxu)); const serve = ([x, z]) => [-6, -4, -2, 0, 2, 4, 6].every(i => { const p = naTela(VP, x + (i / 12) * n.larg * n.k * co, H0, z - (i / 12) * n.larg * n.k * se), fora = o => p[0] < o[0] - 10 || p[0] > o[2] + 10 || p[1] < o[1] - 14 || p[1] > o[3] + 14; return p[0] > 8 && p[0] < L - 8 && p[1] > 14 && p[1] < A - 14 && ocup.every(fora) && LS.every(y => fora(y.q)); }), cabe = n.op && n.pe === se * se && serve([n.x, n.z]) ? [n.x, n.z] : n.onde[se * se].find(serve); n.op = cabe ? .85 : 0; n.pe = se * se; n.co = co; n.se = se; if (cabe) [n.x, n.z] = cabe; }
  };

  /* desenho */
  const FUNDO = [20 / 255, 22 / 255, 22 / 255], APAGA = [.035, .055, .065], QUASE = [.055, .075, .085];
  const usa = k => { gl.useProgram(prog[k].p); return prog[k].u; };
  const desenha = agora => {
    pedido = 0; if (morto || !L) return; if (!avista) return;
    if (voo) { const k = min(1, (agora - voo.t0) / voo.ms), e = 1 - (1 - k) ** 3, { de, para } = voo; for (const q of ['x', 'z', 'g', 'i']) cam[q] = de[q] + (para[q] - de[q]) * e; cam.d = de.d * (para.d / de.d) ** e; if (k >= 1) voo = null; else pede(); }
    lembra = { ...cam }; ({ VP, o: olho } = lente(cam)); pxu = A / 2 / tan(FOV / 2) / cam.d;
    for (const y of LS) y.s = escala(y);
    poeNomes(); bts.children[2].firstChild.style.transform = `rotate(${(cam.g * 180) / PI}deg)`;

    // luz: cobre só o que aparece
    const cantos = [[0, 0], [L, 0], [0, A], [L, A]].map(([a, b]) => noChao(cam, a, b) || [cam.x + (a ? 1 : -1) * 900, cam.z - 900]).map(([a, b]) => [entre(a, LIM[0] - 90, LIM[1] + 90), entre(b, LIM[2] - 90, LIM[3] + 90)]), cx = (min(...cantos.map(c => c[0])) + max(...cantos.map(c => c[0]))) / 2, cz = (min(...cantos.map(c => c[1])) + max(...cantos.map(c => c[1]))) / 2, R0 = max(...cantos.map(c => hypot(c[0] - cx, c[1] - cz))) + 70, R = 1.15 ** Math.ceil(Math.log(R0) / Math.log(1.15)), tx = (2 * R) / SM;
    const LV = olha([LUZ[0], LUZ[1], LUZ[2]], [0, 0, 0], [0, 1, 0]), q = naLuz(LV, cx, 0, cz), or = new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 1400, 0, -Math.round(q[0] / tx) * tx / R, -Math.round(q[1] / tx) * tx / R, q[2] / 1400, 1]), LM = vezes(or, LV);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, TS.fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    let u = usa('prof'); gl.uniformMatrix4fv(u.VP, false, LM); for (const y of LS) { gl.uniform4f(u.M, y.x, y.y, y.z, y.s); gl.bindVertexArray(y.o.vao); gl.drawArrays(gl.TRIANGLES, 0, y.o.n); } if (blocos) { gl.uniform4f(u.M, 0, 0, 0, 1); gl.bindVertexArray(blocos.vao); gl.drawArrays(gl.TRIANGLES, 0, blocos.n); } gl.disable(gl.POLYGON_OFFSET_FILL);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(...FUNDO, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TS);
    const sombra = w => { gl.uniform1i(w.S, 0); gl.uniformMatrix4fv(w.LM, false, LM); gl.uniform2f(w.tx, 1.1 / SM, tx * 1.6); gl.uniformMatrix4fv(w.VP, false, VP); };
    u = usa('chao'); sombra(u); gl.uniform3f(u.fundo, ...FUNDO); gl.bindVertexArray(piso); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.CULL_FACE); u = usa('solido'); sombra(u); gl.uniform3f(u.L, ...LUZ); gl.uniform4f(u.M, 0, 0, 0, 1); gl.uniform4f(u.D, 0, 0, 0, 0); gl.uniform1f(u.claro, 1); gl.bindVertexArray(chao.vao); gl.drawArrays(gl.TRIANGLES, 0, chao.n); if (blocos) { gl.bindVertexArray(blocos.vao); gl.drawArrays(gl.TRIANGLES, 0, blocos.n); }

    // no chão: sombra de contato, destaque, rota e nome do bairro
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); u = usa('mancha'); gl.uniformMatrix4fv(u.VP, false, VP); gl.bindVertexArray(quadrado); gl.uniform1f(u.anel, 0);
    for (const y of LS) { gl.uniform4f(u.M, y.x, y.y + .12, y.z, 1); gl.uniform3f(u.T, y.l * y.s / 2, y.p * y.s / 2, 7 * y.s); gl.uniform4f(u.cor, 0, .01, .015, .5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    for (const y of LS) { const on = y.slug === alvo || y.slug === foco, w = y.slug === sob; if (!on && !w) continue; gl.uniform4f(u.M, y.x, y.y + .2, y.z, 1); gl.uniform3f(u.T, y.l * y.s / 2, y.p * y.s / 2, 9 * y.s); gl.uniform1f(u.anel, 1.1 / pxu); gl.uniform4f(u.cor, .957, .835, .188, on ? .95 : .5); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (nRota) { u = usa('linha'); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform4f(u.M, 0, 0, 0, 1); gl.uniform2f(u.tela, L, A); gl.uniform1f(u.esp, 4.4); gl.uniform1f(u.trac, 0); gl.uniform4f(u.cor, .05, .05, .04, .7); gl.bindVertexArray(rota.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nRota); gl.uniform1f(u.esp, 2.6); gl.uniform1f(u.trac, 20 / pxu); gl.uniform4f(u.cor, .957, .835, .188, 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nRota); }
    u = usa('letra'); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform1i(u.A, 0); gl.bindTexture(gl.TEXTURE_2D, atlas.t); gl.uniform4f(u.D, 0, 0, 0, 0);
    for (const n of nomes) { if (!n.op) continue; gl.uniform1f(u.op, n.op); const r = VP.slice(); for (let i = 0; i < 4; i++) { r[i] = n.co * VP[i] - n.se * VP[8 + i]; r[8 + i] = n.se * VP[i] + n.co * VP[8 + i]; } gl.uniformMatrix4fv(u.VP, false, r); gl.uniform4f(u.M, n.co * n.x - n.se * n.z, H0 + .3, n.se * n.x + n.co * n.z, n.k); gl.bindVertexArray(n.o.vl); gl.drawArrays(gl.TRIANGLES, 0, n.o.nl); gl.uniformMatrix4fv(u.VP, false, VP); }

    // prédios
    gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.bindTexture(gl.TEXTURE_2D, TS); u = usa('solido'); sombra(u); gl.uniform3f(u.L, ...LUZ);
    const some = y => (y.fora ? .86 : apagado(y) ? .62 : 0), D = y => [...(y.fora ? APAGA : QUASE), some(y)];
    for (const y of LS) { gl.uniform4f(u.M, y.x, y.y, y.z, y.s); gl.uniform4f(u.D, ...D(y)); gl.uniform1f(u.claro, y.slug === sob || y.slug === alvo ? 1.1 : 1); gl.bindVertexArray(y.o.vao); gl.drawArrays(gl.TRIANGLES, 0, y.o.n); }
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.depthMask(false); u = usa('linha'); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform2f(u.tela, L, A); gl.uniform1f(u.trac, 0);
    for (const y of LS) { const on = y.slug === alvo || y.slug === sob || y.slug === foco, k = y.s * pxu; gl.uniform1f(u.esp, on ? 1 : .62); on ? gl.uniform4f(u.cor, .957, .835, .188, entre(k / 3, .3, .95)) : gl.uniform4f(u.cor, .03, .05, .06, (some(y) ? .25 : .62) * entre(k / 2.2, .35, 1)); gl.uniform4f(u.M, y.x, y.y, y.z, y.s); gl.bindVertexArray(y.o.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, y.o.na); }
    if (blocos?.na) { gl.uniform1f(u.esp, .55); gl.uniform4f(u.cor, .03, .05, .06, .5); gl.uniform4f(u.M, 0, 0, 0, 1); gl.bindVertexArray(blocos.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, blocos.na); }
    gl.enable(gl.CULL_FACE); u = usa('letra'); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform1f(u.op, 1); gl.bindTexture(gl.TEXTURE_2D, atlas.t); for (const y of LS) { if (!y.o.nl) continue; gl.uniform4f(u.M, y.x, y.y, y.z, y.s); gl.uniform4f(u.D, .2, .26, .29, some(y)); gl.bindVertexArray(y.o.vl); gl.drawArrays(gl.TRIANGLES, 0, y.o.nl); }
    gl.depthMask(true); gl.bindVertexArray(null);
  };
  const naLuz = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z];
  function pede() { if (!pedido && !morto && avista) pedido = requestAnimationFrame(desenha); }

  /* clique: raio contra a caixa de cada prédio */
  const pega = (px, py) => {
    const [o, d] = raio(cam, px, py); let r = null, perto = 1e9;
    for (const y of LS) { const s = y.s || 1, a = [y.x - y.l * s / 2, y.y, y.z - y.p * s / 2], b = [y.x + y.l * s / 2, y.y + y.h * s, y.z + y.p * s / 2]; let t0 = 0, t1 = 1e9; for (let i = 0; i < 3; i++) { const u = (a[i] - o[i]) / d[i], w = (b[i] - o[i]) / d[i]; t0 = max(t0, min(u, w)); t1 = min(t1, max(u, w)); } if (t0 < t1 && t0 < perto) { perto = t0; r = y.slug; } }
    return r;
  };
  const enche = () => { cart.innerHTML = `<button class="m3-x" aria-label="${txt.fecha}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${ficha(alvo)}`; };
  const abre = (k, teclado) => {
    alvo = k && por[k] ? k : null; cart.hidden = !alvo; if (!alvo) { cart.innerHTML = ''; return pede(); }
    enche(); if (teclado) cart.querySelector('a')?.focus({ preventScroll: true });
    mostra(k); pede();
  };
  // traz para a área livre o lugar que ficou fora ou atrás do cartão
  const mostra = k => {
    const y = por[k], c = { ...(voo?.para || cam) }, p = naTela(lente(c).VP, y.x, y.y + y.h * escala(y, c.d) / 2, y.z), q = v.getBoundingClientRect(), r = !cart.hidden && cart.getBoundingClientRect(), f = folga(); let d = L - f.d, b = A - f.b; if (r && r.width) { if (r.width > L * .7) b = r.top - q.top; else d = r.left - q.left; }
    const m = L < 700 ? 30 : 70, x = entre(p[0], f.e + m, max(f.e + m, d - m)), yy = entre(p[1], f.c + 30, max(f.c + 30, b - 30)); if (abs(x - p[0]) < 1 && abs(yy - p[1]) < 1) return; const de = noChao(c, p[0], p[1]), para = noChao(c, x, yy); if (de && para) { c.x += de[0] - para[0]; c.z += de[1] - para[1]; voa(prende(c), 320); }
  };

  /* mouse, toque e teclado */
  let ativo = false, gesto = null, tDica = 0; const dedos = new Map();
  const xy = ev => { const q = v.getBoundingClientRect(); return [ev.clientX - q.left, ev.clientY - q.top]; }, cheia = () => document.fullscreenElement === el || el.classList.contains('cheia');
  const par = () => { const [a, b] = [...dedos.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: hypot(a[0] - b[0], a[1] - b[1]) || 1, g: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  const arrasta = (c, de, para) => { const a = noChao(c, ...de), b = noChao(c, ...para); if (a && b) { const k = min(1, (c.d * .25) / (hypot(a[0] - b[0], a[1] - b[1]) || 1)); c.x += (a[0] - b[0]) * k; c.z += (a[1] - b[1]) * k; } };
  v.addEventListener('pointerdown', ev => { if (ev.target.closest('.m3-b,.m3-c')) return; ativo = true; voo = null; const p = xy(ev); dedos.set(ev.pointerId, p); if (dedos.size === 1) gesto = { de: p, ult: p, gira: ev.button > 0 || ev.shiftKey, andou: false, k: ev.target.closest('.m3-n')?.dataset.k, limpo: ev.button === 0 && !ev.ctrlKey && !ev.metaKey }; else if (dedos.size === 2 && gesto) { gesto.andou = true; gesto.par = par(); } });
  v.addEventListener('pointermove', ev => {
    const p = xy(ev);
    if (!dedos.has(ev.pointerId) || !gesto) { if (ev.pointerType === 'touch') return; const k = ev.target.closest('.m3-b,.m3-c') ? null : ev.target.closest('.m3-n')?.dataset.k || pega(...p); if (k !== sob) { sob = k; v.classList.toggle('mao', !!k); pede(); } return; }
    dedos.set(ev.pointerId, p); if (!gesto.andou && hypot(p[0] - gesto.de[0], p[1] - gesto.de[1]) < 5) return; if (!gesto.andou) { gesto.andou = true; v.classList.add('pega'); } if (!v.hasPointerCapture(ev.pointerId)) v.setPointerCapture(ev.pointerId);
    const c = { ...cam }; if (dedos.size === 2 && gesto.par) { const a = gesto.par, b = par(); arrasta(c, [a.x, a.y], [b.x, b.y]); const u = noChao(c, b.x, b.y); c.d = entre((c.d * a.d) / b.d, 95, longe); let g = b.g - a.g; if (g > PI) g -= 2 * PI; if (g < -PI) g += 2 * PI; c.g += g; const w = noChao(c, b.x, b.y); if (u && w) { c.x += u[0] - w[0]; c.z += u[1] - w[1]; } gesto.par = b; }
    else if (dedos.size === 1) { if (gesto.gira) { c.g -= (p[0] - gesto.ult[0]) * .006; c.i += (p[1] - gesto.ult[1]) * .005; } else arrasta(c, gesto.ult, p); } gesto.ult = p; cam = prende(c); pede();
  });
  const larga = ev => { if (!dedos.delete(ev.pointerId)) return; if (dedos.size) { gesto.par = null; gesto.ult = [...dedos.values()][0]; return; } const g = gesto; gesto = null; v.classList.remove('pega'); if (ev.type === 'pointerup' && g && !g.andou && g.limpo) { const k = g.k || pega(...g.de); if (k || alvo) abre(k === alvo ? null : k); } };
  v.addEventListener('pointerup', larga); v.addEventListener('pointercancel', larga);
  v.addEventListener('pointerleave', ev => { if (ev.pointerType !== 'touch') { ativo = false; if (sob) { sob = null; pede(); } } });
  v.addEventListener('contextmenu', ev => { if (!ev.target.closest('.m3-c')) ev.preventDefault(); }); v.addEventListener('dragstart', ev => ev.preventDefault());
  v.addEventListener('wheel', ev => {
    if (ev.target.closest('.m3-c') && !ev.ctrlKey) return; if (!ativo && !ev.ctrlKey && !cheia()) { dica.textContent = txt.roda; dica.hidden = false; clearTimeout(tDica); tDica = setTimeout(() => { dica.hidden = true; }, 1300); return; }
    ev.preventDefault(); dica.hidden = true; aproxima(Math.exp(entre(ev.deltaY * (ev.deltaMode ? 30 : 1) * (ev.ctrlKey && abs(ev.deltaY) < 40 ? .01 : .0017), -.5, .5)), ...xy(ev), true);
  }, { passive: false });
  v.addEventListener('click', ev => {
    const b = ev.target.closest('[data-b]')?.dataset.b; if (b === 'mais') aproxima(.62); if (b === 'menos') aproxima(1.6); if (b === 'centro') voa(enquadra(plano.length ? plano.map(k => por[k]) : LS, GIRO, incl()));
    if (b === 'cheia') { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => el.classList.toggle('cheia')); else el.classList.toggle('cheia'); }
    if (ev.target.closest('.m3-x')) { const k = alvo; abre(null); por[k]?.a.focus({ preventScroll: true }); }
    const n = ev.target.closest('.m3-n'); if (n && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey) { ev.preventDefault(); if (!ev.detail) abre(n.dataset.k, true); }
  });
  v.addEventListener('focusin', ev => { const n = ev.target.closest('.m3-n'); foco = n?.matches(':focus-visible') ? n.dataset.k : null; if (foco) mostra(foco); pede(); }); v.addEventListener('focusout', () => { if (foco) { foco = null; pede(); } });
  v.addEventListener('keydown', ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === '+' || ev.key === '=') aproxima(.7); else if (ev.key === '-') aproxima(1.43); else if (/^Arrow/.test(ev.key) && !ev.target.closest('.m3-c')) { const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], c = { ...(voo?.para || cam) }; if (ev.shiftKey) { c.g += s[0] * .3; c.i -= s[1] * .15; } else { const k = c.d * .14; c.x += (s[0] * cos(c.g) + s[1] * sin(c.g)) * k; c.z += (-s[0] * sin(c.g) + s[1] * cos(c.g)) * k; } voa(prende(c), 180); } else return; ev.preventDefault();
  });

  /* tamanho, sair da tela, sair da página */
  const ajusta = () => {
    const l = v.clientWidth, a = v.clientHeight; if (!v.isConnected) return fim(); if (!l || !a) return; const d = min(2, devicePixelRatio || 1); if (l === L && a === A && d === dpr) return; L = l; A = a; dpr = d; tela.width = Math.round(L * d); tela.height = Math.round(A * d); mede();
    const c = enquadra(LS, GIRO, incl()); longe = c.d * 1.35; if (primeira) { primeira = false; cam = prende(lembra ? { ...lembra } : plano.length ? enquadra(plano.map(k => por[k]), GIRO, incl()) : c); } else prende(cam); cancelAnimationFrame(pedido); pedido = 0; desenha(performance.now());
  };
  const RO = new ResizeObserver(ajusta), IO = new IntersectionObserver(l => { avista = l.at(-1).isIntersecting; el.classList.toggle('longe3', !avista); if (avista) pede(); });
  const perdeu = ev => { ev.preventDefault(); fim(); falhou?.(); }, tecla = ev => { if (ev.key !== 'Escape' || ev.target.closest?.('input,select')) return; if (alvo) { const k = alvo, f = v.contains(document.activeElement); abre(null); if (f) por[k].a.focus({ preventScroll: true }); } else el.classList.remove('cheia'); };
  tela.addEventListener('webglcontextlost', perdeu); addEventListener('keydown', tecla); fimRestos.push(() => { RO.disconnect(); IO.disconnect(); tela.removeEventListener('webglcontextlost', perdeu); removeEventListener('keydown', tecla); cancelAnimationFrame(pedido); clearTimeout(tDica); el.classList.remove('cheia', 'longe3'); });
  function fim() { if (morto) return; morto = true; solta(); }
  const caminho = () => { const p = plano.map(k => por[k]), f = []; for (let i = 1; i < p.length; i++) f.push(p[i - 1].x, H0 + .5, p[i - 1].z, p[i].x, H0 + .5, p[i].z); nRota = f.length / 6; if (!rota) { rota = { vao: gl.createVertexArray() }; gl.bindVertexArray(rota.vao); rota.b = tampao(new Float32Array(6)); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); gl.vertexAttribDivisor(i, 1); } } gl.bindBuffer(gl.ARRAY_BUFFER, rota.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f), gl.DYNAMIC_DRAW); };
  numera(); RO.observe(v); IO.observe(v); document.fonts?.ready.then(() => { if (!morto && L) { mede(); pede(); } });
  if (CIDADE) fetch('data/cidade.json').then(r => r.json()).then(d => { if (morto) return; const m = new Malha(), P = new Malha(); planta(m, P, d, LS); if (m.v.length) chao = sobe(m); if (P.v.length) blocos = sobe(P); pede(); }).catch(() => {});
  return {
    fim,
    filtra(s) { for (const y of LS) y.fora = !s.has(y.slug); if (alvo && por[alvo].fora) abre(null); pede(); },
    plano(l) { plano = l.filter(k => por[k]); caminho(); numera(); if (L) mede(); if (alvo) { const f = cart.contains(document.activeElement); enche(); if (f) cart.querySelector('[data-plano]')?.focus({ preventScroll: true }); } pede(); },
    realca(k) { if (k !== sob) { sob = k && por[k] ? k : null; pede(); } },
    abre,
  };
}
