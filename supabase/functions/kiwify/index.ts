// Webhook da Kiwify -> tabela compras (libera ou retira o PRO e o Pack Canva).
// Roda como Edge Function no Supabase. Segredos (Edge Functions > Secrets):
//   KIWIFY_TOKEN         token do webhook criado na Kiwify (Apps > Webhooks)
//   KIWIFY_PRODUTO_PRO   ID do produto "Preço Certo Unhas PRO" na Kiwify
//   KIWIFY_PRODUTO_PACK  ID do produto "Pack Canva Unhas" na Kiwify
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já existem nas Edge Functions: a chave secreta nunca sai do servidor.
// A Kiwify assina o corpo da requisição com HMAC-SHA1 usando o token e manda em ?signature=.
// Escrito sem tipos para o mesmo código rodar nos testes com Node.

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

export async function assinaturaValida(corpo, assinatura, token) {
  if (!token || !assinatura || !/^[0-9a-f]{40}$/i.test(assinatura)) return false;
  const chave = await crypto.subtle.importKey('raw', enc.encode(token), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const esperado = hex(await crypto.subtle.sign('HMAC', chave, enc.encode(corpo)));
  const a = esperado, b = assinatura.toLowerCase();
  let dif = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) dif |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return dif === 0;
}

const STATUS = {
  aprovada: ['paid', 'approved', 'order_approved', 'compra_aprovada'],
  reembolsada: ['refunded', 'order_refunded', 'compra_reembolsada'],
  chargeback: ['chargedback', 'chargeback'],
  cancelada: ['canceled', 'cancelled', 'subscription_canceled']
};
function statusDe(p) {
  const v = [p.webhook_event_type, p.order_status].filter(Boolean).map(x => String(x).toLowerCase());
  for (const [nosso, deles] of Object.entries(STATUS)) if (v.some(x => deles.includes(x))) return nosso;
  return null; // pix gerado, boleto gerado, recusada, carrinho abandonado...: nada a fazer
}

// Transforma o aviso da Kiwify em uma linha de compras (ou diz por que ignorou)
export function interpretar(p, ids, produtoUrl) {
  const status = statusDe(p);
  if (!status) return { ignorar: 'evento sem efeito: ' + (p.webhook_event_type || p.order_status || '?') };
  const email = String(p.Customer?.email || p.customer?.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: 'sem e-mail do cliente no aviso' };
  const pid = String(p.Product?.product_id || p.product_id || '');
  const produto = pid && pid === ids.pro ? 'pro' : pid && pid === ids.pack ? 'pack_canva'
    : ['pro', 'pack_canva'].includes(produtoUrl) ? produtoUrl : null;
  if (!produto) return { ignorar: 'produto desconhecido: ' + pid };
  const transacao_id = String(p.order_id || p.order_ref || '');
  if (!transacao_id) return { erro: 'sem order_id no aviso' };
  return {
    linha: {
      email, produto, status, transacao_id,
      dados: { evento: p.webhook_event_type || null, status_kiwify: p.order_status || null, produto_kiwify: p.Product?.product_name || null,
        pagamento: p.payment_method || null, nome: p.Customer?.first_name || p.Customer?.full_name || null, recebido_em: new Date().toISOString() }
    }
  };
}

const resp = (status, corpo) => new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });

export async function tratar(req, env, fetcher = fetch) {
  if (req.method !== 'POST') return resp(405, { erro: 'use POST' });
  const url = new URL(req.url), corpo = await req.text();
  if (!(await assinaturaValida(corpo, url.searchParams.get('signature'), env.KIWIFY_TOKEN))) return resp(401, { erro: 'assinatura inválida' });
  let p; try { p = JSON.parse(corpo); } catch { return resp(400, { erro: 'JSON inválido' }); }
  const r = interpretar(p, { pro: env.KIWIFY_PRODUTO_PRO, pack: env.KIWIFY_PRODUTO_PACK }, url.searchParams.get('produto'));
  if (r.erro) { console.log('kiwify:', r.erro); return resp(422, r); }
  if (r.ignorar) { console.log('kiwify:', r.ignorar); return resp(200, r); }

  const L = r.linha, base = env.SUPABASE_URL + '/rest/v1/compras';
  // Chave secreta nova (sb_secret_...) vai só no apikey; a antiga (service_role) também no Authorization
  const chave = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!chave) { console.log('kiwify: sem chave secreta do Supabase'); return resp(500, { erro: 'configuração' }); }
  const h = { apikey: chave, 'Content-Type': 'application/json', ...(chave.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + chave }) };
  // Reembolso e chargeback são finais: um reenvio de "aprovada" do mesmo pedido não devolve o acesso
  const q = `?select=status&transacao_id=eq.${encodeURIComponent(L.transacao_id)}&produto=eq.${L.produto}`;
  const atual = await (await fetcher(base + q, { headers: h })).json().catch(() => []);
  if (L.status === 'aprovada' && Array.isArray(atual) && atual.some(x => ['reembolsada', 'chargeback'].includes(x.status)))
    return resp(200, { ignorar: 'pedido já reembolsado' });
  const res = await fetcher(base + '?on_conflict=transacao_id,produto', {
    method: 'POST', headers: { ...h, Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(L)
  });
  if (!res.ok) { const t = await res.text(); console.log('kiwify: erro ao gravar', res.status, t); return resp(500, { erro: 'não gravou' }); }
  console.log('kiwify:', L.status, L.produto, L.transacao_id);
  return resp(200, { ok: true, produto: L.produto, status: L.status });
}

// Usa as chaves secretas novas (SUPABASE_SECRET_KEYS) e, se não houver, a service_role antiga
function chaveSecreta() {
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'); const v = k.default || Object.values(k)[0]; if (v) return v; } catch (_) { /* segue */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
}

if (typeof Deno !== 'undefined') {
  Deno.serve(req => tratar(req, {
    KIWIFY_TOKEN: Deno.env.get('KIWIFY_TOKEN'), KIWIFY_PRODUTO_PRO: Deno.env.get('KIWIFY_PRODUTO_PRO'), KIWIFY_PRODUTO_PACK: Deno.env.get('KIWIFY_PRODUTO_PACK'),
    SUPABASE_URL: Deno.env.get('SUPABASE_URL'), SUPABASE_SERVICE_ROLE_KEY: chaveSecreta()
  }));
}
