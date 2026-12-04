// Chaves públicas do Supabase. A "publishable key" pode ficar no site:
// quem protege os dados são as regras RLS do banco (supabase/001_base.sql).
// NUNCA coloque aqui a chave secreta (sb_secret_...) nem a service_role.
export const SUPABASE_URL = 'https://pebwsvukbwyalkdrxkbj.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_OX0IR7l1KGG2j3cbrB3etA_BDgXMCMz';

// Link do checkout do PRO na Kiwify (preencher na etapa 5). Vazio = "em breve".
export const CHECKOUT_PRO = 'https://pay.kiwify.com.br/q1NQSoT';

// Bônus e itens do PRO (preencher antes do lançamento). Vazio = o item não aparece.
export const COMUNIDADE_URL = '';   // link de convite da comunidade de avisos no WhatsApp
export const PACK_CANVA_URL = '';   // link do Pack Canva Unhas (só aparece para quem comprou)
export const GUIA_URL = '/bonus/guia-preco-certo-unhas.pdf';
export const SUPORTE_URL = '';      // ex.: https://wa.me/55DDDNUMERO ou mailto:suporte@...
