// Código da mira do ROB RUN (TPC1-) e o desenho dela. Só funções puras, testadas em teste.mjs.
// O formato está em MIRA-E-SENS.md. Byte ou bit que não entendemos volta igual ao que veio.
export const PADRAO = 'TPC1-HlqMFBEeAgAKKGQHAAABAQNkAAPV';
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

// campo: [byte, divisor, mínimo, máximo]
export const CAMPOS = {
  op: [1, 100, .1, 1], comp: [2, 10, 0, 20], gros: [3, 10, 1, 6], vao: [4, 1, 5, 30], ponto: [5, 10, 1, 8], forma: [6, 1, 0, 5], cor: [7, 1, 0, 9],
  contG: [8, 10, .5, 3], contO: [9, 100, .1, 1], pontoO: [10, 100, .1, 1], corPonto: [12, 1, 0, 9], rot: [13, 1, 0, 359],
  aliadoAcerto: [14, 1, 0, 9], aliado: [15, 1, 0, 9], inimigo: [16, 1, 0, 9], acertoO: [17, 100, 0, 1], corAcerto: [18, 1, 0, 9], inimigoAcerto: [19, 1, 0, 9],
};
// chave: [byte, bit]
export const CHAVES = { temPonto: [0, 2], temCont: [0, 4], muda: [0, 8], dinamica: [0, 16], anda: [11, 1], atira: [11, 2], corre: [11, 4], dispersao: [11, 8] };
// tons medidos na tela de mira do jogo (vídeo do dono, 02/01/2027); a marca de acerto usa outro azul
export const CORES = ['#ede8e3', '#c3f930', '#fec93b', '#fe4748', '#fe9535', '#74fdd9', '#e374fd', '#00a5eb', '#68f735', '#e73031'];
export const AZUL_ACERTO = '#2a55e4';
const cor = i => CORES[i] || CORES[0];

const soma = b => b.slice(0, 20).reduce((h, x) => (h * 31 + x) & 255, 1);
export function escreve(b) {
  const v = [...b.slice(0, 20), soma(b)]; let s = '';
  for (let i = 0; i < 21; i += 3) { const n = v[i] << 16 | v[i + 1] << 8 | v[i + 2]; s += AB[n >> 18] + AB[n >> 12 & 63] + AB[n >> 6 & 63] + AB[n & 63]; }
  return 'TPC1-' + s;
}
// devolve { b } ou { erro, n }; aceita o código no meio de uma frase
export function le(texto) {
  const s = String(texto ?? '').trim(); if (!s) return { erro: 'vazio' };
  const m = /TPC1-([\w-]*)/.exec(s);
  if (!m) return { erro: /^CSGO-|^\d+;/.test(s) ? 'outro' : 'prefixo' };
  if (m[1].length !== 28) return { erro: 'tamanho', n: m[1].length };
  const b = [];
  for (let i = 0; i < 28; i += 4) { const n = [0, 1, 2, 3].reduce((a, k) => a * 64 + AB.indexOf(m[1][i + k]), 0); b.push(n >> 16 & 255, n >> 8 & 255, n & 255); }
  return b[20] === soma(b) ? { b: b.slice(0, 20) } : { erro: 'soma' };
}

// lista de streamers do arquivo de dados: item nulo ou sem nome fica de fora
export const pessoas = d => (Array.isArray(d?.list) ? d.list : []).filter(x => x && typeof x.name === 'string' && x.name.trim());

export function pega(b, k) {
  if (CHAVES[k]) return !!(b[CHAVES[k][0]] & CHAVES[k][1]);
  return k === 'rot' ? b[13] + (b[0] & 1) * 256 : b[CAMPOS[k][0]] / CAMPOS[k][1];
}
// muda só o campo pedido, dentro da faixa dele
export function poe(b, k, v) {
  const r = [...b];
  if (CHAVES[k]) { const [i, bit] = CHAVES[k]; r[i] = v ? r[i] | bit : r[i] & ~bit; return r; }
  const [i, div, mn, mx] = CAMPOS[k]; v = Number(v); if (!Number.isFinite(v)) return r;
  const n = Math.round(Math.min(mx, Math.max(mn, v)) * div);
  if (k === 'rot') r[0] = r[0] & ~1 | n >> 8;
  r[i] = n & 255; return r;
}
export const monta = (o, base = PADRAO) => Object.entries(o).reduce((b, [k, v]) => poe(b, k, v), le(base).b);

const f = n => String(Math.round(n * 100) / 100);
const ret = (x, y, w, h) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`;
// Conferido em quadros reais do jogo: a linha começa a "vao" do centro e "ponto" é o diâmetro.
// Círculo, caixa e Y são leitura nossa, ainda sem conferir no jogo.
export function desenho(b, { abre = 0, alvo = '', some = false, acerto = '', forca = 1 } = {}) {
  const v = k => pega(b, k), c = alvo && v('muda') ? cor(v(alvo)) : cor(v('cor')), cp = alvo && v('muda') ? c : cor(v('corPonto'));
  const L = v('comp'), h = v('gros'), g = v('vao') + abre, t = v('temCont') ? v('contG') : 0, forma = v('forma'), D = v('ponto') / 2;
  let cheio = '', borda = '';
  const linha = (x, y, w, a) => { const giro = ` transform="rotate(${a})"`; cheio += `<path d="${ret(x, y, w, h)}"${giro}/>`; if (t) borda += `<path fill-rule="evenodd" d="${ret(x - t, y - t, w + 2 * t, h + 2 * t)}${ret(x, y, w, h)}"${giro}/>`; };
  if (forma === 0) {
    cheio = `<circle r="${f(g + h / 2)}" fill="none" stroke="${c}" stroke-width="${f(h)}"/>`;
    if (t) borda = [g - t / 2, g + h + t / 2].map(r => `<circle r="${f(r)}" fill="none" stroke="#000" stroke-width="${f(t)}"/>`).join('');
  } else if (L > 0) {
    if (forma === 3) { const w = Math.min(L, 2 * (g + h)); [0, 90, 180, 270].forEach(a => linha(-w / 2, g, w, a)); }
    else ({ 1: [0, 180], 4: [90, 210, 330], 5: [0, 90, 180] }[forma] || [0, 90, 180, 270]).forEach(a => linha(g, -h / 2, L, a));
  }
  const marca = acerto ? `<g stroke="${v(acerto) === 7 ? AZUL_ACERTO : cor(v(acerto))}" stroke-width="1.6" opacity="${f(v('acertoO') * forca)}">${[45, 135, 225, 315].map(a => `<path d="M9 0h8" transform="rotate(${a})"/>`).join('')}</g>` : '';
  return `${some ? '' : `<g transform="rotate(${v('rot') % 360})">${borda ? `<g fill="#000" opacity="${f(v('contO'))}">${borda}</g>` : ''}<g fill="${c}" opacity="${f(v('op'))}">${cheio}</g></g>`}${v('temPonto') ? `${t ? `<circle r="${f(D + t / 2)}" fill="none" stroke="#000" stroke-width="${f(t)}" opacity="${f(v('contO'))}"/>` : ''}<circle r="${f(D)}" fill="${cp}" opacity="${f(v('pontoO'))}"/>` : ''}${marca}`;
}
// até onde a mira vai, do centro para fora
export function raio(b) {
  const v = k => pega(b, k), t = v('temCont') ? v('contG') : 0, g = v('vao'), h = v('gros'), L = v('comp'), F = v('forma');
  return Math.max(v('temPonto') ? v('ponto') / 2 + t : 0, F === 0 ? g + h + t : !L ? 0 : F === 3 ? Math.hypot(g + h + t, Math.min(L / 2, g + h)) : g + L + t);
}
// miniatura: mostra maior o que é pequeno, sem cortar o que é grande
export function figura(b, l = 150, a = 96) {
  const m = Math.max(15, raio(b) + 3), w = m * l / a;
  return `<svg viewBox="${f(-w)} ${f(-m)} ${f(2 * w)} ${f(2 * m)}" aria-hidden="true">${desenho(b)}</svg>`;
}
