// Tela da mira: editor, prévia, código e galerias. K traz as peças de app.js.
import { PADRAO, CAMPOS, CORES, AZUL_ACERTO, le, escreve, pega, poe, monta, desenho, figura, pessoas } from './mira.js?v=412ae084';
import { PRESETS } from './presets.js?v=412ae084';
import { JOGO_ } from './texto.js?v=412ae084';

const FOTOS = [1, 6, 8, 0, 5, 3, 2];
const FUNDOS = { claro: '#dfe3df', escuro: '#15181a' };
const ESTADOS = [['parado', 'mStill'], ['anda', 'mMove'], ['atira', 'mShoot'], ['corre', 'mSprint'], ['inimigo', 'mFoe'], ['aliado', 'mAlly']];
const MAX = 60;
const vistas = { estado: 'parado', fundo: '1', zoom: 4, filtro: '' };
// forma para o filtro da galeria: 'p' = só ponto; '' = não desenha nada
const tipo = c => { const b = le(c).b, f = pega(b, 'forma'); return f && !pega(b, 'comp') ? (pega(b, 'temPonto') ? 'p' : '') : String(f); };
// sem a área de transferência nova (navegador antigo ou bloqueado), copia pelo jeito antigo
const copiar = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } };
// só miras com código válido voltam do navegador
export const minhas = cru => { let l = []; try { l = JSON.parse(cru); } catch {} return (Array.isArray(l) ? l : []).filter(x => x && typeof x.n === 'string' && le(x.c).b).slice(0, MAX).map(x => ({ n: x.n.slice(0, 24), c: escreve(le(x.c).b) })); };

export async function telaMira(K) {
  const { $, tela, e, t, dec, guarda, url, dia, espera, dados } = K, en = K.lang() === 'en';
  const fora = await espera(dados('crosshairs').catch(() => ({ list: [] })));
  const gente = pessoas(fora).filter(x => le(x.code).b);
  const noLink = (() => { try { return decodeURIComponent(/^#crosshair(?:\/|--)(.+)/.exec(location.hash)?.[1] || '').trim(); } catch { return '?'; } })(), link = noLink ? le(noLink) : null;
  let b = link?.b || le(guarda.le('mira')).b || le(PADRAO).b, lista = minhas(guarda.le('miras')), antes = [], ultimo = '', hora = 0, espLink = 0;

  const rot = k => en ? JOGO_[k] : `<span title="${JOGO_[k]}">${t('m_' + k)}</span>`, casas = k => ({ 1: 0, 10: 1, 100: 2 })[CAMPOS[k][1]], txt = k => dec(pega(b, k), casas(k));
  const barra = k => { const [, d, mn, mx] = CAMPOS[k]; return `<div class="mi-l"><span>${rot(k)}</span><input type="range" data-m="${k}" min="${mn}" max="${mx}" step="${1 / d}" aria-label="${JOGO_[k]}"><input class="n" data-mn="${k}" inputmode="decimal" autocomplete="off" aria-label="${JOGO_[k]}"></div>`; };
  const liga = k => `<button class="mi-l mi-t" data-mt="${k}"><span>${rot(k)}</span><i></i></button>`;
  const cores = (k, r) => `<div class="mi-l"><span>${t(r)}</span><div class="cores">${CORES.map((c, i) => `<button data-mc="${k}" data-i="${i}" style="--c:${i === 7 && /acerto/i.test(k) ? AZUL_ACERTO : c}" title="${t('mc' + i)}" aria-label="${t(r)}: ${t('mc' + i)}"></button>`).join('')}</div></div>`;
  const mostra = i => monta({ forma: i, comp: 7, gros: 2, vao: 5, temPonto: 0, temCont: 0, op: 1 });
  const cartao = (c, n, pe = '', cl = '') => `<div class="mi-c ${cl}" data-tipo="${tipo(c)}"><button data-usa="${c}">${figura(le(c).b)}<span>${e(n)}</span></button>${pe}</div>`;
  const filtros = [['p', t('fDot'), monta({ forma: 2, comp: 0, temPonto: 1, ponto: 7, temCont: 0 })], ...[0, 1, 2, 3, 4, 5].map(i => [String(i), t('f' + i), mostra(i)])];
  const visto = gente.map(x => x.checked).filter(x => /^\d{4}-\d\d-\d\d$/.test(x)).sort().pop();

  tela.innerHTML = `<div class="linha entre"><h1>${t('crosshair')}</h1><a class="bt" href="#calc/sens">${t('k_sens')}</a></div>
  <div class="mira"><div class="mi-v">
    <div class="palcos"><div class="palco" id="grande"><small></small><span class="grupo" id="zooms">${[2, 4, 8].map(z => `<button class="bt n" data-zoom="${z}">${z}×</button>`).join('')}</span><div></div></div><div class="palco" id="real"><small>${t('mReal')}</small><div></div></div></div>
    <div class="mi-op"><span class="grupo" id="estados">${ESTADOS.map(([v, r]) => `<button class="bt" data-estado="${v}">${t(r)}</button>`).join('')}</span>
      <span class="fundos">${Object.entries(FUNDOS).map(([k, c]) => `<button data-fundo="${k}" style="background:${c}" aria-label="${t('mBack')}: ${t(k === 'claro' ? 'mLight' : 'mDark')}"></button>`).join('')}${FOTOS.map((n, i) => `<button data-fundo="${n}" style="background-image:url(img/steam/mini/${n}.jpg)" aria-label="${t('mBack')}: ${t('mPhoto')} ${i + 1}"></button>`).join('')}</span></div>
    <p class="fraco peqn" id="avisoM"></p>
    <section class="chapa mi-cod"><p>${t('mCode')}</p><output class="n" id="codigo"></output><div class="linha"><button class="bt on" data-faz="copia">${t('mCopy')}</button><button class="bt" data-faz="link">${t('share')}</button><button class="bt" data-faz="volta">${t('mUndo')}</button></div>
      <form class="linha" id="salva"><input maxlength="24" placeholder="${t('mName')}" aria-label="${t('mName')}" autocomplete="off"><button class="bt">${t('mSave')}</button></form>
      <label class="campo"><span>${t('mPaste')}</span><input id="colar" placeholder="TPC1-…" autocomplete="off" spellcheck="false"></label><p id="erroM" role="status"></p></section>
  </div>
  <section class="chapa" id="ed">
    <div class="formas">${[0, 1, 2, 3, 4, 5].map(i => `<button data-forma="${i}" title="${t('f' + i)}" aria-label="${t('f' + i)}">${figura(mostra(i), 60, 60)}</button>`).join('')}</div>
    ${cores('cor', 'mColor')}${['comp', 'gros', 'vao'].map(barra).join('')}
    <div class="mi-g">${liga('temPonto')}${barra('ponto')}${cores('corPonto', 'mDotColor')}</div><div class="mi-g">${liga('temCont')}${barra('contG')}</div>
    <details><summary>${t('mMore1')}</summary>${['rot', 'op', 'pontoO', 'contO'].map(barra).join('')}</details>
    <details><summary>${t('mMore3')}</summary><div class="mi-l"><span>${rot('dinamica')}</span><span class="grupo"><button class="bt" data-modo="0">Static</button><button class="bt" data-modo="1">Dynamic</button></span></div>${['anda', 'atira', 'corre', 'dispersao'].map(liga).join('')}</details>
    <details><summary>${t('mMore2')}</summary><p class="fraco peqn">${t('mNotYet')}</p>${liga('muda')}${cores('inimigo', 'mFoe')}${cores('aliado', 'mAlly')}${barra('acertoO')}${cores('corAcerto', 'mHit')}${cores('inimigoAcerto', 'mHitFoe')}${cores('aliadoAcerto', 'mHitAlly')}</details>
  </section></div>
  <section class="quadro"><h2>${t('mInGame')}</h2><ol class="jogo3"><li><b>${t('mS1')}</b>Esc › Settings › Crosshair › Crosshair Presets</li><li><b>${t('mS2')}</b>${t('mS2b')}</li><li><b>${t('mS3')}</b>${t('mS3b')}</li><li><b>${t('mS4')}</b>Restore Crosshair Defaults</li></ol></section>
  <div id="minhas"></div>
  <div id="filtro" role="group" aria-label="${t('mShape')}">${filtros.map(([k, n, m]) => `<button data-filtro="${k}" title="${n}" aria-label="${n}">${figura(m, 60, 60)}</button>`).join('')}</div>
  ${gente.length ? `<section class="quadro" data-gal><h2>${t('mStreamers')} <span class="fraco">${gente.length}</span>${visto ? ` <small class="fraco n" id="visto">${dia(visto + 'T12:00')}</small>` : ''}</h2><div class="miras">${gente.map(x => cartao(escreve(le(x.code).b), x.name, `<p><a href="${url(x.source)}" target="_blank" rel="noopener">${t('mSource')}</a></p>`)).join('')}</div></section>` : ''}
  <section class="quadro" data-gal><h2>${t('mOurs')} <span class="fraco">${PRESETS.length}</span></h2><div class="miras">${PRESETS.map(([n, o]) => cartao(escreve(monta(o)), n)).join('')}</div></section>
  <section class="quadro"><h2>${t('mOfficial')}</h2><div class="miras">${cartao(PADRAO, 'ROB RUN')}</div></section>`;

  const grande = $('#grande'), real = $('#real'), ed = $('#ed'), erro = $('#erroM'), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abertura = ms => { const d = pega(b, 'dinamica'); return vistas.estado === 'anda' && d && pega(b, 'anda') ? 5 + 2 * Math.sin(ms / 170) : vistas.estado === 'atira' && d && pega(b, 'atira') ? 7 * Math.exp(-(ms % 130) / 90) + 3 : 0; };
  function quadro(ms = 0) {
    const s = vistas.estado, alvo = s === 'inimigo' || s === 'aliado' ? s : '', o = { abre: abertura(ms), alvo, some: s === 'corre' && pega(b, 'dinamica') && pega(b, 'corre'), acerto: alvo ? alvo + 'Acerto' : s === 'atira' ? 'corAcerto' : '', forca: parado ? 1 : Math.max(0, 1 - (ms % 900) / 600) }, d = desenho(b, o);
    for (const [p, z] of [[grande, vistas.zoom], [real, 1]]) { const c = p.lastElementChild, l = c.clientWidth / z / 2, a = c.clientHeight / z / 2; c.innerHTML = `<svg viewBox="${-l} ${-a} ${2 * l} ${2 * a}" aria-hidden="true">${d}</svg>`; }
  }
  let roda = 0;
  const anima = () => { cancelAnimationFrame(roda); const passo = ms => { if (!grande.isConnected) return; quadro(ms); if (!parado && !['parado', 'corre'].includes(vistas.estado)) roda = requestAnimationFrame(passo); }; passo(parado ? 40 : performance.now()); };
  function palco() {
    for (const p of [grande, real]) { const z = p === grande ? vistas.zoom : 1, cor = FUNDOS[vistas.fundo]; p.style.background = cor || `url(img/steam/${vistas.fundo}.jpg) 50% 50%/${1920 * (z > 1 ? 1 + z / 4 : 1)}px`; p.classList.toggle('claro', vistas.fundo === 'claro'); }
    grande.firstElementChild.textContent = `${t('mZoomed')} ${vistas.zoom}×`;
    for (const k of ['estado', 'zoom', 'fundo']) tela.querySelectorAll(`[data-${k}]`).forEach(x => { const on = x.dataset[k] === String(vistas[k]); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    $('#avisoM').textContent = [['anda', 'atira'].includes(vistas.estado) ? t('mIll') : '', [0, 3, 4].includes(pega(b, 'forma')) ? t('mShapeNote') : ''].filter(Boolean).join(' ');
    anima();
  }
  // põe o valor de b em cada controle, sem redesenhar o editor (o foco fica onde está)
  function controles(menos) {
    const sem = { ponto: !pega(b, 'temPonto'), contG: !pega(b, 'temCont'), comp: pega(b, 'forma') === 0 };
    ed.querySelectorAll('[data-m]').forEach(x => { x.value = pega(b, x.dataset.m); x.closest('.mi-l').classList.toggle('sem-uso', !!sem[x.dataset.m]); });
    ed.querySelectorAll('[data-mn]').forEach(x => { if (x !== menos) x.value = txt(x.dataset.mn); });
    ed.querySelectorAll('[data-mc]').forEach(x => x.setAttribute('aria-pressed', pega(b, x.dataset.mc) === +x.dataset.i));
    ed.querySelectorAll('[data-mt]').forEach(x => x.setAttribute('aria-pressed', pega(b, x.dataset.mt)));
    ed.querySelectorAll('[data-forma]').forEach(x => x.setAttribute('aria-pressed', pega(b, 'forma') === +x.dataset.forma));
    ed.querySelectorAll('[data-modo]').forEach(x => x.classList.toggle('on', pega(b, 'dinamica') === !!+x.dataset.modo));
    ['anda', 'atira', 'corre'].forEach(k => { ed.querySelector(`[data-mt=${k}]`).disabled = !pega(b, 'dinamica'); });
    const c = escreve(b); $('#codigo').textContent = c; $('[data-faz=volta]').disabled = !antes.length;
    tela.querySelectorAll('[data-usa]').forEach(x => x.parentElement.classList.toggle('on', x.dataset.usa === c));
  }
  function guardaLink() { clearTimeout(espLink); espLink = setTimeout(() => { if (grande.isConnected && location.hash.startsWith('#crosshair')) history.replaceState(null, '', '#crosshair/' + escreve(b)); }, 300); }
  function muda(novo, de = '', menos) {
    const a = escreve(b), c = escreve(novo); if (a === c) return controles(menos);
    if (!de || de !== ultimo || Date.now() - hora > 900) { antes.push(a); antes = antes.slice(-50); } ultimo = de; hora = Date.now();
    b = novo; guarda.poe('mira', c); guardaLink(); controles(menos); palco();
  }
  const diz = (r, ok) => { erro.className = ok ? 'bom' : 'sinal'; erro.textContent = ok ? t('mLoaded') : r ? t('mE_' + r.erro).replace('{n}', r.n) : ''; };

  function galeria() {
    $('#minhas').innerHTML = lista.length ? `<section class="quadro"><h2>${t('mMine')} <span class="fraco">${lista.length}</span></h2><div class="miras">${lista.map((x, i) => `<div class="mi-c"><button data-usa="${x.c}" aria-label="${e(x.n)}">${figura(le(x.c).b)}</button><p><input maxlength="24" data-nome="${i}" value="${e(x.n)}" aria-label="${t('mName')}"><button data-apaga="${i}">${t('mDel')}</button></p></div>`).join('')}</div></section>` : '';
    controles();
  }
  // relê o que está guardado antes de gravar: outra aba pode ter mexido
  const grava = f => { const c = guarda.le('miras'), l = c == null ? [...lista] : minhas(c); f(l); lista = l; guarda.poe('miras', JSON.stringify(l)); galeria(); };
  const mesma = (l, x) => l.findIndex(y => y.n === x.n && y.c === x.c);

  ed.oninput = ev => { const d = ev.target.dataset; if (d.m) muda(poe(b, d.m, ev.target.value), d.m); else if (d.mn) { const v = parseFloat(ev.target.value.replace(',', '.')), [, , mn, mx] = CAMPOS[d.mn]; if (v >= mn && v <= mx) muda(poe(b, d.mn, v), d.mn, ev.target); } };
  ed.onchange = ev => { const k = ev.target.dataset.mn; if (!k) return; const v = parseFloat(ev.target.value.replace(',', '.')); if (Number.isFinite(v) && ev.target.value !== txt(k)) muda(poe(b, k, v), k); controles(); };
  ed.onclick = ev => { const x = ev.target.closest('button'); if (!x) return; const d = x.dataset; if (d.mc) muda(poe(b, d.mc, d.i)); else if (d.mt) muda(poe(b, d.mt, !pega(b, d.mt))); else if (d.forma) muda(poe(b, 'forma', d.forma)); else if (d.modo) muda(poe(b, 'dinamica', +d.modo)); };
  $('#colar').oninput = ev => { const v = ev.target.value.trim(); if (!v) return diz(); const r = le(v); diz(r, !!r.b); if (r.b) muda(r.b); };
  $('#salva').onsubmit = ev => { ev.preventDefault(); const i = ev.target.firstElementChild; diz(); grava(l => { if (l.length >= MAX) { erro.className = 'sinal'; erro.textContent = t('mFull').replace('{n}', MAX); return; } l.unshift({ n: i.value.trim().slice(0, 24) || `${t('crosshair')} ${l.length + 1}`, c: escreve(b) }); i.value = ''; }); };
  $('.mi-v').onclick = async ev => {
    const x = ev.target.closest('button'); if (!x) return; const d = x.dataset;
    for (const k of ['estado', 'fundo']) if (d[k]) { vistas[k] = d[k]; palco(); }
    if (d.zoom) { vistas.zoom = +d.zoom; palco(); }
    if (d.faz === 'volta' && antes.length) { b = le(antes.pop()).b; ultimo = ''; guarda.poe('mira', escreve(b)); guardaLink(); controles(); palco(); }
    if (d.faz === 'copia' || d.faz === 'link') { const c = escreve(b); if (await copiar(d.faz === 'copia' ? c : `${location.origin}${location.pathname}#crosshair/${c}`)) { x.textContent = t('copied'); clearTimeout(x.volta); x.volta = setTimeout(() => { x.textContent = t(d.faz === 'copia' ? 'mCopy' : 'share'); }, 1500); } else getSelection().selectAllChildren($('#codigo')); }
  };
  function filtra() {
    tela.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x.dataset.filtro === vistas.filtro));
    tela.querySelectorAll('[data-gal]').forEach(g => { let n = 0; g.querySelectorAll('.mi-c').forEach(c => { c.hidden = !!vistas.filtro && c.dataset.tipo !== vistas.filtro; n += !c.hidden; }); g.querySelector('h2 span').textContent = n; g.hidden = !n; });
  }
  $('#filtro').onclick = ev => { const x = ev.target.closest('button'); if (!x) return; vistas.filtro = vistas.filtro === x.dataset.filtro ? '' : x.dataset.filtro; filtra(); };
  tela.querySelectorAll('.quadro .miras,#minhas').forEach(g => {
    g.onclick = ev => {
      const x = ev.target.closest('button'); if (!x) return; const d = x.dataset;
      if (d.usa) { muda(le(d.usa).b); diz(); $('.mira').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (grande.getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: 'smooth' }); }
      if (d.apaga) { if (x.textContent !== t('mSure')) { x.textContent = t('mSure'); return; } const y = lista[d.apaga]; grava(l => { const i = mesma(l, y); if (i >= 0) l.splice(i, 1); }); }
    };
    g.onchange = ev => { const i = ev.target.dataset.nome; if (i) { const y = lista[i], n = ev.target.value.trim().slice(0, 24); grava(l => { const i = mesma(l, y); if (i >= 0 && n) l[i].n = n; }); } };
  });
  new ResizeObserver(() => { if (grande.isConnected) quadro(); }).observe(grande);
  galeria(); filtra(); palco();
  if (link && !link.b) { $('#colar').value = noLink.slice(0, 80); diz(link); }
}
