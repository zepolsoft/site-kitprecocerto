# Kiwify + Supabase: passo a passo do lançamento

## 1. Produtos na Kiwify
1. **Preço Certo Unhas PRO** · R$ 37 · pagamento único.
   - Entrega: link `https://kitprecocerto.com.br/app/` com o texto:
     "Entre no app com o MESMO e-mail desta compra. O PRO já estará liberado."
   - Página de obrigado (se usar): `https://kitprecocerto.com.br/app/`
2. **Pack Canva Unhas** · R$ 17 · entrega: link do Pack no Canva.
   - Configure como **order bump** no checkout do PRO.
3. Anote o **ID de cada produto** (aparece na URL/configuração do produto).

## 2. Função no Supabase (veja supabase/functions/kiwify/README.md)
1. Edge Functions > Deploy a new function > Via editor > nome `kiwify` > colar `index.ts` > Deploy.
2. Desligar **Verify JWT** na função.
3. Secrets: `KIWIFY_TOKEN` (passo 3), `KIWIFY_PRODUTO_PRO`, `KIWIFY_PRODUTO_PACK`.

## 3. Webhook na Kiwify
Apps > Webhooks > Criar:
- URL: `https://pebwsvukbwyalkdrxkbj.supabase.co/functions/v1/kiwify`
- Produtos: PRO e Pack Canva
- Eventos: compra aprovada, compra reembolsada, chargeback
- Copie o **token** e cole no secret `KIWIFY_TOKEN` do Supabase.

## 4. Testar de verdade
1. Compre o PRO com um cupom de 100% (ou o menor valor possível) usando o seu e-mail do app.
2. Supabase > Table Editor > `compras`: deve aparecer a linha `aprovada`; em `perfis`, `plano = pro`.
3. No app: aba PRO > "Já comprei, atualizar".
4. Reembolse pela Kiwify: a linha vira `reembolsada` e o plano volta para `gratis`.
5. Se algo falhar: Edge Functions > kiwify > Logs (linhas `kiwify:`).

## 5. Preencher no app (app/js/config.js)
- `CHECKOUT_PRO` (link do checkout do PRO)
- `COMUNIDADE_URL`, `PACK_CANVA_URL`, `SUPORTE_URL`
