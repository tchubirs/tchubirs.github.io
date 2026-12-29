// A versão em retrato: 9:16 a partir de um vídeo deitado.
//
// "Cadê a versão retrato? Quando abro o clip, como opção para baixar: versão
//  retrato e versão normal. E a versão em retrato com botão de editar para
//  ajeitar os tamanhos, igual à imagem."
//
// Duas coisas para dizer antes do código, porque mudam o que isto é.
//
// PRIMEIRA. O clipe normal desta ferramenta COPIA OS BYTES do VOD e não
// reconverte nada: é instantâneo e não perde qualidade. Cortar para 9:16 não
// pode fazer isso — os pixels mudam de sítio, e mudar pixels é reconverter.
// Portanto o retrato é outro animal: desenha-se cada frame numa tela com o
// enquadramento escolhido e grava-se o que sai. Custa o TEMPO DO CLIPE (sete
// segundos de clipe são sete segundos de espera, porque a tela só produz
// frames à medida que o vídeo os mostra) e sai em WebM. Isso não é um defeito
// que eu vá esconder atrás de uma barra de progresso bonita: é o preço, e o
// botão do clipe normal continua ao lado, instantâneo.
//
// SEGUNDA. Dois modos, e o segundo é o que os streamers usam mesmo:
//
//   'um'    Um enquadramento a encher o 9:16. Serve quando a acção está toda
//           no meio do ecrã.
//   'dois'  Dois enquadramentos empilhados. Em cima a cara, em baixo o jogo —
//           que é o formato de todos os clipes de Rust que dão views, e a
//           razão pela qual a Twitch tem esse segundo botão.
//
// A geometria vive aqui, longe do DOM e do MediaRecorder, porque é a parte que
// erra em silêncio: um rectângulo meio pixel fora da fonte dá uma barra preta
// na beira do vídeo exportado que ninguém vê no editor.

/** O alvo. 1080x1920 é o que a Kick, o YouTube e o Instagram querem. */
export const RETRATO = { largura: 1080, altura: 1920 };

/** Encolher um número para dentro de um intervalo. */
const preso = (x, min, max) => Math.max(min, Math.min(max, x));

/**
 * Quanto do 9:16 fica para o quadro de cima, de 0 a 1.
 *
 * É o pill branco que se arrasta no meio da pré-visualização — nas quatro
 * fotos que ele mandou está lá, e eu não o tinha visto: "um controlo para
 * deixar maior a parte de cima, ou arrasta para o outro lado e fica maior a
 * parte de baixo; mexer na direita afeta directamente os tamanhos na esquerda".
 *
 * Afecta mesmo, e não por acaso: se o quadro de cima passa a valer 70% da
 * altura, a proporção do RECORTE de cima muda com ele — 1080 por 1344 em vez
 * de 1080 por 960. O rectângulo na fonte tem de mudar de forma no mesmo
 * instante, senão o que se vê no editor deixa de ser o que sai no ficheiro.
 *
 * Os limites existem porque uma faixa de 5% não é um enquadramento, é uma
 * risca — e ninguém arrasta até lá de propósito.
 */
export const DIVISAO_MIN = 0.15;
export const DIVISAO_MAX = 0.85;
// A webcam ocupa menos do que metade. Medido no 9:16 que ele mostrou: a caixa
// da webcam ficava com cerca de um terço da altura, e o jogo com o resto.
// Meio a meio dava uma webcam gigante que ele desfazia sempre à mão.
// 13/10: ele pediu a faixa de cima em 16:9, a forma da webcam: 1080 x 607,5 de 1920 = 81/256.
export const DIVISAO_OMISSAO = 81 / 256;
export const limparDivisao = (d) => preso(Number.isFinite(d) ? d : DIVISAO_OMISSAO, DIVISAO_MIN, DIVISAO_MAX);

/** A proporção que o recorte `i` tem de ter, para encher o seu destino. */
export function proporcaoDoQuadro(modo, i = 0, divisao = DIVISAO_OMISSAO) {
  const alvos = destinos(modo, divisao);
  const a = alvos[Math.min(i, alvos.length - 1)];
  return a.largura / a.altura;
}

/**
 * Onde fica a webcam na tela do streamer: os quatro modelos do "2 enquadramentos".
 *
 * O dono (10/10): o encaixe mais usado em TikTok e Shorts é a cara em cima e o jogo ao meio em baixo, e
 * o que muda de streamer para streamer é o canto da webcam. Embaixo à esquerda vem primeiro porque é o
 * mais comum no Rust (medido nos frames dos três canais que vi: o dele, o do kodd e o do Lauta).
 */
export const MODELOS_WEBCAM = ['baixoEsq', 'cimaEsq', 'cimaDir', 'baixoDir'];
export const MODELO_OMISSAO = 'baixoEsq';
export const limparModelo = (m) => (MODELOS_WEBCAM.includes(m) ? m : MODELO_OMISSAO);

// Quanto da largura da fonte uma webcam costuma ocupar num 16:9: entre um quinto e um terço. Um quarto e
// pouco apanha a cara inteira nos tamanhos típicos e deixa só pequenos ajustes por fazer.
const LARGURA_WEBCAM = 0.27;

/**
 * O enquadramento com que isto abre, para uma fonte deitada.
 *
 * 'um': a fita 9:16 mais alta que cabe, ao meio.
 * 'dois': o recorte 1 é a webcam, no canto do `modelo` e com a proporção da faixa de cima; o recorte 2
 *         é o jogo, ao meio e com a altura toda da fonte, para a faixa de baixo.
 */
export function enquadramentoInicial(largura, altura, modo = 'um', divisao = DIVISAO_OMISSAO, modelo = MODELO_OMISSAO) {
  if (!(largura > 0 && altura > 0)) return [];
  if (modo === 'dois') {
    const d = limparDivisao(divisao);
    const canto = limparModelo(modelo);
    // A webcam: um tamanho típico, encostada ao canto. Nunca mais alta do que meia fonte, para os dois
    // recortes nascerem visivelmente separados (dois rectângulos sobrepostos ao pixel lêem-se como um).
    const pc = proporcaoDoQuadro('dois', 0, d);
    let wc = largura * LARGURA_WEBCAM;
    let hc = wc / pc;
    if (hc > altura / 2) { hc = altura / 2; wc = hc * pc; }
    const direita = canto === 'cimaDir' || canto === 'baixoDir';
    const baixo = canto === 'baixoEsq' || canto === 'baixoDir';
    const cam = { x: direita ? largura - wc : 0, y: baixo ? altura - hc : 0, largura: wc, altura: hc };
    // O jogo: a fita mais alta que cabe, ao meio, que é onde a acção está.
    const pj = proporcaoDoQuadro('dois', 1, d);
    let hj = altura;
    let wj = hj * pj;
    if (wj > largura) { wj = largura; hj = wj / pj; }
    const jogo = { x: (largura - wj) / 2, y: (altura - hj) / 2, largura: wj, altura: hj };
    return [cam, jogo];
  }
  const proporcao = RETRATO.largura / RETRATO.altura;            // 9:16
  const h = altura;
  const w = Math.min(largura, h * proporcao);
  return [{ x: (largura - w) / 2, y: 0, largura: w, altura: h }];
}

/**
 * O encaixe de um streamer, para guardar no aparelho: em fracções da fonte, e não em pixels, para servir
 * ao próximo clipe dele seja qual for a qualidade que o vídeo trouxer.
 */
export function paraFraccoes(rects, fonte) {
  if (!(fonte?.largura > 0 && fonte?.altura > 0) || !rects?.length) return null;
  return rects.map((r) => ({
    x: r.x / fonte.largura, y: r.y / fonte.altura, largura: r.largura / fonte.largura, altura: r.altura / fonte.altura,
  }));
}

/**
 * De volta a pixels de uma fonte. A largura manda e a altura vem da proporção da faixa, para o recorte
 * encher o seu destino sem esticar mesmo que a fonte nova tenha outra forma. Algo estragado dá `null`, e
 * aí quem chama usa o modelo.
 */
export function deFraccoes(fraccoes, fonte, modo = 'um', divisao = DIVISAO_OMISSAO) {
  if (!(fonte?.largura > 0 && fonte?.altura > 0) || !Array.isArray(fraccoes)) return null;
  const precisa = modo === 'dois' ? 2 : 1;
  if (fraccoes.length !== precisa) return null;
  const ok = (n) => Number.isFinite(n) && n >= -0.01 && n <= 1.01;
  if (!fraccoes.every((f) => f && ok(f.x) && ok(f.y) && ok(f.largura) && f.largura > 0.01)) return null;
  return fraccoes.map((f, i) => {
    const largura = f.largura * fonte.largura;
    const altura = largura / proporcaoDoQuadro(modo, i, divisao);
    return limitar({ x: f.x * fonte.largura, y: f.y * fonte.altura, largura, altura }, fonte);
  });
}

/**
 * Prender um enquadramento dentro da fonte, SEM lhe mudar a proporção.
 *
 * Deslizar é livre; sair não é. Se o rectângulo for maior do que a fonte
 * encolhe primeiro, e só depois se desloca — pela ordem contrária ficava
 * encostado a um canto com metade de fora.
 */
export function limitar(rect, fonte) {
  const proporcao = rect.largura / rect.altura;
  let w = Math.min(rect.largura, fonte.largura);
  let h = w / proporcao;
  if (h > fonte.altura) { h = fonte.altura; w = h * proporcao; }
  return {
    x: preso(rect.x, 0, fonte.largura - w),
    y: preso(rect.y, 0, fonte.altura - h),
    largura: w,
    altura: h,
  };
}

/**
 * Onde cada enquadramento aterra na tela de 1080x1920.
 *
 * Um modo, um destino que enche tudo. Dois modos, metade cada.
 */
export function destinos(modo = 'um', divisao = DIVISAO_OMISSAO) {
  const { largura, altura } = RETRATO;
  if (modo === 'dois') {
    // Arredondado ao pixel, e a segunda faixa leva o RESTO — não `altura/2`
    // outra vez. Com uma divisão de 0,333 duas metades arredondadas deixavam
    // uma risca preta de um pixel a meio do vídeo exportado.
    const cima = Math.round(altura * limparDivisao(divisao));
    return [
      { x: 0, y: 0, largura, altura: cima },
      { x: 0, y: cima, largura, altura: altura - cima },
    ];
  }
  return [{ x: 0, y: 0, largura, altura }];
}

/**
 * Refazer os recortes quando o divisor se mexe.
 *
 * Cada rectângulo muda de forma para a nova proporção MAS FICA ONDE ESTAVA:
 * mantém-se o centro, e só depois se prende à fonte. Sem isso, arrastar o
 * divisor um pixel atirava o enquadramento cuidadosamente escolhido para o
 * canto — e a pessoa tinha de o voltar a colocar a cada ajuste.
 */
export function reformar(rects, { modo = 'dois', divisao = DIVISAO_OMISSAO, fonte } = {}) {
  return rects.map((r, i) => {
    if (!r) return r;
    const proporcao = proporcaoDoQuadro(modo, i, divisao);
    const cx = r.x + r.largura / 2;
    const cy = r.y + r.altura / 2;
    // A ÁREA é que se conserva, e não a largura: conservar a largura fazia o
    // rectângulo crescer sem parar à medida que se arrastava o divisor para
    // um lado, porque cada passo o tornava mais alto e mais alto.
    const area = r.largura * r.altura;
    const w = Math.sqrt(area * proporcao);
    const h = w / proporcao;
    return limitar({ x: cx - w / 2, y: cy - h / 2, largura: w, altura: h }, fonte);
  });
}

/**
 * Pintar um frame.
 *
 * O fundo é pintado sempre, e de propósito: um enquadramento que não encha o
 * seu destino ao pixel deixaria a tira do frame anterior a espreitar na beira,
 * e isso lê-se como um artefacto de compressão em vez de um bug.
 */
export function desenhar(ctx, fonte, rects, modo = 'um', divisao = DIVISAO_OMISSAO) {
  const alvos = destinos(modo, divisao);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, RETRATO.largura, RETRATO.altura);
  for (let i = 0; i < alvos.length; i++) {
    const r = rects[i];
    const a = alvos[i];
    if (!r || !(r.largura > 0 && r.altura > 0)) continue;
    ctx.drawImage(fonte, r.x, r.y, r.largura, r.altura, a.x, a.y, a.largura, a.altura);
  }
  return alvos.length;
}

/**
 * A imagem inteira numa tela de `alvo`, sem cortar nada: uma fonte com outra proporção fica com
 * barras pretas, e não esticada.
 */
export function desenharInteiro(ctx, fonte, alvo) {
  const fw = fonte.videoWidth || fonte.width || alvo.largura;
  const fh = fonte.videoHeight || fonte.height || alvo.altura;
  const k = Math.min(alvo.largura / fw, alvo.altura / fh);
  const w = Math.round(fw * k);
  const h = Math.round(fh * k);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, alvo.largura, alvo.altura);
  ctx.drawImage(fonte, Math.round((alvo.largura - w) / 2), Math.round((alvo.altura - h) / 2), w, h);
}

/** O 16:9 que se grava quando é preciso pintar por cima (o chat). */
export const DEITADO = { largura: 1920, altura: 1080 };

/**
 * Os formatos por ordem de preferência. MP4 primeiro porque é o que toda a
 * gente sabe abrir; WebM porque é o que o Chrome grava sempre. Com os codecs
 * escritos: pedir sem eles dava ficheiros que o Windows abria como som.
 *
 * ── porque é que o Baseline 3.0 fica aqui, e à frente ──────────────────────
 *
 * Tentei pôr `avc1.640028` (High, nível 4.0) e `avc1.4D4028` (Main) antes
 * deste, com um argumento que parecia sólido: o nível 3.0 está definido até
 * 1 620 macroblocos por frame e um retrato de 1080x1920 tem 8 160, e Baseline
 * é o perfil sem CABAC e sem frames B. Publiquei, e ele exportou um clipe.
 *
 * O que a medição do ficheiro dele disse:
 *
 *   profile=Constrained Baseline   level=40   bit_rate=9 413 851
 *   pistas: 1 — só vídeo. SEM SOM.
 *
 * Duas lições, as duas contra o que eu tinha assumido:
 *
 * 1. O Chrome IGNORA o perfil e o nível que se lhe pedem. Escolheu Baseline
 *    na mesma, e escolheu o nível 4.0 sozinho a partir da resolução — ou
 *    seja, o nível nunca foi problema nenhum e o pedido não valia nada.
 * 2. Com um dos codecs novos escolhido, a faixa de áudio DESAPARECEU do
 *    ficheiro. Os dois clipes anteriores, gravados com `avc1.42E01E`, tinham
 *    AAC. Um clipe de Rust mudo não vale nada — o tiro É o clipe.
 *
 * Trocar zero ganho por perder o som é um mau negócio, por isso a lista volta
 * ao que estava. Quem quiser mexer nisto outra vez: mede um ficheiro exportado
 * a sério e conta as pistas, porque `isTypeSupported` diz que sim a formatos
 * que depois gravam sem áudio.
 */
export const FORMATOS = [
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

export const BITS_VIDEO = 12_000_000;
// 192 kbps em vez de 128: é o que o TikTok e o YouTube recomendam para AAC estéreo, e custa 8 KB/s a
// mais (cerca de 120 KB num clipe de 15 s). O codec não mudou, só o débito.
export const BITS_SOM = 192_000;

// ── a cadência (fps) ─────────────────────────────────────────────────────────

/** Quando a playlist não diz a cadência: o que o código fazia antes de a ler. */
export const FPS_OMISSAO = 30;
/** Acima disto não se grava: o ecrã e o `setInterval` do browser não dão mais, e o ficheiro engordava à toa. */
export const FPS_MAX = 60;

/**
 * A cadência em que gravar, a partir da que a playlist da Kick anuncia (`FRAME-RATE`).
 * A Kick publica 60 ou 30, mas há fontes com 59.94 ou 29.97: arredondam-se ao inteiro, que é o que
 * `captureStream` e o intervalo de pintura aceitam bem. Sem número que sirva, 30.
 */
export function fpsDaFonte(fps) {
  const n = Number(fps);
  if (!Number.isFinite(n) || n < 10) return FPS_OMISSAO;
  return Math.min(FPS_MAX, Math.round(n));
}

/**
 * O débito de vídeo para essa cadência. 12 Mbps até 30 fps; a 60 sobe a 18 Mbps (x1,5) e, no meio, é
 * proporcional (50 fps dá 16). Não é o dobro: frames vizinhos parecem-se, e o codec gasta menos por
 * frame; a recomendação do YouTube para 1080p é 8 Mbps a 30 fps e 12 Mbps a 60, a mesma razão de 1,5.
 * Arredondado a 100 kbps.
 */
export function bitsDoVideo(fps) {
  const f = fpsDaFonte(fps);
  if (f <= 30) return BITS_VIDEO;
  return Math.round((BITS_VIDEO * (1 + (0.5 * (f - 30)) / 30)) / 100_000) * 100_000;
}

/** Perdendo mais do que isto dos frames, o clipe vai a engasgar e quem exportou tem de saber. */
export const PERDA_MAX = 0.05;

/**
 * Quanto da cadência se perdeu na gravação.
 * `desenhados`: quantas vezes a tela foi pintada; `esperados`: quantas deviam ter sido (a duração
 * gravada vezes os fps). Não se usa o `droppedVideoFrames` do vídeo: num `<video>` fora do ecrã o
 * Chrome conta quase todos como deitados fora (medido: 255 de 256), e daria alarme falso.
 * Com menos de dez frames esperados não há amostra para dizer nada.
 * Devolve `{ perdaPct, engasgou }`; a perda é em percentagem, com uma casa.
 */
export function perdaDeFrames(desenhados, esperados) {
  if (!(esperados >= 10)) return { perdaPct: 0, engasgou: false };
  const falhou = Math.max(0, esperados - Math.max(0, desenhados));
  const perda = Math.min(1, falhou / esperados);
  return { perdaPct: Math.round(perda * 1000) / 10, engasgou: perda > PERDA_MAX };
}

// ── as zonas do TikTok ───────────────────────────────────────────────────────

/**
 * O que a interface do TikTok tapa num 9:16, em fracção do ecrã. VALORES APROXIMADOS: vêm dos guias
 * públicos de zona segura para vídeo de 1080x1920 (o do TikTok e os dos criadores), que dão cerca de
 * 130 px no topo, 340 a 480 px em baixo (legenda, música e nome) e 120 a 140 px à direita (a coluna de
 * gostar, comentar e partilhar). Não os conferi na fonte oficial, e o TikTok muda a interface; por
 * isso são três números num só sítio. Os Reels e os Shorts tapam parecido.
 *   cima 9%  (173 px)   baixo 20% (384 px)   direita 13% (140 px)
 * O chat, a legenda e o guia da prévia leem daqui.
 */
export const ZONA_TIKTOK = Object.freeze({ cima: 0.09, baixo: 0.2, direita: 0.13 });

/** A zona que fica livre numa tela de `alvo`, em pixels: `{ x, y, largura, altura, direita, fundo }`. */
export function zonaSegura(alvo = RETRATO, zona = ZONA_TIKTOK) {
  const topo = Math.round(alvo.altura * zona.cima);
  const fundo = alvo.altura - Math.round(alvo.altura * zona.baixo);
  const direita = alvo.largura - Math.round(alvo.largura * zona.direita);
  return { x: 0, y: topo, largura: direita, altura: fundo - topo, direita, fundo };
}

/** O que o browser DIZ que sabe gravar. */
export function melhorFormato(MR = globalThis.MediaRecorder) {
  if (!MR) return null;
  // O primeiro MediaRecorder do Safari grava MP4, mas não expõe esta consulta.
  if (typeof MR.isTypeSupported !== 'function') return 'video/mp4';
  return FORMATOS.find((t) => MR.isTypeSupported(t)) || null;
}

// A resposta da prova, uma por gravador.
//
// O comentário da função a seguir promete "uma vez por sessão" e ela não
// guardava nada: cada 9:16 voltava a gravar meio segundo por formato e abria outro
// `AudioContext`, e numa montagem com trinta kills enquadradas isso eram
// trinta provas. Fica guardada por gravador (e não numa variável solta) para
// que dois gravadores diferentes, como nos testes, não partilhem a resposta.
const provados = new WeakMap();

/**
 * O que o browser sabe gravar A SÉRIO.
 *
 * `isTypeSupported` mente. Medido: este Chromium responde `true` a
 * `video/mp4;codecs=avc1...` e depois grava ZERO BYTES — é a mesma build sem
 * codecs proprietários que já nos tinha faltado com o AAC. Acreditar nele dava
 * um ficheiro vazio com extensão .mp4 e uma pessoa a perguntar-se porque é que
 * o clipe não abre.
 *
 * Por isso grava-se de verdade: meio segundo de uma tela pequena em cada
 * candidato, e fica o primeiro que produzir bytes. Custa uma vez por sessão.
 *
 * Duas coisas que já correram mal aqui e por isso estão escritas:
 *
 * - A tela de teste é 320x180 e não 2x2. Um H.264 não codifica dois pixels —
 *   o teste dava zero para um formato que grava perfeitamente a 1080x1920, e
 *   isso é o contrário do que um teste serve.
 * - O relógio é `setTimeout`, e não `requestAnimationFrame`. Num separador em
 *   segundo plano o rAF quase não corre, e o ciclo ficava PENDURADO — foi
 *   assim que esta função se estreou.
 */
export async function formatoQueFunciona(opcoes = {}) {
  const MR = opcoes.MR === undefined ? globalThis.MediaRecorder : opcoes.MR;
  if (typeof MR !== 'function') return null;
  if (!provados.has(MR)) provados.set(MR, provarFormatos({ ...opcoes, MR }));
  const tipo = await provados.get(MR);
  // Um "nenhum" não fica guardado: pode ter sido um acaso (um separador em
  // segundo plano, a placa ocupada), e guardá-lo calava o 9:16 a noite inteira.
  if (!tipo) provados.delete(MR);
  return tipo;
}

async function provarFormatos({
  MR,
  criarTela = () => document.createElement('canvas'),
  msPorTentativa = 500,
} = {}) {
  const candidatos = typeof MR.isTypeSupported === 'function' ? FORMATOS : ['video/mp4'];
  for (const tipo of candidatos) {
    if (MR.isTypeSupported && !MR.isTypeSupported(tipo)) continue;
    let pincel = null;
    let fluxo = null;
    let audio = null;
    let gravador = null;
    let limite = null;
    try {
      const tela = criarTela();
      tela.width = 320; tela.height = 180;
      const ctx = tela.getContext('2d');
      fluxo = tela.captureStream(30);
      // Com uma faixa de SOM, como a gravação a sério tem.
      //
      // A prova era só de vídeo, e por isso aprovava um formato que grava
      // imagem e deita o áudio fora — foi assim que um clipe saiu mudo depois
      // de eu mexer nesta lista. Uma pista de áudio silenciosa é o suficiente:
      // o que se está a perguntar é se o gravador ACEITA áudio neste formato.
      try {
        const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (Ctx) {
          audio = new Ctx();
          if (audio.state === 'suspended') {
            await Promise.race([audio.resume?.(), new Promise((ok) => setTimeout(ok, 200))]);
          }
          // Uma faixa de um contexto suspenso nunca entrega amostras. No
          // WebKit isso pode impedir também a saída dos frames de vídeo.
          if (audio.state !== 'suspended' && audio.state !== 'interrupted') {
            const saida = audio.createMediaStreamDestination();
            const fonte = audio.createConstantSource();
            if (fonte.offset) fonte.offset.value = 0;
            fonte.connect(saida);
            fonte.start?.();
            for (const f of saida.stream.getAudioTracks()) fluxo.addTrack(f);
          }
        }
      } catch { /* sem áudio de teste: fica a prova de vídeo, como era */ }
      const g = new MR(fluxo, { mimeType: tipo });
      gravador = g;
      let bytes = 0;
      g.ondataavailable = (e) => { bytes += e.data?.size || 0; };
      const parou = new Promise((ok) => {
        g.onstop = ok;
        g.onerror = ok;
        // Rede de segurança: um gravador que nunca pára não pode prender a
        // página inteira à espera dele.
        limite = setTimeout(ok, msPorTentativa * 4);
      });
      // Uma tela que não muda pode não produzir frame nenhum: pintar mexe nela.
      let n = 0;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, 320, 180);
      pincel = setInterval(() => {
        ctx.fillStyle = (n++ % 2) ? '#000' : '#fff';
        ctx.fillRect(0, 0, 320, 180);
      }, 33);
      g.start();
      await new Promise((k) => setTimeout(k, msPorTentativa));
      if (g.state !== 'inactive') g.stop();
      await parou;
      // O nível H.264 anunciado pelo gravador de 320x180 pode ser baixo
      // demais para o clipe de 1080x1920. Reusar o pedido, não esse nível.
      if (bytes > 0) return tipo;
    } catch {
      /* o próximo */
    } finally {
      // Aqui e não no fim do `try`: um `new MR(...)` ou um `start()` que
      // rebente saltava a limpeza, e cada formato recusado deixava uma faixa
      // de captura e um contexto de áudio vivos até a página fechar.
      if (pincel) clearInterval(pincel);
      clearTimeout(limite);
      if (gravador && gravador.state !== 'inactive') gravador.stop();
      for (const f of fluxo?.getTracks?.() || []) f.stop?.();
      await audio?.close?.()?.catch?.(() => {});
    }
  }
  return null;
}

/** A extensão que combina com o tipo. */
export const extensaoDe = (tipo) => (String(tipo).startsWith('video/mp4') ? 'mp4' : 'webm');

function semSom(causa) {
  return Object.assign(new Error('o vídeo não tem uma faixa de áudio para gravar'), {
    name: 'SEM-SOM', cause: causa || undefined,
  });
}

const contextosDeSom = new WeakMap();
const fontesDeSom = new WeakMap();

/** Chamar no toque do botão, antes de esperar downloads, para liberar o áudio no iPhone. */
export function prepararSomDaGravacao({ Contexto = globalThis.AudioContext || globalThis.webkitAudioContext } = {}) {
  if (typeof Contexto !== 'function') return Promise.resolve(false);
  let contexto = contextosDeSom.get(Contexto);
  try {
    if (!contexto || contexto.state === 'closed') {
      contexto = new Contexto();
      contextosDeSom.set(Contexto, contexto);
    }
    if (contexto.state === 'running') return Promise.resolve(true);
    // resume() precisa acontecer ainda no gesto, mesmo que sua promessa demore.
    const retomado = contexto.resume();
    return new Promise((ok) => {
      const limite = setTimeout(() => ok(contexto.state === 'running'), 500);
      Promise.resolve(retomado).then(() => {
        clearTimeout(limite);
        ok(contexto.state === 'running');
      }, () => { clearTimeout(limite); ok(false); });
    });
  } catch {
    return Promise.resolve(false);
  }
}

async function capturarSomPeloElemento(video, { esperaMs, sinal, Contexto }) {
  if (!await prepararSomDaGravacao({ Contexto })) throw semSom();
  if (sinal?.aborted) throw new DOMException('cancelado', 'AbortError');
  const contexto = contextosDeSom.get(Contexto);
  let entrada = fontesDeSom.get(video);
  if (!entrada) {
    const fonte = contexto.createMediaElementSource(video);
    const monitor = contexto.createGain();
    fonte.connect(monitor);
    monitor.connect(contexto.destination);
    entrada = { fonte, monitor };
    fontesDeSom.set(video, entrada);
  }
  const destino = contexto.createMediaStreamDestination();
  const medidor = contexto.createAnalyser();
  medidor.fftSize = 256;
  entrada.fonte.connect(destino);
  entrada.fonte.connect(medidor);
  const volume = video.volume;
  const mudo = video.muted;
  entrada.monitor.gain.value = 0;
  // O volume zero usado para silenciar os vídeos de exportação também zera
  // MediaElementAudioSource. O monitor é quem os silencia durante a captura.
  video.muted = false;
  video.volume = 1;
  let fechou = false;
  const fechar = () => {
    if (fechou) return;
    fechou = true;
    entrada.fonte.disconnect(destino);
    entrada.fonte.disconnect(medidor);
    for (const faixa of destino.stream.getTracks()) faixa.stop();
    video.volume = volume;
    video.muted = mudo;
    entrada.monitor.gain.value = 1;
  };
  try {
    await video.play();
    // HLS nativo e mídia sem CORS podem produzir uma faixa viva com zeros.
    // Só entregamos a captura quando ela realmente fornece áudio.
    const amostras = new Float32Array(medidor.fftSize);
    const ate = performance.now() + esperaMs;
    do {
      if (sinal?.aborted) throw new DOMException('cancelado', 'AbortError');
      if (contexto.state !== 'running') throw semSom();
      medidor.getFloatTimeDomainData(amostras);
      if (amostras.some((valor) => Math.abs(valor) > 0.00001)) {
        const faixas = destino.stream.getAudioTracks().filter((f) => f.readyState !== 'ended');
        if (!faixas.length) throw semSom();
        return { stream: destino.stream, faixas, fechar, contexto };
      }
      await new Promise((ok) => setTimeout(ok, 25));
    } while (performance.now() < ate);
    throw semSom();
  } catch (e) {
    fechar();
    throw e.name === 'AbortError' || e.name === 'SEM-SOM' ? e : semSom(e);
  }
}

async function capturarSomPeloArquivo(video, { arquivoSom, sinal, Contexto }) {
  if (!await prepararSomDaGravacao({ Contexto })) throw semSom();
  const contexto = contextosDeSom.get(Contexto);
  let buffer;
  try {
    buffer = await contexto.decodeAudioData(await arquivoSom.arrayBuffer());
  } catch (e) { throw semSom(e); }
  if (sinal?.aborted) throw new DOMException('cancelado', 'AbortError');
  if (!buffer.numberOfChannels || !buffer.length || contexto.state !== 'running') throw semSom();
  const destino = contexto.createMediaStreamDestination();
  let fonte = null;
  let fechado = false;
  const parar = () => {
    if (!fonte) return;
    fonte.stop();
    fonte.disconnect();
    fonte = null;
  };
  const tocar = () => {
    parar();
    if (fechado || video.paused || video.seeking || video.ended) return;
    const posicao = Math.max(0, video.currentTime);
    if (posicao >= buffer.duration) return;
    fonte = contexto.createBufferSource();
    fonte.buffer = buffer;
    fonte.connect(destino);
    fonte.start(0, posicao);
  };
  const ouvir = { play: tocar, playing: tocar, seeked: tocar, pause: parar, seeking: parar, waiting: parar, ended: parar };
  const fechar = () => {
    if (fechado) return;
    fechado = true;
    parar();
    for (const [nome, fn] of Object.entries(ouvir)) video.removeEventListener(nome, fn);
    sinal?.removeEventListener('abort', fechar);
    for (const faixa of destino.stream.getTracks()) faixa.stop();
  };
  for (const [nome, fn] of Object.entries(ouvir)) video.addEventListener(nome, fn);
  sinal?.addEventListener('abort', fechar, { once: true });
  // O vídeo continua mudo: o AAC é lido do MP4 já baixado. Isso evita a
  // restrição de autoplay ao desmutar um vídeo depois do download no iPhone.
  tocar();
  return { stream: destino.stream, faixas: destino.stream.getAudioTracks(), fechar, contexto };
}

/**
 * Captura a faixa de áudio do vídeo, esperando a faixa quando o browser a
 * publica só depois de começar a tocar. A gravação vertical usa `exigirSom`;
 * os chamadores que aceitam vídeo mudo podem deixar a opção desligada.
 */
export async function capturarSom(video, {
  esperaMs = 1000, sinal, arquivoSom, Contexto = globalThis.AudioContext || globalThis.webkitAudioContext,
} = {}) {
  if (sinal?.aborted) throw new DOMException('cancelado', 'AbortError');
  if (arquivoSom) return await capturarSomPeloArquivo(video, { arquivoSom, sinal, Contexto });
  if (!video.captureStream && !video.mozCaptureStream) {
    return await capturarSomPeloElemento(video, { esperaMs, sinal, Contexto });
  }
  let stream;
  try {
    stream = video.captureStream?.() || video.mozCaptureStream?.();
  } catch (e) {
    throw semSom(e);
  }
  const faixas = () => (stream?.getAudioTracks?.() || []).filter((f) => f.readyState !== 'ended');
  if (faixas().length) return { stream, faixas: faixas() };
  if (!stream?.addEventListener) throw semSom();

  return await new Promise((resolve, reject) => {
    let acabou = false;
    const limpar = () => {
      clearTimeout(relogio);
      stream.removeEventListener?.('addtrack', ver);
      sinal?.removeEventListener?.('abort', cancelar);
    };
    const terminar = (fn, valor) => {
      if (acabou) return;
      acabou = true;
      limpar();
      fn(valor);
    };
    const ver = () => {
      const audio = faixas();
      if (audio.length) terminar(resolve, { stream, faixas: audio });
    };
    const cancelar = () => {
      for (const faixa of stream.getTracks?.() || []) faixa.stop?.();
      terminar(reject, new DOMException('cancelado', 'AbortError'));
    };
    const relogio = setTimeout(() => {
      for (const faixa of stream.getTracks?.() || []) faixa.stop?.();
      terminar(reject, semSom());
    }, esperaMs);
    stream.addEventListener('addtrack', ver);
    sinal?.addEventListener?.('abort', cancelar, { once: true });
    ver();
  });
}

/** Quanto a gravação espera que o salto do vídeo aterre (ver `gravar`). */
export const ESPERA_PROCURA_MS = 15_000;

/**
 * Esperar que o `<video>` tenha MESMO o frame onde diz estar.
 *
 * Medido no 9:16 que ele exportou a 31/08: os primeiros 0,27 s do ficheiro
 * eram pretos e os 0,17 s seguintes mostravam o ecrã de morte — que só
 * acontece no FIM do clipe. Meio segundo de lixo à cabeça de um clipe de 22 s.
 *
 * A causa são duas, e esta função trata da segunda. Quem chama faz
 * `v.currentTime = r.tempoS` e grava a seguir, na mesma volta; o browser ainda
 * não procurou nada, e o elemento continua a segurar o último frame que
 * descodificou — o sítio onde ele estava a espreitar antes de carregar em
 * gravar. Sem esperar, esse frame velho é o primeiro do ficheiro, e o `inicio`
 * lido a seguir é a posição ERRADA: a duração do clipe conta a partir dela.
 *
 * `readyState` em falta conta como pronto de propósito: assim um `<video>` de
 * mentira nos testes não fica dois segundos à espera de um evento que ninguém
 * vai disparar. Só esperamos quando SABEMOS que ainda não está.
 */
export function noSitio(video, { esperaMs = 2000 } = {}) {
  const pronto = () => !video?.seeking && !(video?.readyState < 2);
  if (pronto() || typeof video?.addEventListener !== 'function') return Promise.resolve(pronto());
  return new Promise((ok) => {
    let fechado = false;
    const limpar = () => {
      clearTimeout(relogio);
      for (const nome of ['seeked', 'loadeddata', 'canplay']) video.removeEventListener(nome, ver);
    };
    // O tempo esgotar-se não é falha: mais vale gravar um frame duvidoso do
    // que ficar preso para sempre num vídeo que nunca dispara `seeked`.
    const acabar = (r) => { if (fechado) return; fechado = true; limpar(); ok(r); };
    function ver() { if (pronto()) acabar(true); }
    const relogio = setTimeout(() => acabar(false), esperaMs);
    for (const nome of ['seeked', 'loadeddata', 'canplay']) video.addEventListener(nome, ver);
    ver();
  });
}

/**
 * Gravar o retrato, do princípio ao fim do clipe.
 *
 * Em tempo real e sem alternativa: uma `<canvas>` só produz frames quando o
 * `<video>` os mostra, e um `<video>` só os mostra à velocidade a que toca.
 * Acelerar isto exigia descodificar à mão com WebCodecs e voltar a empacotar
 * o MP4 em JavaScript — muito código para poupar sete segundos.
 *
 * @param {HTMLVideoElement} video - já posicionado no início do clipe
 * @param {object} opcoes
 * @param {Array} opcoes.rects - enquadramentos, em pixels da fonte
 * @param {'um'|'dois'} opcoes.modo
 * @param {number} opcoes.duracaoS
 * @param {(p: {feito: number, total: number, emPausa?: boolean}) => void} [opcoes.aoProgresso]
 * @param {AbortSignal} [opcoes.sinal]
 * @param {Document} [opcoes.pagina] - quem diz se o separador está à vista
 * @param {boolean} [opcoes.exigirSom] - recusa o arquivo quando não há faixa de áudio
 * @returns {Promise<{blob: Blob, tipo: string, extensao: string, gravadoS?: number}>}
 *   `gravadoS` só quando o vídeo do canal acabou antes do fim do clipe
 */
export async function gravar(video, {
  rects, modo = 'um', divisao = DIVISAO_OMISSAO, duracaoS, aoProgresso = () => {}, sinal, formato,
  // O tamanho da tela e o que vai por cima de cada frame. Com `modo: 'inteiro'` a imagem inteira
  // enche um 16:9 (o clipe deitado com o chat por cima, ver chat-clipe.js). `porCima(ctx, feitoS)`
  // recebe quanto do clipe já passou, para pintar o que corresponde a esse instante.
  alvo = RETRATO, porCima = null,
  criarTela = () => document.createElement('canvas'),
  MR = globalThis.MediaRecorder,
  pagina = globalThis.document,
  exigirSom = false,
  arquivoSom,
  // A cadência da fonte (a da playlist da Kick). Sem ela, 30.
  fps: fpsPedido,
} = {}) {
  if (sinal?.aborted) throw new DOMException('cancelado', 'AbortError');
  let tipo = formato || await formatoQueFunciona({ MR, criarTela });
  if (!tipo) throw Object.assign(new Error('sem gravador'), { name: 'SEM-GRAVADOR' });

  const tela = criarTela();
  tela.width = alvo.largura;
  tela.height = alvo.altura;
  // Sem transparência. Com ela, quando o quadro 1 é pintado um instante antes de o gravador começar, o Chrome grava esse quadro
  // numa faixa de cor (preto = 16) e os outros em outra (preto = 0), e o arquivo só anota a primeira: o vídeo saía com contraste a mais.
  const ctx = tela.getContext('2d', { alpha: false });
  // O recorte quase nunca tem o tamanho do destino: uma webcam de 320 px de
  // largura vai para uma faixa de 1080. Com a reamostragem de omissão isso
  // sai aos degraus; `high` é bilinear com mipmaps e custa quase nada quando
  // a placa faz o trabalho.
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // O salto tem de aterrar antes de capturar o elemento. Em MSE/HLS, pedir a
  // captura antes disso pode publicar primeiro só a faixa de vídeo.
  await noSitio(video, { esperaMs: ESPERA_PROCURA_MS });
  if (sinal?.aborted) throw new DOMException('cancelado', 'AbortError');

  const fps = fpsDaFonte(fpsPedido);
  // Um frame por pincelada, pedido à mão (`requestFrame`), quando o browser sabe. Com `captureStream(fps)`
  // o Chrome atira fora o frame que chega antes de passar 1/fps desde o anterior, e o relógio de pintar
  // nunca é perfeito: medido, 240 pinceladas a 60 fps davam 184 a 229 frames no ficheiro. Com `0` só
  // sai frame quando se pede, e cada pincelada é um. Sem `requestFrame` (Safari mais velho), o `fps`.
  const manual = typeof globalThis.CanvasCaptureMediaStreamTrack?.prototype?.requestFrame === 'function';
  const fluxo = tela.captureStream(manual ? 0 : fps);
  const faixaVideo = manual ? fluxo.getVideoTracks?.()[0] : null;
  // O som vem do vídeo, quando o browser o deixa sair. Sem isto o retrato sai
  // mudo, e um clipe de Rust mudo não vale nada — o tiro É o clipe.
  let somDoVideo = null;
  let fecharSom = null;
  // As faixas de captura vivem até alguém as parar. Sem isto, cada 9:16
  // deixava uma tela de 1080x1920 e uma captura do vídeo presas na memória
  // até a página fechar, e numa montagem com quarenta kills isso acumulava.
  const soltarFaixas = () => {
    fecharSom?.();
    for (const f of fluxo.getTracks?.() || []) f.stop?.();
    for (const f of somDoVideo?.getTracks?.() || []) f.stop?.();
  };

  const gravador = new MR(fluxo, {
    mimeType: tipo, videoBitsPerSecond: bitsDoVideo(fps), audioBitsPerSecond: BITS_SOM,
  });
  const pedacos = [];
  gravador.ondataavailable = (e) => { if (e.data?.size) pedacos.push(e.data); };

  // O frame certo ANTES de medir seja o que for: `inicio` lido em cima de uma
  // procura a meio é a posição de onde ele veio, não a do início do clipe.
  let inicio = video.currentTime;
  // A conta dos frames: quantas vezes a tela foi pintada, contra quantas a duração gravada pedia.
  let desenhados = 0;
  let maiorFeitoS = 0;
  const pincelar = () => {
    // O instante lido ANTES de pintar: é o do frame que vai para a tela.
    const feitoS = Math.max(0, video.currentTime - inicio);
    if (modo === 'inteiro') desenharInteiro(ctx, video, alvo);
    else desenhar(ctx, video, rects, modo, divisao);
    porCima?.(ctx, feitoS);
    faixaVideo?.requestFrame?.();
  };
  let parar = false;
  let pincel = null;
  // Um vídeo PARADO dá uma foto, e uma foto não é um clipe.
  //
  // "Fiz meu primeiro download 9x16 e veio só a foto, não tem vídeo nem som."
  // Vinha: o relógio do vídeo não andava, cada frame pintado era o mesmo, e o
  // `feito` nunca chegava à duração — o ficheiro saía com uma imagem parada e
  // com a faixa de áudio muda que um vídeo em pausa produz.
  //
  // A causa era um `pause()` adiado a cair a meio (ver `acordarPrevia` na
  // app). Isto é o travão para a PRÓXIMA causa, seja ela qual for: se ao fim
  // de três segundos o relógio do vídeo não andou nada, isto rebenta com um
  // nome próprio em vez de entregar uma fotografia.
  //
  // "Não andou" conta-se desde a ÚLTIMA pincelada, e não desde o início. A
  // conta antiga olhava para o progresso total: passados os primeiros 0,05 s
  // ela zerava a cada volta, e um vídeo que congelasse a meio (a rede caiu, o
  // hls.js desistiu) deixava a gravação pendurada para sempre.
  let voltas = 0;
  let ultimoS = inicio;
  // Quanto ficou gravado, quando o vídeo do canal acaba antes do clipe.
  let gravadoS = null;
  const PARADO_MAX = Math.round(3 * fps);   // 3 s de pinceladas
  // Um relógio próprio, e não o ritmo a que o vídeo entrega frames.
  //
  // A primeira versão pintava dentro do `requestVideoFrameCallback`, que é a
  // maneira elegante: um frame pintado por cada frame descodificado. Medido,
  // dava 18 frames em dois segundos, e o ficheiro saía com meio segundo de
  // duração em vez de dois — porque uma tela que ninguém pinta não produz
  // frame nenhum, e o gravador não tem nada para gravar nesses buracos.
  //
  // Com um intervalo fixo a tela é pintada trinta vezes por segundo aconteça o
  // que acontecer, e a duração do ficheiro passa a ser a duração do clipe.
  const pintar = () => {
    if (parar) return;
    pincelar();
    desenhados++;
    const agora = video.currentTime;
    const feito = Math.max(0, agora - inicio);
    maiorFeitoS = Math.max(maiorFeitoS, feito);
    // O vídeo do canal acabou antes do fim do clipe: a live caiu e voltou
    // noutro VOD, ou acabou mesmo. O que ficou gravado até aqui é bom, e
    // fica; quem chamou é que diz que saiu mais curto. Sem isto, o vídeo
    // parado no fim contava como congelado, e três segundos depois o 9:16
    // inteiro ia fora com um "o vídeo não andou" que não era verdade.
    if (video.ended && feito > 0) {
      parar = true;
      clearInterval(pincel);
      gravadoS = feito;
      if (gravador.state !== 'inactive') gravador.stop();
      return;
    }
    voltas = agora > ultimoS ? 0 : voltas + 1;
    ultimoS = Math.max(ultimoS, agora);
    if (voltas > PARADO_MAX) {
      parar = true;
      clearInterval(pincel);
      if (gravador.state !== 'inactive') gravador.stop();
      paradoDemais = true;
      return;
    }
    aoProgresso({ feito, total: duracaoS });
    if (feito >= duracaoS) {
      parar = true;
      clearInterval(pincel);
      if (gravador.state !== 'inactive') gravador.stop();
    }
  };

  let paradoDemais = false;
  const acabou = new Promise((ok, falha) => {
    gravador.onstop = () => {
      tipo = gravador.mimeType || tipo;
      ok(new Blob(pedacos, { type: tipo }));
    };
    gravador.onerror = (e) => falha(e.error || new Error('gravação falhou'));
  });
  sinal?.addEventListener('abort', () => {
    parar = true;
    clearInterval(pincel);
    if (gravador.state !== 'inactive') gravador.stop();
  }, { once: true });

  // Com o separador escondido, a gravação espera por ele.
  //
  // Escondido, o Chrome corre o `setInterval` uma vez por segundo (só poupa
  // as páginas que se OUVEM, e esta toca com o volume a zero) e deixa de
  // descodificar a imagem do vídeo. Uma montagem com 9:16 deixada a correr
  // por trás do Discord saía em slides de uma imagem por segundo, ou com uma
  // imagem parada e som. Parar o vídeo e o gravador juntos, e voltar com os
  // dois quando a página volta, dá o mesmo ficheiro que se teria à vista: o
  // tempo em pausa não entra nele.
  let escondida = false;
  // Um pincel só, sempre: limpar o anterior antes de arrancar outro. O
  // separador pode esconder-se e voltar durante o `await video.play()` do
  // início, e os dois sítios que arrancam o pincel deixavam um a correr sem
  // ninguém o parar.
  //
  // O relógio acorda mais vezes do que os frames pedidos (a cada oitavo de período) e só pinta quando é
  // a vez. Um `setInterval(pintar, 1000 / 60)` seco rende bem menos de 60: no Windows os temporizadores
  // acordam de 15,6 em 15,6 ms e arredondam o 16,7 ms para cima (medido em Node: 36 pinceladas esperadas,
  // 26 feitas). Com a vez marcada à parte, a média fica nos fps pedidos mesmo com o relógio grosso.
  const periodo = 1000 / fps;
  const arrancarPincel = () => {
    clearInterval(pincel);
    let proxima = performance.now() + periodo;
    pincel = setInterval(() => {
      const agora = performance.now();
      // Uns 4% de folga: acordar um nadinha antes da vez conta, senão o relógio grosso perde-a.
      if (agora < proxima - periodo * 0.04) return;
      // Atrasada mais de meio período? Não acumula dívida: a pintura que falhou já se contou como perda.
      proxima = Math.max(proxima + periodo, agora - periodo * 0.5);
      pintar();
    }, Math.max(1, periodo / 8));
  };
  const aoMudarDeVista = () => {
    if (parar) return;
    if (pagina?.hidden && !escondida) {
      escondida = true;
      clearInterval(pincel);
      video.pause();
      if (gravador.state === 'recording') gravador.pause?.();
      aoProgresso({ feito: Math.max(0, video.currentTime - inicio), total: duracaoS, emPausa: true });
    } else if (!pagina?.hidden && escondida) {
      escondida = false;
      voltas = 0;
      ultimoS = video.currentTime;
      if (gravador.state === 'paused') gravador.resume?.();
      video.play().catch(() => {});
      arrancarPincel();
    }
  };
  pagina?.addEventListener?.('visibilitychange', aoMudarDeVista);

  let blob;
  try {
    // Pintar ANTES de `start()`, e não depois.
    //
    // A tela acabada de criar é transparente, e `captureStream` publica-a na
    // mesma: o gravador arranca, o `await` do `play()` devolve a volta ao
    // browser, e o que fica gravado nesse intervalo são frames PRETOS. Foram
    // 0,27 s medidos no ficheiro dele. Uma pincelada antes de gravar custa um
    // frame e o clipe passa a começar na imagem certa.
    pincelar();
    if (exigirSom) {
      try {
        // No Chrome a faixa de áudio de um elemento MSE pode nascer junto com a
        // primeira reprodução. A tela já foi pintada para que o primeiro frame
        // do arquivo continue sendo o certo, mesmo enquanto esperamos o som.
        await video.play?.().catch?.(() => {});
        const som = await capturarSom(video, { sinal, arquivoSom });
        somDoVideo = som.stream;
        fecharSom = som.fechar;
        for (const faixa of som.faixas) fluxo.addTrack(faixa);
        if (!(fluxo.getAudioTracks?.().length > 0)) throw semSom();
        // A confirmação do som pode avançar o vídeo. Voltar ao começo evita
        // perder o primeiro segundo do lance no arquivo exportado.
        video.pause();
        video.currentTime = inicio;
        await noSitio(video, { esperaMs: ESPERA_PROCURA_MS });
        if (sinal?.aborted) throw new DOMException('cancelado', 'AbortError');
        pincelar();
      } catch (e) {
        if (e.name === 'AbortError') throw e;
        throw e.name === 'SEM-SOM' ? e : semSom(e);
      }
    } else {
      try {
        somDoVideo = video.captureStream?.() || video.mozCaptureStream?.();
        for (const faixa of somDoVideo?.getAudioTracks?.() || []) fluxo.addTrack(faixa);
      } catch { /* vídeo mudo é permitido pelos chamadores de teste */ }
    }
    gravador.start();
    await video.play().catch(() => {});
    // Escondida enquanto o `play()` esperava: o vídeo e o gravador já estão em
    // pausa, e pintar agora punha o detector de "não andou" a contar sobre um
    // vídeo parado. O pincel arranca quando a página voltar.
    if (escondida) video.pause();
    else { pintar(); arrancarPincel(); }
    // Já escondida quando começou (a montagem chegou a este 9:16 com ele
    // noutra janela): fica logo em pausa até ele voltar.
    if (pagina?.hidden) aoMudarDeVista();
    blob = await acabou;
  } finally {
    clearInterval(pincel);
    pagina?.removeEventListener?.('visibilitychange', aoMudarDeVista);
    video.pause();
    soltarFaixas();
  }
  if (sinal?.aborted) throw new DOMException('cancelado', 'AbortError');
  if (paradoDemais) {
    throw Object.assign(new Error('o vídeo não andou'), { name: 'GRAVACAO-PARADA' });
  }
  // Zero bytes é falha, não é ficheiro. Deixar passar dava um .mp4 vazio na
  // pasta de transferências e nenhuma explicação.
  if (!blob.size) throw Object.assign(new Error('não saiu nada'), { name: 'GRAVACAO-VAZIA' });
  // `gravadoS` só vem quando saiu MAIS CURTO do que se pediu: é o número que
  // quem chamou tem de dizer, e não esconder atrás de um "pronto".
  // Frames esperados: o que ficou gravado (a duração pedida, ou o que o vídeo deu) vezes a cadência.
  const esperados = Math.round(Math.min(maiorFeitoS, duracaoS) * fps);
  const { perdaPct, engasgou } = perdaDeFrames(desenhados, esperados);
  return {
    blob, tipo, extensao: extensaoDe(tipo), ...(gravadoS != null ? { gravadoS } : {}),
    fps, desenhados, esperados, perdaPct, engasgou,
  };
}

/**
 * A divisão que um enquadramento IMPLICA, pela forma que ele tem.
 *
 * "Quando mexo no tamanho da webcam devia mexer no outro automaticamente para
 *  encaixar. Tenho que mexer em dois lugares para arrumar um."
 *
 * Tinha razão e a culpa era da proporção presa. Cada faixa do 9:16 tem uma
 * proporção que só depende da divisão — `1080 / (1920 · d)` para a de cima — e
 * eu prendia essa proporção ao redimensionar. Resultado: mexer no quadro nunca
 * podia mudar a divisão, e ele tinha de ir ao divisor à mão fazer a outra
 * metade do trabalho.
 *
 * Invertida, a conta é esta: dada a forma a que ele acabou de arrastar o
 * quadro, qual é a divisão que a torna exacta. Depois o outro quadro reforma-se
 * sozinho e o divisor anda para o sítio.
 */
export function divisaoDoQuadro(rect, i = 0) {
  if (!(rect?.largura > 0) || !(rect?.altura > 0)) return null;
  const parte = (RETRATO.largura * rect.altura) / (RETRATO.altura * rect.largura);
  return limparDivisao(i === 0 ? parte : 1 - parte);
}

/** A que distância um encaixe agarra: 1,5% da largura da fonte. */
export const ENCAIXE = 0.015;

/**
 * Encaixar um enquadramento nas linhas que importam.
 *
 * "Podia colocar as ajudas para deixar centralizado, de baixo para cima, do
 *  lado para o outro."
 *
 * São seis linhas e nem uma a mais: o meio na horizontal, o meio na vertical, e
 * as quatro bordas da fonte. Um enquadramento quase-centrado é a coisa que mais
 * se nota num vídeo vertical, e acertá-lo ao pixel com o rato é impossível.
 *
 * Devolve o rectângulo já encaixado E o nome das linhas que agarraram, porque
 * um encaixe que não se vê é um salto inexplicável.
 */
export function encaixar(rect, fonte, { forca = ENCAIXE } = {}) {
  if (!rect || !(fonte?.largura > 0)) return { rect, linhas: [] };
  const d = fonte.largura * forca;
  const linhas = [];
  let { x, y } = rect;
  const perto = (a, b) => Math.abs(a - b) <= d;

  // O meio ganha às bordas: é o que ele nomeou primeiro, e quando os dois
  // estão ao alcance é o meio que ele quer.
  if (perto(x + rect.largura / 2, fonte.largura / 2)) {
    x = (fonte.largura - rect.largura) / 2; linhas.push('centroX');
  } else if (perto(x, 0)) { x = 0; linhas.push('esquerda'); } else if (perto(x + rect.largura, fonte.largura)) {
    x = fonte.largura - rect.largura; linhas.push('direita');
  }

  if (perto(y + rect.altura / 2, fonte.altura / 2)) {
    y = (fonte.altura - rect.altura) / 2; linhas.push('centroY');
  } else if (perto(y, 0)) { y = 0; linhas.push('cima'); } else if (perto(y + rect.altura, fonte.altura)) {
    y = fonte.altura - rect.altura; linhas.push('baixo');
  }

  return { rect: { ...rect, x, y }, linhas };
}
