import { enviarCodigo, confirmarCodigo, sessaoDoLink, sessaoAtual, sair, db, evento } from './supa.js';

const app = document.getElementById('app');
const est = { tela: 'carregando', email: '', perfil: null, erro: '', aviso: '', espera: 0, ocupado: false };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const logo = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16 16 4h12v12L16 28z" fill="#c08a2e"/><circle cx="22" cy="10" r="2.6" fill="#fff"/></svg>`;

function ir(tela, extra = {}) { Object.assign(est, { tela, erro: '', aviso: '' }, extra); desenhar(); }

function desenhar() {
  const t = telas[est.tela] || telas.entrar;
  app.innerHTML = t();
  const foco = app.querySelector('[data-foco]');
  if (foco) foco.focus();
}

const msg = () => `${est.erro ? `<p class="msg erro" role="alert">${esc(est.erro)}</p>` : ''}${est.aviso ? `<p class="msg ok" role="status">${esc(est.aviso)}</p>` : ''}`;

const telas = {
  carregando: () => `<div class="centro"><div class="spin" aria-label="Carregando"></div></div>`,

  entrar: () => `
    <main class="tela entrar">
      <div class="topo">${logo}<span>Preço Certo Unhas</span></div>
      <h1>Descubra o preço certo dos seus serviços de unhas</h1>
      <p class="sub">Grátis, sem senha e sem cartão. Leva cerca de 3 minutos.</p>
      <form id="f-email" class="cartao" novalidate>
        <label class="campo">Seu e-mail
          <input id="email" type="email" inputmode="email" autocomplete="email" required data-foco
                 value="${esc(est.email)}" placeholder="voce@exemplo.com"></label>
        ${msg()}
        <button class="btn" ${est.ocupado ? 'disabled' : ''}>${est.ocupado ? 'Enviando...' : 'Receber código'}</button>
        <p class="nota">Enviamos um e-mail de acesso, sem senha. Ao continuar, você aceita os
          <a href="/termos.html">termos de uso</a> e a <a href="/privacidade.html">política de privacidade</a>.</p>
      </form>
    </main>`,

  codigo: () => `
    <main class="tela entrar">
      <div class="topo">${logo}<span>Preço Certo Unhas</span></div>
      <h1>Confira seu e-mail</h1>
      <p class="sub">Mandamos um e-mail para <b>${esc(est.email)}</b>. Toque no link do e-mail ou digite aqui o código, se ele vier no e-mail. Olhe também o spam e as promoções.</p>
      <form id="f-codigo" class="cartao" novalidate>
        <label class="campo">Código
          <input id="codigo" class="codigo" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*"
                 maxlength="8" required data-foco placeholder="000000"></label>
        ${msg()}
        <button class="btn" ${est.ocupado ? 'disabled' : ''}>${est.ocupado ? 'Entrando...' : 'Entrar'}</button>
        <div class="linha">
          <button type="button" class="link" id="reenviar" ${est.espera > 0 ? 'disabled' : ''}>
            ${est.espera > 0 ? `Reenviar em ${est.espera}s` : 'Reenviar código'}</button>
          <button type="button" class="link" id="trocar">Trocar e-mail</button>
        </div>
      </form>
    </main>`,

  painel: () => {
    const p = est.perfil || {};
    const pro = p.plano === 'pro';
    const itens = [
      ['Minha hora', 'Quanto vale 1 hora sua', 2], ['Meus serviços', 'Preço mínimo e preço certo', 2],
      ['Diagnóstico', 'Quanto você pode ganhar a mais', 2], ['Estúdio de artes', 'Sua tabela pronta para postar', 3],
      ['Raio-X do lucro', 'Todos os serviços', 4, 1], ['Plano de reajuste', 'Aumentar sem perder clientes', 4, 1],
      ['Avisos prontos', 'WhatsApp e stories', 4, 1], ['Desconto e meta', 'Antes de responder a cliente', 4, 1]];
    return `
    <main class="tela painel">
      <header class="barra">
        <div class="topo">${logo}<span>Preço Certo Unhas</span></div>
        <button class="link" id="sair">Sair</button>
      </header>
      <h1>Olá${p.nome ? ', ' + esc(p.nome.split(' ')[0]) : ''}!</h1>
      <p class="sub"><span class="selo ${pro ? 'pro' : ''}">${pro ? 'Plano PRO' : 'Plano grátis'}</span> ${esc(p.email || '')}</p>
      ${msg()}
      <section class="grade">
        ${itens.map(i => { const trava = i[3] && !pro; return `<div class="bloco ${trava ? 'trava' : ''}"><b>${i[0]}</b><span>${i[1]}</span><small>${trava ? 'PRO' : 'Chega na etapa ' + i[2]}</small></div>`; }).join('')}
      </section>
      <form id="f-perfil" class="cartao">
        <h2>Seu estúdio</h2>
        <p class="nota">Esses dados aparecem nas suas tabelas e artes.</p>
        <div class="duas">
          <label class="campo">Seu nome<input name="nome" maxlength="80" value="${esc(p.nome)}" autocomplete="given-name"></label>
          <label class="campo">Nome do estúdio<input name="estudio" maxlength="80" value="${esc(p.estudio)}"></label>
          <label class="campo">WhatsApp<input name="whatsapp" maxlength="30" inputmode="tel" value="${esc(p.whatsapp)}" placeholder="(11) 9 0000-0000"></label>
          <label class="campo">Instagram<input name="instagram" maxlength="60" value="${esc(p.instagram)}" placeholder="@seuestudio"></label>
        </div>
        <button class="btn" ${est.ocupado ? 'disabled' : ''}>${est.ocupado ? 'Salvando...' : 'Salvar'}</button>
      </form>
      <section class="cartao instalar" id="instalar">
        <h2>Tenha o app na tela do celular</h2>
        <p class="nota" id="instalar-txt">${instalarTexto()}</p>
        <button class="btn alt" id="btn-instalar" ${promptInstalar ? '' : 'hidden'}>Instalar app</button>
      </section>
    </main>`;
  }
};

// ---------- Ações ----------
app.addEventListener('submit', async e => {
  e.preventDefault();
  if (est.ocupado) return;
  const f = e.target;
  if (f.id === 'f-email') {
    const email = f.querySelector('#email').value.trim().toLowerCase();
    est.email = email;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return ir('entrar', { erro: 'Digite um e-mail válido.' });
    await tentar(async () => { await enviarCodigo(email); iniciarEspera(); ir('codigo'); }, 'entrar');
  }
  if (f.id === 'f-codigo') {
    const cod = f.querySelector('#codigo').value.replace(/\D/g, '');
    if (cod.length < 6) return ir('codigo', { erro: 'Digite os números do código que chegou no seu e-mail.' });
    await tentar(async () => { await confirmarCodigo(est.email, cod); evento('login'); await abrirPainel(); }, 'codigo');
  }
  if (f.id === 'f-perfil') {
    const d = Object.fromEntries(new FormData(f));
    for (const k in d) d[k] = d[k].trim() || null;
    await tentar(async () => {
      const r = await db('perfis?id=eq.' + sessaoAtual().user.id, { method: 'PATCH', body: d, prefer: 'return=representation' });
      est.perfil = r[0]; ir('painel', { aviso: 'Salvo.' });
    }, 'painel');
  }
});

app.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'trocar') ir('entrar');
  if (b.id === 'reenviar' && est.espera <= 0) await tentar(async () => { await enviarCodigo(est.email); iniciarEspera(); ir('codigo', { aviso: 'Código reenviado.' }); }, 'codigo');
  if (b.id === 'sair') { await sair(); est.perfil = null; ir('entrar'); }
  if (b.id === 'btn-instalar' && promptInstalar) { promptInstalar.prompt(); promptInstalar = null; b.hidden = true; }
});

async function tentar(fn, telaErro) {
  est.ocupado = true; est.erro = ''; desenhar();
  try { await fn(); }
  catch (err) {
    if (err.status === 401 && telaErro === 'painel') { await sair(); return ir('entrar', { erro: 'Sua sessão terminou. Entre de novo.', ocupado: false }); }
    ir(telaErro, { erro: err.message || 'Algo deu errado. Tente de novo.' });
  } finally { est.ocupado = false; desenhar(); }
}

let relogio = null;
function iniciarEspera() {
  est.espera = 60; clearInterval(relogio);
  relogio = setInterval(() => {
    est.espera--; const b = document.getElementById('reenviar');
    if (b) { b.disabled = est.espera > 0; b.textContent = est.espera > 0 ? `Reenviar em ${est.espera}s` : 'Reenviar código'; }
    if (est.espera <= 0) clearInterval(relogio);
  }, 1000);
}

async function abrirPainel() {
  const s = sessaoAtual();
  if (!s) return ir('entrar');
  const r = await db('perfis?select=*&id=eq.' + s.user.id);
  est.perfil = r[0] || { email: s.user.email, plano: 'gratis' };
  ir('painel');
}

// ---------- App instalável ----------
let promptInstalar = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); promptInstalar = e;
  const b = document.getElementById('btn-instalar'); if (b) b.hidden = false;
  const t = document.getElementById('instalar-txt'); if (t) t.textContent = instalarTexto();
});
function instalarTexto() {
  if (window.matchMedia('(display-mode: standalone)').matches) return 'O app já está instalado neste aparelho.';
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return 'No iPhone: toque no botão de compartilhar do Safari e depois em "Adicionar à Tela de Início".';
  if (promptInstalar) return 'Toque no botão abaixo para colocar o ícone na tela inicial.';
  return 'No Android: abra o menu do Chrome (três pontinhos) e toque em "Instalar app" ou "Adicionar à tela inicial".';
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/app/sw.js', { scope: '/app/' }).catch(() => {});

// ---------- Início ----------
(async () => {
  try {
    if (await sessaoDoLink()) { evento('login', { via: 'link' }); return await abrirPainel(); }
  } catch (e) { return ir('entrar', { erro: e.message }); }
  if (!sessaoAtual()) return ir('entrar');
  try { await abrirPainel(); } catch (e) { await sair(); ir('entrar', { erro: e.status === 401 || e.status === 400 ? 'Sua sessão terminou. Entre de novo.' : e.message }); }
})();
