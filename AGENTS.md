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
  index.css         # @import tailwind + estilos globais
  contexts/
    auth.js         # AuthContext + useAuth (separado para não quebrar o Fast Refresh)
    AuthContext.jsx # AuthProvider
  components/
    ui/             # Button, Input, Textarea, Select, Badge, Spinner
    AudioRecorder   # MediaRecorder + upload de arquivo
    NarrativaForm   # formulário compartilhado entre criar e editar
    EmptyState / ErrorState / ProtectedRoute
  layouts/          # MainLayout: navbar + Outlet + footer
  pages/            # uma página por rota
  lib/
    supabase.js     # client (falha explícita se faltar env)
    sections.js     # fonte única das seções do acervo
    narrativas.js   # todas as queries de narrativa
    utils.js        # cn()
supabase/
  schema.sql        # tabelas, RLS e storage
```

## Convenções

- Componentes de página: `export default`. Todo o resto: named export.
- Estilização só com classes Tailwind; sem CSS modules ou styled-components.
- Paleta: `emerald` como cor primária, `stone` para neutros. Cada seção do acervo
  tem sua própria cor de destaque (ver o array `sections` em `src/pages/Home.jsx`).
- Textos de interface em português (pt-BR).
- Use o helper `cn()` de `src/lib/utils.js` para compor classes condicionais.

## Ao adicionar uma seção do acervo

Toda rota nova precisa ser declarada em `src/App.jsx` **e** ter entrada
correspondente no array `sections` de `src/pages/Home.jsx`. Links órfãos já foram
um bug recorrente aqui — o `NotFound` existe para pegá-los.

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
