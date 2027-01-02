import { WEEK, wipeAt, progress, left, ttk, damageAt, cells, perCell, unlockPath, soma, marca, ramo, ordem, ics, jail, launder, grow, RAID, FENCE } from './calc.js?v=1a3311e7';
import { GL } from './icones.js?v=1a3311e7';
import { TXT } from './texto.js?v=1a3311e7';
import { pessoas } from './mira.js?v=1a3311e7';
import { telaMira } from './tela-mira.js?v=1a3311e7';
import { telaSens } from './tela-sens.js?v=1a3311e7';
import { mapa3d } from './mapa3d.js?v=1a3311e7';

const $ = (s, r = document) => r.querySelector(s);
const tela = $('#tela');
const guarda = { le: k => { try { return localStorage.getItem(k); } catch { return null; } }, poe: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const e = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const url = u => (/^https:\/\//.test(u) ? e(u) : '#');

let lang = Object.hasOwn(TXT, guarda.le('lang') ?? '') ? guarda.le('lang') : (TXT[navigator.language?.slice(0, 2)] ? navigator.language.slice(0, 2) : 'en');
const t = k => TXT[lang][k] ?? TXT.en[k] ?? k;
const num = n => Number(n).toLocaleString(lang);
const din = n => (n == null ? '–' : '$' + num(Math.round(n)));
const dec = (n, k) => n.toLocaleString(lang, { minimumFractionDigits: k, maximumFractionDigits: k });
const curto = n => (n >= 1e6 ? `$${dec(n / 1e6, n >= 1e7 ? 0 : 1)}M` : n >= 1e4 || (n >= 1e3 && n % 1e3 === 0) ? `$${Math.round(n / 1e3)}k` : din(n));
const falta = ms => { const x = left(ms); return x.over ? t('wiped') : x.d ? `${x.d}${t('d')} ${x.h}${t('h')}` : `${x.h}${t('h')} ${String(x.m).padStart(2, '0')}${t('m')}`; };
const quando = ms => new Date(ms).toLocaleString(lang, { weekday: 'short', hour: '2-digit', minute: '2-digit' });
const ha = ms => { const r = new Intl.RelativeTimeFormat(lang, { style: 'short' }), m = Math.floor(ms / 6e4); return m < 60 ? r.format(-m, 'minute') : m < 1440 ? r.format(-Math.floor(m / 60), 'hour') : r.format(-Math.floor(m / 1440), 'day'); };
const dia = ms => new Date(ms).toLocaleDateString(lang, { day: 'numeric', month: 'short' });
const tempo = s => (s >= 60 ? `${Math.floor(s / 60)}m ${s % 60 ? Math.round(s % 60) + 's' : ''}` : `${num(Math.round(s * 10) / 10)}s`);

// vários itens têm o mesmo nome: o nível ou o lugar diferencia
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
const nome = x => { const n = x.note || x.dif || (x.tier && !/Mk\d/.test(x.name) ? ROM[x.tier] : ''); return `<b>${e(x.name)}</b>${n ? ` <span class="fraco">${j(n)}</span>` : ''}${FUTURO.test(x.name) ? ` <i class="selo">${t('unreleased')}</i>` : ''}`; };
// achados por fãs nos arquivos do jogo, não confirmados pela Kefir (fontes-publicas.md)
const FUTURO = /^(PDW90|LM 249|Mansion$|Yacht Key)/;

// ícone do jogo; a linha de baixo é a raridade. "enorme" e "amplo" usam a versão grande (pasta g); se ela faltar, a normal
addEventListener('error', ev => { const x = ev.target; if (x.tagName === 'IMG' && x.src.includes('/items/g/')) x.src = x.src.replace('/items/g/', '/items/'); }, true);
const ic = (i, r, cl = '') => `<span class="ic r${+r || 1} ${cl}">${/^[\w-]+$/.test(i || '') ? `<img src="img/items/${/enorme|amplo/.test(cl) ? 'g/' : ''}${i}.webp" alt="" loading="lazy">` : ''}</span>`;
const CATS = {"weapons":["rc556_m1",4],"ammo-grenades":["frag_grenade_1",5],"armor-bags":["vest5_m1",6],"medicine":["injector_2",5],"keys-tools":["room_key_3",4],"drugs":["drugs_6",5],"valuables":["egg_faberge_1",6],"vehicles":["buletti_soltempra",6],"car-upgrades":["car_turbocharger_2",5],"base":["home_2",4]};
const it0 = {"weapons":"Weapons","ammo-grenades":"Ammo & Grenades","armor-bags":"Armor & Bags","medicine":"Medicine","keys-tools":"Keys & Tools","drugs":"Drugs","valuables":"Valuables","vehicles":"Vehicles","car-upgrades":"Car Upgrades","base":"Base Building"};
const trilha = (...p) => `<p class="trilha">${p.map(([h, n]) => (h ? `<a href="${h}">${n}</a>` : `<span>${n}</span>`)).join('<i>/</i>')}</p>`;
const coisa = (x, resto = '') => `<a class="coisa" href="#items/${e(x.slug)}">${ic(x.icon, x.rarity, 'mini')}<span>${e(x.name)}${resto}</span></a>`;
const soIcones = l => !l.length ? '' : `<span class="fila">${l.map(x => `<a href="#items/${e(x.slug)}" title="${e(x.name)}">${ic(x.icon, x.rarity, 'mini')}</a>`).join('')}</span>`;
const quadro = (titulo, linhas, cab) => (linhas.length ? `<section class="quadro"><h2>${titulo}</h2><div class="rola"><table>${cab ? `<thead><tr>${cab.map(x => `<th>${x}</th>`).join('')}</tr></thead>` : ''}<tbody>${linhas.map(l => `<tr>${l.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>` : '');
const faixaQtd = (a, b) => (a === b || b == null ? num(a) : `${num(a)}–${num(b)}`);
// textos que vêm do jogo em inglês; a tradução fica em data/lingua-xx.json
let jogo = {};
const g_ = s => jogo[s] ?? s, j = s => e(g_(s));
const valor = s => (/^\d{1,3}(,\d{3})+$/.test(s) ? num(s.replace(/,/g, '')) : /^×?\d+\.\d+( s)?$/.test(s) ? e(s).replace(/\d+\.\d+/, n => dec(+n, n.split('.')[1].length)) : j(s));
// faixa com a arte oficial do jogo
const capa = (n, h) => `<div class="capa" style="--foto:url(img/steam/${n}.jpg);--y:${{ 0: 31, 1: 30, 3: 43, 5: 62, 8: 30 }[n] ?? 38}%">${h}</div>`;
const estat = x => TXT[lang].st?.[x] ?? g_(x);
const lista = k => { try { const v = JSON.parse(guarda.le(k)); return Array.isArray(v) ? v : []; } catch { return []; } };
const cat = (k, v) => t('c_' + k) === 'c_' + k ? v : t('c_' + k);

const niveis = d => { const q = {}; d.items.forEach(x => { q[x.name] = (q[x.name] || 0) + 1; }); d.items.forEach(x => { if (q[x.name] > 1 && !x.note && !x.tier) x.dif = RAR[x.rarity]; }); return d; };
const cache = {};
const VIVO = 'https://raw.githubusercontent.com/tchubirs/tchubirs.github.io/robrun-dados/public/data/';
const perto = n => fetch(`data/${n}.json`);
const busca1 = n => n.startsWith('lingua-') ? perto(n) : fetch(VIVO + n + '.json', { signal: AbortSignal.timeout(8000) }).then(r => r.ok ? r : perto(n), () => perto(n));
function dados(n, novo) {
  const velho = cache[n];
  if (velho && !novo) return velho;
  const p = busca1(n).then(r => { if (!r.ok) throw new Error(n); return r.json(); }).then(x => (n === 'items' ? niveis(x) : x));
  if (velho) return p.then(() => (cache[n] = p), () => velho);
  p.catch(() => { if (cache[n] === p) delete cache[n]; });
  return (cache[n] = p);
}
// 1: se a pessoa já trocou de página enquanto o dado vinha, não desenha por cima
const SAIU = Symbol('saiu');
let vez = 0, vivo = null;
const espera = p => { const m = vez; return p.then(x => { if (m !== vez) throw SAIU; return x; }); };

const lot = o => `<span class="lot o${o}"><i>${[0, 1, 2, 3].map(i => `<b class="${i <= o ? 'x' : ''}"></b>`).join('')}</i>${t('o' + o)}</span>`;
const sem = s => `<div class="sem"><span style="width:${progress(s, Date.now()) * 100}%"></span></div>`;
const meu = () => guarda.le('server');
const CALC = ['prison', 'laundry', 'raid', 'grow', 'sell', 'sens'];
const MENUS = [['servers', ['home', 'servers']], ['items', ['items', ...Object.keys(CATS).map(k => 'type/' + k)]], ['world', ['map', 'heists', 'bag', 'unlocks', 'guns']], ['tools', [...CALC.map(k => 'calc/' + k), 'crosshair', 'status', 'card']]];

function linhaServidor(s, agora) {
  return `<tr data-v="${s.k}" class="${s.k === meu() ? 'meu' : ''}"><td><b>${e(s.n)}</b> <span class="fraco n">${cod(s)}</span></td><td class="n" style="white-space:nowrap">${falta(wipeAt(s) - agora)}</td><td>${lot(s.o)}</td></tr>`;
}
function escolher(sv) {
  tela.innerHTML = `<div class="abre"><section class="escolhe" style="--foto:url(img/steam/5.jpg)"><h1>${t('home')}</h1><input id="qual" type="search" placeholder="${t('pickHint')}" autocomplete="off"><table><tbody id="ops"></tbody></table></section><div class="portas">${[['heists', 0, 'heists'], ['type/weapons', 1, 'guns'], ['map', 9, 'map'], ['bag', 3, 'bag']].map(([h, n, k]) => `<a href="#${h}" style="--foto:url(img/steam/${n}.jpg)">${t(k)}</a>`).join('')}</div></div>`;
  const q = $('#qual');
  const pinta = () => { const a = acha(sv.servers, q.value).slice(0, 8); $('#ops').innerHTML = q.value ? a.map(s => linhaServidor(s, Date.now())).join('') : ''; };
  q.oninput = pinta; if (matchMedia('(min-width:900px)').matches) q.focus();
}
// aceita também o nome que o jogo mostra: "us-0 5846", "EU-03884"
// do jeito que o jogo escreve no menu: US-0 5846
const cod = s => { const n = String(s.id).padStart(5, '0'); return (s.r === 'eu' ? 'EU-' : 'US-') + n.slice(0, -4) + ' ' + n.slice(-4); };
const acha = (l, q) => { q = q.trim().toLowerCase(); const j = /^(us|na|eu)[-\s]?\d*[-\s]+0*(\d+)$/.exec(q), r = j && (j[1] === 'eu' ? 'eu' : 'na'); return !q ? [] : j ? l.filter(s => s.r === r && String(s.id).startsWith(j[2])) : l.filter(s => String(s.id).startsWith(q) || s.n.toLowerCase().includes(q)); };
const abertos = sv => { const g = Date.now(); return sv.servers.filter(s => s.t <= g && wipeAt(s) > g); };
const proximo = sv => { const l = Object.values(sv.next).filter(x => x > Date.now()); return l.length ? falta(Math.min(...l) - Date.now()) : '–'; };

function curva(pts) {
  pts = (pts || []).filter(p => p[1] > 0); const fim = pts.at(-1)?.[0]; pts = pts.filter(p => fim - p[0] < 6048e5);
  if (!pts.length || !(Date.now() - fim < 1728e5)) return '';
  const H = Math.round((fim - pts[0][0]) / 36e5) + 1, lug = p => Math.round((p[0] - pts[0][0]) / 36e5), mx = Math.max(...pts.map(p => p[1])), L = 600, A = 110, w = L / H, alt = v => (v / mx) * (A - 14);
  const d = pts.map(p => `M${(lug(p) * w).toFixed(2)} ${A}v${-alt(p[1]).toFixed(1)}h${(w * .7).toFixed(2)}V${A}z`).join('');
  const pot = 10 ** Math.floor(Math.log10(mx)), passo = pot * (mx / pot >= 4 ? 2 : 1), marcas = [1, 2, 3, 4].map(k => k * passo).filter(v => v <= mx);
  const dias = []; pts.forEach((p, i) => { const k = new Date(p[0]); if (i && k.getDate() !== new Date(pts[i - 1][0]).getDate()) dias.push([lug(p) / H, k.toLocaleDateString(lang, { weekday: 'short' }).replace('.', '')]); });
  return `<p class="fraco n pico">${t('peak7')} <b>${num(mx)}</b></p><div class="horas"><svg viewBox="0 0 ${L} ${A}" preserveAspectRatio="none" width="100%" height="${A}" role="img" aria-label="${t('online')}, 7 d"><path d="${d}" fill="var(--n1)"/></svg>${marcas.map(v => `<span class="n" style="bottom:${alt(v)}px">${curto(v).slice(1)}</span>`).join('')}</div><div class="eixo">${dias.filter(x => x[0] > .02 && x[0] < .95).map(x => `<span style="left:${x[0] * 100}%">${x[1]}</span>`).join('')}</div>`;
}
const agoraJoga = st => (st.players && Date.now() - (st.playersAt || 0) < 36e5 ? num(st.players) : '–');
const blocoJogo = st => `<section class="chapa"><div class="linha entre"><h2>${t('online')}</h2>${/^online$/i.test(st.status?.label || 'online') ? '' : `<span class="sinal">${e(st.status.label)}</span>`}</div><p class="grande" style="margin:12px 0 10px">${agoraJoga(st)}</p>${curva(st.curve)}</section>`;
const blocoNovas = (st, q = 8) => `<section class="chapa"><h2 style="margin-bottom:14px">${t('news')}</h2><div class="novas">${(st.news || []).slice(0, q).map(n => `<a class="linha entre" style="flex-wrap:nowrap" href="${url(n.url)}" target="_blank" rel="noopener"><span>${e(n.title)}</span><span class="fraco n">${dia(n.at)}</span></a>`).join('')}</div>${st.build?.at && dia(st.build.at) !== dia(st.news?.[0]?.at || 0) ? `<p class="fraco" style="margin:16px 0 0">${t('patch')}: ${dia(st.build.at)}</p>` : ''}</section>`;
const mini = (titulo, l) => `<section class="chapa"><h2 style="margin-bottom:8px">${titulo}</h2><table><tbody>${l.map(s => linhaServidor(s, Date.now())).join('')}</tbody></table></section>`;
const conta = ms => { const x = left(ms); return x.d ? `${x.d}<small>${t('d')}</small>${x.h}<small>${t('h')}</small>` : `${x.h}<small>${t('h')}</small>${String(x.m).padStart(2, '0')}<small>${t('m')}</small>`; };
const acoes = s => `<div class="linha"><button class="bt" data-cal="${s.k}">${t('calendar')}</button><button class="bt" data-link="${s.k}">${t('share')}</button><button class="bt ${guarda.le('avisa') === '1' ? 'on' : ''}" data-avisa ${AVISO ? '' : 'hidden'} title="${t('kAlertTip')}">${t('kAlert')}</button><button class="bt" data-troca>${t('change')}</button></div>`;
const rotulo = s => `<h1>${e(s.n)} <span class="fraco n">${cod(s)}</span></h1><span class="fraco">${t(s.r)} · ${t(s.v ? 'seasoned' : 'fresh')}</span>${lot(s.o)}`;

// início: o servidor da pessoa, as categorias e o que mais vale
async function home() {
  const [sv, st] = await espera(Promise.all([dados('servers'), dados('state').catch(() => ({}))]));
  const l = abertos(sv), g = Date.now(), s = l.find(x => x.k === meu()), novos = l.filter(x => !x.v && (!s || x.r === s.r)).sort((a, b) => b.t - a.t);
  if (s) tela.innerHTML = `<div class="ini-a"><div class="prin"><section class="chapa foto" style="--foto:url(img/steam/5.jpg)"><div class="linha">${rotulo(s)}</div>
    <p class="fraco" style="margin:22px 0 0">${t('wipesIn')} · <b class="quando">${quando(wipeAt(s))}</b></p><div class="conta" data-conta="${wipeAt(s)}">${conta(wipeAt(s) - g)}</div>
    ${sem(s)}<div class="dias n">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span>${t('day')} ${i}</span>`).join('')}</div>
    <div class="linha entre" style="margin-top:22px">${acoes(s)}</div></section></div>
    <div class="lado">${blocoJogo(st)}${blocoNovas(st, 4)}${mini(t('soon'), [...novos].reverse().slice(0, 5))}</div></div>`;
  else { escolher(sv); if (meu()) $('.escolhe').insertAdjacentHTML('afterbegin', `<p class="sinal">${t('gone')}</p>`); }
  const [it, hs] = await espera(Promise.all([dados('items').catch(() => ({ items: [], categories: {} })), dados('heists').catch(() => ({ heists: [] }))]));
  const loot = it.items.filter(x => x.category === 'valuables' && perCell(x) && x.type !== 'Cash' && x.type !== 'Casino Chip').sort((a, b) => perCell(b) - perCell(a)).slice(0, s ? 10 : 8);
  const rb = [...hs.heists].sort((a, b) => b.potential - a.potential).slice(0, 8);
  const tipos = `<div class="tipos">${Object.entries(it.categories).map(([k, v]) => `<a href="#type/${e(k)}">${ic(...(CATS[k] || []))}<span>${e(cat(k, v))}<small>${it.items.filter(x => x.category === k).length}</small></span></a>`).join('')}</div>`;
  if (s) $('.prin').insertAdjacentHTML('beforeend', `<h2><a href="#bag">${t('bag')}</a> <span class="fraco">${t('perSlot').toLowerCase()}</span></h2><div class="cartoes">${loot.map(x => cartaoItem(x, perCell(x))).join('')}</div>`);
  tela.insertAdjacentHTML('beforeend', `${s ? '' : tipos}<div class="grade2">${s ? '' : quadro(`<a href="#bag">${t('bag')}</a> <span class="fraco">${t('perSlot').toLowerCase()}</span>`, loot.map(x => [coisa(x), `<b class="n sinal">${din(perCell(x))}</b>`]))}
  ${quadro(`<a href="#heists">${t('heists')}</a>`, rb.map(x => [`<a href="#heists/${e(x.slug)}"><b>${e(x.name)}</b></a>`, levar(x).length ? soIcones(levar(x)) : `<span class="fraco">${t('nothing')}</span>`, `<b class="n sinal">${curto(x.potential)}</b>`]))}${s ? `<div class="quadro">${mini(t('justOpened'), novos.slice(0, 5))}${mini(t('quiet'), [...novos].sort((a, b) => a.o - b.o || b.t - a.t).slice(0, 5))}</div>` : ''}</div>
  ${s ? '' : `<div class="grade3">${mini(t('justOpened'), novos.slice(0, 5))}${mini(t('soon'), [...novos].reverse().slice(0, 5))}${blocoNovas(st)}</div>`}`);
}

/* ---------- tabelas ---------- */
function tabela(el, cols, linhas, ini, limite = 60, corte) {
  let ord = ini, lim = limite;
  const pinta = () => {
    const c = cols[ord.c], l = [...linhas()].sort((a, b) => { const x = c.v(a), y = c.v(b); if (x == null) return 1; if (y == null) return -1; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * ord.s; });
    el.innerHTML = `<div class="rola"><table><thead><tr>${cols.map((k, i) => `<th data-o="${i}" tabindex="0" ${i === ord.c ? `aria-sort="${ord.s > 0 ? 'ascending' : 'descending'}"` : ''} class="${i === ord.c ? 'on' : ''} ${k.cl || ''}">${k.t}</th>`).join('')}</tr></thead><tbody>${l.slice(0, lim).map((x, i) => `${corte && ord === ini && corte.de(x) && (!i || !corte.de(l[i - 1])) ? `<tr class="corte"><td colspan="${cols.length}">${corte.nome}</td></tr>` : ''}<tr ${x.k ? `data-v="${x.k}" tabindex="0"` : ''}>${cols.map(k => `<td class="${k.cl || ''}">${k.h(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${l.length > lim ? `<p><button class="bt" data-mais>${t('more')} (${l.length - lim})</button></p>` : ''}`;
  };
  el.onclick = ev => { const th = ev.target.closest('th[data-o]'); if (th) { const c = +th.dataset.o; ord = { c, s: c === ord.c ? -ord.s : typeof cols[c].v(linhas()[0] || {}) === 'string' ? 1 : -1 }; pinta(); el.querySelector(`th[data-o="${c}"]`).focus(); } else if (ev.target.closest('[data-mais]')) { lim += 120; pinta(); } };
  pinta(); return pinta;
}
function grade(el, linhas, cartao, limite = 48) {
  let lim = limite;
  const pinta = () => { const l = linhas(); el.innerHTML = `<div class="cartoes">${l.slice(0, lim).map(cartao).join('')}</div>${l.length > lim ? `<p><button class="bt" data-mais>${t('more')} (${l.length - lim})</button></p>` : ''}`; };
  el.onclick = ev => { if (ev.target.closest('[data-mais]')) { lim += 96; pinta(); } };
  pinta(); return zera => { if (zera) lim = limite; pinta(); };
}
const botoes = (nome, ops, at) => ops.map(([v, r]) => `<button class="bt ${v === at ? 'on' : ''}" data-f="${nome}" data-val="${v}">${r}</button>`).join('');
function filtros(el, f, pinta) { el.addEventListener('click', ev => { const b = ev.target.closest('[data-f]'); if (!b) return; f[b.dataset.f] = b.dataset.val; el.querySelectorAll(`[data-f="${b.dataset.f}"]`).forEach(x => x.classList.toggle('on', x === b)); pinta(true); }); }

async function servers() {
  const sv = await espera(dados('servers')), f = { r: '', v: '', o: '' }; let l = abertos(sv), g = Date.now();
  tela.innerHTML = `${capa(8, `<h1>${t('servers')} <span class="fraco" id="tot">${l.length}</span></h1><span class="prox">${t('next')} <b class="n sinal" id="prox">${proximo(sv)}</b></span>`)}
  <div class="filtros"><span class="grupo"><small>${t('region')}</small>${botoes('r', [['', t('all')], ['eu', t('eu')], ['na', t('na')]], '')}</span><span class="grupo"><small>${t('type')}</small>${botoes('v', [['', t('all')], ['0', t('fresh')], ['1', t('seasoned')]], '')}</span><span class="grupo"><small>${t('crowd')}</small>${botoes('o', [['', t('all')], ...[0, 1, 2, 3].map(i => [String(i), `${lot(i)} <span class="fraco n" data-lot="${i}"></span>`])], '')}</span></div><div id="tab"></div><p class="fraco">${t('estWipe')}</p>`;
  const passa = x => (!f.r || x.r === f.r) && (!f.v || x.v === +f.v), tb = tabela($('#tab'), [
    { t: t('server'), v: x => x.n, h: x => `<b>${e(x.n)}</b> <span class="fraco n">${x.id}</span><small class="cel">${t(x.r)} · ${t(x.v ? 'seasoned' : 'fresh')} · ${ha(g - x.t)}</small>` }, { t: t('region'), v: x => t(x.r), h: x => t(x.r), cl: 'opc' }, { t: t('type'), v: x => x.v, h: x => t(x.v ? 'seasoned' : 'fresh'), cl: 'opc' }, { t: t('opened'), v: x => x.t, h: x => `<span class="ha">${ha(g - x.t)}</span>`, cl: 'opc' },
    { t: t('wipesIn'), v: x => wipeAt(x), h: x => `<b class="n">${falta(wipeAt(x) - g)}</b> <span class="fraco opc">${quando(wipeAt(x))}</span>` },
    { t: t('crowd'), v: x => x.o, h: x => lot(x.o) + (x.f ? ` <span class="fraco opc" style="margin-left:10px">${t('filled').toLowerCase()} ${falta(x.f - x.t)}</span>` : '') }],
    () => l.filter(x => passa(x) && (!f.o || x.o === +f.o)), { c: 3, s: -1 });
  const pinta = () => { tela.querySelectorAll('[data-lot]').forEach(s => { s.textContent = l.filter(x => passa(x) && x.o === +s.dataset.lot).length; }); tb(); }; pinta();
  filtros($('.filtros'), f, pinta);
  vivo = async () => { const x = await espera(dados('servers')); l = abertos(x); g = Date.now(); $('#tot').textContent = l.length; $('#prox').textContent = proximo(x); pinta(); };
}
const cartaoItem = (x, v = x.sell) => `<a class="cartao" href="#items/${e(x.slug)}">${ic(x.icon, x.rarity, 'topo')}<span class="tx">${nome(x)}</span><b class="preco n">${v ? din(v) : '–'}</b></a>`;
const type = k => items(null, k);
async function items(slug, tipo) {
  if (slug) return ficha(slug);
  const it = await espera(dados('items')), f = { y: '', q: '', s: 'sell', r: '' }, val = { sell: x => x.sell, slot: perCell, buy: x => x.buy };
  const base = it.items.filter(x => !tipo || x.category === tipo), ys = tipo ? [...new Set(base.map(x => x.type).filter(Boolean))] : [];
  tela.innerHTML = `${capa(tipo === 'vehicles' ? 5 : 3, `<h1>${tipo ? e(cat(tipo, it.categories[tipo])) : t('items')} <span class="fraco">${base.length}</span></h1>`)}
  <div class="filtros"><input id="q" type="search" placeholder="${t('filter')}"><span class="grupo">${botoes('s', [['sell', t('sell')], ['slot', t('perSlot')], ['buy', t('buy')]], 'sell')}</span><span class="grupo">${botoes('r', [['', t('all')], ...[1, 2, 4, 5, 6].filter(n => base.some(x => x.rarity === n)).map(n => [String(n), `<span class="t${n}">${j(RAR[n])}</span>`])], '')}</span>${ys.length > 1 ? `<span class="grupo">${botoes('y', [['', t('all')], ...ys.map(y => [e(y), j(y)])], '')}</span>` : ''}</div><div id="tab"></div>`;
  if (tipo === 'vehicles') return frota(base);
  const pinta = grade($('#tab'), () => base.filter(x => (!f.y || x.type === f.y) && (!f.r || x.rarity === +f.r) && (!f.q || x.name.toLowerCase().includes(f.q))).sort((a, b) => FUTURO.test(a.name) - FUTURO.test(b.name) || (val[f.s](b) || 0) - (val[f.s](a) || 0)), x => cartaoItem(x, val[f.s](x)), 96);
  filtros($('.filtros'), f, pinta); $('#q').oninput = ev => { f.q = ev.target.value.trim().toLowerCase(); pinta(true); };
}
const RAR = ['', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Exotic'];
function frota(base) {
  const v = (x, k) => { const s = x.stats.find(y => y[0] === k); return s ? parseFloat(s[1]) : null; }, col = ['Top speed', 'Acceleration', 'Handling', 'Inventory rows', 'Cargo slots'];
  const mx = Object.fromEntries(col.map(k => [k, Math.max(...base.map(x => v(x, k) || 0))]));
  $('.filtros').remove(); $('#tab').style.marginTop = '18px';
  $('#tab').innerHTML = `<div class="frota">${[...base].sort((a, b) => a.buy - b.buy).map(x => `<a class="cartao" href="#items/${e(x.slug)}">${ic(x.icon, x.rarity, 'topo amplo')}<span class="cab"><b>${e(x.name)}</b><span><small>${t('buy')}</small> <b class="n sinal">${curto(x.buy)}</b></span></span><span class="meds">${col.map(k => `<span class="med"><span>${e(estat(k))}</span><b class="n">${v(x, k) ?? '–'}</b><i class="barra"><span style="width:${((v(x, k) || 0) / mx[k]) * 100}%"></span></i></span>`).join('')}<span class="med"><span>${t('sell')}</span><b class="n">${x.sell ? curto(x.sell) : '–'}</b></span></span></a>`).join('')}</div>`;
}
const comoPega = g => g.buy ? `<b class="n">${din(g.buy)}</b> <span class="fraco">${(g.purchase || []).map(p => p.map(x => (lang === 'en' ? e(x) : j(x).replace(/^tier /, t('level').toLowerCase() + '\u00a0'))).join(' · ')).join('<br>')}</span>` : g.barter ? `<span class="fila">${g.barter.parts.map(p => coisa(p, ` ×${num(p.qty || 1)}`)).join('')}${g.barter.cash ? `<b class="n">${din(g.barter.cash)}</b>` : ''}</span>` : '–';
// barra = comparado com o melhor da mesma categoria; em tempo, menor é melhor
function atributos(x, todos, ar) {
  if (!x.stats.length) return '';
  const nu = s => (/^[×\d.,]+( s| rounds(\/min)?)?$/.test(s) ? parseFloat(s.replace(/[×,]/g, '')) : null), barra = ['weapons', 'vehicles'].includes(x.category), irm = todos.filter(i => i.category === x.category && (i === x || !FUTURO.test(i.name))), arma = i => ar.weapons.find(w => w.slug === i.slug);
  // escopeta: o dano é por chumbo e a recarga é por cartucho
  const conta = (i, k) => { const n = nu(String(i.stats.find(s => s[0] === k)?.[1] ?? '')), w = arma(i); return n && w ? n * (k === 'Damage' ? w.pellets : k === 'Reload' && w.perShell ? w.magazine : 1) : n; };
  return `<section class="quadro"><h2>${t('stats')}</h2><div class="atr" style="--k:${x.stats.length % 4 ? Math.min(x.stats.length, 5) : 4}">${x.stats.map(([k, v]) => { const a = conta(x, k), ts = irm.map(i => conta(i, k)).filter(n => n > 0), w = arma(x), p = barra && a > 0 && Math.max(...ts) > Math.min(...ts) ? (/ s$/.test(v) ? Math.min(...ts) / a : a / Math.max(...ts)) * 100 : null; return `<div><p>${e(estat(k))}</p><b class="n">${valor(String(v).replace(/ rounds(\/min)?$/, ''))}${k === 'Damage' && w?.pellets > 1 ? ` × ${w.pellets}` : ''}${k === 'Reload' && w?.perShell ? ` <small>${t('perShell')}</small>` : ''}</b>${p == null ? '' : `<div class="barra"><span style="width:${p}%"></span></div>`}</div>`; }).join('')}</div></section>`;
}
// dano por distância e tiros para matar com cada colete
function tiros(ar, slug) {
  const w = ar.weapons.find(y => y.slug === slug); if (!w) return '';
  const L = 600, H = 150, D = 120, mx = w.damage * w.pellets * 1.25, X = d => (d / D) * L, Y = v => H - (v / mx) * H, v = d => damageAt(w, d) * w.pellets;
  let p = `M0 ${Y(v(0))}`; const cortes = []; for (let d = 1; d <= D; d++) if (v(d) !== v(d - 1)) { p += `H${X(d)}V${Y(v(d))}`; cortes.push(d); } p += `H${L}`;
  const rot = [0, ...cortes].map(d => `<span style="left:${(d / D) * 100}%;bottom:${(v(d) / mx) * 100}%">${v(d)}</span>`).join('');
  return `<div class="grade2"><section class="quadro"><h2>${t('dmgDist')}</h2><div class="curva"><div><svg viewBox="0 0 ${L} ${H}" preserveAspectRatio="none"><path d="${p}V${H}H0Z" fill="var(--chapa2)"/><path d="${p}" fill="none" stroke="var(--sinal)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>${rot}</div><p class="eixo">${[0, 20, 40, 60, 80, 100].map(d => `<span style="left:${(d / D) * 100}%">${d}</span>`).join('')}</p></div></section>
  ${quadro(`${t('duel')} <span class="fraco">${t('distance').toLowerCase()} 20</span>`, [null, ...ar.armor].map(a => { const c = ttk(w, 20, a || undefined, false), h = ttk(w, 20, a || undefined, true); return [a ? e(a.name) : t('none'), `<span class="n">${c.shots}</span>`, `<span class="n">${h.shots}</span>`, `<b class="n">${dec(c.ms / 1000, 2)}s</b>`]; }), [t('armor'), t('shots'), t('heads'), t('time2')])}</div><p class="fraco peqn">${t('est')} · <a href="#guns/${e(slug)}">${t('compare')}</a></p>`;
}
async function ficha(slug) {
  const [it, hs, sh, mud, ar] = await espera(Promise.all([dados('items'), dados('heists').catch(() => ({ heists: [] })), dados('shipments').catch(() => ({ nodes: [] })), dados('price-changes').catch(() => []), dados('weapons').catch(() => ({ weapons: [], armor: [] }))]));
  const x = it.items.find(i => i.slug === slug); if (!x) return items();
  $('#menu .on')?.classList.remove('on'); $(`#menu a[href="#type/${x.category}"]`)?.classList.add('on'); rolaMenu();
  const casa = h => `<a href="#heists/${e(h.slug)}"><b>${e(h.name)}</b></a>`;
  const onde = hs.heists.map(h => {
    if (slug === 'cash' && h.guaranteed.cash[1]) return [casa(h), faixaQtd(...h.guaranteed.cash), t('sure')];
    const g = h.guaranteed.items.find(i => i.item.slug === slug); if (g) return [casa(h), faixaQtd(...g.qty), t('sure')];
    const s = h.spots.flatMap(p => p.loot).find(i => i.slug === slug); if (s) return [casa(h), faixaQtd(s.min, s.max), t('sure')];
    return h.possible.some(i => i.slug === slug) ? [casa(h), '–', t('chance')] : null;
  }).filter(Boolean);
  const usos = hs.heists.map(h => [h, levar(h).find(g => g.slug === slug)]).filter(y => y[1]), g = usos[0]?.[1], no = sh.nodes.find(n => n.item === x.icon);
  const raiz = n => n.replace(/ Mk\d$/, ''), irmaos = it.items.filter(i => raiz(i.name) === raiz(x.name) && i.category === x.category);
  const perto = it.items.filter(i => i.type === x.type && i !== x && !irmaos.includes(i)).sort((a, b) => Math.abs((a.sell || 0) - (x.sell || 0)) - Math.abs((b.sell || 0) - (x.sell || 0))).slice(0, 6);
  const hist = mud.flatMap(m => m.changes.filter(c => c.slug === x.slug && c.sell && c.sell[0] !== c.sell[1]).map(c => [dia(m.at), `<span class="n">${din(c.sell[0])} → ${din(c.sell[1])}</span>`]));
  const lin = (k, v) => `<tr><td>${k}</td><td class="n">${v}</td></tr>`;
  const cam = no && unlockPath(sh.nodes, no.id), mks = x.category === 'weapons' && irmaos.length > 1 ? irmaos : [];
  tela.innerHTML = `${trilha(['#items', t('items')], ['#type/' + e(x.category), e(cat(x.category, it.categories[x.category]))], ['', e(x.name)])}
  <div class="ficha"><aside>${ic(x.icon, x.rarity, 'enorme')}<table class="dados"><tbody>${lin(t('sell'), x.sell ? `<b class="sinal">${din(x.sell)}</b>` : '–')}${x.buy ? lin(t('buy'), din(x.buy)) : ''}${perCell(x) ? lin(t('perSlot'), din(perCell(x))) : ''}${x.size ? lin(t('slots'), e(x.size)) : ''}${x.stack > 1 ? lin(t('stack'), x.stack) : ''}${RAR[x.rarity] ? lin(t('rarity'), `<span class="t${+x.rarity}">${j(RAR[x.rarity])}</span>`) : ''}${x.type ? lin(t('type'), j(x.type)) : ''}${no ? lin(t('unlockPrice'), `<a href="#unlocks/${e(no.id)}">${din(no.cost)}${no.years ? ` · ${no.years} ${t('years')}` : ''}</a>`) : ''}</tbody></table></aside>
  <div><h1>${nome(x)}</h1>${['weapons', 'vehicles'].includes(x.category) ? '<div class="desc"></div>' : `<p class="desc">${j(x.text)}</p>`}
  ${irmaos.length > 1 ? `<div class="niveis">${irmaos.map(i => `<a class="${i === x ? 'on' : ''}" href="#items/${e(i.slug)}">${ic(i.icon, i.rarity)}<span>${j(i.note || i.dif || /Mk\d$/.exec(i.name)?.[0] || ROM[i.tier] || i.name)}</span></a>`).join('')}</div>` : ''}
  ${atributos(x, it.items, ar)}${tiros(ar, slug)}
  ${quadro(t('kVers'), mks.map(i => { const w = ar.weapons.find(y => y.slug === i.slug), n = sh.nodes.find(y => y.item === i.icon); return [`<a href="#items/${e(i.slug)}" class="${i === x ? 'sinal' : ''}"><b>${e(/Mk\d$/.exec(i.name)?.[0] || i.name)}</b></a>`, ...[din(i.buy), din(n && unlockPath(sh.nodes, n.id).cost) + (n && unlockPath(sh.nodes, n.id).years ? ` · ${num(unlockPath(sh.nodes, n.id).years)} ${t('years')}` : ''), w ? w.damage + (w.pellets > 1 ? ` × ${w.pellets}` : '') : '–', w ? w.magazine : '–', w ? num(Math.round(6e4 / w.cooldownMs)) : '–', din(i.sell)].map(v => `<span class="n">${v}</span>`)]; }), ['', t('buy'), t('unlocks'), t('dmg'), t('mag'), t('rpm'), t('sell')])}
  ${cam?.steps.length > 1 ? `<section class="quadro"><h2><a href="#unlocks/${e(no.id)}">${t('unlocks')}</a> <b class="n sinal">${din(cam.cost)}</b>${cam.years ? ` <span class="fraco">${num(cam.years)} ${t('years')}</span>` : ''}</h2><div class="cadeia">${cam.steps.map(n => `<a href="#unlocks/${e(n.id)}">${ic(n.item, n.rarity)}<span>${e(n.name)}</span><small class="n">${din(n.cost)}</small></a>`).join('')}</div></section>` : ''}
  ${x.sell && ['weapons', 'valuables'].includes(x.category) && !['Cash', 'Casino Chip'].includes(x.type) ? `<section class="quadro"><h2>Fence <span class="fraco">${t('kNot').toLowerCase()}</span></h2><div class="atr" style="--k:5">${FENCE.map((b, i) => `<div><p>${i + 1}</p><b class="n">${din(x.sell * (1 + b))}</b></div>`).join('')}</div></section>` : ''}
  ${quadro(t('found'), onde, [t('place'), t('amount'), ''])}
  ${quadro(t('usedIn'), usos.map(([h, y]) => [casa(h), `<span class="fraco">${!y.why || y.why === x.text ? '' : j(y.why)}</span>`]))}
  ${g ? quadro(t('get'), comoPega(g) === '–' ? [] : [[comoPega(g)]]) : ''}
  ${quadro(t('changes'), hist)}
  ${perto.length ? `<section class="quadro"><h2>${j(x.type)}</h2><div class="cartoes meio">${perto.map(i => cartaoItem(i)).join('')}</div></section>` : ''}</div></div>`;
  scrollTo(0, 0);
}
async function guns(slug) {
  const w = await espera(dados('weapons')), ws = w.weapons.filter(x => !FUTURO.test(x.name)).sort((a, b) => a.name.localeCompare(b.name));
  const f = { a: ws.some(x => x.slug === slug) ? slug : 'rc-5-56-mk1', b: 'jp-7-mk1', d: 20, c: 1, h: false };
  const op = s => ws.map(x => `<option value="${e(x.slug)}" ${x.slug === s ? 'selected' : ''}>${e(x.name)}</option>`).join('');
  tela.innerHTML = `${capa(1, `<h1>${t('duel')}</h1>`)}<div class="duelo" style="margin-top:18px"><section class="chapa" id="la"><select data-a="a" aria-label="${t('weapon')} 1">${op(f.a)}</select><div></div></section><span class="vs">vs</span><section class="chapa" id="lb"><select data-a="b" aria-label="${t('weapon')} 2">${op(f.b)}</select><div></div></section></div>
  <section class="chapa grade3" style="margin:20px 0"><label>${t('distance')} <b class="n" id="dist"></b><input type="range" min="0" max="120" value="${f.d}" data-a="d"></label><label>${t('armor')}<select data-a="c"><option value="0">${t('none')}</option>${w.armor.map((a, i) => `<option value="${i + 1}" ${i === 0 ? 'selected' : ''}>${e(a.name)}</option>`).join('')}</select></label><label class="linha"><input type="checkbox" data-a="h" style="width:20px;height:20px">${t('heads')}</label></section><p class="fraco">${t('est')}</p><div id="tab"></div>`;
  const res = x => ttk(x, f.d, w.armor[f.c - 1], f.h), tp = x => j(x.type === 'Submachine Gun' ? 'SMG' : x.type);
  const junta = () => { const m = new Map(); for (const x of ws) { const k = [x.family, res(x).ms, res(x).shots, damageAt(x, f.d), x.magazine, x.cooldownMs].join(); m.has(k) ? m.get(k).mk.push(x) : m.set(k, { ...x, mk: [x] }); } return [...m.values()]; };
  const pt = tabela($('#tab'), [{ t: t('weapon'), v: x => x.name, h: x => `<a class="comfoto" href="#items/${e(x.slug)}">${ic(x.icon, x.rarity, 'arma')}<b>${e(x.name)}${x.mk.slice(1).map(y => ` · ${e(/Mk\d$/.exec(y.name)?.[0] || y.name)}`).join('')}</b></a>` }, { t: t('type'), v: x => x.type, h: x => `<span class="fraco">${tp(x)}</span>`, cl: 'opc' }, { t: t('duel'), v: x => res(x).ms, h: x => `<b class="n">${dec(res(x).ms / 1000, 2)}s</b>` }, { t: t('shots'), v: x => res(x).shots, h: x => res(x).shots, cl: 'n' },
    { t: t('dmg'), v: x => damageAt(x, f.d) * x.pellets, h: x => damageAt(x, f.d) + (x.pellets > 1 ? ` × ${x.pellets}` : ''), cl: 'n opc' }, { t: t('mag'), v: x => x.magazine, h: x => x.magazine, cl: 'n opc' }, { t: t('rpm'), v: x => 6e4 / x.cooldownMs, h: x => Math.round(6e4 / x.cooldownMs), cl: 'n opc' }], junta, { c: 2, s: 1 });
  const pinta = () => {
    const wa = ws.find(x => x.slug === f.a), wb = ws.find(x => x.slug === f.b), A = res(wa), B = res(wb); $('#dist').textContent = f.d;
    for (const [id, r, o, x] of [['#la', A, B, wa], ['#lb', B, A, wb]]) { $(id).classList.toggle('ganha', r.ms < o.ms); $(id + ' div').innerHTML = `${ic(x.icon, x.rarity, 'enorme')}<p class="grande" style="margin:22px 0 8px">${dec(r.ms / 1000, 2)}s</p><p class="fraco" style="margin:0">${r.shots} ${t('shots')}</p><div class="meds">${[['dmg', y => damageAt(y, f.d) * y.pellets], ['rpm', y => Math.round(6e4 / y.cooldownMs)], ['mag', y => y.magazine]].map(([k, v]) => `<span class="med"><span>${t(k)}</span><b class="n">${num(v(x))}</b><i class="barra"><span style="width:${(v(x) / Math.max(v(wa), v(wb))) * 100}%"></span></i></span>`).join('')}</div>`; }
    pt();
  };
  tela.oninput = ev => { const k = ev.target.dataset.a; if (!k) return; f[k] = k === 'h' ? ev.target.checked : k === 'd' || k === 'c' ? +ev.target.value : ev.target.value; pinta(); };
  pinta();
}
const levar = x => [...new Map([...x.spots.flatMap(p => [...p.keys, ...p.tools]), ...x.gear].map(y => [y.slug, y])).values()];
const semTempo = x => x.spots.some(p => p.tools.length && p.unlockSec == null && !p.drill);
async function heists(slug) {
  const [{ heists: h }, it] = await espera(Promise.all([dados('heists'), dados('items')])), x = slug && h.find(y => y.slug === slug);
  if (x) return roubo(x, h);
  const f = { g: '', aba: 0, tipo: '', cam: false, m: guarda.le('mapa') === '2' ? '2' : '3' }, tem = new Set(lista('tenho')), onde = Object.fromEntries(it.items.map(i => [i.slug, i.note]));
  const todos = [...new Map(h.flatMap(levar).map(y => [y.slug, y])).values()].sort((a, b) => !!onde[a.slug] - !!onde[b.slug] || g_(onde[a.slug] || '').localeCompare(g_(onde[b.slug] || '')) || a.name.localeCompare(b.name));
  const usa = s => h.filter(y => levar(y).some(g => g.slug === s)), lado = s => (/^(left|right) · /.test(onde[s] || '') ? ' · ' + e(g_(onde[s]).split(' · ')[0]) : '');
  const falta1 = y => levar(y).filter(g => !tem.has(g.slug)).length;
  tela.innerHTML = `${capa(0, `<h1>${t('heists')} <span class="fraco">${h.length}</span></h1>`)}<div class="filtros"><span class="grupo">${botoes('g', [['', t('all')], ['0', t('noGear')], ['t', t('ihave')]], '')}</span><select id="tipo" aria-label="${t('type')}"><option value="">${t('hAll')}</option>${[...new Set(h.map(y => y.type))].map(k => [k, t('h_' + k)]).sort((a, b) => a[1].localeCompare(b[1])).map(([k, n]) => `<option value="${e(k)}">${e(n)}</option>`).join('')}</select><button class="bt" id="cam" aria-pressed="false">${t('hCam')}</button><span class="grupo modo3">${botoes('m', [['2', '2D'], ['3', '3D']], f.m)}</span></div><div id="tenho" class="tenho" hidden></div><div id="palco" class="m3" hidden></div><div class="comapa"><div><div id="tab"></div><p class="fraco">${t('plus')}</p></div><div id="rota"></div></div>`;
  const P = new Set(lista('plano').filter(k => h.some(y => y.slug === k)).slice(0, 8));
  // mapa 3D no alto da página; sem WebGL, com erro ou em 2D, fica o plano ao lado da lista
  let m3 = null; const passa = y => (f.g !== '0' || !levar(y).length) && (!f.tipo || y.type === f.tipo) && (!f.cam || y.security.cameras > 0), some = () => tela.querySelectorAll('#rota .pino').forEach(p => p.classList.toggle('fora', !passa(h.find(y => p.getAttribute('href') === '#heists/' + y.slug))));
  const ficha = k => { const y = h.find(z => z.slug === k), no = P.has(k); return `<a class="lug" href="#heists/${e(k)}"><i class="n">${nu(y)}</i><b>${e(y.name)}</b></a><div class="fatos"><div><p>${t('upto')}</p><b class="n sinal">${curto(y.potential)}${y.guaranteed.unpriced?.length ? ' +' : ''}</b></div><div><p>${t('time')}</p><b class="n">${tempo(y.openSeconds)}${semTempo(y) ? ' +' : ''}</b></div>${y.security.cameras ? `<div><p>${t('cams')}</p><b class="n">${y.security.cameras}</b></div>` : ''}</div>${levar(y).length ? soIcones(levar(y)) : `<span class="fraco">${t('noGear')}</span>`}<div class="linha"><a class="bt on" href="#heists/${e(k)}">${t('hOpen')}</a><button class="bt" data-plano="${e(k)}" aria-pressed="${no}" ${P.size > 7 && !no ? 'disabled' : ''}>${no ? '−' : '+'} ${t('kPlan')}</button></div>`; };
  const mapa = () => {
    if (f.m === '2') { m3?.fim(); m3 = null; } else if (!m3) m3 = mapa3d($('#palco'), { ficha, falhou: () => { m3 = null; f.m = '2'; $('.modo3')?.remove(); mapa(); }, txt: { mais: t('hIn'), menos: t('hOut'), centro: t('hCenter'), cheia: t('hFull'), fecha: t('hClose'), roda: t('hWheel') }, lugares: h.map(y => ({ slug: y.slug, name: y.name, type: y.type, lat: y.lat, lng: y.lng, n: nu(y), valor: curto(y.potential) })) });
    if (f.m === '3' && !m3) { f.m = '2'; $('.modo3').remove(); } $('#palco').hidden = !m3; $('.comapa').classList.toggle('d3', !!m3); (m3 ? $('#palco') : $('.comapa')).append($('#rota')); trajeto(); m3?.filtra(new Set(h.filter(passa).map(y => y.slug)));
  };
  const trajeto = () => { const l = ordem(h.filter(y => P.has(y.slug))), g = [...new Map(l.flatMap(levar).map(y => [y.slug, y])).values()]; $('#rota').innerHTML = (m3 ? '' : cidade(h, null, l)) + (l.length ? `<section class="chapa plano"><div class="linha entre"><h2>${t('kPlan')}</h2><button class="bt" data-zera>${t('clear')}</button></div><div class="fatos"><div><p>${t('upto')}</p><b class="n sinal">${curto(l.reduce((a, y) => a + y.potential, 0))}${l.some(y => y.guaranteed.unpriced?.length) ? ' +' : ''}</b></div><div><p>${t('time')}</p><b class="n">${tempo(l.reduce((a, y) => a + y.openSeconds, 0))}${l.some(semTempo) ? ' +' : ''}</b></div></div><ol>${l.map((y, i) => `<li><a href="#heists/${e(y.slug)}" class="lug"><i class="n">${i + 1}</i><b>${e(y.name)}</b></a><button data-plano="${e(y.slug)}" aria-label="− ${e(y.name)}">−</button></li>`).join('')}</ol>${g.length ? `<p class="fraco">${t('need')}</p><span class="fila">${g.map(y => { const n = l.filter(z => levar(z).some(q => q.slug === y.slug)).length; return `<a href="#items/${e(y.slug)}" title="${e(y.name)}" class="qtd">${ic(y.icon, y.rarity, 'mini')}${n > 1 ? `<b class="n">${n}+</b>` : ''}</a>`; }).join('')}</span>` : ''}</section><button class="bt on verota" data-verota>${t('kPlan')} <b class="n">${l.length}</b></button>` : ''); m3?.plano(l.map(y => y.slug)); some(); };
  const muda = ev => { if (ev.target.closest('[data-verota]')) return $('.plano').scrollIntoView({ block: 'start' }); const z = ev.target.closest('[data-zera]'), k = ev.target.closest('[data-plano]')?.dataset.plano; if (!z && !k) return; if (z) P.clear(); else if (P.has(k)) P.delete(k); else if (P.size < 8) P.add(k); guarda.poe('plano', JSON.stringify([...P])); $('#tab').querySelectorAll('[data-plano]').forEach(b => { b.setAttribute('aria-pressed', P.has(b.dataset.plano)); b.disabled = P.size > 7 && !P.has(b.dataset.plano); }); const fora = ev.target.closest('#rota'); trajeto(); if (fora) ($('.plano li button') || $('#tab .poe')).focus({ preventScroll: true }); };
  $('#tab').addEventListener('click', muda); $('#rota').onclick = muda; $('#palco').onclick = ev => { if (!ev.target.closest('#rota')) muda(ev); };
  $('#tab').onmouseover = ev => { const k = ev.target.closest('tr')?.querySelector('a')?.getAttribute('href'); m3?.realca(k?.slice(8)); tela.querySelectorAll('.pino').forEach(p => p.classList.toggle('on', p.getAttribute('href') === k)); };
  const nu = posto(h), col = () => [{ t: t('place'), v: y => y.name, h: y => `<a href="#heists/${e(y.slug)}" class="lug"><i class="n">${nu(y)}</i><span><b>${e(y.name)}</b><small class="cel">${tempo(y.openSeconds)}${semTempo(y) ? ' +' : ''}</small></span></a>` },
    f.g === 't' ? { t: t('need'), v: y => falta1(y) * 1e9 - y.potential, h: y => (levar(y).length ? `<span class="fila">${levar(y).map(g => `<a href="#items/${e(g.slug)}" title="${e(g.name)}" class="${tem.has(g.slug) ? '' : 'sem-ele'}">${ic(g.icon, g.rarity, 'mini')}</a>`).join('')}</span>` : `<span class="fraco">${t('nothing')}</span>`) } : { t: t('need'), v: y => levar(y).length, h: y => (levar(y).length ? soIcones(levar(y)) : `<span class="fraco">${t('nothing')}</span>`) },
    { t: t('upto'), v: y => y.potential, h: y => `<b class="n sinal">${curto(y.potential)}${y.guaranteed.unpriced?.length ? ' +' : ''}</b>` }, { t: t('time'), v: y => y.openSeconds + semTempo(y) * 1e6, h: y => tempo(y.openSeconds) + (semTempo(y) ? ' +' : ''), cl: 'n opc' },
    { t: t('best'), v: y => y.bestFind?.sell, h: y => (y.bestFind ? coisa(y.bestFind, ` <span class="fraco n">${curto(y.bestFind.sell)}</span>`) : '–'), cl: 'opc' },
    { t: t('kPlan'), v: y => +P.has(y.slug), h: y => `<button class="poe" data-plano="${e(y.slug)}" aria-pressed="${P.has(y.slug)}" ${P.size > 7 && !P.has(y.slug) ? 'disabled' : ''} aria-label="${t('kPlan')}: ${e(y.name)}"></button>` }];
  const pinta = () => {
    const meus = f.g === 't', cx = $('#tenho'); cx.hidden = !meus;
    if (meus) { const gr = [[t('tools'), y => !onde[y.slug]], ...[...new Set(todos.filter(y => onde[y.slug]).map(y => y.name))].sort().map(n => [e(n), y => onde[y.slug] && y.name === n])]; cx.innerHTML = `<p class="grupo">${gr.map(([n, q], i) => { const l = todos.filter(q), k = l.filter(y => tem.has(y.slug)).length; return `<button class="bt ${i === f.aba ? 'on' : ''}" data-aba="${i}" aria-expanded="${i === f.aba}">${n} <span class="n ${k ? 'sinal' : 'fraco'}">${k}/${l.length}</span></button>`; }).join('')}</p>` + gr.map(([, q], i) => `<div ${i === f.aba ? '' : 'hidden'}>${todos.filter(q).map(y => `<button data-tem="${e(y.slug)}" aria-pressed="${tem.has(y.slug)}">${ic(y.icon, y.rarity, 'mini')}<span>${onde[y.slug] ? e(usa(y.slug).map(k => k.name).join(', ')) + lado(y.slug) : e(y.name)}</span></button>`).join('')}</div>`).join(''); }
    tabela($('#tab'), col(), () => h.filter(passa), meus ? { c: 1, s: 1 } : { c: 2, s: -1 }, 60, meus && { de: falta1, nome: t('missing') }); m3?.filtra(new Set(h.filter(passa).map(y => y.slug))); some();
  };
  $('#tenho').onclick = ev => { const a = ev.target.closest('[data-aba]')?.dataset.aba; if (a) { f.aba = +a; pinta(); $(`[data-aba="${a}"]`).focus(); return; } const b = ev.target.closest('[data-tem]'); if (!b) return; const s = b.dataset.tem; tem.has(s) ? tem.delete(s) : tem.add(s); guarda.poe('tenho', JSON.stringify([...tem])); pinta(); $(`[data-tem="${s}"]`)?.focus(); };
  let era = f.m; filtros($('.filtros'), f, () => { if (f.m !== era) { guarda.poe('mapa', f.m); mapa(); era = f.m; } else pinta(); });
  $('#tipo').onchange = ev => { f.tipo = ev.target.value; pinta(); }; $('#cam').onclick = ev => { f.cam = !f.cam; ev.target.setAttribute('aria-pressed', f.cam); ev.target.classList.toggle('on', f.cam); pinta(); };
  mapa(); pinta();
}
// 1 = o que mais vale; o mesmo número aparece na lista e no mapa
const posto = h => { const o = [...h].sort((a, b) => b.potential - a.potential); return x => o.indexOf(x) + 1; };
const pertos = (h, x) => h.filter(y => y !== x).map(y => [y, Math.hypot(y.lng - x.lng, y.lat - x.lat)]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(y => y[0]);
// posições do jogo (lng cresce para leste, lat para o norte); pontos colados são afastados até os números não se cobrirem
function cidade(h, on, plano = []) {
  const nu = posto(h), viz = on && new Set(pertos(h, on)), p = h.map(x => ({ x, a: x.lng, b: -x.lat })), D = 56;
  for (let n = 0; n < 60; n++) for (let i = 0; i < p.length; i++) for (let k = 0; k < i; k++) { const u = p[i], w = p[k], dx = u.a - w.a || .1, dy = u.b - w.b || .1, d = Math.hypot(dx, dy); if (d < D) { const f = (D - d) / 2 / d; u.a += dx * f; u.b += dy * f; w.a -= dx * f; w.b -= dy * f; } }
  const bairros = [['Downtown', 365, -195, q => q.x.lng > 200], ['Sunny Beach', -330, 92, q => q.x.lng < -240 && q.x.lat < 250], ['Loraine Hills', -300, -575, q => q.x.lng < 0 && q.x.lat > 400]];
  const telhas = l => { const c = casco(l).split(' ').map(z => z.split(',').map(Number)), dentro = (x, y) => c.every(([a, b], i) => { const [u, w] = c[(i + 1) % c.length]; return (u - a) * (y - b) - (w - b) * (x - a) >= 0; }), r = 23, lx = r * Math.sqrt(3); let s = ''; for (let m = -30; m < 25; m++) for (let n = -18; n < 18; n++) { const x = (n + (m & 1) / 2) * lx, y = m * r * 1.5; if (dentro(x, y) || l.some(z => Math.hypot(z.a - x, z.b - y) < 52)) s += `M${[0, 1, 2, 3, 4, 5].map(i => { const a = ((i * 60 + 30) * Math.PI) / 180; return `${(x + Math.cos(a) * (r - 1)).toFixed(1)} ${(y + Math.sin(a) * (r - 1)).toFixed(1)}`; }).join('L')}Z`; } return `<path class="area" d="${s}"/>`; };
  const casco = l => { const s = [...l].sort((u, w) => u.a - w.a || u.b - w.b), lado = q => { const c = []; for (const z of q) { while (c.length > 1 && (c.at(-1).a - c.at(-2).a) * (z.b - c.at(-2).b) - (c.at(-1).b - c.at(-2).b) * (z.a - c.at(-2).a) <= 0) c.pop(); c.push(z); } return c.slice(0, -1); }; return [...lado(s), ...lado(s.reverse())].map(z => z.a.toFixed(0) + ',' + z.b.toFixed(0)).join(' '); };
  return `<svg class="cidade ${on ? 'um' : ''}" viewBox="-560 -640 1140 950" role="group" aria-label="Looty Bay">${bairros.map(([, , , q]) => telhas(p.filter(q))).join('')}${bairros.map(([n, a, b]) => `<text class="bairro" x="${a}" y="${b}">${n}</text>`).join('')}${plano.length > 1 ? `<polyline class="trajeto" points="${plano.map(x => { const q = p.find(z => z.x === x); return q.a.toFixed(0) + ',' + q.b.toFixed(0); }).join(' ')}"/>` : ''}${p.sort((u, w) => (u.x === on) - (w.x === on)).map(({ x, a, b }) => `<a href="#heists/${e(x.slug)}" class="pino ${x === on ? 'on' : viz && !viz.has(x) ? 'longe' : plano.length ? (plano.includes(x) ? 'vai1' : 'apaga') : ''}" aria-label="${e(x.name)}"><title>${e(x.name)} · ${curto(x.potential)}</title><circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="25"/><text x="${a.toFixed(1)}" y="${(b + 9.5).toFixed(1)}">${plano.length ? plano.indexOf(x) + 1 || '' : nu(x)}</text><text class="nm" style="text-anchor:${a > 300 ? 'end' : a < -300 ? 'start' : 'middle'}" x="${(a + (a > 300 ? 25 : a < -300 ? -25 : 0)).toFixed(1)}" y="${(b + (b > 200 || bairros.some(([, u, w]) => Math.abs(u - a) < 260 && w > b && w - b < 100) ? -36 : 58)).toFixed(1)}">${e(x.name)}</text></a>`).join('')}</svg>`;
}
const temInfo = p => p.keys.length || p.tools.length || p.drill || p.unlockSec != null;
function roubo(x, h) {
  const fato = (k, v) => `<div><p>${k}</p><b class="n">${v}</b></div>`;
  tela.innerHTML = `${trilha(['#heists', t('heists')], ['', e(x.name)])}<div class="comapa fixo"><div><h1>${e(x.name)}</h1><div class="desc"></div>
  <div class="fatos">${fato(t('upto'), `<span class="sinal">${curto(x.potential)}${x.guaranteed.unpriced?.length ? ' +' : ''}</span>`)}${x.guaranteed.cash[1] ? fato(t('cash'), `${curto(x.guaranteed.cash[0])} – ${curto(x.guaranteed.cash[1])}`) : ''}${fato(t('time'), tempo(x.openSeconds) + (semTempo(x) ? ' +' : ''))}${x.security.cameras ? fato(t('cams'), x.security.cameras) : ''}</div>
  <section class="quadro"><h2>${t('loot')}</h2><div class="cartoes ${x.guaranteed.items.length + x.possible.length > 8 ? 'peq' : x.guaranteed.items.length + x.possible.length > 4 ? 'meio' : 'poucos'}">${[...x.guaranteed.items.map(i => [i.item, i.sell, faixaQtd(...i.qty) + '×']), ...x.possible.filter(i => !x.guaranteed.items.some(y => y.item.slug === i.slug)).map(i => [i, i.sell, t('chance')])].map(([i, v, q]) => `<a class="cartao" href="#items/${e(i.slug)}">${ic(i.icon, i.rarity, x.guaranteed.items.length + x.possible.length > 4 ? 'topo' : 'topo amplo')}<span class="tx"><b>${e(i.name)}</b><small>${q}</small></span><b class="preco n">${v ? din(v) : '–'}</b></a>`).join('')}</div></section>
  <div class="esq">${quadro(t('need'), levar(x).map(g => [coisa(g), `<span class="fraco porque">${g.role === 'key' ? j(g.why || '') : ''}</span>`, ...(levar(x).some(y => comoPega(y) !== '–') ? [comoPega(g).replace(/^–$/, '')] : [])]), [t('item'), '', ...(levar(x).some(y => comoPega(y) !== '–') ? [t('get')] : [])])}</div>${quadro(t('inside'), x.spots.filter(temInfo).map(p => [`<b>${e(t('p_' + p.type))}</b> <span class="fraco n">×${e(p.count)}</span>`, [...p.keys, ...p.tools, ...(p.drill ? [p.drill.item] : [])].map(g => coisa(g)).join('') || '', `<span class="n">${p.drill ? tempo(p.drill.sec) : p.unlockSec != null ? tempo(p.unlockSec) : '–'}</span>`]), ['', t('need'), t('time')])}${x.spots.some(temInfo) ? '' : `<section class="quadro"><h2>${t('inside')}</h2></section>`}<div class="lugares">${x.spots.filter(p => !temInfo(p)).map(p => `<span>${e(t('p_' + p.type))} <b class="n">×${e(p.count)}</b></span>`).join('')}</div></div><div>${cidade(h, x)}<section class="quadro"><h2>${t('near')}</h2><div class="perto">${pertos(h, x).map(y => `<div class="chapa"><a class="lug" href="#heists/${e(y.slug)}"><i class="n">${posto(h)(y)}</i><b>${e(y.name)}</b></a><div class="linha entre"><b class="n sinal">${curto(y.potential)}</b><span class="n fraco">${tempo(y.openSeconds)}${semTempo(y) ? ' +' : ''}</span></div>${levar(y).length ? soIcones(levar(y)) : `<span class="fraco">${t('noGear')}</span>`}</div>`).join('')}</div></section></div></div>`;
  scrollTo(0, 0);
}
async function unlocks(id) {
  const [s, its] = await espera(Promise.all([dados('shipments'), dados('items').catch(() => ({ items: [] }))])), nota = n => its.items.find(i => i.icon === n.item)?.note, f = { c: '' }, alvo = s.nodes.find(n => n.id === id), p = alvo && unlockPath(s.nodes, id), cam = new Set(p?.steps.map(x => x.id)), niv = n => { const fim = x => /_(\d)$/.exec(x.id)?.[1], irmaos = s.nodes.filter(x => x.name === n.name).map(fim), m = irmaos.length > 1 && new Set(irmaos).size === irmaos.length && [0, fim(n)]; return m && m[1] ? ` <span class="fraco">${ROM[m[1]] || m[1]}</span>` : irmaos.length > 1 && nota(n) ? ` <small>${j(nota(n))}</small>` : ''; };
  tela.innerHTML = `${alvo ? trilha(['#unlocks', t('unlocks')], ['', e(alvo.name)]) + `<h1>${e(alvo.name)}</h1>` : capa(4, `<h1>${t('unlocks')}</h1>`)}${p ? `<section class="chapa" style="margin:18px 0 28px"><div class="linha" style="gap:48px"><div><p class="fraco" style="margin:0 0 4px">${t('total')}</p><span class="grande sinal">${din(p.cost)}</span></div><div><p class="fraco" style="margin:0 0 4px">${t('years')}</p><span class="grande">${num(p.years)}</span></div><div><p class="fraco" style="margin:0 0 4px">${t('steps')}</p><span class="grande">${p.steps.length}</span></div></div><ol class="passos">${p.steps.map(n => `<li><span class="comfoto">${ic(n.item, n.rarity, 'mini')}${e(n.name)}${niv(n)}</span><span class="n">${n.years ? `<span class="fraco">${n.years} ${t('years')} · </span>` : ''}${din(n.cost)}</span></li>`).join('')}</ol></section>` : '<div class="pacotes"></div><div class="bolsa" id="conta"></div>'}
  <div class="filtros"><span class="grupo">${botoes('c', [['', t('all')], ...s.categories.map(c => [e(c.id), e(cat(c.id.replace('custom_node_', 's_'), c.label))])], '')}</span></div>
  ${s.categories.map(c => `<section class="ramo" data-c="${e(c.id)}"><h2 style="margin:26px 0 12px">${e(cat(c.id.replace('custom_node_', 's_'), c.label))}</h2><div class="nos">${s.nodes.filter(n => n.category === c.id).sort((a, b) => a.tier - b.tier || a.cost - b.cost).map(n => `<button class="cartao ${n.id === id ? 'on' : cam.has(n.id) ? 'cam' : ''}" ${id ? 'data-no' : 'aria-pressed="false" data-quer'}="${e(n.id)}">${ic(n.item, n.rarity, 'topo')}<span class="tx"><b>${e(n.name)}</b>${niv(n)}</span><b class="preco n">${curto(n.cost)}</b></button>`).join('')}</div></section>`).join('')}`;
  filtros($('.filtros'), f, () => tela.querySelectorAll('.ramo').forEach(x => { x.hidden = !!f.c && x.dataset.c !== f.c; }));
  if (p) return scrollTo(0, 0);
  // pacotes prontos + escolha livre; fica guardado no navegador
  const N = s.nodes, existe = new Set(N.map(n => n.id)), abre = k => new Set(lista(k).filter(x => existe.has(x))), quero = abre('quero'), tenho = abre('jatenho'); let modo = quero;
  const nivel = k => N.filter(n => (n.tier || 0) === k).map(n => n.id), PAC = [[t('kStart'), nivel(0)], ...[1, 2, 3].map(k => [t('kTier') + ' ' + k, nivel(k)]), ...[['narco_farm_1', 'kWeed'], ['meth_lab_1', 'kLab']].filter(x => existe.has(x[0])).map(x => [t(x[1]), ramo(N, x[0])]), ...s.categories.filter(c => !/farm/.test(c.id)).map(c => [e(cat(c.id.replace('custom_node_', 's_'), c.label)), N.filter(n => n.category === c.id).map(n => n.id)]), [t('kAll'), N.map(n => n.id)]];
  const pinta = () => {
    guarda.poe('quero', JSON.stringify([...quero])); guarda.poe('jatenho', JSON.stringify([...tenho])); const r = soma(N, quero, tenho), foco = document.activeElement?.dataset, volta = foco?.pac != null ? `[data-pac="${foco.pac}"]` : foco?.modo != null ? `[data-modo="${foco.modo}"]` : '';
    $('.pacotes').innerHTML = PAC.map(([n, l], i) => `<button data-pac="${i}" aria-pressed="${l.every(x => modo.has(x))}"><span>${n}</span><b class="n">${curto(soma(N, new Set(l)).cost)}</b></button>`).join('');
    $('#conta').innerHTML = `<div><p>${t('total')}</p><b class="n sinal">${din(r.cost)}</b></div><div><p>${t('years')}</p><b class="n">${num(r.years)}</b></div><div><p>${t('steps')}</p><b class="n">${r.n}</b></div><div class="partes">${r.nivel.map((v, k) => v ? `<span>${k ? t('kTier') + ' ' + k : t('kStart')} <b class="n">${curto(v)}</b></span>` : '').join('')}</div><span class="grupo"><button class="bt ${modo === quero ? 'on' : ''}" data-modo="q">${t('kWant')}</button><button class="bt ${modo === tenho ? 'on' : ''}" data-modo="t">${t('kHave')}</button></span><button class="bt" data-zera ${quero.size + tenho.size ? '' : 'disabled'}>${t('clear')}</button>`;
    tela.querySelectorAll('[data-quer]').forEach(b => { const i = b.dataset.quer; b.setAttribute('aria-pressed', modo.has(i)); b.classList.toggle('on', quero.has(i) && !tenho.has(i)); b.classList.toggle('ja', tenho.has(i)); });
    if (volta) $(volta)?.focus();
  };
  tela.querySelectorAll('.pacotes,#conta,.ramo').forEach(x => x.addEventListener('click', ev => {
    const b = ev.target.closest('[data-pac],[data-quer],[data-modo],[data-zera]'); if (!b) return; const d = b.dataset;
    if (d.modo) modo = d.modo === 't' ? tenho : quero;
    else if ('zera' in d) { quero.clear(); tenho.clear(); modo = quero; }
    else { const l = d.pac ? PAC[d.pac][1] : [d.quer]; marca(N, modo, l, !l.every(y => modo.has(y))); }
    pinta();
  }));
  pinta();
}
async function bag() {
  const todos = (await espera(dados('items'))).items, it = todos.filter(x => x.category === 'valuables' && perCell(x) && x.type !== 'Cash' && x.type !== 'Casino Chip').sort((a, b) => perCell(b) - perCell(a));
  let b = Object.fromEntries(lista('bolsa').filter(p => Array.isArray(p) && Number.isInteger(p[1]) && p[1] > 0 && it.some(x => x.slug === p[0]))); const f = { q: '' };
  tela.innerHTML = `${capa(3, `<h1>${t('bag')}</h1>`)}<div id="bolsa" class="bolsa" hidden></div><div class="filtros"><input id="q" type="search" placeholder="${t('filter')}"></div><div id="tab"></div>`;
  const soma = (salva = true) => {
    const l = Object.entries(b).map(([k, n]) => [it.find(x => x.slug === k), n]), cx = $('#bolsa'); if (salva) guarda.poe('bolsa', JSON.stringify(Object.entries(b))); cx.hidden = !l.length;
    cx.innerHTML = `<div><p>${t('total')}</p><b class="n sinal">${din(l.reduce((s, [x, n]) => s + x.sell * n, 0))}</b></div><div><p>${t('slots')}</p><b class="n">${l.reduce((s, [x, n]) => s + cells(x.size) * Math.ceil(n / (x.stack || 1)), 0)}</b></div><div class="fila">${l.map(([x, n]) => `<button data-menos="${e(x.slug)}" title="${e(x.name)}" aria-label="− ${e(x.name)}">${ic(x.icon, x.rarity, 'mini')}<b class="n">${n}</b></button>`).join('')}</div><button class="bt" data-limpa>${t('clear')}</button>`;
  };
  const pinta = grade($('#tab'), () => it.filter(x => x.name.toLowerCase().includes(f.q)), x => `<div class="cartao"><a href="#items/${e(x.slug)}">${ic(x.icon, x.rarity, 'topo')}<span class="tx">${nome(x)}<small>${perCell(x) === x.sell ? '' : din(x.sell) + ' · '}${e(x.size)}${x.stack > 1 ? ` · ×${x.stack}` : ''}</small></span></a><span class="pe"><b class="n sinal">${din(perCell(x))}</b><button data-poe="${e(x.slug)}" aria-label="+ ${e(x.name)}">+</button></span></div>`, 96);
  $('#tab').addEventListener('click', ev => { const k = ev.target.closest('[data-poe]')?.dataset.poe; if (k) { b[k] = (b[k] || 0) + 1; soma(); } });
  $('#bolsa').onclick = ev => { const k = ev.target.closest('[data-menos]')?.dataset.menos; if (k) { if (!--b[k]) delete b[k]; soma(); } else if (ev.target.closest('[data-limpa]')) { b = {}; soma(); } };
  $('#q').oninput = ev => { f.q = ev.target.value.trim().toLowerCase(); pinta(true); }; soma(false);
}

/* ---------- mapa ---------- */
// desenho nosso a partir das posições (data/realm.json); y cresce para o norte
const SINAL = { 'power-line': 'M13 2 5 14h6l-1 8 8-12h-6z', reservoir: 'M12 2c4 5 7 8 7 12a7 7 0 0 1-14 0c0-4 3-7 7-12z', laboratory: 'M8 2h8v2h-1v5l5 10a2 2 0 0 1-2 3H6a2 2 0 0 1-2-3L9 9V4H8z', 'arms-factory': 'M2 7h19v5h-7l-1 4H9l-2 5H2l2-9H2z', 'gear-factory': 'M8 8V4h8v4h5v13H3V8zm2 0h4V6h-4z', bunker: 'M12 2l9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V5z', 'abandoned-checkpoint': 'M2 7h20v6H2zM5 13h3v8H5zM16 13h3v8h-3z', 'black-market': 'M12 2l3 7 7 .5-5.500 4.500 2 7.500-6.500-4-6.500 4 2-7.500L2 9.500 9 9z' };
const sl = n => n.toLowerCase().replace(/ /g, '-');
async function map(qual) {
  const r = await espera(dados('realm')), E = 20, R0 = r.hexRadius * E, P = ([x, y]) => [x * E, -y * E], d = r.districts.find(x => sl(x.name) === qual), tp = r.buildingTypes, niv = n => r.tiers.find(x => x.tier === n), f = { b: '' };
  const hex = (at, cl, dica = '') => { const [x, y] = P(at); return `<polygon class="${cl}" points="${[0, 1, 2, 3, 4, 5].map(i => { const a = ((i * 60 + 30) * Math.PI) / 180; return `${(x + Math.cos(a) * R0).toFixed(1)},${(y + Math.sin(a) * R0).toFixed(1)}`; }).join(' ')}">${dica ? `<title>${dica}</title>` : ''}</polygon>`; };
  const pts = [...r.districts.flatMap(x => x.hexes.map(h => h.at)), ...r.locations.flatMap(x => x.hexes)].map(P), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs) - 64, y0 = Math.min(...ys) - 30;
  const svg = `<svg viewBox="${x0} ${y0} ${Math.max(...xs) - x0 + 64} ${Math.max(...ys) - y0 + 30}" role="group" aria-label="${t('map')}">
  ${r.districts.map(x => `<a href="#map/${sl(x.name)}" class="dist d${x.tier} ${x === d ? 'on' : ''}" aria-label="${e(x.name)}">${x.hexes.map(h => hex(h.at, 'hx ' + h.bonus.map(k => 'b-' + k).join(' '), h.bonus.map(k => j(tp[k].name)).join(', '))).join('')}${x.centerHexes.map(h => hex(h, 'meio')).join('')}</a>`).join('')}
  ${r.roads.map(x => `<polyline class="rua" points="${x.line.map(p => P(p).join(',')).join(' ')}"/>`).join('')}
  ${r.locations.map(x => { const [a, b] = P(x.at), c = `${x.hexes.map(h => hex(h, 'lugar')).join('')}<text x="${a}" y="${b + 5}">${e(x.name)}</text>`; return x.id === 'looty-bay' ? `<a href="#heists" class="vai">${c}</a>` : `<g>${c}</g>`; }).join('')}
  ${r.buildings.map(x => { const [a, b] = P(x.at); return `<g class="pre p-${x.type}" transform="translate(${a} ${b})"><title>${j(tp[x.type].name)}</title><circle r="7.5"/><path d="${SINAL[x.type]}" transform="scale(.38) translate(-12 -12)"/></g>`; }).join('')}
  ${r.districts.map(x => { const [c, l] = P(x.center), [dx, dy] = { Fairfield: [6, 10], Highlands: [-17, 0], Fallrock: [-16, 0] }[x.name] || [0, 0], a = c + dx, b = l + dy; return `<g class="nomes"><text x="${a}" y="${b - 1}">${e(x.name)}</text><text class="peq" x="${a}" y="${b + 12}">${t('level')} ${x.tier}</text></g>`; }).join('')}</svg>`;
  const deles = k => r.buildings.filter(b => b.type === k && (!d || b.district === d.id)), lin = (k, v) => `<tr><td>${k}</td><td class="n">${v}</td></tr>`, n = d && niv(d.tier);
  const predios = Object.keys(tp).filter(k => deles(k).length).map(k => `<button data-f="b" data-val="${k}" class="predio"><svg viewBox="0 0 24 24"><path d="${SINAL[k]}"/></svg><span><b>${j(tp[k].name)}</b><small>${j(tp[k].bonus)}${tp[k].weaponDiscount ? ` ${tp[k].weaponDiscount * 100}%` : tp[k].equipmentDiscount ? ` ${tp[k].equipmentDiscount * 100}%` : tp[k].labSpeed ? ` ${tp[k].labSpeed * 100}%` : ''}</small></span><span class="n fraco">${d ? deles(k).reduce((s, b) => s + b.covers.length, 0) + ' ' + t('plots') : '×' + deles(k).length}</span></button>`).join('');
  tela.innerHTML = `${d ? trilha(['#map', t('map')], ['', e(d.name)])  + `<h1>${e(d.name)} <span class="fraco">${t('level')} ${d.tier}</span></h1>` : capa(9, `<h1>${t('map')}</h1>`)}
  <div class="mapa"><div class="rola chao">${svg}</div><aside>${d ? `<table class="dados"><tbody>${lin(t('plot'), din(n.plotPrice))}${lin(t('settlement'), din(n.settlementPrice))}${lin(t('plots'), d.hexes.length)}${lin(t('fence'), `+${Math.round(d.fence * 100)}%`)}${lin(t('districtTax'), `${Math.round(n.districtTax * 100)}%`)}${lin(t('roadTo'), d.neighbours.map(i => `<a href="#map/${sl(r.districts[i].name)}">${e(r.districts[i].name)}</a>`).join(', '))}</tbody></table>`
    : `<table class="dados niv"><thead><tr><th></th>${r.tiers.map(x => `<th class="d${x.tier}">${t('level')} ${x.tier}</th>`).join('')}</tr></thead><tbody>${[[t('plot'), x => curto(x.plotPrice)], [t('settlement'), x => curto(x.settlementPrice)], [t('fence'), x => `+${Math.round(r.districts.find(y => y.tier === x.tier).fence * 100)}%`], [t('districtTax'), x => `${Math.round(x.districtTax * 100)}%`]].map(([k, v]) => `<tr><td>${k}</td>${r.tiers.map(x => `<td class="n">${v(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`}<div class="predios">${predios}</div></aside></div>
  ${d ? '' : quadro(t('conquest'), [...new Set(r.conquest.map(c => c.teams))].map(k => { const l = r.conquest.filter(c => c.teams === k); return [`<b class="n">${e(k)}</b>`, `<span class="n">${din(l[0].betMin)}</span>`, `<b class="n sinal">${din(l[0].cashReward)}</b>`, `<span class="lugares">${l.map(c => `<span>${e(c.name)}</span>`).join('')}</span>`]; }), [t('teams'), t('betMin'), t('prize'), t('place')])}`;
  const pinta = () => { const s = $('.chao svg'); s.classList.toggle('filtra', !!f.b); s.querySelectorAll('.aceso').forEach(x => x.classList.remove('aceso')); if (f.b) s.querySelectorAll(`.b-${f.b},.p-${f.b}`).forEach(x => x.classList.add('aceso')); tela.querySelectorAll('.predio').forEach(x => x.classList.toggle('on', x.dataset.val === f.b)); };
  $('.predios').onclick = ev => { const k = ev.target.closest('.predio')?.dataset.val; if (k) { f.b = f.b === k ? '' : k; pinta(); } };
  const c = $('.chao'); if (c.scrollWidth > c.clientWidth) { const a = $('.dist.on', c)?.getBoundingClientRect(); c.scrollLeft = a ? a.left - c.getBoundingClientRect().left + a.width / 2 - c.clientWidth / 2 : (c.scrollWidth - c.clientWidth) / 2; }
}

/* ---------- ferramentas ---------- */
const campo = (k, r, v, d) => '<label class="campo"><span>' + r + '</span><input data-n="' + k + '" ' + (d ? 'data-dec inputmode="decimal"' : 'inputmode="numeric"') + ' autocomplete="off" value="' + (d ? String(v) : v ? num(v) : '') + '" placeholder="0"></label>';
const passo = (k, x, sub, n) => '<div class="passo">' + ic(x.icon, x.rarity, 'mini') + '<span><b>' + e(x.name) + '</b><small>' + sub + '</small></span><button data-d="-1" data-k="' + k + '" aria-label="− ' + e(x.name) + '">−</button><b class="n">' + n + '</b><button data-d="1" data-k="' + k + '" aria-label="+ ' + e(x.name) + '">+</button></div>';
const opcoes = (k, r, l, at) => '<div class="campo"><span>' + r + '</span><span class="grupo">' + l.map(([v, n]) => '<button class="bt ' + (v === at ? 'on' : '') + '" aria-pressed="' + (v === at) + '" data-o="' + k + '" data-v2="' + v + '">' + n + '</button>').join('') + '</span></div>';
const res = (r, v, cl = '') => '<div class="res ' + cl + '"><p>' + r + '</p><b class="n">' + v + '</b></div>';
const horas = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + t('h') + ' ' + String(m % 60).padStart(2, '0') + t('m'); };
const faixa = (a, b) => curto(a) + ' – ' + curto(b);
const NIV5 = [1, 2, 3, 4, 5].map(n => [n, String(n)]);
const CALCS = {
  prison: () => ({
    s: { cash: 0, pesq: 0, carga: 0, bens: 0 },
    ent: s => campo('cash', t('kCash'), s.cash) + campo('pesq', t('kShip'), s.pesq) + campo('carga', t('kCargo'), s.carga) + campo('bens', t('kGoods') + ' <small>40%</small>', s.bens),
    sai: s => { const r = jail(s.cash + s.pesq + s.carga, s.bens); return res(t('years'), num(r.years) + ' <small>/ 40</small>', 'topo') + '<div class="barra"><span style="width:' + r.years / 40 * 100 + '%"></span></div>' + res(t('kCounts'), din(r.total)) + (r.years < 40 ? res(t('kNext'), din(r.next)) : ''); } }),
  laundry: por => ({
    s: { v: 1000000, casa: 1, c1: 0, c2: 0, c3: 0 }, teto: s => s.casa === 1 ? 1 : 3, soma: ['c1', 'c2', 'c3'], max: { v: s => s.casa === 1 ? 5e6 : 5e7 },
    ent: s => campo('v', t('kDirty') + ' <small>' + t('kMax') + ' ' + curto(s.casa === 1 ? 5e6 : 5e7) + '</small>', s.v) + opcoes('casa', t('kHouse'), [[1, e(por('home_1').name)], [3, e(por('home_2').name)]], s.casa) + [1, 2, 3].map(i => passo('c' + i, por('money_workbench_speedup_' + i), '+' + [0, 15, 20, 30][i] + '%', s['c' + i])).join(''),
    sai: s => { const h = launder(s.v, s.c1 * .15 + s.c2 * .2 + s.c3 * .3); return res(t('time2'), horas(h), 'topo') + res(t('kGet'), din(s.v * .95)) + res(t('kFee'), '5%') + res(t('kLenny'), din(s.v * .5)); } }),
  raid: por => ({
    s: { alvo: 'home_1', f1: 0, f2: 0, f3: 0, f4: 0, bk: 0 }, teto: s => RAID[s.alvo][1], soma: ['f1', 'f2', 'f3', 'f4'],
    ent: s => '<div class="alvos">' + Object.keys(RAID).map(k => '<button data-o="alvo" data-v2="' + k + '" aria-pressed="' + (k === s.alvo) + '">' + ic(k, por(k).rarity, 'topo') + '<span>' + e(por(k).name) + '</span></button>').join('') + '</div>' + [['f1', 1, 2, 1], ['f2', 2, 4, 3], ['f3', 3, 5, 5], ['f4', 1, 6, 20]].map(([k, i, r, q]) => passo(k, por('defense_module_' + i, r), '<span class="t' + r + '">' + j(RAR[r]) + '</span> · +' + q, s[k])).join('') + '<p class="fraco">' + t('slots') + ' <b class="n">' + (s.f1 + s.f2 + s.f3 + s.f4) + '/' + RAID[s.alvo][1] + '</b></p>' + opcoes('bk', j('Bunker'), [[0, t('kNo')], [1, '+3']], s.bk),
    sai: s => { const p = RAID[s.alvo][0] + s.f1 + s.f2 * 3 + s.f3 * 5 + s.f4 * 20 + s.bk * 3; return res(t('kDef'), num(p), 'topo') + [[1, 1], [2, 3], [3, 5]].map(([i, q]) => { const x = por('decoder_' + i), n = Math.ceil(p / q); return '<div class="dec">' + ic(x.icon, x.rarity, 'mini') + '<span><b>' + e(x.name) + '</b> <small class="t' + x.rarity + '">' + j(RAR[x.rarity]) + '</small></span><b class="n">' + n + '×</b><span class="n fraco">' + tempo(n * 12) + '</span></div>'; }).join(''); } }),
  grow: por => ({
    s: { fan: 0, pump: 0, uv: 0, mesas: 1, niv: 4000, not: 1 },
    ent: s => [['fan', 'fan_1', 12], ['pump', 'water_pump_2', 14], ['uv', 'uv_lamp_3', 24]].map(([k, i, p]) => '<button class="passo liga" data-liga="' + k + '" aria-pressed="' + !!s[k] + '">' + ic(i, por(i).rarity, 'mini') + '<span><b>' + e(por(i).name) + '</b><small>−' + p + '% ' + t('time2').toLowerCase() + '</small></span><i></i></button>').join('') + opcoes('mesas', t('kTables'), [1, 2, 3, 4, 5, 6].map(n => [n, String(n)]), s.mesas) + opcoes('niv', t('kPlant'), [[4000, j('Uncommon')], [6000, j('Epic')], [8000, j('Legendary')]], s.niv) + opcoes('not', t('kNot'), NIV5, s.not),
    sai: s => { const n = s.mesas * 6, g = grow(n, s), v = s.niv * (1 + FENCE[s.not - 1]); return res(t('kHarvest'), faixa(n * 2 * v, n * 4 * v), 'topo') + res(t('time2'), horas(g)) + res(t('kPerHour'), faixa(n * 2 * v / g, n * 4 * v / g)) + res(t('kPlants'), n); } }),
  sell: () => ({
    s: { v: 100000 }, ent: s => campo('v', t('kBase'), s.v),
    sai: s => '<div class="niv5">' + FENCE.map((b, i) => '<div><span>' + t('kNot') + ' ' + (i + 1) + '</span><small class="n">+' + Math.round(b * 100) + '%</small><b class="n">' + din(s.v * (1 + b)) + '</b></div>').join('') + '</div>' }),
};
// peças que as telas em arquivo próprio usam
const KIT = { $, tela, e, t, num, dec, guarda, url, dia, espera, dados, lang: () => lang };
const crosshair = () => telaMira(KIT);
async function calc(k) {
  if (k === 'sens') return telaSens(KIT);
  const it = (await espera(dados('items'))).items, C = CALCS[k]((i, r) => it.find(x => x.icon === i && (!r || x.rarity === r)) || { name: i, icon: i }), s = C.s;
  tela.innerHTML = '<h1>' + t('k_' + k) + '</h1><div class="calc"><section class="chapa" id="ent"></section><section class="chapa" id="sai"></section></div>' + (t('kn_' + k) === 'kn_' + k ? '' : '<p class="fraco">' + t('kn_' + k) + '</p>');
  const ent = () => { $('#ent').innerHTML = C.ent(s); }, sai = () => { $('#sai').innerHTML = C.sai(s); }; ent(); sai();
  $('#ent').oninput = ev => { const i = ev.target, c = i.dataset.n; if (!c) return; if ('dec' in i.dataset) s[c] = parseFloat(i.value.replace(',', '.')) || 0; else { s[c] = Math.min(+i.value.replace(/\D/g, '').slice(0, 12), C.max?.[c]?.(s) ?? 1e12); const resto = i.value.slice(i.selectionStart).replace(/\D/g, '').length; i.value = s[c] ? num(s[c]) : ''; let p = i.value.length; for (let n = resto; n > 0 && p > 0; p--) if (/\d/.test(i.value[p - 1])) n--; i.setSelectionRange(p, p); } sai(); };
  $('#ent').onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset; let volta;
    if (d.d) { const tot = C.soma.reduce((a, c) => a + s[c], 0), n = s[d.k] + +d.d; if (n < 0 || (+d.d > 0 && tot >= C.teto(s))) return; s[d.k] = n; volta = '[data-k="' + d.k + '"][data-d="' + d.d + '"]'; }
    if (d.o) { s[d.o] = typeof s[d.o] === 'number' ? +d.v2 : d.v2; volta = '[data-o="' + d.o + '"][data-v2="' + d.v2 + '"]'; if (C.soma && C.soma.reduce((a, c) => a + s[c], 0) > C.teto(s)) C.soma.forEach(c => { s[c] = 0; }); for (const c in C.max) s[c] = Math.min(s[c], C.max[c](s)); }
    if (d.liga) { s[d.liga] = +!s[d.liga]; volta = '[data-liga="' + d.liga + '"]'; }
    ent(); sai(); $(volta)?.focus({ preventScroll: true });
  };
}
// quedas e manutenções (robrunstatus.com); períodos que se encostam viram um só
async function status() {
  vivo = async () => { await dados('outages', true).catch(() => {}); await status(); };
  const [st, q] = await espera(Promise.all([dados('state'), dados('outages').catch(() => ({ list: [] }))])), l = q.list, corte = Date.now() - 30 * 864e5, mes = l.filter(x => x[1] > corte), ok = /^online$/i.test(st.status?.label || ''), dur = m => m < 60 ? m + ' min' : m < 2880 ? horas(m / 60) : Math.round(m / 1440) + ' ' + t('d');
  tela.innerHTML = '<h1>' + t('status') + '</h1><div class="grade2" style="margin-top:20px"><div class="lado"><section class="chapa"><p class="estado ' + (ok ? 'ok' : 'mal') + '">' + e(st.status?.label || '–') + '</p>' + (st.status?.since && ok ? '<p class="fraco">' + t('kSince') + ' ' + new Date(st.status.since).toLocaleString(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</p>' : '') + '<div class="fatos" style="margin-top:20px"><div><p>' + t('kDown30') + '</p><b class="n">' + dur(Math.round(mes.reduce((a, x) => a + x[1] - Math.max(x[0], corte), 0) / 6e4)) + '</b></div><div><p>' + t('kTimes') + '</p><b class="n">' + mes.length + '</b></div></div></section>' + blocoJogo(st) + '</div>'
    + quadro(t('kLog'), l.slice(0, 20).map(x => ['<b>' + t(x[2] ? 'kMaint' : 'kOutage') + '</b>', '<span class="n">' + new Date(x[0]).toLocaleString(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span>', '<b class="n">' + dur(Math.round((x[1] - x[0]) / 6e4)) + '</b>'])) + '</div>';
}
// cartão: tudo vai dentro do próprio link, nada é enviado para nós
const LING = ['en', 'pt', 'es', 'ru', 'de', 'fr', 'tr', 'pl', 'it', 'zh'];
const limpa = c => ({ n: String(c?.n ?? '').trim().slice(0, 24), i: String(c?.i ?? '').replace(/\D/g, '').slice(0, 8), s: /^(eu|na)-\d+$/.test(c?.s) ? c.s : '', l: LING.includes(c?.l) ? c.l : '' });
async function card() {
  const sv = await espera(dados('servers')), cru = location.hash.match(/^#card\/(.+)/)?.[1]; let de = null, c = { l: lang, s: meu() || '' };
  if (cru) try { const [n, i, s, l] = cru.split('~').map(decodeURIComponent); de = limpa({ n, i, s, l }); } catch {}
  if (!de?.n) { de = null; try { c = { ...c, ...JSON.parse(guarda.le('cartao') || '{}') }; } catch {} } c = de || limpa(c);
  const idi = l => new Intl.DisplayNames([lang], { type: 'language' }).of(l), L = abertos(sv).sort((a, b) => a.n.localeCompare(b.n));
  const nomeS = s => (s ? s.n + ' ' + cod(s) : ''); const desenha = () => { const s = sv.servers.find(x => x.k === c.s); $('#cartao').innerHTML = '<p class="nick">' + e(c.n || '–') + '<span>' + (c.i ? '#' + c.i : '') + '</span></p><div class="fatos">' + (s ? '<div><p>' + t('server') + '</p><b>' + e(s.n) + ' <span class="fraco n">' + cod(s) + '</span></b></div><div><p>' + t('wipesIn') + '</p><b class="n">' + falta(wipeAt(s) - Date.now()) + '</b></div>' : '') + (c.l ? '<div><p>' + t('kLang') + '</p><b>' + e(idi(c.l)) + '</b></div>' : '') + '</div><div class="linha" style="margin-top:24px"><button class="bt on" data-nick>' + t('kCopy') + '</button>' + LINKCARD + '</div>'; };
  const LINKCARD = '<button class="bt" data-lcard>' + t('share') + '</button>';
  tela.innerHTML = '<h1>' + t('card') + '</h1><div class="calc">' + (de ? '' : '<section class="chapa" id="ent"><label class="campo"><span>' + t('kNick') + '</span><input data-c="n" maxlength="24" autocomplete="off" value="' + e(c.n) + '"></label><label class="campo"><span>' + t('kNum') + '</span><input data-c="i" inputmode="numeric" maxlength="8" autocomplete="off" value="' + e(c.i) + '"></label><label class="campo"><span>' + t('server') + '</span><input id="qserv" type="search" autocomplete="off" placeholder="US-0 5846" value="' + e(nomeS(L.find(s => s.k === c.s))) + '"></label><div class="achados" id="sserv"></div><label class="campo"><span>' + t('kLang') + '</span><select data-c="l">' + LING.map(l => '<option value="' + l + '" ' + (l === c.l ? 'selected' : '') + '>' + e(idi(l)) + '</option>').join('') + '</select></label></section>') + '<section class="chapa foto cart" style="--foto:url(img/steam/5.jpg)" id="cartao"></section></div>';
  desenha();
  const muda = x => { c = limpa({ ...c, ...x }); guarda.poe('cartao', JSON.stringify(c)); desenha(); };
  if (!de) {
    // o jogo mostra "US-0 5846"; número inteiro com um servidor só já escolhe sozinho
    const q = $('#qserv'), lista = $('#sserv'), poeS = s => { q.value = nomeS(s); lista.innerHTML = ''; muda({ s: s.k }); };
    q.onfocus = () => q.select();
    $('#ent').oninput = ev => {
      const k = ev.target.dataset.c; if (k) return muda({ [k]: ev.target.value });
      const a = acha(L, q.value), certo = a.filter(s => q.value.trim().endsWith(String(s.id)));
      if (certo.length === 1 && a.length === 1) return poeS(a[0]);
      muda({ s: '' }); lista.innerHTML = a.slice(0, 6).map(s => `<button class="bt" type="button" data-serv="${s.k}"><b>${e(s.n)}</b> <span class="n fraco">${cod(s)}</span></button>`).join('') || (/\d{3}|[a-z]{3}/i.test(q.value) ? `<p class="fraco">${t('noServ')}</p>` : '');
    };
    lista.onclick = ev => { const b = ev.target.closest('[data-serv]'); if (b) poeS(L.find(s => s.k === b.dataset.serv)); };
  }
  $('#cartao').onclick = async ev => { const b = ev.target.closest('button'); if (!b || !c.n) return; const v = 'nick' in b.dataset ? c.n + (c.i ? '#' + c.i : '') : location.origin + location.pathname + '#card/' + [c.n, c.i, c.s, c.l].map(x => encodeURIComponent(x).replace(/~/g, '%7E')).join('~'); if (await navigator.clipboard.writeText(v).then(() => true, () => false)) b.textContent = t('copied'); };
}
// no Android o navegador não deixa a página avisar sozinha: lá o botão nem aparece
const AVISO = 'Notification' in window && !/Android/i.test(navigator.userAgent);
// aviso no navegador, só com o site aberto: 1 h antes do wipe e quando o estado do jogo muda
async function avisa() {
  if (guarda.le('avisa') !== '1' || !AVISO || Notification.permission !== 'granted') return;
  const [sv, st] = await Promise.all([dados('servers'), dados('state')]), s = sv.servers.find(x => x.k === meu()), f = s ? wipeAt(s) - Date.now() : 0;
  if (f > 0 && f <= 3600e3 && guarda.le('avisou') !== s.k + s.t) { guarda.poe('avisou', s.k + s.t); new Notification(s.n + ' ' + cod(s), { body: t('wipesIn') + ' ' + falta(f) }); }
  const a = st.status?.label, v = guarda.le('estado'); if (a) { if (v && v !== a) new Notification('ROB RUN', { body: a }); guarda.poe('estado', a); }
}

/* ---------- busca, rota e ações ---------- */
$('#busca').oninput = async ev => {
  const q = ev.target.value.trim().toLowerCase(), cx = $('#achados');
  if (q.length < 2) { cx.hidden = true; return; }
  const [mi, rl, sv, it, hs] = await Promise.all([dados('crosshairs').catch(() => ({})), dados('realm').catch(() => ({ districts: [] })), dados('servers').catch(() => ({ servers: [] })), dados('items').catch(() => ({ items: [] })), dados('heists').catch(() => ({ heists: [] }))]);
  if (ev.target.value.trim().toLowerCase() !== q) return;
  const r = [...acha(abertos(sv), q).slice(0, 5).map(s => [`#s/${s.k}`, `${s.n} ${cod(s)}`, falta(wipeAt(s) - Date.now())]),
    ...it.items.filter(x => x.name.toLowerCase().includes(q)).slice(0, 8).map(x => [`#items/${x.slug}`, x.name, din(x.sell), x]),
    ...rl.districts.filter(x => x.name.toLowerCase().includes(q)).map(x => [`#map/${sl(x.name)}`, x.name, `${t('level')} ${x.tier}`]),
    ...hs.heists.filter(x => x.name.toLowerCase().includes(q)).slice(0, 4).map(x => [`#heists/${x.slug}`, x.name, curto(x.potential)])];
  r.push(...MENUS[3][1].map(m => [`#${m}`, t(m.startsWith('calc/') ? 'k_' + m.slice(5) : m), t('tools')]).filter(x => (x[1] + (/sens$/.test(x[0]) ? ' sens dpi fov ads mouse' : x[0] === '#crosshair' ? ' crosshair tpc1' : '')).toLowerCase().includes(q)));
  r.push(...pessoas(mi).filter(x => x.code && x.name.toLowerCase().includes(q)).slice(0, 4).map(x => [`#crosshair/${x.code}`, x.name, t('crosshair')]));
  cx.innerHTML = r.map(x => `<a href="${e(x[0])}"><span class="comfoto">${x[3] ? ic(x[3].icon, x[3].rarity, 'mini') : ''}${e(x[1])}</span><small class="n">${e(x[2])}</small></a>`).join('') || `<a>–</a>`; cx.hidden = false;
};
addEventListener('keydown', ev => { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); $('#busca').focus(); } if (ev.key === 'Enter' && ev.target.matches('th[data-o],tr[data-v]')) ev.target.click(); if (ev.key === '/' && !/INPUT|SELECT/.test(ev.target.tagName)) { ev.preventDefault(); $('#busca').focus(); } });
$('#busca').onkeydown = ev => { if (ev.key === 'Enter') $('#achados a')?.click(); if (ev.key === 'Escape') $('#achados').hidden = true; };
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-v],[data-no],[data-cal],[data-link],[data-troca],[data-avisa]');
  if (!ev.target.closest('.busca') || ev.target.closest('#achados a')) $('#achados').hidden = true;
  if (!b || ev.target.closest('a')) return;
  const d = b.dataset;
  if (d.v) { guarda.poe('server', d.v); if (location.hash === '#home' || !location.hash) rota(); else location.hash = '#home'; scrollTo(0, 0); }
  if (d.no) location.hash = '#unlocks/' + d.no;
  if ('avisa' in d) { const liga = guarda.le('avisa') !== '1' && await Notification.requestPermission() === 'granted'; guarda.poe('avisa', liga ? '1' : ''); b.classList.toggle('on', liga); if (Notification.permission === 'denied') b.textContent = t('kBlock'); avisa().catch(() => {}); }
  if ('troca' in d) { guarda.poe('server', ''); rota(); }
  if (d.link) { await navigator.clipboard.writeText(`${location.origin}${location.pathname}#s/${d.link}`).catch(() => {}); b.textContent = t('copied'); }
  if (d.cal) {
    const s = (await dados('servers')).servers.find(x => x.k === d.cal), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics(s, `${location.origin}${location.pathname}#s/${s.k}`)], { type: 'text/calendar' })); a.download = `wipe-${s.id}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
});
// as fontes pedem crédito com link; fica só nesta página
function about() {
  const a = (h, n, q) => `<tr><td><a href="${h}" target="_blank" rel="noopener"><b>${n}</b></a></td><td class="fraco">${q}</td></tr>`;
  tela.innerHTML = `<h1>${t('about')}</h1><section class="quadro"><div class="rola"><table><tbody>${a('https://metaforge.app/rob-run', 'MetaForge', t('servers') + ', ' + t('items').toLowerCase())}${a('https://robrunstatus.com/', 'ROB RUN Status', t('status') + ' · CC BY 4.0')}${a('https://store.steampowered.com/app/4262460/', 'Steam', t('playing'))}</tbody></table></div></section>`;
}
const PAG = { about, home, servers, items, type, map, guns, heists, unlocks, bag, calc, crosshair, status, card };
// submenu do celular: a rolagem começa no começo de um item e o esmaecido aparece só do lado que tem mais
const bordas = m => { m.classList.toggle('mais-e', m.scrollLeft > 1); m.classList.toggle('mais-d', m.scrollLeft + m.clientWidth < m.scrollWidth - 1); };
const rolaMenu = () => {
  const on = $('#menu .on'), m = on?.parentElement; if (!on) return;
  m.style.paddingRight = '';
  if (m.scrollWidth > m.clientWidth) {
    const ini = a => a.getBoundingClientRect().left - m.getBoundingClientRect().left + m.scrollLeft, l = [...m.children], fim = ini(on) + on.offsetWidth, sobra = on === l.at(-1) ? 0 : 44;
    // 11 = folga interna do item
    const x = fim <= m.clientWidth - sobra ? 0 : ini(l.find(a => fim - ini(a) + 11 <= m.clientWidth - sobra) || on) - 11;
    const falta = x - (m.scrollWidth - m.clientWidth); if (falta > 0) m.style.paddingRight = falta + 'px';
    m.scrollLeft = x;
  }
  bordas(m);
};
$('#menu').addEventListener('scroll', ev => bordas(ev.target), true);
async function rota() {
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch {}
  let [pg, arg] = h.split('/');
  if (pg === 's' && /^(eu|na)-\d+$/.test(arg)) { guarda.poe('server', arg); history.replaceState(null, '', '#home'); pg = 'home'; }
  if (!Object.hasOwn(PAG, pg) || (pg === 'type' && !Object.hasOwn(CATS, arg))) pg = 'home';
  const minha = ++vez; vivo = null; document.documentElement.lang = lang; tela.oninput = null;
  if (pg === 'calc' && !CALC.includes(arg)) arg = 'prison';
  const aqui = pg === 'type' ? 'type/' + arg : pg === 'calc' ? 'calc/' + arg : pg, foco = document.activeElement?.closest('#menu a')?.getAttribute('href');
  $('#menu').innerHTML = MENUS.map(([g, l]) => `<div class="${l.includes(aqui) ? 'ab' : ''}"><h3><a href="#${l[0]}">${t(g)}</a></h3><p>${l.map(m => { const k = m.startsWith('type/') && m.slice(5), c = m.startsWith('calc/') && m.slice(5); return `<a href="#${m}" class="${m === aqui ? 'on' : ''} ${k ? 'ramo' : ''}" ${m === aqui ? 'aria-current="page"' : ''}><svg class="gl" viewBox="0 0 24 24" aria-hidden="true">${GL[k || c || m]}</svg><span>${k ? e(cat(k, it0[k])) : c ? t('k_' + c) : m === 'items' ? t('allItems') : m === 'servers' ? t('allServers') : m === 'guns' ? t('duel') : t(m)}</span></a>`; }).join('')}</p></div>`).join('');
  $('#busca').placeholder = t('find'); rolaMenu(); if (foco) $(`#menu a[href='${foco}']`)?.focus();
  try { const novo = lang === 'en' ? {} : await dados('lingua-' + lang).catch(() => ({})); if (minha !== vez) return; jogo = novo; await PAG[pg](arg); if (minha === vez) document.title = `${$('h1', tela)?.textContent.trim() || ''} · ROB RUN Pedia`; } catch (er) { if (er === SAIU || minha !== vez) return; tela.innerHTML = `<p class="fraco">${t('falhou')}</p>`; document.title = 'ROB RUN · WipeBell'; console.error(er); }
  rodape();
}
async function rodape() {
  dados('state').then(st => { $('#agora').innerHTML = `<b class="n">${agoraJoga(st)}</b> ${t('playing')}`; }, () => {});
  const sv = await dados('servers').catch(() => null), vel = sv ? Math.round((Date.now() - sv.at) / 6e4) : 0;
  $('#rodape').innerHTML = `<span>${t('fan')}</span><a href="#about">${t('about')}</a>${vel > 90 ? `<span class="sinal">${t('stale').replace('{m}', num(vel))}</span>` : ''}`;
}
$('#idioma').value = lang; $('#idioma').onchange = ev => { lang = ev.target.value; guarda.poe('lang', lang); rota(); };
addEventListener('hashchange', rota);
setInterval(() => { const c = $('[data-conta]'); if (c) c.innerHTML = conta(+c.dataset.conta - Date.now()); }, 15e3);
async function atualiza() {
  await Promise.allSettled([dados('servers', true), dados('state', true)]);
  rodape(); avisa().catch(() => {});
  if (vivo) vivo().catch(() => {});
  else if (['', '#home'].includes(location.hash) && !$('#qual')?.value) rota();
}
setInterval(() => { if (!document.hidden) atualiza(); else if (guarda.le('avisa') === '1') Promise.allSettled([dados('servers', true), dados('state', true)]).then(avisa).catch(() => {}); }, 2 * 6e4);
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualiza(); });
rota();
