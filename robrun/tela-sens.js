// Tela da sensibilidade. As contas ficam em calc.js; K traz as peças de app.js.
import { GRAU, JOGOS, grau, grauMira, volta, meiaTela, zoomDe, naTela, encaixa, outraDpi } from './calc.js?v=a52cba93';
import { le, escreve, pessoas } from './mira.js?v=a52cba93';

const ASPECTOS = { '16:9': 16 / 9, '16:10': 1.6, '21:9': 64 / 27, '32:9': 32 / 9, '4:3': 4 / 3 };
const MODOS = ['igual', 'lento', 'volta', 'tela'], PONTOS = [0, 50, 100];
const INI = { jogo: 'rust', modo: 'igual', dpi: 800, dpi2: 0, vert: 100, fov: 90, rr: .37, rrAds: .37, cm: 40, cmMira: 0, pct: 80, ratio: 1, zfov: 40, mult: 1, zval: 2.5, ow: 38, zoom: 0, fovA: 0, medida: 'zoom', ponto: 0, fovRR: 0, asp: '16:9', aw: 16, ah: 9 };
const LIVRES = { jogo: v => v === 'rr' || v === 'cm' || Object.hasOwn(JOGOS, v), modo: v => MODOS.includes(v), medida: v => v === 'zoom' || v === 'fov', asp: v => v === 'livre' || Object.hasOwn(ASPECTOS, v) };
// o que voltou do navegador só vale se for do tipo certo
export function abre(cru) {
  let o = {}; try { o = JSON.parse(cru) || {}; } catch {}
  const s = { ...INI, v: {} };
  for (const k in INI) if (LIVRES[k] ? LIVRES[k](o[k]) : typeof o[k] === 'number' && o[k] >= 0 && o[k] < 1e6) s[k] = o[k];
  for (const k in JOGOS) s.v[k] = typeof o.v?.[k] === 'number' && o.v[k] >= 0 && o.v[k] < 1e6 ? o.v[k] : JOGOS[k].v;
  return s;
}
// no campo de DPI, "1,600" e "1.600" são mil e seiscentos
export const numero = (x, dpi) => { x = x.trim(); if (dpi && /^\d{1,3}([.,\s]\d{3})+$/.test(x)) x = x.replace(/\D/g, ''); return Math.min(999999, Math.max(0, parseFloat(x.replace(',', '.')) || 0)); };
// General e ADS exatos para o que foi preenchido; null = falta número
export function conta(s) {
  const bom = (...l) => l.every(x => Number.isFinite(x) && x > 0), dpi2 = s.dpi2 || s.dpi, asp = s.asp === 'livre' ? s.aw / s.ah : ASPECTOS[s.asp], J = JOGOS[s.jogo];
  const g = s.jogo === 'rr' ? s.rr * GRAU : s.jogo === 'cm' ? volta(s.cm, s.dpi) : grau(s.jogo, s.v[s.jogo], s.fov), fov = bom(s.fovRR, asp) && s.fovRR < 180, r = { dpi: dpi2, asp, fovH: fov ? 2 * meiaTela(s.fovRR, asp) : null, zoom: null, general: null, ads: null };
  if (!bom(s.dpi, dpi2, g)) return r;
  const k = s.dpi / dpi2 / GRAU; r.general = g * k;
  if (s.modo === 'igual') r.ads = r.general;
  if (s.modo === 'lento' && bom(s.pct)) r.ads = r.general * s.pct / 100;
  if (s.modo === 'volta') { const a = s.jogo === 'rr' ? s.rrAds * GRAU : J?.mira ? grauMira[J.mira](g, ...{ cs2: [s.ratio, s.zfov], valorant: [s.mult, s.zval], ow2: [s.ow] }[J.mira]) : volta(s.cmMira, s.dpi); if (bom(a)) r.ads = a * k; }
  if (s.modo === 'tela') { const z = s.medida === 'zoom' ? s.zoom : fov && s.fovA > 0 && s.fovA < 180 ? zoomDe(s.fovRR, s.fovA) : 0; if (bom(z)) { r.zoom = z; if (!s.ponto || fov) r.ads = r.general * naTela(z, s.ponto / 100, s.fovRR, asp); } }
  return r;
}

export async function telaSens(K) {
  const { $, tela, e, t, dec, num, dia, guarda, url, espera, dados } = K, virg = n => (K.lang() === 'en' ? String(n) : String(n).replace('.', ','));
  const fora = await espera(dados('crosshairs').catch(() => ({ list: [] }))), gente = pessoas(fora).filter(x => x.general > 0 && x.general <= 1);
  const s = abre(guarda.le('sens'));
  const campo = (k, r, o = {}) => `<label class="campo"><span>${r}</span><input data-n="${k}" inputmode="decimal" autocomplete="off" value="${s[k] || !o.vazio ? virg(o.v ?? s[k]) : ''}" placeholder="${o.vazio ?? 0}">${o.dica ? `<small>${o.dica}</small>` : ''}</label>`;
  const ops = (k, l) => `<span class="grupo">${l.map(([v, n]) => `<button class="bt ${String(s[k]) === String(v) ? 'on' : ''}" aria-pressed="${String(s[k]) === String(v)}" data-o="${k}" data-v2="${v}">${n}</button>`).join('')}</span>`;
  const bloco = (r, h) => `<div class="campo"><span>${r}</span>${h}</div>`;

  function mirando() {
    const J = JOGOS[s.jogo];
    if (s.modo === 'lento') return `<label class="campo"><span>${t('sPct')} <b class="n" id="pct">${s.pct}%</b></span><input type="range" min="20" max="150" step="5" data-n="pct" value="${s.pct}"></label>`;
    if (s.modo === 'volta') return `<div class="trio">${s.jogo === 'rr' ? campo('rrAds', 'ADS') : J?.mira === 'cs2' ? campo('ratio', 'zoom_sensitivity_ratio') + campo('zfov', t('sZoomFov'), { dica: '40 = AWP, SSG 08' }) : J?.mira === 'valorant' ? campo('mult', t('sScoped')) + bloco(t('sZoom'), ops('zval', [1.25, 1.5, 2.5, 3.5, 5].map(z => [z, virg(z) + '×']))) : J?.mira === 'ow2' ? campo('ow', t('sOw') + ' %') : campo('cmMira', t('sCmA'), { vazio: '?', dica: t('sCmAh') })}</div>`;
    if (s.modo === 'tela') return `<div class="trio">${bloco(t('sBy'), ops('medida', [['zoom', 'Zoom'], ['fov', 'FOV']]))}${s.medida === 'zoom' ? campo('zoom', t('sZoomA') + ' ×', { vazio: '?', dica: t('sZoomH') }) : campo('fovA', t('sAimFov') + ' °', { vazio: '?' })}${bloco(t('sPoint'), ops('ponto', PONTOS.map(p => [p, p === 0 ? t('sCenter') : p === 100 ? t('sEdge') : p + '%'])))}</div>`;
    return '';
  }
  const entra = () => {
    const J = JOGOS[s.jogo], aberto = $('#ent details')?.open;
    $('#ent').innerHTML = `<h2>${t('sFrom')}</h2><div class="jogos">${[['rr', 'ROB RUN'], ['cm', t('sCm')], ...Object.entries(JOGOS).map(([k, x]) => [k, x.n])].map(([k, n]) => `<button class="bt ${s.jogo === k ? 'on' : ''}" aria-pressed="${s.jogo === k}" data-o="jogo" data-v2="${k}">${n}</button>`).join('')}</div>
    <div class="trio">${s.jogo === 'rr' ? campo('rr', 'General') : s.jogo === 'cm' ? campo('cm', t('sCm')) : campo('v', t('kSens') + (J.pct ? ' %' : ''), { v: s.v[s.jogo] })}${J?.fov ? campo('fov', 'FOV') : ''}${campo('dpi', 'DPI')}</div>
    <details ${aberto || s.dpi2 || s.vert !== 100 ? 'open' : ''}><summary>${t('sMore')}</summary><div class="trio">${campo('dpi2', t('sDpi2'), { vazio: s.dpi })}${campo('vert', t('sVert') + ' %')}</div></details>
    <h2>${t('sAim')}</h2><div class="modos">${MODOS.map(m => `<button data-o="modo" data-v2="${m}" aria-pressed="${s.modo === m}"><b>${t('sM_' + m)}</b><small>${t('sD_' + m + (m === 'volta' && s.jogo === 'rr' ? 'RR' : ''))}</small></button>`).join('')}</div>${mirando()}
    <h2>${t('sMon')}</h2><div class="trio">${bloco(t('sAspect'), ops('asp', [...Object.keys(ASPECTOS).map(a => [a, a]), ['livre', t('sFree')]]) + (s.asp === 'livre' ? `<span class="livre"><input data-n="aw" inputmode="decimal" value="${virg(s.aw)}" aria-label="${t('sAspect')} 1">:<input data-n="ah" inputmode="decimal" value="${virg(s.ah)}" aria-label="${t('sAspect')} 2"></span>` : ''))}${campo('fovRR', t('sFov') + ' °', { vazio: '?', dica: t('sFovH') })}</div>`;
  };
  // mousepad em escala: a largura da caixa vale PAD cm
  const PAD = 45, mesa = cm => { const l = [['General', cm[0]], ['ADS', cm[1]]].filter(x => x[1] > 0); return l.length ? `<figure class="pad"><div>${l.map(([n, v]) => `<p><span>${n}</span><b class="n">${dec(v, 1)} cm</b>${v > PAD ? `<em class="n">${dec(v / PAD, 1)}×</em>` : ''}</p><i style="width:${Math.min(100, v / PAD * 100).toFixed(2)}%"></i>`).join('')}</div><figcaption class="n">${t('sPad')} ${PAD} cm</figcaption></figure>` : ''; };
  const sai = () => {
    const r = conta(s), q = [r.general, r.ads].map(x => (x == null ? null : { ...encaixa(x), exato: x })), cheio = q.filter(Boolean), cm = q.map(x => x && volta(x.v * GRAU, r.dpi));
    const par = (n, f, cl = '') => `<tr class="${cl}"><th>${n}</th>${q.map((x, i) => `<td class="n">${x ? f(x, i) : '–'}</td>`).join('')}</tr>`, erroDe = x => (Math.abs(x.erro) < .05 ? '0%' : (x.erro > 0 ? '+' : '−') + dec(Math.abs(x.erro), 1) + '%');
    const alta = cheio.some(x => x.fora && x.exato > 1), baixa = cheio.some(x => x.baixo), ruim = alta || baixa, d = ruim && outraDpi(cheio.map(x => x.exato), r.dpi), borda = i => (r.fovH == null ? null : i === 0 ? r.fovH / 2 : s.modo === 'tela' && r.zoom ? Math.atan(Math.tan(r.fovH * Math.PI / 360) / r.zoom) * 180 / Math.PI : null);
    $('#sai').innerHTML = `<div class="duas">${q.map((x, i) => `<div><p>${i ? 'ADS' : 'General'}</p><b class="n">${x ? dec(x.v, 2) : '–'}</b><p>${x ? `<b class="n">${dec(cm[i], 1)}</b> ${t('sCm')}` : ''}</p></div>`).join('')}</div>${mesa(cm)}
    ${ruim ?`<div class="aviso"><span class="sinal">${[alta && t('sTop'), baixa && t('sMin')].filter(Boolean).join(' ')}</span>${d ? `<button class="bt" data-dpi="${d}">${t('sUse').replace('{d}', num(d))}</button>` : ''}</div>` : ''}${s.modo === 'tela' && r.general && r.ads == null && (s.medida === 'fov' || (s.zoom && s.ponto)) ? `<p class="sinal">${t('sFill')}</p>` : ''}
    <table class="contas"><thead><tr><th></th><th>General</th><th>ADS</th></tr></thead><tbody>${par(t('sHalf'), (x, i) => dec(cm[i] / 2, 1) + ' cm')}${r.fovH ? par(t('sToEdge'), (x, i) => (borda(i) ? dec(cm[i] * borda(i) / 360, 1) + ' cm' : '–')) : ''}${par('eDPI', x => num(Math.round(x.v * r.dpi * 10) / 10))}${par(t('sErr'), erroDe)}</tbody></table>
    <table class="contas"><thead><tr><th>${t('sMult')}</th><th>General</th><th>ADS</th></tr></thead><tbody>${par('Horizontal', x => dec(x.fora ? 1 : x.mult, 2))}${par('Vertical', x => dec((x.fora ? 1 : x.mult) * (s.vert || 100) / 100, 2))}</tbody></table>${r.fovH ? `<p class="fraco">${t('sHfov')} <b class="n">${dec(r.fovH, 1)}°</b></p>` : ''}`;
    guarda.poe('sens', JSON.stringify(s));
  };
  const cm = x => volta(x * GRAU, 1), codigo = x => { const r = le(x.code); return r.b ? `<a href="#crosshair/${escreve(r.b)}">${t('mGo')}</a>` : ''; };
  tela.innerHTML = `<div class="linha entre"><h1>${t('k_sens')}</h1><a class="bt" href="#crosshair">${t('crosshair')}</a></div><div class="calc sens"><section class="chapa" id="ent"></section><section class="chapa" id="sai"></section></div><p class="fraco peqn">${t('sFoot')}</p>
  ${gente.length ? `<section class="quadro"><h2>${t('sStream')} <span class="fraco">${gente.length}</span></h2><div class="rola"><table class="gente"><thead><tr><th></th><th>DPI</th><th>General</th><th>ADS</th><th>${t('sCm')}</th><th></th><th></th><th></th></tr></thead><tbody>${gente.sort((a, b) => a.name.localeCompare(b.name)).map(x => { const d = x.dpi > 0 && x.dpi < 1e5 ? x.dpi : 0, a = x.ads > 0 && x.ads <= 1 ? x.ads : 0; return `<tr><td><b>${e(x.name)}</b></td><td class="n">${d ? num(d) : '–'}</td><td class="n">${dec(x.general, 2)}</td><td class="n">${a ? dec(a, 2) : '–'}</td><td class="n">${d ? dec(cm(x.general) / d, 1) + (a ? ' · ' + dec(cm(a) / d, 1) : '') : '–'}</td><td>${codigo(x)}</td><td class="n fraco">${/^\d{4}-\d\d-\d\d$/.test(x.checked) ? dia(x.checked + 'T12:00') : ''}</td><td><a class="fraco" href="${url(x.source)}" target="_blank" rel="noopener">${t('mSource')}</a></td></tr>`; }).join('')}</tbody></table></div></section>` : ''}`;
  entra(); sai();
  $('#ent').oninput = ev => { const i = ev.target, k = i.dataset.n; if (!k) return; const v = numero(i.value, k === 'dpi' || k === 'dpi2'); if (k === 'v') s.v[s.jogo] = v; else s[k] = v; if (k === 'pct') $('#pct').textContent = v + '%'; if (k === 'dpi') { const d2 = $('[data-n=dpi2]'); if (d2) d2.placeholder = v; } sai(); };
  $('#ent').onclick = ev => { const b = ev.target.closest('[data-o]'); if (!b) return; const { o, v2 } = b.dataset; s[o] = typeof INI[o] === 'number' ? +v2 : v2; entra(); sai(); $(`[data-o="${o}"][data-v2="${v2}"]`)?.focus({ preventScroll: true }); };
  $('#sai').onclick = ev => { const d = ev.target.closest('[data-dpi]')?.dataset.dpi; if (!d) return; s.dpi2 = +d; entra(); sai(); };
}
