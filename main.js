(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };

  /* ---------- i18n ---------- */
  const T = {
    en: {
      pageTitle: 'Tchubi — Rust servers & plugins', pageDesc: 'Tchubi builds and runs Rust servers and the Oxide/C# plugins behind them. Commissions open.',
      barTag: 'Rust · Oxide/C#', nWork: 'Work', nScene: 'In the scene', nFeed: 'Latest', nExp: 'Experience', nContact: 'Order a plugin',
      role: 'Rust server & plugin developer',
      heroCopy: 'I build Rust servers and the Oxide plugins that run them. Game modes, arenas, matchmaking, tools. Then I stream it.',
      hudTwitch: 'Twitch followers', hudKick: 'Kick · verified', hudYt: 'latest uploads below',
      t1: 'Built for', t2: 'the server',
      sceneKicker: 'Inventory', sceneTitle: 'In the scene', sceneSub: 'Tap a slot to inspect it.',
      feedKicker: 'Feed', feedTitle: 'Latest', updated: 'Updated ', asOf: 'as of ',
      expKicker: 'Experience',
      expLead: 'Years inside Rust servers. Game modes, arenas, matchmaking, events and admin tools in Oxide/C#, written, deployed and fixed on live servers with real players.',
      k1: 'Oxide / uMod plugins', k2: 'C# · .NET', k3: 'Custom in-game UI (CUI)', k4: 'Arenas & game modes', k5: 'Matchmaking · ELO', k6: 'Server setup & performance', k7: 'Discord & web integrations', k8: 'Tools for streamers',
      contactKicker: 'Commissions open', o1: 'Order a', o2: 'plugin',
      contactCopy: 'Tell me what your server needs: a game mode, an event, a fix, a whole setup. I reply with scope and price before anything starts.',
      cta1: 'Message on Discord', cta2: 'DM on X',
      ytRow: 'YouTube · latest', twVods: 'Twitch · last streams', twClipsAll: 'Twitch · top clips, all time', twClipsMonth: 'Twitch · top clips, this month',
      open: 'Open', views: 'views', watch: 'Watch', followers: 'Followers', peak: 'All-time peak', hours: 'Hours streamed', prize: 'Prize pool', creators: 'Creators', placement: 'Placement', rustHours: 'Hours in Rust', since: 'On Steam since', verified: 'Verified', live: 'Live now', offline: 'Offline',
      sKickoff: 'A $100,000 Rust tournament with 150 of the biggest creators. I played it live.',
      sRivals: 'Twitch\'s official Rust event with the biggest creators in the world. I played four editions.', sKickoff1: 'The first Rust Kick Off, Kick\'s Rust tournament for creators. I played it live.', tipKickoff1: 'Kick\'s first Rust tournament', editions: 'Editions', played: 'Played', source: 'Source', watchRivals: 'Watch on Twitch ↗', steamProfile: 'Steam profile ↗', first: '1st', platform: 'Platform', tipKickoff1Won: 'Champion · Kick\'s first Rust tournament', sKickoff1Won: 'Won the first Rust Kick Off, Kick\'s Rust tournament for creators.',
      sFacepunch: 'Official partner of Facepunch, the studio behind Rust.',
      sLtg: 'Aim-training Rust server for BR/LATAM. Seven modes on one IP: 1v1 arenas, BedWars, FFA, Battlefield, targets. Monthly ranking with prizes. I run it and write the plugins behind it.',
      sTwitch: 'Main channel. Rust in Portuguese, long sessions, an active chat.',
      sKick: 'Verified creator on Kick.',
      sYt: 'Highlights and clips from the streams.',
      sSteam: 'Public Steam profile.',
      tipKickoff: '$100K tournament · 150 creators', tipRivals: 'Official Twitch Rust event · 4 editions', tipFacepunch: 'Official partner', tipLtg: 'My Rust server, live', tipTwitch: 'Followers on Twitch', tipKick: 'Verified on Kick', tipYt: 'Latest uploads', tipSteam: 'Hours in Rust', tipRustaco: 'Rust server network · 2x trio', sRustaco: 'AURA, my Rust server network for BR/LATAM. 2x trio server.',
      ltgSite: 'ltgrust.com ↗'
    },
    pt: {
      pageTitle: 'Tchubi — Servidores e plugins de Rust', pageDesc: 'Tchubi monta e roda servidores de Rust e os plugins Oxide/C# por trás deles. Encomendas abertas.',
      barTag: 'Rust · Oxide/C#', nWork: 'Projetos', nScene: 'Na cena', nFeed: 'Recentes', nExp: 'Experiência', nContact: 'Encomendar plugin',
      role: 'Dev de servidores e plugins de Rust',
      heroCopy: 'Eu monto servidores de Rust e os plugins Oxide que fazem eles rodarem. Modos de jogo, arenas, matchmaking, ferramentas. E faço live disso.',
      hudTwitch: 'seguidores na Twitch', hudKick: 'Kick · verificado', hudYt: 'vídeos novos abaixo',
      t1: 'Feito pro', t2: 'servidor',
      sceneKicker: 'Inventário', sceneTitle: 'Na cena', sceneSub: 'Toque num slot pra ver.',
      feedKicker: 'Feed', feedTitle: 'Recentes', updated: 'Atualizado em ', asOf: 'em ',
      expKicker: 'Experiência',
      expLead: 'Anos dentro de servidores de Rust. Modos de jogo, arenas, matchmaking, eventos e ferramentas de admin em Oxide/C#, escritos, colocados no ar e corrigidos em servidor ao vivo, com jogador de verdade.',
      k1: 'Plugins Oxide / uMod', k2: 'C# · .NET', k3: 'Interface no jogo (CUI)', k4: 'Arenas e modos de jogo', k5: 'Matchmaking · ELO', k6: 'Montagem e desempenho de servidor', k7: 'Integração com Discord e web', k8: 'Ferramentas pra streamer',
      contactKicker: 'Encomendas abertas', o1: 'Encomende', o2: 'um plugin',
      contactCopy: 'Me conta o que o seu servidor precisa: um modo de jogo, um evento, um conserto, a montagem inteira. Eu respondo com escopo e preço antes de começar.',
      cta1: 'Chamar no Discord', cta2: 'DM no X',
      ytRow: 'YouTube · recentes', twVods: 'Twitch · últimas lives', twClipsAll: 'Twitch · clipes mais vistos', twClipsMonth: 'Twitch · clipes do mês',
      open: 'Abrir', views: 'views', watch: 'Ver', followers: 'Seguidores', peak: 'Pico de todos os tempos', hours: 'Horas de live', prize: 'Premiação', creators: 'Criadores', placement: 'Colocação', rustHours: 'Horas de Rust', since: 'Na Steam desde', verified: 'Verificado', live: 'Ao vivo', offline: 'Offline',
      sKickoff: 'Torneio de Rust de US$ 100 mil com 150 dos maiores criadores. Joguei ao vivo.',
      sRivals: 'O evento oficial de Rust da Twitch, com os maiores criadores do mundo. Joguei quatro edições.', sKickoff1: 'O primeiro Rust Kick Off, o torneio de Rust da Kick pra criadores. Joguei ao vivo.', tipKickoff1: 'Primeiro torneio de Rust da Kick', editions: 'Edições', played: 'Joguei', source: 'Fonte', watchRivals: 'Ver na Twitch ↗', steamProfile: 'Perfil na Steam ↗', first: '1º', platform: 'Plataforma', tipKickoff1Won: 'Campeão · primeiro torneio de Rust da Kick', sKickoff1Won: 'Venci o primeiro Rust Kick Off, o torneio de Rust da Kick pra criadores.',
      sFacepunch: 'Parceiro oficial da Facepunch, o estúdio do Rust.',
      sLtg: 'Servidor de treino de mira pra BR/LATAM. Sete modos num IP só: arenas 1v1, BedWars, FFA, Battlefield, alvos. Ranking mensal com premiação. Eu rodo ele e escrevo os plugins.',
      sTwitch: 'Canal principal. Rust em português, sessões longas, chat ativo.',
      sKick: 'Criador verificado na Kick.',
      sYt: 'Melhores momentos e clipes das lives.',
      sSteam: 'Perfil público da Steam.',
      tipKickoff: 'Torneio de US$ 100 mil · 150 criadores', tipRivals: 'Evento oficial de Rust da Twitch · 4 edições', tipFacepunch: 'Parceiro oficial', tipLtg: 'Meu servidor de Rust, no ar', tipTwitch: 'Seguidores na Twitch', tipKick: 'Verificado na Kick', tipYt: 'Vídeos recentes', tipSteam: 'Horas de Rust', tipRustaco: 'Rede de servidores de Rust · 2x trio', sRustaco: 'AURA, minha rede de servidores de Rust pra BR/LATAM. Servidor 2x trio.',
      ltgSite: 'ltgrust.com ↗'
    }
  };
  const PROJECTS = {
    en: [
      ['LTG AURA', 'Aim-training Rust server for BR/LATAM: seven modes on one IP, monthly ranking with prizes. I run it and write the plugins behind it.', 'https://ltgrust.com', 'ltgrust.com ↗'],
      ['AURA', 'My Rust server network for BR/LATAM. 2x trio server.', 'https://aurarust.gg', 'aurarust.gg ↗'],
      ['Povix', 'Syncs every streamer POV of a Rust event on Kick, finds the big moments and turns them into ready-to-post clips.', 'https://tchubirs.github.io/replay/momentos.html', 'see it live ↗']
    ],
    pt: [
      ['LTG AURA', 'Servidor de treino de mira de Rust pra BR/LATAM: sete modos num IP só, ranking mensal com premiação. Eu rodo ele e escrevo os plugins.', 'https://ltgrust.com', 'ltgrust.com ↗'],
      ['AURA', 'Minha rede de servidores de Rust pra BR/LATAM. Servidor 2x trio.', 'https://aurarust.gg', 'aurarust.gg ↗'],
      ['Povix', 'Sincroniza o POV de todos os streamers de um evento de Rust na Kick, acha os melhores lances e entrega o clipe pronto pra postar.', 'https://tchubirs.github.io/replay/momentos.html', 'ver no ar ↗']
    ]
  };
  let lang = store.get('lang') || ((navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en');
  const t = k => T[lang][k] ?? k;
  let projIdx = -1;
  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t('pageTitle');
    $$('meta[name=description],meta[property="og:description"]').forEach(m => m.content = t('pageDesc'));
    $('meta[property="og:title"]').content = t('pageTitle');
    $$('[data-i18n]').forEach(el => { const v = T[lang][el.dataset.i18n]; if (v) el.textContent = v; });
    projIdx = -1;
    render();
  }
  $$('[data-lang-toggle]').forEach(b => b.addEventListener('click', () => {
    lang = lang === 'en' ? 'pt' : 'en'; store.set('lang', lang); applyLang(); onScroll();
  }));

  /* ---------- menu ---------- */
  const menu = $('#menu'), menuBtn = $('#menu-btn');
  const setMenu = open => { menu.classList.toggle('open', open); menu.setAttribute('aria-hidden', !open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('.menu-link').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  $('#year').textContent = new Date().getFullYear();

  /* ---------- data ---------- */
  let stats = {}, manual = {};
  const fmt = n => n == null ? null : n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 1e3 ? (n / 1e3).toFixed(1).replace('.0', '') + 'K' : String(n);
  const full = n => n == null ? null : n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US');
  const date = s => s ? new Date(s).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  const monthYear = s => { if (!s) return null; const [y, m, d] = s.split('-'); return new Date(+y, (+m || 1) - 1, +d || 1).toLocaleDateString(lang === 'pt' ? 'pt-BR' : d ? 'en-US' : 'en-GB', d ? { day: 'numeric', month: 'short', year: 'numeric' } : { month: 'short', year: 'numeric' }).toUpperCase(); };
  Promise.all([
    fetch('data/stats.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({})),
    fetch('data/manual.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}))
  ]).then(([s, m]) => { stats = s; manual = m; render(); });

  /* ---------- inventory ---------- */
  const PIX = {
    trophy: ['11111111', '10111101', '10111101', '01111110', '00111100', '00011000', '00111100', '01111110'],
    swords: ['10000001', '01000010', '00100100', '00011000', '00011000', '00100100', '11000011', '11000011'],
    badge: ['00111100', '01111110', '11100111', '11011011', '11011011', '11100111', '01111110', '00111100'],
    server: ['11111111', '10000011', '11111111', '00000000', '11111111', '10000011', '11111111', '00000000'],
    pick: ['00111110', '01000011', '00000101', '00001010', '00010100', '00101000', '01010000', '10100000']
  };
  const pix = name => `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${PIX[name].map((row, y) => [...row].map((b, x) => b === '1' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : '').join('')).join('')}</svg>`;
  // Simple Icons (CC0) para Twitch/Kick/YouTube/Facepunch; triangulo da AURA = favicon do aurarust.gg
  const LOGO = {
﻿    twitch: ['0 0 24 24', 'M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z'],
    kick: ['0 0 24 24', 'M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8Z'],
    youtube: ['0 0 24 24', 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'],
    facepunch: ['0 0 24 24', 'M12 0C5.388 0 0 5.388 0 12s5.388 12 12 12 12-5.388 12-12S18.629 0 12 0zm0 21.314c-5.133 0-9.297-4.164-9.297-9.297S6.867 2.72 12 2.72s9.297 4.164 9.297 9.297-4.164 9.297-9.297 9.297zM10.028 12l1.48 1.479-1.922 1.92-1.478-1.478-1.428 1.444-1.92-1.92L6.203 12l-1.377-1.377 1.92-1.904 1.36 1.377 1.411-1.41 1.921 1.903L10.03 12zm9.162-1.462-1.411 1.411 1.479 1.479-1.92 1.904-1.48-1.48-1.444 1.446-1.904-1.921 1.445-1.428-1.377-1.377 1.904-1.92 1.376 1.376 1.411-1.41 1.92 1.92z'],
    aura: ['0 0 100 100', 'M50 9.2 6 84.9 41.6 66.3 27.9 67.6 34.4 55.6 48.1 51.4 36 53.2 50 27.5 64 53.2 51.9 51.4 65.6 55.6 72.1 67.6 58.4 66.3 94 84.9Z']
  };
  const logo = (name, label) => `<svg viewBox="${LOGO[name][0]}" role="img" aria-label="${label}" class="logo"><title>${label}</title><path d="${LOGO[name][1]}"/></svg>`;
  const loc = v => v && typeof v === 'object' ? v[lang] : v;
  const ev = id => (manual.events || []).find(e => e.id === id) || {};
  const yt = (id, short) => ({ thumb: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, url: short ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`, short: !!short });

  function items() {
    const tw = stats.twitch || {}, k = stats.kick || {}, ko = ev('kickoff2'), ko1 = ev('kickoff1'), tr = ev('twitchrivals'), fp = ev('facepunch');
    const at = manual.twitchAllTime || {}, twF = manual.twitchFollowers || {};
    const ytList = stats.youtube || [];
    const proofs = e => (e.proof || []).filter(p => p.type === 'youtube').map(p => ({ ...yt(p.id, p.short), title: p.title }));
    const eds = tr.editions || [];
    const list = [
      { id: 'kickoff1', cls: 'c-event c-gold', icon: 'trophy', name: 'Kick Off 1', meta: [loc(ko1.placement), monthYear(ko1.date)].filter(Boolean).join(' · ') || 'Kick', qty: ko1.won ? t('first') : null, tip: ko1.won ? t('tipKickoff1Won') : t('tipKickoff1'),
        title: 'Rust Kick Off', sub: monthYear(ko1.date) || 'Kick', desc: ko1.won ? t('sKickoff1Won') : (ko1.facts?.[lang] || t('sKickoff1')),
        stats: [ko1.placement && [t('placement'), loc(ko1.placement)], [t('platform'), 'Kick']],
        rows: ko1.facts ? [['Kick Off 1', ko1.facts[lang], ko1.source]] : [], media: proofs(ko1) },
      { id: 'kickoff2', cls: 'c-event', icon: 'trophy', name: 'Kick Off 2', meta: monthYear(ko.date), qty: '$100K', tip: t('tipKickoff'),
        title: 'Rust Kick Off 2', sub: monthYear(ko.date), desc: t('sKickoff'),
        stats: [[t('prize'), '$100K'], [t('creators'), '150'], ko.placement && [t('placement'), loc(ko.placement)]], media: proofs(ko) },
      { id: 'twitchrivals', cls: 'c-event', icon: 'swords', name: 'Twitch Rivals', meta: eds.map(e => e.n).join(' · '), qty: eds.length ? `×${eds.length}` : null, tip: t('tipRivals'),
        title: 'Twitch Rivals: Rust', sub: eds.map(e => e.n).join(' · '), desc: t('sRivals'),
        stats: [[t('editions'), String(eds.length)]],
        rows: eds.map(e => [`Rivals ${e.n}`, [e.facts?.[lang] || monthYear(e.date), loc(e.placement)].filter(Boolean).join(' · ') || t('played'), e.source, e.vod]),
        media: proofs(tr), link: tr.link ? [tr.link, t('watchRivals')] : null },
      { id: 'facepunch', cls: 'c-event', logo: 'facepunch', name: 'Facepunch', meta: t('tipFacepunch'), qty: '✓', tip: t('tipFacepunch'),
        title: 'Facepunch', sub: t('tipFacepunch'), desc: fp.facts?.[lang] || t('sFacepunch'), stats: [], media: [] },
      { id: 'ltg', cls: 'c-ltg', mono: 'LTG', name: 'LTG AURA', meta: 'BR / LATAM', tag: 'LIVE', tip: t('tipLtg'),
        title: 'LTG AURA', sub: 'BR / LATAM · aim training', desc: t('sLtg'), stats: [], media: [{ thumb: 'assets/ltg-2026.jpg', url: 'https://ltgrust.com', title: 'ltgrust.com' }], link: ['https://ltgrust.com', t('ltgSite')] },
      { id: 'rustaco', logo: 'aura', name: 'AURA', meta: 'BR / LATAM · 2x', tip: t('tipRustaco'),
        title: 'AURA', sub: 'aurarust.gg', desc: t('sRustaco'), stats: [], media: [], link: ['https://aurarust.gg', 'aurarust.gg ↗'] },
      { id: 'twitch', cls: 'c-tw', logo: 'twitch', name: 'Twitch', meta: t('tipTwitch'), qty: fmt(twF.value ?? tw.followers), tip: t('tipTwitch'),
        title: 'Twitch', sub: '/tchubi', desc: t('sTwitch'),
        stats: [[t('followers') + (twF.checked ? ` · ${t('asOf')}${date(twF.checked)}` : stats.updated ? ` · ${t('asOf')}${date(stats.updated)}` : ''), full(twF.value ?? tw.followers)], at.peakViewers && [t('peak'), full(at.peakViewers)], at.hoursStreamed && [t('hours'), full(at.hoursStreamed)]],
        media: (tw.clipsAll || []).slice(0, 2).map(c => ({ thumb: c.thumb, url: c.url, title: c.title })), link: ['https://twitch.tv/tchubi', 'twitch.tv/tchubi ↗'] },
      { id: 'kick', cls: 'c-kk', logo: 'kick', name: 'Kick', meta: t('tipKick'), qty: fmt(manual.kickFollowers?.value), tip: t('tipKick'),
        title: 'Kick', sub: k.live ? t('live') : '/tchubi', desc: t('sKick'),
        stats: [[t('followers') + (manual.kickFollowers?.checked ? ` · ${t('asOf')}${date(manual.kickFollowers.checked)}` : ''), full(manual.kickFollowers?.value)], [t('verified'), '✓']], media: [], link: ['https://kick.com/tchubi', 'kick.com/tchubi ↗'] },
      { id: 'youtube', cls: 'c-yt', logo: 'youtube', name: 'YouTube', meta: ytList[0] ? date(ytList[0].published) : t('tipYt'), tip: t('tipYt'),
        title: 'YouTube', sub: ytList[0] ? date(ytList[0].published) : '', desc: t('sYt'), stats: [],
        media: ytList.slice(0, 2).map(v => ({ thumb: v.thumb, url: v.url, title: v.title, short: v.short })), link: ['https://www.youtube.com/c/Tchubi', 'youtube.com/c/Tchubi ↗'] }
    ];
    const steamUrl = stats.steam?.url || manual.steam?.profileUrl;
    if (steamUrl) list.push({ id: 'steam', icon: 'pick', name: 'Steam', meta: stats.steam?.rustHours ? `${full(stats.steam.rustHours)} h Rust` : 'Rust', qty: stats.steam?.rustHours ? fmt(stats.steam.rustHours) + 'h' : null, tip: t('tipSteam'),
      title: 'Rust · Steam', sub: stats.steam?.name || '', desc: t('sSteam'), stats: [stats.steam?.rustHours && [t('rustHours'), full(stats.steam.rustHours)], stats.steam?.memberSince && [t('since'), stats.steam.memberSince]], media: [], link: [steamUrl, t('steamProfile')] });
    return list;
  }
  const perRow = () => 3;
  let selected = 'kickoff1';
  function renderInv() {
    const list = items();
    $('#inv').innerHTML = list.map(it => `
      <button class="slot ${it.cls || ''}" role="option" data-id="${it.id}" aria-selected="${it.id === selected}">
        ${it.tag ? `<span class="s-tag">${esc(it.tag)}</span>` : ''}
        ${it.logo ? logo(it.logo, it.name) : it.icon ? pix(it.icon) : `<span class="s-mono">${it.mono}</span>`}
        <span class="s-name">${esc(it.name)}</span>
        ${it.meta ? `<span class="s-meta">${esc(it.meta)}</span>` : ''}
        ${it.qty ? `<span class="s-qty">${esc(it.qty)}</span>` : ''}
        <span class="tip">${esc(it.tip)}</span>
      </button>`).join('') + '<span class="slot empty" aria-hidden="true"></span>'.repeat((perRow() - list.length % perRow()) % perRow());
    const it = list.find(i => i.id === selected) || list[0];
    const st = (it.stats || []).filter(s => s && s[1]);
    $('#inspect').innerHTML = `
      <div class="ins-head"><h3>${esc(it.title)}</h3><span>${esc(it.sub || '')}</span></div>
      <div class="ins-body">
        <p class="ins-desc">${esc(it.desc)}</p>
        ${st.length ? `<div class="ins-stats">${st.map(([l, v]) => `<div class="ins-stat"><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join('')}</div>` : ''}
        ${it.rows?.length ? `<ul class="ins-rows">${it.rows.map(([a, b, src, vod]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span><em>${vod ? `<a href="${esc(vod)}" target="_blank" rel="noopener">${t('watch')} ↗</a>` : ''}${src ? `<a href="${esc(src)}" target="_blank" rel="noopener">${t('source')} ↗</a>` : ''}</em></li>`).join('')}</ul>` : ''}
        ${it.media?.length ? `<div class="ins-media">${it.media.map(m => `<a class="media${m.short ? ' short' : ''}" href="${esc(m.url)}" target="_blank" rel="noopener">${img(m.thumb)}<i class="play">▶ ${t('watch')}</i><span>${esc(m.title)}</span></a>`).join('')}</div>` : ''}
        ${it.link ? `<a class="ins-link" href="${esc(it.link[0])}" target="_blank" rel="noopener">${esc(it.link[1])}</a>` : ''}
      </div>`;
  }
  $('#inv').addEventListener('click', e => { const b = e.target.closest('.slot'); if (!b) return; selected = b.dataset.id; renderInv(); });

  /* ---------- feeds ---------- */
  const hd = u => /ytimg\.com/.test(u || '') ? u.replace(/\/(hq|sd|mq)?default\.jpg/, '/maxresdefault.jpg') : u;
  const img = u => `<img src="${esc(hd(u))}" data-fb="${esc((u || '').replace('maxresdefault', 'hqdefault'))}" alt="" loading="lazy" onerror="if(this.dataset.fb&&this.src!==this.dataset.fb)this.src=this.dataset.fb">`;
  function rowHtml(title, color, href, cards) {
    if (!cards?.length) return '';
    return `<div class="row"><div class="row-head"><h3><i style="background:${color}"></i>${esc(title)}</h3>${href ? `<a href="${href}" target="_blank" rel="noopener">${t('open')} ↗</a>` : ''}</div>
      <div class="track">${cards.map(c => `<a class="card${c.short ? ' short' : ''}" href="${esc(c.url)}" target="_blank" rel="noopener"><div class="thumb">${img(c.thumb)}${c.meta ? `<span class="meta">${esc(c.meta)}</span>` : ''}</div><div class="body"><b>${esc(c.title)}</b><small>${esc(c.sub || '')}</small></div></a>`).join('')}</div></div>`;
  }
  function renderFeeds() {
    const tw = stats.twitch || {};
    const v = n => n != null ? `${full(n)} ${t('views')}` : '';
    $('#feeds').innerHTML =
      rowHtml(t('ytRow'), 'var(--food)', 'https://www.youtube.com/c/Tchubi', (stats.youtube || []).map(x => ({ url: x.url, thumb: x.thumb, title: x.title, short: x.short, sub: [date(x.published), v(x.views)].filter(Boolean).join(' · ') }))) +
      rowHtml(t('twVods'), 'var(--accent)', 'https://twitch.tv/tchubi/videos', (tw.vods || []).map(x => ({ url: x.url, thumb: x.thumb, title: x.title, meta: x.duration, sub: [date(x.started), v(x.views)].filter(Boolean).join(' · ') }))) +
      rowHtml(t('twClipsMonth'), 'var(--accent)', 'https://twitch.tv/tchubi/clips', (tw.clipsMonth || []).map(x => ({ url: x.url, thumb: x.thumb, title: x.title, meta: x.seconds ? `0:${pad(x.seconds)}` : '', sub: v(x.views) }))) +
      rowHtml(t('twClipsAll'), 'var(--accent)', 'https://twitch.tv/tchubi/clips', (tw.clipsAll || []).map(x => ({ url: x.url, thumb: x.thumb, title: x.title, meta: x.seconds ? `0:${pad(x.seconds)}` : '', sub: v(x.views) })));
    $('#updated').textContent = stats.updated ? t('updated') + date(stats.updated) : '';
  }
  function renderHud() {
    const f = manual.twitchFollowers?.value ?? stats.twitch?.followers;
    if (f) $('#hud-twitch').textContent = fmt(f);
    const kf = manual.kickFollowers?.value;
    if (kf) $('#hud-kick').textContent = fmt(kf);
    if (stats.youtube?.[0]) $('#hud-yt').nextElementSibling.textContent = (lang === 'pt' ? 'último vídeo ' : 'last upload ') + date(stats.youtube[0].published);
  }
  function render() { renderInv(); renderFeeds(); renderHud(); }

  /* ---------- intro: TCHUBI assembled from pixels ---------- */
  const GLYPHS = {
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
    H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    I: ['111', '010', '010', '010', '010', '010', '111']
  };
  function intro(done) {
    const cv = $('#intro-canvas'), ctx = cv.getContext('2d'), pct = $('#intro-pct');
    const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const word = 'TCHUBI';
    const cols = word.split('').reduce((n, c) => n + GLYPHS[c][0].length + 1, -1);
    const cell = Math.floor(Math.min(W * .84 / cols, H * .26 / 7));
    const ox = (W - cols * cell) / 2, oy = (H - 7 * cell) / 2;
    const px = [];
    let cx = 0;
    for (const ch of word) {
      GLYPHS[ch].forEach((row, y) => [...row].forEach((b, x) => {
        if (b === '1') px.push({
          tx: ox + (cx + x) * cell, ty: oy + y * cell,
          sx: Math.random() * W, sy: Math.random() < .5 ? -cell * 3 - Math.random() * H * .3 : H + Math.random() * H * .3,
          d: Math.random() * .55, accent: Math.random() < .12
        });
      }));
      cx += GLYPHS[ch][0].length + 1;
    }
    const DUR = 1.9, t0 = performance.now();
    const frame = now => {
      const s = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const p of px) {
        const k = ease(range(s, p.d, p.d + .95));
        ctx.fillStyle = p.accent && s < DUR - .1 ? '#9b4dff' : '#efebe4';
        const sz = cell * (k > .98 ? 1 : .86);
        ctx.fillRect(Math.round(lerp(p.sx, p.tx, k)), Math.round(lerp(p.sy, p.ty, k)), Math.ceil(sz), Math.ceil(sz));
      }
      pct.textContent = pad(Math.min(100, Math.round(range(s, 0, DUR) * 100)));
      if (s < DUR + .25) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  }
  const finishIntro = () => {
    $('#intro').classList.add('out');
    document.body.classList.remove('is-loading');
    setTimeout(() => { $('#intro').remove(); $('#hud').classList.add('on'); }, 500);
  };
  scrollTo(0, 0);
  if (reduced) finishIntro(); else intro(finishIntro);

  /* ---------- halftone hero + pixel dissolve ---------- */
  const hc = $('#halftone'), hx = hc.getContext('2d');
  const base = document.createElement('canvas'), bx = base.getContext('2d');
  const art = new Image();
  art.src = 'assets/tchubi-art.jpg';
  let cells = [], cellSize = 8, HW = 0, HH = 0, lastDis = -1, curDis = 0;
  function buildHalftone() {
    if (!art.complete || !art.naturalWidth) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    HW = innerWidth; HH = innerHeight;
    hc.width = base.width = HW * dpr; hc.height = base.height = HH * dpr;
    hx.setTransform(dpr, 0, 0, dpr, 0, 0); bx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cellSize = HW < 700 ? 5 : HW > 1700 ? 8 : 7;
    const cols = Math.ceil(HW / cellSize), rows = Math.ceil(HH / cellSize);
    const s = document.createElement('canvas'); s.width = cols; s.height = rows;
    const sx = s.getContext('2d');
    const ir = art.naturalWidth / art.naturalHeight, vr = cols / rows;
    let dw, dh; if (vr > ir) { dw = cols; dh = cols / ir; } else { dh = rows; dw = rows * ir; }
    const dx = HW < 700 ? -dw * .12 : (cols - dw) * .5, dy = (rows - dh) * .2 + rows * (HW < 700 ? .04 : .06);
    sx.drawImage(art, dx, dy, dw, dh);
    const data = sx.getImageData(0, 0, cols, rows).data;
    cells = [];
    bx.clearRect(0, 0, HW, HH);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
      const lum = (r * .299 + g * .587 + b * .114) / 255;
      if (lum < .06) continue;
      const rad = Math.min(cellSize * .62, cellSize * .5 * Math.pow(lum, .7) * 1.3);
      const col = `rgb(${Math.min(255, Math.round(r * 1.05))},${Math.round(g * .95)},${Math.min(255, Math.round(b * 1.08))})`;
      bx.fillStyle = col; bx.beginPath(); bx.arc(x * cellSize + cellSize / 2, y * cellSize + cellSize / 2, rad, 0, 6.2832); bx.fill();
      cells.push({ x: x * cellSize, y: y * cellSize, col, lum, r: Math.random(), drift: Math.random() - .5 });
    }
    lastDis = -1;
    drawHalftone(curDis);
  }
  function drawHalftone(p) {
    if (!HW || Math.abs(p - lastDis) < .002) return;
    lastDis = p;
    hx.clearRect(0, 0, HW, HH);
    hx.globalAlpha = Math.pow(1 - p, 1.6);
    hx.drawImage(base, 0, 0, HW, HH);
    hx.globalAlpha = 1;
    if (p <= 0) return;
    // a travelling band of cells breaks into square pixels and fades
    const band = .28;
    for (const c of cells) {
      const k = (p * (1 + band) - c.r) / band;
      if (k <= 0 || k >= 1 || c.lum < .18) continue;
      hx.globalAlpha = (1 - k) * .9;
      hx.fillStyle = c.r < .07 ? '#9b4dff' : c.lum > .55 ? '#efebe4' : c.col;
      const sz = cellSize * (c.r * 7 % 1 < .15 ? 2 : 1);
      hx.fillRect(c.x + c.drift * k * 40, c.y - k * 60, sz - 1, sz - 1);
    }
    hx.globalAlpha = 1;
  }
  art.onload = buildHalftone;
  if (art.complete) buildHalftone();

  /* ---------- scroll story ---------- */
  const story = $('.story'), hero = $('#hero'), title = $('#title'), laptop = $('#laptop'), socials = $('#socials'), bar = $('#bar');
  const lid = $('.lid', laptop), base3d = $('.base', laptop), shots = $$('.shot'), caption = $('#caption');
  const capN = $('#cap-n'), capTitle = $('#cap-title'), capText = $('#cap-text'), capLink = $('#cap-link');
  const titleSpans = $$('span', title);
  let vw = innerWidth, vh = innerHeight, lw = 0, startScale = 1;
  // The laptop is laid out at its final full-screen size and only ever scaled DOWN,
  // so the screenshots stay sharp when it fills the viewport.
  function measure() {
    vw = innerWidth; vh = innerHeight;
    const screenW = vw / vh < 1 ? vw : Math.max(vw, vh * 1.6);
    lw = screenW / (1 - .042);
    laptop.style.width = lw + 'px';
    base3d.style.height = lw * .56 + 'px';
    startScale = (vw < 700 ? vw * .86 : Math.min(vw * .62, 1180)) / lw;
  }
  function setProject(i) {
    if (i === projIdx) return;
    projIdx = i;
    shots.forEach((s, j) => {
      s.style.transition = 'clip-path .9s cubic-bezier(.77,0,.18,1)';
      s.style.zIndex = j === i ? 2 : 1;
      s.style.clipPath = j <= i ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)';
    });
    const [ti, d, href, l] = PROJECTS[lang][i];
    capN.textContent = pad(i + 1); capTitle.textContent = ti; capText.textContent = d; capLink.textContent = l;
    if (href) { capLink.href = href; capLink.style.pointerEvents = ''; capLink.style.borderColor = ''; }
    else { capLink.removeAttribute('href'); capLink.style.pointerEvents = 'none'; capLink.style.borderColor = 'transparent'; }
  }
  function onScroll() {
    const u = (scrollY - story.offsetTop) / vh;
    const pHero = range(u, 0, 1.15);
    curDis = reduced ? 0 : pHero;
    drawHalftone(curDis);
    hc.style.opacity = 1 - range(u, 1.1, 1.5);
    hero.style.transform = `translate3d(0,${-pHero * 18}vh,0)`;
    hero.style.opacity = 1 - range(u, .12, .6);
    socials.style.opacity = 1 - range(u, .05, .35);
    socials.style.pointerEvents = u > .3 ? 'none' : '';
    bar.classList.toggle('solid', u > 2.6 || scrollY > story.offsetTop + story.offsetHeight - vh);
    const tOut = range(u, 2.15, 2.65);
    titleSpans.forEach((s, i) => { s.style.transform = `translate3d(0,${(1 - easeIO(range(u, .55 + i * .12, 1.15 + i * .12))) * 105}%,0)`; });
    title.style.opacity = u > .5 ? 1 - tOut : 0;
    title.style.transform = `translate3d(0,${-tOut * 10}vh,0)`;
    const pIn = ease(range(u, .95, 1.85)), pZoom = easeIO(range(u, 1.9, 3.0));
    const rx = lerp(lerp(34, 16, pIn), 0, pZoom), ry = lerp(lerp(-30, -18, pIn), 0, pZoom), rz = lerp(lerp(6, 2, pIn), 0, pZoom);
    const ty = lerp(lerp(vh * .95, vh * .1, pIn), 0, pZoom), tx = lerp(vw < 700 ? 0 : vw * .14, 0, pZoom);
    const sc = lerp(startScale * (vw < 700 ? .92 : .74), 1.003, pZoom);
    laptop.style.transform = `translate(-50%,-50%) translate3d(${tx}px,${ty}px,0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`;
    laptop.style.opacity = range(u, .9, 1.2);
    base3d.style.opacity = 1 - range(pZoom, .35, .75);
    const br = lerp(14, 0, pZoom), br2 = lerp(6, 0, pZoom);
    lid.style.borderRadius = `${br}px ${br}px ${br2}px ${br2}px`;
    caption.classList.toggle('on', u > 2.85 && u < 6.6);
    caption.classList.toggle('top', projIdx === 2 && vw >= 700);
    setProject(clamp(Math.floor((u - 3.0) / 1.15), 0, shots.length - 1));
  }
  measure();
  applyLang();
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); buildHalftone(); onScroll(); }, 120); });
  $$('a[href="#work"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); setMenu(false); scrollTo({ top: story.offsetTop + vh * 3.05, behavior: 'smooth' }); }));
  onScroll();
})();
