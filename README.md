# Banco de Narrativas Interativo

Acervo digital de narrativas sobre inclusão e acessibilidade no ambiente
educacional — *Experiências em Movimento*.

Reúne depoimentos de estudantes com necessidades educacionais específicas (NEE),
relatos de docentes e da equipe NAPNE, análises cartográficas das falas,
dispositivos legais de inclusão e materiais didáticos adaptados.

## Stack

Vite 8 · React 19 · React Router 7 · Tailwind CSS 4 · Supabase

## Rodando localmente

Requer Node 20+.

```bash
npm install
cp .env.example .env    # preencha com as credenciais do seu projeto Supabase
npm run dev
```

A aplicação sobe em http://localhost:5173.

### Configurando o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com/dashboard).
2. Em **Settings → API**, copie a *Project URL* e a *anon public key* para o `.env`.
3. Em **SQL Editor**, execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql)
   para criar as tabelas e as policies de Row Level Security.

Sem essas variáveis a aplicação falha na inicialização com uma mensagem explícita.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com HMR |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Verifica erros e padrões no código |

## Estrutura

```
src/
  App.jsx           Rotas da aplicação
  contexts/         AuthContext — sessão do Supabase
  components/ui/    Primitivos de interface (Button, Input)
  layouts/          MainLayout — navbar, conteúdo e rodapé
  pages/            Uma página por rota
  lib/              Client do Supabase, seções e queries de narrativa
supabase/
  schema.sql        Tabelas, índices e policies de RLS
```

## Funcionalidades

- Cadastro e login com Supabase Auth
- Envio de narrativas por texto e/ou áudio (gravação pelo navegador ou upload)
- Opção de publicação anônima — o nome não é sequer gravado no banco
- Rascunhos, edição e exclusão pelo painel do autor
- Fluxo de moderação: `rascunho → em revisão → publicada`
- Acervo público navegável por seção
- Painel de moderação: aprovar, rejeitar com justificativa, e filas por status

### Tornando alguém moderador

Não há interface para isso — é uma ação deliberada, feita no SQL Editor:

```sql
update perfis set papel = 'moderador' where id = '<uuid-do-usuario>';
```

## Privacidade

O acervo trata de dados sensíveis de estudantes com NEE. Toda tabela nova deve ter
Row Level Security habilitada antes de receber dados reais, e narrativas só ficam
públicas após moderação explícita.
