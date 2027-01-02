// Guia: o que o próprio jogo explica nos painéis. Textos em data/guide.json, imagens em img/guia; K traz as peças de app.js.
let cru;
// texto parado: vem junto com o site publicado (mesma versão do código), não do ramo de dados vivos
const guia = () => (cru ??= fetch('data/guide.json' + new URL(import.meta.url).search).then(r => { if (!r.ok) throw new Error('guide'); return r.json(); }).catch(er => { cru = null; throw er; }));
const foto = (n, tx = '') => `<img src="img/guia/${n}.webp" width="392" height="256" alt="${tx}" loading="lazy">`;

// teclado americano, como o jogo mostra; número = largura em teclas, texto = tecla de largura 1
const linha = (y, ...l) => { let x = 0; return l.flatMap(k => { if (typeof k === 'number') { x += k; return []; } const [id, w] = Array.isArray(k) ? k : [k, 1], r = { id, x, y, w }; x += w; return [r]; }); };
const TECLADO = [
  ...linha(0, 'Esc', 1, 'F1', 'F2', 'F3', 'F4', .5, 'F5', 'F6', 'F7', 'F8', .5, 'F9', 'F10', 'F11', 'F12'),
  ...linha(1.3, '`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', ['Backspace', 2]),
  ...linha(2.3, ['Tab', 1.5], ...'QWERTYUIOP[]', ['\\', 1.5]),
  ...linha(3.3, ['Caps', 1.75], ...'ASDFGHJKL;', "'", ['Enter', 2.25]),
  ...linha(4.3, ['Shift', 2.25], ...'ZXCVBNM,./', ['Shift ', 2.75]),
  ...linha(5.3, ['Ctrl', 1.25], ['Win', 1.25], ['Alt', 1.25], ['Space', 6.25], ['Alt ', 1.25], ['Win ', 1.25], ['Menu', 1.25], ['Ctrl ', 1.25])];
const SETAS = [...linha(4.3, 1, 'Up'), ...linha(5.3, 'Left', 'Down', 'Right')];
const NUMERICO = [...linha(1.3, 'Num', '/ ', '* ', '- '), ...linha(2.3, 'Num7', 'Num8', 'Num9'), ...linha(3.3, 'Num4', 'Num5', 'Num6'), ...linha(4.3, 'Num1', 'Num2', 'Num3'), ...linha(5.3, ['Num0', 2], '. ')];
const SETA = { Up: '↑', Down: '↓', Left: '←', Right: '→' }, MOUSE = ['LMB', 'RMB', 'MMB', 'ScrollUp', 'ScrollDown', 'Back', 'Forward'];
const U = 40;

export async function buscaGuia(q, lang) {
  const g = await guia(), i = g.langs.indexOf(lang), bate = n => n.some(x => x.toLowerCase().includes(q)), r = [];
  for (const [k, x] of Object.entries(g.topics)) {
    if (bate(x.name)) r.push([`#guide/${k}`, x.name[i], '']);
    for (const p of x.parts || []) if (bate(p.name) && !bate(x.name)) r.push([`#guide/${k}/${p.id}`, p.name[i], x.name[i]]);
  }
  const t = g.keys.sets.find(x => x.id === 'other').groups[0].acts.filter(a => bate(a[0])).map(a => ['#guide/controls', g.topics.controls.name[i] + ': ' + a[0][i], a.slice(1).join(' / ')]);
  return [...r.slice(0, 6), ...t.slice(0, 2)];
}

export async function telaGuia(K, qual) {
  const { $, tela, e, t, espera, dados, coisa, rotM, capa } = K, [g, it, hs] = await espera(Promise.all([guia(), dados('items').catch(() => ({ items: [] })), dados('heists').catch(() => ({ heists: [] }))]));
  const i = g.langs.indexOf(K.lang()), l = x => e(x[i]), T = g.topics, x = Object.hasOwn(T, qual ?? '') ? T[qual] : null, daqui = e(location.hash), nova = $('[data-guia]')?.dataset.guia !== location.hash;
  const bt = (h, n) => `<a class="bt" href="#${h}">${n}</a>`;
  // liga com o que o site já tem; nome repetido na mesma lista ganha o número do fim
  const elos = (v = []) => {
    const itens = v.filter(h => h.startsWith('items/')).map(h => it.items.find(y => y.slug === h.slice(6))).filter(Boolean), rep = y => itens.filter(z => z.name === y.name).length > 1 && /-(\d)$/.exec(y.slug)?.[1];
    const outros = v.filter(h => !h.startsWith('items/')).map(h => h.startsWith('guide/') ? bt(h, l(T[h.slice(6)].name)) : h.startsWith('heists/') ? bt(h, e(hs.heists.find(y => y.slug === h.slice(7))?.name || t('heists'))) : bt(h, e(rotM(h))));
    return `${itens.length ? `<div class="gu-itens">${itens.map(y => coisa(y, rep(y) ? ' ' + rep(y) : '')).join('')}</div>` : ''}${outros.length ? `<div class="gu-elos">${outros.join('')}</div>` : ''}`;
  };
  if (!x) {
    tela.innerHTML = `${capa(5, `<h1>${t('guide')}</h1>`)}<div class="gu-grupos" data-guia="${daqui}">${g.groups.map(G => `<section><a class="gu-foto" href="#guide/${G.topics[0]}" tabindex="-1" aria-hidden="true">${foto(T[G.topics[0]].img)}</a><h2>${l(G.name)}</h2>${G.topics.map(k => `<a href="#guide/${k}" data-gu="${k}">${foto(T[k].img)}<b>${l(T[k].name)}</b></a>`).join('')}</section>`).join('')}</div>`;
    // no computador a foto do grupo acompanha o assunto apontado
    tela.querySelectorAll('[data-gu]').forEach(a => { a.onmouseenter = a.onfocus = () => { const f = $('.gu-foto', a.parentElement); f.href = a.href; $('img', f).src = `img/guia/${T[a.dataset.gu].img}.webp`; }; });
    if (nova) scrollTo(0, 0);
    return;
  }
  const ordem = g.groups.flatMap(G => G.topics), G = g.groups.find(G => G.topics.includes(qual)), prox = ordem[(ordem.indexOf(qual) + 1) % ordem.length];
  const tabela = b => `<section class="gu-tab"><h2>${l(b.name)}</h2><table><tbody>${b.rows.map(r => `<tr><th>${l(r[0])}</th><td>${l(r[1])}</td>${b.rows.some(y => y[2]) ? `<td>${r[2] ? `<kbd>${r[2]}</kbd>` : ''}</td>` : ''}</tr>`).join('')}</tbody></table></section>`;
  const barras = b => `<section class="gu-niv"><h2>${l(b.name)}</h2><ol>${b.vals.map((v, n) => `<li><span>${n + 1}</span><b class="n">+${v}%</b><i style="--v:${v / Math.max(...b.vals)}"></i></li>`).join('')}</ol><p class="fraco">${l(b.note)}</p></section>`;
  const parte = p => `<section class="gu-parte" id="g-${p.id}"><div class="gu-tx"><h2>${l(p.name)}</h2><p>${l(p.text)}</p>${p.nums ? `<div class="gu-nums">${p.nums.map(([n, r]) => `<p><b>${n}</b>${l(r)}</p>`).join('')}</div>` : ''}${elos(p.see)}</div><ul class="gu-fotos">${p.pics.map(([n, r]) => `<li>${foto(n)}<span>${l(r)}</span></li>`).join('')}</ul></section>`;
  tela.innerHTML = `<div class="guia" data-guia="${daqui}"><nav aria-label="${t('guide')}">${g.groups.map(G => `<p>${l(G.name)}</p>${G.topics.map(k => `<a href="#guide/${k}" ${k === qual ? 'class="on" aria-current="page"' : ''}>${l(T[k].name)}</a>`).join('')}`).join('')}</nav>
  <article><p class="trilha"><a href="#guide">${t('guide')}</a><i>/</i><span>${l(G.name)}</span></p><h1>${l(x.name)}</h1><p class="desc" id="gu-diz">${l(x.line)}</p>
  ${qual === 'controls' ? '<div id="gu-teclas"></div>' : ''}${x.bars ? barras(x.bars) : ''}${x.tables ? `<div class="gu-tabs">${x.tables.map(tabela).join('')}</div>` : ''}${(x.parts || []).map(parte).join('')}${x.see ? elos(x.see) : ''}
  <a class="gu-prox" href="#guide/${prox}">${l(T[prox].name)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg></a></article></div>`;
  if (qual === 'controls') teclas(K, g.keys, l, l(x.line));
  const alvo = document.getElementById('g-' + location.hash.split('/')[2]);
  if (nova) alvo ? alvo.scrollIntoView() : scrollTo(0, 0);
}

function teclas({ $, tela, e }, D, l, frase) {
  const nome = k => D.labels[k] ? l(D.labels[k]) : e(SETA[k] || k.replace(/^Num(?=\d)/, 'Num ').trim()), separa = k => (k.startsWith('hold:') ? [k.slice(5), 1] : [k, 0]);
  let set = D.sets[0];
  const desenho = () => {
    const faz = {}; set.groups.forEach(G => G.acts.forEach(([n, ...ks]) => ks.forEach(k => { const [id] = separa(k); (faz[id] ??= []).push(l(n)); })));
    const abre = id => (faz[id] ? `<g class="usa" data-t="${e(id)}" tabindex="0" role="button" aria-label="${nome(id)}: ${faz[id].join(', ')}">` : '<g>');
    const bloco = (l2, cols) => `<svg viewBox="0 0 ${cols * U} ${6.3 * U}" style="--c:${cols}" ${l2.some(k => faz[k.id]) ? '' : 'class="vazio"'}>${l2.map(k => `${abre(k.id)}<rect x="${k.x * U + 1.5}" y="${k.y * U + 1.5}" width="${k.w * U - 3}" height="${U - 3}" rx="3"/><text x="${(k.x + k.w / 2) * U}" y="${(k.y + .5) * U + 1}">${e(SETA[k.id] || (/^Num\d/.test(k.id) ? k.id.slice(3) : D.labels[k.id] ? l(D.labels[k.id]) : k.id.trim()))}</text></g>`).join('')}</svg>`;
    // mouse: dois botões, roda (clique, cima, baixo) e os dois laterais
    const M = { LMB: 'M70 12H60A48 48 0 0 0 12 60V104H58V76A12 12 0 0 1 70 64Z', RMB: 'M74 12H84A48 48 0 0 1 132 60V104H86V76A12 12 0 0 0 74 64Z', MMB: 'M62 78H82V94H62Z', ScrollUp: 'M72 66 82 76H62Z', ScrollDown: 'M72 106 62 96H82Z', Forward: 'M0 112H9V142H0Z', Back: 'M0 146H9V176H0Z' };
    const mouse = `<svg viewBox="0 0 ${3.6 * U} ${6.3 * U}" style="--c:3.6"><path class="corpo" d="M12 108H132V180A60 60 0 0 1 12 180Z"/>${MOUSE.map(k => `${abre(k)}<path d="${M[k]}"/></g>`).join('')}</svg>`;
    $('#gu-teclas').innerHTML = `<div class="grupo" role="group">${D.sets.map(s => `<button class="bt ${s === set ? 'on' : ''}" aria-pressed="${s === set}" data-set="${s.id}">${l(s.name)}</button>`).join('')}</div>
    <div class="gu-teclado">${bloco(TECLADO, 15)}${bloco(SETAS, 3)}${bloco(NUMERICO, 4)}${mouse}</div>
    <div class="gu-acoes">${set.groups.map(G => `<section style="--n:${set.groups.length > 1 ? Math.ceil(G.acts.length / 9) : 4}">${set.groups.length > 1 ? `<h2>${l(G.name)}</h2>` : ''}<div>${G.acts.map(([n, ...ks]) => `<p data-ts="${e(ks.map(k => separa(k)[0]).join(' '))}"><span>${l(n)}</span>${ks.map(k => { const [id, seg] = separa(k); return `${seg ? `<small>${l(D.hold)}</small>` : ''}<kbd>${nome(id)}</kbd>`; }).join('')}</p>`).join('')}</div></section>`).join('')}</div><p class="fraco peqn">${l(D.note)}</p>`;
  };
  const acende = (ids, fixa) => {
    const linhas = [...tela.querySelectorAll('[data-ts]')];
    tela.querySelectorAll('#gu-teclas .on:not(.bt)').forEach(y => y.classList.remove('on'));
    tela.querySelectorAll('.usa').forEach(y => y.classList.toggle('on', ids.includes(y.dataset.t)));
    const l2 = fixa ? [fixa] : linhas.filter(y => y.dataset.ts.split(' ').some(k => ids.includes(k)));
    l2.forEach(y => y.classList.add('on'));
    $('#gu-diz').innerHTML = ids.length ? `<kbd>${ids.map(nome).join('</kbd> <kbd>')}</kbd> ${l2.map(y => y.firstChild.innerHTML).join(', ')}` : frase;
  };
  desenho();
  const q = $('#gu-teclas'), mira = ev => { const k = ev.target.closest('.usa'), p = ev.target.closest('[data-ts]'); if (k) acende([k.dataset.t]); else if (p) acende(p.dataset.ts.split(' '), p); };
  q.onmouseover = mira; q.addEventListener('focusin', mira);
  q.onmouseleave = () => acende([]);
  q.onclick = ev => { const b = ev.target.closest('[data-set]'); if (!b) return mira(ev); set = D.sets.find(s => s.id === b.dataset.set); desenho(); acende([]); $(`[data-set=${set.id}]`).focus({ preventScroll: true }); };
}
