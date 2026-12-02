-- ============================================================
-- Preço Certo Unhas · 003: escolhas das ferramentas PRO
-- (plano de reajuste, tom dos avisos, desconto e meta). Rodar depois do 002. Pode rodar mais de uma vez.
-- ============================================================
alter table public.perfis add column if not exists ferramentas jsonb not null default '{}'::jsonb;
alter table public.perfis drop constraint if exists perfis_ferramentas_valida;
alter table public.perfis add constraint perfis_ferramentas_valida
  check (jsonb_typeof(ferramentas) = 'object' and pg_column_size(ferramentas) <= 8192);
grant update (ferramentas) on public.perfis to authenticated;

-- Para testar o PRO com a sua conta (troque o e-mail). Depois do lançamento quem libera é a compra na Kiwify.
-- update public.perfis set plano = 'pro' where email = 'seu@email.com';
