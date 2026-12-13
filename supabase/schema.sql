-- ============================================================================
-- Banco de Narrativas Interativo — schema completo
-- Execute no Supabase Dashboard → SQL Editor.
--
-- Este arquivo é IDEMPOTENTE: pode ser rodado de novo, inteiro, sobre um banco
-- que já tem dados. Ele cria o que falta, recria funções e policies e migra o
-- que mudou de uma versão para outra. Nada aqui apaga narrativa ou usuário.
--
-- Papéis (perfis.papel):
--   participante   envia e edita as próprias narrativas
--   moderador      + aprova, rejeita e remove narrativas de qualquer pessoa
--   administrador  + gerencia usuários, edita todo o conteúdo do site, abas e
--                    arquivos
--
-- Promover alguém pela primeira vez (depois, use o painel em /admin/usuarios):
--   update public.perfis set papel = 'administrador' where email = 'x@y.z';
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Perfis — espelha auth.users com os dados do participante
-- ---------------------------------------------------------------------------
create table if not exists public.perfis (
    id          uuid primary key references auth.users (id) on delete cascade,
    nome        text not null,
    papel       text not null default 'participante',
    criado_em   timestamptz not null default now()
);

-- v2: e-mail (só administradores leem) e conta ativa/bloqueada.
alter table public.perfis add column if not exists email text;
alter table public.perfis add column if not exists ativo boolean not null default true;

-- v2: terceiro papel. O CHECK antigo só aceitava participante e moderador.
alter table public.perfis drop constraint if exists perfis_papel_check;
alter table public.perfis add constraint perfis_papel_check
    check (papel in ('participante', 'moderador', 'administrador'));

-- v2, migração única: quem era moderador (o único papel com poder) vira
-- administrador. Só roda enquanto não existe nenhum administrador — rodar o
-- arquivo de novo não rebaixa nem promove ninguém.
update public.perfis set papel = 'administrador'
where papel = 'moderador'
  and not exists (select 1 from public.perfis where papel = 'administrador');

-- Preenche o e-mail de quem se cadastrou antes da v2.
update public.perfis p set email = u.email
from auth.users u
where u.id = p.id and p.email is distinct from u.email;

alter table public.perfis enable row level security;

-- ---------------------------------------------------------------------------
-- Funções de papel
--
-- SECURITY DEFINER para ler `perfis` sem reavaliar a RLS de perfis a cada linha
-- checada, e STABLE para o Postgres chamar uma vez por query.
-- ---------------------------------------------------------------------------
create or replace function public.papel_atual()
returns text
language sql
stable
security definer set search_path = ''
as $$
    select papel from public.perfis
    where id = (select auth.uid()) and ativo;
$$;

-- Moderar narrativas: moderador OU administrador.
create or replace function public.eh_moderador()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
    select coalesce(public.papel_atual() in ('moderador', 'administrador'), false);
$$;

create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
    select coalesce(public.papel_atual() = 'administrador', false);
$$;

-- Conta não bloqueada. Bloqueado continua lendo o site, mas não envia nada.
create or replace function public.esta_ativo()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
    select coalesce(
        (select ativo from public.perfis where id = (select auth.uid())),
        false
    );
$$;

-- ---------------------------------------------------------------------------
-- Policies de perfis
--
-- CORREÇÃO v2: a policy antiga deixava qualquer pessoa logada atualizar a
-- própria linha inteira — inclusive `papel`. Qualquer participante conseguia se
-- promover a moderador pela API. Agora o trigger abaixo barra mudança de
-- papel, ativo e e-mail por quem não é administrador.
-- ---------------------------------------------------------------------------
drop policy if exists "perfis visíveis para autenticados" on public.perfis;
drop policy if exists "usuário lê o próprio perfil; admin lê todos" on public.perfis;
create policy "usuário lê o próprio perfil; admin lê todos"
    on public.perfis for select
    to authenticated
    using (auth.uid() = id or public.eh_admin());

drop policy if exists "usuário edita o próprio perfil" on public.perfis;
create policy "usuário edita o próprio perfil"
    on public.perfis for update
    to authenticated
    using (auth.uid() = id)
    with check (auth.uid() = id);

create or replace function public.proteger_campos_do_perfil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
    -- Sem usuário na requisição = SQL Editor ou função administrativa
    -- (SECURITY DEFINER abaixo, que já checou o papel). Deixa passar.
    if (select auth.uid()) is null then
        return new;
    end if;

    if (new.papel is distinct from old.papel
        or new.ativo is distinct from old.ativo
        or new.email is distinct from old.email
        or new.id is distinct from old.id)
       and not public.eh_admin()
    then
        raise exception 'Só administradores podem mudar papel, bloqueio ou e-mail.'
            using errcode = '42501';
    end if;
    return new;
end;
$$;

drop trigger if exists perfis_proteger on public.perfis;
create trigger perfis_proteger
    before update on public.perfis
    for each row execute function public.proteger_campos_do_perfil();

-- Cria o perfil no signup, lendo o `name` enviado em options.data por
-- src/pages/Register.jsx.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
    insert into public.perfis (id, nome, email)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
        new.email
    );
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Administração de usuários — chamadas pelo painel via supabase.rpc().
--
-- Todas exigem administrador, e nenhuma deixa o site sem administrador: não dá
-- para rebaixar, bloquear ou excluir a si mesmo, nem o último administrador.
-- ---------------------------------------------------------------------------
create or replace function public.checar_alvo_admin(alvo uuid)
returns void
language plpgsql
stable
security definer set search_path = ''
as $$
begin
    if not public.eh_admin() then
        raise exception 'Só administradores podem gerenciar usuários.' using errcode = '42501';
    end if;
    if alvo = (select auth.uid()) then
        raise exception 'Você não pode mudar o próprio papel, bloquear ou excluir a própria conta.'
            using errcode = '42501';
    end if;
end;
$$;

create or replace function public.admin_definir_papel(alvo uuid, novo_papel text)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
    perform public.checar_alvo_admin(alvo);
    if novo_papel not in ('participante', 'moderador', 'administrador') then
        raise exception 'Papel inválido: %', novo_papel using errcode = '22023';
    end if;
    update public.perfis set papel = novo_papel where id = alvo;
    if not found then
        raise exception 'Usuário não encontrado.' using errcode = 'P0002';
    end if;
end;
$$;

create or replace function public.admin_definir_ativo(alvo uuid, novo_ativo boolean)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
    perform public.checar_alvo_admin(alvo);
    update public.perfis set ativo = novo_ativo where id = alvo;
    if not found then
        raise exception 'Usuário não encontrado.' using errcode = 'P0002';
    end if;
end;
$$;

-- Apaga a conta de login; o perfil e as narrativas da pessoa vão junto pelo
-- ON DELETE CASCADE. Os áudios no storage são removidos pelo painel antes.
create or replace function public.admin_excluir_usuario(alvo uuid)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
    perform public.checar_alvo_admin(alvo);
    delete from auth.users where id = alvo;
    if not found then
        raise exception 'Usuário não encontrado.' using errcode = 'P0002';
    end if;
end;
$$;

revoke all on function public.admin_definir_papel(uuid, text) from public, anon;
revoke all on function public.admin_definir_ativo(uuid, boolean) from public, anon;
revoke all on function public.admin_excluir_usuario(uuid) from public, anon;
revoke all on function public.checar_alvo_admin(uuid) from public, anon;
grant execute on function public.admin_definir_papel(uuid, text) to authenticated;
grant execute on function public.admin_definir_ativo(uuid, boolean) to authenticated;
grant execute on function public.admin_excluir_usuario(uuid) to authenticated;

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

alter table public.narrativas add column if not exists autor_nome text;
alter table public.narrativas add column if not exists nota_moderacao text;

-- v3: aviso de gatilho. Quem envia marca que o relato toca num tema difícil e,
-- se quiser, diz qual. Com o aviso, o site mostra o tema antes do relato e só
-- abre o texto e o áudio quando a pessoa escolhe ler.
alter table public.narrativas add column if not exists aviso_gatilho boolean not null default false;
alter table public.narrativas add column if not exists motivo_gatilho text;
alter table public.narrativas drop constraint if exists narrativas_motivo_gatilho_tamanho;
alter table public.narrativas add constraint narrativas_motivo_gatilho_tamanho
    check (motivo_gatilho is null or char_length(motivo_gatilho) <= 200);

create index if not exists narrativas_secao_status_idx
    on public.narrativas (secao, status);
create index if not exists narrativas_autor_idx
    on public.narrativas (autor_id);

alter table public.narrativas enable row level security;

-- Leitura pública: apenas o que passou pela moderação
drop policy if exists "narrativas publicadas são públicas" on public.narrativas;
create policy "narrativas publicadas são públicas"
    on public.narrativas for select
    to anon, authenticated
    using (status = 'publicada');

-- O autor sempre enxerga as próprias, em qualquer status
drop policy if exists "autor lê as próprias narrativas" on public.narrativas;
create policy "autor lê as próprias narrativas"
    on public.narrativas for select
    to authenticated
    using (auth.uid() = autor_id);

-- v2: conta bloqueada não cria nem edita.
drop policy if exists "autor cria as próprias narrativas" on public.narrativas;
create policy "autor cria as próprias narrativas"
    on public.narrativas for insert
    to authenticated
    with check (auth.uid() = autor_id and public.esta_ativo());

-- Edição só enquanto não foi publicada
drop policy if exists "autor edita as próprias narrativas" on public.narrativas;
create policy "autor edita as próprias narrativas"
    on public.narrativas for update
    to authenticated
    using (auth.uid() = autor_id and status in ('rascunho', 'rejeitada'))
    with check (auth.uid() = autor_id and public.esta_ativo());

drop policy if exists "autor apaga as próprias narrativas" on public.narrativas;
create policy "autor apaga as próprias narrativas"
    on public.narrativas for delete
    to authenticated
    using (auth.uid() = autor_id and status = 'rascunho');

-- Moderadores e administradores enxergam, revisam e removem tudo
drop policy if exists "moderador gerencia todas as narrativas" on public.narrativas;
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
-- Conteúdo editável do site (v2)
--
-- Cada linha guarda uma coleção inteira em JSON: 'textos', 'eixos', 'cards',
-- 'dua', 'secoes', 'paginas'. O site tem uma versão padrão de cada uma no
-- código; a linha daqui, quando existe, toma o lugar dela. Sem linha (ou com o
-- banco fora do ar), vale o padrão — o site nunca fica vazio.
-- ---------------------------------------------------------------------------
create table if not exists public.conteudo (
    chave          text primary key,
    dados          jsonb not null,
    atualizado_em  timestamptz not null default now(),
    atualizado_por uuid references public.perfis (id) on delete set null
);

-- Toda versão substituída ou apagada fica aqui, para desfazer pelo painel.
create table if not exists public.conteudo_versoes (
    id        bigint generated always as identity primary key,
    chave     text not null,
    dados     jsonb not null,
    salvo_em  timestamptz not null,
    salvo_por uuid references public.perfis (id) on delete set null,
    arquivado_em timestamptz not null default now()
);

create index if not exists conteudo_versoes_chave_idx
    on public.conteudo_versoes (chave, arquivado_em desc);

alter table public.conteudo enable row level security;
alter table public.conteudo_versoes enable row level security;

drop policy if exists "conteúdo é público" on public.conteudo;
create policy "conteúdo é público"
    on public.conteudo for select
    to anon, authenticated
    using (true);

drop policy if exists "administrador edita o conteúdo" on public.conteudo;
create policy "administrador edita o conteúdo"
    on public.conteudo for all
    to authenticated
    using (public.eh_admin())
    with check (public.eh_admin());

drop policy if exists "administrador lê versões" on public.conteudo_versoes;
create policy "administrador lê versões"
    on public.conteudo_versoes for select
    to authenticated
    using (public.eh_admin());

create or replace function public.conteudo_antes_de_salvar()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
    -- Só carimba quando o conteúdo muda. Excluir a conta de quem editou zera
    -- `atualizado_por` (ON DELETE SET NULL) — isso não é uma edição.
    if tg_op = 'INSERT' or new.dados is distinct from old.dados then
        new.atualizado_em = now();
        new.atualizado_por = (select auth.uid());
    end if;
    return new;
end;
$$;

drop trigger if exists conteudo_carimbo on public.conteudo;
create trigger conteudo_carimbo
    before insert or update on public.conteudo
    for each row execute function public.conteudo_antes_de_salvar();

create or replace function public.conteudo_arquivar_versao()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
    -- Mesmo motivo do carimbo: sem mudança no conteúdo, não há versão nova.
    -- (Arquivar aqui o autor que está sendo excluído quebraria a exclusão.)
    if tg_op = 'UPDATE' and new.dados is not distinct from old.dados then
        return null;
    end if;
    insert into public.conteudo_versoes (chave, dados, salvo_em, salvo_por)
    values (old.chave, old.dados, old.atualizado_em, old.atualizado_por);
    return null;
end;
$$;

drop trigger if exists conteudo_historico on public.conteudo;
create trigger conteudo_historico
    after update or delete on public.conteudo
    for each row execute function public.conteudo_arquivar_versao();

-- ---------------------------------------------------------------------------
-- Storage — áudios de "Envie sua Voz" (privado)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('narrativas', 'narrativas', false)
on conflict (id) do nothing;

-- Cada usuário só acessa a própria pasta: narrativas/<user_id>/arquivo.webm
drop policy if exists "autor envia o próprio áudio" on storage.objects;
create policy "autor envia o próprio áudio"
    on storage.objects for insert
    to authenticated
    with check (
        bucket_id = 'narrativas'
        and (storage.foldername(name))[1] = auth.uid()::text
        and public.esta_ativo()
    );

drop policy if exists "autor lê o próprio áudio" on storage.objects;
create policy "autor lê o próprio áudio"
    on storage.objects for select
    to authenticated
    using (
        bucket_id = 'narrativas'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

-- Sem isto o moderador não consegue ouvir o áudio que precisa avaliar.
drop policy if exists "moderador lê qualquer áudio" on storage.objects;
create policy "moderador lê qualquer áudio"
    on storage.objects for select
    to authenticated
    using (bucket_id = 'narrativas' and public.eh_moderador());

-- v2: remover uma narrativa pelo painel apaga o áudio junto.
drop policy if exists "moderador remove qualquer áudio" on storage.objects;
create policy "moderador remove qualquer áudio"
    on storage.objects for delete
    to authenticated
    using (bucket_id = 'narrativas' and public.eh_moderador());

drop policy if exists "autor remove o próprio áudio" on storage.objects;
create policy "autor remove o próprio áudio"
    on storage.objects for delete
    to authenticated
    using (
        bucket_id = 'narrativas'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

-- ---------------------------------------------------------------------------
-- Storage — arquivos do site (v2, público)
--
-- Imagens, PDFs e outros materiais enviados pelo painel para usar nas abas.
-- Leitura pública pelo link; só administrador envia, lista e apaga.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('arquivos', 'arquivos', true, 52428800)  -- 50 MB por arquivo
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit;

drop policy if exists "administrador envia arquivos" on storage.objects;
create policy "administrador envia arquivos"
    on storage.objects for insert
    to authenticated
    with check (bucket_id = 'arquivos' and public.eh_admin());

drop policy if exists "administrador lista arquivos" on storage.objects;
create policy "administrador lista arquivos"
    on storage.objects for select
    to authenticated
    using (bucket_id = 'arquivos' and public.eh_admin());

drop policy if exists "administrador substitui arquivos" on storage.objects;
create policy "administrador substitui arquivos"
    on storage.objects for update
    to authenticated
    using (bucket_id = 'arquivos' and public.eh_admin())
    with check (bucket_id = 'arquivos' and public.eh_admin());

drop policy if exists "administrador apaga arquivos" on storage.objects;
create policy "administrador apaga arquivos"
    on storage.objects for delete
    to authenticated
    using (bucket_id = 'arquivos' and public.eh_admin());
