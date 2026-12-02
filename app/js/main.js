import { enviarCodigo, confirmarCodigo, sessaoDoLink, sessaoAtual, sair, db, evento } from './supa.js';
import * as C from './calc.js';
import * as A from './arte.js';

const app = document.getElementById('app');
const est = { tela: 'carregando', email: '', perfil: null, servicos: [], erro: '', aviso: '', espera: 0, ocupado: false };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const logo = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16 16 4h12v12L16 28z" fill="#c08a2e"/><circle cx="22" cy="10" r="2.6" fill="#fff"/></svg>`;
const pro = () => est.perfil?.plano === 'pro';
const uid = () => sessaoAtual()?.user?.id;
const TELAS_APP = ['painel', 'hora', 'servicos', 'diagnostico', 'artes'];

function ir(tela, extra = {}) { Object.assign(est, { tela, erro: '', aviso: '' }, extra); desenhar(); }

// Telas do app ficam no endereço (#hora etc.), para o botão voltar do celular funcionar
function navegar(tela) {
  salvarPendentes();
  const h = tela === 'painel' ? '' : '#' + tela;
  if (location.hash !== h) history.pushState(null, '', location.pathname + location.search + h);
  ir(tela); scrollTo(0, 0);
  if (tela === 'artes') A.carregarFontes().then(pintarArte);
  if (tela === 'diagnostico') evento('diagnostico', { ganho: Math.round(C.ganhoMes(est.perfil, est.servicos)), servicos: est.servicos.length });
}
window.addEventListener('popstate', () => {
  if (!TELAS_APP.includes(est.tela)) return;
  salvarPendentes();
  ir(telaDoEndereco());
});
const telaDoEndereco = () => { const t = location.hash.slice(1); return TELAS_APP.includes(t) ? t : 'painel'; };

function desenhar() {
  const t = telas[est.tela] || telas.entrar;
  app.innerHTML = t();
  const foco = app.querySelector('[data-foco]');
  if (foco) foco.focus();
  if (est.tela === 'hora') atualizarHora();
  if (est.tela === 'servicos') est.servicos.forEach(atualizarServico);
  if (est.tela === 'artes') pintarArte();
}

const msg = () => `${est.erro ? `<p class="msg erro" role="alert">${esc(est.erro)}</p>` : ''}${est.aviso ? `<p class="msg ok" role="status">${esc(est.aviso)}</p>` : ''}`;
const num = v => (v === null || v === undefined || v === '' ? '' : String(v).replace('.', ','));
const selos = l => l.map(([t, x]) => `<span class="pill ${t}">${esc(x)}</span>`).join('');

function cabecalho(atual) {
  const passos = [['hora', 'Minha hora'], ['servicos', 'Meus serviços'], ['diagnostico', 'Diagnóstico']];
  return `<header class="barra"><button class="link" data-ir="painel">‹ Painel</button><span class="salvo" id="salvo" aria-live="polite"></span></header>
    <nav class="passos" aria-label="Passos da calculadora">${passos.map(([k, t], i) =>
      `<button data-ir="${k}" class="${k === atual ? 'on' : ''}" ${k === atual ? 'aria-current="step"' : ''}><i>${i + 1}</i>${t}</button>`).join('')}</nav>`;
}

const campo = (rot, attrs, valor, { pre = '', suf = '', dica = '', cls = '' } = {}) => `
  <label class="campo ${cls}">${rot}
    <span class="entrada">${pre ? `<i>${pre}</i>` : ''}<input ${attrs} inputmode="decimal" autocomplete="off" value="${esc(num(valor))}">${suf ? `<i>${suf}</i>` : ''}</span>
    ${dica ? `<small>${dica}</small>` : ''}</label>`;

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
    const pronta = C.horaPronta(p), temSv = est.servicos.some(s => +s.preco_atual > 0);
    const prox = !pronta ? ['hora', 'Comece pela sua hora', 'Em 1 minuto você descobre quanto vale 1 hora do seu trabalho.']
      : !est.servicos.length ? ['servicos', 'Agora, seus serviços', `Sua hora vale ${C.real2(C.valorHora(p))}. Cadastre o que você faz e veja o preço certo de cada um.`]
      : !temSv ? ['servicos', 'Falta o preço de hoje', 'Preencha quanto você cobra hoje em cada serviço para ver o diagnóstico.']
      : ['diagnostico', 'Seu diagnóstico está pronto', C.ganhoMes(p, est.servicos) > 0 ? `Você pode ganhar até ${C.real(C.ganhoMes(p, est.servicos))} a mais por mês.` : 'Veja como estão seus preços.'];
    const itens = [
      ['Minha hora', pronta ? C.real2(C.valorHora(p)) + ' por hora' : 'Quanto vale 1 hora sua', 'hora'],
      ['Meus serviços', est.servicos.length ? `${est.servicos.length} ${est.servicos.length === 1 ? 'serviço' : 'serviços'}` : 'Preço mínimo e preço certo', 'servicos'],
      ['Diagnóstico', 'Quanto você pode ganhar a mais', 'diagnostico'],
      ['Estúdio de artes', 'Sua tabela pronta para postar', 'artes'], ['Raio-X do lucro', 'Todos os serviços', 4, 1],
      ['Plano de reajuste', 'Aumentar sem perder clientes', 4, 1], ['Avisos prontos', 'WhatsApp e stories', 4, 1],
      ['Desconto e meta', 'Antes de responder a cliente', 4, 1]];
    return `
    <main class="tela painel">
      <header class="barra">
        <div class="topo">${logo}<span>Preço Certo Unhas</span></div>
        <button class="link" id="sair">Sair</button>
      </header>
      <h1>Olá${p.nome ? ', ' + esc(p.nome.split(' ')[0]) : ''}!</h1>
      <p class="sub"><span class="selo ${pro() ? 'pro' : ''}">${pro() ? 'Plano PRO' : 'Plano grátis'}</span> ${esc(p.email || '')}</p>
      ${msg()}
      <button class="proximo" data-ir="${prox[0]}"><small>Próximo passo</small><b>${prox[1]}</b><span>${esc(prox[2])}</span><i aria-hidden="true">›</i></button>
      <section class="grade">
        ${itens.map(i => typeof i[2] === 'string'
          ? `<button class="bloco ativo" data-ir="${i[2]}"><b>${i[0]}</b><span>${esc(i[1])}</span><small>Abrir ›</small></button>`
          : `<div class="bloco ${i[3] && !pro() ? 'trava' : ''}"><b>${i[0]}</b><span>${i[1]}</span><small>${i[3] && !pro() ? 'PRO' : 'Chega na etapa ' + i[2]}</small></div>`).join('')}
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
  },

  hora: () => {
    const p = est.perfil, cf = p.custos_fixos || {};
    return `
    <main class="tela calc" id="t-hora">
      ${cabecalho('hora')}
      <h1>Quanto vale 1 hora sua</h1>
      <p class="sub">Tudo por mês. Pode ser um valor aproximado, você muda quando quiser.</p>
      <section class="cartao">
        <h2>Custos fixos do estúdio</h2>
        <p class="nota">O que você paga todo mês, atendendo ou não. Material de cada serviço entra depois.</p>
        <div class="duas">${C.CUSTOS.map(([k, rot, dica]) => campo(rot, `data-h="custo.${k}" placeholder="0"`, cf[k], { pre: 'R$', dica })).join('')}</div>
      </section>
      <section class="cartao">
        <h2>Seu ganho e sua agenda</h2>
        <div class="duas">
          ${campo('Quanto quer ganhar por mês', 'data-h="meta_ganho" placeholder="3.000"', p.meta_ganho, { pre: 'R$', dica: 'Livre, já pagos os custos fixos. É o seu salário.' })}
          ${campo('Dias que atende por mês', 'data-h="dias_mes" placeholder="22"', p.dias_mes, { suf: 'dias' })}
          ${campo('Horas de atendimento por dia', 'data-h="horas_dia" placeholder="6"', p.horas_dia, { suf: 'horas', dica: 'Só o tempo com cliente na cadeira.' })}
        </div>
        <details class="mais">
          <summary>Maquininha e reserva</summary>
          <div class="duas">
            ${campo('Taxa média da maquininha', 'data-h="taxa_cartao"', p.taxa_cartao ?? 3.5, { suf: '%' })}
            ${campo('Reserva para imprevistos', 'data-h="reserva"', p.reserva ?? 10, { suf: '%', dica: 'Falta de cliente, férias, equipamento que quebra.' })}
          </div>
        </details>
      </section>
      <section class="resultado" id="res-hora" aria-live="polite"></section>
      <button class="btn" data-ir="servicos">Próximo: meus serviços</button>
    </main>`;
  },

  servicos: () => {
    const p = est.perfil, sv = est.servicos, cheio = !pro() && sv.length >= C.LIMITE_GRATIS;
    const nomes = new Set(sv.map(s => s.nome.toLowerCase()));
    return `
    <main class="tela calc" id="t-servicos">
      ${cabecalho('servicos')}
      <h1>Seus serviços</h1>
      <p class="sub">Toque no serviço que você faz e preencha quanto cobra hoje. O app mostra o preço certo.</p>
      ${C.horaPronta(p) ? '' : `<p class="msg erro">Antes, preencha <button class="link inline" data-ir="hora">Minha hora</button>. Sem ela não dá para calcular o preço certo.</p>`}
      ${msg()}
      <div class="chips" role="group" aria-label="Adicionar serviço">
        ${C.SUGESTOES.filter(([n]) => !nomes.has(n.toLowerCase())).map(([n], i) => `<button class="chip" data-add="${C.SUGESTOES.findIndex(x => x[0] === n)}" ${cheio || est.ocupado ? 'disabled' : ''}>+ ${n}</button>`).join('')}
        <button class="chip" data-add="-1" ${cheio || est.ocupado ? 'disabled' : ''}>+ Outro</button>
      </div>
      ${pro() ? '' : cheio
        ? `<p class="trava-msg">No plano grátis, até ${C.LIMITE_GRATIS} serviços. No PRO, ilimitados, com Raio-X de todos eles.</p>`
        : `<p class="nota">${sv.length} de ${C.LIMITE_GRATIS} serviços do plano grátis.</p>`}
      <div class="lista">
        ${sv.length ? sv.map(s => `
        <article class="svc" data-id="${s.id}">
          <div class="svh"><input aria-label="Nome do serviço" data-s="nome" maxlength="60" value="${esc(s.nome)}"><button class="x" data-del="${s.id}" aria-label="Remover ${esc(s.nome)}">×</button></div>
          <div class="g5">
            ${campo('Quanto você cobra hoje', 'data-s="preco_atual" placeholder="0"', +s.preco_atual ? s.preco_atual : '', { pre: 'R$', cls: 'full' })}
            ${campo('Tempo que leva', 'data-s="minutos"', s.minutos, { suf: 'min' })}
            ${campo('Material gasto', 'data-s="material"', s.material, { pre: 'R$' })}
            ${campo('Quantos por mês', 'data-s="qtd_mes"', s.qtd_mes, { suf: 'vezes' })}
            ${campo('Concorrente cobra', 'data-s="preco_concorrente" placeholder="opcional"', s.preco_concorrente, { pre: 'R$' })}
          </div>
          <div class="saida" id="o-${s.id}" aria-live="polite"></div>
        </article>`).join('') : '<p class="vazio">Nenhum serviço ainda. Toque em um dos botões acima.</p>'}
      </div>
      <button class="btn" data-ir="diagnostico" ${sv.length ? '' : 'disabled'}>Ver meu diagnóstico</button>
    </main>`;
  },

  diagnostico: () => {
    const p = est.perfil, sv = est.servicos;
    const base = `<main class="tela calc" id="t-diag">${cabecalho('diagnostico')}<h1>Seu diagnóstico</h1>`;
    if (!C.horaPronta(p)) return base + `<p class="sub">Falta preencher a sua hora.</p><button class="btn" data-ir="hora">Ir para Minha hora</button></main>`;
    const comp = sv.filter(s => +s.preco_atual > 0);
    if (!comp.length) return base + `<p class="sub">Cadastre seus serviços com quanto você cobra hoje para ver o diagnóstico.</p><button class="btn" data-ir="servicos">Ir para Meus serviços</button></main>`;
    const hv = C.valorHora(p), hf = C.horaFixa(p), ganho = C.ganhoMes(p, sv), perde = C.podePerder(p, sv);
    return base + `
      <p class="sub">Com base na sua hora e nos ${comp.length} ${comp.length === 1 ? 'serviço' : 'serviços'} com preço de hoje.</p>
      <section class="rcard">Sua hora de trabalho vale<div class="num">${C.real2(hv)}</div>
        <div class="hbar" aria-hidden="true"><i style="width:${hv ? hf / hv * 100 : 0}%"></i><i></i></div>
        <small>${C.real2(hf)} pagam seus custos fixos · ${C.real2(hv - hf)} são o seu ganho</small></section>
      <section class="cartao tabela">
        <div class="tl cab"><span>Serviço</span><span>Cobra hoje</span><span>Preço certo</span></div>
        ${comp.map(s => { const c = C.precoCerto(p, s), k = C.podePerderServico(p, s), a = +s.preco_atual; return `
        <div class="tl"><span><b>${esc(s.nome)}</b>${k ? `<small>pode perder até ${k} de ${s.qtd_mes} por mês</small>` : ''}</span>
          <span>${C.real(a)}</span><span class="${c > a ? 'sobe' : ''}">${c > a ? `<b>${C.real(c)}</b><small>+${C.real(c - a)}</small>` : `${C.real(c)}<small>${a > c ? 'acima: ótimo' : 'no ponto'}</small>`}</span></div>`; }).join('')}
      </section>
      ${ganho > 0 ? `
      <section class="rcard claro">Com os preços certos, você pode ganhar até<div class="num">+ ${C.real(ganho)}/mês</div>
        ${perde ? `<p>Mesmo perdendo até <b>${perde} ${perde === 1 ? 'atendimento' : 'atendimentos'}</b> por mês, ainda ganha mais do que hoje.</p>` : ''}
        <small>Conta feita com a quantidade por mês de cada serviço, já descontando a maquininha e o material.</small></section>
      <section class="cartao teaser">
        <h2>Como aumentar sem perder clientes</h2>
        <p class="nota">No PRO: plano de reajuste em etapas, avisos prontos para WhatsApp e stories, Raio-X de todos os serviços e tabela com a sua marca. R$ 37, pagamento único.</p>
        <span class="selo">O PRO chega na próxima etapa</span>
      </section>`
      : `<section class="rcard claro">Seus preços já estão no ponto ou acima dele.<p>Revise quando seus custos ou sua meta mudarem.</p></section>`}
      <button class="btn" data-ir="artes">Criar minha tabela para postar</button>
      <button class="btn alt" data-ir="servicos">Ajustar serviços</button>
    </main>`;
  },

  artes: () => {
    const a = arte(), P = pro(), p = est.perfil, ef = A.efetivo(dadosArte());
    const trava = '<span class="cad" aria-hidden="true">🔒</span>';
    const chips = (lista, atual, attr, bloq = () => false) => lista.map(([v, t], i) =>
      `<button class="chip ${v === atual ? 'on' : ''} ${bloq(v, i) ? 'bloq' : ''}" data-${attr}="${v}" aria-pressed="${v === atual}">${t}${bloq(v, i) ? ' ' + trava : ''}</button>`).join('');
    const itens = a.itens;
    return `
    <main class="tela calc" id="t-artes">
      <header class="barra"><button class="link" data-ir="painel">‹ Painel</button><span class="salvo" id="salvo" aria-live="polite"></span></header>
      <h1>Sua tabela para postar</h1>
      <p class="sub">Escolha o estilo e baixe a imagem pronta para os stories${P ? ' ou o feed' : ''}.</p>
      <div class="previa"><canvas id="cv-arte" role="img" aria-label="Prévia da sua tabela de preços"></canvas></div>
      <div class="acoes">
        <button class="btn" id="baixar">Baixar imagem</button>
        ${navigator.canShare ? '<button class="btn alt" id="compartilhar">Compartilhar</button>' : ''}
      </div>
      ${P ? '' : '<p class="nota centro-t">No grátis, a imagem sai com uma marquinha discreta embaixo.</p>'}
      <p class="msg ok" id="arte-msg" role="status" hidden></p>

      <section class="cartao">
        <h2>Estilo</h2>
        <div class="estilos">${A.STL.map((y, i) => { const b = !P && !y.free, c = A.PAL[y.pal]; return `
          <button class="estilo ${i === ef.st ? 'on' : ''} ${b ? 'bloq' : ''}" data-st="${i}" aria-pressed="${i === ef.st}">
            <span class="sw" style="background:linear-gradient(135deg,${c.bg} 55%,${c.ac} 55%)"></span>${y.n}${b ? ' ' + trava : ''}</button>`; }).join('')}</div>
        <h2>Cor</h2>
        <div class="cores">${A.PAL.map((c, i) => { const b = !P && !A.FREEPAL.includes(i); return `
          <button class="cor ${i === ef.pal ? 'on' : ''} ${b ? 'bloq' : ''}" data-pal="${i}" aria-pressed="${i === ef.pal}" aria-label="${c.n}${b ? ' (PRO)' : ''}" title="${c.n}"
            style="background:linear-gradient(135deg,${c.bg} 50%,${c.ac} 50%)">${b ? trava : ''}</button>`; }).join('')}</div>
      </section>

      <section class="cartao">
        <h2>Serviços e preços</h2>
        <p class="nota">Qual preço mostrar? Use o preço certo quando decidir reajustar.</p>
        <div class="chips">${chips([[0, 'O que cobro hoje'], [1, 'Preço certo']], a.pm, 'pm')}</div>
        <div class="itens">${itens.map((it, i) => { const fora = !P && i >= A.LIMITE_ITENS_GRATIS; return `
          <div class="item ${fora ? 'fora' : ''}"><input aria-label="Serviço ${i + 1}" data-it="${i}" data-f="n" maxlength="40" value="${esc(it.n)}">
            <span class="entrada"><i>R$</i><input aria-label="Preço de ${esc(it.n)}" data-it="${i}" data-f="p" inputmode="decimal" value="${esc(num(it.p))}"></span>
            <button class="x" data-rm="${i}" aria-label="Tirar ${esc(it.n)} da arte">×</button></div>`; }).join('') || '<p class="vazio">Nenhum serviço. Cadastre em Meus serviços.</p>'}</div>
        ${!P && itens.length > A.LIMITE_ITENS_GRATIS ? `<p class="trava-msg">No grátis, a arte mostra os ${A.LIMITE_ITENS_GRATIS} primeiros. No PRO, até ${A.LIMITE_ITENS}.</p>` : ''}
        <div class="chips">
          ${P && itens.length < A.LIMITE_ITENS ? '<button class="chip" id="add-item">+ Adicionar linha</button>' : ''}
          <button class="chip" id="puxar">Puxar de novo dos meus serviços</button>
          ${P ? `<label class="chip check"><input type="checkbox" id="cent" ${a.cent ? 'checked' : ''}> Mostrar centavos</label>` : ''}
        </div>
      </section>

      <section class="cartao">
        <h2>Seus dados na arte</h2>
        <div class="duas">
          <label class="campo">Nome do estúdio<input data-pf="estudio" maxlength="80" value="${esc(p.estudio)}" placeholder="${esc(p.nome || 'Seu estúdio')}"></label>
          <label class="campo">WhatsApp<input data-pf="whatsapp" maxlength="30" inputmode="tel" value="${esc(p.whatsapp)}" placeholder="(11) 9 0000-0000"></label>
          ${P ? `<label class="campo">Instagram<input data-pf="instagram" maxlength="60" value="${esc(p.instagram)}" placeholder="@seuestudio"></label>
          <label class="campo">Endereço<input data-pf="endereco" maxlength="120" value="${esc(p.endereco)}" placeholder="Rua, número · bairro"></label>
          <label class="campo">Frase de chamada<input data-ar="cta" maxlength="40" value="${esc(a.cta)}"></label>` : ''}
        </div>
      </section>

      ${P ? `
      <section class="cartao">
        <h2>Formato</h2><div class="chips">${chips(A.FMT.map((f, i) => [i, f[0]]), a.fmt, 'fmt')}</div>
        <h2>Título</h2><div class="chips">${chips(A.TXT.map((t, i) => [i, (t[0] + ' ' + t[1]) + (t[2] ? ' + aviso' : '')]), A.TXT.findIndex(t => t[0] === a.t1 && t[1] === a.t2 && t[2] === a.aviso), 'txt')}</div>
        <h2>Letra</h2><div class="chips">${A.FON.map((f, i) => `<button class="chip ${i === a.font ? 'on' : ''}" data-font="${i}" aria-pressed="${i === a.font}" style="font-family:'${f.s}',cursive;font-size:19px">${f.n}</button>`).join('')}</div>
        <h2>Logo</h2><div class="chips">${chips([['none', 'Sem logo'], ['ini', 'Iniciais'], ['img', logoImg ? 'Minha imagem' : 'Enviar imagem']], a.logo, 'logo')}</div>
        <input type="file" id="logo-arq" accept="image/*" hidden>
      </section>` : `
      <section class="cartao teaser">
        <h2>No PRO, a arte fica com a sua cara</h2>
        <p class="nota">Sem a marquinha, com o seu logo, 6 estilos, 8 cores, 4 letras, formatos de feed e quadrado, até 12 serviços, Instagram e endereço.</p>
        <span class="selo">O PRO chega na próxima etapa</span>
      </section>`}
    </main>`;
  }
};

// ---------- Estúdio de artes ----------
const CHAVE_ARTE = () => 'pcu.arte.' + uid(), CHAVE_LOGO = () => 'pcu.logo.' + uid();
let logoImg = null;
function arte() {
  if (est.arte) { if (!est.arte.editado) est.arte.itens = itensDosServicos(est.arte.pm); return est.arte; }
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem(CHAVE_ARTE())); } catch {}
  est.arte = { ...A.PADRAO, ...(salvo || {}) };
  if (!est.arte.editado || !Array.isArray(est.arte.itens)) est.arte.itens = itensDosServicos(est.arte.pm);
  try { const u = localStorage.getItem(CHAVE_LOGO()); if (u) { const im = new Image(); im.onload = () => { logoImg = im; pintarArte(); }; im.src = u; } } catch {}
  return est.arte;
}
function guardarArte() { try { localStorage.setItem(CHAVE_ARTE(), JSON.stringify(est.arte)); } catch {} }
function itensDosServicos(pm) {
  const p = est.perfil, ok = C.horaPronta(p);
  return est.servicos.map(s => {
    const a = +s.preco_atual || 0, c = ok ? C.precoCerto(p, s) : 0;
    return { n: s.nome, p: pm && c ? Math.max(c, a) : a || c };
  });
}
function dadosArte() {
  const a = arte(), p = est.perfil;
  return { ...a, pro: pro(), items: a.itens.map(it => ({ n: it.n, p: +it.p || 0 })), est: p.estudio || p.nome || '',
    wa: p.whatsapp || '', ig: p.instagram || '', end: p.endereco || '', img: logoImg, logo: a.logo === 'img' && !logoImg ? 'ini' : a.logo };
}
let pintando = 0;
function pintarArte() {
  cancelAnimationFrame(pintando);
  pintando = requestAnimationFrame(() => { const cv = document.getElementById('cv-arte'); if (cv) A.desenharArte(cv, dadosArte()); });
}
function avisoArte(t) {
  const m = document.getElementById('arte-msg'); if (!m) return;
  m.textContent = t; m.hidden = false; clearTimeout(avisoArte.t); avisoArte.t = setTimeout(() => { m.hidden = true; }, 5000);
}
async function imagemArte() {
  const cv = document.createElement('canvas');
  await A.carregarFontes(); A.desenharArte(cv, dadosArte());
  return new Promise(r => cv.toBlob(b => r(b), 'image/png'));
}
function nomeArquivo() {
  const e = (est.perfil.estudio || 'tabela').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
  return `tabela-de-precos-${e || 'estudio'}.png`;
}
async function lerLogo(arquivo) {
  const url = await new Promise((r, x) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = x; f.readAsDataURL(arquivo); });
  const im = await new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = url; });
  const lado = 360, sc = Math.min(1, lado / Math.max(im.width, im.height)), cv = document.createElement('canvas');
  cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc);
  cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
  const menor = cv.toDataURL('image/png');
  try { localStorage.setItem(CHAVE_LOGO(), menor); } catch {}
  const fin = new Image(); await new Promise(r => { fin.onload = r; fin.src = menor; });
  logoImg = fin;
}

// ---------- Atualização ao vivo (sem redesenhar a tela, para não perder o foco) ----------
function atualizarHora() {
  const p = est.perfil, el = document.getElementById('res-hora');
  if (!el) return;
  if (!C.horaPronta(p)) { el.innerHTML = `<div class="rcard vazio">Preencha quanto quer ganhar, os dias e as horas para ver o valor da sua hora.</div>`; return; }
  const hv = C.valorHora(p), hf = C.horaFixa(p);
  el.innerHTML = `<div class="rcard">Sua hora de trabalho vale<div class="num">${C.real2(hv)}</div>
    <div class="hbar" aria-hidden="true"><i style="width:${hf / hv * 100}%"></i><i></i></div>
    <small>${C.real2(hf)} pagam seus custos fixos · ${C.real2(hv - hf)} são o seu ganho · ${C.horasMes(p).toLocaleString('pt-BR')} horas por mês</small></div>`;
}

function atualizarServico(s) {
  const el = document.getElementById('o-' + s.id);
  if (!el) return;
  if (!C.horaPronta(est.perfil)) { el.innerHTML = '<span class="pill info">Preencha Minha hora para ver o preço certo</span>'; return; }
  el.innerHTML = `<div class="certo-linha"><span>Preço certo</span><b class="certo">${C.real(C.precoCerto(est.perfil, s))}</b></div>
    <div class="pills">${selos(C.situacao(est.perfil, s))}</div>
    <small class="minimo">Abaixo de ${C.real2(C.precoMinimo(est.perfil, s))} você tem prejuízo.</small>`;
}

// ---------- Salvamento automático ----------
const pendentes = new Map();
let salvando = 0;
function indicador(t, erro) {
  const el = document.getElementById('salvo');
  if (el) { el.textContent = t; el.classList.toggle('erro', !!erro); }
}
function agendar(chave, fn, ms = 700) {
  clearTimeout(pendentes.get(chave)?.t);
  indicador('Salvando...');
  pendentes.set(chave, { fn, t: setTimeout(() => executar(chave), ms) });
}
async function executar(chave) {
  const p = pendentes.get(chave); if (!p) return;
  pendentes.delete(chave); clearTimeout(p.t); salvando++;
  try { await p.fn(); if (!--salvando && !pendentes.size) indicador('Salvo'); }
  catch (e) {
    salvando--;
    if (e.status === 401) { await sair(); return ir('entrar', { erro: 'Sua sessão terminou. Entre de novo.' }); }
    indicador('Não salvou: ' + e.message, true);
  }
}
function salvarPendentes() { [...pendentes.keys()].forEach(executar); }
window.addEventListener('pagehide', salvarPendentes);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') salvarPendentes(); });

const LIMITES_HORA = { meta_ganho: [1, 1e6], dias_mes: [1, 31], horas_dia: [0.5, 16], taxa_cartao: [0, 49], reserva: [0, 49] };
const LIMITES_SV = { minutos: [1, 600], material: [0, 1e5], preco_atual: [0, 1e5], qtd_mes: [0, 1e4], preco_concorrente: [0, 1e5] };

function marcar(inp, ok, txt) {
  inp.setAttribute('aria-invalid', ok ? 'false' : 'true');
  const lab = inp.closest('.campo'); let e = lab?.querySelector('.err');
  if (!ok && lab && !e) { e = document.createElement('small'); e.className = 'err'; lab.append(e); }
  if (e) { e.textContent = ok ? '' : txt; e.hidden = ok; }
}

app.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'cent') { est.arte.cent = t.checked; guardarArte(); pintarArte(); }
  if (t.id === 'logo-arq' && t.files?.[0]) {
    try { await lerLogo(t.files[0]); est.arte.logo = 'img'; guardarArte(); desenhar(); }
    catch { avisoArte('Não foi possível abrir essa imagem. Tente outra.'); }
  }
});

app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.h) {
    const p = est.perfil, [k, sub] = t.dataset.h.split('.');
    const v = C.numero(t.value);
    if (k === 'custo') {
      const ok = v === null || v >= 0; marcar(t, ok, 'Valor inválido');
      if (!ok) return;
      p.custos_fixos = { ...(p.custos_fixos || {}), [sub]: v ?? 0 };
    } else {
      const [mn, mx] = LIMITES_HORA[k];
      const ok = v === null ? !['taxa_cartao', 'reserva'].includes(k) : v >= mn && v <= mx;
      marcar(t, ok, { meta_ganho: 'Digite um valor maior que zero', dias_mes: 'Entre 1 e 31 dias', horas_dia: 'Entre 0,5 e 16 horas' }[k] || 'Entre 0 e 49%');
      if (!ok) return;
      p[k] = k === 'dias_mes' && v !== null ? Math.round(v) : v;
    }
    atualizarHora();
    agendar('hora', () => db('perfis?id=eq.' + uid(), { method: 'PATCH', prefer: 'return=minimal', body: {
      custos_fixos: p.custos_fixos || {}, meta_ganho: p.meta_ganho ?? null, dias_mes: p.dias_mes ?? null,
      horas_dia: p.horas_dia ?? null, taxa_cartao: p.taxa_cartao ?? 3.5, reserva: p.reserva ?? 10 } }));
  }
  if (t.dataset.it !== undefined) {
    const it = est.arte.itens[+t.dataset.it];
    if (t.dataset.f === 'n') it.n = t.value; else it.p = C.numero(t.value) ?? 0;
    est.arte.editado = true; guardarArte(); pintarArte();
  }
  if (t.dataset.ar) { est.arte[t.dataset.ar] = t.value; guardarArte(); pintarArte(); }
  if (t.dataset.pf) {
    const k = t.dataset.pf; est.perfil[k] = t.value.trim() || null; pintarArte();
    agendar('pf:' + k, () => db('perfis?id=eq.' + uid(), { method: 'PATCH', prefer: 'return=minimal', body: { [k]: est.perfil[k] } }));
  }
  if (t.dataset.s) {
    const id = t.closest('.svc')?.dataset.id, s = est.servicos.find(x => x.id === id), k = t.dataset.s;
    if (!s) return;
    if (k === 'nome') {
      const v = t.value.trim(); marcar(t, !!v, 'Dê um nome ao serviço'); if (!v) return;
      s.nome = v;
    } else {
      const v = C.numero(t.value), [mn, mx] = LIMITES_SV[k];
      const vazio = v === null && (k === 'preco_concorrente' || k === 'preco_atual' || k === 'material' || k === 'qtd_mes');
      const ok = vazio || (v !== null && v >= mn && v <= mx);
      marcar(t, ok, k === 'minutos' ? 'Entre 1 e 600 minutos' : 'Valor inválido'); if (!ok) return;
      s[k] = vazio ? (k === 'preco_concorrente' ? null : 0) : ['minutos', 'qtd_mes'].includes(k) ? Math.round(v) : v;
    }
    atualizarServico(s);
    agendar('sv:' + id, () => db('servicos?id=eq.' + id, { method: 'PATCH', prefer: 'return=minimal', body: {
      nome: s.nome, minutos: s.minutos, material: s.material, preco_atual: s.preco_atual, qtd_mes: s.qtd_mes, preco_concorrente: s.preco_concorrente } }));
  }
});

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
    await tentar(async () => { await confirmarCodigo(est.email, cod); evento('login'); await abrirApp(); }, 'codigo');
  }
  if (f.id === 'f-perfil') {
    const d = Object.fromEntries(new FormData(f));
    for (const k in d) d[k] = d[k].trim() || null;
    await tentar(async () => {
      const r = await db('perfis?id=eq.' + uid(), { method: 'PATCH', body: d, prefer: 'return=representation' });
      est.perfil = r[0]; ir('painel', { aviso: 'Salvo.' });
    }, 'painel');
  }
});

app.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.dataset.ir) return navegar(b.dataset.ir);
  if (b.id === 'trocar') ir('entrar');
  if (b.id === 'reenviar' && est.espera <= 0) await tentar(async () => { await enviarCodigo(est.email); iniciarEspera(); ir('codigo', { aviso: 'Código reenviado.' }); }, 'codigo');
  if (b.id === 'sair') { salvarPendentes(); await sair(); est.perfil = null; est.servicos = []; est.arte = null; logoImg = null; history.replaceState(null, '', location.pathname); ir('entrar'); }
  if (b.id === 'btn-instalar' && promptInstalar) { promptInstalar.prompt(); promptInstalar = null; b.hidden = true; }
  if (est.tela === 'artes') {
    const a = arte(), d = b.dataset;
    if (b.classList.contains('bloq')) return avisoArte('Esse item é do PRO. No grátis: 2 estilos, 3 cores, formato stories, nome e WhatsApp.');
    if (d.st !== undefined) { const y = A.STL[+d.st]; Object.assign(a, { st: +d.st, pal: y.pal, font: y.font }); }
    else if (d.pal !== undefined) a.pal = +d.pal;
    else if (d.pm !== undefined) { a.pm = +d.pm; a.itens = itensDosServicos(a.pm); a.editado = false; if (a.pm && !C.horaPronta(est.perfil)) avisoArte('Preencha Minha hora para ver o preço certo.'); }
    else if (d.fmt !== undefined) a.fmt = +d.fmt;
    else if (d.font !== undefined) a.font = +d.font;
    else if (d.txt !== undefined) { const x = A.TXT[+d.txt]; Object.assign(a, { t1: x[0], t2: x[1], aviso: x[2] }); }
    else if (d.logo !== undefined) { a.logo = d.logo; if (d.logo === 'img') document.getElementById('logo-arq')?.click(); }
    else if (d.rm !== undefined) { a.itens.splice(+d.rm, 1); a.editado = true; }
    else if (b.id === 'add-item') { a.itens.push({ n: 'Novo serviço', p: 0 }); a.editado = true; }
    else if (b.id === 'puxar') { a.itens = itensDosServicos(a.pm); a.editado = false; avisoArte('Serviços e preços atualizados.'); }
    else if (b.id === 'baixar' || b.id === 'compartilhar') {
      const blob = await imagemArte(); if (!blob) return avisoArte('Não foi possível gerar a imagem. Tente de novo.');
      const arq = new File([blob], nomeArquivo(), { type: 'image/png' });
      evento('arte', { acao: b.id, estilo: A.STL[A.efetivo(dadosArte()).st].n, pro: pro() });
      if (b.id === 'compartilhar' && navigator.canShare?.({ files: [arq] })) {
        try { await navigator.share({ files: [arq], title: 'Tabela de preços' }); } catch {}
        return;
      }
      const u = URL.createObjectURL(blob), l = document.createElement('a');
      l.href = u; l.download = arq.name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
      return avisoArte('Imagem baixada. Procure na pasta Downloads ou na galeria.');
    } else return;
    guardarArte();
    const y = scrollY; desenhar(); scrollTo(0, y);
    return;
  }
  if (b.dataset.add !== undefined) {
    if (!pro() && est.servicos.length >= C.LIMITE_GRATIS) return;
    const [nome, minutos, material] = C.SUGESTOES[+b.dataset.add] || ['Outro serviço', 60, 5];
    const ordem = est.servicos.reduce((m, s) => Math.max(m, s.ordem || 0), 0) + 1;
    await tentar(async () => {
      const r = await db('servicos', { method: 'POST', prefer: 'return=representation',
        body: { nome, minutos, material, preco_atual: 0, qtd_mes: 10, ordem } });
      est.servicos.push(r[0]); evento('servico_add', { nome });
      est.novo = r[0].id;
    }, 'servicos');
    const novo = document.querySelector(`.svc[data-id="${est.novo}"]`);
    if (novo) { novo.scrollIntoView({ block: 'center' }); novo.querySelector(nome === 'Outro serviço' ? '[data-s="nome"]' : '[data-s="preco_atual"]')?.focus(); }
  }
  if (b.dataset.del) {
    const s = est.servicos.find(x => x.id === b.dataset.del);
    if (!s || !confirm(`Remover "${s.nome}"?`)) return;
    clearTimeout(pendentes.get('sv:' + s.id)?.t); pendentes.delete('sv:' + s.id);
    await tentar(async () => {
      await db('servicos?id=eq.' + s.id, { method: 'DELETE', prefer: 'return=minimal' });
      est.servicos = est.servicos.filter(x => x !== s);
    }, 'servicos');
  }
});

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
  const t = telaDoEndereco();
  ir(t);
  if (t === 'artes') A.carregarFontes().then(pintarArte);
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
  if (window.matchMedia('(display-mode: standalone)').matches) return 'O app já está instalado neste aparelho.';
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return 'No iPhone: toque no botão de compartilhar do Safari e depois em "Adicionar à Tela de Início".';
  if (promptInstalar) return 'Toque no botão abaixo para colocar o ícone na tela inicial.';
  return 'No Android: abra o menu do Chrome (três pontinhos) e toque em "Instalar app" ou "Adicionar à tela inicial".';
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/app/sw.js', { scope: '/app/' }).catch(() => {});

// ---------- Início ----------
(async () => {
  try {
    if (await sessaoDoLink()) { evento('login', { via: 'link' }); return await abrirApp(); }
  } catch (e) { return ir('entrar', { erro: e.message }); }
  if (!sessaoAtual()) return ir('entrar');
  try { await abrirApp(); } catch (e) { await sair(); ir('entrar', { erro: e.status === 401 || e.status === 400 ? 'Sua sessão terminou. Entre de novo.' : e.message }); }
})();
