-- 005 · Ajustes do Security Advisor do Supabase
-- Pode rodar mais de uma vez sem problema.

-- 1) "Function Search Path Mutable" em public.leads_recorrencia
--    Fixa o search_path da função (em todas as versões dela, seja qual for a assinatura).
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as assinatura
           from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname = 'leads_recorrencia'
  loop
    execute format('alter function %s set search_path = public, pg_temp', f.assinatura);
  end loop;
end $$;

-- 2) e 3) "Public / Signed-In Users Can Execute SECURITY DEFINER Function" em public.rls_auto_enable()
--    Ninguém de fora precisa chamar essa função pela API. Tira a permissão de execução
--    de todo mundo; ela continua funcionando por dentro do banco.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as assinatura
           from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.assinatura);
  end loop;
end $$;

-- Conferência: deve mostrar search_path preenchido e nenhuma permissão para anon/authenticated
select p.proname, p.proconfig,
       has_function_privilege('anon', p.oid, 'execute') as anon_executa,
       has_function_privilege('authenticated', p.oid, 'execute') as logado_executa
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('leads_recorrencia', 'rls_auto_enable');
