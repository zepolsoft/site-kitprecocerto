// Ferramentas PRO: Raio-X do lucro, Plano de reajuste, Avisos prontos, Desconto e meta.
import * as C from './calc.js';
import { CHECKOUT_PRO } from './config.js';

let X;
export function iniciar(ctx) { X = ctx; }

export const TELAS = ['raiox', 'reajuste', 'avisos', 'desconto'];
export const FERRAMENTAS = [
  ['raiox', 'Raio-X do lucro', 'Quanto cada serviço deixa no seu bolso por hora', 'raio'],
  ['reajuste', 'Plano de reajuste', 'Aumentar em etapas, sem assustar as clientes', 'escada'],
  ['avisos', 'Avisos prontos', 'Mensagens de reajuste para WhatsApp e stories', 'balao'],
  ['desconto', 'Desconto e meta', 'Até onde dá para dar desconto, e quanto atender', 'alvo']
];
export const ICONES = {
  raio: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 12.5v-2M11 12.5v-4M13.5 12.5V10"/>',
  escada: '<path d="M4 19h4v-4h4v-4h4V7h4"/><path d="M15 4h5v5"/>',
  balao: '<path d="M4 5.5h16v10H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  alvo: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>',
  estrela: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/>',
  copiar: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  zap: '<path d="M4.5 19.5l1.2-4A7.5 7.5 0 1 1 9 18.6z"/><path d="M9.5 9.2c.3 1.9 2.2 4 4.6 4.7l1-1.1 1.7.8c-.2 1.2-1.4 1.9-2.6 1.6-3.2-.9-5.6-3.6-6.2-6.6-.2-1.2.6-2.3 1.8-2.4l.7 1.8z"/>'
};
const ico = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`;

// ---------- Estado salvo no perfil (perfis.ferramentas) ----------
const PADRAO = { reajuste: { etapas: 2, intervalo: 2, inicio: '', fora: [] }, avisos: { tom: 'carinhoso', tipo: 'reajuste' }, desconto: { aba: 'desconto', sv: '', pct: 10, meta: '', svMeta: 'agenda' } };
function cfg() {
  const f = X.est.perfil.ferramentas || {};
  const r = { reajuste: { ...PADRAO.reajuste, ...(f.reajuste || {}) }, avisos: { ...PADRAO.avisos, ...(f.avisos || {}) }, desconto: { ...PADRAO.desconto, ...(f.desconto || {}) } };
  if (!r.reajuste.inicio) r.reajuste.inicio = proximoMes();
  X.est.perfil.ferramentas = r;
  return r;
}
function salvar() {
  X.agendar('ferr', () => X.db('perfis?id=eq.' + X.uid(), { method: 'PATCH', prefer: 'return=minimal', body: { ferramentas: X.est.perfil.ferramentas } }), 900);
}
function proximoMes() { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 1); return iso(d); }
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dataBr = s => { const [y, m, d] = s.split('-'); return `${d}/${m}`; };
const dataLonga = s => { const d = new Date(s + 'T12:00'); return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }); };
function somaMeses(s, m) { const d = new Date(s + 'T12:00'); d.setMonth(d.getMonth() + m); return iso(d); }

// ---------- Dados ----------
const P = () => X.est.perfil;
const comPreco = () => X.est.servicos.filter(s => +s.preco_atual > 0);
const precisa = () => {
  if (!C.horaPronta(P())) return ['hora', 'Preencha quanto vale a sua hora para usar esta ferramenta.', 'Preencher Minha hora'];
  if (!comPreco().length) return ['servicos', 'Cadastre seus serviços com o preço de hoje para usar esta ferramenta.', 'Ir para Meus serviços'];
  return null;
};
const vazio = () => { const [k, t, b] = precisa(); return `<div class="vazio-card"><p>${t}</p><button class="btn" data-ir="${k}">${b}</button></div>`; };

function linhasPlano() {
  const r = cfg().reajuste, p = P();
  return comPreco().filter(s => !r.fora.includes(s.id)).map(s => ({ s, hoje: +s.preco_atual, etapas: C.etapasServico(p, s, r.etapas) }))
    .filter(l => l.etapas[l.etapas.length - 1] > l.hoje);
}
// Preço da 1ª etapa do plano (usado pela tabela "Novos valores")
export function precoNovo(s) {
  if (!C.horaPronta(P()) || !(+s.preco_atual > 0)) return +s.preco_atual || 0;
  const r = cfg().reajuste; if (r.fora.includes(s.id)) return +s.preco_atual;
  return Math.max(+s.preco_atual, C.etapasServico(P(), s, r.etapas)[0]);
}
export const temPlano = () => !precisa() && linhasPlano().length > 0;
export const avisoPlano = () => `Novos valores a partir de ${dataBr(cfg().reajuste.inicio)}`;

// ---------- Telas ----------
export function hub() {
  const pro = X.pro();
  return `
    ${pro ? `<div class="pro-ok">${ico('estrela')}<div><b>Você é PRO</b><small>Todas as ferramentas liberadas.</small></div></div>`
      : `<button class="pro-banner" data-paywall="hub">${ico('estrela')}<div><b>Ganhe mais com o PRO</b><small>4 ferramentas + serviços ilimitados + tabela sem selo. R$ 37, pagamento único.</small></div><span aria-hidden="true">›</span></button>`}
    <div class="ferr-lista">${FERRAMENTAS.map(([k, t, d, i]) => `
      <button class="ferr" data-ir="${k}">
        <span class="ferr-ic">${ico(i)}</span>
        <span class="ferr-tx"><b>${t}</b><small>${d}</small></span>
        ${pro ? `<span class="seta" aria-hidden="true">›</span>` : `<span class="selo-pro">PRO</span>`}
      </button>`).join('')}</div>`;
}

export function raiox() {
  if (precisa()) return vazio();
  const p = P(), meta = C.metaHora(p);
  const l = comPreco().map(s => ({ s, a: +s.preco_atual, lh: C.lucroHora(p, s, s.preco_atual), la: C.lucroAtend(p, s, s.preco_atual) })).sort((x, y) => y.lh - x.lh);
  const max = Math.max(meta * 1.25, ...l.map(x => x.lh), 1);
  const melhor = l[0], pior = l[l.length - 1], prej = l.filter(x => x.la < 0), abaixo = l.filter(x => x.lh >= 0 && x.lh < meta);
  const mes = l.reduce((a, x) => a + x.la * (+x.s.qtd_mes || 0), 0);
  const destaque = prej.length ? ['bad', `${prej.length === 1 ? prej[0].s.nome + ' está' : prej.length + ' serviços estão'} dando prejuízo`, 'Cada atendimento custa mais do que você recebe. Esses são os primeiros para reajustar.']
    : abaixo.length ? ['warn', `${abaixo.length} de ${l.length} serviços ${abaixo.length === 1 ? 'rende' : 'rendem'} menos que a sua meta`, `Sua meta é ganhar ${C.real2(meta)} por hora de atendimento.`]
    : ['ok', 'Todos os serviços batem a sua meta', `Todos rendem pelo menos ${C.real2(meta)} por hora. Ótimo trabalho!`];
  return `
    <section class="insight ${destaque[0]}"><b>${destaque[1]}</b><small>${destaque[2]}</small></section>
    <section class="cartao">
      <div class="rx-cab"><h3>Quanto cada hora rende para você</h3><span class="leg"><i></i>Sua meta ${C.real(meta)}/h</span></div>
      <p class="nota">Já descontados maquininha, material e a parte dos custos fixos. Do que rende mais para o que rende menos.</p>
      <div class="rx">${l.map(x => `
        <div class="rx-l">
          <div class="rx-t"><b>${X.esc(x.s.nome)}</b><span class="${x.la < 0 ? 'neg' : x.lh < meta ? 'baixo' : 'ok'}">${x.la < 0 ? 'Prejuízo' : C.real(x.lh) + '/h'}</span></div>
          <div class="rx-bar" aria-hidden="true"><i class="${x.la < 0 ? 'neg' : x.lh < meta ? 'baixo' : 'ok'}" style="width:${Math.max(2, Math.max(0, x.lh) / max * 100)}%"></i><em style="left:${meta / max * 100}%"></em></div>
          <small>Cobra ${C.real(x.a)} · sobra ${C.real2(x.la)} por atendimento · ${x.s.qtd_mes || 0}× por mês</small>
        </div>`).join('')}</div>
    </section>
    <section class="duo">
      <div><small>Mais lucrativo</small><b>${X.esc(melhor.s.nome)}</b><span>${C.real(melhor.lh)} por hora</span></div>
      <div><small>Menos lucrativo</small><b>${X.esc(pior.s.nome)}</b><span>${pior.la < 0 ? 'dá prejuízo' : C.real(pior.lh) + ' por hora'}</span></div>
    </section>
    <section class="rcard">Hoje seus serviços deixam no seu bolso<div class="num">${C.real(mes)}<span>/mês</span></div>
      <small>Sua meta é ${C.real(p.meta_ganho)} por mês. ${mes >= +p.meta_ganho ? 'Você já chega lá.' : `Faltam ${C.real(+p.meta_ganho - mes)}.`}</small></section>
    ${prej.length || abaixo.length ? `<button class="btn" data-ir="reajuste">Montar plano de reajuste</button>` : ''}`;
}

export function reajuste() {
  if (precisa()) return vazio();
  const r = cfg().reajuste, p = P(), todos = comPreco().filter(s => C.precoCerto(p, s) > +s.preco_atual), l = linhasPlano();
  if (!todos.length) return `<section class="insight ok"><b>Seus preços já estão no ponto</b><small>Nenhum serviço está abaixo do preço certo. Revise quando seus custos mudarem.</small></section>`;
  const datas = Array.from({ length: r.etapas }, (_, i) => somaMeses(r.inicio, i * r.intervalo));
  const resumos = datas.map((_, i) => C.resumoMudanca(p, l.map(x => ({ s: x.s, de: i ? x.etapas[i - 1] : x.hoje, para: x.etapas[i] }))));
  const total = C.resumoMudanca(p, l.map(x => ({ s: x.s, de: x.hoje, para: x.etapas[r.etapas - 1] })));
  const seg = (nome, atual, ops) => `<div class="seg" role="radiogroup" aria-label="${nome}">${ops.map(([v, t, d]) => `<button role="radio" aria-checked="${v === atual}" class="${v === atual ? 'on' : ''}" data-${nome}="${v}">${t}${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>`;
  return `
    <section class="cartao">
      <h3>Como você quer aumentar?</h3>
      ${seg('etapas', r.etapas, [[1, 'De uma vez'], [2, 'Em 2 etapas'], [3, 'Em 3 etapas']])}
      <p class="nota">${r.etapas === 1 ? 'Mais simples: um único aviso. Bom quando a diferença é pequena.' : 'O aumento chega aos poucos. As clientes estranham menos e você perde menos atendimentos.'}</p>
      <div class="duas">
        <label class="campo">Começa em<input type="date" data-rj="inicio" value="${r.inicio}" min="${iso(new Date())}"></label>
        ${r.etapas > 1 ? `<label class="campo">Entre uma etapa e outra<select data-rj="intervalo">${[1, 2, 3].map(m => `<option value="${m}" ${m === r.intervalo ? 'selected' : ''}>${m} ${m === 1 ? 'mês' : 'meses'}</option>`).join('')}</select></label>` : ''}
      </div>
    </section>
    <section class="plano">
      ${datas.map((d, i) => `
      <div class="etapa-pl">
        <div class="et-cab"><span class="bola-n">${i + 1}</span><div><b>${r.etapas === 1 ? 'Novos preços' : `Etapa ${i + 1}`}</b><small>A partir de ${dataLonga(d)}</small></div>
          ${resumos[i].ganho > 0 ? `<span class="ganho">+ ${C.real(resumos[i].ganho)}/mês</span>` : ''}</div>
        <div class="et-lista">${l.map(x => { const de = i ? x.etapas[i - 1] : x.hoje, para = x.etapas[i]; return `
          <div class="et-l ${para === de ? 'igual' : ''}"><span>${X.esc(x.s.nome)}</span><span class="de">${C.real(de)}</span><span class="seta-p" aria-hidden="true">→</span><b>${C.real(para)}</b></div>`; }).join('')}</div>
        ${resumos[i].perder ? `<p class="nota">Mesmo se perder ${resumos[i].perder} ${resumos[i].perder === 1 ? 'atendimento' : 'atendimentos'} por mês, você ainda ganha mais.</p>` : ''}
      </div>`).join('')}
    </section>
    <section class="rcard destaque">No fim do plano, você ganha até<div class="num">+ ${C.real(total.ganho)}<span>/mês</span></div>
      ${total.perder ? `<p>E mesmo perdendo ${total.perder} atendimentos por mês, ainda sai ganhando.</p>` : ''}</section>
    <details class="mais cartao">
      <summary>Escolher os serviços do plano (${l.length} de ${todos.length})</summary>
      <div class="lista-ck">${todos.map(s => `<label class="ck"><input type="checkbox" data-rjsv="${s.id}" ${r.fora.includes(s.id) ? '' : 'checked'}><span><b>${X.esc(s.nome)}</b><small>Hoje ${C.real(s.preco_atual)} · preço certo ${C.real(C.precoCerto(p, s))}</small></span></label>`).join('')}</div>
    </details>
    <div class="botoes-col">
      <button class="btn" data-ir="avisos">Avisar as clientes</button>
      <button class="btn alt" id="tabela-novos">Criar tabela com os novos valores</button>
    </div>`;
}

// ---------- Avisos ----------
const TONS = [['carinhoso', 'Carinhoso'], ['direto', 'Direto'], ['profissional', 'Profissional']];
const TIPOS = [['reajuste', 'Aviso de reajuste'], ['lembrete', 'Lembrete'], ['resposta', 'Cliente achou caro'], ['stories', 'Texto para stories']];
function textoAviso(tipo, tom) {
  const p = P(), r = cfg().reajuste, l = linhasPlano(), quem = p.nome ? p.nome.split(' ')[0] : '', est = p.estudio || '';
  const data = dataLonga(r.inicio), lista = l.map(x => `• ${x.s.nome}: ${C.real(x.etapas[0])}`).join('\n') || '• (seus serviços e novos preços)';
  const ass = quem ? `\n\n${quem}${est && est !== quem ? ' · ' + est : ''}` : '';
  const T = {
    reajuste: {
      carinhoso: `Oi, tudo bem? 💅\n\nPassando para avisar com carinho que, a partir de ${data}, meus valores vão mudar:\n\n${lista}\n\nEsse ajuste me ajuda a continuar usando produtos de qualidade e cuidando de você com todo capricho. Quem agendar até lá ainda paga o valor atual! 💖\n\nObrigada por estar sempre comigo!${ass}`,
      direto: `Oi! A partir de ${data}, meus valores serão:\n\n${lista}\n\nAgendamentos feitos até lá mantêm o valor atual. Qualquer dúvida, é só me chamar!${ass}`,
      profissional: `Olá! Informamos que, a partir de ${data}, nossa tabela de valores será atualizada:\n\n${lista}\n\nO reajuste acompanha o aumento dos materiais e garante a qualidade e a segurança dos atendimentos. Horários agendados antes dessa data mantêm o valor atual.\n\nAgradecemos a confiança!${ass}`
    },
    lembrete: {
      carinhoso: `Oi, linda! 💕 Só lembrando que a partir de ${data} entram os novos valores. Ainda dá tempo de garantir seu horário pelo valor atual. Quer que eu reserve para você?${ass}`,
      direto: `Lembrete: os novos valores começam em ${data}. Quer agendar antes, pelo valor atual?${ass}`,
      profissional: `Olá! Lembramos que a nova tabela de valores passa a valer em ${data}. Agendamentos feitos antes dessa data mantêm o valor atual. Deseja reservar um horário?${ass}`
    },
    resposta: {
      carinhoso: `Entendo você, de verdade 💕 Esse ajuste não foi fácil para mim também. Ele cobre o aumento dos materiais e me permite continuar entregando o mesmo capricho e a mesma durabilidade que você já conhece. Vou adorar continuar cuidando das suas unhas!`,
      direto: `Entendo! O novo valor cobre o aumento dos materiais e o tempo de cada atendimento. Continuo com o mesmo cuidado e a mesma qualidade de sempre. Se quiser, posso te mostrar opções que cabem melhor no seu orçamento.`,
      profissional: `Agradeço por compartilhar. O reajuste reflete o aumento dos custos de materiais e de biossegurança, e garante a qualidade e a durabilidade do serviço. Se preferir, posso indicar opções com valores diferentes.`
    },
    stories: {
      carinhoso: `✨ Novidades por aqui! ✨\nA partir de ${data}, nossa tabela de valores muda. Quem agendar antes garante o valor atual 💖\nChama no direct ou no WhatsApp!`,
      direto: `NOVOS VALORES a partir de ${data}.\nAgende antes e garanta o valor atual. Link na bio!`,
      profissional: `Comunicado: nossa tabela de valores será atualizada em ${data}. Agendamentos realizados até essa data mantêm o valor vigente.`
    }
  };
  return T[tipo][tom];
}
export function avisos() {
  if (precisa()) return vazio();
  const a = cfg().avisos, r = cfg().reajuste, t = textoAviso(a.tipo, a.tom);
  const chips = (attr, atual, ops) => `<div class="chips">${ops.map(([v, tt]) => `<button class="chip ${v === atual ? 'on' : ''}" data-${attr}="${v}" aria-pressed="${v === atual}">${tt}</button>`).join('')}</div>`;
  return `
    ${temPlano() ? `<p class="nota">Usando o seu plano de reajuste: novos preços a partir de <b>${dataLonga(r.inicio)}</b>. <button class="link inline" data-ir="reajuste">Mudar</button></p>`
      : `<p class="msg aviso">Monte antes o <button class="link inline" data-ir="reajuste">plano de reajuste</button> para os avisos saírem com os seus novos preços.</p>`}
    <h3 class="sub-t">Que mensagem?</h3>${chips('tipo', a.tipo, TIPOS)}
    <h3 class="sub-t">Jeito de falar</h3>${chips('tom', a.tom, TONS)}
    <section class="msg-zap">
      <div class="bolha" id="txt-aviso">${X.esc(t).replace(/\n/g, '<br>')}</div>
      <small>${a.tipo === 'stories' ? 'Cole no stories junto com a sua tabela de preços.' : 'Dica: envie por lista de transmissão do WhatsApp, assim cada cliente recebe no privado.'}</small>
    </section>
    <div class="botoes">
      <button class="btn alt" id="copiar">${ico('copiar')} Copiar</button>
      ${a.tipo === 'stories' ? `<button class="btn" id="tabela-novos">Criar arte de aviso</button>` : `<a class="btn" id="abrir-zap" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">${ico("zap")} WhatsApp</a>`}
    </div>`;
}

// ---------- Desconto e meta ----------
export function desconto() {
  if (precisa()) return vazio();
  const d = cfg().desconto, p = P(), sv = comPreco();
  const s = sv.find(x => x.id === d.sv) || sv[0];
  const seg = `<div class="seg" role="tablist"><button role="tab" aria-selected="${d.aba === 'desconto'}" class="${d.aba === 'desconto' ? 'on' : ''}" data-dsaba="desconto">Posso dar desconto?</button><button role="tab" aria-selected="${d.aba === 'meta'}" class="${d.aba === 'meta' ? 'on' : ''}" data-dsaba="meta">Minha meta do mês</button></div>`;
  const sel = (attr, atual, extra = '') => `<select data-${attr}>${extra}${sv.map(x => `<option value="${x.id}" ${x.id === atual ? 'selected' : ''}>${X.esc(x.nome)} · ${C.real(x.preco_atual)}</option>`).join('')}</select>`;
  if (d.aba === 'desconto') {
    return `${seg}
      <section class="cartao">
        <label class="campo">Serviço${sel('dssv', s.id)}</label>
        <label class="campo">Desconto <output id="ds-pct">${d.pct}%</output>
          <input type="range" min="0" max="60" step="5" value="${d.pct}" data-dspct aria-label="Porcentagem de desconto"></label>
        <div class="regua" aria-hidden="true"><span>0%</span><span>30%</span><span>60%</span></div>
      </section>
      <section id="ds-res" aria-live="polite">${resDesconto(p, s, d.pct)}</section>`;
  }
  const meta = d.meta === '' ? +p.meta_ganho : +d.meta;
  return `${seg}
    <section class="cartao">
      <label class="campo">Quanto quer ganhar livre este mês
        <span class="entrada"><i>R$</i><input data-dsmeta inputmode="decimal" value="${X.num(meta)}"></span><small>Já pagos os custos fixos (${C.real(C.fixos(p))}).</small></label>
      <label class="campo">Com quais serviços${sel('dssvmeta', d.svMeta, `<option value="agenda" ${d.svMeta === 'agenda' ? 'selected' : ''}>Minha agenda de hoje (todos)</option>`)}</label>
    </section>
    <section id="ds-res" aria-live="polite">${resMeta(p, meta, d.svMeta)}</section>`;
}
function resDesconto(p, s, pct) {
  const a = +s.preco_atual, novo = a * (1 - pct / 100), min = C.precoMinimo(p, s), certo = C.precoCerto(p, s);
  const lucroA = C.lucroAtend(p, s, a), lucroN = C.lucroAtend(p, s, novo), maxPct = Math.max(0, Math.floor((1 - min / a) * 100));
  const [cls, tit, txt] = novo < min ? ['bad', 'Esse desconto dá prejuízo', `Abaixo de ${C.real2(min)} você paga para trabalhar.`]
    : lucroN < lucroA * 0.5 ? ['warn', 'Dá, mas você ganha bem menos', `Você deixa de ganhar ${C.real2(lucroA - lucroN)} em cada atendimento.`]
    : ['ok', 'Desconto tranquilo', `Você continua ganhando ${C.real2(lucroN)} por atendimento.`];
  return `
    <section class="insight ${cls}"><b>${tit}</b><small>${txt}</small></section>
    <section class="duo">
      <div><small>Preço com desconto</small><b>${C.real2(novo)}</b><span>de ${C.real(a)}</span></div>
      <div><small>Fica para você</small><b class="${lucroN < 0 ? 'neg-t' : ''}">${C.real2(lucroN)}</b><span>por atendimento</span></div>
    </section>
    <p class="nota centro-t">Desconto máximo sem prejuízo: <b>${maxPct}%</b> (até ${C.real2(min)}). ${a < certo ? `Lembre: hoje você já cobra abaixo do preço certo (${C.real(certo)}).` : ''}</p>`;
}
function resMeta(p, meta, svId) {
  const dias = +p.dias_mes || 22, horasDisp = C.horasMes(p), fix = C.fixos(p), alvo = fix + (meta || 0);
  if (svId === 'agenda') {
    const sv = comPreco(), hoje = sv.reduce((a, s) => a + C.contribuicao(p, s, s.preco_atual) * (+s.qtd_mes || 0), 0), falta = alvo - hoje;
    const medio = sv.reduce((a, s) => a + (+s.qtd_mes || 0), 0) ? hoje / sv.reduce((a, s) => a + (+s.qtd_mes || 0), 0) : 0;
    const extra = falta > 0 && medio > 0 ? Math.ceil(falta / medio) : 0;
    return falta <= 0
      ? `<section class="insight ok"><b>Sua agenda de hoje já bate a meta</b><small>Sobram ${C.real(-falta)} além da meta, pagos os custos fixos.</small></section>`
      : `<section class="insight warn"><b>Faltam ${C.real(falta)} para a meta</b><small>São cerca de ${extra} atendimentos a mais no mês (${(extra / dias).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} por dia), ou um reajuste.</small></section>
         <button class="btn alt" data-ir="reajuste">Ver plano de reajuste</button>`;
  }
  const s = comPreco().find(x => x.id === svId); if (!s) return '';
  const contrib = C.contribuicao(p, s, s.preco_atual);
  if (contrib <= 0) return `<section class="insight bad"><b>Esse serviço não paga nem o material</b><small>Reajuste antes de contar com ele para a meta.</small></section>`;
  const n = Math.ceil(alvo / contrib), porDia = n / dias, horas = n * (+s.minutos || 0) / 60, cabe = horas <= horasDisp;
  return `
    <section class="duo">
      <div><small>Atendimentos no mês</small><b>${n}</b><span>de ${X.esc(s.nome)}</span></div>
      <div><small>Por dia</small><b>${porDia.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</b><span>em ${dias} dias</span></div>
    </section>
    <section class="insight ${cabe ? 'ok' : 'bad'}"><b>${cabe ? 'Cabe na sua agenda' : 'Não cabe na sua agenda'}</b>
      <small>Precisa de ${Math.round(horas)} horas no mês; você tem ${Math.round(horasDisp)}. ${cabe ? '' : 'Combine com serviços mais lucrativos ou reajuste o preço.'}</small></section>`;
}

// ---------- Tela "Conhecer o PRO" (folha que sobe de baixo) ----------
export function paywall() {
  return `
  <div class="folha-fundo" data-fechar-folha></div>
  <section class="folha" role="dialog" aria-modal="true" aria-labelledby="pw-t">
    <span class="alca" aria-hidden="true"></span>
    <span class="selo pro">PRO</span>
    <h2 id="pw-t">Cobre o preço certo sem perder clientes</h2>
    <ul class="pw-lista">
      ${[['raio', 'Raio-X do lucro', 'Veja quais serviços dão prejuízo'], ['escada', 'Plano de reajuste', 'Aumente em etapas, com datas prontas'],
        ['balao', 'Avisos prontos', 'Mensagens para WhatsApp e stories'], ['alvo', 'Desconto e meta', 'Saiba até onde pode dar desconto'],
        ['estrela', 'Serviços ilimitados', 'E tabela de preços sem o selo do app']].map(([i, t, d]) => `<li>${ico(i)}<span><b>${t}</b><small>${d}</small></span></li>`).join('')}
    </ul>
    <p class="nota centro-t">Na compra, use o mesmo e-mail do app: <b>${X.esc(X.est.perfil.email || '')}</b>. O PRO libera sozinho em instantes.</p>
    <p class="pw-preco"><b>R$ 37</b> pagamento único · acesso vitalício<small>Garantia de 7 dias pela Kiwify</small></p>
    ${CHECKOUT_PRO ? `<a class="btn" href="${CHECKOUT_PRO}${X.est.perfil.email ? (CHECKOUT_PRO.includes('?') ? '&' : '?') + 'email=' + encodeURIComponent(X.est.perfil.email) : ''}" target="_blank" rel="noopener" id="pw-comprar">Quero o PRO</a>`
      : `<button class="btn" id="pw-comprar">Quero o PRO</button>`}
    <button class="link" id="pw-ja">Já comprei, atualizar</button>
    <button class="link" data-fechar-folha>Agora não</button>
  </section>`;
}

// ---------- Eventos ----------
export function clique(b) {
  const d = b.dataset, c = cfg();
  if (d.etapas) { c.reajuste.etapas = +d.etapas; salvar(); return 'redesenhar'; }
  if (d.tipo) { c.avisos.tipo = d.tipo; salvar(); return 'redesenhar'; }
  if (d.tom) { c.avisos.tom = d.tom; salvar(); return 'redesenhar'; }
  if (d.dsaba) { c.desconto.aba = d.dsaba; salvar(); return 'redesenhar'; }
  if (b.id === 'copiar') {
    const t = textoAviso(c.avisos.tipo, c.avisos.tom);
    (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => X.toast('Mensagem copiada. É só colar no WhatsApp.'), () => X.toast('Não consegui copiar. Segure o texto para copiar.'));
    X.evento('aviso_copiado', { tipo: c.avisos.tipo, tom: c.avisos.tom });
    return true;
  }
  if (b.id === 'tabela-novos') return 'tabela-novos';
  return false;
}
export function entrada(t) {
  const c = cfg();
  if (t.matches('[data-dspct]')) { c.desconto.pct = +t.value; document.getElementById('ds-pct').textContent = t.value + '%'; atualizarRes(); salvar(); return true; }
  if (t.matches('[data-dsmeta]')) { const v = C.numero(t.value); c.desconto.meta = v ?? ''; atualizarRes(); salvar(); return true; }
  return false;
}
export function mudanca(t) {
  const c = cfg();
  if (t.dataset.rj === 'inicio' && t.value) { c.reajuste.inicio = t.value; salvar(); return 'redesenhar'; }
  if (t.dataset.rj === 'intervalo') { c.reajuste.intervalo = +t.value; salvar(); return 'redesenhar'; }
  if (t.dataset.rjsv) { const id = t.dataset.rjsv; c.reajuste.fora = t.checked ? c.reajuste.fora.filter(x => x !== id) : [...c.reajuste.fora, id]; salvar(); return 'redesenhar'; }
  if (t.matches('[data-dssv]')) { c.desconto.sv = t.value; salvar(); atualizarRes(); return true; }
  if (t.matches('[data-dssvmeta]')) { c.desconto.svMeta = t.value; salvar(); atualizarRes(); return true; }
  return false;
}
function atualizarRes() {
  const el = document.getElementById('ds-res'), d = cfg().desconto, p = P(), sv = comPreco(); if (!el) return;
  if (d.aba === 'desconto') el.innerHTML = resDesconto(p, sv.find(x => x.id === d.sv) || sv[0], d.pct);
  else el.innerHTML = resMeta(p, d.meta === '' ? +p.meta_ganho : +d.meta, d.svMeta);
}
