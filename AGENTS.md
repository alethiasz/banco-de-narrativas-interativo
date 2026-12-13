# Banco de Narrativas Interativo

Acervo digital de narrativas sobre inclusão e acessibilidade no ambiente
educacional ("Experiências em Movimento"). Reúne depoimentos de estudantes com
NEE, relatos de docentes e equipe NAPNE, análises cartográficas, dispositivos
legais e materiais didáticos adaptados.

## Stack

SPA client-side. **Não há backend próprio** — o Supabase é o backend.

- Vite 8 + React 19 (`.jsx`, sem TypeScript no app)
- React Router 7 (`BrowserRouter`, rotas declaradas em `src/App.jsx`)
- Tailwind CSS 4 — configurado via `@tailwindcss/vite`, **sem** `tailwind.config.js`;
  a config vive no `@import "tailwindcss"` em `src/index.css`
- Supabase (auth + Postgres + storage)
- lucide-react para ícones

## Estrutura

```
src/
  App.jsx           # todas as rotas (lazy-loaded)
  main.jsx          # entrypoint
  index.css         # @theme (tokens) + estilos globais + classes do sistema
  contexts/
    auth.js         # AuthContext + useAuth (separado para não quebrar o Fast Refresh)
    AuthContext.jsx # AuthProvider
    conteudo.js     # ConteudoContext + useConteudo (mesmo motivo)
    ConteudoContext.jsx # ConteudoProvider: lê a tabela `conteudo` e monta tudo
  components/
    ui/             # Button, Input, Textarea, Select, Badge, Spinner, Field
    ui/control.js   # classe base dos campos (fora do Field.jsx: Fast Refresh)
    AudioPlayer     # player com forma de onda real, extraída do buffer
    AudioRecorder   # MediaRecorder + upload de arquivo
    NarrativaForm   # formulário compartilhado entre criar e editar
    Blocos          # desenha os blocos de uma aba criada no painel
    admin/          # Editor genérico (formulário a partir do esquema) + cabeçalho
    EmptyState / ErrorState / ProtectedRoute
  layouts/          # MainLayout: masthead + Outlet + colofão
  pages/            # uma página por rota
    admin/          # painel: Início, Narrativas, Usuários, Conteúdo, Editor, Arquivos
    Pagina.jsx      # aba criada no painel, em /:slug
  lib/
    supabase.js     # client (falha explícita se faltar env)
    conteudo.js     # junta conteúdo padrão + banco; consultas (eixoPorId…)
    conteudoApi.js  # ler/salvar/restaurar a tabela `conteudo`
    esquemas.js     # o que o painel edita, coleção por coleção, e a validação
    textos.js       # padrão: textos gerais (masthead, Home, rodapé)
    eixos.js        # padrão: eixos (ícone e cor por nome)
    cards.js        # padrão: os 13 cards
    sections.js     # padrão: seções do acervo (o conjunto é fixo no banco)
    dua.js          # padrão: aba "Narrativas e DUA"
    icones.js       # nomes de ícone → componente lucide (o que o painel oferece)
    perfis.js       # perfil + administração de usuários (RPCs)
    arquivos.js     # bucket público 'arquivos'
    endereco.js     # domínio público (vite.config.js) — retorno do e-mail de confirmação
    titulo.js       # useTituloDaPagina — <title> por rota
    tema.js         # useTema — tema claro/escuro (ver index.html)
    narrativas.js   # todas as queries de narrativa
    utils.js        # cn()
api/
  manter-ativo.js   # cron diário da Vercel: impede o Supabase gratuito de pausar
supabase/
  schema.sql        # tabelas, RLS e storage
design.md           # sistema de design travado — leia antes de mexer no visual
docs/marca/         # marca (SVG), assinatura horizontal e fonte da imagem de compartilhamento
tokens.css          # export portátil dos tokens (espelha o @theme)
```

## Design

**`design.md` na raiz é o sistema travado deste app. Leia antes de mexer em
qualquer coisa visual.** Ele define gênero, paleta, tipografia, macroestrutura
por tipo de página, movimento e estados de interação.

Os tokens vivem no bloco `@theme` de `src/index.css` (não há
`tailwind.config.js`; Tailwind 4 se configura pelo CSS). O `tokens.css` da raiz é
a cópia portátil — mantenha os dois em sincronia.

**A paleta padrão do Tailwind está desligada** (`--color-*: initial`). Não existe
`stone-500` nem `emerald-600`: um utilitário assim simplesmente não gera CSS. As
cores são `paper`/`paper-2`/`paper-3`, `ink`/`ink-2`/`muted`, `rule`/`rule-2`,
`accent`, `flag` (erro) e `hold` (em revisão).

Duas regras que valem a pena repetir:

- **Nenhum par de cores abaixo de 4.5:1.** `muted` é o piso do sistema; abaixo
  dele não há token de texto. O acervo trata de acessibilidade — falhar contraste
  aqui é falhar no assunto.
- **Nenhum estado é sinalizado só por cor.** Sempre cor + rótulo escrito.

## Convenções

- Componentes de página: `export default`. Todo o resto: named export.
- Estilização só com classes Tailwind; sem CSS modules ou styled-components.
- Textos de interface em português (pt-BR), com aspas curvas, `—` e `…`.
- Use o helper `cn()` de `src/lib/utils.js` para compor classes condicionais.
- Formulário: sempre via `<Field>` (`src/components/ui/Field.jsx`), que amarra
  rótulo, `aria-describedby` e mensagem de erro com altura reservada.

## As duas metades do conteúdo

1. **Ambiente de formação** (curado) — 4 eixos + 1 transversal, 13 cards. O
   padrão está em `src/lib/eixos.js` e `src/lib/cards.js`, e o painel pode
   substituí-lo (ver "Conteúdo editável" abaixo). Vem do material técnico *Entre
   vozes, práticas e pertencimentos*, sobre os Capítulos 4 e 5 da dissertação de
   Melânia Cristina Biasus (UERGS, 2026).
2. **Acervo participativo** — narrativas enviadas pelo público, com áudio,
   moderação e RLS no Supabase.

**Antes de tocar em `src/lib/cards.js`, leia a nota ética no topo do arquivo.**
Em resumo: excerto de grupo focal é literal, os códigos de anonimização
(`GF-D01/P1`) ficam visíveis, e nenhum excerto aparece fora do card a que
pertence.

Identidade de eixo é **nome + ícone + cor, sempre juntos** — use
`<MarcaDoEixo>`, não pinte um eixo à mão.

## Conteúdo editável (painel)

Eixos, cards, aba DUA, seções, textos gerais e abas novas são **editáveis pelo
painel** (`/admin/conteudo`). Cada coleção é uma linha da tabela `conteudo`
(chave → JSON). Sem linha — ou com o banco fora do ar — vale o padrão do código.

- **Nenhuma página importa `eixos.js`, `cards.js`, `dua.js` direto para
  desenhar.** Use `useConteudo()`: ele devolve o conteúdo já montado (padrão +
  banco) e as consultas (`eixoPorId`, `cardsDoEixo`, `percursoPorSlug`…).
  Importar o padrão faria a página ignorar o que foi editado.
- Os dados são JSON puro: ícone por nome (`src/lib/icones.js`), cor de eixo por
  token (`eixo-1`…`eixo-tr`). Componentes e classes são derivados em
  `src/lib/conteudo.js`.
- **Campo novo no painel:** acrescente em `src/lib/esquemas.js` (o formulário e a
  validação saem dali) e trate a ausência dele em quem desenha — conteúdo salvo
  antes não tem o campo.
- **Cor nova de eixo:** par de tokens `--color-eixo-N` / `-soft` no `@theme` +
  entrada em `CLASSES` (`eixos.js`), escrita por extenso (o Tailwind não enxerga
  `text-${token}`) + opção em `CORES_DE_EIXO`.
- `ativo: false` (eixo, card) e `publicada: false` (aba) tiram do site sem
  apagar. Eixo despublicado leva junto os cards e o percurso dele.
- Abas criadas ficam em `/<slug>`. A rota `/:slug` vem por último em
  `App.jsx`; `SLUGS_RESERVADOS` (`conteudo.js`) impede aba com endereço de rota
  existente — ao criar uma rota de primeiro nível, acrescente-a lá.
- O histórico (`conteudo_versoes`) é preenchido por gatilho no banco; o cliente
  não grava versão.

## Aba "Narrativas e DUA" (`/dua`)

Formação docente que põe excertos da pesquisa em diálogo com o Desenho
Universal para a Aprendizagem. Conteúdo padrão em `src/lib/dua.js` (`duaPadrao`),
editável no painel (chave `dua`); página em
`src/pages/Dua.jsx` (quatro seções com âncoras: `#apresentacao`, `#percursos`,
`#fundamentos`, `#congresso`) e cada percurso em `/dua/percursos/:slug`
(`src/pages/PercursoDua.jsx`).

- **Portão editorial.** Percurso com `validado: false` mostra o excerto só em
  `npm run dev`, com a etiqueta "Em conferência editorial". No build de
  produção o excerto e os créditos somem e entra um aviso. A coordenação marca
  “Excerto aprovado pela coordenação” no painel depois da aprovação — não mude
  `validado` no código por conta própria.
- **Link contextual nos eixos.** `origem.cardId` liga o percurso ao card que tem
  o **mesmo** excerto (mesmo código de anonimização). O link "Explorar esta
  narrativa em diálogo com o DUA" aparece só sob esse excerto. Sem
  correspondência no Banco, `origem: null`.
- **Biblioteca.** Só entra `link` que foi testado. Sem URL confirmada, o item
  mostra a referência e nada mais.
- **Congresso e dissertação.** `href: null` mostra "Em breve". Não aponte para
  arquivo que ainda não existe.
- **Diário de reflexão** não salva nada, nem no servidor nem no navegador. Não
  acrescente persistência sem uma nova definição de privacidade.
- O DUA não é receita nem fundamento original da pesquisa: as aproximações são
  posteriores à investigação. Nenhuma resposta-modelo.

## Acessibilidade — o que já está montado

Meta: WCAG 2.2 AA. Detalhes, testes e pendências em
[`docs/acessibilidade.md`](docs/acessibilidade.md).

- Toda página chama `useTituloDaPagina('…')` (`src/lib/titulo.js`). Página nova
  sem isso fica com o título da anterior.
- O `MainLayout` leva foco e rolagem para o `<h1>` a cada troca de rota (ou para
  a âncora, se houver hash). Toda página precisa ter **um** `<h1>`.
- Títulos sem pular nível: no eixo, o card é `h2` e os blocos dele são `h3`.
- Link para fora do Banco: `<LinkExterno>`, com rótulo que diga o destino.
- **Tema escuro** é só troca de tokens (`html[data-tema="escuro"]` em
  `src/index.css`). Não escreva classe condicional por tema; use os tokens e
  confira o contraste dos dois temas. Na faixa `.band-ink`, texto principal é
  `text-on-band`, não `text-paper`.
- Mensagem que não aparece de outro jeito na tela (copiar, contagem de
  filtro) vai numa região `role="status"` que já existe antes da mensagem.

## Ao adicionar uma seção do acervo

Acrescente a entrada em `src/lib/sections.js` **e** o slug no `CHECK` de
`narrativas.secao` em `supabase/schema.sql` — por isso o painel não cria seção,
só renomeia. As seções continuam roteadas, mas saíram do menu principal quando
os eixos passaram a ser o conteúdo central.

## Papéis e painel

`perfis.papel` é `participante`, `moderador` (narrativas) ou `administrador`
(tudo). `perfis.ativo = false` bloqueia: a pessoa lê o site, mas não envia nada
e perde os poderes. No cliente, `useAuth()` expõe `ehModerador` (moderador ou
administrador), `ehAdmin` e `bloqueado`; no banco, `eh_moderador()`,
`eh_admin()` e `esta_ativo()` (SECURITY DEFINER) sustentam as policies.

Rotas do painel usam `<ProtectedRoute papel="moderador">` ou
`papel="administrador"`, que renderizam o 404 para quem não tem o papel — não
uma mensagem de acesso negado.

- Papel, bloqueio e exclusão de conta só por RPC (`admin_definir_papel`,
  `admin_definir_ativo`, `admin_excluir_usuario`). Um gatilho barra a mudança de
  `papel`/`ativo`/`email` por quem não é administrador — antes, qualquer pessoa
  podia se promover pela API.
- Ninguém muda o próprio papel nem bloqueia ou exclui a própria conta.
- Ação reversível (papel, bloqueio, item removido no editor antes de salvar)
  não pede confirmação; ação irreversível (remover narrativa, excluir conta,
  apagar arquivo) pede, na própria linha, e o foco vai para a confirmação.

Primeiro administrador: `update perfis set papel = 'administrador' where email = '…';`

## Função serverless

`api/manter-ativo.js` roda na Vercel uma vez por dia (`crons` em `vercel.json`)
para o Supabase gratuito não pausar o projeto. Não é código do app: não importe
nada de `src/` ali. O ESLint trata `api/**` como Node. Se mexer em `rewrites`,
mantenha `/api/` fora do redirecionamento para o `index.html`.

## Dados sensíveis

As narrativas envolvem estudantes com necessidades específicas. Qualquer tabela
nova **precisa** de Row Level Security habilitada antes de receber dados reais.
O schema fica em `supabase/schema.sql`.

## Comandos

```bash
npm run dev      # servidor de desenvolvimento (porta 5173)
npm run build    # build de produção em dist/
npm run preview  # serve o build localmente
npm run lint     # ESLint (deve passar limpo antes de commitar)
```

## Regras que o lint faz cumprir

- `react-hooks/set-state-in-effect`: nada de `setState` síncrono no corpo de um
  efeito. Para recarregar dados quando um parâmetro de rota muda, remonte o
  componente com `key` em vez de resetar o estado à mão.
- Um arquivo não deve exportar componente e não-componente junto — quebra o
  Fast Refresh. Foi por isso que `useAuth` saiu de `AuthContext.jsx`.

## Acesso a dados

Toda query passa por `src/lib/` (`narrativas.js`, `perfis.js`,
`conteudoApi.js`, `arquivos.js`) — as páginas não chamam o `supabase`
diretamente. **Sempre filtre por `autor_id` ao buscar as narrativas
do usuário**: a RLS também concede leitura das publicadas de terceiros, então
sem o filtro o painel mostra o acervo inteiro.
