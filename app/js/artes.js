// Tela do Estúdio de artes: prévia fixa no topo, 4 abas simples e ações na zona do polegar.
import * as E from './estudio.js';
import * as F from './fotos.js';
import * as C from './calc.js';

let X; // contexto do app (estado, banco, salvamento)
export function iniciar(ctx) { X = ctx; }

const PADRAO = {
  modelo: 'rose', cor: 0, fmt: 0, tit: 0, pm: 0, cent: false, ocultos: [],
  mostrar: { fotos: true, grupos: true, pagamento: true, obs: true, aviso: false, cta: true, logo: true }, sub: 'Nail Designer',
  pagamento: 'Pix · cartão · dinheiro', obs: 'Atendimento com hora marcada', aviso: 'Novos valores a partir de 1º/03', cta: 'Agende seu horário'
};
const ABAS = [['modelo', 'Modelo'], ['conteudo', 'Conteúdo'], ['fotos', 'Fotos'], ['dados', 'Seus dados']];
let recolhida = false, A = null, aba = 'modelo', fotos = [null, null, null], urls = [null, null, null], logo = null, logoUrl = null, carregado = false;

export function sair() { A = null; aba = 'modelo'; fotos = [null, null, null]; urls = [null, null, null]; logo = null; logoUrl = null; carregado = false; }

const chave = () => 'pcu.estudio.' + X.uid();
function cfg() {
  if (A) return A;
  let s = X.est.perfil?.arte;
  if (!s || !Object.keys(s).length) { try { s = JSON.parse(localStorage.getItem(chave())); } catch { s = null; } }
  s = s && typeof s === 'object' ? s : {};
  A = { ...PADRAO, ...s, mostrar: { ...PADRAO.mostrar, ...(s.mostrar || {}) } };
  if (!E.MODELOS.some(m => m.id === A.modelo)) A.modelo = PADRAO.modelo;
  if (!Array.isArray(A.ocultos)) A.ocultos = [];
  return A;
}
function salvar() {
  try { localStorage.setItem(chave(), JSON.stringify(A)); } catch {}
  X.est.perfil.arte = A;
  X.agendar('arte', () => X.db('perfis?id=eq.' + X.uid(), { method: 'PATCH', prefer: 'return=minimal', body: { arte: A } }), 1200);
}

// ---------- Dados para a arte ----------
function itensServicos() {
  const p = X.est.perfil, ok = C.horaPronta(p);
  return [...X.est.servicos].sort((a, b) => (a.ordem || 0) - (b.ordem || 0)).map(s => {
    const a = +s.preco_atual || 0, c = ok ? C.precoCerto(p, s) : 0;
    const pr = A.pm === 2 && X.pro() ? X.precoNovo(s) : A.pm === 1 && c ? Math.max(c, a) : (a || c);
    return { id: s.id, n: s.nome, p: pr, g: s.grupo || C.GRUPOS[0] };
  });
}
function grupos() {
  const its = itensServicos().filter(i => !A.ocultos.includes(i.id) && i.p > 0);
  const nomes = [...C.GRUPOS, ...new Set(its.map(i => i.g).filter(g => !C.GRUPOS.includes(g)))];
  return nomes.map(t => ({ t, itens: its.filter(i => i.g === t).map(i => ({ n: i.n, p: i.p })) })).filter(g => g.itens.length);
}
function dados(extra = {}) {
  const p = X.est.perfil, t = E.TITULOS[A.tit] || E.TITULOS[0], m = A.mostrar;
  return {
    modelo: A.modelo, cor: A.cor, fmt: A.fmt, t1: t[0], t2: t[1],
    est: p.estudio || p.nome || '', sub: A.sub || '', wa: p.whatsapp || '', ig: p.instagram || '', end: p.endereco || '',
    pagamento: A.pagamento, obs: A.obs, aviso: m.aviso ? A.aviso : '', cta: m.cta ? A.cta : '',
    grupos: grupos(), mostrar: { fotos: m.fotos, grupos: m.grupos, pagamento: m.pagamento, obs: m.obs, logo: m.logo },
    fotos: fotos.filter(Boolean), logoImg: logo, cent: A.cent, selo: !X.pro(), ...extra
  };
}

// ---------- Desenho ----------
let quadro = 0;
function pintar() {
  cancelAnimationFrame(quadro);
  quadro = requestAnimationFrame(() => {
    const cv = document.getElementById('cv-arte'); if (!cv) return;
    E.desenhar(cv, dados());
    if (aba === 'modelo') E.MODELOS.forEach((m, i) => { const t = document.getElementById('mini-' + m.id); if (t) E.desenhar(t, dados({ modelo: m.id, cor: m.id === A.modelo ? A.cor : 0, fmt: 0 })); });
  });
}

export async function entrar() {
  cfg();
  E.carregarFontes().then(pintar);
  if (carregado) return;
  carregado = true;
  try {
    const uid = X.uid();
    const blobs = await Promise.all([0, 1, 2].map(i => F.ler(`${uid}:foto${i}`)));
    for (let i = 0; i < 3; i++) { if (blobs[i]) { urls[i] = URL.createObjectURL(blobs[i]); fotos[i] = await F.imagemDe(blobs[i]); } }
    const lb = await F.ler(`${uid}:logo`);
    if (lb) { logoUrl = URL.createObjectURL(lb); logo = await F.imagemDe(lb); }
    if (X.est.tela === 'artes') { X.desenhar(); }
  } catch { /* sem IndexedDB: segue sem fotos */ }
}

// ---------- Tela ----------
const esc = s => X.esc(s);
const sw = (k, rot, dica = '') => `<label class="sw"><input type="checkbox" role="switch" data-mo="${k}" ${A.mostrar[k] ? 'checked' : ''}><span class="trilho" aria-hidden="true"></span><span class="sw-txt">${rot}${dica ? `<small>${dica}</small>` : ''}</span></label>`;
const texto = (k, rot, max = 60) => A.mostrar[k] ? `<label class="campo sub">${rot}<input data-tx="${k}" maxlength="${max}" value="${esc(A[k])}"></label>` : '';
const seg = (nome, atual, ops) => `<div class="seg" role="radiogroup" aria-label="${nome}">${ops.map(([v, t, d]) =>
  `<button role="radio" aria-checked="${v === atual}" class="${v === atual ? 'on' : ''}" data-${nome}="${v}">${t}${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>`;

function painelModelo() {
  const M = E.MODELOS.find(m => m.id === A.modelo);
  return `
    ${X.pro() ? '' : '<p class="nota">No grátis, a imagem sai com um selinho discreto do app no rodapé. No PRO, sai sem.</p>'}
    <h2>Modelo</h2>
    <div class="minis">${E.MODELOS.map(m => `<button class="mini ${m.id === A.modelo ? 'on' : ''}" data-modelo="${m.id}" aria-pressed="${m.id === A.modelo}">
      <canvas id="mini-${m.id}" aria-hidden="true"></canvas><span>${m.nome}</span></button>`).join('')}</div>
    <h2>Cor <span class="cor-nome">${esc((M.cores[A.cor] || M.cores[0]).n)}</span></h2>
    <div class="bolinhas" role="radiogroup" aria-label="Cor do modelo">${M.cores.map((c, i) => `<button class="bolinha ${i === A.cor ? 'on' : ''}" data-cor="${i}" role="radio" aria-checked="${i === A.cor}" aria-label="${esc(c.n)}" title="${esc(c.n)}"
      style="background:linear-gradient(135deg,${c.bg} 50%,${c.ac} 50%)"></button>`).join('')}</div>
    <h2>Formato</h2>
    ${seg('fmt', A.fmt, [[0, 'Stories', '9:16'], [1, 'Feed', '4:5'], [2, 'Quadrado', '1:1']])}
    <h2>Título</h2>
    <div class="chips">${E.TITULOS.map((t, i) => `<button class="chip ${i === A.tit ? 'on' : ''}" data-tit="${i}" aria-pressed="${i === A.tit}">${t[0]} ${t[1]}</button>`).join('')}</div>`;
}

function painelConteudo() {
  const its = itensServicos(), semHora = A.pm && !C.horaPronta(X.est.perfil);
  return `
    <h2>Preço na tabela</h2>
    ${seg('pm', A.pm, [[0, 'Cobro hoje'], [1, 'Preço certo'], ...(X.pro() && X.temPlano() ? [[2, 'Novos valores', 'do plano']] : [])])}
    ${semHora ? '<p class="msg erro">Para mostrar o preço certo, preencha antes <button class="link inline" data-ir="hora">Minha hora</button>.</p>'
      : `<p class="nota">${A.pm === 2 ? 'Mostra os preços da 1ª etapa do seu plano de reajuste.' : A.pm ? 'Mostra o preço certo de cada serviço (ou o seu, se já for maior).' : 'Mostra o que você cobra hoje.'}</p>`}
    <h2>Serviços na tabela</h2>
    ${its.length ? `<div class="lista-ck">${its.map(i => `<label class="ck"><input type="checkbox" data-sv="${i.id}" ${A.ocultos.includes(i.id) ? '' : 'checked'}>
      <span><b>${esc(i.n)}</b><small>${esc(i.g)}</small></span><em>${i.p > 0 ? C.real(i.p) : 'sem preço'}</em></label>`).join('')}</div>
      <p class="nota">Nome, preço e grupo você muda em <button class="link inline" data-ir="servicos">Meus serviços</button>.${X.pro() ? '' : ` No grátis, até ${C.LIMITE_GRATIS} serviços.`}</p>`
      : '<p class="vazio">Nenhum serviço ainda.</p><button class="btn alt" data-ir="servicos">Cadastrar meus serviços</button>'}
    <h2>O que aparece</h2>
    <div class="sws">
      ${sw('grupos', 'Separar por grupos', 'Unhas simples, Alongamento, Extras...')}
      ${sw('pagamento', 'Formas de pagamento')}${texto('pagamento', 'Texto do pagamento')}
      ${sw('obs', 'Observação')}${texto('obs', 'Texto da observação', 70)}
      ${sw('aviso', 'Aviso no topo', 'Bom para anunciar reajuste')}${texto('aviso', 'Texto do aviso', 50)}
      ${sw('cta', 'Frase de chamada')}${texto('cta', 'Frase', 40)}
      <label class="sw"><input type="checkbox" role="switch" data-cent ${A.cent ? 'checked' : ''}><span class="trilho" aria-hidden="true"></span><span class="sw-txt">Mostrar centavos<small>R$ 35,00 em vez de R$ 35</small></span></label>
    </div>`;
}

function slot(i, url, rotulo) {
  const id = i === 'logo' ? 'logo' : 'foto' + i;
  return url
    ? `<div class="slot cheio"><img src="${url}" alt="${rotulo}"><div class="slot-acoes">
        <label class="mini-btn">Trocar<input type="file" accept="image/*" data-foto="${i}" class="vh"></label>
        <button class="mini-btn" data-rmfoto="${i}" aria-label="Remover ${rotulo}">Remover</button></div></div>`
    : `<label class="slot vazio" for="in-${id}"><span aria-hidden="true">+</span>${i === 'logo' ? 'Enviar logo' : 'Adicionar foto'}<input id="in-${id}" type="file" accept="image/*" data-foto="${i}" class="vh"></label>`;
}
function painelFotos() {
  return `
    <div class="sws">${sw('fotos', 'Mostrar fotos na arte', 'Sem fotos, a arte usa um desenho de unhas')}</div>
    <div class="slots">${[0, 1, 2].map(i => slot(i, urls[i], 'foto ' + (i + 1))).join('')}</div>
    <p class="nota">Use fotos dos seus trabalhos. Elas ficam guardadas só neste aparelho, são reduzidas e saem sem a localização de onde foram tiradas.</p>
    <h2>Logo</h2>
    <div class="sws">${sw('logo', 'Mostrar monograma no topo', 'Sem imagem, usamos suas iniciais em letra de assinatura')}</div>
    <div class="slots um">${slot('logo', logoUrl, 'logo')}</div>`;
}
function painelDados() {
  const p = X.est.perfil;
  return `
    <p class="nota">Aparece na arte. Deixe em branco o que não quiser mostrar.</p>
    <label class="campo">Nome na tabela<input data-pf="estudio" maxlength="80" value="${esc(p.estudio)}" placeholder="${esc(p.nome || 'Seu nome ou do estúdio')}"><small>Aparece em letra de assinatura no topo.</small></label>
    <label class="campo">Embaixo do nome<input data-tx="sub" maxlength="30" value="${esc(A.sub)}" placeholder="Nail Designer"><small>Ex.: Nail Designer, Manicure e Pedicure, Studio de Unhas.</small></label>
    <label class="campo">WhatsApp<input data-pf="whatsapp" maxlength="30" inputmode="tel" value="${esc(p.whatsapp)}" placeholder="(11) 9 0000-0000"></label>
    <label class="campo">Instagram<input data-pf="instagram" maxlength="60" value="${esc(p.instagram)}" placeholder="@seuestudio"></label>
    <label class="campo">Endereço<input data-pf="endereco" maxlength="120" value="${esc(p.endereco)}" placeholder="Rua, número · bairro"></label>`;
}

export function html() {
  cfg();
  const share = !!navigator.canShare;
  const paineis = { modelo: painelModelo, conteudo: painelConteudo, fotos: painelFotos, dados: painelDados };
  return `
    <div class="est-grade ${recolhida ? 'recolhida' : ''}">
      <div class="est-palco">
        <div class="previa"><canvas id="cv-arte" role="img" aria-label="Prévia da sua tabela de preços"></canvas>
          <button class="recolher" id="recolher" aria-expanded="${!recolhida}">${recolhida ? 'Mostrar prévia' : 'Diminuir prévia'}</button></div>
        <div class="abas" role="tablist" aria-label="Ajustes da tabela">${ABAS.map(([k, t]) =>
          `<button role="tab" id="aba-${k}" aria-controls="painel" aria-selected="${k === aba}" class="${k === aba ? 'on' : ''}" data-aba="${k}">${t}</button>`).join('')}</div>
      </div>
      <section class="est-painel" id="painel" role="tabpanel" aria-labelledby="aba-${aba}">${paineis[aba]()}</section>
    </div>
    <div class="acoes-fixas"><div class="botoes">
      <button class="btn ${share ? 'alt' : ''}" id="baixar">Baixar imagem</button>
      ${share ? '<button class="btn" id="compartilhar">Compartilhar</button>' : ''}
    </div></div>`;
}

export function depois() { pintar(); }
// Vindo do plano de reajuste: tabela com os novos valores e o aviso da data
export function usarNovos(aviso) { cfg(); A.pm = 2; A.tit = 2; A.mostrar.aviso = true; A.aviso = aviso; aba = 'conteudo'; salvar(); }

const toast = t => X.toast(t);
function redesenhar() { const y = scrollY; X.desenhar(); scrollTo(0, y); }

// ---------- Eventos ----------
export async function clique(b) {
  const d = b.dataset;
  if (b.id === 'recolher') { recolhida = !recolhida; redesenhar(); return true; }
  if (d.aba) { aba = d.aba; redesenhar(); document.getElementById('aba-' + aba)?.focus(); return true; }
  if (d.modelo) { if (A.modelo !== d.modelo) { A.modelo = d.modelo; A.cor = 0; salvar(); } redesenhar(); return true; }
  if (d.cor !== undefined) { A.cor = +d.cor; salvar(); redesenhar(); return true; }
  if (d.fmt !== undefined) { A.fmt = +d.fmt; salvar(); redesenhar(); return true; }
  if (d.tit !== undefined) { A.tit = +d.tit; salvar(); redesenhar(); return true; }
  if (d.pm !== undefined) { A.pm = +d.pm; salvar(); redesenhar(); return true; }
  if (d.rmfoto !== undefined) {
    const i = d.rmfoto, k = i === 'logo' ? 'logo' : 'foto' + i;
    try { await F.apagar(`${X.uid()}:${k}`); } catch {}
    if (i === 'logo') { if (logoUrl) URL.revokeObjectURL(logoUrl); logo = logoUrl = null; }
    else { if (urls[i]) URL.revokeObjectURL(urls[i]); fotos[i] = urls[i] = null; }
    redesenhar(); toast('Removida.'); return true;
  }
  if (b.id === 'baixar' || b.id === 'compartilhar') { await exportar(b.id === 'compartilhar'); return true; }
  return false;
}

export function entrada(t) {
  if (t.dataset.tx) { A[t.dataset.tx] = t.value.slice(0, 80); salvar(); pintar(); }
  if (t.dataset.pf) {
    const k = t.dataset.pf; X.est.perfil[k] = t.value.trim() || null; pintar();
    X.agendar('pf:' + k, () => X.db('perfis?id=eq.' + X.uid(), { method: 'PATCH', prefer: 'return=minimal', body: { [k]: X.est.perfil[k] } }));
  }
}

export async function mudanca(t) {
  if (t.dataset.mo) { A.mostrar[t.dataset.mo] = t.checked; salvar(); redesenhar(); return; }
  if (t.dataset.cent !== undefined) { A.cent = t.checked; salvar(); pintar(); return; }
  if (t.dataset.sv) {
    const id = t.dataset.sv; A.ocultos = t.checked ? A.ocultos.filter(x => x !== id) : [...new Set([...A.ocultos, id])];
    salvar(); pintar(); return;
  }
  if (t.dataset.foto !== undefined && t.files?.[0]) {
    const i = t.dataset.foto, eLogo = i === 'logo';
    toast('Preparando a foto...');
    try {
      const blob = await F.tratar(t.files[0], eLogo ? { lado: 400, logo: true } : { lado: 640 });
      await F.guardar(`${X.uid()}:${eLogo ? 'logo' : 'foto' + i}`, blob);
      const url = URL.createObjectURL(blob), im = await F.imagemDe(blob);
      if (eLogo) { if (logoUrl) URL.revokeObjectURL(logoUrl); logoUrl = url; logo = im; A.mostrar.logo = true; }
      else { if (urls[i]) URL.revokeObjectURL(urls[i]); urls[i] = url; fotos[i] = im; A.mostrar.fotos = true; }
      salvar(); redesenhar(); toast(eLogo ? 'Logo pronto.' : 'Foto pronta.');
      X.evento('arte_foto', { tipo: eLogo ? 'logo' : 'foto' });
    } catch (e) { toast(e.message || 'Não consegui usar essa foto.'); }
    t.value = '';
  }
}

async function exportar(compartilhar) {
  await E.carregarFontes();
  const cv = document.createElement('canvas'); E.desenhar(cv, dados());
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (!blob) return toast('Não consegui gerar a imagem. Tente de novo.');
  const nome = 'tabela-de-precos-' + ((X.est.perfil.estudio || 'estudio').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'estudio') + '.png';
  const arq = new File([blob], nome, { type: 'image/png' });
  X.evento('arte', { acao: compartilhar ? 'compartilhar' : 'baixar', modelo: A.modelo, fmt: A.fmt, pro: X.pro() });
  if (!A.exportou) { A.exportou = true; salvar(); }
  if (compartilhar && navigator.canShare?.({ files: [arq] })) {
    try { await navigator.share({ files: [arq], title: 'Tabela de preços' }); convite(); } catch {}
    return;
  }
  const u = URL.createObjectURL(blob), l = document.createElement('a');
  l.href = u; l.download = nome; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  if (!convite()) toast('Imagem salva. Procure em Downloads ou na galeria.');
}

// Convite leve para o PRO depois de baixar ou compartilhar (só no grátis, sem bloquear nada).
// Aparece no 2º, no 5º e depois a cada 10 imagens, para não virar incômodo.
function convite() {
  if (X.pro()) return false;
  let n = 0; const k = 'pcu.downloads.' + X.uid();
  try { n = (+localStorage.getItem(k) || 0) + 1; localStorage.setItem(k, n); } catch { return false; }
  if (!(n === 2 || n === 5 || (n > 5 && n % 10 === 0))) return false;
  X.toast('Tabela salva! Quer sem o selo e com todos os seus serviços?', { rotulo: 'Ver o PRO', fn: () => X.abrirFolha('download') });
  X.evento('pro_convite', { downloads: n });
  return true;
}
