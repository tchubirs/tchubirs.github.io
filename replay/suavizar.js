// O dono, 02/11: no texto que vai pro vídeo e pro post não pode ter "matei", "morto" nem palavrão; sai em sigla ou
// disfarçado pra não ser tão nítido (a TikTok derruba o alcance). Palavra parecida ("matemática", "mortadela") fica.
const REGRAS = [
  [/^mat(ei|ou|ar|a|amos|aram|ando|o)$/i, (w) => w.replace(/a/i, '4')],
  [/^(morr(i|eu|er|endo|eram|o|emos)|mort(o|a|os|as|e|es))$/i, (w) => w.replace(/o/i, '0')],
  [/^kill\w*$/i, (w) => w.replace(/i/i, '1')],
  [/^caralh\w*$/i, () => 'krl'], [/^porra\w*$/i, () => 'prr'], [/^merda\w*$/i, () => 'mrd'],
  [/^put[ao]s?$/i, () => 'pt'], [/^fod\w*$/i, () => 'f*'], [/^vi[aá]d\w*$/i, () => 'vd'], [/^(cu|cuz[aã]o)$/i, () => 'c*'],
  [/^mat(é|aste|aron|ó|ad[oa]s?)$/i, (w) => w.replace(/a/i, '4')], [/^(mor[ií]|muri(ó|eron)|muer(e|es|t[oa]s?|te))$/i, (w) => w.replace(/[eio]/i, (l) => ({ e: '3', i: '1', o: '0' })[l.toLowerCase()])],
  [/^mierd\w*$/i, () => 'mrd'], [/^poll(a|as)$/i, () => 'p*'], [/^culo$/i, () => 'c*'], [/^porong\w*$/i, () => 'prng'], [/^(coger|coja|cojan)$/i, () => 'c*'],
  [/^bost\w*$/i, () => 'bst'], [/^desgra[cç]\w*$/i, () => 'dsgrç'], [/^arromb\w*$/i, () => 'arromb*'],
];

export function suavizar(texto) {
  return String(texto ?? '').replace(/\p{L}+/gu, (w) => {
    for (const [re, f] of REGRAS) if (re.test(w)) return w === w.toUpperCase() ? f(w).toUpperCase() : f(w);
    return w;
  });
}

const feitas = new WeakMap();
/** A transcrição (formato de legenda.js) com cada palavra suavizada; a mesma cópia volta enquanto `tr` não mudar. */
export function transcricaoSuave(tr) {
  if (!tr?.linhas) return tr;
  let c = feitas.get(tr);
  if (!c) {
    c = { ...tr, linhas: tr.linhas.map((l) => ({ ...l, palavras: l.palavras.map((p) => ({ ...p, t: suavizar(p.t) })) })) };
    feitas.set(tr, c);
  }
  return c;
}
