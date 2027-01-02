// Chaves e ferramentas de roubo: onde arranjar e o que abre. Só entra o que um arquivo de data/ prova; sem fonte, traço.
import { liga, levar, enche } from './tela-item.js?v=ef5986e1';

// nenhum roubo pede, mas abrem alguma coisa; a frase é a ficha do jogo encurtada
const FORA = { lockpick: 'chLock', 'master-key': 'chMestra' };

// uma linha por chave, sem desenho: teste.mjs confere esta parte
export function chaves(D, salas) {
  const por = s => D.itens.find(i => i.slug === s);
  const slugs = new Set([...D.hs.flatMap(levar).map(y => y.slug), ...salas.map(s => s.slug).filter(s => por(s)?.type === 'Key'), ...Object.keys(FORA)]);
  return [...slugs].map(por).filter(Boolean).map(x => {
    const R = liga(x, D), sala = R.pede.length ? null : salas.find(s => s.slug === x.slug), T = R.troca, partes = T?.l.map(p => p.vazia?.buy * p.n);
    return { x, R, sala, jeito: x.buy ? 'compra' : T ? 'troca' : 'sem', preco: x.buy || (partes?.every(v => v > 0) ? partes.reduce((a, v) => a + v, T.cash || 0) : null) };
  });
}

export async function telaChaves(K) {
  const { $, tela, e, t, num, guarda, espera, dados, ic, din, curto, j, vale, posto, lista, botoes, filtros, capa } = K;
  const [it, hq, sh, ar] = await espera(Promise.all([dados('items'), dados('heists'), dados('shipments').catch(() => ({ nodes: [] })), dados('weapons').catch(() => ({ weapons: [], armor: [] }))]));
  const hs = hq.heists, lug = posto(hs), tem = new Set(lista('tenho')), onde = enche(hs), rs = chaves({ itens: it.items, hs, nos: sh.nodes, ar }, hq.keyRooms);
  const f = { s: 'vale', g: '', p: '' }, certo = h => vale(h) !== '–', valor = r => { const l = r.R.pede.map(y => y.h).filter(certo).map(h => h.potential); return l.length ? Math.max(...l) : null; };
  const casa = h => `<a class="lug" href="#heists/${e(h.slug)}"><i class="n">${lug(h)}</i><b>${e(h.name)}</b></a>`;
  const bolas = (l, n) => `<span class="it-lugs">${l.slice(0, n).map(h => `<a class="lug" href="#heists/${e(h.slug)}" title="${e(h.name)}" aria-label="${e(h.name)}"><i class="n">${lug(h)}</i></a>`).join('')}${l.length > n ? `<span class="n fraco">+${l.length - n}</span>` : ''}</span>`;
  const diz = y => e(y.replace(/^tier /, t('level').toLowerCase() + '\u00a0')).replace('price ×3 · Citizens only', t('iCiv'));

  const abre = ({ x, R, sala }) => {
    if (FORA[x.slug]) return t(FORA[x.slug]);
    const l = sala ? [['iDoor', 0], ['p_safe', sala.safes]] : R.pede.length > 1 ? R.pede[0].abre.map(([k]) => [k, 0]) : R.pede[0].abre;
    return l.map(([k, n]) => `${e(t(k))}${n ? ` <b class="n it-q">×${num(n)}</b>` : ''}`).join(' <span class="fraco">›</span> ');
  };
  const lugar = ({ x, R, sala }) => (sala ? j(x.note) : R.pede.length > 1 ? bolas(R.pede.map(y => y.h).sort((a, b) => lug(a) - lug(b)), 6) : R.pede.length ? casa(R.pede[0].h) : '–');
  const quanto = ({ R }) => { const l = R.pede.map(y => y.h).filter(certo).sort((a, b) => a.potential - b.potential); return !l.length ? '–' : l.length > 1 ? `${vale(l[0])} – ${vale(l.at(-1))}` : vale(l[0], 1); };
  // troca: o que se dá, e onde cada coisa enche
  const dado = p => {
    const F = p.vazia && onde.find(y => y.slug === p.vazia.slug), l = F?.que ? hs.filter(h => F.conta(h)).sort((a, b) => F.conta(b) - F.conta(a) || lug(a) - lug(b)) : [];
    return `<div class="ch-p"><a href="#items/${e(p.x.slug)}">${ic(p.x.icon, p.x.rarity, 'mini')}</a><div><a href="#items/${e(p.x.slug)}"><b>${e(p.x.name)}</b> <b class="n it-q">×${num(p.n)}</b></a>${F ? `<small><span>${num(p.pontos)} ${t('iPts')} · ${t(F.que || 'chCrime')}</span>${l.length ? bolas(l, 3) : ''}</small>` : ''}</div></div>`;
  };
  const como = ({ x, R, jeito, preco }) => {
    if (jeito === 'sem') return '–';
    const livre = R.no?.cam.cost, cab = (v, d) => `<p class="ch-c">${v ? `<b class="ch-n">${din(v)}</b>` : ''}<span>${d}</span></p>`;
    if (jeito === 'compra') return cab(x.buy, [...R.compra.map(p => p.map(diz).join(' · ')), ...(R.compra.length || !x.shipment?.tier ? [] : [`${t('level')} ${e(x.shipment.tier)}`]), ...(livre ? [`<a href="#unlocks/${e(R.no.no.id)}">${t('unlocks')} <b class="n">${din(livre)}</b></a>`] : [])].join('<br>'));
    return cab(preco, `${t('iDoorL')}${preco ? `<br>${t('chPecas')}${R.troca.cash ? ' + ' + din(R.troca.cash) : ''}` : ''}`) + `<div class="ch-ps">${R.troca.l.map(dado).join('')}</div>`;
  };
  const lado = x => { const m = /^(left|right) · /.exec(x.note || ''); return m ? j(x.note).split(' · ')[0] : ''; };

  const casas = [...new Set(rs.flatMap(r => r.R.pede.map(y => y.h)))].sort((a, b) => a.name.localeCompare(b.name));
  tela.innerHTML = `${capa(0, `<h1>${t('keys')} <span class="fraco">${rs.length}</span></h1>`)}<div class="filtros"><span class="grupo">${botoes('s', [['vale', t('chVale')], ['preco', t('chPreco')]], f.s)}</span><span class="grupo">${botoes('g', [['', t('all')], ['compra', t('chCompra')], ['troca', t('chTroca')], ['sem', t('chSem')]], '')}</span><select id="onde" aria-label="${t('place')}"><option value="">${t('hAll')}</option>${casas.map(h => `<option value="${e(h.slug)}">${e(h.name)}</option>`).join('')}</select><a class="bt" href="#heists/tenho" id="dao"></a></div><p class="ch-dica"><a href="#guide/vault/chaves">${t('chCidade')}</a></p><div id="tab" class="quadro"></div>`;
  const dao = () => { $('#dao').innerHTML = `${t('chRoubos')} <span class="n">${hs.filter(h => levar(h).every(g => tem.has(g.slug))).length}</span>`; };
  // chalé sem número na ficha aparece em qualquer chalé do filtro
  const passa = r => (!f.g || r.jeito === f.g) && (!f.p || r.R.pede.some(y => y.h.slug === f.p) || (!!r.sala && /^cottage/.test(f.p)));
  // sem número vai para o fim; preço do menor para o maior, valor do maior para o menor
  const fila = r => (f.s === 'preco' ? r.preco : -valor(r)) || Infinity;
  const pinta = () => {
    const l = rs.filter(passa).sort((a, b) => (fila(a) === fila(b) ? 0 : fila(a) - fila(b)) || valor(b) - valor(a) || a.x.name.localeCompare(b.x.name));
    $('#tab').innerHTML = l.length ? `<table class="ch"><thead><tr><th></th><th>${t('get')}</th><th>${t('iOpens')}</th><th>${t('place')}</th><th>${t('chVale')}</th><th>${t('chTem')}</th></tr></thead><tbody>${l.map(r => `<tr class="${r.jeito}"><td class="ch-i"><a href="#items/${e(r.x.slug)}">${ic(r.x.icon, r.x.rarity)}<span><b>${e(r.x.name)}</b>${lado(r.x) ? `<small>${lado(r.x)}</small>` : ''}</span></a></td><td class="ch-g" data-t="${t('get')}">${como(r)}</td><td class="ch-a">${abre(r)}</td><td class="ch-l">${lugar(r)}</td><td class="ch-v">${valor(r) ? `<b class="ch-n sinal">${quanto(r)}</b>` : '–'}</td><td class="ch-t"><button data-tem="${e(r.x.slug)}" aria-pressed="${tem.has(r.x.slug)}" aria-label="${t('chTem')}: ${e(r.x.name)}${r.x.note ? ' · ' + j(r.x.note) : ''}"><i class="chk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 12.5 4 4 7.5-8.5"/></svg></i></button></td></tr>`).join('')}</tbody></table>` : `<p class="fraco">${t('gNada')}</p>`;
  };
  // a mesma lista que o filtro "Com o que tenho" dos roubos lê
  $('#tab').onclick = ev => { const b = ev.target.closest('[data-tem]'); if (!b) return; const s = b.dataset.tem; tem.has(s) ? tem.delete(s) : tem.add(s); guarda.poe('tenho', JSON.stringify([...tem])); b.setAttribute('aria-pressed', tem.has(s)); dao(); };
  filtros($('.filtros'), f, pinta); $('#onde').onchange = ev => { f.p = ev.target.value; pinta(); };
  dao(); pinta();
}
