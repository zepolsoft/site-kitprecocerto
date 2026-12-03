import { enviarCodigo, confirmarCodigo, sessaoDoLink, sessaoAtual, sair, db, evento } from './supa.js';
import * as C from './calc.js';
import * as Artes from './artes.js';
import * as Pro from './pro.js';
import { COMUNIDADE_URL, PACK_CANVA_URL, GUIA_URL, SUPORTE_URL } from './config.js';

// ============================================================
// Estado e utilidades
// ============================================================
const app = document.getElementById('app');
const est = { tela: 'carregando', email: '', perfil: null, servicos: [], erro: '', aviso: '', espera: 0, ocupado: false,
  abertos: new Set(), outro: false, boasVindas: false, removido: null, folha: false };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => C.formatar(v);
const pro = () => est.perfil?.plano === 'pro';
const uid = () => sessaoAtual()?.user?.id;
const logo = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16 16 4h12v12L16 28z" fill="#c08a2e"/><circle cx="22" cy="10" r="2.6" fill="#fff"/></svg>`;
const ic = {
  inicio: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  precos: '<path d="M3.5 12.5 12 4h7.5a.5.5 0 0 1 .5.5V12l-8.5 8.5a1 1 0 0 1-1.4 0l-5.6-5.6a1 1 0 0 1 0-1.4z"/><circle cx="16" cy="8" r="1.4"/>',
  tabela: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
  perfil: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
  ferramentas: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/>',
  voltar: '<path d="M15 5l-7 7 7 7"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', seta: '<path d="M9 5l7 7-7 7"/>',
  trava: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'
};
const svg = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ic[n]}</svg>`;

// ============================================================
// Rotas: Início · Preços (hora → serviços → diagnóstico) · Tabela · Perfil
// ============================================================
const PASSOS = [['hora', 'Minha hora'], ['servicos', 'Meus serviços'], ['diagnostico', 'Diagnóstico']];
const TELAS_APP = ['inicio', 'hora', 'servicos', 'diagnostico', 'artes', 'perfil', 'ferramentas', ...Pro.TELAS];
const aba = t => PASSOS.some(p => p[0] === t) ? 'precos' : Pro.TELAS.includes(t) ? 'ferramentas' : t;
const telaDoEndereco = () => { const t = location.hash.slice(1); return TELAS_APP.includes(t) ? t : 'inicio'; };

function ir(tela, extra = {}) { Object.assign(est, { tela, erro: '', aviso: '' }, extra); desenhar(); }
function navegar(tela) {
  if (tela === 'precos') tela = passoAtual();
  if (Pro.TELAS.includes(tela) && !pro()) return abrirFolha(tela);
  est.folha = false;
  salvarPendentes();
  const h = tela === 'inicio' ? '' : '#' + tela;
  if (location.hash !== h) history.pushState(null, '', location.pathname + location.search + h);
  est.outro = false; if (tela !== 'hora') est.boasVindas = false;
  ir(tela); scrollTo(0, 0);
  if (tela === 'artes') Artes.entrar();
  if (Pro.TELAS.includes(tela)) evento('ferramenta', { nome: tela });
  if (tela === 'diagnostico') evento('diagnostico', { ganho: Math.round(C.ganhoMes(est.perfil, est.servicos)), servicos: est.servicos.length });
}
window.addEventListener('popstate', () => {
  if (!TELAS_APP.includes(est.tela)) return; salvarPendentes();
  let t = telaDoEndereco(); est.folha = false;
  if (Pro.TELAS.includes(t) && !pro()) { history.replaceState(null, '', location.pathname + '#ferramentas'); t = 'ferramentas'; }
  ir(t); if (t === 'artes') Artes.entrar();
});

// O passo de Preços que ainda falta (ou o diagnóstico, se tudo estiver pronto)
function passoAtual() {
  if (!C.horaPronta(est.perfil)) return 'hora';
  if (!est.servicos.some(s => +s.preco_atual > 0)) return 'servicos';
  return 'diagnostico';
}

function desenhar() {
  const t = telas[est.tela] || telas.entrar;
  app.innerHTML = t();
  app.querySelector('[data-foco]')?.focus();
  if (est.tela === 'hora') atualizarHora();
  if (est.tela === 'servicos') est.servicos.forEach(atualizarServico);
  if (est.tela === 'artes') Artes.depois();
}

const msg = () => `${est.erro ? `<p class="msg erro" role="alert">${esc(est.erro)}</p>` : ''}${est.aviso ? `<p class="msg ok" role="status">${esc(est.aviso)}</p>` : ''}`;
const selos = l => l.map(([t, x]) => `<span class="pill ${t}">${esc(x)}</span>`).join('');
const campo = (rot, attrs, valor, { pre = '', suf = '', dica = '', cls = '' } = {}) => `
  <label class="campo ${cls}">${rot}
    <span class="entrada">${pre ? `<i>${pre}</i>` : ''}<input ${attrs} inputmode="decimal" autocomplete="off" value="${esc(num(valor))}">${suf ? `<i>${suf}</i>` : ''}</span>
    ${dica ? `<small>${dica}</small>` : ''}</label>`;

// ---------- Casca do app: barra de topo, conteúdo, ações do passo e barra de navegação ----------
function casca({ titulo, voltar, cls = '', corpo, acoes = '', passo = '' }) {
  const a = aba(est.tela);
  const itens = [['inicio', 'Início'], ['precos', 'Preços'], ['artes', 'Tabela'], ['ferramentas', 'PRO'], ['perfil', 'Perfil']];
  return `
  <header class="topo-app">
    ${voltar ? `<button class="voltar" data-ir="${voltar}" aria-label="Voltar">${svg('voltar')}</button>` : `<span class="marca">${logo}</span>`}
    <h1 class="t-titulo">${titulo}</h1>
    <span class="salvo" id="salvo" aria-live="polite"></span>
  </header>
  ${passo}
  <main class="tela ${cls}" id="t-${est.tela}">${corpo}</main>
  ${acoes ? `<div class="acoes-fixas">${acoes}</div>` : ''}
  <nav class="nav-inf" aria-label="Navegação principal">${itens.map(([k, t]) =>
    `<button data-ir="${k}" class="${k === a ? 'on' : ''}" ${k === a ? 'aria-current="page"' : ''}>${svg(k === 'artes' ? 'tabela' : k)}<span>${t}</span></button>`).join('')}</nav>
  <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
  ${est.folha ? Pro.paywall() : ''}`;
}

// Passos de Preços: "Passo 2 de 3" + barra de progresso tocável
function passos() {
  const i = PASSOS.findIndex(p => p[0] === est.tela);
  return `<nav class="passos" aria-label="Passos do cálculo">
    <p><b>Passo ${i + 1} de 3</b> · ${PASSOS[i][1]}</p>
    <div class="trilha">${PASSOS.map(([k, t], j) => `<button data-ir="${k}" class="${j < i ? 'feito' : j === i ? 'on' : ''}" aria-label="Passo ${j + 1}: ${t}" ${j === i ? 'aria-current="step"' : ''}></button>`).join('')}</div>
  </nav>`;
}

// ============================================================
// Telas
// ============================================================
const telas = {
  carregando: () => `<div class="esqueleto" aria-label="Carregando" role="status">
    <div class="sk sk-topo"></div><div class="sk sk-t"></div><div class="sk sk-card"></div><div class="sk sk-card"></div><div class="sk sk-card curto"></div></div>`,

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
        <button class="btn" ${est.ocupado ? 'disabled' : ''}>${est.ocupado ? 'Enviando...' : 'Continuar'}</button>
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

  // ---------- Início ----------
  inicio: () => {
    const p = est.perfil || {}, sv = est.servicos;
    const hora = C.horaPronta(p), comPreco = sv.filter(s => +s.preco_atual > 0).length, ganho = hora ? C.ganhoMes(p, sv) : 0;
    const postou = !!p.arte?.exportou;
    const etapas = [
      ['hora', 'Descobrir quanto vale sua hora', hora ? `Sua hora vale ${C.real2(C.valorHora(p))}` : 'Leva 1 minuto', hora],
      ['servicos', 'Cadastrar seus serviços', comPreco ? `${comPreco} ${comPreco === 1 ? 'serviço' : 'serviços'} com preço` : 'Com quanto você cobra hoje', comPreco > 0],
      ['diagnostico', 'Ver quanto pode ganhar a mais', hora && comPreco ? (ganho > 0 ? `Até + ${C.real(ganho)} por mês` : 'Seus preços estão no ponto') : 'Sai sozinho dos passos acima', hora && comPreco > 0],
      ['artes', 'Criar sua tabela para postar', postou ? 'Tabela criada' : 'Pronta para o Instagram e WhatsApp', postou]
    ];
    const feitos = etapas.filter(e => e[3]).length, prox = etapas.find(e => !e[3]);
    const nome = p.nome ? esc(p.nome.split(' ')[0]) : '';
    return casca({ titulo: 'Preço Certo Unhas', cls: 'inicio', corpo: `
      <h2 class="ola">Olá${nome ? ', ' + nome : ''}!</h2>
      ${hora && comPreco ? `
      <section class="resumo">
        <div><small>Sua hora vale</small><b>${C.real2(C.valorHora(p))}</b></div>
        <div><small>Pode ganhar a mais</small><b>${ganho > 0 ? '+ ' + C.real(ganho) : 'No ponto'}</b><small>${ganho > 0 ? 'por mês' : ''}</small></div>
      </section>` : ''}
      <section class="cartao checklist" aria-labelledby="h-passos">
        <div class="ck-topo"><h2 id="h-passos">${feitos === 4 ? 'Tudo pronto!' : 'Seus primeiros passos'}</h2><span>${feitos} de 4</span></div>
        <div class="progresso" role="progressbar" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${feitos}" aria-label="Primeiros passos"><i style="width:${feitos * 25}%"></i></div>
        <ol>${etapas.map(([k, t, d, ok], i) => `<li><button data-ir="${k}" class="etapa ${ok ? 'ok' : ''} ${prox && prox[0] === k ? 'prox' : ''}">
          <span class="bola">${ok ? svg('check') : i + 1}</span><span class="et"><b>${t}</b><small>${esc(d)}</small></span>${svg('seta', 'seta')}</button></li>`).join('')}</ol>
        ${prox ? `<button class="btn" data-ir="${prox[0]}">${feitos ? 'Continuar' : 'Começar'}: ${prox[1].toLowerCase()}</button>` : ''}
      </section>
      <button class="cartao atalho-pro" data-ir="ferramentas">${svg('ferramentas')}<span><b>${pro() ? 'Suas ferramentas PRO' : 'Ferramentas PRO'}</b><small>Raio-X do lucro, plano de reajuste, avisos prontos e mais</small></span>${pro() ? svg('seta', 'seta') : '<span class="selo-pro">PRO</span>'}</button>` });
  },

  // ---------- Passo 1: Minha hora ----------
  hora: () => {
    const p = est.perfil, cf = p.custos_fixos || {}, det = C.somaDetalhes(p) > 0;
    return casca({ titulo: 'Preços', cls: 'calc', passo: passos(), corpo: `
      ${est.boasVindas ? `<div class="boas-vindas"><b>Bem-vinda!</b> Em 3 passos você descobre o preço certo de cada serviço. Começa aqui: quanto vale 1 hora do seu trabalho.</div>` : ''}
      <h2 class="tit">Quanto vale 1 hora sua</h2>
      <p class="sub">Tudo por mês. Pode ser aproximado, você muda quando quiser.</p>
      <section class="cartao">
        <h3>Custos fixos do estúdio</h3>
        <p class="nota">O que você paga todo mês, atendendo ou não. O material entra depois, em cada serviço.</p>
        ${campo('Total por mês', `data-h="custo.total" placeholder="0" ${det ? 'readonly aria-readonly="true"' : ''}`, det ? C.somaDetalhes(p) : cf.total, { pre: 'R$', dica: det ? 'Somando os detalhes abaixo.' : 'Aluguel, contas, MEI e outros juntos.' })}
        <details class="mais" ${det ? 'open' : ''}>
          <summary>Prefiro detalhar</summary>
          <div class="duas">${C.CUSTOS.map(([k, rot, dica]) => campo(rot, `data-h="custo.${k}" placeholder="0"`, cf[k] || '', { pre: 'R$', dica })).join('')}</div>
        </details>
      </section>
      <section class="cartao">
        <h3>Seu ganho e sua agenda</h3>
        ${campo('Quanto quer ganhar por mês', 'data-h="meta_ganho" placeholder="3.000"', p.meta_ganho, { pre: 'R$', dica: 'Livre, já pagos os custos. É o seu salário.' })}
        <div class="duas">
          ${campo('Dias de atendimento', 'data-h="dias_mes" placeholder="22"', p.dias_mes, { suf: 'por mês' })}
          ${campo('Horas por dia', 'data-h="horas_dia" placeholder="6"', p.horas_dia, { suf: 'horas', dica: 'Só com cliente na cadeira.' })}
        </div>
        <details class="mais">
          <summary>Maquininha e reserva</summary>
          <div class="duas">
            ${campo('Taxa média da maquininha', 'data-h="taxa_cartao"', p.taxa_cartao ?? 3.5, { suf: '%' })}
            ${campo('Reserva para imprevistos', 'data-h="reserva"', p.reserva ?? 10, { suf: '%', dica: 'Falta de cliente, férias, equipamento.' })}
          </div>
        </details>
      </section>`,
      acoes: `<div class="ao-vivo" id="res-hora" aria-live="polite"></div><div class="botoes"><button class="btn" data-ir="servicos">Continuar</button></div>` });
  },

  // ---------- Passo 2: Meus serviços ----------
  servicos: () => {
    const p = est.perfil, sv = est.servicos, cheio = !pro() && sv.length >= C.LIMITE_GRATIS;
    const nomes = new Set(sv.map(s => s.nome.toLowerCase()));
    const sugestoes = C.SUGESTOES.map((x, i) => [x, i]).filter(([x]) => !nomes.has(x[0].toLowerCase()));
    const adicionar = cheio ? `
      <div class="limite">${svg('trava')}<div><b>Você está usando os ${C.LIMITE_GRATIS} serviços do plano grátis.</b>
        <small>No PRO, serviços ilimitados com Raio-X de todos eles. Em breve.</small></div></div>`
      : est.outro ? `
      <form class="outro-form" id="f-outro">
        <label class="campo">Nome do serviço<input id="outro-nome" maxlength="${MAX_NOME}" required data-foco placeholder="Ex.: Unha de acrílico"><small class="cont" data-cont>0/${MAX_NOME}</small></label>
        <div class="botoes"><button type="button" class="btn alt" id="outro-cancelar">Cancelar</button><button class="btn">Adicionar</button></div>
      </form>`
      : `<div class="chips" role="group" aria-label="Adicionar serviço">
        ${sugestoes.map(([x, i]) => `<button class="chip" data-add="${i}" ${est.ocupado ? 'disabled' : ''}>+ ${x[0]}</button>`).join('')}
        <button class="chip" id="outro" ${est.ocupado ? 'disabled' : ''}>+ Outro serviço</button></div>
        ${pro() ? '' : `<p class="nota">${sv.length} de ${C.LIMITE_GRATIS} serviços do plano grátis.</p>`}`;
    return casca({ titulo: 'Preços', cls: 'calc', passo: passos(), corpo: `
      <h2 class="tit">Seus serviços</h2>
      <p class="sub">Preencha quanto você cobra hoje. O app mostra o preço certo de cada um.</p>
      ${C.horaPronta(p) ? '' : `<p class="msg erro">Falta o passo 1. <button class="link inline" data-ir="hora">Preencher Minha hora</button> para ver o preço certo.</p>`}
      ${msg()}
      ${sv.length ? `<div class="lista">${sv.map(cartaoServico).join('')}</div>` : ''}
      <section class="add ${sv.length ? '' : 'vazia'}">
        <h3>${sv.length ? 'Adicionar outro serviço' : 'Toque nos serviços que você faz'}</h3>
        ${adicionar}
      </section>`,
      acoes: `<div class="botoes"><button class="btn alt" data-ir="hora">Voltar</button><button class="btn" data-ir="diagnostico">Continuar</button></div>` });
  },

  // ---------- Passo 3: Diagnóstico ----------
  diagnostico: () => {
    const p = est.perfil, sv = est.servicos;
    const acoes = `<div class="botoes"><button class="btn alt" data-ir="servicos">Voltar</button><button class="btn" data-ir="artes">Criar minha tabela</button></div>`;
    const vazio = (t, k, b) => casca({ titulo: 'Preços', cls: 'calc', passo: passos(), acoes, corpo: `<h2 class="tit">Seu diagnóstico</h2>
      <div class="vazio-card"><p>${t}</p><button class="btn" data-ir="${k}">${b}</button></div>` });
    if (!C.horaPronta(p)) return vazio('Para ver o diagnóstico, falta preencher quanto vale a sua hora.', 'hora', 'Preencher Minha hora');
    const comp = sv.filter(s => +s.preco_atual > 0), sem = sv.length - comp.length;
    if (!comp.length) return vazio('Para ver o diagnóstico, preencha quanto você cobra hoje em pelo menos um serviço.', 'servicos', 'Ir para Meus serviços');
    const hv = C.valorHora(p), hf = C.horaFixa(p), ganho = C.ganhoMes(p, sv), perde = C.podePerder(p, sv);
    return casca({ titulo: 'Preços', cls: 'calc', passo: passos(), acoes, corpo: `
      <h2 class="tit">Seu diagnóstico</h2>
      ${ganho > 0 ? `
      <section class="rcard destaque">Com os preços certos, você pode ganhar até<div class="num">+ ${C.real(ganho)}<span>/mês</span></div>
        ${perde ? `<p>E mesmo se perder <b>${perde} ${perde === 1 ? 'atendimento' : 'atendimentos'}</b> por mês, ainda ganha mais do que hoje.</p>` : ''}</section>`
      : `<section class="rcard destaque">Seus preços já estão no ponto ou acima dele.<p>Revise quando seus custos ou sua meta mudarem.</p></section>`}
      ${sem ? `<p class="msg aviso">${sem} ${sem === 1 ? 'serviço está' : 'serviços estão'} sem o preço de hoje e ${sem === 1 ? 'ficou' : 'ficaram'} de fora. <button class="link inline" data-ir="servicos">Completar</button></p>` : ''}
      <section class="cartao tabela">
        <div class="tl cab"><span>Serviço</span><span>Cobra hoje</span><span>Preço certo</span></div>
        ${comp.map(s => { const c = C.precoCerto(p, s), k = C.podePerderServico(p, s), a = +s.preco_atual; return `
        <div class="tl"><span><b>${esc(s.nome)}</b></span>
          <span>${C.real(a)}</span><span class="${c > a ? 'sobe' : ''}">${c > a ? `<b>${C.real(c)}</b><small>+${C.real(c - a)}</small>` : `${C.real(c)}<small>${a > c ? 'acima: ótimo' : 'no ponto'}</small>`}</span>
          ${k ? `<p class="tl-nota">Mesmo perdendo ${k} de ${s.qtd_mes} atendimentos por mês, você ainda ganha mais.</p>` : ''}</div>`; }).join('')}
      </section>
      <section class="rcard">Sua hora de trabalho vale<div class="num">${C.real2(hv)}</div>
        <div class="hbar" aria-hidden="true"><i style="width:${hv ? hf / hv * 100 : 0}%"></i><i></i></div>
        <small>${C.real2(hf)} pagam seus custos fixos · ${C.real2(hv - hf)} são o seu ganho</small></section>
      ${ganho > 0 ? `
      <section class="cartao teaser">
        <h3>Como aumentar sem perder clientes</h3>
        <p class="nota">${pro() ? 'Monte o aumento em etapas, com datas e avisos prontos para as clientes.' : 'No PRO: plano de reajuste em etapas, avisos prontos para WhatsApp e stories e Raio-X de todos os serviços. R$ 37, pagamento único.'}</p>
        <button class="btn alt" data-ir="reajuste">Montar meu plano de reajuste</button>
      </section>` : ''}` });
  },

  artes: () => casca({ titulo: 'Sua tabela', cls: 'estudio', corpo: Artes.html() }),
  ferramentas: () => casca({ titulo: 'Ferramentas PRO', cls: 'pro-t', corpo: `<h2 class="tit">Ganhe mais com o que você já faz</h2><p class="sub">Ferramentas para cobrar o preço certo sem perder clientes.</p>${Pro.hub()}` }),
  raiox: () => casca({ titulo: 'Raio-X do lucro', voltar: 'ferramentas', cls: 'pro-t', corpo: Pro.raiox() }),
  reajuste: () => casca({ titulo: 'Plano de reajuste', voltar: 'ferramentas', cls: 'pro-t', corpo: Pro.reajuste() }),
  avisos: () => casca({ titulo: 'Avisos prontos', voltar: 'ferramentas', cls: 'pro-t', corpo: Pro.avisos() }),
  desconto: () => casca({ titulo: 'Desconto e meta', voltar: 'ferramentas', cls: 'pro-t', corpo: Pro.desconto() }),

  // ---------- Perfil ----------
  perfil: () => {
    const p = est.perfil || {};
    const ini = ((p.estudio || p.nome || p.email || '?').split(/\s+/).filter(w => w.length > 2).map(w => w[0]).join('') || (p.email || '?')[0]).slice(0, 2).toUpperCase();
    const instalado = window.matchMedia('(display-mode: standalone)').matches;
    return casca({ titulo: 'Perfil', cls: 'perfil', corpo: `
      <section class="quem"><span class="avatar">${esc(ini)}</span><div><b>${esc(p.nome || 'Seu nome')}</b><small>${esc(p.email || '')}</small>
        <span class="selo ${pro() ? 'pro' : ''}">${pro() ? 'Plano PRO' : 'Plano grátis'}</span></div></section>
      <section class="cartao">
        <h3>Seu estúdio</h3>
        <p class="nota">Aparece na sua tabela de preços. Salva sozinho.</p>
        <label class="campo">Seu nome<input data-pf="nome" maxlength="80" value="${esc(p.nome)}" autocomplete="given-name"></label>
        <label class="campo">Nome do estúdio<input data-pf="estudio" maxlength="80" value="${esc(p.estudio)}"></label>
        <label class="campo">WhatsApp<input data-pf="whatsapp" maxlength="30" inputmode="tel" value="${esc(p.whatsapp)}" placeholder="(11) 9 0000-0000"></label>
        <label class="campo">Instagram<input data-pf="instagram" maxlength="60" value="${esc(p.instagram)}" placeholder="@seuestudio"></label>
        <label class="campo">Endereço<input data-pf="endereco" maxlength="120" value="${esc(p.endereco)}" placeholder="Rua, número · bairro"></label>
      </section>
      ${instalado ? '' : `
      <section class="cartao">
        <h3>Tenha o app na tela do celular</h3>
        <p class="nota" id="instalar-txt">${instalarTexto()}</p>
        <button class="btn alt" id="btn-instalar" ${promptInstalar ? '' : 'hidden'}>Instalar app</button>
      </section>`}
      ${pro() || p.pack_canva ? `
      <section class="cartao bonus">
        <h3>Seus materiais</h3>
        ${pro() ? `<a class="item-bonus" href="${GUIA_URL}" target="_blank" rel="noopener"><b>Guia Preço Certo Unhas</b><small>PDF: como cobrar, reajustar e responder clientes</small><span aria-hidden="true">›</span></a>` : ''}
        ${pro() && COMUNIDADE_URL ? `<a class="item-bonus" href="${COMUNIDADE_URL}" target="_blank" rel="noopener"><b>Comunidade de avisos</b><small>No WhatsApp: novidades e dicas, sem bate-papo</small><span aria-hidden="true">›</span></a>` : ''}
        ${p.pack_canva && PACK_CANVA_URL ? `<a class="item-bonus" href="${PACK_CANVA_URL}" target="_blank" rel="noopener"><b>Pack Canva Unhas</b><small>20 modelos para editar no Canva</small><span aria-hidden="true">›</span></a>` : ''}
      </section>` : ''}
      ${SUPORTE_URL ? `<a class="btn alt suporte" href="${SUPORTE_URL}" target="_blank" rel="noopener">Falar com o suporte</a>` : ''}
      <nav class="links-perfil" aria-label="Informações">
        <a href="/termos.html">Termos de uso</a><a href="/privacidade.html">Política de privacidade</a>
      </nav>
      <button class="btn sair" id="sair">Sair da conta</button>` });
  }
};

// ============================================================
// Meus serviços: cartão recolhível
// ============================================================
function cartaoServico(s) {
  const aberto = est.abertos.has(s.id), g = s.grupo || C.GRUPOS[0];
  const grupos = [...new Set([...C.GRUPOS, ...est.servicos.map(x => x.grupo).filter(Boolean)])];
  return `
  <article class="svc ${aberto ? 'aberto' : ''}" data-id="${s.id}">
    <div class="svc-cab"><b class="svc-nome">${esc(s.nome)}</b><button class="svc-grupo" data-abrir="${s.id}" data-foco-grupo aria-label="Grupo: ${esc(g)}. Tocar para trocar"><small>Grupo</small><span>${esc(g)}</span></button></div>
    <div class="svc-linha">
      ${campo('Você cobra hoje', 'data-s="preco_atual" placeholder="0"', +s.preco_atual ? s.preco_atual : '', { pre: 'R$', cls: 'cobra' })}
      <div class="svc-certo" id="c-${s.id}"></div>
    </div>
    <div class="pills" id="o-${s.id}" aria-live="polite"></div>
    <button class="detalhes" data-abrir="${s.id}" aria-expanded="${aberto}" aria-controls="d-${s.id}">${aberto ? 'Fechar detalhes' : 'Editar detalhes'} <span aria-hidden="true">${aberto ? '▴' : '▾'}</span></button>
    <div class="svc-det" id="d-${s.id}" ${aberto ? '' : 'hidden'}>
      <label class="campo">Nome do serviço<input data-s="nome" maxlength="${MAX_NOME}" value="${esc(s.nome)}"><small class="cont" data-cont>${s.nome.length}/${MAX_NOME}</small></label>
      <div class="duas">
        ${campo('Tempo que leva', 'data-s="minutos"', s.minutos, { suf: 'min' })}
        ${campo('Material gasto', 'data-s="material"', s.material, { pre: 'R$' })}
        ${campo('Quantos por mês', 'data-s="qtd_mes"', s.qtd_mes, { suf: 'vezes' })}
        ${campo('Concorrente cobra', 'data-s="preco_concorrente" placeholder="opcional"', s.preco_concorrente, { pre: 'R$' })}
      </div>
      <label class="campo">Grupo na tabela de preços
        <select data-grupo>${grupos.map(x => `<option ${x === g ? 'selected' : ''}>${esc(x)}</option>`).join('')}<option value="*">Outro grupo...</option></select>
      </label>
      <label class="campo grupo-outro" hidden>Nome do grupo<input data-grupo-outro maxlength="${MAX_GRUPO}" placeholder="Ex.: Pacotes"><small class="cont" data-cont>0/${MAX_GRUPO}</small></label>
      <p class="minimo" id="m-${s.id}"></p>
      <button class="link perigo" data-del="${s.id}">Remover serviço</button>
    </div>
  </article>`;
}

// ============================================================
// Atualização ao vivo (sem redesenhar, para não perder o foco)
// ============================================================
function atualizarHora() {
  const p = est.perfil, el = document.getElementById('res-hora');
  if (!el) return;
  if (!C.horaPronta(p)) { el.innerHTML = `<span class="av-vazio">Preencha quanto quer ganhar, os dias e as horas para ver o valor da sua hora.</span>`; return; }
  const hv = C.valorHora(p), hf = C.horaFixa(p);
  el.innerHTML = `<span>Sua hora vale</span><b>${C.real2(hv)}</b><small>${C.real2(hf)} custos · ${C.real2(hv - hf)} seu ganho</small>`;
  const tot = document.querySelector('[data-h="custo.total"]');
  if (tot && tot.readOnly) tot.value = num(C.somaDetalhes(p));
}
function atualizarServico(s) {
  const c = document.getElementById('c-' + s.id), o = document.getElementById('o-' + s.id), m = document.getElementById('m-' + s.id);
  if (!c) return;
  if (!C.horaPronta(est.perfil)) { c.innerHTML = '<small>Preço certo</small><b>—</b>'; o.innerHTML = '<span class="pill info">Preencha Minha hora para ver o preço certo</span>'; return; }
  c.innerHTML = `<small>Preço certo</small><b>${C.real(C.precoCerto(est.perfil, s))}</b>`;
  o.innerHTML = selos(C.situacao(est.perfil, s));
  if (m) m.textContent = `Abaixo de ${C.real2(C.precoMinimo(est.perfil, s))} você tem prejuízo neste serviço.`;
}

// ============================================================
// Avisos rápidos (toast) e salvamento automático
// ============================================================
function toast(t, acao) {
  const el = document.getElementById('toast'); if (!el) return;
  el.innerHTML = `<span>${esc(t)}</span>${acao ? `<button id="toast-acao">${esc(acao.rotulo)}</button>` : ''}`;
  el.hidden = false; toast.acao = acao?.fn || null;
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; toast.acao = null; }, acao ? 5500 : 3000);
}
const pendentes = new Map();
let salvando = 0;
function indicador(t, erro) {
  const el = document.getElementById('salvo');
  if (el) { el.textContent = t; el.classList.toggle('erro', !!erro); }
}
function agendar(chave, fn, ms = 700, silencioso = false) {
  clearTimeout(pendentes.get(chave)?.t);
  if (!silencioso) indicador('Salvando...');
  pendentes.set(chave, { fn, t: setTimeout(() => executar(chave), ms) });
}
function cancelar(chave) { clearTimeout(pendentes.get(chave)?.t); pendentes.delete(chave); }
async function executar(chave) {
  const p = pendentes.get(chave); if (!p) return;
  pendentes.delete(chave); clearTimeout(p.t); salvando++;
  try { await p.fn(); if (!--salvando && !pendentes.size) indicador('Salvo ✓'); }
  catch (e) {
    salvando--;
    if (e.status === 401) { await sair(); return ir('entrar', { erro: 'Sua sessão terminou. Entre de novo.' }); }
    indicador('Não salvou', true); toast('Não foi possível salvar: ' + e.message);
  }
}
function salvarPendentes() { [...pendentes.keys()].forEach(executar); }
window.addEventListener('pagehide', salvarPendentes);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') salvarPendentes(); });

const MAX_NOME = 30, MAX_GRUPO = 20;
const LIMITES_HORA = { meta_ganho: [1, 1e6], dias_mes: [1, 31], horas_dia: [0.5, 16], taxa_cartao: [0, 49], reserva: [0, 49] };
const LIMITES_SV = { minutos: [1, 600], material: [0, 1e5], preco_atual: [0, 1e5], qtd_mes: [0, 1e4], preco_concorrente: [0, 1e5] };
function marcar(inp, ok, txt) {
  inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
  const lab = inp.closest('.campo'); let e = lab?.querySelector('.err');
  if (!ok && lab && !e) { e = document.createElement('small'); e.className = 'err'; lab.append(e); }
  if (e) { e.textContent = ok ? '' : txt; e.hidden = ok; }
}
const salvarHora = () => { const p = est.perfil; agendar('hora', () => db('perfis?id=eq.' + uid(), { method: 'PATCH', prefer: 'return=minimal', body: {
  custos_fixos: p.custos_fixos || {}, meta_ganho: p.meta_ganho ?? null, dias_mes: p.dias_mes ?? null,
  horas_dia: p.horas_dia ?? null, taxa_cartao: p.taxa_cartao ?? 3.5, reserva: p.reserva ?? 10 } })); };
const salvarServico = s => agendar('sv:' + s.id, () => db('servicos?id=eq.' + s.id, { method: 'PATCH', prefer: 'return=minimal', body: {
  nome: s.nome, minutos: s.minutos, material: s.material, preco_atual: s.preco_atual, qtd_mes: s.qtd_mes, preco_concorrente: s.preco_concorrente, grupo: s.grupo } }));

// ============================================================
// Eventos
// ============================================================
app.addEventListener('input', e => {
  const t = e.target;
  const cont = t.parentElement?.querySelector('[data-cont]'); if (cont && t.maxLength > 0) cont.textContent = `${t.value.length}/${t.maxLength}`;
  if (t.dataset.h && !t.readOnly) {
    const p = est.perfil, [k, sub] = t.dataset.h.split('.');
    const v = C.numero(t.value);
    if (k === 'custo') {
      const ok = v === null || v >= 0; marcar(t, ok, 'Valor inválido'); if (!ok) return;
      p.custos_fixos = { ...(p.custos_fixos || {}), [sub]: v ?? 0 };
      if (sub !== 'total') { const tot = document.querySelector('[data-h="custo.total"]'); const det = C.somaDetalhes(p) > 0;
        if (tot) { tot.readOnly = det; tot.closest('.campo').querySelector('small').textContent = det ? 'Somando os detalhes abaixo.' : 'Aluguel, contas, MEI e outros juntos.'; if (!det) tot.value = num(p.custos_fixos.total); } }
    } else {
      const [mn, mx] = LIMITES_HORA[k];
      const ok = v === null ? !['taxa_cartao', 'reserva'].includes(k) : v >= mn && v <= mx;
      marcar(t, ok, { meta_ganho: 'Digite um valor maior que zero', dias_mes: 'Entre 1 e 31 dias', horas_dia: 'Entre 0,5 e 16 horas' }[k] || 'Entre 0 e 49%');
      if (!ok) return;
      p[k] = k === 'dias_mes' && v !== null ? Math.round(v) : v;
    }
    atualizarHora(); salvarHora();
  }
  if (Pro.TELAS.includes(est.tela) && Pro.entrada(t)) return;
  if (t.dataset.pf && est.tela === 'perfil') {
    const k = t.dataset.pf; est.perfil[k] = t.value.trim() || null;
    agendar('pf:' + k, () => db('perfis?id=eq.' + uid(), { method: 'PATCH', prefer: 'return=minimal', body: { [k]: est.perfil[k] } }));
    return;
  }
  if (est.tela === 'artes') Artes.entrada(t);
  if (t.dataset.grupoOutro !== undefined) {
    const s = est.servicos.find(x => x.id === t.closest('.svc')?.dataset.id), v = t.value.trim().slice(0, MAX_GRUPO);
    if (!s || !v) return;
    s.grupo = v; t.closest('.svc').querySelector('.svc-grupo span').textContent = v; salvarServico(s);
    return;
  }
  if (t.dataset.s) {
    const s = est.servicos.find(x => x.id === t.closest('.svc')?.dataset.id), k = t.dataset.s;
    if (!s) return;
    if (k === 'nome') {
      const v = t.value.trim(); marcar(t, !!v, 'Dê um nome ao serviço'); if (!v) return;
      s.nome = v; t.closest('.svc').querySelector('.svc-nome').textContent = v;
    } else {
      const v = C.numero(t.value), [mn, mx] = LIMITES_SV[k];
      const vazio = v === null && ['preco_concorrente', 'preco_atual', 'material', 'qtd_mes'].includes(k);
      const ok = vazio || (v !== null && v >= mn && v <= mx);
      marcar(t, ok, k === 'minutos' ? 'Entre 1 e 600 minutos' : 'Valor inválido'); if (!ok) return;
      s[k] = vazio ? (k === 'preco_concorrente' ? null : 0) : ['minutos', 'qtd_mes'].includes(k) ? Math.round(v) : v;
    }
    atualizarServico(s); salvarServico(s);
  }
});

// Ao sair do campo, mostra o número no formato brasileiro (1.200)
app.addEventListener('focusout', e => {
  const t = e.target;
  if (!(t.dataset.h || (t.dataset.s && t.dataset.s !== 'nome')) || t.readOnly || t.getAttribute('aria-invalid') === 'true') return;
  const v = C.numero(t.value); if (v !== null) t.value = num(v);
});

app.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('select[data-grupo]')) {
    const box = t.closest('.svc'), s = est.servicos.find(x => x.id === box?.dataset.id), outro = box.querySelector('.grupo-outro');
    if (!s) return;
    if (t.value === '*') { outro.hidden = false; outro.querySelector('input').focus(); return; }
    outro.hidden = true; s.grupo = t.value; box.querySelector('.svc-grupo span').textContent = t.value; salvarServico(s);
    return;
  }
  if (Pro.TELAS.includes(est.tela)) { const r = Pro.mudanca(t); if (r === 'redesenhar') redesenhar(); if (r) return; }
  if (est.tela === 'artes') Artes.mudanca(t);
});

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
    await tentar(async () => { await confirmarCodigo(est.email, cod); evento('login'); await abrirApp(); }, 'codigo');
  }
  if (f.id === 'f-outro') {
    const nome = f.querySelector('#outro-nome').value.trim();
    if (!nome) return f.querySelector('#outro-nome').focus();
    est.outro = false; await adicionarServico(nome, 60, 5, C.GRUPOS[0], true);
  }
});

app.addEventListener('click', async e => {
  if (e.target.matches('.folha-fundo')) return fecharFolha();
  if (e.target.closest('#toast-acao')) { const f = toast.acao; document.getElementById('toast').hidden = true; toast.acao = null; f?.(); return; }
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.hasAttribute('data-fechar-folha')) return fecharFolha();
  if (b.dataset.paywall) return abrirFolha(b.dataset.paywall);
  if (b.id === 'pw-comprar' && b.tagName === 'BUTTON') { evento('pro_quero', {}); return toast('O PRO abre no lançamento. Em breve!'); }
  if (b.id === 'pw-ja') return atualizarPlano();
  if (b.dataset.ir) return navegar(b.dataset.ir);
  if (Pro.TELAS.includes(est.tela)) {
    const r = Pro.clique(b);
    if (r === 'redesenhar') return redesenhar();
    if (r === 'tabela-novos') { Artes.usarNovos(Pro.avisoPlano()); return navegar('artes'); }
    if (r) return;
  }
  if (b.id === 'trocar') return ir('entrar');
  if (b.id === 'reenviar' && est.espera <= 0) return tentar(async () => { await enviarCodigo(est.email); iniciarEspera(); ir('codigo', { aviso: 'Código reenviado.' }); }, 'codigo');
  if (b.id === 'sair') { salvarPendentes(); await sair(); est.perfil = null; est.servicos = []; est.abertos.clear(); Artes.sair(); history.replaceState(null, '', location.pathname); return ir('entrar'); }
  if (b.id === 'btn-instalar' && promptInstalar) { promptInstalar.prompt(); promptInstalar = null; b.hidden = true; return; }
  if (est.tela === 'artes' && await Artes.clique(b)) return;
  if (b.id === 'outro') { est.outro = true; return desenhar(); }
  if (b.id === 'outro-cancelar') { est.outro = false; return desenhar(); }
  if (b.dataset.add !== undefined) {
    const [nome, minutos, material, gi] = C.SUGESTOES[+b.dataset.add];
    return adicionarServico(nome, minutos, material, C.GRUPOS[gi]);
  }
  if (b.dataset.abrir) {
    const id = b.dataset.abrir, card = b.closest('.svc'), grupo = b.hasAttribute('data-foco-grupo');
    const aberto = grupo ? true : !est.abertos.has(id);
    const marcar_ = (el, on) => { el.classList.toggle('aberto', on); el.querySelector('.svc-det').hidden = !on;
      const bt = el.querySelector('.detalhes'); bt.setAttribute('aria-expanded', on); bt.innerHTML = `${on ? 'Fechar detalhes' : 'Editar detalhes'} <span aria-hidden="true">${on ? '▴' : '▾'}</span>`; };
    // Só um serviço aberto por vez, para a lista não ficar longa
    document.querySelectorAll('.svc.aberto').forEach(el => { if (el !== card) marcar_(el, false); });
    est.abertos.clear(); if (aberto) est.abertos.add(id);
    marcar_(card, aberto);
    if (aberto) { card.scrollIntoView({ block: 'start', behavior: 'smooth' }); if (grupo) setTimeout(() => card.querySelector('select[data-grupo]')?.focus({ preventScroll: true }), 250); }
    return;
  }
  if (b.dataset.del) return removerServico(b.dataset.del);
});

function redesenhar() { const y = scrollY; desenhar(); scrollTo(0, y); }
function abrirFolha(origem) { est.folha = true; desenhar(); evento('pro_paywall', { origem }); document.querySelector('.folha .btn')?.focus(); }
function fecharFolha() { est.folha = false; const y = scrollY; desenhar(); scrollTo(0, y); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && est.folha) fecharFolha(); });
async function atualizarPlano() {
  try { const r = await db('perfis?select=*&id=eq.' + uid()); if (r[0]) est.perfil = { ...est.perfil, plano: r[0].plano }; } catch {}
  if (pro()) { est.folha = false; desenhar(); toast('Pronto! Seu PRO está liberado.'); }
  else toast('Ainda não encontramos a compra neste e-mail. Pode levar alguns minutos.');
}

async function adicionarServico(nome, minutos, material, grupo, abrir = false) {
  if (!pro() && est.servicos.length >= C.LIMITE_GRATIS) return;
  const ordem = est.servicos.reduce((m, s) => Math.max(m, s.ordem || 0), 0) + 1;
  let novo = null;
  await tentar(async () => {
    const r = await db('servicos', { method: 'POST', prefer: 'return=representation', body: { nome, minutos, material, preco_atual: 0, qtd_mes: 10, ordem, grupo } });
    novo = r[0]; est.servicos.push(novo); if (abrir) { est.abertos.clear(); est.abertos.add(novo.id); } evento('servico_add', { nome });
  }, 'servicos');
  if (!novo) return;
  const card = document.querySelector(`.svc[data-id="${novo.id}"]`);
  if (card) { card.scrollIntoView({ block: 'center', behavior: 'smooth' }); card.querySelector('[data-s="preco_atual"]')?.focus({ preventScroll: true }); }
  toast(`${nome} adicionado. Preencha quanto você cobra.`);
}

// Remove na hora e permite desfazer; o banco só apaga depois de alguns segundos
function removerServico(id) {
  const i = est.servicos.findIndex(x => x.id === id); if (i < 0) return;
  const s = est.servicos[i];
  cancelar('sv:' + id);
  est.servicos.splice(i, 1); desenhar();
  agendar('del:' + id, () => db('servicos?id=eq.' + id, { method: 'DELETE', prefer: 'return=minimal' }), 5500, true);
  toast(`${s.nome} removido.`, { rotulo: 'Desfazer', fn: () => { cancelar('del:' + id); est.servicos.splice(i, 0, s); indicador(''); desenhar(); } });
}

async function tentar(fn, telaErro) {
  est.ocupado = true; est.erro = ''; desenhar();
  try { await fn(); }
  catch (err) {
    if (err.status === 401 && TELAS_APP.includes(telaErro)) { await sair(); est.ocupado = false; return ir('entrar', { erro: 'Sua sessão terminou. Entre de novo.' }); }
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

async function abrirApp() {
  const s = sessaoAtual();
  if (!s) return ir('entrar');
  const [perfis, servicos] = await Promise.all([
    db('perfis?select=*&id=eq.' + s.user.id),
    db('servicos?select=*&order=ordem.asc,criado_em.asc')
  ]);
  est.perfil = perfis[0] || { email: s.user.email, plano: 'gratis', custos_fixos: {} };
  est.servicos = servicos || [];
  let t = telaDoEndereco();
  // Primeiro acesso: começa direto no passo 1, com boas-vindas
  if (t === 'inicio' && !C.horaPronta(est.perfil) && !est.servicos.length) { t = 'hora'; est.boasVindas = true; history.replaceState(null, '', location.pathname + '#hora'); }
  ir(t);
  try { const k = 'pcu.pro.ok.' + s.user.id; if (pro() && !localStorage.getItem(k)) { localStorage.setItem(k, '1'); setTimeout(() => toast('Bem-vinda ao PRO! Suas ferramentas estão na aba PRO.'), 400); } } catch {}
  if (Pro.TELAS.includes(t) && !pro()) { history.replaceState(null, '', location.pathname + '#ferramentas'); return ir('ferramentas'); }
  if (t === 'artes') Artes.entrar();
  if (t === 'diagnostico') evento('diagnostico');
}

// ---------- App instalável ----------
let promptInstalar = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); promptInstalar = e;
  const b = document.getElementById('btn-instalar'); if (b) b.hidden = false;
  const t = document.getElementById('instalar-txt'); if (t) t.textContent = instalarTexto();
});
function instalarTexto() {
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return 'No iPhone: toque no botão de compartilhar do Safari e depois em "Adicionar à Tela de Início".';
  if (promptInstalar) return 'Toque no botão abaixo para colocar o ícone na tela inicial.';
  return 'No Android: abra o menu do Chrome (três pontinhos) e toque em "Instalar app" ou "Adicionar à tela inicial".';
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/app/sw.js', { scope: '/app/' }).catch(() => {});

Artes.iniciar({ est, pro, uid, esc, num, db, agendar, evento, desenhar, toast, abrirFolha: o => abrirFolha(o), precoNovo: s => Pro.precoNovo(s), temPlano: () => Pro.temPlano() });
Pro.iniciar({ est, pro, uid, esc, num, db, agendar, evento, toast });

// ---------- Início ----------
(async () => {
  try {
    if (await sessaoDoLink()) { evento('login', { via: 'link' }); return await abrirApp(); }
  } catch (e) { return ir('entrar', { erro: e.message }); }
  if (!sessaoAtual()) return ir('entrar');
  try { await abrirApp(); } catch (e) { await sair(); ir('entrar', { erro: e.status === 401 || e.status === 400 ? 'Sua sessão terminou. Entre de novo.' : e.message }); }
})();
