// Comparar dois itens: #compare/<um>/<outro>. Grupo, números e nomes são os mesmos da tabela da página do item; arma vai para #guns.
import { cells } from './calc.js?v=ef5986e1';
import { grupo, util, nu, st, pecas } from './tela-item.js?v=ef5986e1';

// atributos que não cabem na tabela da página do item
const MAIS = ['Segments', 'Row upgrade slots', 'Cargo upgrade slots', 'Dirty cash limit', 'Laundering speedup slots', 'Use', 'Draw', 'After use', 'Reuse delay'], MENOS = /^(Use|Draw|After use|Reuse delay)$/;

// { a, b, G } ou null. Um pode estar só no grupo do outro; par que não combina troca o segundo pelo vizinho
export function par(a, b, D) {
  const x = D.itens.find(i => i.slug === a), y = D.itens.find(i => i.slug === b), G = x && grupo(x, D, undefined, true), H = y && grupo(y, D, undefined, true);
  if (x !== y && util(G) && G.l.includes(y)) return { a: x, b: y, G };
  if (x !== y && util(H) && H.l.includes(x)) return { a: x, b: y, G: H };
  return util(G) ? { a: x, b: vizinho(x, G), G } : null;
}
export const vizinho = (x, G) => { const i = G.l.indexOf(x); return G.l[i + 1] || G.l[i - 1]; };

// uma linha por número que os dois têm: { c, v: [a, b], melhor: 0 | 1 | -1 }
export function linhas({ a, b, G }, hs) {
  const achado = y => hs.filter(h => [...h.guaranteed.items.map(g => g.item), ...h.possible].some(g => g.slug === y.slug)).length, valioso = G.cols.some(c => c.onde);
  const preco = c => c.k === 'buy' || (c.k === 'sell' && !valioso), ja = new Set(G.cols.map(c => c.s));
  const extra = MAIS.filter(s => !ja.has(s)).map(s => ({ s, v: y => nu(st(y, s) ?? (s === 'Segments' ? st(y, 'Armor segments') : null)), menos: MENOS.test(s), dois: 1 }));
  const cols = [...G.cols.filter(c => !preco(c)).map(c => (c.onde ? { ...c, k: 'cOnde', v: y => achado(y) || null } : c)), ...(valioso ? [{ k: 'slots', v: y => cells(y.size), menos: 1, tam: 1 }] : []), ...extra, ...G.cols.filter(preco)];
  return cols.map(c => {
    const v = [c.v(a), c.v(b)], menos = c.menos || c.k === 'buy';
    return { c, v, melhor: v.includes(null) || v.includes(undefined) || v[0] === v[1] ? -1 : +(menos ? v[1] < v[0] : v[1] > v[0]) };
  }).filter(({ c, v }) => (c.dois ? v.every(n => n != null) : v.some(n => n != null)) && v.some(n => n !== 0));
}

export async function telaCompara(K, a, b) {
  const { $, tela, e, t, espera, dados, ic, cat, trilha } = K;
  const [it, hq, ar] = await espera(Promise.all([dados('items'), dados('heists').catch(() => ({ heists: [] })), dados('weapons').catch(() => ({ weapons: [], armor: [] }))]));
  const D = { itens: it.items, ar }, x = it.items.find(i => i.slug === a); if (!x) return null;
  if (x.category === 'weapons') { location.replace(`#guns/${x.slug}/${b || ''}`); return x; }
  let P = par(a, b, D); if (!P) { location.replace('#items/' + x.slug); return x; }
  const { sinal, atr, mostra } = pecas(K, it.items);
  const ops = (l, y) => [...l].sort((m, n) => m.name.localeCompare(n.name)).map(z => { const g = l.filter(w => w.name === z.name); return `<option value="${e(z.slug)}" ${z === y ? 'selected' : ''}>${e(z.name)}${g.length > 1 ? ' · ' + sinal(z, g) : ''}</option>`; }).join('');
  tela.innerHTML = `${trilha(['#items', t('items')], ['#type/' + e(x.category), e(cat(x.category, it.categories[x.category]))], ['', t('iCmp')])}<div class="linha entre"><h1>${t('iCmp')}</h1><button class="bt" id="copia">${t('share')}</button></div><div class="cmp"></div>`;
  const pinta = () => {
    const { a, b, G } = P; history.replaceState(history.state, '', `#compare/${a.slug}/${b.slug}`);
    const item = (y, k) => `<section class="cmp-i"><select data-l="${k}" aria-label="${t('item')} ${k === 'a' ? 1 : 2}">${ops(G.l, y)}</select><a href="#items/${e(y.slug)}" title="${e(y.name)}">${ic(y.icon, y.rarity, 'enorme')}</a></section>`;
    const lin = ({ c, v, melhor }) => {
      const mx = Math.max(...v.map(n => n || 0)) || 1, n = i => `<b class="n${melhor === i ? ' ganha' : ''}">${v[i] == null ? '–' : c.tam ? e([a, b][i].size) : mostra(c, v[i], [a, b][i])}</b>`, barra = i => `<i class="${melhor === i ? 'ganha' : ''}"><span style="width:${((v[i] || 0) / mx) * 100}%"></span></i>`;
      return `<div class="cmp-l">${n(0)}${barra(0)}<p>${e(c.s ? atr(c.s, a) : t(c.k))}</p>${barra(1)}${n(1)}</div>`;
    };
    $('.cmp').innerHTML = item(a, 'a') + `<div class="cmp-t">${linhas(P, hq.heists).map(lin).join('')}</div>` + item(b, 'b');
  };
  tela.oninput = ev => {
    const l = ev.target.dataset.l; if (!l) return;
    const n = ev.target.value, fica = l === 'a' ? P.b.slug : P.a.slug, sai = l === 'a' ? P.a.slug : P.b.slug, outro = n === fica ? sai : fica;
    P = l === 'a' ? par(n, outro, D) : par(outro, n, D); pinta(); $(`[data-l=${l}]`).focus();
  };
  $('#copia').onclick = async ev => { if (await navigator.clipboard.writeText(location.href).then(() => true, () => false)) ev.target.textContent = t('copied'); };
  pinta(); scrollTo(0, 0);
  return x;
}
