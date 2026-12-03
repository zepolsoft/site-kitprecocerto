# Webhook da Kiwify

Recebe compra aprovada, reembolso e chargeback e grava em `compras`. O banco libera ou retira o PRO e o Pack sozinho.

## Publicar (painel do Supabase, sem instalar nada)
1. Edge Functions > Deploy a new function > Via editor. Nome: `kiwify`. Cole o conteúdo de `index.ts` e publique.
2. Na função, em Details, **desligue "Verify JWT"** (a Kiwify não manda o login do Supabase; quem protege é a assinatura).
3. Edge Functions > Secrets: crie `KIWIFY_TOKEN`, `KIWIFY_PRODUTO_PRO` e `KIWIFY_PRODUTO_PACK`.

URL da função: `https://pebwsvukbwyalkdrxkbj.supabase.co/functions/v1/kiwify`

## Respostas
- 200 `ok`: gravou. 200 `ignorar`: evento sem efeito (pix gerado, outro produto...).
- 401: token diferente do `KIWIFY_TOKEN`. 422: aviso sem e-mail ou sem pedido.
- Logs: Edge Functions > kiwify > Logs (linhas começando com `kiwify:`).
