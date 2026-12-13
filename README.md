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

O `schema.sql` pode ser rodado de novo, inteiro, a cada atualização: ele cria o
que falta e migra o que mudou sem apagar narrativas nem usuários. Na primeira vez
que rodar a versão com o painel administrativo, quem era `moderador` vira
`administrador`.

Sem essas variáveis a aplicação falha na inicialização com uma mensagem explícita.

### Domínio e confirmação de e-mail

O site responde em **https://repositoriodenarrativas.com** (constante `DOMINIO`
em [`vite.config.js`](vite.config.js)). O link do e-mail de confirmação de
cadastro volta para `https://repositoriodenarrativas.com/dashboard`, já com a
pessoa logada. Para o Supabase aceitar esse endereço, em **Authentication → URL
Configuration**:

- **Site URL:** `https://repositoriodenarrativas.com`
- **Redirect URLs:** acrescente `https://repositoriodenarrativas.com/**` (e
  `http://localhost:5173/**` para testar localmente)

Endereço fora dessa lista é ignorado, e o Supabase manda a pessoa para o Site
URL. O domínio antigo, `narrativas-eight.vercel.app`, redireciona para o novo
(`redirects` em [`vercel.json`](vercel.json)), então links de confirmação
enviados antes da troca continuam funcionando.

### Mantendo o Supabase gratuito ativo

O plano gratuito do Supabase pausa o projeto depois de alguns dias sem
atividade. Para evitar isso, a Vercel chama
[`api/manter-ativo.js`](api/manter-ativo.js) todo dia às 9h UTC (`crons` em
[`vercel.json`](vercel.json)). A função faz uma leitura mínima na tabela
`narrativas`, o que conta como atividade no banco.

- Usa as mesmas `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` já configuradas
  na Vercel. Nada novo é necessário.
- **Opcional:** crie na Vercel a variável `CRON_SECRET` (um texto aleatório
  qualquer). Com ela, só o cron da Vercel consegue chamar a função.
- Para conferir: no painel da Vercel, **Settings → Cron Jobs** lista a tarefa,
  com um botão para rodá-la na hora, e os logs mostram `"ok": true`.
- Se o projeto já estiver pausado, o cron não o reativa: restaure-o uma vez no
  painel do Supabase e, a partir daí, a rotina mantém o projeto ativo.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com HMR |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Verifica erros e padrões no código |

`api/` guarda funções serverless da Vercel (Node), fora do bundle do site. A
regra de `rewrites` do `vercel.json` exclui `/api/` de propósito: sem isso, a
rota cairia no `index.html`.

## Estrutura

```
src/
  App.jsx           Rotas da aplicação
  contexts/         AuthContext (sessão) e ConteudoContext (conteúdo editável)
  components/ui/    Primitivos de interface (Button, Input)
  components/admin/ Editor genérico do painel
  layouts/          MainLayout — navbar, conteúdo e rodapé
  pages/            Uma página por rota; pages/admin/ é o painel
  lib/              Client do Supabase, conteúdo padrão e queries
supabase/
  schema.sql        Tabelas, índices, policies de RLS e storage
```

## Funcionalidades

- Cadastro e login com Supabase Auth
- Envio de narrativas por texto e/ou áudio (gravação pelo navegador ou upload)
- Opção de publicação anônima — o nome não é sequer gravado no banco
- Rascunhos, edição e exclusão pelo painel do autor
- Fluxo de moderação: `rascunho → em revisão → publicada`
- Acervo público navegável por seção
- Painel administrativo em `/admin` (link “Administração” no topo, para quem
  tem papel):
  - **Narrativas** — aprovar, rejeitar com justificativa, tirar do acervo e
    remover de vez (com o áudio)
  - **Usuários** — mudar papel, bloquear e excluir contas
  - **Conteúdo e abas** — editar textos, eixos, cards, a aba DUA e as seções;
    criar, editar e excluir abas montadas com blocos. Toda versão salva fica no
    histórico e dá para voltar ao conteúdo original
  - **Arquivos** — enviar imagens e PDFs e copiar o link

### Papéis

| Papel | Pode |
|---|---|
| `participante` | enviar e editar as próprias narrativas |
| `moderador` | + aprovar, rejeitar e remover narrativas de qualquer pessoa |
| `administrador` | + usuários, conteúdo, abas e arquivos |

Depois do primeiro administrador, papéis se mudam pelo painel. O primeiro é
feito no SQL Editor:

```sql
update perfis set papel = 'administrador' where email = 'pessoa@exemplo.br';
```

Ninguém consegue mudar o próprio papel, nem bloquear ou excluir a própria conta
— assim o site nunca fica sem administrador.

## Privacidade

O acervo trata de dados sensíveis de estudantes com NEE. Toda tabela nova deve ter
Row Level Security habilitada antes de receber dados reais, e narrativas só ficam
públicas após moderação explícita.
