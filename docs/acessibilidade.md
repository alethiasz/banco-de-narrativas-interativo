# Acessibilidade — registro de implementação e testes

Referência: *Banco de Narrativas · Orientações de implementação e validação*
(IFRS Campus Rolante, novembro de 2026). Meta: **WCAG 2.2 nível AA**.

> Este registro diz o que foi feito e testado. **Não é uma declaração de
> conformidade.** A conformidade só pode ser afirmada depois dos testes com leitor
> de tela e com pessoas que usam tecnologia assistiva (ver “Pendências”).

## O que foi implementado

### Site inteiro (guia §3)

| Item | Onde | Critério WCAG |
| --- | --- | --- |
| Título de aba próprio em cada página | `useTituloDaPagina` em todas as páginas | 2.4.2 |
| Foco e rolagem vão para o `<h1>` a cada troca de rota; com âncora, para o alvo | `MainLayout` | 2.4.3 |
| Link de salto “Ir para o conteúdo principal”, visível ao receber foco | `MainLayout` | 2.4.1 |
| `<main>` com `tabindex="-1"` para receber o foco do link de salto | `MainLayout` | 2.4.1 |
| `aria-current="page"` no item de menu da página exata, `"true"` nas subpáginas | `MainLayout` | 1.3.1 |
| Hierarquia de títulos do eixo sem salto (h1 → h2 card → h3 bloco) | `CardExpansivel` | 1.3.1 |
| Botão do card com nome acessível igual ao texto visível (sem `aria-label`) | `CardExpansivel` | 2.5.3 |
| Tema escuro opcional (botão na faixa de serviço; segue o sistema por padrão), com todos os textos ≥ 4.5:1 | `src/index.css`, `BotaoTema`, `useTema` | 1.4.3 |
| Toda a prosa de leitura em fonte sem serifa (IBM Plex Sans); serifa só em títulos e destaques | 16 componentes e páginas; regra em `design.md` § Tipografia | guia §6 |
| Link externo com destino no rótulo, idioma (`hreflang`) e “site externo” para leitor de tela | `LinkExterno` | 2.4.4 |

Já estava no sistema e foi conferido: `lang="pt-BR"`, landmarks (`header`, `nav`,
`main`, `footer`), anel de foco de 2 px sem transição, `prefers-reduced-motion`,
contraste ≥ 4.5:1 em todo token de texto (ver `design.md` § Tema), estado nunca
só por cor, rótulo acima do campo com `aria-describedby`.

### Aba “Narrativas e DUA” (guia §5)

| Componente | Como ficou |
| --- | --- |
| Item de menu | Link comum “Narrativas e DUA”, com `aria-current` |
| Quatro seções | Âncoras numa página só (`#apresentacao`, `#percursos`, `#fundamentos`, `#congresso`), sem abas dinâmicas |
| Cinco percursos | Links de verdade para `/dua/percursos/:slug`; título compreensível fora de contexto |
| Excerto | `<figure>` + `<blockquote>`; identificação acadêmica fora da citação, em `<figcaption>`; texto selecionável |
| Filtro da biblioteca | Botões com `aria-pressed` num `role="group"` rotulado; contagem anunciada em `role="status"`; o foco fica no botão |
| Diário de reflexão | `<label>` associado ao `<textarea>`; aviso de que nada é salvo (via `aria-describedby`); botão “Copiar reflexão”; confirmação e erro em `role="status"` |
| Para aprofundar | Bloco de texto, sem accordion (o conteúdo é curto) |
| Ida e volta eixo ↔ percurso | No card, o link sai do excerto correspondente; no percurso, “No eixo original” volta ao card já aberto |
| Congresso e dissertação | Estado “Em breve” (texto + cor) no lugar de arquivo inexistente |

### Painel administrativo (`/admin`)

| Componente | Como ficou |
| --- | --- |
| Áreas do painel | `<nav>` rotulado, sempre no topo, com `aria-current` na área; só aparecem as áreas do papel |
| Editor de conteúdo | Todo campo com rótulo visível e ajuda ligada por `aria-describedby`; itens longos em sanfona com `aria-expanded` |
| Erros ao salvar | Resumo em `role="alert"` recebe o foco e lista os erros como botões que levam ao campo; cada campo mostra o próprio erro; o item com erro abre sozinho |
| Mover e remover itens | Botões de ícone com nome completo (“Mover parágrafo 2 para cima”); o foco segue o item que andou; o resultado é anunciado em `role="status"` |
| Item novo | O foco vai para o primeiro campo dele |
| Imagem em aba | Texto alternativo obrigatório: sem ele, não salva e não aparece no site |
| Confirmações irreversíveis | Na própria linha, com o foco já dentro; “Cancelar” devolve o foco ao botão de origem; depois de remover, o foco vai para a lista |
| Controles repetidos por pessoa | Nome da pessoa em texto oculto (“Bloquear Participante Teste”) |

## Testes executados — 13/12/2026

Navegador embutido (Chromium), servidor de desenvolvimento e build de produção.

| # | Roteiro (guia §8) | Resultado |
| --- | --- | --- |
| 1 | Da Home à aba DUA só com teclado | ✅ Link de salto é o primeiro Tab e aparece visível; Enter leva o foco ao `<main>`. Abrir “Narrativas e DUA” leva o foco ao `<h1>`, e o título da aba muda |
| 2 | Percorrer percursos sem mouse | ✅ Página do percurso abre no topo com foco no `<h1>`; títulos h1 → h2 → h3 em ordem |
| 3 | Filtro da biblioteca | ✅ Espaço alterna o filtro, `aria-pressed` muda, a contagem (“2 referências · DUA”) atualiza no `role="status"`, o foco não se perde |
| 4 | Diário: preencher e copiar | ✅ Campo vazio: mensagem de erro e foco volta ao campo. Com texto: “Reflexão copiada…” no `role="status"` |
| 5 | Link externo | ✅ Os dois links do CAST respondem 200 (testados em 13/12/2026); rótulo diz o destino e o idioma |
| 7 | Reflow em 320 px (equivale a 400 % em 1280 px) | ✅ Nenhuma rolagem horizontal em `/`, `/dua`, dois percursos, dois eixos, `/busca`, `/login`, `/register` e 404 |
| — | Âncoras entre rotas | ✅ `/dua#percursos` e `/eixos/eixo-2#…` rolam até o alvo e põem o foco nele |
| — | Tema escuro | ✅ axe sem violações no tema escuro em 14 rotas públicas, com todos os cards abertos e um filtro ativo; e no tema claro em 6 rotas. Botão alterna por teclado, foco fica nele, a escolha sobrevive a recarregar e vence a preferência do sistema |
| — | Portão editorial em produção | ✅ Com `validado: false`, o build de produção não renderiza excerto nem créditos |
| — | Painel administrativo (Supabase local, contas de teste) | ✅ axe sem violações nas 10 telas do painel e numa aba criada por ele, nos temas claro e escuro, com a primeira sanfona aberta. Sem rolagem horizontal em 320 px. Validação: foco vai ao resumo, e o link do resumo leva ao campo. Moderador vê só “Narrativas”; “Usuários” dá 404 para ele |
| — | Auditoria automática — axe-core 4 (regras WCAG 2.0/2.1/2.2 A e AA + boas práticas) | ✅ Zero violações em `/`, `/dua`, dois percursos, os cinco eixos, `/busca`, `/login`, `/register` e 404. Antes da correção, os botões dos cards nos eixos falhavam em `label-content-name-mismatch` (2.5.3): o `aria-label` tinha só o título e o botão mostrava também chamada e código. Agora só o título fica dentro do botão |

## Pendências — precisam de gente, não de código

- [ ] **NVDA** (Windows): ler `/dua` e um percurso; conferir anúncio do filtro e
      do “Copiar reflexão” (roteiro 6).
- [ ] **VoiceOver/TalkBack** no celular, em retrato (roteiro 8).
- [ ] Zoom de texto a 200 % só na fonte (não na página) — roteiro 7.
- [ ] Auditoria com WAVE e Lighthouse, e com axe em minhas narrativas e envio
      (o painel administrativo já passou no axe).
- [ ] Leitor de tela no editor do painel: sanfonas, mover/remover itens e o
      resumo de erros.
- [ ] Teste com estudantes e profissionais que usam tecnologia assistiva.
- [ ] Validação editorial do §9 da especificação (excertos, quadros, páginas,
      referências, dados do congresso) — depois disso, marcar “Excerto aprovado
      pela coordenação” em cada percurso, no painel (Conteúdo e abas → Aba
      “Narrativas e DUA”).

## Problemas encontrados fora da aba DUA (não corrigidos)

| Página / componente | Barreira | Critério | Gravidade | Por que ficou |
| --- | --- | --- | --- | --- |
| `/narrativa/:id` | Narrativa enviada só em áudio é publicada sem transcrição; a página só avisa que ela não existe | 1.2.1 | Alta | Exige decisão de moderação (ex.: só publicar áudio com transcrição) |
| Menu e faixa de serviço | Alvos com 20–23 px de altura. Passam no 2.5.8 pela exceção de espaçamento, mas ficam abaixo dos 44 px que o `design.md` pede | 2.5.8 | Baixa | Ajuste visual do masthead |

## Modelo para registrar novos problemas (guia §9)

| Campo | Preenchimento |
| --- | --- |
| Página / URL | |
| Componente | |
| Barreira | |
| Critério relacionado | WCAG 2.2 — |
| Gravidade | Bloqueante / Alta / Média / Baixa |
| Correção e responsável | |
| Reteste | data, dispositivo, navegador, resultado |
