-- ============================================================
-- Preço Certo Unhas · 004: fechar a tabela antiga "leads" (formulário do site antigo)
-- Rodar no SQL Editor. Pode rodar mais de uma vez.
-- ============================================================
do $$
begin
  if to_regclass('public.leads') is not null then
    -- Liga as regras de acesso: sem nenhuma regra, ninguém lê nem altera pela chave pública do site
    execute 'alter table public.leads enable row level security';
    execute 'revoke select, update, delete on public.leads from anon, authenticated';
  end if;
end $$;

-- O n8n grava os leads com a chave secreta (service_role), que passa por cima dessas regras,
-- então o formulário antigo continua funcionando.
-- SÓ SE, depois de rodar este script, os leads novos pararem de chegar (sinal de que o n8n usa a chave pública),
-- rode também a linha abaixo, que permite apenas INSERIR (ninguém consegue ler):
-- create policy "site pode inserir lead" on public.leads for insert to anon with check (true);

-- Conferência: tabelas públicas sem RLS (o resultado deve vir vazio)
select tablename from pg_tables where schemaname = 'public' and not rowsecurity;
