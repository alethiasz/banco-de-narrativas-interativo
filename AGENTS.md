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
  components/
    ui/             # Button, Input, Textarea, Select, Badge, Spinner, Field
    ui/control.js   # classe base dos campos (fora do Field.jsx: Fast Refresh)
    AudioPlayer     # player com forma de onda real, extraída do buffer
    AudioRecorder   # MediaRecorder + upload de arquivo
    NarrativaForm   # formulário compartilhado entre criar e editar
    EmptyState / ErrorState / ProtectedRoute
  layouts/          # MainLayout: masthead + Outlet + colofão
  pages/            # uma página por rota
  lib/
    supabase.js     # client (falha explícita se faltar env)
    sections.js     # fonte única das seções do acervo
    narrativas.js   # todas as queries de narrativa
    utils.js        # cn()
supabase/
  schema.sql        # tabelas, RLS e storage
design.md           # sistema de design travado — leia antes de mexer no visual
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

1. **Ambiente de formação** (curado) — 4 eixos + 1 transversal, 13 cards, em
   `src/lib/eixos.js` e `src/lib/cards.js`. Vem do material técnico *Entre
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

## Ao adicionar um eixo ou um card

- **Eixo:** entrada em `src/lib/eixos.js` + par de tokens `--color-eixo-N` /
  `--color-eixo-N-soft` no `@theme` + entrada em `CLASSES`. As classes vão
  escritas por extenso: o Tailwind não enxerga `text-${token}`.
- **Card:** entrada em `src/lib/cards.js` com os campos do §5 do material.
  `ativo: false` despublica sem excluir.

`src/App.jsx` gera as rotas a partir das duas listas, e a Home renderiza os
índices delas. Links órfãos já foram um bug recorrente aqui; o `NotFound` existe
para pegá-los.

## Ao adicionar uma seção do acervo

Acrescente a entrada em `src/lib/sections.js`. As seções continuam roteadas, mas
saíram do menu principal quando os eixos passaram a ser o conteúdo central.

## Papéis e moderação

`perfis.papel` é `participante` ou `moderador`. No cliente, `useAuth()` expõe
`ehModerador`; no banco, a função `public.eh_moderador()` (SECURITY DEFINER) é
usada pelas policies. Rotas restritas usam `<ProtectedRoute moderador>`, que
renderiza o 404 para quem não tem o papel — não uma mensagem de acesso negado.

Promover alguém: `update perfis set papel = 'moderador' where id = '<uuid>';`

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

Toda query passa por `src/lib/narrativas.js` — as páginas não chamam o
`supabase` diretamente. **Sempre filtre por `autor_id` ao buscar as narrativas
do usuário**: a RLS também concede leitura das publicadas de terceiros, então
sem o filtro o painel mostra o acervo inteiro.
