// Tela da mira: editor, cena do jogo, código e galeria. K traz as peças de app.js.
import { PADRAO, CAMPOS, CORES, AZUL_ACERTO, le, escreve, pega, poe, monta, desenho, figura, raio, pessoas } from './mira.js?v=ef5986e1';
import { PRESETS } from './presets.js?v=ef5986e1';
import { JOGO_ } from './texto.js?v=ef5986e1';
import { lingua, nomeLingua, bandLingua, bandPais, marca } from './bandeiras.js?v=ef5986e1';

const FOTOS = [1, 6, 8, 0, 5, 3, 2];
const FUNDOS = { claro: '#dfe3df', escuro: '#15181a' };
// foto da cena: [arquivo, ponto onde a mira aponta (x, y de 0 a 1), largura em pixels]
const ALVO = { 1: ['img/capa/mira.webp', .5224, .3854, 3200] };
const ESTADOS = [['parado', 'mStill'], ['anda', 'mMove'], ['atira', 'mShoot'], ['corre', 'mSprint'], ['inimigo', 'gFoe'], ['aliado', 'gAlly']];
const ORDEM = [2, 5, 1, 0, 3, 4];
const MAX = 60;
const vistas = { estado: 'parado', fundo: '1', aba: 's', ling: '', filtro: '', ordem: 'fama', q: '' };
// forma para o filtro da galeria: 'p' = só ponto; '' = não desenha nada
const tipo = c => { const b = le(c).b, f = pega(b, 'forma'); return f && !pega(b, 'comp') ? (pega(b, 'temPonto') ? 'p' : '') : String(f); };
// sem a área de transferência nova (navegador antigo ou bloqueado), copia pelo jeito antigo
const copiar = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } };
// só miras com código válido voltam do navegador
export const minhas = cru => { let l = []; try { l = JSON.parse(cru); } catch {} return (Array.isArray(l) ? l : []).filter(x => x && typeof x.n === 'string' && le(x.c).b).slice(0, MAX).map(x => ({ n: x.n.slice(0, 24), c: escreve(le(x.c).b) })); };

export async function telaMira(K) {
  const { $, tela, e, t, dec, guarda, url, dia, espera, dados } = K, L = K.lang(), en = L === 'en';
  const [fora, pop] = await espera(Promise.all([dados('crosshairs').catch(() => ({})), dados('populares').catch(() => ({}))]));
  const noLink = (() => { try { return decodeURIComponent(/^#crosshair(?:\/|--)(.+)/.exec(location.hash)?.[1] || '').trim(); } catch { return '?'; } })(), link = noLink ? le(noLink) : null;
  let b = link?.b || le(guarda.le('mira')).b || le(PADRAO).b, lista = minhas(guarda.le('miras')), antes = [], ultimo = '', hora = 0, espLink = 0;

  const rot = k => en ? JOGO_[k] : `<span title="${JOGO_[k]}">${t('m_' + k)}</span>`, casas = k => ({ 1: 0, 10: 1, 100: 2 })[CAMPOS[k][1]], txt = k => dec(pega(b, k), casas(k));
  const barra = k => { const [, d, mn, mx] = CAMPOS[k]; return `<div class="lin"><span>${rot(k)}</span><input type="range" data-m="${k}" min="${mn}" max="${mx}" step="${1 / d}" aria-label="${JOGO_[k]}"><input class="val1" data-mn="${k}" inputmode="decimal" autocomplete="off" aria-label="${JOGO_[k]}"></div>`; };
  const liga = k => `<button class="lin" data-mt="${k}"><span>${rot(k)}</span><i class="chk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 12.5 4 4 7.5-8.5"/></svg></i></button>`;
  const cores = (k, r) => `<div class="lin"><span>${t(r)}</span><span class="coresM">${CORES.map((c, i) => `<button data-mc="${k}" data-i="${i}" style="--c:${i === 7 && /acerto/i.test(k) ? AZUL_ACERTO : c}" title="${t('mc' + i)}" aria-label="${t(r)}: ${t('mc' + i)}"></button>`).join('')}</span></div>`;
  const mostra = i => monta({ forma: i, comp: 7, gros: 2, vao: 5, temPonto: 0, temCont: 0, op: 1 });
  const seta = '<svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  /* galeria: cada cartão é { n: nome, c: código, pe: rodapé, l: idioma, f: seguidores, dica } */
  const seg = new Intl.NumberFormat(L, { notation: 'compact', maximumSignificantDigits: 3 }), fonte = x => [/^https:\/\//.test(x.source) && t('mSource') + ': ' + new URL(x.source).hostname, /^\d{4}-\d\d-\d\d$/.test(x.checked) && dia(x.checked + 'T12:00')].filter(Boolean).join(' · ');
  const elo = (u, h, dica = '') => url(u) === '#' ? h : `<a href="${url(u)}" target="_blank" rel="noopener"${dica ? ` title="${dica}"` : ''}>${h}</a>`, outras = x => (Array.isArray(x.also) ? x.also : []).map(y => elo(y.url, marca(y.platform))).join('');
  const avatar = x => /^img\/canais\/[\w.-]+$/.test(x.avatar) ? `<img class="av" src="${x.avatar}" alt="" loading="lazy">` : `<span class="av">${e([...x.name.trim()][0].toUpperCase())}</span>`;
  const gente = pessoas(fora).map(x => { const r = le(x.code).b, l = lingua(x.lang); return { n: x.name, c: r ? escreve(r) : '', l, f: +x.followers || 0, dica: fonte(x),
    pe: r ? `${avatar(x)}<span class="inf"><b>${elo(x.url, e(x.name))}</b><small>${marca(x.platform)}${outras(x)}${x.followers ? `<span title="${K.num(x.followers)} ${t('gSeg')}">${seg.format(x.followers)}</span>` : ''}</small></span>${bandLingua(l, L)}` : `<span>${elo(x.url, `${avatar(x)}<b>${e(x.name)}</b>${marca(x.platform)}`, x.followers ? `${K.num(x.followers)} ${t('gSeg')}` : '')}${outras(x)}</span>` }; });
  const usadas = pessoas({ list: (Array.isArray(pop.list) ? pop.list : []).map(x => x && { ...x, name: typeof x.name === 'string' ? x.name : x.name?.[L] || x.name?.en }) }).filter(x => le(x.code).b).map(x => ({ n: x.name, c: escreve(le(x.code).b), dica: fonte(x),
    pe: `<span class="inf"><b title="${e(x.name)}">${e(x.name)}</b><small>${e(x.game || '')}${x.aprox ? `<i>${t('gLike')}</i>` : ''}</small></span>${bandPais(x.country, L)}` }));
  const prontas = [['ROB RUN', PADRAO], ...PRESETS.map(([n, o]) => [n, escreve(monta(o))])].map(([n, c], i) => ({ n, c, pe: `<span class="inf"><b>${e(n)}</b><small>${i ? '' : t('mOfficial')}</small></span>` }));
  const salvas = () => lista.map((x, i) => ({ ...x, pe: `<input maxlength="24" data-nome="${i}" value="${e(x.n)}" aria-label="${t('mName')}"><button data-apaga="${i}">${t('mDel')}</button>` }));
  const ABAS = { s: () => gente, u: () => usadas, p: () => prontas, m: salvas }, comMira = gente.filter(x => x.c).length, quantos = l => gente.filter(x => x.l === l).length;
  const linguas = [...new Set(gente.map(x => x.l).filter(Boolean))].sort((a, z) => quantos(z) - quantos(a)), formas = [['p', t('fDot'), monta({ forma: 2, comp: 0, temPonto: 1, ponto: 7, temCont: 0 })], ...ORDEM.map(i => [String(i), t('f' + i), mostra(i)])];
  if (!gente.length && vistas.aba === 's') vistas.aba = usadas.length ? 'u' : 'p';

  tela.innerHTML = `<section class="cena"><div class="fotoM"></div><div class="sombraM"></div><div id="real"></div>
  <div class="mesaM"><section id="ed"><div class="nomeM"><h1>${t('crosshair')}</h1><a href="#calc/sens">${t('k_sens')}</a></div>
    <div class="fms">${ORDEM.map(i => `<button data-forma="${i}" title="${t('f' + i)}" aria-label="${t('f' + i)}">${figura(mostra(i), 60, 60)}</button>`).join('')}</div>
    ${cores('cor', 'mColor')}${['comp', 'gros', 'vao'].map(barra).join('')}${liga('temPonto')}${barra('ponto')}${cores('corPonto', 'mDotColor')}${liga('temCont')}${barra('contG')}
    <div class="sobM"><button class="maisM" data-mais aria-expanded="false" aria-controls="mais">${t('gMais')}${seta}</button><button class="maisM" data-faz="volta">${t('mUndo')}</button></div>
    <div id="mais" hidden>${['rot', 'op', 'pontoO', 'contO'].map(barra).join('')}
      <h3>${t('mMore3')}</h3><div class="lin"><span>${rot('dinamica')}</span><span class="grupo"><button class="bt" data-modo="0">Static</button><button class="bt" data-modo="1">Dynamic</button></span></div>${['anda', 'atira', 'corre', 'dispersao'].map(liga).join('')}
      <h3>${t('mMore2')}</h3>${liga('muda')}${cores('inimigo', 'mFoe')}${cores('aliado', 'mAlly')}${barra('acertoO')}${cores('corAcerto', 'mHit')}${cores('inimigoAcerto', 'mHitFoe')}${cores('aliadoAcerto', 'mHitAlly')}
      <h3>${t('mBack')}</h3><div class="fundosM">${FOTOS.map((n, i) => `<button data-fundo="${n}" style="background-image:url(img/steam/mini/${n}.jpg)" aria-label="${t('mPhoto')} ${i + 1}"></button>`).join('')}${Object.entries(FUNDOS).map(([k, c]) => `<button data-fundo="${k}" style="background:${c}" aria-label="${t(k === 'claro' ? 'mLight' : 'mDark')}"></button>`).join('')}</div></div>
  </section>
  <div class="lente"><div class="vidro" id="grande"><div></div></div><div id="estados">${ESTADOS.map(([v, r]) => `<button class="bt" data-estado="${v}">${t(r)}</button>`).join('')}</div></div></div>
  <section class="cod"><output id="codigo"></output><button class="bt lima" data-faz="copia">${t('gCopia')}</button><button class="bt" data-faz="link">${t('gLink')}</button><button class="bt" data-faz="salva">${t('mSave')}</button>
    <label class="cola"><input id="colar" placeholder="${t('mPaste')}" aria-label="${t('mPaste')}" autocomplete="off" spellcheck="false"></label><button class="bt q" data-ajuda aria-expanded="false" aria-controls="ajuda" aria-label="${t('mInGame')}" title="${t('mInGame')}">?</button><p id="erroM" role="status"></p>
    <div id="ajuda" hidden><ol><li><b>1</b><span>Esc › Settings › Crosshair › Crosshair Presets</span></li><li><b>2</b><span>${t('mS2b')}</span></li><li><b>3</b><span>${t('mS3b')}</span></li></ol><p>${t('mS4')}: Restore Crosshair Defaults</p><p>${t('mShapeNote')} ${t('mIll')} ${t('mMore2')}: ${t('mNotYet').toLowerCase()}</p></div></section></section>
  <section class="gal"><div class="barraG"><span class="grupo" id="abas"></span><label class="busca"><svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="achaM" type="search" placeholder="${t('gNome')}" aria-label="${t('gNome')}" autocomplete="off" spellcheck="false" value="${e(vistas.q)}"></label><span class="ordemG"><button data-ordem="fama">${t('gFama')}</button><button data-ordem="az">A–Z</button></span></div>
    <div class="barraG"><span class="linguasG">${linguas.map(l => `<button data-ling="${l}" title="${e(nomeLingua(l, L))}" aria-label="${e(nomeLingua(l, L))}">${bandLingua(l, L)}</button>`).join('')}</span><span class="formasG" role="group" aria-label="${t('mShape')}">${formas.map(([k, n, m]) => `<button data-filtro="${k}" title="${n}" aria-label="${n}">${figura(m, 60, 60)}</button>`).join('')}</span></div>
    <div class="galg"></div><div class="semM"></div></section>`;

  const grande = $('#grande'), real = $('#real'), ed = $('#ed'), erro = $('#erroM'), G = $('.gal'), parado = matchMedia('(prefers-reduced-motion: reduce)').matches, todos = (s, f) => tela.querySelectorAll(s).forEach(f);
  const abertura = ms => { const d = pega(b, 'dinamica'); return vistas.estado === 'anda' && d && pega(b, 'anda') ? 5 + 2 * Math.sin(ms / 170) : vistas.estado === 'atira' && d && pega(b, 'atira') ? 7 * Math.exp(-(ms % 130) / 90) + 3 : 0; };
  // a lente amplia 9×; mira grande que não cabe aparece menos ampliada
  const zoom = a => [9, 6, 4, 3].find(z => (raio(b) + 4) * 2 * z < a) || 2;
  function quadro(ms = 0) {
    const s = vistas.estado, alvo = s === 'inimigo' || s === 'aliado' ? s : '', o = { abre: abertura(ms), alvo, some: s === 'corre' && pega(b, 'dinamica') && pega(b, 'corre'), acerto: alvo ? alvo + 'Acerto' : s === 'atira' ? 'corAcerto' : '', forca: parado ? 1 : Math.max(0, 1 - (ms % 900) / 600) }, d = desenho(b, o);
    for (const c of [grande.firstElementChild, real]) { const z = c === real ? 1 : zoom(c.clientHeight), l = c.clientWidth / z / 2, a = c.clientHeight / z / 2; c.innerHTML = `<svg viewBox="${-l} ${-a} ${2 * l} ${2 * a}" aria-hidden="true">${d}</svg>`; }
  }
  // a mesma foto na cena e na lente, com a mira no mesmo ponto das duas
  function foto() {
    const cor = FUNDOS[vistas.fundo], [img, fx, fy, larg] = ALVO[vistas.fundo] || [`img/steam/${vistas.fundo}.jpg`, .5, .45, 1920], F = $('.fotoM'), W = F.clientWidth, H = F.clientHeight, c = grande.firstElementChild;
    c.style.background = cor || `url(${img}) ${c.clientWidth / 2 - fx * larg}px ${c.clientHeight / 2 - fy * larg * 9 / 16}px/${larg}px auto`;
    if (!W) return;
    const w = Math.max(W * 1.094, H * 2.18), h = w * 9 / 16, meio = (ed.getBoundingClientRect().right + grande.getBoundingClientRect().left) / 2 + 62, prende = (v, mn) => Math.min(0, Math.max(mn, v)), x = prende(meio - fx * w, W - w), y = prende(.331 * H - fy * h, H - h);
    F.style.background = cor || `url(${img}) ${x}px ${y}px/${w}px auto no-repeat`; real.style.left = (cor ? meio : x + fx * w) + 'px'; real.style.top = y + fy * h + 'px';
  }
  let roda = 0;
  const anima = () => { cancelAnimationFrame(roda); const passo = ms => { if (!grande.isConnected) return; quadro(ms); if (!parado && !['parado', 'corre'].includes(vistas.estado)) roda = requestAnimationFrame(passo); }; passo(parado ? 40 : performance.now()); };
  function palco() {
    for (const k of ['estado', 'fundo']) todos(`[data-${k}]`, x => { const on = x.dataset[k] === String(vistas[k]); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    foto(); anima();
  }
  // põe o valor de b em cada controle, sem redesenhar o editor (o foco fica onde está)
  function controles(menos) {
    const sem = { ponto: !pega(b, 'temPonto'), contG: !pega(b, 'temCont'), comp: pega(b, 'forma') === 0 };
    todos('[data-m]', x => { const k = x.dataset.m, [, , mn, mx] = CAMPOS[k]; x.value = pega(b, k); x.style.setProperty('--p', (pega(b, k) - mn) / (mx - mn)); x.closest('.lin').classList.toggle('sem-uso', !!sem[k]); });
    todos('[data-mn]', x => { if (x !== menos) x.value = txt(x.dataset.mn); });
    todos('[data-mc]', x => x.setAttribute('aria-pressed', pega(b, x.dataset.mc) === +x.dataset.i));
    todos('[data-mt]', x => x.setAttribute('aria-pressed', pega(b, x.dataset.mt)));
    todos('[data-forma]', x => x.setAttribute('aria-pressed', pega(b, 'forma') === +x.dataset.forma));
    todos('[data-modo]', x => x.classList.toggle('on', pega(b, 'dinamica') === !!+x.dataset.modo));
    ['anda', 'atira', 'corre'].forEach(k => { ed.querySelector(`[data-mt=${k}]`).disabled = !pega(b, 'dinamica'); });
    const c = escreve(b); $('#codigo').textContent = c; $('[data-faz=volta]').disabled = !antes.length;
    todos('[data-usa]', x => x.parentElement.classList.toggle('on', x.dataset.usa === c));
  }
  function guardaLink() { clearTimeout(espLink); espLink = setTimeout(() => { if (grande.isConnected && location.hash.startsWith('#crosshair')) history.replaceState(history.state, '', '#crosshair/' + escreve(b)); }, 300); }
  function muda(novo, de = '', menos) {
    const a = escreve(b), c = escreve(novo); if (a === c) return controles(menos);
    if (!de || de !== ultimo || Date.now() - hora > 900) { antes.push(a); antes = antes.slice(-50); } ultimo = de; hora = Date.now();
    b = novo; guarda.poe('mira', c); guardaLink(); controles(menos); anima();
  }
  const diz = (r, ok) => { erro.className = ok ? 'bom' : 'sinal'; erro.textContent = ok ? t('mLoaded') : r ? t('mE_' + r.erro).replace('{n}', r.n) : ''; };

  const cartao = x => `<article class="mcart" data-tipo="${tipo(x.c)}"><button class="jan" data-usa="${x.c}" aria-label="${e(x.n)}"${x.dica ? ` title="${e(x.dica)}"` : ''}>${figura(le(x.c).b, 200, 120)}</button><div class="quem">${x.pe}</div></article>`;
  function galeria() {
    if (vistas.aba === 'm' && !lista.length) vistas.aba = gente.length ? 's' : 'p';
    const v = vistas, q = v.q.trim().toLowerCase(), nome = (x, y) => x.n.localeCompare(y.n, L, { sensitivity: 'base' });
    $('#abas').innerHTML = [['s', t('gAll'), comMira, gente.length], ['u', t('gUsed'), '', usadas.length], ['p', t('mOurs'), '', 1], ['m', t('mMine'), lista.length, lista.length]].filter(x => x[3]).map(([k, n, c]) => `<button class="bt ${k === v.aba ? 'on' : ''}" aria-pressed="${k === v.aba}" data-aba="${k}">${n}${c ? ` <small>${c}</small>` : ''}</button>`).join('');
    const l = ABAS[v.aba]().filter(x => (v.aba !== 's' || !v.ling || x.l === v.ling) && (!q || x.n.toLowerCase().includes(q)));
    if (v.ordem === 'az') l.sort(nome); else if (v.aba === 's') l.sort((x, y) => y.f - x.f || nome(x, y));
    const com = l.filter(x => x.c && (!v.filtro || tipo(x.c) === v.filtro)), sem = v.filtro ? [] : l.filter(x => !x.c);
    $('.galg').innerHTML = com.map(cartao).join('') || (sem.length ? '' : `<p class="fraco" style="grid-column:1/-1">${t('gNada')}</p>`); $('.semM').innerHTML = sem.map(x => x.pe).join(''); $('.semM').hidden = !sem.length;
    $('.linguasG').hidden = v.aba !== 's'; $('[data-ordem=fama]').hidden = v.aba !== 's';
    for (const k of ['ling', 'filtro', 'ordem']) todos(`[data-${k}]`, x => { const on = x.dataset[k] === v[k]; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    controles();
  }
  // relê o que está guardado antes de gravar: outra aba pode ter mexido
  const grava = f => { const c = guarda.le('miras'), l = c == null ? [...lista] : minhas(c); f(l); lista = l; guarda.poe('miras', JSON.stringify(l)); galeria(); };
  const mesma = (l, x) => l.findIndex(y => y.n === x.n && y.c === x.c);
  function salva() {
    diz(); let cheio = false;
    grava(l => { cheio = l.length >= MAX; if (cheio) return; let n = l.length + 1; while (l.some(x => x.n === `${t('crosshair')} ${n}`)) n++; l.unshift({ n: `${t('crosshair')} ${n}`, c: escreve(b) }); Object.assign(vistas, { aba: 'm', filtro: '', q: '' }); $('#achaM').value = ''; });
    if (cheio) { erro.className = 'sinal'; erro.textContent = t('mFull').replace('{n}', MAX); return; }
    G.scrollIntoView({ behavior: 'smooth' }); const i = $('[data-nome="0"]'); if (matchMedia('(min-width:901px)').matches) { i.focus({ preventScroll: true }); i.select(); }
  }

  ed.oninput = ev => { const d = ev.target.dataset; if (d.m) muda(poe(b, d.m, ev.target.value), d.m); else if (d.mn) { const v = parseFloat(ev.target.value.replace(',', '.')), [, , mn, mx] = CAMPOS[d.mn]; if (v >= mn && v <= mx) muda(poe(b, d.mn, v), d.mn, ev.target); } };
  ed.onchange = ev => { const k = ev.target.dataset.mn; if (!k) return; const v = parseFloat(ev.target.value.replace(',', '.')); if (Number.isFinite(v) && ev.target.value !== txt(k)) muda(poe(b, k, v), k); controles(); };
  $('#colar').oninput = ev => { const v = ev.target.value.trim(); if (!v) return diz(); const r = le(v); diz(r, !!r.b); if (r.b) muda(r.b); };
  $('.cena').onclick = async ev => {
    const x = ev.target.closest('button'); if (!x) return; const d = x.dataset, abre = (id, no = $(id).hidden) => { $(id).hidden = !no; x.setAttribute('aria-expanded', no); };
    if (d.mc) muda(poe(b, d.mc, d.i)); else if (d.mt) muda(poe(b, d.mt, !pega(b, d.mt))); else if (d.forma) muda(poe(b, 'forma', d.forma)); else if (d.modo) muda(poe(b, 'dinamica', +d.modo));
    for (const k of ['estado', 'fundo']) if (d[k]) { vistas[k] = d[k]; palco(); }
    if ('mais' in d) abre('#mais'); if ('ajuda' in d) abre('#ajuda');
    if (d.faz === 'volta' && antes.length) { b = le(antes.pop()).b; ultimo = ''; guarda.poe('mira', escreve(b)); guardaLink(); controles(); anima(); }
    if (d.faz === 'salva') salva();
    if (d.faz === 'copia' || d.faz === 'link') { const c = escreve(b); if (await copiar(d.faz === 'copia' ? c : `${location.origin}${location.pathname}#crosshair/${c}`)) { x.textContent = t('copied'); clearTimeout(x.volta); x.volta = setTimeout(() => { x.textContent = t(d.faz === 'copia' ? 'gCopia' : 'gLink'); }, 1500); } else getSelection().selectAllChildren($('#codigo')); }
  };
  G.onclick = ev => {
    const x = ev.target.closest('button'); if (!x) return; const d = x.dataset;
    for (const k of ['ling', 'filtro']) if (d[k]) { vistas[k] = vistas[k] === d[k] ? '' : d[k]; galeria(); }
    if (d.ordem) { vistas.ordem = vistas.ordem === d.ordem ? 'fama' : d.ordem; galeria(); }
    if (d.aba) { vistas.aba = d.aba; galeria(); $(`[data-aba=${d.aba}]`).focus(); }
    if (d.usa) { muda(le(d.usa).b); diz(); scrollTo({ top: 0, behavior: 'smooth' }); }
    if (d.apaga) { if (x.textContent !== t('mSure')) { x.textContent = t('mSure'); return; } const y = lista[d.apaga]; grava(l => { const i = mesma(l, y); if (i >= 0) l.splice(i, 1); }); }
  };
  G.onchange = ev => { const i = ev.target.dataset.nome; if (i) { const y = lista[i], n = ev.target.value.trim().slice(0, 24); grava(l => { const i = mesma(l, y); if (i >= 0 && n) l[i].n = n; }); } };
  $('#achaM').oninput = ev => { vistas.q = ev.target.value; galeria(); };
  new ResizeObserver(() => { if (grande.isConnected) { foto(); quadro(); } }).observe($('.cena'));
  galeria(); palco();
  if (link && !link.b) { $('#colar').value = noLink.slice(0, 80); diz(link); }
}
