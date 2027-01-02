// Bandeiras desenhadas: emoji de bandeira não aparece no Windows. Marcas das plataformas: Simple Icons (CC0).
const tres = (v, ...c) => c.map((k, i) => v ? `<rect x="${i * 30 / c.length}" width="${30 / c.length + .1}" height="20" fill="${k}"/>` : `<rect y="${i * 20 / c.length}" width="30" height="${20 / c.length + .1}" fill="${k}"/>`).join('');
const fundo = c => `<rect width="30" height="20" fill="${c}"/>`, cruz = (f, c, d = '') => `${fundo(f)}<path d="M9 0h4v8h17v4H13v8H9v-8H0V8h9z" fill="${c}"/>${d}`;
const B = {
  br: fundo('#1e9e4a') + '<path d="M15 2.400 27.600 10 15 17.600 2.400 10z" fill="#fdd835"/><circle cx="15" cy="10" r="4.300" fill="#27408b"/><path d="M10.900 9.100q4.300-1 8.300 1.900" stroke="#fff" stroke-width=".9" fill="none"/>',
  pt: fundo('#d52b2b') + '<rect width="12" height="20" fill="#177a3d"/><circle cx="12" cy="10" r="3.800" fill="#fdd835"/><path d="M10 8h4v2.600a2 2 0 0 1-4 0z" fill="#d52b2b" stroke="#fff" stroke-width=".7"/>',
  us: [0, 1, 2, 3, 4, 5, 6].map(i => `<rect y="${i * 20 / 7}" width="30" height="${20 / 7 + .1}" fill="${i % 2 ? '#fff' : '#c8313e'}"/>`).join('') + '<rect width="13" height="11.400" fill="#2f3f74"/>' + [[2.5, 2.5], [6.5, 2.5], [10.5, 2.5], [4.5, 5.7], [8.5, 5.7], [2.5, 8.9], [6.5, 8.9], [10.5, 8.9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#fff"/>`).join(''),
  es: fundo('#c8202f') + '<rect y="5" width="30" height="10" fill="#fdc82f"/><path d="M7 7.500h4v3.500a2 2 0 0 1-4 0z" fill="#b0202d"/>',
  fr: tres(1, '#2a4b9b', '#fff', '#d8313f'), de: tres(0, '#1a1a1a', '#d32f2f', '#fbc02d'), it: tres(1, '#1f8f4d', '#fff', '#d0313d'), ru: tres(0, '#fff', '#2f55a4', '#d0313d'), pl: tres(0, '#fff', '#d32f45'), nl: tres(0, '#b92733', '#fff', '#2a4b9b'), ua: tres(0, '#2f6fd0', '#fdd835'), hu: tres(0, '#cd2a3e', '#fff', '#436f4d'), ee: tres(0, '#2f6fb8', '#1a1a1a', '#fff'), be: tres(1, '#1a1a1a', '#fdc82f', '#d0313d'), ro: tres(1, '#24408e', '#fdc82f', '#c8202f'), bg: tres(0, '#fff', '#1f8f5f', '#d0313d'), lt: tres(0, '#fdb913', '#1f6b47', '#c1272d'),
  tr: fundo('#d8202f') + '<circle cx="12" cy="10" r="5" fill="#fff"/><circle cx="13.400" cy="10" r="4" fill="#d8202f"/><path d="m17 10 4.200 1.400-2.600-3.600v4.400l2.600-3.600z" fill="#fff"/>',
  se: cruz('#2367a8', '#fdd017'), dk: cruz('#c8202f', '#fff'), fi: cruz('#fff', '#1f4f9b'), no: cruz('#c8202f', '#fff', '<path d="M10 0h2v9h18v2H12v9h-2v-9H0V9h10z" fill="#24408e"/>'),
  cz: fundo('#fff') + '<rect y="10" width="30" height="10" fill="#d0313d"/><path d="M0 0 14 10 0 20z" fill="#2a4b9b"/>',
  jp: fundo('#fff') + '<circle cx="15" cy="10" r="5.600" fill="#c8202f"/>', kr: fundo('#fff') + '<path d="M10 10a5 5 0 0 1 10 0z" fill="#c8313e"/><path d="M10 10a5 5 0 0 0 10 0z" fill="#2f55a4"/>',
  cn: fundo('#d8202f') + '<path d="m6 3 1.200 3.500H11L8 8.700l1.100 3.500L6 10l-3.100 2.200L4 8.700 1 6.500h3.800z" fill="#fdd835"/>',
  sa: fundo('#16764a') + '<path d="M7 8q3 3 6 0t6 0 4 0" stroke="#fff" stroke-width="1.400" fill="none"/><path d="M8 14h13" stroke="#fff" stroke-width="1.200"/>',
  ca: tres(1, '#d0313d', '#fff', '#fff', '#d0313d') + '<path d="M15 3.500l1.300 2.600 2-.8-.6 3.700 2.800-1-.6 2 1.400.9-3.700 2.600.3 1.500-2.500-.4v2.200h-.8v-2.200l-2.500.4.3-1.500-3.700-2.600 1.400-.9-.6-2 2.800 1-.6-3.700 2 .8z" fill="#d0313d"/>',
  ba: fundo('#24408e') + '<path d="M9 0h15v20z" fill="#fdc82f"/>' + [2, 6, 10, 14, 18].map((y, i) => `<circle cx="${6 + i * 3.4}" cy="${y}" r="1" fill="#fff"/>`).join(''),
  il: fundo('#fff') + '<path d="M0 2.500h30v2.800H0zM0 14.700h30v2.800H0z" fill="#2a55a4"/><path d="M15 6.700l2.900 5h-5.800zM15 13.300l-2.900-5h5.800z" fill="none" stroke="#2a55a4" stroke-width=".8"/>',
};
// idioma não tem país: a bandeira só ajuda a achar, o nome do idioma vai na dica
const LINGUA = { en: 'us', pt: 'br', uk: 'ua', sv: 'se', da: 'dk', cs: 'cz', ja: 'jp', ko: 'kr', zh: 'cn', ar: 'sa', he: 'il', et: 'ee', nb: 'no' };
const limpo = s => String(s ?? '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 2);
// k já vem limpo; sem desenho, mostra as duas letras
const band = (k, nome, letras = k) => !k ? '' : B[k] ? `<svg class="band" viewBox="0 0 30 20" role="img" aria-label="${nome}"><title>${nome}</title>${B[k]}</svg>` : `<span class="band letras" title="${nome}">${letras.toUpperCase()}</span>`;
const nomeDe = (tipo, k, lang) => { try { return new Intl.DisplayNames([lang], { type: tipo }).of(tipo === 'region' ? k.toUpperCase() : k); } catch { return k; } };
export const lingua = l => { const k = limpo(l); return k.length === 2 ? k : ''; };
export const nomeLingua = (k, lang) => nomeDe('language', k, lang);
export const bandLingua = (k, lang) => band(LINGUA[k] || k, nomeLingua(k, lang), k);
export const bandPais = (p, lang) => { const k = limpo(p); return k.length === 2 ? band(k, nomeDe('region', k, lang)) : ''; };

const MARCAS = {
  twitch: ['Twitch', '#a970ff', 'M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z'],
  youtube: ['YouTube', '#ff3d3d', 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'],
  kick: ['Kick', '#53fc18', 'M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8Z'],
};
export const marca = p => Object.hasOwn(MARCAS, p ?? '') ? `<svg class="plat" viewBox="0 0 24 24" role="img" aria-label="${MARCAS[p][0]}"><title>${MARCAS[p][0]}</title><path fill="${MARCAS[p][1]}" d="${MARCAS[p][2]}"/></svg>` : '';
