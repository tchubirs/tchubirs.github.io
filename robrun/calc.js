// Contas do site, separadas da tela para poderem ser testadas (teste.mjs).
export const WEEK = 7 * 864e5;

export const wipeAt = s => s.t + WEEK;
export const progress = (s, now) => Math.min(1, Math.max(0, (now - s.t) / WEEK));

export function left(ms) {
  if (ms <= 0) return { d: 0, h: 0, m: 0, over: true };
  const m = Math.floor(ms / 6e4);
  return { d: Math.floor(m / 1440), h: Math.floor(m / 60) % 24, m: m % 60, over: false };
}

// dano cheio até fullRange; depois cada intervalo é [comprimento, dano]
export function damageAt(w, dist) {
  if (dist <= w.fullRange) return w.damage;
  let fim = w.fullRange, d = w.damage;
  for (const [comp, dano] of w.intervals) { d = dano; fim += comp; if (dist <= fim) return d; }
  return d;
}

// Estimativa: 100 de vida; o colete absorve primeiro; todo tiro acerta.
export function ttk(w, dist, armor, head = false) {
  const tiro = damageAt(w, dist) * (w.pellets || 1) * (head ? w.head : 1);
  let vida = 100, colete = armor?.capacity || 0, tiros = 0;
  const res = armor?.resist || 0;
  while (vida > 0 && tiros < 500) {
    tiros++;
    let d = tiro;
    if (colete > 0) { d *= 1 - res; const usa = Math.min(colete, d); colete -= usa; d -= usa; }
    vida -= d;
  }
  // cartucho por cartucho: depois do pente, põe um e atira
  if (w.perShell) {
    const extra = Math.max(0, tiros - w.magazine);
    return { shots: tiros, ms: (tiros - 1 - extra) * w.cooldownMs + extra * Math.max(w.reloadMs, w.cooldownMs), reloads: extra };
  }
  const recargas = Math.floor((tiros - 1) / w.magazine);
  return { shots: tiros, ms: (tiros - 1 - recargas) * w.cooldownMs + recargas * w.reloadMs, reloads: recargas };
}

export function cells(size) {
  const m = /^(\d+)\s*×\s*(\d+)$/.exec(size || '');
  return m ? m[1] * m[2] : null;
}
// quanto vale um quadradinho da bolsa cheio desse item
export function perCell(item) {
  const c = cells(item.size);
  return c && item.sell ? (item.sell * (item.stack || 1)) / c : null;
}

// tudo que precisa ser comprado antes de chegar num nó, sem repetir
export function unlockPath(nodes, id) {
  const m = new Map(nodes.map(n => [n.id, n]));
  const ordem = [], visto = new Set();
  (function anda(i) {
    if (visto.has(i) || !m.has(i)) return;
    visto.add(i);
    m.get(i).requires.forEach(anda);
    ordem.push(m.get(i));
  })(id);
  return { steps: ordem, cost: ordem.reduce((a, n) => a + n.cost, 0), years: Math.max(0, ...ordem.map(n => n.years)) };
}

// soma de uma lista escolhida: cada item puxa o que vem antes, sem repetir; o que a pessoa já tem não conta
export function soma(nodes, quero, tenho = new Set()) {
  const l = nodes.filter(n => quero.has(n.id) && !tenho.has(n.id)), nivel = [0, 0, 0, 0];
  l.forEach(n => { nivel[n.tier || 0] += n.cost; });
  return { n: l.length, cost: l.reduce((a, x) => a + x.cost, 0), years: Math.max(0, ...l.map(x => x.years)), nivel };
}
// liga ou desliga um grupo: ligar traz o que vem antes, desligar tira o que depende dele
export function marca(nodes, set, ids, liga) {
  if (liga) ids.forEach(i => unlockPath(nodes, i).steps.forEach(n => set.add(n.id)));
  else for (let f = [...ids]; f.length;) { const i = f.pop(); set.delete(i); nodes.forEach(n => { if (set.has(n.id) && n.requires.includes(i)) f.push(n.id); }); }
  return set;
}
export function ramo(nodes, id) { const r = new Set([id]); for (let m = -1; m !== r.size;) { m = r.size; nodes.forEach(n => { if (n.requires.some(x => r.has(x))) r.add(n.id); }); } return [...r]; }

// menor caminho passando por todos (até 8 paradas)
export function ordem(l) {
  const d = (a, b) => Math.hypot(a.lng - b.lng, a.lat - b.lat); let melhor = [...l], m = Infinity;
  (function anda(f, r, s) { if (s >= m) return; if (!r.length) { m = s; melhor = f; return; } r.forEach((x, i) => anda([...f, x], r.filter((_, k) => k !== i), s + (f.length ? d(f.at(-1), x) : 0))); })([], l, 0);
  return melhor;
}

export function ics(s, url) {
  const f = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const w = wipeAt(s);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fan site//wipe//EN', 'BEGIN:VEVENT',
    `UID:${s.k}-${s.t}@wipe`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(w)}`, `DTEND:${f(w + 18e5)}`,
    `SUMMARY:Wipe: ${s.n} ${s.id}`, `DESCRIPTION:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Wipe in 24 hours', 'TRIGGER:-P1D', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Wipe in 1 hour', 'TRIGGER:-PT1H', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

// pena: cada $500 mil inteiros tomados na Federal Raid = 1 ano, até 40; o que foi comprado conta 40%
export function jail(cheio, bens) {
  const total = cheio + bens * .4, years = Math.min(40, Math.floor(total / 5e5));
  return { total, years, next: (Math.floor(total / 5e5) + 1) * 5e5 - total };
}
// lavagem: $54 mil/h; o bônus por volume cai conforme o dinheiro na mesa diminui. Resultado em horas
const VOL = [[0, 0], [25e4, .15], [5e5, .25], [1e6, .35], [25e5, .5], [5e6, .7], [1e7, 1]];
export function launder(v, bonus = 0) {
  let h = 0;
  for (let i = VOL.length - 1; i >= 0; i--) if (v > VOL[i][0]) { h += (v - VOL[i][0]) / (54e3 * (1 + VOL[i][1] + bonus)); v = VOL[i][0]; }
  return h;
}
// plantação: 60 min menos a soma das melhorias, mais 5 s por planta para colher. Em horas
export const grow = (plantas, { fan, pump, uv }) => (1 - (fan ? .12 : 0) - (pump ? .14 : 0) - (uv ? .24 : 0)) + plantas * 5 / 3600;
export const FENCE = [0, .1, .2, .35, .5];
// [defesa sem fusível, espaços de fusível]
export const RAID = { home_1: [5, 9], home_2: [15, 27], car_garage_1: [4, 6], car_garage_2: [6, 12], workshop_building_1: [5, 9], storage_building_1: [10, 15], narco_farm_1: [5, 9], meth_lab_1: [3, 6], wall_2: [2, 3], wall_3: [5, 6], wall_4: [10, 9] };
/* sensibilidade: tudo em graus por contagem do mouse */
// ROB RUN com o controle em 1,00 (0,0018 radiano)
export const GRAU = .0018 * 180 / Math.PI;
// g: graus por contagem com a sens em 1; v: valor de exemplo; mira: como o jogo faz a sens mirando (só onde a conta é conhecida)
export const JOGOS = {
  rust: { n: 'Rust', g: .0015, v: .4, fov: 90 }, cs2: { n: 'CS2', g: .022, v: 1.25, mira: 'cs2' }, valorant: { n: 'Valorant', g: .07, v: .4, mira: 'valorant' }, apex: { n: 'Apex', g: .022, v: 1.3 },
  ow2: { n: 'Overwatch 2', g: .0066, v: 4, mira: 'ow2' }, fortnite: { n: 'Fortnite', g: .005555, v: 5, pct: 1 }, cod: { n: 'Call of Duty', g: .0066, v: 4 }, r6: { n: 'R6 Siege', g: .00572958, v: 5 }, rivals: { n: 'Marvel Rivals', g: .0175, v: 1.6 },
  tarkov: { n: 'Tarkov', g: .125, v: .22 }, arc: { n: 'ARC Raiders', g: .001361, v: 20 }, finals: { n: 'THE FINALS', g: .001, v: 28 }, delta: { n: 'Delta Force', g: .01, v: 2.8 }, deadlock: { n: 'Deadlock', g: .044, v: .65 }, hunt: { n: 'Hunt: Showdown', g: .042972, v: .65 }, destiny: { n: 'Destiny 2', g: .0066, v: 4 }, halo: { n: 'Halo Infinite', g: .0225, v: 1.3 }, tf2: { n: 'TF2', g: .022, v: 1.3 },
};
export const grau = (jogo, v, fov) => v * JOGOS[jogo].g * (JOGOS[jogo].fov ? fov : 1);
export const sens = (jogo, v, fov) => grau(jogo, v, fov) / GRAU;
// mirando: CS2 = quadril × ratio × FOV do zoom / 90; Valorant = quadril × multiplicador / zoom; Overwatch = quadril × %
export const grauMira = { cs2: (g, r, z) => g * r * z / 90, valorant: (g, r, z) => g * r / z, ow2: (g, r) => g * r / 100 };
export const volta = (graus, dpi) => 914.4 / (dpi * graus);
// fração da velocidade do quadril para o alvo andar igual na tela; ponto 0 = centro, 1 = borda. fovV e aspecto só contam fora do centro
const rad = Math.PI / 180;
export const meiaTela = (fovV, aspecto) => Math.atan(Math.tan(fovV * rad / 2) * aspecto) / rad;
export const zoomDe = (fov, fovMira) => Math.tan(fov * rad / 2) / Math.tan(fovMira * rad / 2);
export function naTela(zoom, ponto = 0, fovV = 0, aspecto = 1) {
  if (!ponto) return 1 / zoom;
  const h = ponto * Math.tan(fovV * rad / 2) * aspecto; return Math.atan(h / zoom) / Math.atan(h);
}
// o controle do jogo anda de 0,01 em 0,01 até 1; mult é o que corrige o resto.
// baixo: o controle do jogo começa em 0,10 (medido na posição do botão no vídeo do dono, 02/01/2027)
export function encaixa(exato) { const v = Math.min(1, Math.max(.01, Math.round(exato * 100) / 100)); return { v, erro: (v / exato - 1) * 100, mult: exato / v, fora: exato >= 1.005 || exato < .005, baixo: v < .1 }; }
// DPI mais perto da atual em que todos os valores cabem com folga no controle
export function outraDpi(exatos, dpi) { const d = [400, 800, 1000, 1200, 1600, 2000, 2400, 3200, 4800, 6400, 8000, 12800, 16000].filter(x => exatos.every(v => { const n = v * dpi / x; return Math.round(n * 100) >= 10 && n <= 1; })); return d.sort((a, b) => Math.abs(Math.log(a / dpi)) - Math.abs(Math.log(b / dpi)))[0] ?? null; }
