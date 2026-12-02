// Cliente mínimo do Supabase (sem biblioteca): login por código e dados via REST.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const CHAVE_SESSAO = 'pcu.sessao';
const base = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };

function lerSessao() {
  try { return JSON.parse(localStorage.getItem(CHAVE_SESSAO)) || null; } catch { return null; }
}
function gravarSessao(s) {
  try { s ? localStorage.setItem(CHAVE_SESSAO, JSON.stringify(s)) : localStorage.removeItem(CHAVE_SESSAO); } catch {}
}
function montarSessao(r) {
  return { access_token: r.access_token, refresh_token: r.refresh_token,
           expires_at: r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600), user: r.user };
}

async function pedir(caminho, opcoes = {}) {
  let resp;
  try {
    resp = await fetch(SUPABASE_URL + caminho, opcoes);
  } catch {
    throw new Error('Sem conexão. Confira a internet e tente de novo.');
  }
  const texto = await resp.text();
  let corpo = null;
  try { corpo = texto ? JSON.parse(texto) : null; } catch { corpo = texto; }
  if (!resp.ok) {
    const msg = (corpo && (corpo.msg || corpo.message || corpo.error_description || corpo.error)) || `Erro ${resp.status}`;
    const e = new Error(traduzir(msg));
    e.status = resp.status; e.codigo = corpo && (corpo.code || corpo.error_code); e.original = msg;
    throw e;
  }
  return corpo;
}

function traduzir(msg) {
  const m = String(msg).toLowerCase();
  if (m.includes('limite_gratis')) return 'No plano grátis, até 4 serviços. No PRO, ilimitados.';
  if (m.includes('expired') || m.includes('invalid') && m.includes('token')) return 'Código inválido ou vencido. Peça um novo código.';
  if (m.includes('rate limit') || m.includes('security purposes') || m.includes('too many')) return 'Muitas tentativas. Espere um minuto e tente de novo.';
  if (m.includes('email address') && m.includes('invalid')) return 'Esse e-mail parece inválido. Confira e tente de novo.';
  return msg;
}

// ---------- Login por código ----------
export async function enviarCodigo(email) {
  // redirect_to: para onde o link do e-mail leva (precisa estar em Redirect URLs no Supabase)
  const volta = encodeURIComponent(location.origin + '/app/');
  await pedir('/auth/v1/otp?redirect_to=' + volta, { method: 'POST', headers: base,
    body: JSON.stringify({ email, create_user: true }) });
}

// Login pelo link do e-mail: o Supabase devolve a sessão no endereço (#access_token=...)
export async function sessaoDoLink() {
  const h = new URLSearchParams(location.hash.slice(1));
  const limpar = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch {} };
  if (h.get('error') || h.get('error_description')) {
    limpar();
    const cod = h.get('error_code') || '';
    throw new Error(cod.includes('expired') ? 'Esse link expirou ou já foi usado. Peça um novo código.' : 'Não foi possível entrar por esse link. Peça um novo código.');
  }
  const at = h.get('access_token');
  if (!at) return null;
  limpar();
  const user = await pedir('/auth/v1/user', { headers: { ...base, Authorization: 'Bearer ' + at } });
  const s = montarSessao({ access_token: at, refresh_token: h.get('refresh_token'),
    expires_at: Number(h.get('expires_at')) || undefined, expires_in: Number(h.get('expires_in')) || 3600, user });
  gravarSessao(s);
  return s;
}

export async function confirmarCodigo(email, token) {
  const r = await pedir('/auth/v1/verify', { method: 'POST', headers: base,
    body: JSON.stringify({ type: 'email', email, token }) });
  const s = montarSessao(r);
  gravarSessao(s);
  return s;
}

export function sessaoAtual() { return lerSessao(); }

export async function sair() {
  const s = lerSessao();
  gravarSessao(null);
  if (s) { try { await fetch(SUPABASE_URL + '/auth/v1/logout', { method: 'POST', headers: { ...base, Authorization: 'Bearer ' + s.access_token } }); } catch {} }
}

let renovando = null;
async function token() {
  const s = lerSessao();
  if (!s) throw Object.assign(new Error('Sessão encerrada. Entre de novo.'), { status: 401 });
  if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
  renovando = renovando || pedir('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: base,
      body: JSON.stringify({ refresh_token: s.refresh_token }) })
    .then(r => { const n = montarSessao(r); gravarSessao(n); return n.access_token; })
    .catch(e => { if (e.status === 400 || e.status === 401) gravarSessao(null); throw e; })
    .finally(() => { renovando = null; });
  return renovando;
}

// ---------- Dados (PostgREST) ----------
export async function db(caminho, { method = 'GET', body, prefer } = {}) {
  const headers = { ...base, Authorization: 'Bearer ' + await token() };
  if (prefer) headers.Prefer = prefer;
  return pedir('/rest/v1/' + caminho, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

export async function evento(nome, dados = {}) {
  try { await db('eventos', { method: 'POST', body: { nome, dados }, prefer: 'return=minimal' }); } catch {}
}
