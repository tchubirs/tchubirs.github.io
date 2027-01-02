// Coletor: busca dados públicos e grava JSON pronto para o site. Sem dependências.
// node coletor.mjs            -> uma volta completa
// node coletor.mjs --loop     -> repete a cada 10 min (gravador de histórico)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.join(RAIZ, 'public', 'data');
const HIST = path.join(RAIZ, 'historico');
const VERS = path.join(RAIZ, 'versoes');
for (const d of [PUB, HIST, VERS]) fs.mkdirSync(d, { recursive: true });

const MF = 'https://metaforge.app/api/rob-run';
const APP = 4262460;
const ESPACO = 3300; // limite da MetaForge: 20 pedidos/min por IP
const dorme = ms => new Promise(r => setTimeout(r, ms));

async function pega(url, texto = false) {
  const r = await fetch(url, {
    headers: { 'user-agent': 'rr-fan-site-collector/0.1' },
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return texto ? r.text() : r.json();
}

let ultimo = 0;
async function mf(rota) {
  for (let tentativa = 1; ; tentativa++) {
    const falta = ultimo + ESPACO - Date.now();
    if (falta > 0) await dorme(falta);
    ultimo = Date.now();
    try { return await pega(MF + rota); }
    catch (e) {
      if (tentativa === 3) throw e;
      await dorme(String(e.message).startsWith('429') ? 60000 : 4000);
    }
  }
}

// grava em arquivo temporário e troca, para o site nunca ler pela metade
function grava(arq, obj) {
  const tmp = arq + '.tmp';
  fs.writeFileSync(tmp, typeof obj === 'string' ? obj : JSON.stringify(obj));
  // no Windows a troca falha se alguém estiver lendo o arquivo nesse instante
  for (let i = 0; ; i++) { try { fs.renameSync(tmp, arq); return; } catch (e) { if (i === 20) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50); } }
}
const le = (arq, padrao) => { try { return JSON.parse(fs.readFileSync(arq, 'utf8')); } catch { return padrao; } };

export function juntaPaginas(listas) {
  const m = new Map();
  for (const { regiao, tipo, servidores } of listas)
    for (const s of servidores)
      m.set(`${regiao}-${s.id}`, {
        k: `${regiao}-${+s.id}`, id: +s.id, n: s.name, r: regiao, v: tipo === 'veterans' ? 1 : 0,
        o: Number.isInteger(s.occupancy) ? s.occupancy : null, t: s.startTs, f: s.fullAt, a: s.scheduled ? 1 : 0,
      });
  return [...m.values()];
}

// servidor que some antes dos 7 dias fica mais 2 voltas: a lista da API oscila
export function mantem(antes, agora, hora) {
  const tem = new Set(agora.map(x => x.k));
  return [...agora, ...antes.filter(x => !tem.has(x.k) && x.t + 7 * 864e5 > hora && (x.x || 0) < 2).map(x => ({ ...x, x: (x.x || 0) + 1 }))];
}
// recusa resposta vazia ou queda brusca contra a volta anterior
export function confere(antes, novos) {
  for (const g of ['eu0', 'eu1', 'na0', 'na1']) {
    const n = l => l.filter(x => x.r + x.v === g).length, a = n(antes), b = n(novos);
    if (a >= 10 && b < a * 0.7) throw new Error(`queda brusca em ${g}: ${a} para ${b}`);
  }
}

// o mesmo para itens, armas, roubos, remessas e mapa: lista vazia ou com menos de 70% não entra
// atalho: se o jogo cortar mais de 30% de verdade, o log repete "recusado" e é preciso apagar o arquivo antigo à mão
const LISTAS = { items: ['items', 'categories'], weapons: ['weapons', 'armor'], heists: ['heists', 'keyRooms'], shipments: ['nodes', 'categories'], realm: ['districts', 'buildings', 'tiers', 'buildingTypes', 'locations', 'roads', 'conquest'] };
export function confereBase(nome, antes, novo) {
  for (const k of LISTAS[nome]) {
    const [a, b] = [antes, novo].map(x => (x?.[k] && typeof x[k] === 'object' ? Object.keys(x[k]).length : 0));
    if (!b || b < a * 0.7) throw new Error(`${nome}.${k} recusado: ${a} para ${b}`);
  }
}

async function servidores() {
  const listas = [], proximos = {}, totais = {};
  let manutencao = null;
  for (const regiao of ['eu', 'na'])
    for (const tipo of ['first-timers', 'veterans']) {
      let p = 1, paginas = 1, n = 0;
      do {
        const r = await mf(`/servers?region=${regiao}&type=${tipo}&sort=id&page=${p}`);
        paginas = r.pages; totais[`${regiao}-${tipo}`] = r.total; n += r.servers.length;
        proximos[`${regiao}-${tipo}`] = r.region?.nextScheduledTs ?? null;
        manutencao = r.maintenance;
        listas.push({ regiao, tipo, servidores: r.servers });
      } while (++p <= paginas);
      if (n < r0(totais[`${regiao}-${tipo}`])) throw new Error(`lista incompleta ${regiao} ${tipo}: ${n}`);
    }
  const agora = Date.now(), novos = juntaPaginas(listas);
  if (!novos.length) throw new Error('lista vazia');
  const ant = le(path.join(PUB, 'servers.json'), { servers: [], at: 0 });
  if (agora - ant.at < 2 * 3600e3) confere(ant.servers, novos); // depois de 2 h, aceita a lista nova
  const s = mantem(ant.servers, novos, agora);
  grava(path.join(PUB, 'servers.json'), { at: agora, next: proximos, maintenance: manutencao, servers: s });
  const dia = new Date(agora).toISOString().slice(0, 10);
  // primeira linha do dia = tudo; as outras = só o que mudou
  const arq = path.join(HIST, `${dia}.ndjson`), velho = new Map(ant.servers.map(x => [x.k, x])), cheia = !fs.existsSync(arq);
  const mud = s.filter(x => cheia || velho.get(x.k)?.o !== x.o), fim = ant.servers.filter(x => !s.some(y => y.k === x.k)).map(x => x.k);
  fs.appendFileSync(arq, JSON.stringify({ t: agora, full: cheia ? 1 : 0, s: Object.fromEntries(mud.map(x => [x.k, x.o])), fim }) + '\n');
  // ficha de cada servidor, para o histórico valer depois do wipe
  const fichaArq = path.join(HIST, 'servidores.ndjson'), zero = !fs.existsSync(fichaArq);
  const fichas = s.filter(x => { const a = velho.get(x.k); return zero || !a || a.t !== x.t || a.f !== x.f; });
  if (fichas.length) fs.appendFileSync(fichaArq, fichas.map(x => JSON.stringify({ k: x.k, n: x.n, v: x.v, t: x.t, f: x.f })).join('\n') + '\n');
  return s.length;
}
const r0 = total => Math.floor(total * 0.97); // servidores abrem e fecham durante a volta

async function estado() {
  const [online, novas, build, rr, horas, inc, man] = await Promise.allSettled([
    pega(`https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${APP}`),
    pega(`https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${APP}&count=8&maxlength=260&feeds=steam_community_announcements`),
    pega(`https://api.steamcmd.net/v1/info/${APP}`),
    pega('https://robrunstatus.com/api/status.json').catch(() => null),
    pega('https://robrunstatus.com/data/players-hourly.csv', true).catch(() => null),
    pega('https://robrunstatus.com/data/incidents.csv', true).catch(() => null),
    pega('https://robrunstatus.com/data/maintenance.csv', true).catch(() => null),
  ]);
  const ant = le(path.join(PUB, 'state.json'), {});
  const v = (p, f, velho) => (p.status === 'fulfilled' && p.value ? f(p.value) ?? velho : velho);
  const est = {
    at: Date.now(),
    players: v(online, x => x.response.player_count, ant.players),
    playersAt: online.status === 'fulfilled' ? Date.now() : ant.playersAt,
    news: v(novas, x => x.appnews.newsitems.map(n => ({ title: n.title, url: n.url, at: n.date * 1000 })), ant.news),
    build: v(build, x => { const b = x.data[APP].depots.branches.public; return { id: b.buildid, at: b.timeupdated * 1000 }; }, ant.build),
    status: v(rr, x => ({ label: x.status?.label, state: x.status?.state, since: x.status?.since, peak24h: x.peak24h, peakAll: x.peakAll }), ant.status),
    statusAt: rr.value ? Date.now() : ant.statusAt ?? 0,
    curve: v(horas, x => curva(x), ant.curve),
  };
  grava(path.join(PUB, 'state.json'), est);
  if (inc.value && man.value) { const l = quedas(inc.value, man.value); if (l.length) grava(path.join(PUB, 'outages.json'), { at: est.at, list: l }); }
  if (online.status === 'fulfilled') fs.appendFileSync(path.join(HIST, 'online.ndjson'), JSON.stringify({ t: est.at, p: est.players }) + '\n');
  return [online, novas, build, rr, horas, inc, man].map(p => (p.status === 'fulfilled' && p.value ? 'ok' : 'falhou')).join(',');
}
// [início, fim, 1 = manutenção], do mais novo para o mais velho; períodos que se encostam viram um só
export function quedas(inc, man) {
  const le2 = (csv, c, m) => csv.split('\n').map(l => l.split(',')).map(x => [Date.parse(x[c]), Date.parse(x[c + 1]), m]).filter(x => x[1] > x[0]);
  const s = [];
  for (const x of [...le2(inc, 1, 0), ...le2(man, 0, 1)].sort((a, b) => a[0] - b[0])) { const u = s.at(-1); if (u && x[0] <= u[1]) { u[1] = Math.max(u[1], x[1]); u[2] ||= x[2]; } else s.push(x); }
  return s.reverse();
}
export function curva(csv) {
  const linhas = csv.split('\n').filter(l => /^\d{4}-/.test(l)).slice(-168);
  return linhas.length ? linhas.map(l => { const c = l.split(','); return [Date.parse(c[0]), +c[1]]; }) : undefined;
}

async function base() {
  const mudou = [], recusou = [];
  for (const nome of Object.keys(LISTAS)) {
    const novo = await mf('/' + nome), arq = path.join(PUB, `${nome}.json`);
    try { confereBase(nome, le(arq, null), novo); } catch (e) { recusou.push(e.message); continue; } // fica o arquivo antigo
    const texto = JSON.stringify(novo);
    const hash = crypto.createHash('sha1').update(texto).digest('hex').slice(0, 10);
    const idx = le(path.join(VERS, 'indice.json'), {});
    if (idx[nome]?.hash !== hash) {
      const dia = new Date().toISOString().slice(0, 10);
      grava(path.join(VERS, `${dia}-${nome}-${hash}.json`), texto);
      if (nome === 'items' && fs.existsSync(arq)) {
        const dif = comparaPrecos(le(arq, { items: [] }).items, novo.items);
        if (dif.length) {
          const p = path.join(PUB, 'price-changes.json');
          grava(p, [{ at: Date.now(), changes: dif }, ...le(p, [])].slice(0, 60));
        }
      }
      idx[nome] = { hash, at: Date.now() };
      grava(path.join(VERS, 'indice.json'), idx);
      mudou.push(nome);
    }
    grava(arq, texto);
  }
  if (recusou.length) throw new Error(recusou.join('; '));
  return mudou.join(',') || 'nada mudou';
}
export function comparaPrecos(antes, depois) {
  const m = new Map(antes.map(x => [x.slug, x]));
  const dif = [];
  for (const x of depois) {
    const a = m.get(x.slug);
    if (!a) dif.push({ slug: x.slug, name: x.name, new: 1, sell: x.sell });
    else if (a.sell !== x.sell || a.buy !== x.buy) dif.push({ slug: x.slug, name: x.name, sell: [a.sell, x.sell], buy: [a.buy, x.buy] });
  }
  const tem = new Set(depois.map(x => x.slug));
  for (const x of antes) if (!tem.has(x.slug)) dif.push({ slug: x.slug, name: x.name, gone: 1 });
  return dif;
}

const log = (...a) => console.log(new Date().toISOString(), ...a);
async function tenta(nome, f) {
  const t = Date.now();
  try { log(nome, 'ok', await f(), `${Math.round((Date.now() - t) / 1000)}s`); return true; }
  catch (e) { log(nome, 'ERRO', e.message); return false; }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const loop = process.argv.includes('--loop');
  let baseEm = 0;
  do {
    const ini = Date.now();
    await tenta('estado', estado);
    if (Date.now() - baseEm > 6 * 3600e3 && await tenta('base', base)) baseEm = Date.now();
    await tenta('servidores', servidores);
    if (loop) await dorme(Math.max(60e3, 600e3 - (Date.now() - ini)));
  } while (loop);
}
