-- Preço Certo Unhas · etapa 1 · base do banco
-- Rodar uma vez no Supabase: SQL Editor > New query > colar tudo > Run.
-- Não mexe na tabela "leads" que já existe.

-- ============================================================
-- 1. PERFIS: um por conta, criado automaticamente no cadastro
-- ============================================================
create table if not exists public.perfis (
  id             uuid primary key references auth.users(id) on delete cascade,
  email          text not null,
  nome           text check (char_length(nome) <= 80),
  estudio        text check (char_length(estudio) <= 80),
  whatsapp       text check (char_length(whatsapp) <= 30),
  instagram      text check (char_length(instagram) <= 60),
  endereco       text check (char_length(endereco) <= 120),
  logo_url       text,
  -- plano e pack só mudam pelo webhook da Kiwify, nunca pelo app
  plano          text not null default 'gratis' check (plano in ('gratis','pro')),
  pack_canva     boolean not null default false,
  -- calculadora (Minha hora)
  custos_fixos   jsonb not null default '{}'::jsonb,
  meta_ganho     numeric(10,2),
  dias_mes       smallint check (dias_mes between 1 and 31),
  horas_dia      numeric(4,1) check (horas_dia > 0 and horas_dia <= 16),
  taxa_cartao    numeric(5,2) not null default 3.5 check (taxa_cartao >= 0 and taxa_cartao < 50),
  reserva        numeric(5,2) not null default 10  check (reserva >= 0 and reserva < 50),
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now()
);

alter table public.perfis enable row level security;

drop policy if exists "perfil: ler o proprio" on public.perfis;
create policy "perfil: ler o proprio" on public.perfis
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "perfil: editar o proprio" on public.perfis;
create policy "perfil: editar o proprio" on public.perfis
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- O app só pode ler e editar estas colunas. "plano" e "pack_canva" ficam de fora.
revoke all on public.perfis from anon, authenticated;
grant select on public.perfis to authenticated;
grant update (nome, estudio, whatsapp, instagram, endereco, logo_url,
              custos_fixos, meta_ganho, dias_mes, horas_dia, taxa_cartao, reserva)
  on public.perfis to authenticated;

-- ============================================================
-- 2. SERVIÇOS: os serviços de unhas de cada conta
-- ============================================================
create table if not exists public.servicos (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  nome               text not null check (char_length(nome) between 1 and 60),
  minutos            integer not null check (minutos between 1 and 600),
  material           numeric(10,2) not null default 0 check (material >= 0),
  preco_atual        numeric(10,2) not null default 0 check (preco_atual >= 0),
  qtd_mes            integer not null default 0 check (qtd_mes >= 0),
  preco_concorrente  numeric(10,2) check (preco_concorrente >= 0),
  ordem              smallint not null default 0,
  criado_em          timestamptz not null default now()
);
create index if not exists servicos_user_idx on public.servicos(user_id);

alter table public.servicos enable row level security;

drop policy if exists "servicos: tudo nos proprios" on public.servicos;
create policy "servicos: tudo nos proprios" on public.servicos
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.servicos from anon, authenticated;
grant select, insert, update, delete on public.servicos to authenticated;

-- Limite do plano grátis: 4 serviços (conferido também no banco, não só no app)
create or replace function public.limite_servicos_gratis()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select plano from public.perfis where id = new.user_id) = 'gratis'
     and (select count(*) from public.servicos where user_id = new.user_id) >= 4 then
    raise exception 'LIMITE_GRATIS' using errcode = 'P0001',
      hint = 'No plano grátis, até 4 serviços. No PRO, ilimitados.';
  end if;
  return new;
end $$;

drop trigger if exists servicos_limite_gratis on public.servicos;
create trigger servicos_limite_gratis before insert on public.servicos
  for each row execute function public.limite_servicos_gratis();

-- ============================================================
-- 3. COMPRAS: gravadas só pelo webhook da Kiwify (etapa 5)
-- ============================================================
create table if not exists public.compras (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references public.perfis(id) on delete set null,
  email          text not null,
  produto        text not null check (produto in ('pro','pack_canva')),
  status         text not null check (status in ('aprovada','reembolsada','chargeback','cancelada')),
  transacao_id   text not null,
  valor          numeric(10,2),
  dados          jsonb not null default '{}'::jsonb,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now(),
  unique (transacao_id, produto)
);
create index if not exists compras_email_idx on public.compras(lower(email));

alter table public.compras enable row level security;

drop policy if exists "compras: ver as proprias" on public.compras;
create policy "compras: ver as proprias" on public.compras
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.compras from anon, authenticated;
grant select on public.compras to authenticated;
grant select, insert, update on public.compras to service_role;  -- usado pela função kiwify (ver 006)

-- Recalcula plano e pack a partir das compras aprovadas
create or replace function public.recalcular_acesso(p_user uuid)
returns void language sql security definer set search_path = '' as $$
  update public.perfis p set
    plano = case when exists (select 1 from public.compras c
                              where c.user_id = p.id and c.produto = 'pro' and c.status = 'aprovada')
                 then 'pro' else 'gratis' end,
    pack_canva = exists (select 1 from public.compras c
                         where c.user_id = p.id and c.produto = 'pack_canva' and c.status = 'aprovada'),
    atualizado_em = now()
  where p.id = p_user;
$$;

-- Quando uma compra entra ou muda: liga ao perfil pelo e-mail e recalcula
create or replace function public.compras_ligar_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.user_id is null then
    select id into new.user_id from public.perfis where lower(email) = lower(new.email) limit 1;
  end if;
  new.atualizado_em := now();
  return new;
end $$;

create or replace function public.compras_recalcular()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.user_id is not null then
    perform public.recalcular_acesso(new.user_id);
  end if;
  return null;
end $$;

drop trigger if exists compras_antes on public.compras;
create trigger compras_antes before insert or update on public.compras
  for each row execute function public.compras_ligar_perfil();

drop trigger if exists compras_depois on public.compras;
create trigger compras_depois after insert or update on public.compras
  for each row execute function public.compras_recalcular();

-- ============================================================
-- 4. EVENTOS: medição do funil (o app só grava, não lê)
-- ============================================================
create table if not exists public.eventos (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  nome       text not null check (char_length(nome) between 1 and 40),
  dados      jsonb not null default '{}'::jsonb,
  criado_em  timestamptz not null default now()
);
create index if not exists eventos_nome_data_idx on public.eventos(nome, criado_em);

alter table public.eventos enable row level security;

drop policy if exists "eventos: gravar os proprios" on public.eventos;
create policy "eventos: gravar os proprios" on public.eventos
  for insert to authenticated with check (user_id = (select auth.uid()));

revoke all on public.eventos from anon, authenticated;
grant insert on public.eventos to authenticated;

-- ============================================================
-- 5. CADASTRO: cria o perfil e liga compras feitas antes da conta
-- ============================================================
create or replace function public.ao_criar_usuario()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, email) values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  update public.compras set user_id = new.id
   where user_id is null and lower(email) = lower(new.email);
  perform public.recalcular_acesso(new.id);
  return new;
end $$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.ao_criar_usuario();

-- Contas que já existam antes deste script também ganham perfil
insert into public.perfis (id, email)
select id, coalesce(email, '') from auth.users
on conflict (id) do nothing;

-- atualizado_em automático no perfil
create or replace function public.tocar_atualizado_em()
returns trigger language plpgsql set search_path = '' as $$
begin new.atualizado_em := now(); return new; end $$;

drop trigger if exists perfis_atualizado_em on public.perfis;
create trigger perfis_atualizado_em before update on public.perfis
  for each row execute function public.tocar_atualizado_em();

-- Funções internas não podem ser chamadas pelo app
revoke execute on function public.recalcular_acesso(uuid) from public, anon, authenticated;
revoke execute on function public.limite_servicos_gratis() from public, anon, authenticated;
revoke execute on function public.compras_ligar_perfil() from public, anon, authenticated;
revoke execute on function public.compras_recalcular() from public, anon, authenticated;
revoke execute on function public.ao_criar_usuario() from public, anon, authenticated;
