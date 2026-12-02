-- ============================================================
-- Preço Certo Unhas · 002: grupos dos serviços e escolhas do Estúdio de artes
-- Rodar no SQL Editor do Supabase depois do 001. Pode rodar mais de uma vez.
-- ============================================================

-- 1. Grupo de cada serviço ("Unhas simples", "Alongamento", "Manutenção", "Extras" ou outro nome)
alter table public.servicos add column if not exists grupo text;
alter table public.servicos drop constraint if exists servicos_grupo_tam;
alter table public.servicos add constraint servicos_grupo_tam check (grupo is null or char_length(grupo) between 1 and 30);

-- Preenche o grupo dos serviços que já existem, pelo nome
update public.servicos set grupo = case
    when nome ilike any (array['%manuten%']) then 'Manutenção'
    when nome ilike any (array['%fibra%', '%tip%', '%banho de gel%', '%blindagem%', '%alongamento%', '%acr%lic%', '%molde%']) then 'Alongamento'
    when nome ilike any (array['%nail art%', '%spa%', '%decora%', '%pedraria%', '%francesinha%', '%remo%']) then 'Extras'
    else 'Unhas simples' end
  where grupo is null;

-- 2. Escolhas do Estúdio de artes (modelo, cor, formato, título, o que aparece, textos)
--    Ficam no perfil para valerem em qualquer aparelho. As fotos NÃO vão para o banco.
alter table public.perfis add column if not exists arte jsonb not null default '{}'::jsonb;
alter table public.perfis drop constraint if exists perfis_arte_valida;
alter table public.perfis add constraint perfis_arte_valida
  check (jsonb_typeof(arte) = 'object' and pg_column_size(arte) <= 4096);

-- O app pode editar a coluna nova (plano e pack_canva continuam só leitura)
grant update (arte) on public.perfis to authenticated;
