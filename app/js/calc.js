// Contas da Calculadora Preço Certo. Funções puras: recebem o perfil e os serviços, não mexem na tela.
// Mesmas fórmulas do protótipo e da estratégia.

export const CUSTOS = [
  ['aluguel', 'Aluguel do espaço', 'Se atende em casa, uma parte da conta de casa'],
  ['contas', 'Água, luz e internet', ''],
  ['mei', 'MEI e impostos', ''],
  ['outros', 'Outros fixos', 'Limpeza, apps, cursos, manutenção']
];

// Grupos da tabela de preços (aparecem como títulos na arte)
export const GRUPOS = ['Unhas simples', 'Alongamento', 'Manutenção', 'Extras'];

// Sugestões: [nome, minutos, material R$, grupo]
export const SUGESTOES = [
  ['Mão', 45, 4, 0], ['Pé', 45, 4, 0], ['Pé e mão', 75, 6, 0], ['Esmaltação em gel', 40, 5, 0],
  ['Banho de gel', 60, 8, 1], ['Gel na tip', 90, 12, 1], ['Fibra de vidro', 120, 18, 1], ['Manutenção', 75, 8, 2],
  ['Blindagem', 60, 7, 1], ['Nail art (por unha)', 10, 2, 3], ['Spa dos pés', 40, 6, 3]
];

export const LIMITE_GRATIS = 4;

const n = v => (Number.isFinite(+v) ? +v : 0);

// Custos fixos: soma dos detalhes, ou o total que ela informou (quem não sabe detalhar)
export const somaDetalhes = p => CUSTOS.reduce((a, [k]) => a + n(p.custos_fixos?.[k]), 0);
export const fixos = p => somaDetalhes(p) || n(p.custos_fixos?.total);
export const horasMes = p => n(p.dias_mes) * n(p.horas_dia);
export const horaPronta = p => n(p.meta_ganho) > 0 && n(p.dias_mes) > 0 && n(p.horas_dia) > 0;
export const valorHora = p => (fixos(p) + n(p.meta_ganho)) / Math.max(1, horasMes(p));
export const horaFixa = p => fixos(p) / Math.max(1, horasMes(p));

const tx = p => n(p.taxa_cartao ?? 3.5) / 100;
const rs = p => n(p.reserva ?? 10) / 100;
const den = p => Math.max(0.05, 1 - tx(p) - rs(p));

export const custoServico = (p, s) => valorHora(p) * n(s.minutos) / 60 + n(s.material);
export const semArredondar = (p, s) => custoServico(p, s) / den(p);
export const precoCerto = (p, s) => Math.ceil(semArredondar(p, s) / 5) * 5;
export const precoMinimo = (p, s) => (horaFixa(p) * n(s.minutos) / 60 + n(s.material)) / Math.max(0.05, 1 - tx(p));

// O que sobra de cada atendimento depois da maquininha e do material
const sobra = (p, s, preco) => preco * (1 - tx(p)) - n(s.material);
const novoPreco = (p, s) => Math.max(precoCerto(p, s), n(s.preco_atual));
const comPreco = sv => sv.filter(s => n(s.preco_atual) > 0 && n(s.qtd_mes) > 0);

// Quanto a mais por mês, cobrando o preço certo nos serviços que estão abaixo dele
export const ganhoMes = (p, sv) => comPreco(sv).reduce((a, s) => a + Math.max(0, precoCerto(p, s) - n(s.preco_atual)) * n(s.qtd_mes), 0);

// Quantos atendimentos por mês ela pode perder e ainda ganhar mais do que hoje
export function podePerder(p, sv) {
  const l = comPreco(sv);
  const hoje = l.reduce((a, s) => a + sobra(p, s, n(s.preco_atual)) * n(s.qtd_mes), 0);
  const depois = l.reduce((a, s) => a + sobra(p, s, novoPreco(p, s)) * n(s.qtd_mes), 0);
  const q = l.reduce((a, s) => a + n(s.qtd_mes), 0);
  return q && depois > hoje && depois > 0 ? Math.floor((depois - hoje) / (depois / q)) : 0;
}

// Por serviço: quantos atendimentos daquele serviço ela pode perder com o novo preço
export function podePerderServico(p, s) {
  const a = sobra(p, s, n(s.preco_atual)), b = sobra(p, s, novoPreco(p, s));
  return b > a && b > 0 ? Math.floor(n(s.qtd_mes) * (1 - Math.max(0, a) / b)) : 0;
}

export const real = v => 'R$ ' + Math.round(n(v)).toLocaleString('pt-BR');
export const real2 = v => n(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Situação de um serviço: lista de selos [tipo, texto]
export function situacao(p, s) {
  const c = precoCerto(p, s), a = n(s.preco_atual), cc = n(s.preco_concorrente), out = [];
  if (!a) out.push(['info', 'Preencha quanto cobra hoje para comparar']);
  else if (a < precoMinimo(p, s)) out.push(['bad', 'Abaixo do mínimo: você paga para trabalhar']);
  else if (a < c) out.push([(c - a) / c > 0.1 ? 'bad' : 'warn', `${real(c - a)} abaixo do preço certo`]);
  else out.push(['ok', a > c ? 'Acima do preço certo: ótimo' : 'No ponto']);
  if (a > 0 && c >= a * 1.5) out.push(['warn', `${Math.round((c / a - 1) * 100)}% acima do que você cobra: reajuste em etapas ou revise sua meta`]);
  if (cc > 0) out.push([cc >= c ? 'ok' : 'warn', cc >= c ? `Concorrente cobra ${real(cc)}: seu preço certo está abaixo dela`
    : `Concorrente cobra ${real(cc)}: seu preço certo está ${Math.round((c / cc - 1) * 100)}% acima dela`]);
  return out;
}

// Aceita "12,50", "12.50", "R$ 12" etc.
// Mostra número no formato brasileiro (1.200 · 3,5)
export const formatar = v => (v === null || v === undefined || v === '' || !Number.isFinite(+v)) ? '' : (+v).toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export function numero(txt) {
  const t = String(txt ?? '').replace(/[^\d,.-]/g, '').trim();
  if (!t) return null;
  const v = t.includes(',') ? t.replace(/\./g, '').replace(',', '.')
    : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t;
  const x = parseFloat(v);
  return Number.isFinite(x) ? x : null;
}

// ============================================================
// Ferramentas PRO
// ============================================================
const txc = p => n(p.taxa_cartao ?? 3.5) / 100;
export const arred5 = v => Math.ceil(v / 5) * 5;
// O que fica para ela por atendimento, já pagos maquininha, material e a parte dos custos fixos daquele tempo
export const lucroAtend = (p, s, preco) => n(preco) * (1 - txc(p)) - n(s.material) - horaFixa(p) * n(s.minutos) / 60;
export const lucroHora = (p, s, preco) => n(s.minutos) ? lucroAtend(p, s, preco) / (n(s.minutos) / 60) : 0;
export const metaHora = p => n(p.meta_ganho) / Math.max(1, horasMes(p));
// Contribuição: o que sobra para pagar custos fixos e o ganho dela
export const contribuicao = (p, s, preco) => n(preco) * (1 - txc(p)) - n(s.material);

// Plano de reajuste: preços de cada etapa (a última chega ao preço certo)
export function etapasServico(p, s, nEtapas) {
  const hoje = n(s.preco_atual), alvo = Math.max(precoCerto(p, s), hoje), out = [];
  for (let i = 1; i <= nEtapas; i++) out.push(i === nEtapas ? alvo : Math.min(alvo, arred5(hoje + (alvo - hoje) * i / nEtapas)));
  return out;
}
// Resumo de uma mudança de preços: ganho a mais por mês e quantos atendimentos dá para perder
export function resumoMudanca(p, linhas) { // linhas: [{s, de, para}]
  let antes = 0, depois = 0, q = 0;
  linhas.forEach(({ s, de, para }) => { const k = n(s.qtd_mes); antes += lucroAtend(p, s, de) * k; depois += lucroAtend(p, s, para) * k; q += k; });
  const ganho = depois - antes, medio = q ? depois / q : 0;
  return { ganho, perder: ganho > 0 && medio > 0 ? Math.floor(ganho / medio) : 0 };
}
