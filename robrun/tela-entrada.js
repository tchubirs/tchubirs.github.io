// Entrada: servidor da pessoa, contagem do wipe, rota na cidade e jogadores. K traz as peças de app.js.

/* ---------- TROCA DA FOTO DA CIDADE: só este objeto ----------
   rota:    as paradas, na ordem (slug de data/heists.json). Preço, tempo e itens saem dos dados.
   largo:   computador; cel: celular (em pé). Tudo em pixels da própria imagem:
   tam      largura e altura da imagem (no computador, 2560 de largura ou mais para não embaçar)
   paradas  onde fica o losango de cada parada: [x do losango, y da base do texto]
   trilho   o caminho: [x, y] em cada curva; { para: n } marca que chegou na parada n
   frente   opcional: imagem do mesmo tamanho, transparente, com o que passa na frente da linha */
export const CAPA = {
  rota: ['jewelry-store-east', 'electronics-store-downtown', 'looty-bay-bank'],
  largo: {
    img: 'img/capa/cidade-noite.webp', frente: 'img/capa/cidade-noite-frente.webp', tam: [2560, 1440],
    paradas: [[2195, 682], [1285, 722], [1078, 222]],
    trilho: [[2170, 742], { para: 0 }, [2130, 738], [2052, 883], [1987, 898], [1609, 790], [1569, 792], [1432, 773], [1394, 780], [1270, 767], { para: 1 }, [1207, 741], [1178, 666], [1223, 578], [1256, 548], [1180, 521], { para: 2 }],
  },
  cel: {
    img: 'img/capa/cidade-noite-cel.webp', frente: 'img/capa/cidade-noite-cel-frente.webp', tam: [1200, 1560],
    paradas: [[640, 1188], [70, 612], [640, 258]],
    trilho: [[706, 1249], { para: 0 }, [708, 1222], [478, 1182], [447, 1142], [523, 895], [514, 872], [514, 792], [499, 774], [492, 705], { para: 1 }, [514, 666], [604, 629], [732, 625], [783, 632], [800, 582], { para: 2 }],
  },
};

// trilho -> caminho com cantos arredondados e a fração em que cada parada chega
function caminho(tr, raio) {
  const p = tr.filter(Array.isArray), L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), pos = [0]; let c = 0, d = `M${p[0]}`, k = -1;
  for (let i = 1; i < p.length; i++) pos.push(c += L(p[i - 1], p[i]));
  for (let i = 1; i < p.length - 1; i++) { const b = p[i], [u, w] = [p[i - 1], p[i + 1]].map(a => { const r = Math.min(raio, L(a, b) / 2) / (L(a, b) || 1); return [b[0] + (a[0] - b[0]) * r, b[1] + (a[1] - b[1]) * r].map(z => z.toFixed(1)); }); d += `L${u}Q${b} ${w}`; }
  return { d: d + `L${p.at(-1)}`, chega: tr.flatMap(q => (Array.isArray(q) ? (k++, []) : [pos[k] / c])) };
}
// curva dos 7 dias em pontos de tela
function onda(p, L, A, topo) {
  const a = p[0][0], b = p.at(-1)[0], mx = Math.max(...p.map(q => q[1])), q = p.map(([t, v]) => [(t - a) / (b - a || 1) * L, A - v / mx * (A - topo)]); let d = `M${q[0]}`;
  for (let i = 1; i < q.length; i++) { const o = q[i - 2] || q[i - 1], m = q[i - 1], n = q[i], r = q[i + 1] || n; d += `C${[m[0] + (n[0] - o[0]) / 6, m[1] + (n[1] - o[1]) / 6, n[0] - (r[0] - m[0]) / 6, n[1] - (r[1] - m[1]) / 6, ...n].map(z => z.toFixed(1)).join(' ')}`; }
  return { d, q, alto: p.reduce((u, w, i) => (w[1] > p[u][1] ? i : u), 0), dias: p.flatMap(([t], i) => (i && new Date(t).getDate() !== new Date(p[i - 1][0]).getDate() ? [[q[i][0], t]] : [])) };
}

export async function telaEntrada(K) {
  const { $, tela, e, t, num, curto, tempo, ic, conta, espera, dados, abertos, cod, acha, linhaServidor, levar, semTempo, agoraJoga, meu, guarda, wipeAt, progress } = K;
  const cel = matchMedia('(max-width:560px)'), pilha = matchMedia('(max-width:900px)'), quieto = matchMedia('(prefers-reduced-motion:reduce)');
  const busca = () => espera(Promise.all([dados('servers'), dados('state').catch(() => ({})), dados('heists').catch(() => ({ heists: [] }))]));
  let [sv, st, hs] = await busca(), s;
  const hora = ms => new Date(ms).toLocaleString(K.lang(), { weekday: 'short', hour: '2-digit', minute: '2-digit' }).replace(/[.,]/g, '');
  const achaS = () => abertos(sv).find(x => x.k === meu()), paradas = CAPA.rota.map(k => hs.heists.find(x => x.slug === k)).filter(Boolean), inteira = paradas.length === CAPA.rota.length;
  const proxima = () => Object.entries(sv.next || {}).filter(x => x[1] > Date.now()).sort((a, b) => a[1] - b[1])[0];

  const abre = n => `${t(n[0].startsWith('eu') ? 'eu' : 'na')} ${hora(n[1])}`;
  const servidor = () => `<h1>${e(s.n)}</h1><p class="onde"><span>${cod(s)}</span><button data-troca>${t('change')}</button><button data-link="${s.k}">${t('share')}</button></p>
    <p class="rot">${t('zera')} <b>${hora(wipeAt(s))}</b></p><div class="conta" data-conta="${wipeAt(s)}">${conta(wipeAt(s) - Date.now())}</div>
    <div class="semana">${[0, 1, 2, 3, 4, 5, 6].map(i => `<i><b style="width:${Math.max(0, Math.min(1, progress(s, Date.now()) * 7 - i)) * 100}%"></b></i>`).join('')}</div>
    <div class="linha">${K.AVISO ? `<button class="bt lima ${guarda.le('avisa') === '1' ? 'on' : ''}" data-avisa title="${t('kAlertTip')}">${t('kAlert')}</button>` : ''}<button class="bt ${K.AVISO ? '' : 'lima'}" data-cal="${s.k}">${t('calendar')}</button></div>`;
  const escolhe = () => { const n = proxima(); return `<h1>${t('home')}</h1>${meu() ? `<p class="sinal">${t('gone')}</p>` : ''}<div class="qual"><input id="qual" type="search" placeholder="${t('pickHint')}" aria-label="${t('pickHint')}" autocomplete="off" spellcheck="false"><table><tbody id="ops"></tbody></table></div>
    ${n ? `<p class="rot">${t('next')} <b>${abre(n)}</b></p><div class="conta" data-conta="${n[1]}">${conta(n[1] - Date.now())}</div>` : ''}`; };
  const total = f => paradas.reduce((a, x) => a + f(x), 0), itens = [...new Map(paradas.flatMap(levar).map(y => [y.slug, y])).values()];
  const rota = () => !inteira ? '' : `<section class="rota"><h2>${t('kPlan')}</h2><p class="val">${curto(total(x => x.potential))}</p><p class="tem"><b>${tempo(total(x => x.openSeconds))}${paradas.some(semTempo) ? ' +' : ''}</b>${t('abrindo')}</p><span class="levar">${itens.map(y => `<a href="#items/${e(y.slug)}" title="${e(y.name)}">${ic(y.icon, y.rarity, 'amplo')}</a>`).join('')}</span><a class="bt" href="#heists/rota">${t('abrir')}</a></section>`;
  const cidade = () => {
    const c = CAPA[cel.matches ? 'cel' : 'largo'], [L, A] = c.tam, r = c.trilho && caminho(c.trilho, L / 120);
    return `<div class="cidadeC" style="--raz:${L / A}"><img src="${c.img}" alt="">${r ? `<svg viewBox="0 0 ${L} ${A}" aria-hidden="true">${['halo', 'borda', 'cor'].map(k => `<path class="${k}" d="${r.d}" pathLength="1"/>`).join('')}<g class="ponta"><circle/><circle/></g></svg>` : ''}${c.frente ? `<img src="${c.frente}" alt="">` : ''}${!inteira ? '' : paradas.map((x, i) => `<a class="par" data-f="${r ? r.chega[i] : 0}" href="#heists/${e(x.slug)}" title="${e(x.name)}" style="left:${c.paradas[i][0] / L * 100}%;top:${c.paradas[i][1] / A * 100}%"><i>${i + 1}</i><span>${e(x.name.split(' · ')[0])}<b>${curto(x.potential)}</b></span></a>`).join('')}</div>`;
  };
  // a linha se desenha uma vez e para: nada fica rodando com a página aberta
  function anda() {
    const cx = $('.cidadeC'), ps = cx.querySelectorAll('path'), pr = cx.querySelectorAll('.par'); if (!ps.length) return pr.forEach(x => x.classList.add('foi'));
    const T = ps[0].getTotalLength(), poe = f => { ps.forEach(p => { p.style.strokeDashoffset = 1 - f; }); const q = ps[0].getPointAtLength(T * f); cx.querySelector('.ponta').setAttribute('transform', `translate(${q.x} ${q.y})`); pr.forEach(x => x.classList.toggle('foi', f >= x.dataset.f - .004)); };
    if (quieto.matches) return poe(1);
    const ini = performance.now(), passo = ms => { if (!cx.isConnected) return; const f = Math.max(0, Math.min(1, (ms - ini) / 3200)) ** .9; poe(f); if (f < 1) requestAnimationFrame(passo); }; poe(0); requestAnimationFrame(passo);
  }
  // etiqueta de parada que passaria da borda direita anda para a esquerda
  const cabe = () => tela.querySelectorAll('.par').forEach(x => { x.style.marginLeft = ''; x.style.marginLeft = Math.min(0, innerWidth - 12 - x.getBoundingClientRect().right) + 'px'; });
  function jogadores() {
    const V = $('.vivo'); if (!V) return; cabe(); $('#jog').textContent = agoraJoga(st);
    const pts = (st.curve || []).filter(p => p[1] > 0), fim = pts.at(-1)?.[0], p = pts.filter(x => fim - x[0] < 6048e5), svg = V.querySelector('svg'), pico = V.querySelector('.pico7'), dias = V.querySelector('.diasC');
    if (p.length < 3 || Date.now() - fim > 1728e5) { svg.innerHTML = pico.innerHTML = dias.innerHTML = ''; return; }
    const m = pilha.matches, L = V.clientWidth, A = V.clientHeight - 26, num1 = m ? 14 : $('.jog').offsetWidth + 100, c = onda(p, L - num1, A, m ? 112 : 34), [fx, fy] = c.q.at(-1), [px, py] = c.q[c.alto];
    svg.setAttribute('viewBox', `0 0 ${L} ${A}`); svg.style.height = A + 'px';
    svg.innerHTML = `<defs><linearGradient id="gJ" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ede8e3" stop-opacity=".2"/><stop offset="1" stop-color="#ede8e3" stop-opacity=".02"/></linearGradient></defs><path d="${c.d}L${fx} ${A}L0 ${A}Z" fill="url(#gJ)"/><path d="${c.d}" fill="none" stroke="#ede8e3" stroke-width="2.500"/><circle class="pulsa" cx="${fx}" cy="${fy}" r="14"/><circle cx="${fx}" cy="${fy}" r="5.500" fill="#fff"/>`;
    dias.innerHTML = c.dias.filter(d => d[0] > 20 && d[0] < L - num1 - 20).map(d => `<span style="left:${d[0]}px">${new Date(d[1]).toLocaleDateString(K.lang(), { weekday: 'short' }).replace('.', '')}</span>`).join('');
    pico.style.cssText = `left:${Math.max(40, px)}px;top:${py - 30}px`; pico.title = t('peak7'); pico.innerHTML = `<b>${num(p[c.alto][1])}</b>`;
  }
  function desenha() {
    s = achaS();
    tela.innerHTML = `<section class="entra">${cidade()}<div class="veu"></div><div class="col"><section class="srv ${s ? '' : 'sem-srv'}">${s ? servidor() : escolhe()}</section>${rota()}</div>
      <section class="vivo"><svg preserveAspectRatio="none" role="img" aria-label="${t('online')}, 7 d"></svg><div class="diasC"></div><p class="pico7"></p><p class="jog"><span>${t('online')}</span><b id="jog"></b></p></section></section>`;
    const q = $('#qual'); if (q) { q.oninput = () => { $('#ops').innerHTML = q.value ? acha(abertos(sv), q.value).slice(0, 6).map(x => linhaServidor(x, Date.now())).join('') || `<tr><td class="fraco">${t('noServ')}</td></tr>` : ''; }; q.onkeydown = ev => { if (ev.key === 'Enter') $('#ops tr[data-v]')?.click(); }; if (!pilha.matches) q.focus({ preventScroll: true }); }
    anda(); jogadores(); new ResizeObserver(() => { if ($('.vivo')) jogadores(); }).observe($('.vivo'));
  }
  const vira = () => { if (!$('.entra')) return cel.removeEventListener('change', vira); $('.cidadeC').outerHTML = cidade(); anda(); cabe(); }; cel.addEventListener('change', vira);
  desenha(); document.fonts?.ready.then(() => { if ($('.entra')) jogadores(); });
  // chamada a cada 2 min: troca só os números; redesenha se o servidor abriu, zerou ou sumiu
  return async () => { [sv, st, hs] = await busca(); if (achaS()?.k !== s?.k) return desenha(); const n = !s && proxima(), c = $('.entra .conta'); if (n && c) { c.dataset.conta = n[1]; c.innerHTML = conta(n[1] - Date.now()); $('.entra .rot b').textContent = abre(n); } jogadores(); };
}
