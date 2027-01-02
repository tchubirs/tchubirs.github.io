// Página do item. Cada parte só aparece quando um arquivo de data/ prova a ligação; K traz as peças de app.js.
import { perCell, unlockPath, ttk, damageAt, RAID, FENCE } from './calc.js?v=ef5986e1';

let cru;
// mesmo endereço que a página do guia usa: vem junto com o site publicado
const guia = () => (cru ??= fetch('data/guide.json' + new URL(import.meta.url).search).then(r => { if (!r.ok) throw new Error('guide'); return r.json(); }).catch(() => { cru = null; return { langs: [], topics: {} }; }));

export const st = (x, k) => x.stats.find(s => s[0] === k)?.[1];
// "5,000,000", "+11,7%", "0.4 s", "6 × 18 cells"
export const nu = s => {
  const l = String(s ?? '').match(/\d[\d.,]*/g); if (!l) return null;
  const n = v => +(/,\d{3}(,|$)/.test(v) ? v.replace(/,/g, '') : v.replace(',', '.'));
  return / × \d/.test(s) ? n(l[0]) * n(l[1]) : n(l[0]);
};
export const levar = h => [...new Map([...h.spots.flatMap(p => [...p.keys, ...p.tools]), ...h.gear].map(y => [y.slug, y])).values()];
// o que os roubos enchem: computador enche o USB, cofre enche o tablet, caixa de depósito enche as chaves
export const enche = hs => [...new Map(hs.flatMap(h => h.gear).flatMap(g => g.barter?.parts || []).filter(p => p.fill).map(p => [p.fill.slug, p.fill])).values()].map(f => {
  const que = /computers/.test(f.action) ? 'iPc' : /deposit boxes/.test(f.action) ? 'p_deposit_box' : /safes/.test(f.action) ? 'p_safe' : '';
  return { ...f, que, conta: h => (que === 'iPc' ? h.usb : h.spots.filter(p => 'p_' + p.type === que).reduce((a, p) => a + p.count, 0)) };
});
// quanto cada decodificador tira da defesa e quanto demora: a mesma conta de #calc/raid
const TIRA = { decoder_1: 1, decoder_2: 3, decoder_3: 5 }, DEC_S = 12;

// quem faz, em quem faz: a frase do próprio jogo diz
const PARES = [
  ['iOpens', 'iOnly', y => y.name === 'Master Key', y => /A Master Key is required/.test(y.text)],
  ['iFor', 'iNeeds', y => y.name === 'Helipad', y => /Requires a helipad/.test(y.text)],
  ['iFix', 'iFixed', y => /integrity of body armor/.test(y.text), y => y.type === 'Armor' && st(y, 'Segments')],
];
// o caminho da produção, também pelas frases do jogo: reagente vira líquido, líquido vira cristal, cristal é moído
const FAZ = [
  [['grow-room'], ['grow-table'], ['harvest-package-1', 'harvest-package-2', 'harvest-package-3']],
  [['chemical-laboratory'], ['chemical-reactor-1', 'chemical-reactor-2', 'chemical-reactor-3'], ['industrial-freezer-1', 'industrial-freezer-2', 'industrial-freezer-3'], ['lab-table'], ['crystalline-powder-1', 'crystalline-powder-2', 'crystalline-powder-3']],
];
const VAGA = { 'Extra trunk rows': 'Row upgrade slots', 'Extra cargo slots': 'Cargo upgrade slots' };

// onde uma melhoria encaixa: { k: atributo ou grupo, l: itens }
function encaixe(y, itens) {
  const tx = y.text + ' ' + (y.note || ''), carros = itens.filter(c => c.type === 'Car');
  if (y.type === 'Car Upgrade') {
    const v = Object.keys(VAGA).find(k => st(y, k)), k = v ? VAGA[v] : st(y, 'Affects');
    return k ? { k, l: carros.filter(c => nu(st(c, k)) > 0) } : null;
  }
  if (/Security System slot/.test(y.text)) return { k: 'Security System', l: itens.filter(c => RAID[c.icon] && (!/fence's Security/.test(y.text) || /^wall_/.test(c.icon))) };
  if (y.type !== 'Workbench Upgrade') return null;
  if (/Laundering Desk/.test(tx)) return { k: 'Laundering speedup slots', l: itens.filter(c => nu(st(c, 'Laundering speedup slots')) > 0) };
  const l = itens.filter(c => c.category === 'base' && c.name !== y.name && (tx.includes(c.name) || (c.name === 'Lab Table' && /Lab Bench/.test(tx))));
  return l.length ? { k: '', l } : null;
}

// tudo que os arquivos dizem do item, sem desenho: teste.mjs confere esta parte
export function liga(x, { itens, hs, nos, ar }) {
  const por = s => itens.find(i => i.slug === s), R = {}, tem = l => l.some(y => y.slug === x.slug);
  R.acha = hs.map(h => {
    const q = x.slug === 'cash' && h.guaranteed.cash[1] ? h.guaranteed.cash : h.guaranteed.items.find(i => i.item.slug === x.slug)?.qty, dentro = [...new Set(h.spots.filter(p => tem(p.loot)).map(p => p.type))];
    return q || dentro.length || tem(h.possible) ? { h, q, dentro } : null;
  }).filter(Boolean);
  R.pede = hs.filter(h => tem(levar(h))).map(h => {
    const g = h.gear.find(y => y.slug === x.slug), p = h.spots.find(p => tem([...p.keys, ...p.tools]) || p.drill?.item.slug === x.slug), abre = [];
    if (g?.opens?.door) abre.push(['iDoor', 0]);
    if (g?.safes) abre.push(['p_safe', g.safes]);
    if (g?.opens?.safe) abre.push(['p_safe', g.opens.safe]);
    if (g?.spots && p) abre.push(['p_' + p.type, g.spots]);
    if (!g && p) abre.push(['p_' + p.type, p.count]);
    if (/steal(ing)? the exhibit/.test(g?.why || '')) abre.push(['iExh', 0]);
    return { h, abre, seg: p?.drill?.item.slug === x.slug ? p.drill.sec : p && !p.drill && tem(p.keys) ? p.unlockSec : null };
  });
  const troca = hs.flatMap(h => h.gear).filter(g => g.barter), g = troca.find(y => y.slug === x.slug);
  if (g) R.troca = { l: g.barter.parts.map(p => ({ x: por(p.slug), n: p.qty || 1, vazia: p.fill && por(p.fill.slug), pontos: p.fill?.toFill, acao: p.fill?.action })).filter(p => p.x), cash: g.barter.cash };
  R.vira = [...new Map(troca.filter(y => tem(y.barter.parts)).map(y => [y.slug, { x: por(y.slug), n: y.barter.parts.find(p => p.slug === x.slug).qty || 1 }])).values()].filter(y => y.x);
  const cheia = por(x.slug + '-full'), vazia = /-full$/.test(x.slug) && por(x.slug.slice(0, -5)), F = enche(hs).find(f => f.slug === (vazia || x).slug);
  if (vazia) R.vazia = { x: vazia, pontos: nu(st(vazia, 'Points needed to fill')), acao: F?.action };
  if (cheia) {
    R.enche = { x: cheia, pontos: nu(st(x, 'Points needed to fill')), acao: F?.action, que: F?.que, onde: F ? hs.map(h => ({ h, n: F.conta(h) })).filter(y => y.n) : [] };
  }
  const pega = F && (vazia ? null : F) || hs.flatMap(h => h.gear).find(y => y.slug === x.slug);
  R.compra = pega?.purchase || [];
  // usos provados pela ficha do jogo
  R.serve = []; const poe = (k, l, mais) => { if (l.length) R.serve.push({ k, l, mais }); };
  const arma = ar.weapons.find(w => w.slug === x.slug);
  if (arma) poe('iAmmo', itens.filter(y => y.icon === arma.ammo));
  if (x.type === 'Ammo') poe('iGuns', [...new Map(ar.weapons.filter(w => w.ammo === x.icon).map(w => [w.family, por(w.slug)]).reverse()).values()].filter(Boolean).reverse());
  for (const [a, b, faz, em] of PARES) { if (faz(x)) poe(a, itens.filter(em)); if (em(x)) poe(b, itens.filter(faz)); }
  const meu = encaixe(x, itens); if (meu) poe('iFits', meu.l, meu.k);
  const gr = {}; itens.forEach(y => { const c = encaixe(y, itens); if (c?.l.includes(x)) (gr[c.k] ??= []).push(y); });
  Object.entries(gr).forEach(([k, l]) => poe('iUps', l, k));
  R.faz = FAZ.find(f => f.some(e => e.includes(x.slug)))?.map(e => e.map(por).filter(Boolean)).filter(e => e.length).map(e => e.find(y => y === x) || e[0]);
  // invasão: estrutura, fusível ou decodificador
  if (RAID[x.icon]) R.raid = { def: RAID[x.icon][0], vagas: RAID[x.icon][1] };
  else if (st(x, 'Defense points')) R.raid = { def: nu(st(x, 'Defense points')) };
  if (TIRA[x.icon]) R.quebra = Object.entries(RAID).map(([i, [d]]) => ({ x: itens.find(y => y.icon === i), d, n: Math.ceil(d / TIRA[x.icon]), s: Math.ceil(d / TIRA[x.icon]) * DEC_S })).filter(y => y.x);
  // dois itens podem dividir o desenho: só é dele se a ficha também tiver a remessa
  const no = x.shipment && nos.find(n => n.item === x.icon); if (no) R.no = { no, cam: unlockPath(nos, no.id), abre: no.unlocks.map(i => nos.find(n => n.id === i)).filter(Boolean) };
  R.nivel = +/level (\d) district/.exec(x.text)?.[1] || 0;
  // o receptador compra o que foi roubado e a colheita (guia: dinheiro e produção)
  R.cerca = !!x.sell && (x.category === 'weapons' || (x.category === 'valuables' && !['Cash', 'Casino Chip'].includes(x.type)) || !!R.acha.length || /^harvest-package/.test(x.slug));
  return R;
}

const mk = n => /Mk\d$/.exec(n)?.[0] || '';
const ORDEM = ['Healing amount', 'Max damage', 'Damage', 'Points needed to fill', 'Defense points', 'Speedup', 'Capacity', 'Inventory rows', 'Pockets', 'Extra trunk rows', 'Extra cargo slots', 'Cycles', 'Cargo slots', 'Slots', 'Dirty cash limit', 'Laundering speedup slots', 'Use', 'Fuse timer', 'Cycle length', 'Reuse delay'], MENOS = /^(Use|Fuse timer|Cycle length|Reuse delay)$/;
// com quem comparar: { cols: [{ k, v, menos }], l: itens }
export function grupo(x, { itens, ar }, futuro = /^$/, todos) {
  const par = (cols, l, s) => (l.length > 1 ? { cols, l: [...l].sort((a, b) => s(a) - s(b) || (a.sell || 0) - (b.sell || 0)) } : null), igual = l => l.filter(y => y === x || !futuro.test(y.name)), custa = { k: 'buy', v: y => y.buy, din: 1 }, vende = { k: 'sell', v: y => y.sell, din: 1 };
  const W = y => ar.weapons.find(w => w.slug === y.slug), A = y => ar.armor.find(a => a.id === y.icon);
  if (x.category === 'weapons') { if (!W(x)) return null; const m = y => ttk(W(y), 20).ms / 1000; return par([{ k: 'duel', v: m, menos: 1, seg: 1 }, { k: 'dmg', v: y => W(y).damage * W(y).pellets }, { k: 'rpm', v: y => Math.round(6e4 / W(y).cooldownMs) }, { k: 'mag', v: y => W(y).magazine }, custa], igual(itens.filter(y => y.type === x.type && mk(y.name) === mk(x.name) && W(y))), m); }
  if (x.type === 'Car') return par([...['Top speed', 'Acceleration', 'Handling', 'Inventory rows', 'Cargo slots'].map(s => ({ s, v: y => nu(st(y, s)) })), custa], itens.filter(y => y.type === 'Car'), y => y.buy);
  if (A(x)) return par([{ k: 'iAbs', v: y => A(y).capacity }, { s: 'Block rate', v: y => A(y).resist * 100, pct: 1 }, custa, vende], itens.filter(A), y => A(y).capacity);
  if (RAID[x.icon]) return par([{ k: 'kDef', v: y => RAID[y.icon][0] }, { k: 'iFuse', v: y => RAID[y.icon][1] }, custa], itens.filter(y => RAID[y.icon]), y => RAID[y.icon][0]);
  const casa = encaixe(x, itens), vizinho = y => y.type === x.type && (!casa || casa.l.some(c => encaixe(y, itens)?.l.includes(c))), ks = ORDEM.filter(k => nu(st(x, k)) != null).slice(0, 3);
  if (casa?.k === '') {
    const l = itens.filter(vizinho), cs = ORDEM.filter(k => new Set(l.map(y => st(y, k))).size > 1).slice(0, 3);
    return par([...cs.map(s => ({ s, v: y => nu(st(y, s)), menos: MENOS.test(s) })), custa, vende], l, y => y.sell || 0);
  }
  while (ks.length) {
    const l = itens.filter(y => vizinho(y) && ks.every(k => nu(st(y, k)) != null));
    if (l.length > 1) { const k0 = ks[0], so = ks.filter(k => new Set(l.map(y => st(y, k))).size > 1); return par([...so.map(s => ({ s, v: y => nu(st(y, s)), menos: MENOS.test(s) })), ...[custa, vende].filter(c => l.some(c.v))], l, y => nu(st(y, k0))); }
    ks.shift();
  }
  const fam = y => y.icon.replace(/_\d+(_(cumulative|full))?$/, '$1');
  if (x.category === 'valuables' || x.category === 'drugs') {
    if (!x.sell || x.type === 'Casino Chip') return null;
    const l = itens.filter(y => y.type === x.type && y.sell).sort((a, b) => b.sell - a.sell), i = l.indexOf(x), de = Math.max(0, Math.min(i - 4, l.length - 9));
    return par([{ k: 'sell', v: y => y.sell, din: 1, barra: 1 }, { k: 'perSlot', v: perCell, din: 1, barra: 1 }, { k: 'found', onde: 1, v: () => null }], todos ? l : l.slice(de, de + 9), y => -y.sell);
  }
  if (x.type === 'Key') return null;
  const l = itens.filter(y => y.category === x.category && y.type === x.type && (casa ? vizinho(y) : fam(y) === fam(x)));
  return par([custa, vende].filter(c => l.some(c.v)), l, y => y.sell || y.buy || 0);
}

// só preço, ou quanto falta encher, não diz qual é melhor
export const util = G => !!G && G.cols.some(c => !['buy', 'sell'].includes(c.k) && c.s !== 'Points needed to fill');
const BANCADA = { 'Cargo Workbench': 'vCarga', 'Contraband Workbench': 'vContra', 'Grow Table': 'vPlanta', 'Industrial Freezer': 'vGelo' };
// o que esta página e a de comparar dividem
export function pecas({ t, num, dec, din, j, valor, estat, RAR, ROM }, itens) {
  // mesmo nome na mesma lista: o que muda na observação, a raridade ou o número do fim diferencia
  const sinal = (y, l) => {
    const ps = z => j(z.note).split(' · '), muda = z => ps(z).filter(p => l.some(w => !ps(w).includes(p))).join(' · '), un = f => l.every(f) && new Set(l.map(f)).size === l.length;
    const f = [z => mk(z.name), muda, z => j(RAR[z.rarity]), z => ROM[/-(\d)(-full)?$/.exec(z.slug)?.[1]]].find(un);
    return f ? f(y) : j(y.note || y.dif || mk(y.name) || ROM[y.tier] || y.name);
  };
  const val = (y, k) => valor(st(y, k)).replace(/^(\+\d+),(\d)%$/, (_, a, b) => '+' + dec(+(a + '.' + b), 1) + '%');
  // "Speedup" sozinho parece a aceleração do carro: diz o que a bancada faz mais rápido
  const atr = (k, y) => (k === 'Speedup' ? t(BANCADA[encaixe(y, itens)?.l[0]?.name] || 'vMais') : estat(k));
  const mostra = (c, v, y) => (v == null ? '–' : c.din ? din(v) : c.seg ? dec(v, 2) + 's' : c.pct ? num(v) + '%' : c.s ? val(y, c.s) : num(v));
  return { sinal, val, atr, mostra };
}

export async function telaItem(K, slug) {
  const { $, tela, e, t, num, dec, dia, espera, dados, ic, nome, din, tempo, faixaQtd, cat, estat, j, valor, soIcones, semTempo, vale, posto, cidade, trilha, RAR, ROM, FUTURO } = K;
  const [it, hs, sh, mud, ar, rl, gu] = await espera(Promise.all([dados('items'), dados('heists').catch(() => ({ heists: [] })), dados('shipments').catch(() => ({ nodes: [] })), dados('price-changes').catch(() => []), dados('weapons').catch(() => ({ weapons: [], armor: [] })), dados('realm').catch(() => ({ districts: [], buildingTypes: {} })), guia()]));
  const x = it.items.find(i => i.slug === slug); if (!x) return false;
  const D = { itens: it.items, hs: hs.heists, nos: sh.nodes, ar }, R = liga(x, D), G = grupo(x, D, FUTURO), lug = posto(hs.heists), { sinal, val, atr: atrib, mostra } = pecas(K, it.items);
  // arma tem comparador próprio
  const contra = util(G) ? y => (x.category === 'weapons' ? '#guns/' : '#compare/') + e(x.slug) + '/' + e(y.slug) : null, viz = contra && (G.l[G.l.indexOf(x) + 1] || G.l[G.l.indexOf(x) - 1]);

  /* peças */
  const parte = (k, titulo, lado, corpo) => (corpo ? `<section class="it-parte" data-s="${k}"><div class="it-t"><h2>${titulo}</h2>${lado || ''}</div><div class="it-c">${corpo}</div></section>` : '');
  const grande = (n, r, cl = '') => `<p class="it-n ${cl}"><b class="n">${n}</b>${r ? `<span>${r}</span>` : ''}</p>`;
  const tab = (cab, l) => (l.length ? `<div class="quadro rola"><table>${cab ? `<thead><tr>${cab.map(c => `<th${c[1] ? ` class="${c[1]}"` : ''}>${c[0]}</th>`).join('')}</tr></thead>` : ''}<tbody>${l.map(y => `<tr${y.on ? ' class="meu"' : ''}>${y.map((v, i) => `<td${cab?.[i][1] ? ` class="${cab[i][1]}"` : ''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '');
  const casa = h => `<a class="lug" href="#heists/${e(h.slug)}"><i class="n">${lug(h)}</i><b>${e(h.name)}</b></a>`;
  const rot = (y, l = []) => { const g = [...new Set([y, ...l])].filter(z => z.name === y.name); const d = g.length > 1 ? sinal(y, g) : j(y.dif); return e(y.name) + (d ? ` <span class="fraco">${d}</span>` : ''); };
  const chip = (y, mais = '', l) => `<a class="it-chip" href="#items/${e(y.slug)}">${ic(y.icon, y.rarity, 'mini')}<span><b>${rot(y, l)}</b>${mais ? `<small class="n">${mais}</small>` : ''}</span></a>`;
  const chips = h => `<div class="it-chips">${h.join('')}</div>`;
  const passo = (h, i, r, n, p, cl = '') => `<a href="${h}"${cl ? ` class="${cl}"` : ''}>${ic(i, r)}<span>${n}</span><small class="n">${p}</small></a>`;
  const bt = (h, n) => `<a class="bt" href="${h}">${n}</a>`;
  const lugares = n => grande(num(n), t(n > 1 ? 'iPlaces' : 'iPlace'));
  const acao = a => (a && t('a_' + a) !== 'a_' + a ? t('a_' + a) : '');
  const obra = k => { const b = rl.buildingTypes?.[k]; return b?.live ? b : null; };
  const bonus = (k, v) => `<a class="it-bonus" href="#map"><b class="n">${v}</b>${j(obra(k).name)}</a>`;
  // o número que interessa de cada melhoria; sem número, o preço
  const ganho = y => { const k = ['Defense points', 'Extra trunk rows', 'Extra cargo slots', 'Speedup'].find(k => st(y, k)); return k ? (k === 'Speedup' ? '' : '+') + val(y, k) : y.buy ? din(y.buy) : ''; };

  /* topo */
  const raiz = n => n.replace(/ Mk\d$/, ''), irmaos = it.items.filter(i => raiz(i.name) === raiz(x.name) && i.category === x.category), muitos = irmaos.length > 6;
  const nomapa = [...new Set([...R.acha, ...R.pede, ...(R.enche?.onde || [])].map(y => y.h))];
  const fato = (k, v, cl = '') => (v ? `<div${cl ? ` class="${cl}"` : ''}><p>${k}</p><b class="n">${v}</b></div>` : '');
  const celula = perCell(x), anos = R.no?.cam.years;
  const venda = R.cerca ? `<div class="gu-niv" data-s="vende"><ol>${FENCE.map((b, i) => `<li><span>${i + 1}</span><b class="n">${din(x.sell * (1 + b))}</b><i style="--v:${(1 + b) / (1 + FENCE.at(-1))}"></i></li>`).join('')}</ol></div>` : '', cerca = `<p class="fraco">Fence · ${t('kNot').toLowerCase()}</p>`;
  // à direita do nome: o mapa dos lugares; sem lugar, os atributos; sem atributo, a venda
  const defesa = R.raid?.vagas ? [[t('kDef'), R.raid.def, 0], [t('iFuse'), R.raid.vagas, 1]].map(([k, v, i]) => `<div><p>${k}</p><b class="n">${num(v)}</b><div class="barra"><span style="width:${(v / Math.max(...Object.values(RAID).map(r => r[i]))) * 100}%"></span></div></div>`) : [];
  const atr = R.enche && x.stats.length === 1 ? '' : atributos(x, it.items, defesa), lado = nomapa.length ? cidade(hs.heists, null, [], new Set(nomapa)) : atr || (venda && cerca + venda), bala = R.serve.find(s => s.k === 'iAmmo')?.l[0];
  const topo = `<div class="it-topo ${lado ? 'tem-lado' : ''}"><div class="it-img">${ic(x.icon, x.rarity, 'enorme')}</div><div class="it-diz"><h1>${nome(x)}</h1>${['weapons', 'vehicles'].includes(x.category) || !x.text ? '' : `<p class="desc">${j(x.text)}</p>`}
  ${irmaos.length > 1 && !muitos ? `<div class="niveis">${irmaos.map(i => `<a class="${i === x ? 'on' : ''}" href="#items/${e(i.slug)}">${ic(i.icon, i.rarity)}<span>${sinal(i, irmaos)}</span></a>`).join('')}</div>` : ''}
  <div class="fatos it-num">${fato(t('sell'), x.sell && din(x.sell), 'vende')}${fato(t('buy'), x.buy && din(x.buy))}${R.no ? fato(t('unlocks'), R.no.cam.cost ? din(R.no.cam.cost) : t('kStart')) : ''}</div>
  <div class="fatos it-min">${fato(t('perSlot'), celula && celula !== x.sell && din(celula))}${fato(t('slots'), e(x.size))}${fato(t('stack'), x.stack > 1 && num(x.stack))}${fato(t('rarity'), RAR[x.rarity] && `<span class="t${+x.rarity}">${j(RAR[x.rarity])}</span>`)}${fato(t('type'), x.type && j(x.type))}${fato(t('iAmmo'), bala && `<a href="#items/${e(bala.slug)}">${ic(bala.icon, bala.rarity, 'mini')}${e(bala.name)}</a>`, 'bala')}</div>${viz ? `<div class="gu-elos it-cmp">${bt(contra(viz), t('iCmp'))}</div>` : ''}</div>
  ${lado ? `<div class="it-lado${x.stats.length + defesa.length < 3 ? ' um' : ''}">${lado}</div>` : ''}</div>`;

  /* partes */
  const onde = y => hs.heists.filter(h => levar(h).some(g => g.slug === y.slug));
  const P = [];
  const dentro = R.acha.some(y => y.dentro.length), leva = R.acha.some(y => levar(y.h).length);
  P.push(parte('acha', t('found'), lugares(R.acha.length), tab([[t('place')], [t('amount')], ...(dentro ? [[t('inside'), 'opc']] : []), ...(leva ? [[t('need'), 'opc']] : []), [t('upto'), 'dir']],
    R.acha.sort((a, b) => lug(a.h) - lug(b.h)).map(({ h, q, dentro: d }) => [casa(h), q ? `<b class="n it-q">${x.slug === 'cash' ? q.map(din).join(' – ') : faixaQtd(...q)}</b>` : `<span class="fraco">${t('chance')}</span>`, ...(dentro ? [e(d.map(k => t('p_' + k)).join(', '))] : []), ...(leva ? [soIcones(levar(h)) || `<span class="fraco">${t('nothing')}</span>`] : []), `<b class="n sinal">${vale(h, 1)}</b>`]))));

  // como conseguir: troca, encher a vazia ou produzir
  if (R.troca) {
    const cheia = R.troca.l.some(p => p.vazia), l = [...R.troca.l.map(p => [chip(p.x, `×${num(p.n)}`), p.vazia ? `<b class="n it-q">${num(p.pontos)}</b> ${t('iPts')}<small class="it-dica">${acao(p.acao)}</small>` : '', p.vazia ? chip(p.vazia, p.vazia.buy ? din(p.vazia.buy) : '') : '']), ...(R.troca.cash ? [[chip(it.items.find(y => y.slug === 'cash'), din(R.troca.cash)), '', '']] : [])];
    P.push(parte('troca', t('iTrade'), `<p class="fraco">${t('iDoorL')}</p>`, tab(cheia ? [[t('item')], [t('iFillHow')], [t('iEmpty'), 'dir']] : null, cheia ? l : l.map(y => y.slice(0, 1)))));
  }
  if (R.vazia) P.push(parte('vazia', t('get'), R.vazia.pontos ? grande(num(R.vazia.pontos), t('iPts')) : '', `<div class="cadeia">${passo('#items/' + e(R.vazia.x.slug), R.vazia.x.icon, R.vazia.x.rarity, sinal(R.vazia.x, [x, R.vazia.x]), R.vazia.x.buy ? din(R.vazia.x.buy) : '–')}${passo('#items/' + e(x.slug), x.icon, x.rarity, sinal(x, [x, R.vazia.x]), din(x.sell), 'on')}</div>${acao(R.vazia.acao) ? `<p class="it-dica">${acao(R.vazia.acao)}</p>` : ''}`));
  if (R.faz) { const lab = R.faz.length > 3, b = lab ? 'laboratory' : 'reservoir'; P.push(parte('faz', t('iMade'), `${obra(b) ? bonus(b, lab ? `+${Math.round(obra(b).labSpeed * 100)}%` : `+${Math.round(obra(b).extraHarvest * 100)}%`) : ''}${lab ? '' : `<div class="gu-elos">${bt('#calc/grow', t('k_grow'))}</div>`}`, `<div class="cadeia">${R.faz.map(y => passo('#items/' + e(y.slug), y.icon, y.rarity, e(y.name), y.buy ? din(y.buy) : din(y.sell), y === x ? 'on' : '')).join('')}</div>`)); }

  const abre = R.pede.some(y => y.abre.length), seg = R.pede.some(y => y.seg);
  P.push(parte('pede', t('usedIn'), lugares(R.pede.length), tab([[t('place')], ...(abre ? [[t('iOpens')]] : []), ...(seg ? [[t('time'), 'opc']] : []), [t('best'), 'opc'], [t('upto'), 'dir']],
    R.pede.sort((a, b) => lug(a.h) - lug(b.h)).map(y => [casa(y.h), ...(abre ? [y.abre.map(([k, n]) => `${e(t(k))}${n ? ` <b class="n it-q">×${num(n)}</b>` : ''}`).join(' <span class="fraco">›</span> ')] : []), ...(seg ? [y.seg ? `<span class="n">${tempo(y.seg)}</span>` : ''] : []), y.h.bestFind ? chip(y.h.bestFind, y.h.bestFind.sell ? din(y.h.bestFind.sell) : '') : '', `<b class="n sinal">${vale(y.h, 1)}</b>`]))));

  if (R.enche) P.push(parte('enche', t('iFill'), `${R.enche.pontos ? grande(num(R.enche.pontos), t('iPts')) : ''}${acao(R.enche.acao) ? `<p class="fraco">${acao(R.enche.acao)}</p>` : ''}`, `<div class="cadeia">${passo('#items/' + e(x.slug), x.icon, x.rarity, sinal(x, [x, R.enche.x]), din(x.sell), 'on')}${passo('#items/' + e(R.enche.x.slug), R.enche.x.icon, R.enche.x.rarity, sinal(R.enche.x, [x, R.enche.x]), din(R.enche.x.sell))}</div>${R.enche.onde.length ? tab([[t('place')], [t(R.enche.que)], [t('upto'), 'dir']], R.enche.onde.sort((a, b) => b.n - a.n || lug(a.h) - lug(b.h)).map(y => [casa(y.h), `<b class="n it-q">×${num(y.n)}</b>`, `<b class="n sinal">${vale(y.h, 1)}</b>`])) : ''}`));

  const arma = ar.weapons.find(y => y.slug === slug);
  if (nomapa.length) P.push(parte('atr', t('stats'), '', atr));
  if (arma) P.push(parte('tiros', t('duel'), `${grande(dec(ttk(arma, 20).ms / 1000, 2) + 's', `${t('distance').toLowerCase()} 20 · ${t('armor').toLowerCase()}: ${t('none').toLowerCase()}`)}<p class="fraco peqn">${t('est')}</p><div class="gu-elos">${bt('#guns/' + e(slug), t('compare'))}</div>`, tiros(arma)));

  const rotulo = ({ k, mais }) => (!mais ? '' : e(estat(mais)) + (k !== 'iUps' ? '' : R.raid?.vagas && mais === 'Security System' ? ` <b class="n">${R.raid.vagas}</b>` : st(x, mais) ? ` <b class="n">${val(x, mais)}</b>` : ''));
  const resto = (y, { k, mais }) => (k === 'iUps' ? ganho(y) : k === 'iFits' && mais === 'Security System' ? num(RAID[y.icon][1]) : k === 'iFits' && mais ? val(y, mais) : k === 'iGuns' ? '' : y.buy ? din(y.buy) : '');
  R.vira.forEach(y => P.push(parte('vira', t('iGives').replace('{n}', num(y.n)), `<p class="fraco">${t('iDoorL')}</p>`, chips([chip(y.x, y.x.sell ? din(y.x.sell) : '')]))));
  for (const k of new Set(R.serve.map(s => s.k))) if (k !== 'iAmmo') P.push(parte(k, t(k), '', `<dl class="it-usos">${R.serve.filter(s => s.k === k).map(s => `<div>${s.mais ? `<dt>${rotulo(s)}</dt>` : ''}<dd>${chips(s.l.map(y => chip(y, resto(y, s), s.l)))}</dd></div>`).join('')}</dl>`));

  // invasão
  const decs = p => Object.entries(TIRA).map(([i, q]) => { const y = it.items.find(z => z.icon === i); return y ? `<a class="dec" href="#items/${e(y.slug)}">${ic(y.icon, y.rarity, 'mini')}<span><b>${e(y.name)}</b> <small class="t${+y.rarity}">${j(RAR[y.rarity])}</small></span><b class="n">${num(Math.ceil(p / q))}×</b><span class="n fraco">${tempo(Math.ceil(p / q) * DEC_S)}</span></a>` : ''; }).join('');
  if (R.raid) P.push(parte('raid', t('k_raid'), `${grande((R.raid.vagas ? '' : '+') + num(R.raid.def), t('kDef').toLowerCase())}${R.raid.vagas && obra('bunker') ? bonus('bunker', '+' + e(obra('bunker').defensePoints)) : ''}<div class="gu-elos">${bt('#calc/raid', t('k_raid'))}</div>`, `<p class="it-dica">${t(R.raid.vagas ? 'iBreak' : 'iCancel')}</p>${decs(R.raid.def)}`));
  if (R.quebra) P.push(parte('raid', t('k_raid'), `${grande('−' + TIRA[x.icon], t('kDef').toLowerCase())}<p class="fraco">${t('iNoFuse')}</p><div class="gu-elos">${bt('#calc/raid', t('k_raid'))}</div>`, tab([[t('iBuild')], [t('kDef')], [t('iQty')], [t('time2'), 'dir']], R.quebra.sort((a, b) => a.d - b.d).map(y => [chip(y.x), `<span class="n">${num(y.d)}</span>`, `<b class="n it-q">${num(y.n)}×</b>`, `<span class="n">${tempo(y.s)}</span>`]))));

  // liberar: o que vem antes, a compra e o que abre depois
  if (R.no) {
    const { no, cam } = R.no, dele = n => it.items.find(i => i.icon === n.item && i.shipment), ps = cam.steps.map(dele).filter(Boolean), dp = R.no.abre.map(n => [n, dele(n)]).filter(y => y[1]), diz = y => e(y.replace(/^tier /, t('level').toLowerCase() + '\u00a0')).replace('price ×3 · Citizens only', t('iCiv'));
    P.push(parte('libera', `<a href="#unlocks/${e(no.id)}">${t('unlocks')}</a>`, `${grande(cam.cost ? din(cam.cost) : t('kStart'), anos ? `${num(anos)} ${t('years')}` : '', 'sinal')}${x.category === 'weapons' && obra('arms-factory')?.weaponDiscount ? bonus('arms-factory', `−${Math.round(obra('arms-factory').weaponDiscount * 100)}%`) : ''}`,
      `<div class="cadeia">${cam.steps.map(n => passo('#unlocks/' + e(n.id), n.item, n.rarity, dele(n) ? rot(dele(n), ps) : e(n.name), (n.cost ? din(n.cost) : t('kStart')) + (n.years ? ` · ${num(n.years)} ${t('years')}` : ''), n === no ? 'on' : '')).join('')}${x.buy ? `<div class="fim"><p>${t('buy')}</p><b class="n">${din(x.buy)}</b><small>${R.compra.length ? R.compra.map(p => p.map(diz).join(' · ')).join('<br>') : no.tier ? `${t('kTier')} ${e(no.tier)}` : ''}</small></div>` : ''}</div>
      ${dp.length ? `<div class="it-dp"><p>${t('iThen')}</p><div class="it-chips">${dp.map(([n, y], _, l) => chip(y, din(n.cost), [x, ...l.map(z => z[1])])).join('')}</div></div>` : ''}`));
  }
  if (R.nivel) P.push(parte('distrito', `${t('level')} ${R.nivel}`, '', tab([[t('iDistr')], [t('fence'), 'dir']], rl.districts.filter(d => d.tier === R.nivel).map(d => [`<a href="#map/${e(d.name.toLowerCase().replace(/ /g, '-'))}"><b>${e(d.name)}</b></a>`, `<b class="n it-q">+${Math.round(d.fence * 100)}%</b>`]))));

  const mks = x.category === 'weapons' && irmaos.length > 1 ? irmaos : [];
  P.push(parte('versoes', t('kVers'), '', tab([[''], [t('buy')], [t('unlocks')], [t('dmg')], [t('mag')], [t('rpm')], [t('sell'), 'dir']], mks.map(i => { const w = ar.weapons.find(y => y.slug === i.slug), n = i.shipment && sh.nodes.find(y => y.item === i.icon), c = n && unlockPath(sh.nodes, n.id); return Object.assign([`<a href="#items/${e(i.slug)}"><b>${e(mk(i.name) || i.name)}</b></a>`, ...[din(i.buy), c ? din(c.cost) + (c.years ? ` · ${num(c.years)} ${t('years')}` : '') : '–', w ? e(w.damage) + (w.pellets > 1 ? ` × ${e(w.pellets)}` : '') : '–', w ? e(w.magazine) : '–', w ? num(Math.round(6e4 / w.cooldownMs)) : '–', din(i.sell)].map(v => `<span class="n">${v}</span>`)], { on: i === x }); }))));

  if (nomapa.length || atr) P.push(parte('venda', t('iSell'), cerca, venda));

  if (G) {
    const mx = G.cols.map(c => { const l = G.l.map(c.v).filter(v => v > 0); return c.menos ? Math.min(...l) : Math.max(...l); });
    const cel = (c, y, i) => { if (c.onde) { const l = hs.heists.filter(h => [...h.guaranteed.items.map(g => g.item), ...h.possible].some(g => g.slug === y.slug)); return l.length ? `<span class="it-lugs">${l.slice(0, 5).map(h => `<a class="lug" href="#heists/${e(h.slug)}" title="${e(h.name)}"><i class="n">${lug(h)}</i></a>`).join('')}${l.length > 5 ? `<span class="n fraco">+${l.length - 5}</span>` : ''}</span>` : ''; } const v = c.v(y), barra = (!c.din || c.barra) && v > 0; return `<b class="n">${mostra(c, v, y)}</b>${barra ? `<i class="barra"><span style="width:${(c.menos ? mx[i] / v : v / mx[i]) * 100}%"></span></i>` : ''}`; };
    const cols = G.cols.filter(c => !c.onde || G.l.some(y => cel(c, y)));
    P.push(parte('compara', t('iCmp'), `<p class="fraco">${j(x.type)}${mk(x.name) && x.category === 'weapons' ? ' ' + mk(x.name) : ''}</p>`, tab([[''], ...cols.map((c, i) => [c.s ? e(atrib(c.s, x)) : t(c.k), c.onde || (i > 2 && i < cols.length - 1) ? 'opc' : '']), ...(contra ? [['', 'it-vs']] : [])], G.l.map(y => Object.assign([chip(y, '', G.l), ...cols.map(c => cel(c, y, G.cols.indexOf(c))), ...(contra ? [y === x ? '' : `<a href="${contra(y)}" aria-label="${t('iCmp')}: ${e(y.name)}">vs</a>`] : [])], { on: y === x })))));
  } else if (muitos) P.push(parte('compara', e(x.name), grande(num(irmaos.length)), chips(irmaos.map(i => `<a class="it-chip ${i === x ? 'on' : ''}" href="#items/${e(i.slug)}">${ic(i.icon, i.rarity, 'mini')}<span>${irmaos.filter(y => y.note === i.note).length > 1 && onde(i).length === 1 ? e(onde(i)[0].name) : sinal(i, [i])}</span></a>`))));

  // guia: o assunto que aponta para o item, para onde ele encaixa ou para o tipo dele
  const lin = gu.langs.indexOf(K.lang()), refs = Object.entries(gu.topics).flatMap(([k, T]) => [[k, T, null, T.see], ...(T.parts || []).map(p => [`${k}/${p.id}`, T, p, p.see])]), vistos = new Map();
  const acha = q => refs.forEach(([h, T, p, see]) => { if (h === q || see?.includes(q)) vistos.has(h) || vistos.set(h, [T, p]); });
  [`items/${x.slug}`, ...(R.troca || R.vira.length || R.enche?.acao ? ['vault/escambo'] : []), ...irmaos.map(i => `items/${i.slug}`), ...(R.raid || R.quebra || /Security System slot/.test(x.text) ? ['calc/raid'] : []), ...(R.faz ? [R.faz.length > 3 ? 'items/chemical-laboratory' : 'calc/grow'] : []), ...(x.slug === 'cash' || R.serve.some(s => s.mais === 'Laundering speedup slots') ? ['calc/laundry'] : []), ...(/Smuggler/.test(x.text) ? ['cargo/venda-de-contrabando'] : []), ...R.serve.filter(s => s.k === 'iFits' && s.mais !== 'Security System').flatMap(s => s.l.map(y => `items/${y.slug}`)), `type/${x.category}`, ...(R.cerca ? ['calc/sell'] : []), ...(R.no ? ['market/remessas', 'market/mercado-clandestino'] : [])].forEach(acha);
  P.push(parte('guia', t('guide'), '', vistos.size && lin >= 0 ? `<div class="it-guias">${[...vistos].slice(0, 3).map(([h, [T, p]]) => `<a href="#guide/${h}"><img src="img/guia/${e(p ? p.pics[0][0] : T.img)}.webp" width="392" height="256" alt="" loading="lazy"><b>${e((p || T).name[lin])}</b>${p ? `<small>${e(T.name[lin])}</small>` : ''}</a>`).join('')}</div>` : ''));

  P.push(parte('mudou', t('changes'), '', tab(null, mud.flatMap(m => m.changes.filter(c => c.slug === x.slug && c.sell && c.sell[0] !== c.sell[1]).map(c => [dia(m.at), `<span class="n">${din(c.sell[0])} → ${din(c.sell[1])}</span>`])))));

  tela.innerHTML = `${trilha(['#items', t('items')], ['#type/' + e(x.category), e(cat(x.category, it.categories[x.category]))], ['', e(x.name)])}${topo}${P.join('')}`;
  scrollTo(0, 0);
  return x;

  // barra = comparado com o melhor da mesma categoria; em tempo, menor é melhor
  function atributos(x, todos, mais) {
    if (!x.stats.length && !mais.length) return '';
    const sts = x.stats.filter(([k, v], i) => !x.stats.slice(0, i).some(([q, w]) => w === v && atrib(q, x) === atrib(k, x)));
    const n1 = s => (/^[×\d.,]+( s| rounds(\/min)?)?$/.test(s) ? parseFloat(s.replace(/[×,]/g, '')) : null), barra = ['weapons', 'vehicles'].includes(x.category), irm = todos.filter(i => i.category === x.category && (i === x || !FUTURO.test(i.name))), arma = i => ar.weapons.find(w => w.slug === i.slug);
    // escopeta: o dano é por chumbo e a recarga é por cartucho
    const conta = (i, k) => { const n = n1(String(i.stats.find(s => s[0] === k)?.[1] ?? '')), w = arma(i); return n && w ? n * (k === 'Damage' ? w.pellets : k === 'Reload' && w.perShell ? w.magazine : 1) : n; };
    return `<div class="atr" style="--k:${sts.length % 4 ? Math.min(sts.length, 5) : 4}">${sts.map(([k, v]) => { const a = conta(x, k), ts = irm.map(i => conta(i, k)).filter(n => n > 0), w = arma(x), p = barra && a > 0 && Math.max(...ts) > Math.min(...ts) ? (/ s$/.test(v) ? Math.min(...ts) / a : a / Math.max(...ts)) * 100 : null; return `<div><p>${e(atrib(k, x))}</p><b class="n">${valor(String(v).replace(/ rounds(\/min)?$/, ''))}${k === 'Damage' && w?.pellets > 1 ? ` × ${e(w.pellets)}` : ''}${k === 'Reload' && w?.perShell ? ` <small>${t('perShell')}</small>` : ''}</b>${p == null ? '' : `<div class="barra"><span style="width:${p}%"></span></div>`}</div>`; }).join('')}${mais.join('')}</div>`;
  }
  // dano por distância e tiros para matar com cada colete
  function tiros(w) {
    const L = 600, H = 150, D = 120, mx = w.damage * w.pellets * 1.25, X = d => (d / D) * L, Y = v => H - (v / mx) * H, v = d => damageAt(w, d) * w.pellets;
    let p = `M0 ${Y(v(0))}`; const cortes = []; for (let d = 1; d <= D; d++) if (v(d) !== v(d - 1)) { p += `H${X(d)}V${Y(v(d))}`; cortes.push(d); } p += `H${L}`;
    const rot = [0, ...cortes].map(d => `<span style="left:${(d / D) * 100}%;bottom:${(v(d) / mx) * 100}%">${v(d)}</span>`).join('');
    return `<div class="grade2"><div><h3>${t('dmgDist')}</h3><div class="curva"><div><svg viewBox="0 0 ${L} ${H}" preserveAspectRatio="none"><path d="${p}V${H}H0Z" fill="var(--chapa2)"/><path d="${p}" fill="none" stroke="var(--sinal)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>${rot}</div><p class="eixo">${[0, 20, 40, 60, 80, 100].map(d => `<span style="left:${(d / D) * 100}%">${d}</span>`).join('')}</p></div></div>
    ${tab([[t('armor')], [t('shots')], [t('heads')], [t('time2'), 'dir']], [null, ...ar.armor].map(a => { const c = ttk(w, 20, a || undefined, false), h = ttk(w, 20, a || undefined, true), y = a && it.items.find(i => i.icon === a.id); return [a ? (y ? `<a href="#items/${e(y.slug)}">${e(a.name)}</a>` : e(a.name)) : t('none'), `<span class="n">${c.shots}</span>`, `<span class="n">${h.shots}</span>`, `<b class="n">${dec(c.ms / 1000, 2)}s</b>`]; }))}</div>`;
  }
}
