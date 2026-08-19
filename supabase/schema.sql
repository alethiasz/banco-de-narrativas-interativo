-- ============================================================================
-- Banco de Narrativas Interativo — schema inicial
-- Execute no Supabase Dashboard → SQL Editor.
--
-- ATENÇÃO: este é um ponto de partida. Revise os campos e, principalmente, as
-- policies antes de receber narrativas reais — o acervo trata de dados
-- sensíveis de estudantes com necessidades educacionais específicas.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Perfis — espelha auth.users com os dados públicos do participante
-- ---------------------------------------------------------------------------
create table if not exists public.perfis (
    id          uuid primary key references auth.users (id) on delete cascade,
    nome        text not null,
    papel       text not null default 'participante'
                check (papel in ('participante', 'moderador')),
    criado_em   timestamptz not null default now()
);

alter table public.perfis enable row level security;

create policy "perfis visíveis para autenticados"
    on public.perfis for select
    to authenticated
    using (true);

create policy "usuário edita o próprio perfil"
    on public.perfis for update
    to authenticated
    using (auth.uid() = id)
    with check (auth.uid() = id);

-- Cria o perfil automaticamente no signup, lendo o `name` enviado
-- em options.data por src/pages/Register.jsx
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
    insert into public.perfis (id, nome)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
    );
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Narrativas — o acervo em si
-- ---------------------------------------------------------------------------
create table if not exists public.narrativas (
    id           uuid primary key default gen_random_uuid(),
    autor_id     uuid not null references public.perfis (id) on delete cascade,

    -- deve casar com os `path` de src/lib/sections.js (sem a barra inicial)
    secao        text not null check (secao in (
                     'narrativas-de-si',
                     'narrativas-sobre-si',
                     'cartografias',
                     'dispositivos',
                     'materiais'
                 )),

    titulo       text not null,
    conteudo     text,
    audio_path   text,                    -- caminho no bucket 'narrativas'

    -- Anonimato real: quando `anonima` é true, `autor_nome` fica NULL, de modo
    -- que o nome não trafega nem para quem consulta a API diretamente.
    -- Desnormalizado de propósito: `perfis` não é legível por visitantes, e a
    -- autoria fica congelada no momento do envio.
    anonima      boolean not null default false,
    autor_nome   text,

    status       text not null default 'rascunho'
                 check (status in ('rascunho', 'em_revisao', 'publicada', 'rejeitada')),

    -- Preenchida pelo moderador ao rejeitar, para o autor saber o que ajustar.
    nota_moderacao text,

    criado_em    timestamptz not null default now(),
    atualizado_em timestamptz not null default now()
);

create index if not exists narrativas_secao_status_idx
    on public.narrativas (secao, status);
create index if not exists narrativas_autor_idx
    on public.narrativas (autor_id);

alter table public.narrativas enable row level security;

-- SECURITY DEFINER para ler `perfis` sem reavaliar a RLS de perfis a cada linha
-- checada, e STABLE para o Postgres poder chamar uma vez por query em vez de
-- uma vez por registro.
create or replace function public.eh_moderador()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
    select exists (
        select 1 from public.perfis
        where id = (select auth.uid()) and papel = 'moderador'
    );
$$;

-- Leitura pública: apenas o que passou pela moderação
create policy "narrativas publicadas são públicas"
    on public.narrativas for select
    to anon, authenticated
    using (status = 'publicada');

-- O autor sempre enxerga as próprias, em qualquer status
create policy "autor lê as próprias narrativas"
    on public.narrativas for select
    to authenticated
    using (auth.uid() = autor_id);

create policy "autor cria as próprias narrativas"
    on public.narrativas for insert
    to authenticated
    with check (auth.uid() = autor_id);

-- Edição só enquanto não foi publicada
create policy "autor edita as próprias narrativas"
    on public.narrativas for update
    to authenticated
    using (auth.uid() = autor_id and status in ('rascunho', 'rejeitada'))
    with check (auth.uid() = autor_id);

create policy "autor apaga as próprias narrativas"
    on public.narrativas for delete
    to authenticated
    using (auth.uid() = autor_id and status = 'rascunho');

-- Moderadores enxergam e revisam tudo
create policy "moderador gerencia todas as narrativas"
    on public.narrativas for all
    to authenticated
    using (public.eh_moderador())
    with check (public.eh_moderador());

-- Mantém atualizado_em em dia
create or replace function public.touch_atualizado_em()
returns trigger
language plpgsql
as $$
begin
    new.atualizado_em = now();
    return new;
end;
$$;

drop trigger if exists narrativas_touch on public.narrativas;
create trigger narrativas_touch
    before update on public.narrativas
    for each row execute function public.touch_atualizado_em();

-- ---------------------------------------------------------------------------
-- Storage — áudios de "Envie sua Voz"
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('narrativas', 'narrativas', false)
on conflict (id) do nothing;

-- Cada usuário só acessa a própria pasta: narrativas/<user_id>/arquivo.webm
create policy "autor envia o próprio áudio"
    on storage.objects for insert
    to authenticated
    with check (
        bucket_id = 'narrativas'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

create policy "autor lê o próprio áudio"
    on storage.objects for select
    to authenticated
    using (
        bucket_id = 'narrativas'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

-- Sem isto o moderador não consegue ouvir o áudio que precisa avaliar.
create policy "moderador lê qualquer áudio"
    on storage.objects for select
    to authenticated
    using (bucket_id = 'narrativas' and public.eh_moderador());

-- ---------------------------------------------------------------------------
-- Rodando de novo sobre um banco que já tinha a versão anterior deste arquivo?
-- Estas linhas são idempotentes e cobrem as colunas adicionadas depois.
-- ---------------------------------------------------------------------------
alter table public.narrativas add column if not exists autor_nome text;
alter table public.narrativas add column if not exists nota_moderacao text;
