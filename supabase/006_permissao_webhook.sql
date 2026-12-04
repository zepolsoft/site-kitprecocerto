-- 006 · Permite que a função kiwify (service_role) grave em compras
-- O projeto não dá permissão automática em tabelas novas, por isso o erro
-- "permission denied for table compras" no log da função.
grant select, insert, update on public.compras to service_role;

-- Conferência: deve mostrar SELECT, INSERT e UPDATE para service_role
select privilege_type from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'compras' and grantee = 'service_role'
order by 1;
