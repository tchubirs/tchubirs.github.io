# Receita: todas as kills de um streamer + POV de quem morreu

Estudo feito em cima do Rust Wars (OT, 31/10 e 01/11). Os números são do que foi medido aqui, não estimativa de livro.

## Ingredientes (por evento, uma vez)

1. **Lista oficial de jogadores.** No oilteam.gg (leaderboard > Players) tem os 66 nicks do jogo, time e total de kills/mortes.
   Salvo em `dados/rust-wars/jogadores.json`.
   - O total serve de meta: tchubi tem 29 kills no modo principal (Clan Wars).
   - O site não tem kill por kill nem link de live.
2. **Nick do jogo → canal.** Teste exato do nick na Twitch e na Kick, filtrando por VOD de Rust no horário do evento
   (`dados/rust-wars/canais.json`).
   - Achou 20 de 66 jogadores, com 31 VODs de Rust no horário.
   - O resto (Spartak, Energy, Lukasito…) usa outro nome na live: precisa mapear à mão uma vez, ou pela lista de
     participantes do organizador.
   - Cuidado com falso positivo: nick curto ("Turk", "gw") bate em conta de outra pessoa. O filtro "Rust + horário" resolve quase tudo.

## Passo 1: kill feed do servidor (quando o evento tem)

- O feed só aparece nos modos de evento (Clan Battles, Killhouse etc.): "[TIME] X has killed [TIME] Y".
- Fonte é qualquer participante com o chat do jogo visível, não o próprio streamer.
  - lipee_brr: sem cam, chat inteiro visível.
  - S3KOX: cam no canto de cima, chat visível.
  - O tchubi tem só a linha mais nova visível, acima da cam.
- Medido:
  - 1 quadro a cada 4 s, 1 fonte → 514 linhas lidas, 6 kills do tchubi.
  - O OCR perde linha porque o feed corre rápido.
- A melhorar: 1 quadro/s, só nas janelas de arena, juntando 2–3 fontes, e nomes corrigidos pela lista oficial (Levenshtein).

## Passo 2: lado da vítima (o principal, e já traz o POV)

Em vez de procurar a kill no POV do streamer, procura a **morte** no POV de cada inimigo que fez live:

- **Modo principal (Clan Wars):** a tela de morte do Rust mostra quem matou.
  - O `vitimas.mjs` já detecta essa tela (`medirTela`) e lê o nome (`lerNomeNoQuadro`).
  - Varre os 20 canais mapeados e fica com as mortes em que o matador casa com o alvo (Tchubi).
  - Cada achado já é kill + horário + POV da vítima, sem passo extra.
- **Clan Battles:** quem morre vira espectador. Aparece "[TIME] colega" embaixo no centro e depois a tela de respawn
  (visto no VOD do S3KOX, logo após a kill do tchubi).
  - Aqui o matador não aparece na tela da vítima, então o horário vem do feed (Passo 1) e a vítima só dá o POV.
- **Armadilhas medidas (03/11):**
  - No evento o respawn é rápido: a tela de morte dura ~1–2 s e vira o mapa.
    Um print fixo 0,5 s depois da detecção pegou o mapa em 223 de 264.
    Solução (`lib/quadro-morte.mjs`): baixar de 2,5 s antes até o fim da detecção, a 4 quadros/s, e ficar com o quadro mais vermelho.
    Medição e gravação na mesma decodificação, porque dois ffmpeg com `-ss` caíam em quadros diferentes.
  - A escala da interface muda por streamer, então a caixa do matador muda de lugar.
    O leitor acha a caixa vermelha pela cor e ainda tenta 3 recortes fixos. A tag do time pode vir minúscula ("IsNOW]").
  - No 480p o nome borra. As telas que não leem são refeitas em 720p (`refazer-quadros.mjs --qualidade 720p`).
  - "Tchubi" é procurado também em qualquer palavra do texto cru. O OCR lê "Tchubt", "Tehubi", "Tchubl".
  - Não escrever no `mortes.json` enquanto a varredura roda: ela regrava o arquivo inteiro.
    A leitura dos nomes vai em `mortes-lidas.json`.
  - Escolher o quadro com mais texto branco na faixa, não o mais vermelho: o mais vermelho era a caixa ainda vazia.
  - Ler no canal verde antes do cinza: a caixa vermelha fica escura e o texto claro, mesmo em fade.
    Leu 3 de 10 que o cinza errava.
  - Resultado: nomes lidos subiram de 41 para 270 de 470 telas (57%).
    Saíram 4 kills do tchubi já com o POV da vítima (2× snowmers, warriortsur, dilanzito), todas conferidas no print.
  - Varredura completa (13 canais, 761 mortes): 447 de 720 telas com nome (62%) depois de refazer em 720p tudo que
    o 480p não leu. Rodar o 720p sempre: deu +3 kills (zeiyoo, 2× snowmers), conferidas no print. Total: 7 pela tela de morte.
  - Canais que quase não leem no 480p (krolay 1/96, zeiyoo 1/50, klawz 0/35, ferb 0/54): interface em escala pequena.
  - O que ainda falha, numa amostra de 10: caixa vazia (quadro cedo demais), interface pequena (ferb, texto minúsculo)
    e nome com símbolo ("$K").
- **Alinhar relógios:** cada live tem atraso próprio (até ~40 s). O `vitimas.mjs` já sincroniza pelo som (passa-alta, força ≥ 6).
- **Limite:** só cobre vítima que fez live. Pra quem não fez live, não existe POV mesmo.

## Passo 3: POV do próprio streamer (reserva)

- Som do tiro/hit e marca de hit, sem nome da vítima.
- Fica pra quando o Passo 2 não cobrir: evento sem feed, ou vítima que não fez live.
- Esperado ~40–50% de acerto, com falso positivo.

## Passo 4: fala do streamer ("matei", "morto", "peguei", "triple", "doble", "hs")

- `twitch-fala-kills.mjs`: whisper.cpp CUDA (large-v3-turbo) no VOD inteiro. 10 min de live em ~26 s.
- Guarda a transcrição inteira, então dá pra mudar as palavras depois sem transcrever de novo.
- Serve pra apontar o momento, não pra confirmar a kill:
  - a fala mistura o Discord do time;
  - comenta kill passada ("matei um monte ali");
  - o whisper às vezes entra em laço ("morri, morri…" por 30 s), e esse laço tem que ser descartado.

### Separar a voz do streamer (volume, não timbre)

- A impressão de voz (ECAPA) não separa: ela ignora volume e o timbre embola com a compressão da live e o codec do Discord.
  Medido: a fala do tchubi deu de 0,27 a 0,86, e a de outro deu 0,23.
- O volume na faixa de voz (250–3500 Hz, janelas de 250 ms) separa: o streamer fica entre -18 e -24 dB, e o Discord entre -27 e -35.
  - Rótulos do dono em 14 trechos: P90 de -20,5 a -23,0 dele, contra -25,3 a -35,4 dos outros. Margem típica de ~6,5 dB.
  - O pior caso (time todo falando junto) encosta: 2,3 dB.
- Uso: mediana da frase do VAD ≥ limiar do VOD, e o limiar é calibrado por VOD (cada live tem um mix).
  O dono confirma 3 trechos uma vez por streamer.

### Quando uma kill vale (2 de 3)

Sinais: (a) feed ou tela de morte, (b) fala "matei"/variação, (c) fala marcada como do streamer pelo volume.
- Com (a) junto de outro sinal: `certa`.
- (b) + (c) sem (a): `provavel`, sem clipe automático.
- Só (b): `fala`, candidata.

Volume é desempate, não prova.

Precisão (03/11, 10 candidatas ao acaso): pelo POV do próprio streamer só dá pra confirmar no Clan Battles (linha do
feed acima da cam). No modo principal não aparece nada na tela de quem mata, então a conferência foi pela frase:
- `provavel`: 4 de 4 soam como kill na hora ("Matei um, matei um", "Matei eles em cima");
- `fala`: 1 de 6 ("matei ninguém", "matamos 176", narração de raid passado).
A marca de voz separa bem; `fala` sozinha é quase tudo ruído.

## Relógio: cuidado com o atraso de cada live

A hora de uma linha de feed lida no VOD de outro streamer não é a hora no seu VOD.
- Medido na kill do Energy: a troca de tiro no VOD do tchubi foi ~8 s antes de a linha aparecer no VOD do lipee.
- Usar o horário do feed só como "por volta de". O ponto exato vem do próprio VOD: tiros, linha acima da cam, fala.
  Ou do VOD da vítima, alinhado pelo som.

## Passo 5: o corte (lib/corte-lance.mjs)

- **Começo:** primeiro tiro da troca que termina na kill (tiros encadeados com folga ≤ 6 s), menos 2 s. Fica entre 6 e 25 s antes da kill.
- **Fim:** a reação, enquanto a fala segue sem pausa > 1,2 s. Fica entre 3 e 12 s depois da kill.
- **Sem cortar frase:** as pontas nunca caem no meio de uma frase do whisper. A ponta anda até o começo ou o fim da frase, se custar ≤ 3 s; senão vai pro outro lado.
- **Medido:** na kill do Energy, os tiros começaram a ~26 s do arquivo e a regra abriu em 23,9 s (visto nos quadros: mira no alvo a partir de 26 s).
- **Corte com reencode:** cortar com cópia de stream pula pro keyframe anterior e dessincroniza o áudio. Reencodar garante o quadro exato.

## Custo de banda (teto 3 MB/s, 1 download por vez)

- Detectar tela de morte: dá pra fazer no 160p (~1,9 MB/min). Ler o nome do matador precisa de 480p, mas só ~20 s em volta de cada morte.
- 20 canais × ~9 h × 2 dias em 160p ≈ 40 GB ≈ 4 h de download. Dá pra cortar pela metade varrendo só quem é de time inimigo e só o horário em que o alvo estava no ar.

## Rodar sem brigar com o loop ao vivo (`momentos/vigia.sh`)

Um vigia só cuida do loop ao vivo e da varredura de mortes:
- Rust aberto: o loop para.
- Live de Rust no loop: a varredura para. Ela é retomável e volta quando a live acaba.
- Termina gravando `dados/rust-wars/mortes.fim`.
- Tem trava em `dados/aovivo/vigia.pid`: uma segunda cópia sai sozinha. Já teve 4 vigias brigando, e o loop era morto a cada 20 s.

Subir (no Git Bash):

```bash
M=".../bancada-consenso/momentos"; nohup bash "$M/vigia.sh" >> "$M/dados/aovivo/vigia.log" 2>&1 &
```

## Estado

- [x] Lista oficial e mapa de canais
- [x] Feed OCR (1ª passada)
- [x] Teste do Passo 2 num canal (S3KOX, Twitch, 31/10 20:00–22:00Z):
  - O detector (`medirTela`, 160p, 2 q/s) achou 2 mortes.
  - No 480p a tela é perfeitamente legível: "MATADO POR [SK] Evade, fuzil de assalto abisal, 8,1 m" e "[VLTS] JoKeR, 30,1 m".
  - Traz matador, time, arma e distância.
  - Recall ainda não conferido: 2 mortes em 2 h parece pouco (ele tem 82 no total), então falta checar se o detector
    perde tela ou se ele estava fora do jogo.
  - Nick da tela de morte pode diferir do da leaderboard ("Evade" não está na lista oficial).
- [ ] Feed OCR denso nas janelas de arena
- [ ] Rodar o Passo 2 nos 20 canais
