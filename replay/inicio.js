// O caminho novo do Povix: uma pergunta, três botões, e do primeiro toque ao vídeo baixado em 3 toques
// (Ver os melhores → o clipe → Baixar). O motor é o do site: fonteDoMomento, cortarMomento, gravarVertical.
import { idDaPaginaDoVod, clipeDaKick } from './kick.js?v=af44697be9';
import { escapar as e } from './escapar.js?v=af44697be9';
import { paraLink } from './relogio.js?v=af44697be9';
import { aindaAbre as abre, vodVive, fonteDoMomento, cortarMomento, gravarVertical, ganchoDoMomento, transcricaoDasFalas } from './momento-baixar.js?v=af44697be9';
import { suavizar } from './suavizar.js?v=af44697be9';
import { prepararSomDaGravacao } from './retrato.js?v=af44697be9';

const T = {
  pt: {
    pergunta: 'O que você quer fazer?', melhores: 'Ver os melhores clipes', procurar: 'Escreva o que procura', exemplo: 'Procurar um streamer', verStreamers: 'Ver os streamers', montar: 'Montar meu clipe',
    clipes: 'clipes', clipe: 'clipe', todos: 'ver todos ({n})', tudo: 'Tudo', viral: 'Reações', highlight: 'PvP',
    quem: 'Quem você procura?', nome: 'nome do streamer', ninguem: 'Ninguém com esse nome aqui.', buscarKick: 'Procurar “{c}” na Kick',
    cole: 'Cole o link do clipe', link: 'kick.com/…', abrir: 'Abrir', linkRuim: 'Não reconheci esse link. Cole um link da Kick.',
    baixar: 'Baixar', pe: 'Em pé', deitado: 'Deitado', ajustar: 'Ajustar', pronto: 'Pronto', mesmaHora: 'Na mesma hora',
    legenda: 'Legenda da fala', chamada: 'Título no começo', gancho: 'Abrir pelo melhor momento',
    pegando: 'pegando o vídeo', montando: 'montando', aba: 'Deixe esta aba aberta.', cancelar: 'Cancelar', baixou: 'Baixado', copiar: 'Copiar texto do post', copiado: 'Copiado',
    proximo: 'Próximo clipe', falhou: 'Este vídeo não abre mais.', naoBaixou: 'Não deu para baixar. Tente de novo.', semCam: 'Não achei a webcam: ficou só o jogo.',
    tres: 'Baixar os {n} melhores', carregando: 'Abrindo…', semNada: 'Não consegui abrir os clipes.', voltar: 'Voltar', menu: 'Mais', duvida: 'Sobre este clipe', som: 'Som', cheia: 'Tela cheia', inicio: 'Começo', final: 'Fim', posicao: 'Posição',
    avancado: 'Modo avançado', twitch: 'Versão Twitch', antiga: 'Lista antiga', naKick: 'Abrir na Kick', noAvancado: 'Editar no modo avançado', publico: 'Clipe do público', achado: 'Achado pelo Povix', views: '{n} visualizações', forca: 'Força do clipe: {n} de 100',
  },
  en: {
    pergunta: 'What do you want to do?', melhores: 'Watch the best clips', procurar: 'Type what you want', exemplo: 'Find a streamer', verStreamers: 'See the streamers', montar: 'Make my own clip',
    clipes: 'clips', clipe: 'clip', todos: 'see all ({n})', tudo: 'All', viral: 'Reactions', highlight: 'PvP',
    quem: 'Who are you looking for?', nome: 'streamer name', ninguem: 'Nobody with that name here.', buscarKick: 'Search “{c}” on Kick',
    cole: 'Paste the clip link', link: 'kick.com/…', abrir: 'Open', linkRuim: 'I did not recognize that link. Paste a Kick link.',
    baixar: 'Download', pe: 'Vertical', deitado: 'Wide', ajustar: 'Adjust', pronto: 'Done', mesmaHora: 'At the same time',
    legenda: 'Speech captions', chamada: 'Title at the start', gancho: 'Open with the best moment',
    pegando: 'getting the video', montando: 'putting it together', aba: 'Keep this tab open.', cancelar: 'Cancel', baixou: 'Downloaded', copiar: 'Copy post text', copiado: 'Copied',
    proximo: 'Next clip', falhou: 'This video no longer opens.', naoBaixou: 'Could not download. Try again.', semCam: 'No webcam found: game only.',
    tres: 'Download the top {n}', carregando: 'Opening…', semNada: 'Could not open the clips.', voltar: 'Back', menu: 'More', duvida: 'About this clip', som: 'Sound', cheia: 'Full screen', inicio: 'Start', final: 'End', posicao: 'Position',
    avancado: 'Advanced mode', twitch: 'Twitch version', antiga: 'Old list', naKick: 'Open on Kick', noAvancado: 'Edit in advanced mode', publico: 'Clip from viewers', achado: 'Found by Povix', views: '{n} views', forca: 'Clip strength: {n} of 100',
  },
  es: {
    pergunta: '¿Qué quieres hacer?', melhores: 'Ver los mejores clips', procurar: 'Escribe lo que buscas', exemplo: 'Buscar un streamer', verStreamers: 'Ver los streamers', montar: 'Armar mi clip',
    clipes: 'clips', clipe: 'clip', todos: 'ver todos ({n})', tudo: 'Todo', viral: 'Reacciones', highlight: 'PvP',
    quem: '¿A quién buscas?', nome: 'nombre del streamer', ninguem: 'Nadie con ese nombre aquí.', buscarKick: 'Buscar “{c}” en Kick',
    cole: 'Pega el enlace del clip', link: 'kick.com/…', abrir: 'Abrir', linkRuim: 'No reconocí ese enlace. Pega un enlace de Kick.',
    baixar: 'Descargar', pe: 'Vertical', deitado: 'Horizontal', ajustar: 'Ajustar', pronto: 'Listo', mesmaHora: 'A la misma hora',
    legenda: 'Subtítulos de la voz', chamada: 'Título al comienzo', gancho: 'Abrir con el mejor momento',
    pegando: 'trayendo el video', montando: 'armando', aba: 'Deja esta pestaña abierta.', cancelar: 'Cancelar', baixou: 'Descargado', copiar: 'Copiar texto del post', copiado: 'Copiado',
    proximo: 'Siguiente clip', falhou: 'Este video ya no abre.', naoBaixou: 'No se pudo descargar. Intenta de nuevo.', semCam: 'No encontré la cámara: quedó solo el juego.',
    tres: 'Descargar los {n} mejores', carregando: 'Abriendo…', semNada: 'No pude abrir los clips.', voltar: 'Volver', menu: 'Más', duvida: 'Sobre este clip', som: 'Sonido', cheia: 'Pantalla completa', inicio: 'Comienzo', final: 'Fin', posicao: 'Posición',
    avancado: 'Modo avanzado', twitch: 'Versión Twitch', antiga: 'Lista anterior', naKick: 'Abrir en Kick', noAvancado: 'Editar en modo avanzado', publico: 'Clip del público', achado: 'Hallado por Povix', views: '{n} vistas', forca: 'Fuerza del clip: {n} de 100',
  },
};
const CANAL = /^[a-z0-9_-]{1,40}$/i;
const CLIPE = /clip_[A-Za-z0-9]{10,40}/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ANTES_S = 3;
// atalho: o único evento com momentos prontos (o mesmo EVENTO_PADRAO de pagina-momentos.js).
const EVENTO = 'abisal';

const $ = (s) => document.querySelector(s);
const tela = $('#tela');
const guardado = (k, se) => { try { return localStorage.getItem(k) ?? se; } catch { return se; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* janela privada */ } };
let lingua = [guardado('replay.idioma'), ...(navigator.languages || []).map((l) => l.slice(0, 2))].find((l) => l in T) || 'pt';
const t = (k, v = {}) => T[lingua][k].replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const noIdioma = (o) => (o && (o[lingua] || o.pt)) || '';
const ic = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const relogio = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const dados = { evento: '', todos: [], falas: {} };
const lista = { itens: [], filtro: 'tudo', todos: false, volta: '#/' };
let vez = null; // o que está a tocar: { m, fonte, hls, video, de, ate, deC, ateC, ... }
let descida = null;

const temVod = (m) => UUID.test(m.uuid || '') && Number.isFinite(m.aosS);
const temClipe = (m) => CLIPE.test(m.clipe || '');
// Sem a gravação toca o clipe da Kick, que tem outra duração: aí a lista não diz o tempo.
const foto = (m) => (/^eventos\/[a-z0-9-]+\/[A-Za-z0-9_.-]+\.(jpe?g|png|webp)$/.test(m.miniatura || '') || /^https:\/\/([a-z0-9-]+\.)*kick\.com\//.test(m.miniatura || '') ? m.miniatura : '');
const img = (m) => (m && foto(m) ? `<img src="${e(foto(m))}" alt="" loading="lazy">` : '<span class="sem"></span>');
const porForca = (a, b) => (b.potencial ?? 0) - (a.potencial ?? 0) || a.inicioMs - b.inicioMs;

/** Quem mais filmava no mesmo instante: as visões do outro lado e os clipes de outros que se cruzam no relógio. */
function angulos(m) {
  const dura = m.fimMs - m.inicioMs;
  const povs = (m.povs || []).filter((p) => CANAL.test(p?.canal || '') && temVod(p))
    .map((p) => ({ ...p, id: `${m.id}|${p.canal}`, inicioMs: m.inicioMs, fimMs: m.inicioMs + dura })).filter((k) => abre(k));
  const cruzam = dados.todos.filter((k) => k.canal !== m.canal && temClipe(k) && Math.min(k.fimMs, m.fimMs) - Math.max(k.inicioMs, m.inicioMs) > 5000);
  const vistos = new Set();
  return [...povs, ...cruzam].filter((k) => !vistos.has(k.canal) && vistos.add(k.canal)).slice(0, 4);
}

function linkDaKick(m) {
  if (temClipe(m)) return `https://kick.com/${m.canal}/clips/${m.clipe}`;
  return m.vodId ? `https://kick.com/${m.canal}/videos/${m.vodId}?t=${Math.max(0, Math.round(m.aosS))}` : `https://kick.com/${m.canal}`;
}
function linkAvancado(m) {
  const canais = [m.canal, ...angulos(m).map((a) => a.canal)];
  return `avancado.html#s=${encodeURIComponent(paraLink({ canais, agoraMs: m.inicioMs, focos: canais.slice(0, 2), marca: { de: m.inicioMs, ate: m.fimMs }, momentos: [{ ms: Math.round((m.inicioMs + m.fimMs) / 2), protagonista: m.canal }] }))}`;
}

// ---------- telas ----------
function entrada() {
  tela.innerHTML = `<section class="entrada"><div class="fundo"></div><h1>${t('pergunta')}</h1><div class="escolhas">
    <a class="escolha um" href="#/clipes">${ic('tocar')}${t('melhores')}</a>
    ${campoDeBusca()}
    <a class="escolha" href="#/montar">${ic('tesoura')}${t('montar')}</a></div></section>`;
  ligarBusca();
}

const campoDeBusca = (texto = '') => `<form class="escolha busca" role="search">${ic('streamer')}<input value="${e(texto)}" placeholder="${t('exemplo')}" aria-label="${t('procurar')}" autocomplete="off" spellcheck="false" enterkeyhint="search" maxlength="80"></form>`;
function ligarBusca() {
  tela.querySelector('.busca').onsubmit = (ev) => {
    ev.preventDefault();
    const v = ev.target.querySelector('input').value.trim();
    const canal = dados.todos.find((m) => m.canal.toLowerCase() === v.replace(/^@/, '').toLowerCase())?.canal;
    location.hash = !v ? '#/streamers' : canal ? `#/s/${canal}` : `#/busca/${encodeURIComponent(v)}`;
  };
}

// atalho: procura as palavras nos clipes prontos; rever quando a busca souber pedir uma kill por quem, quando e arma.
const limpo = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const VAZIAS = new Set('de do da dos das o a os as e com no na em um uma the of from with and in el la los las del con y clipe clipes clip clips'.split(' '));
function busca(texto) {
  const palavras = limpo(texto).split(/[^a-z0-9_-]+/).filter((x) => x && !VAZIAS.has(x));
  const itens = palavras.length ? dados.todos.filter((m) => {
    const tudo = ` ${limpo([m.canal, noIdioma(m.resumo), noIdioma(m.reacao), noIdioma(m.chamada), m.titulo].join(' ')).replace(/[^a-z0-9_-]+/g, ' ')}`;
    return palavras.every((x) => tudo.includes(` ${x}`));
  }) : [];
  lista.itens = itens;
  lista.volta = location.hash;
  tela.innerHTML = `<div class="estreito">${campoDeBusca(texto)}</div><h1 class="num"><b>${itens.length}</b> ${t(itens.length === 1 ? 'clipe' : 'clipes')}</h1>
    ${itens.length ? '' : `<div class="estreito"><a class="go" href="#/streamers">${t('verStreamers')}</a></div>`}<div class="grade">${itens.map((m) => cartao(m)).join('')}</div>`;
  ligarBusca();
}

const cartao = (m, semNome) => `<a class="cl" href="#/clipe/${encodeURIComponent(m.id)}"><span class="ft">${foto(m) ? img(m) : ''}${vodVive(m) ? `<i>${relogio((m.fimMs - m.inicioMs) / 1000)}</i>` : ''}</span>${semNome ? '' : `<b>${e(m.canal)}</b>`}<small>${e(noIdioma(m.resumo))}</small></a>`;

function clipes(canal = '') {
  const base = canal ? dados.todos.filter((m) => m.canal === canal || (m.povs || []).some((p) => p.canal === canal)) : dados.todos;
  const bons = canal || lista.todos ? base : base.filter((m) => m.nivel !== 'resto');
  const linha = (m) => (m.linha === 'highlight' ? 'highlight' : 'viral');
  const duas = new Set(bons.map(linha)).size > 1;
  const itens = duas && lista.filtro !== 'tudo' ? bons.filter((m) => linha(m) === lista.filtro) : bons;
  lista.itens = itens;
  lista.volta = canal ? `#/s/${canal}` : '#/clipes';
  const dele = canal ? itens.filter((m) => m.canal === canal).slice(0, 3) : [];
  tela.innerHTML = `<h1 class="num"><b>${itens.length}</b> ${canal ? e(canal) : t(itens.length === 1 ? 'clipe' : 'clipes')}</h1>
    ${duas ? `<div class="filtros">${['tudo', 'viral', 'highlight'].map((f) => `<button data-filtro="${f}" class="${lista.filtro === f ? 'on' : ''}">${t(f)}</button>`).join('')}</div>` : ''}
    ${dele.length > 1 ? `<button class="tx" id="tres">${t('tres', { n: dele.length })}</button>` : ''}
    <div class="grade">${itens.map((m) => cartao(m, m.canal === canal)).join('')}</div>
    ${!canal && !lista.todos && base.length > bons.length ? `<button class="tx" id="todos">${t('todos', { n: base.length })}</button>` : ''}`;
  for (const b of tela.querySelectorAll('[data-filtro]')) b.onclick = () => { lista.filtro = b.dataset.filtro; clipes(canal); };
  if ($('#todos')) $('#todos').onclick = () => { lista.todos = true; clipes(); };
  if ($('#tres')) $('#tres').onclick = () => { prepararSomDaGravacao(); location.hash = `#/clipe/${encodeURIComponent(dele[0].id)}`; vezDaFila = dele.map((m) => m.id); };
}

function streamers() {
  const grupos = new Map();
  for (const m of dados.todos) grupos.set(m.canal, [...(grupos.get(m.canal) || []), m]);
  tela.innerHTML = `<h1>${t('quem')}</h1><input class="campo" type="search" autocomplete="off" spellcheck="false" placeholder="${t('nome')}" aria-label="${t('nome')}"><div class="pessoas"></div>`;
  const campo = tela.querySelector('input');
  const pinta = () => {
    const q = campo.value.trim().toLowerCase().replace(/^.*kick\.com\//, '').replace(/^@/, '');
    const achados = [...grupos].filter(([c]) => c.toLowerCase().includes(q));
    tela.querySelector('.pessoas').innerHTML = achados.map(([c, ms]) => `<a class="pessoa" href="#/s/${e(c)}">${img(ms.find(foto))}<b>${e(c)}</b><span>${ms.length}</span></a>`).join('')
      || `<div><p class="tx">${t('ninguem')}</p>${CANAL.test(q) ? `<a class="go" href="${e(avancadoDo(q))}">${t('buscarKick', { c: e(q) })}</a>` : ''}</div>`;
  };
  campo.oninput = pinta;
  pinta();
  if (matchMedia('(hover: hover)').matches) campo.focus();
}
const avancadoDo = (canal) => `avancado.html#s=${encodeURIComponent(paraLink({ canais: [canal.toLowerCase()] }))}`;

function montar() {
  tela.innerHTML = `<h1>${t('cole')}</h1><form class="estreito"><input class="campo" inputmode="url" autocomplete="off" spellcheck="false" placeholder="${t('link')}" aria-label="${t('cole')}"><button class="go">${t('abrir')}</button><p class="erro" role="alert"></p></form>`;
  const campo = tela.querySelector('input');
  tela.querySelector('form').onsubmit = (ev) => {
    ev.preventDefault();
    const v = campo.value.trim();
    const c = v.match(CLIPE)?.[0];
    if (c) { location.hash = `#/clipe/${c}`; return; }
    // atalho: gravação ou canal ainda abrem no modo avançado; rever quando esta tela souber cortar de uma gravação longa.
    const canal = v.match(/kick\.com\/([a-z0-9_-]{1,40})/i)?.[1] || (CANAL.test(v) ? v : '');
    if (canal) location.href = avancadoDo(canal);
    else tela.querySelector('.erro').textContent = t('linkRuim');
  };
  if (matchMedia('(hover: hover)').matches) campo.focus();
}

// ---------- assistir ----------
let vezDaFila = null;
const opcao = { pe: guardado('povix.forma', 'pe') === 'pe', legenda: guardado('povix.legenda', '1') === '1', chamada: guardado('povix.chamada', '1') === '1', gancho: guardado('povix.gancho', '1') === '1' };

function parar() {
  if (!vez) return;
  const v = vez;
  vez = null;
  v.controlo.abort();
  v.hls?.destroy();
  v.video.pause();
  v.video.removeAttribute('src');
  v.video.load();
}

async function assistir(id) {
  let m = dados.todos.find((x) => x.id === id);
  if (!m && CLIPE.test(id)) {
    tela.innerHTML = `<p class="tx">${t('carregando')}</p>`;
    const aqui = location.hash;
    const c = await clipeDaKick(id).catch(() => null);
    if (location.hash !== aqui) return;
    if (c) m = { id, clipe: id, canal: c.canal, resumo: { pt: c.titulo, en: c.titulo, es: c.titulo }, origem: 'publico', inicioMs: 0, fimMs: c.duracaoS * 1000 };
  }
  if (!m) { tela.innerHTML = `<p class="erro">${t('falhou')}</p>`; return; }
  const outros = angulos(m);
  const fila = vezDaFila;
  vezDaFila = null;
  tela.innerHTML = `<section class="ver"><div><div class="palco espera"><video playsinline></video><span class="play">${ic('tocar')}</span>
      <span class="canto"><button class="ico" id="som" aria-label="${t('som')}">${ic('som')}</button><button class="ico" id="cheia" aria-label="${t('cheia')}">${ic('cheia')}</button></span></div>
      <div class="linha"><div class="trilho"><div class="dentro"></div><div class="andou"></div></div>
        <input type="range" id="andar" min="0" max="1000" value="0" aria-label="${t('posicao')}"><input class="ponta" type="range" id="pDe" min="0" max="1000" value="0" aria-label="${t('inicio')}"><input class="ponta" type="range" id="pAte" min="0" max="1000" value="1000" aria-label="${t('final')}"></div></div>
    <div class="lado"><div><h1>${e(m.canal)}</h1></div><p>${e(noIdioma(m.resumo))}</p><div class="mais" id="sobre" hidden></div>
      ${outros.length ? `<div id="caixaAng"><span class="rot">${t('mesmaHora')}</span><div class="angulos">${[m, ...outros].map((a, i) => `<button class="ang${i ? '' : ' on'}" data-ang="${i}">${img(a)}<span>${e(a.canal)}</span></button>`).join('')}</div></div>` : ''}
      <div class="chaves" hidden></div><div class="fim"></div></div></section>`;
  const palco = tela.querySelector('.palco');
  if (foto(m)) palco.style.backgroundImage = `url("${foto(m)}")`;
  const video = tela.querySelector('video');
  const todos = [m, ...outros];
  sobre(m);
  palco.onclick = (ev) => { if (!ev.target.closest('.canto') && vez) (video.paused ? video.play().catch(() => {}) : video.pause()); };
  video.onplaying = () => { palco.classList.remove('espera'); palco.classList.add('toca'); };
  video.onpause = () => palco.classList.remove('toca');
  video.onwaiting = () => palco.classList.add('espera');
  video.oncanplay = () => palco.classList.remove('espera');
  $('#som').onclick = () => { video.muted = !video.muted; $('#som').innerHTML = ic(video.muted ? 'mudo' : 'som'); };
  $('#cheia').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : palco.requestFullscreen?.() ?? video.webkitEnterFullscreen?.());
  if (!document.fullscreenEnabled && !video.webkitEnterFullscreen) $('#cheia').hidden = true;
  for (const b of tela.querySelectorAll('[data-ang]')) b.onclick = () => {
    if (b.classList.contains('on')) return;
    for (const x of tela.querySelectorAll('[data-ang]')) x.classList.toggle('on', x === b);
    const novo = todos[b.dataset.ang];
    tela.querySelector('.lado h1').textContent = novo.canal;
    tela.querySelector('.lado p').textContent = noIdioma(novo.resumo);
    sobre(novo);
    // O mesmo instante da noite no vídeo do outro.
    const agora = vez?.fonte?.relogioMs != null ? vez.fonte.relogioMs + video.currentTime * 1000 : null;
    tocar(novo, video, palco, agora);
  };
  await tocar(m, video, palco, null);
  if (fila && vez?.m === m) baixarFila(fila);
}

function sobre(m) {
  const caixa = $('#sobre');
  const quando = m.inicioMs ? new Date(m.inicioMs).toLocaleString(lingua === 'pt' ? 'pt-BR' : lingua, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  const fatos = [noIdioma(m.reacao), [t(m.origem === 'publico' ? 'publico' : 'achado'), Number.isFinite(m.views) ? t('views', { n: m.views }) : '', quando].filter(Boolean).join(' · '), m.titulo ? `“${m.titulo.trim()}”` : '', Number.isFinite(m.potencial) ? t('forca', { n: Math.round(m.potencial) }) : ''];
  caixa.innerHTML = fatos.filter(Boolean).map((f) => `<span>${e(f)}</span>`).join('')
    + `<a id="naKick" href="${e(linkDaKick(m))}" target="_blank" rel="noopener">${t('naKick')}</a>${m.inicioMs ? `<a href="${e(linkAvancado(m))}">${t('noAvancado')}</a>` : ''}<button data-copiar>${t('copiar')}</button>`;
  caixa.querySelector('[data-copiar]').onclick = (ev) => copiar(m, ev.target);
  $('#naKick').onclick = async (ev) => {
    if (temClipe(m) || m.vodId) return;
    ev.preventDefault();
    const janela = window.open('', '_blank');
    m.vodId = await idDaPaginaDoVod(m.uuid).catch(() => null);
    if (janela) { janela.opener = null; janela.location.href = linkDaKick(m); }
  };
}

async function tocar(m, video, palco, agoraMs) {
  largarDescida();
  parar();
  const v = { m, video, hls: null, fonte: null, controlo: new AbortController() };
  vez = v;
  palco.classList.add('espera');
  acao(m);
  const falhou = () => {
    if (vez !== v) return;
    parar();
    palco.classList.remove('espera');
    const i = lista.itens.findIndex((x) => x.id === m.id);
    const prox = lista.itens[i + 1];
    tela.querySelector('.fim').innerHTML = `<span class="erro" role="alert">${t('falhou')}</span>${prox ? `<a class="go" href="#/clipe/${encodeURIComponent(prox.id)}">${t('proximo')}</a>` : ''}`;
  };
  try {
    v.fonte = await fonteDoMomento(m, { sinal: v.controlo.signal });
    if (vez !== v) return;
    const dura = (m.fimMs - m.inicioMs) / 1000;
    v.de = v.fonte.vod ? Math.max(0, m.aosS - ANTES_S) : 0;
    v.ate = v.fonte.vod ? m.aosS + dura : dura;
    Object.assign(v, { deC: v.de, ateC: v.ate });
    const noInstante = agoraMs != null && v.fonte.relogioMs != null ? (agoraMs - v.fonte.relogioMs) / 1000 : v.de;
    const inicio = noInstante >= v.de && noInstante < v.ate - 1 ? noInstante : v.de;
    if (window.Hls?.isSupported()) {
      v.hls = new window.Hls({ startPosition: inicio });
      v.hls.loadSource(v.fonte.m3u8);
      v.hls.attachMedia(video);
      v.hls.on(window.Hls.Events.ERROR, (_, d) => { if (d?.fatal) falhou(); });
    } else {
      video.onerror = falhou;
      video.src = v.fonte.m3u8;
      video.addEventListener('loadedmetadata', () => { video.currentTime = inicio; }, { once: true, signal: v.controlo.signal });
    }
    video.addEventListener('loadedmetadata', () => {
      if (!v.fonte.vod && Number.isFinite(video.duration) && v.ateC === v.ate) { v.ate = video.duration; v.ateC = v.ate; }
      desenharLinha();
    }, { signal: v.controlo.signal });
    video.addEventListener('timeupdate', () => {
      if (video.currentTime >= v.ateC - 0.05 && !video.paused) { video.pause(); video.currentTime = v.deC; }
      desenharLinha();
    }, { signal: v.controlo.signal });
    video.play().catch(() => palco.classList.remove('espera'));
    desenharLinha();
  } catch (x) { if (x?.name !== 'AbortError') falhou(); }
}

function desenharLinha() {
  if (!vez?.ate) return;
  const { de, ate, deC, ateC, video } = vez;
  const p = (s) => Math.max(0, Math.min(100, ((s - de) / (ate - de)) * 100));
  const dentro = tela.querySelector('.dentro');
  const andou = tela.querySelector('.andou');
  if (!dentro) return;
  dentro.style.cssText = `left:${p(deC)}%;right:${100 - p(ateC)}%`;
  andou.style.cssText = `left:${p(deC)}%;width:${Math.max(0, p(video.currentTime) - p(deC))}%`;
  if (document.activeElement !== $('#andar')) $('#andar').value = p(video.currentTime) * 10;
  const s = (n) => de + (n / 1000) * (ate - de);
  $('#andar').oninput = (ev) => { video.currentTime = Math.max(deC, Math.min(ateC - 0.1, s(+ev.target.value))); };
  $('#andar').onchange = (ev) => ev.target.blur();
  const minimo = 3;
  $('#pDe').oninput = (ev) => { vez.deC = Math.min(s(+ev.target.value), vez.ateC - minimo); ev.target.value = p(vez.deC) * 10; video.currentTime = vez.deC; rotuloCorte(); desenharLinha(); };
  $('#pAte').oninput = (ev) => { vez.ateC = Math.max(s(+ev.target.value), vez.deC + minimo); ev.target.value = p(vez.ateC) * 10; video.currentTime = Math.max(vez.deC, vez.ateC - 1.5); rotuloCorte(); desenharLinha(); };
}
const rotuloCorte = () => { const r = $('#corteS'); if (r && vez) r.textContent = relogio(vez.ateC - vez.deC); };

/** O pé da tela: a forma, o botão branco e o Ajustar. */
function acao(m, ajusta = false) {
  const fim = tela.querySelector('.fim');
  tela.querySelector('.ver').classList.toggle('ajusta', ajusta);
  const chaves = tela.querySelector('.chaves');
  chaves.hidden = !ajusta;
  if ($('#caixaAng')) $('#caixaAng').hidden = ajusta;
  tela.querySelector('.lado p').hidden = ajusta;
  if (ajusta) {
    const tem = [['legenda', dados.falas[m.id] && Number.isFinite(m.aosS)], ['chamada', noIdioma(m.chamada)], ['gancho', temVod(m) && vez?.fonte?.vod && ganchoDoMomento(m)]].filter(([, x]) => x);
    chaves.innerHTML = `<div class="num" style="margin:0"><b id="corteS"></b></div>` + (opcao.pe ? tem : tem.filter(([k]) => k === 'gancho')).map(([k]) => `<label class="chave">${t(k)}<input type="checkbox" data-op="${k}"${opcao[k] ? ' checked' : ''}></label>`).join('');
    rotuloCorte();
    for (const c of chaves.querySelectorAll('[data-op]')) c.onchange = () => { opcao[c.dataset.op] = c.checked; guardar(`povix.${c.dataset.op}`, c.checked ? '1' : '0'); };
  }
  fim.innerHTML = `<div class="forma">${[['pe', true], ['deitado', false]].map(([k, v]) => `<button data-forma="${k}" aria-pressed="${opcao.pe === v}" class="${opcao.pe === v ? 'on' : ''}">${ic(k)}${t(k)}</button>`).join('')}</div>
    <button class="go" id="baixar">${t('baixar')}</button><button class="tx" id="ajustar">${t(ajusta ? 'pronto' : 'ajustar')}</button>`;
  for (const b of fim.querySelectorAll('[data-forma]')) b.onclick = () => { opcao.pe = b.dataset.forma === 'pe'; guardar('povix.forma', b.dataset.forma); acao(m, ajusta); };
  $('#baixar').onclick = () => baixar(m);
  $('#ajustar').onclick = () => { if (vez?.ate) acao(m, !ajusta); };
}

function largarDescida() { descida?.abort(); descida = null; }

async function baixar(m, naFila = '') {
  if (opcao.pe) prepararSomDaGravacao();
  largarDescida();
  const c = new AbortController();
  descida = c;
  vez?.video.pause();
  const mexeu = vez?.m === m && vez.ate && (Math.abs(vez.deC - vez.de) > 0.2 || Math.abs(vez.ateC - vez.ate) > 0.2);
  const corte = mexeu ? { deS: vez.deC, ateS: vez.ateC } : null;
  tela.querySelector('.ver').classList.remove('ajusta');
  tela.querySelector('.chaves').hidden = true;
  tela.querySelector('.lado p').hidden = false;
  if ($('#caixaAng')) $('#caixaAng').hidden = false;
  const fim = tela.querySelector('.fim');
  const pe = opcao.pe;
  fim.innerHTML = `<div class="pct" role="status"><b>0%</b><span>${t('pegando')}</span></div><div class="barra"><i style="width:0"></i></div><span class="rot" style="margin:0">${naFila || t('aba')}</span><button class="tx">${t('cancelar')}</button>`;
  const dizer = (f, fase) => {
    if (descida !== c) return;
    const n = Math.round(Math.max(0, Math.min(1, f)) * 100);
    fim.querySelector('b').textContent = `${n}%`;
    fim.querySelector('.barra i').style.width = `${n}%`;
    if (fase) fim.querySelector('.pct span').textContent = t(fase);
  };
  fim.querySelector('.tx').onclick = () => { largarDescida(); acao(m); };
  try {
    const gancho = opcao.gancho && !corte;
    // Em pé grava em tempo real depois de baixar: o download vale um quarto da barra.
    const r = await cortarMomento(m, { antesS: ANTES_S, corte, comGancho: gancho && !pe, sinal: c.signal, aoProgresso: ({ feito, total }) => dizer((total ? feito / total : 0) * (pe ? 0.25 : 1)) });
    let blob = r.blob;
    let ext = r.tipo === 'video/mp4' ? 'mp4' : 'ts';
    let semCam = false;
    if (pe) {
      dizer(0.25, 'montando');
      const g = await gravarVertical({
        blob: r.blob, duracaoS: r.duracaoS, fps: r.fps, canal: m.canal, sinal: c.signal, gancho: gancho ? r.gancho : null,
        legenda: opcao.legenda && dados.falas[m.id] ? { transcricao: transcricaoDasFalas(dados.falas[m.id], m), relogioMs: r.relogioMs } : null,
        chamada: opcao.chamada ? noIdioma(m.chamada) : '',
        aoProgresso: ({ feito, total }) => dizer(0.25 + 0.75 * (total ? feito / total : 0), 'montando'),
      });
      blob = g.blob; ext = g.extensao || 'mp4'; semCam = !g.comRosto;
    }
    if (descida !== c) return false;
    descida = null;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${m.canal}-${m.inicioMs ? new Date(m.inicioMs).toISOString().slice(0, 16).replace(/[-:T]/g, '') : 'clipe'}${pe ? '-em-pe' : ''}.${ext}`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    const prox = lista.itens[lista.itens.findIndex((x) => x.id === m.id) + 1];
    fim.innerHTML = `<div class="pct" role="status"><b>${t('baixou')}</b></div>${semCam ? `<span class="rot" style="margin:0">${t('semCam')}</span>` : ''}<button class="go">${t('copiar')}</button>${prox ? `<a class="tx" href="#/clipe/${encodeURIComponent(prox.id)}">${t('proximo')}</a>` : ''}`;
    fim.querySelector('.pct b').style.fontSize = 'var(--t-tit)';
    fim.querySelector('.go').onclick = (ev) => copiar(m, ev.target);
    return true;
  } catch (x) {
    if (x?.name === 'AbortError' || descida !== c) return false;
    descida = null;
    console.warn('baixar', x);
    acao(m);
    fim.insertAdjacentHTML('afterbegin', `<span class="erro" role="alert">${t('naoBaixou')}</span>`);
    return false;
  }
}

async function baixarFila(ids) {
  const aqui = location.hash;
  for (const [i, id] of ids.entries()) {
    const m = dados.todos.find((x) => x.id === id);
    if (location.hash !== aqui || !m) return;
    if (!await baixar(m, `${m.canal} · ${i + 1}/${ids.length}`) && !tela.querySelector('.fim .erro')) return;
  }
}

// atalho: igual ao textoDoPost de pagina-momentos.js; junta-se quando esta tela substituir aquela.
async function copiar(m, botao) {
  const tag = (x) => `#${String(x).normalize('NFKD').replace(/[^\p{L}\p{N}_]/gu, '')}`;
  const tags = [...new Set(['rust', 'rustclips', 'kick', m.inicioMs ? dados.evento : '', m.canal].filter(Boolean).map(tag))];
  try { await navigator.clipboard.writeText(`${suavizar(noIdioma(m.resumo))}\n\n🎥 kick.com/${m.canal}\n${tags.join(' ')}`); } catch { return; }
  const antes = botao.textContent;
  botao.textContent = t('copiado');
  setTimeout(() => { botao.textContent = antes; }, 1800);
}

// ---------- caminho ----------
function ir() {
  largarDescida();
  parar();
  $('#menuCaixa').hidden = true;
  $('#menu').setAttribute('aria-expanded', 'false');
  const [, onde = '', oque = ''] = location.hash.split('/').map((x) => { try { return decodeURIComponent(x); } catch { return ''; } });
  $('#volta').hidden = !onde;
  $('#duvida').hidden = onde !== 'clipe';
  $('#duvida').classList.remove('on');
  for (const [id, k] of [['volta', 'voltar'], ['menu', 'menu'], ['duvida', 'duvida']]) $(`#${id}`).setAttribute('aria-label', t(k));
  document.documentElement.lang = lingua === 'pt' ? 'pt-BR' : lingua;
  scrollTo(0, 0);
  // A entrada não espera pela lista; as outras telas sim.
  if (onde && !dados.pronto) tela.innerHTML = `<p class="tx">${t('carregando')}</p>`;
  else if (onde === 'clipes') clipes();
  else if (onde === 's' && CANAL.test(oque)) clipes(oque);
  else if (onde === 'busca') busca(oque);
  else if (onde === 'streamers') streamers();
  else if (onde === 'montar') montar();
  else if (onde === 'clipe') assistir(oque);
  else entrada();
}
$('#volta').onclick = () => {
  const onde = location.hash.split('/')[1];
  location.hash = onde === 'clipe' && lista.itens.length ? lista.volta : onde === 's' ? '#/streamers' : '#/';
};
$('#duvida').onclick = () => { const s = $('#sobre'); if (!s) return; s.hidden = !s.hidden; $('#duvida').classList.toggle('on', !s.hidden); };
$('#menu').onclick = () => {
  const c = $('#menuCaixa');
  c.innerHTML = `<div class="linguas">${[['pt', 'PT'], ['en', 'EN'], ['es', 'ES']].map(([k, n]) => `<button data-l="${k}" class="${k === lingua ? 'on' : ''}">${n}</button>`).join('')}</div><a href="avancado.html" data-avancado>${t('avancado')}</a><a href="twitch.html">${t('twitch')}</a><a href="momentos.html?e=${EVENTO}">${t('antiga')}</a>`;
  c.hidden = !c.hidden;
  $('#menu').setAttribute('aria-expanded', String(!c.hidden));
  c.querySelector('[data-avancado]').onclick = () => guardar('povix.modo', 'avancado');
  for (const b of c.querySelectorAll('[data-l]')) b.onclick = () => { lingua = b.dataset.l; guardar('replay.idioma', lingua); ir(); };
};
document.addEventListener('click', (ev) => { if (!ev.target.closest('#menu, #menuCaixa')) $('#menuCaixa').hidden = true; });
document.addEventListener('error', (ev) => { if (ev.target.tagName === 'IMG') ev.target.remove(); }, true);

const ler = (u) => fetch(u, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
addEventListener('hashchange', ir);
ir();
const [d, f] = await Promise.all([ler(`eventos/${EVENTO}-momentos.json`), ler(`eventos/${EVENTO}-momentos/falas.json`)]);
dados.evento = String(d?.evento || EVENTO);
dados.falas = f || {};
dados.todos = (d?.momentos || []).filter((m) => typeof m?.id === 'string' && CANAL.test(m.canal || '') && m.fimMs > m.inicioMs && abre(m)).sort(porForca);
dados.pronto = true;
if (location.hash.split('/')[1]) ir();
