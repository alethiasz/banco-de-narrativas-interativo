# Design — Banco de Narrativas Interativo

Sistema de design travado deste app. **Toda página lê este arquivo antes de
emitir código.** Não regenere por página — estenda ou emende aqui quando o
sistema precisar crescer.

O acervo publica depoimentos de estudantes com necessidades educacionais
específicas. Acessibilidade não é um requisito externo aqui, é o assunto: nenhum
par de cores abaixo de WCAG AA entra no sistema, e nenhum estado depende só de
cor.

## Gênero

`editorial`. O acervo é um corpo de textos e vozes, não um produto. Voz
tipográfica: serifa romana nos títulos, sem serifa na leitura, fios capilares,
respiro generoso, um acento só. Sem vidro fosco, sem gradiente, sem card com sombra.

## Rota de tema

`custom (tuned)` — vibe: *arquivo institucional, papel quente, escuta*.

Neutros puxados para o hue **95** (pergaminho quente); acento no hue **155**
(verde institucional, herdando o `emerald` da versão anterior). A combinação
papel-quente + acento-verde é deliberada: é a paleta de prensa universitária,
não um deslize de temperatura.

## Conteúdo — duas metades

O site carrega duas coisas distintas, e a diferença importa para toda decisão de
design:

1. **Ambiente de formação** (curado) — 4 eixos + 1 tema transversal, 13 cards
   extraídos dos Capítulos 4 e 5 da dissertação de Melânia Cristina Biasus.
   Conteúdo estático em `src/lib/cards.js`, especificado pelo material técnico
   *Entre vozes, práticas e pertencimentos*.
2. **Acervo participativo** — narrativas enviadas por quem visita, com áudio,
   moderação e RLS no Supabase.

**Regras que vêm da nota ética (§8 do material técnico):**

- Excerto de grupo focal é **literal**. Não reescreva, não resuma, não corte.
- Os códigos de anonimização (`GF-D01/P1`) ficam **visíveis** na interface.
- Nenhum excerto aparece fora do card a que pertence. Um trecho solto em tipo
  grande numa home é exatamente o "estudo de caso individualizante" que o §8
  proíbe — foi por isso que a faixa escura da Home carrega o fechamento
  editorial do §9, e não um depoimento.
- E4-C02 leva aviso editorial obrigatório antes do excerto.

**Identidade de eixo — §7:** nome + ícone + cor, **sempre os três juntos**. O
componente `MarcaDoEixo` existe para tornar isso difícil de violar: se você está
pintando um eixo, está usando ele, e o nome vem no pacote. As cinco cores estão
em L≈45% (~6:1 sobre o papel) e nunca identificam sozinhas.

## Famílias de macroestrutura

Três famílias. Páginas dentro de uma família compartilham a forma; variam só nos
arquétipos de componente.

- **Descoberta — `Ecosystem Index`** · Home.
  Quatro superfícies empilhadas, cada uma numa faixa de superfície própria:
  declaração em escala de display · o que chegou por último · uma voz em
  destaque sobre tinta · o índice do acervo · o convite. O arquétipo existe para
  plataformas cujo valor está no acervo emergindo, não numa lista de recursos.
  Index-First foi a escolha errada aqui: o próprio arquétipo diz "evite para
  páginas que precisam convencer", e a Home precisa dar vontade de ler **e** de
  contribuir.
- **Índice — `Index-First`** · eixos, busca, seções do acervo, Minhas
  Narrativas, Painel, e as telas do painel administrativo (`/admin`,
  Narrativas, Usuários, Conteúdo, Arquivos).
  A página *é* uma lista. Sem hero — o masthead já carrega o tipo grande.
  Numeral em escala de display empilhado **acima** do título (nunca ao lado:
  rótulo-à-esquerda com heading-à-direita é o tell editorial-templado), depois
  linhas separadas por fio capilar.
- **Documento — `Long Document`** · narrativa, envio, edição, entrar, cadastrar,
  404, configuração, **Narrativas e DUA** (`/dua`) e seus percursos.
  A página `/dua` é um documento com um índice no meio: as quatro seções são
  âncoras (nunca abas dinâmicas), o título de cada seção é o versalete sobre fio
  de tinta, e os percursos são linhas de índice com numeral em escala de
  display. A faixa `band-paper-2` dela é o destaque da dissertação de origem.
  Coluna única, medida de 62–66 ch, entrelinha 1.65. Os títulos de seção emergem
  do fluxo. O espaço em branco é o divisor. Nada de card em volta do formulário.

**Nav** · `N6` masthead de jornal — linha de cabeçalho em versalete mono, nome
centralizado em Newsreader, fio duplo abaixo, linha de navegação inline.
**Rodapé** · `Ft4` colofão denso — um bloco em mono dizendo o que o acervo é e
com o que foi composto. Não há sitemap de quatro colunas porque não há quatro
colunas de destino.

## Tema

```
--color-paper       oklch(96.5% 0.010  95)   pergaminho
--color-paper-2     oklch(93.5% 0.013  95)   um degrau: hover, poços
--color-paper-3     oklch(90%   0.015  95)   dois degraus: pressionado
--color-ink         oklch(21%   0.014  95)   11.8:1 sobre papel
--color-ink-2       oklch(38%   0.013  95)    6.4:1
--color-muted       oklch(52%   0.011  95)    5.1:1  ← piso do sistema
--color-rule        oklch(78%   0.012  95)   fio capilar
--color-rule-2      oklch(85%   0.011  95)   fio secundário
--color-accent      oklch(43%   0.120 155)    7.5:1
--color-accent-soft oklch(93%   0.030 155)   lavagem, só como fundo de faixa
--color-accent-ink  oklch(97%   0.010  95)   texto sobre preenchimento de acento
--color-focus       oklch(48%   0.160 155)   anel de foco, nunca animado
--color-flag        oklch(46%   0.170  27)   erro / rejeitada
--color-flag-soft   oklch(94%   0.030  27)
--color-hold        oklch(45%   0.110  75)   em revisão
--color-hold-soft   oklch(93%   0.035  75)
```

**Contrato de contraste.** Nenhum texto usa cor com menos de 4.5:1 sobre a
superfície em que assenta. `--color-muted` é o piso — abaixo dele não existe
token de texto. Estado nunca é sinalizado só por cor: sempre cor + rótulo, ou
cor + glifo.

O acento ocupa ≤ 3% de qualquer viewport. Ele é grifo, não bloco: link, anel de
foco, sublinhado, o fio sob o item de nav ativo. Não preenche seções.

## Tipografia

Três famílias — o teto.

- **Display:** `Newsreader` 400/500/600, romano. Masthead, títulos, nomes de
  item em lista (card, eixo, percurso, narrativa), citação em destaque em tamanho
  de display (`text-xl` para cima), capitular, numerais de índice e a pergunta
  de abertura em `text-lg`. **Nunca itálico em título** — ênfase vai por peso
  ou acento.
- **Corpo e interface:** `IBM Plex Sans` 400/500/600 — **toda a prosa de
  leitura** (corpo das narrativas, excertos, análises, linhas finas, campo de
  relato) e também rótulos, botões, formulários e nav. É o padrão herdado do
  `body`: prosa não leva classe de família nenhuma.

  Até dezembro de 2026 a prosa longa era em Newsreader. Mudou por pedido do
  guia de acessibilidade do projeto (§6: “preferir fonte sem serifa para corpo
  do texto”). Regra prática: se o texto é para ser **lido** em parágrafo, é sem
  serifa; se é para ser **reconhecido** como título ou destaque, é serifa. Um
  excerto de grupo focal é leitura, inclusive no percurso DUA.
- **Outlier:** `JetBrains Mono` 400/500 — datas, timecodes, numerais de seção,
  contagens. Um papel só: *metadado e algarismo*. `tabular-nums` sempre.

Escala 1.25 (terça maior) a partir de 17 px de corpo — leitura confortável é o
padrão, não uma concessão. Display travado em `clamp(2.25rem, 4vw + 1rem,
3.75rem)`: o teto de 60 px é deliberado; títulos de depoimento não são pôsteres.

Medida de 62–66 ch em prosa. Entrelinha 1.65 no corpo, 1.15 no display.
Aspas curvas, travessão `—`, reticências `…`.

## Espaçamento

Escala de 4 pt. Ritmo de seção via `--space-section` (variável por página, não
uniforme). Páginas usam tokens nomeados; nunca valor cru.

## Faixas de superfície

O acento está limitado a 3% da tela, então a profundidade vem da **superfície**,
não da cor. As seções alternam entre três faixas:

| Faixa | Fundo | Texto | Uso |
| --- | --- | --- | --- |
| padrão | `paper` | `ink` | o corpo da página |
| `.band-paper-2` | `paper-2` | `ink` | uma superfície de descoberta por página |
| `.band-ink` | `band` | `on-band` | **uma só por página** — o momento visual |

**Toda regra que troca o fundo declara também a cor do texto.** Confiar em
herança é como nasce texto-tinta-sobre-tinta.

`band`/`on-band` valem `ink`/`paper` no tema claro. No tema escuro a faixa
**não** inverte para clara: fica mais funda que o papel (L 14%), e o texto
principal nela é `text-on-band`, nunca `text-paper` — no escuro, `paper` é o
fundo.

Dentro da faixa escura os papéis se invertem e os tokens mudam: `--color-dim`
(7.1:1) para texto secundário, `--color-accent-bright` (7.0:1) para link,
`--color-focus-bright` para o anel de foco. O acento normal de 43% cai para
3.5:1 contra a tinta e não pode ser usado lá.

Esses tokens vão **escritos no elemento**, não por override de descendente: a
camada `utilities` do Tailwind vem depois de `components`, e ordem de camada
vence especificidade — `.band-ink .text-muted` perderia para `.text-muted`.

## Tema escuro

Alternado pelo botão “Modo escuro”/“Modo claro” na faixa de serviço do
masthead. O tema é o atributo `data-tema` no `<html>`; o CSS troca os valores
de todos os tokens de cor em `html[data-tema="escuro"]` (src/index.css). Nenhum
componente sabe qual tema está ativo, e nenhum deveria saber: **não use classe
condicional por tema** — se uma cor não funciona no escuro, o token está
errado, não o componente.

- Papéis iguais nos dois temas: `paper` é sempre fundo, `ink` sempre texto,
  `muted` sempre o piso.
- Neutros no mesmo hue 95 (papel quente escurecido, não cinza frio). Acento e
  eixos sobem para L≈76%, com o croma um pouco menor, para não vibrar no fundo
  escuro.
- Preenchimento sólido (`bg-ink text-paper`) vira claro com texto escuro — o
  botão primário continua sendo o elemento de maior contraste da tela.
- `color-scheme: dark` para barra de rolagem e controles nativos.

Escolha inicial: a salva no `localStorage` (`tema`); sem ela, a do sistema
(`prefers-color-scheme`), acompanhando mudanças com a página aberta. Um script
inline no `<head>` do index.html aplica o tema antes da primeira pintura, para
não piscar — ele e `src/lib/tema.js` precisam concordar.

```
                      escuro                        contraste
--color-paper         oklch(19% 0.012  95)
--color-paper-2       oklch(23% 0.013  95)
--color-paper-3       oklch(27% 0.014  95)
--color-ink           oklch(93% 0.010  95)          15.0:1 sobre papel
--color-ink-2         oklch(82% 0.011  95)          10.6:1
--color-muted         oklch(71% 0.011  95)           7.2:1 (5.9 sobre paper-3)
--color-rule          oklch(42% 0.012  95)
--color-rule-2        oklch(33% 0.011  95)
--color-accent        oklch(76% 0.130 155)           9.1:1
--color-accent-soft   oklch(30% 0.040 155)
--color-focus         oklch(78% 0.150 155)
--color-band          oklch(14% 0.010  95)          faixa escura
--color-flag          oklch(74% 0.140  27)           7.6:1
--color-hold          oklch(79% 0.120  75)           9.4:1
--color-eixo-1…tr     L 76–78%                       8.2–9.1:1; 6.1–6.6 sobre -soft
```

Medido com WCAG 2.x sobre `paper`, `paper-2` e `paper-3`; nenhum texto abaixo
de 4.5:1. Os números completos estão no comentário do bloco em src/index.css.

## Movimento

**Uma entrada orquestrada na carga, e mais nada.** Depois que a página assenta,
ela fica parada: não existe revelação ao scroll em lugar nenhum.

- **Entrada** — `.reveal` escalonado por `--i` (índice de DOM), 60 ms por passo,
  **teto de 500 ms** no total. `.reveal-rule` desenha o fio da esquerda.
- **Sublinhado que cresce** — `.grow-underline`, `transform: scaleX` a partir da
  esquerda. Um sinal por elemento: o hover da linha de índice é este e nada
  mais. Sem lift, sem sombra, sem escala.
- **Numeral que vira acento** — `.numeral-display` no hover da mesma linha.
  Conta como parte do mesmo sinal, não como um segundo.

Três primitivas. O teto é três; não acrescente uma quarta.

Feedback funcional, que não conta como primitiva: press de botão
(`translateY(1px)`, 100 ms), foco **instantâneo e nunca transicionado**,
progresso de áudio, spinner.

Curvas: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)` ·
`--ease-in: cubic-bezier(0.7, 0, 0.84, 0)`. Nada de overshoot em estado de UI.

**Banido, mesmo que peçam "mais efeito":** parallax e animação presa ao scroll
(gatilho vestibular), carrossel com autoavanço (WCAG 2.2.2), fade-up em toda
seção (a página nunca assenta), `transition-all`, `hover:scale`.

Sob `prefers-reduced-motion: reduce` o movimento espacial some por completo —
fica só opacidade, os deslocamentos e os atrasos de escalonamento vão a zero, e
toda transição cai para ≤ 150 ms.

## Marca

Duas aspas de abertura — as vozes do acervo — sobre um quadrado de tinta, com
o fio de acento embaixo: o mesmo grifo que marca o item ativo da nav. Desenhada
só com formas, sem fonte, para continuar nítida a 16 px.

- Arquivo-fonte: `docs/marca/marca.svg` (cópia servida em `public/favicon.svg`).
  Cores fixas: tinta `#1a1811`, papel `#f5f3ec`, fio no acento do tema escuro
  `#65c98c` (o acento claro some sobre a tinta).
- No masthead ela vem antes do nome, decorativa (`alt=""`): o nome escrito é o
  texto do link. No tema escuro o quadrado se funde ao papel e ficam as aspas
  e o fio — é o esperado, não ajuste.
- `docs/marca/logo-horizontal.png` é a assinatura (marca + nome) para
  documentos e slides.
- A imagem de compartilhamento (`public/og.png`, 1200×630) é o masthead em
  cartaz: marca, versalete mono, nome em Newsreader, fio duplo. A fonte é
  `docs/marca/og.html`; para regerar:
  `google-chrome --headless=new --hide-scrollbars --virtual-time-budget=8000
  --window-size=1200,630 --screenshot=public/og.png file://$PWD/docs/marca/og.html`.

## Ornamento tipográfico

O que o gênero editorial permite, e este projeto usa:

- **Capitular** (`.dropcap`) — só no primeiro parágrafo de uma narrativa, e só
  quando o parágrafo passa de 120 caracteres, para ela não ficar órfã.
- **Faixa de destaque** (`.mark-band`) — gradiente atrás da altura-x
  (38%–92%), nunca na linha de base, onde leria como sublinhado gordo.
- **Fio duplo** (`.rule-double`) — fecha o masthead e abre o bloco de convite.
- **Numeral em escala de display** — âncora visual da linha de índice. O
  ornamento vem do **tamanho**, não de baixar a cor: em `--color-rule` (1.8:1)
  o numeral fica invisível e não valeria a pena existir.

## Accordion (card expansível)

O gatilho é um `<button>` com `aria-expanded` e `aria-controls`, **não um
`<details>`** — o §7 do material pede que o estado seja informado
programaticamente, e o `<details>` comunica isso por outro caminho.

- O painel usa o atributo `hidden`: some da ordem de foco e da árvore de
  acessibilidade quando fechado.
- O botão contém **só o título** (mais ícone e chevron decorativos), sem
  `aria-label`: o nome acessível é o texto visível, como pede a WCAG 2.5.3. A
  chamada e o código ficam fora do botão, logo abaixo, alinhados ao título. Um
  `aria-label` com só o título, por cima de um botão que mostrava também chamada
  e código, era reprovado pelo axe (`label-content-name-mismatch`).
- **Sem animação de altura.** Nestes volumes de texto, animar altura dá salto de
  layout e não comunica nada.
- O `slug` de cada card é endereçável por hash (`/eixos/eixo-2#estudante-bem-sucedido`),
  para dar para levar um card específico a uma formação.

## Painel administrativo

Quem administra não é designer nem programador: o painel troca liberdade por
previsibilidade.

- **Uma navegação de áreas** sob o masthead, sempre no mesmo lugar, com o fio de
  acento na área corrente. Cada área só aparece para quem tem o papel.
- **O editor de conteúdo é um Long Document de formulário**: rótulo acima,
  ajuda abaixo com altura reservada, itens longos em sanfona (o título do item
  é o botão, como no card). O formulário nasce do esquema em
  `src/lib/esquemas.js` — nada de tela desenhada à mão por coleção.
- **Barra de ações presa ao pé** (`sticky`, fio de tinta acima): o estado
  ("Há alterações não salvas") e os dois botões — `Descartar alterações`
  (silencioso) e `Salvar` (o único sólido da tela).
- **Blocos de aba** têm um só jeito de aparecer, no padrão Long Document:
  o administrador escolhe o que dizer, não a cor ou a fonte. Imagem sem texto
  alternativo não salva e não aparece.
- **Confirmação na linha**, não em modal: a caixa `flag-soft` toma o lugar dos
  botões, com o verbo irreversível escrito (`Remover de vez`, `Excluir de vez`)
  e o foco já dentro dela.

## Navegação entre rotas

O SPA não herda do navegador o que uma página nova faz sozinha, então o layout
repõe isso:

- `<title>` por página (`useTituloDaPagina`), no formato
  `Título da página · Banco de Narrativas`.
- Na troca de rota, rolagem ao topo e foco no `<h1>` (`tabindex="-1"`). Com hash,
  foco no alvo da âncora. O anel de foco que aparece no `<h1>` quando a
  navegação veio do teclado é intencional: mostra onde o teclado está.
- O item de nav ativo leva `aria-current="page"` na página exata e
  `aria-current="true"` nas subpáginas (um percurso acende "Narrativas e DUA").
- Link de salto: "Ir para o conteúdo principal", primeiro item da ordem de
  tabulação, visível ao receber foco.

## Estados de interação

Todo elemento interativo entrega os oito estados: repouso · hover · `:focus-visible`
· pressionado · desabilitado · carregando · erro · sucesso.

- Anel de foco: 2 px `--color-focus`, offset 2 px, ≥ 3:1, aparece instantaneamente.
- Alvo de toque ≥ 44 px.
- Campo de formulário: **espessura de borda constante em todos os estados**. O
  estado vai para `background`, `outline` e texto auxiliar — nunca para
  `border-width`, que desloca o layout.
- Rótulo sempre acima do campo, visível. Placeholder mostra formato, não instrução.
- Texto auxiliar com altura reservada (`min-height: 1lh`) para o erro não empurrar
  a página.

## Voz da interação

- **Sucesso é silencioso.** Se o usuário vê o resultado, não há confirmação.
- **Otimismo com desfazer** em vez de diálogo de confirmação, onde a ação é
  reversível. Apagar narrativa continua com confirmação — é irreversível.
- Erro em três tempos: o que quebrou, por quê, o que fazer.
- Rótulo de botão é o verbo da ação. `Salvar rascunho`, não `Enviar`.

## Voz de CTA

- **Primário:** preenchimento `--color-ink`, texto `--color-paper`, raio 2 px.
  Retangular, não pílula. Um por tela.
- **Secundário:** fio de 1 px em `--color-rule`, texto `--color-ink`, fundo transparente.
- **Terciário:** link tipográfico — sublinhado com `text-underline-offset`,
  espessa no hover. Sem caixa.

Rótulo de afordância **nunca quebra em duas linhas** (`white-space: nowrap`);
quando a linha não cabe, colapsa a linha, não o rótulo.

## Áudio

O áudio é o formato principal do acervo, não um anexo.

O player é próprio: forma de onda **extraída do buffer decodificado**, timecode
em mono `tabular-nums`, scrub por clique e por teclado (setas ± 5 s, `Home`,
`End`, espaço). Se `decodeAudioData` falhar, degrada para uma trilha de
progresso — **nunca desenha barras aleatórias**. Uma waveform inventada mente
sobre o conteúdo do mesmo jeito que uma métrica inventada.

## Permissões por página

- **Home** pode usar as três faixas de superfície e a entrada escalonada.
- Páginas de índice e de documento: uma faixa de destaque no máximo, sem
  `.band-ink`. Sem ilustração, sem fundo decorativo.
- **Nenhuma página inventa conteúdo.** Contagem vem de query real; enquanto
  carrega, o espaço fica vazio, nunca com um número de placeholder. A citação em
  destaque da Home é um trecho literal da narrativa publicada mais recente, com
  autoria e link para o texto completo — sem narrativa publicada, a faixa
  inteira não existe. Não há depoimento de exemplo em lugar nenhum.

## O que toda página compartilha

- O masthead e o colofão.
- As três famílias tipográficas e seus papéis.
- O acento e seu limite de 3%.
- A voz de CTA e o raio de 2 px.
- O fio capilar como divisor — nunca borda de card.

## O que pode variar

- A macroestrutura, dentro da família permitida para o tipo da página.
- O ritmo vertical (`--space-section`) por página.
- A presença do bloco de ação de fechamento.

## Exports

### tokens.css

Ver [`tokens.css`](tokens.css) na raiz — bloco `:root` portátil com todos os
tokens. O app consome os mesmos valores via `@theme` em
[`src/index.css`](src/index.css); os dois arquivos devem ser mantidos em sincronia.

### Tailwind v4 `@theme`

Fonte de verdade em execução: o bloco `@theme` em `src/index.css`. Não existe
`tailwind.config.js` neste projeto — Tailwind 4 é configurado pelo CSS.
