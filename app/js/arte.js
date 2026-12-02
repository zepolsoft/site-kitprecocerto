// Estúdio de artes: desenha a tabela de preços num <canvas>. Sem dependências.
// Mesmo desenho do protótipo. Plano grátis: 2 estilos, 3 cores, stories, nome e WhatsApp, até 4 serviços, marquinha.

export const PAL = [
  { n: 'Rosa e preto', bg: '#141114', bg2: '#2b2328', ink: '#ffffff', ac: '#f2a7c9', ac2: '#d9448c' },
  { n: 'Preto e dourado', bg: '#0d0c0a', bg2: '#241e14', ink: '#f7f1e6', ac: '#e3b85c', ac2: '#b8892c' },
  { n: 'Nude', bg: '#f2ede7', bg2: '#e2d6c9', ink: '#5e4a37', ac: '#8a6b4e', ac2: '#cdb7a0' },
  { n: 'Rosa claro', bg: '#f4e5de', bg2: '#eaa3b8', ink: '#2b1a1f', ac: '#b8386a', ac2: '#f2c2d1' },
  { n: 'Pink neon', bg: '#171717', bg2: '#2b2b2b', ink: '#ffffff', ac: '#ff1aa8', ac2: '#ff8fd1' },
  { n: 'Vinho', bg: '#3a0f22', bg2: '#5c1a37', ink: '#fbefea', ac: '#f3c978', ac2: '#d0729a' },
  { n: 'Lilás', bg: '#efe8f7', bg2: '#cdb8ea', ink: '#2e2340', ac: '#7a4fc0', ac2: '#b79ae0' },
  { n: 'Verde menta', bg: '#e8f3ee', bg2: '#bfe0d1', ink: '#1f3a30', ac: '#2b8562', ac2: '#9fd3bc' }
];
export const FON = [
  { n: 'Elegante', t: 'Cormorant Garamond', tw: 700, s: 'Great Vibes', b: 'Montserrat' },
  { n: 'Moderna', t: 'Anton', tw: 400, s: 'Dancing Script', b: 'Montserrat' },
  { n: 'Delicada', t: 'Josefin Sans', tw: 600, s: 'Allura', b: 'Josefin Sans' },
  { n: 'Manuscrita', t: 'Caveat', tw: 700, s: 'Caveat', b: 'Caveat' }
];
export const STL = [
  { n: 'Clássico com flores', pal: 0, font: 0, deco: 'leaves', list: 'rows', caps: true, title: 'stack', free: 1 },
  { n: 'Aquarela', pal: 3, font: 3, deco: 'blobs', list: 'center', title: 'one', free: 1 },
  { n: 'Minimalista', pal: 2, font: 0, deco: 'leafline', list: 'rows', title: 'big' },
  { n: 'Luxo dourado', pal: 1, font: 0, deco: 'circles', list: 'dots', title: 'stack' },
  { n: 'Neon', pal: 4, font: 1, deco: 'sparkles', list: 'lines', title: 'neon' },
  { n: 'Cartão', pal: 5, font: 2, deco: 'card', list: 'pills', title: 'stack' }
];
export const FMT = [['Stories', 1080, 1920], ['Feed', 1080, 1350], ['Quadrado', 1080, 1080]];
export const TXT = [['Tabela de', 'preços', ''], ['Tabela de', 'valores', ''], ['Novos', 'valores', 'A partir do dia 1º'], ['Nossos', 'serviços', '']];
export const FREEPAL = [0, 3, 2];
export const LIMITE_ITENS_GRATIS = 4, LIMITE_ITENS = 12;

export const PADRAO = { st: 0, pal: 0, font: 0, fmt: 0, pm: 0, t1: 'Tabela de', t2: 'preços', aviso: '', cta: 'Agende seu horário', logo: 'none', cent: false };

// Aplica as regras do plano grátis
export function efetivo(Q) {
  if (Q.pro) return Q;
  const st = STL[Q.st]?.free ? Q.st : 0, s = STL[st];
  return { ...Q, st, pal: FREEPAL.includes(Q.pal) ? Q.pal : s.pal, font: s.font, fmt: 0, t1: 'Tabela de', t2: 'preços',
    aviso: '', logo: 'none', ig: '', end: '', items: Q.items.slice(0, LIMITE_ITENS_GRATIS) };
}

// Fontes da arte: só carregam quando o estúdio abre
let fontesProntas = null;
export function carregarFontes() {
  if (fontesProntas) return fontesProntas;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@700&family=Great+Vibes&family=Anton&family=Dancing+Script:wght@700&family=Josefin+Sans:wght@500;600;700&family=Allura&family=Caveat:wght@500;700&family=Montserrat:wght@500;600;700&display=swap';
  document.head.append(l);
  const espera = new Promise(r => { l.onload = r; l.onerror = r; setTimeout(r, 4000); });
  fontesProntas = espera.then(() => Promise.all(FON.flatMap(f => [fnt(60, f.t, f.tw), fnt(60, f.s), fnt(60, f.s, 700), fnt(60, f.b, 700), fnt(60, f.b, 500), fnt(60, f.b, 600)])
    .map(x => document.fonts?.load(x).catch(() => {})))).catch(() => {});
  return fontesProntas;
}

let g; // contexto do canvas em uso
const fnt = (sz, fam, w) => `${w || 400} ${Math.round(sz)}px "${fam}", serif`;
function fit(t, max, sz, fam, w) { g.font = fnt(sz, fam, w); while (g.measureText(t).width > max && sz > 10) { sz *= 0.94; g.font = fnt(sz, fam, w); } return sz; }
function sp(v) { if ('letterSpacing' in g) g.letterSpacing = v + 'px'; }
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function leaf(x, y, sc, ang, col, fill) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(120, -40, 260, 10); g.stroke();
  for (let i = 1; i < 6; i++) {
    const t = i / 6, px = 260 * t, py = -40 * t * (1 - t) * 2 + 10 * t * t;
    g.save(); g.translate(px, py); g.rotate(i % 2 ? -0.9 : 0.9); g.beginPath(); g.ellipse(0, (i % 2 ? -1 : 1) * 18, 10, 24, 0, 0, Math.PI * 2); fill ? g.fill() : g.stroke(); g.restore();
  }
  g.restore();
}
function star(x, y, r, col) {
  g.save(); g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rad = i % 2 ? r * 0.22 : r; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  g.closePath(); g.fill(); g.restore();
}
function deco(W, H, p, s, Q) {
  if (s.deco === 'leaves') {
    [[0, 0, 0], [W, 0, Math.PI / 2], [0, H, -Math.PI / 2], [W, H, Math.PI]].forEach(([x, y, a]) => { leaf(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 1.1, a + 0.5, p.ac, 1); leaf(x, y, 0.8, a + 0.15, p.ac, 1); });
    if (Q.logo === 'none') {
      g.save(); g.fillStyle = p.ac; const cx = W / 2; g.beginPath();
      g.moveTo(cx - 60, 170); g.lineTo(cx - 70, 120); g.lineTo(cx - 30, 145); g.lineTo(cx, 100); g.lineTo(cx + 30, 145); g.lineTo(cx + 70, 120); g.lineTo(cx + 60, 170);
      g.closePath(); g.fill(); g.restore();
    }
  }
  if (s.deco === 'blobs') {
    g.save(); g.fillStyle = p.ac2; g.beginPath(); g.ellipse(W * 0.95, H * 0.12, W * 0.42, H * 0.17, 0.4, 0, 7); g.fill();
    g.beginPath(); g.ellipse(W * 0.02, H * 0.93, W * 0.5, H * 0.14, -0.3, 0, 7); g.fill();
    g.globalAlpha = 0.7; g.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(W * 0.6 + ((i * 97) % 300), H * 0.86 + ((i * 53) % 160), 6 + (i % 4) * 3, 0, 7); g.fill(); }
    g.restore(); leaf(W * 0.06, H * 0.03, 1.1, 0.1, p.ink, 0);
  }
  if (s.deco === 'leafline') { g.save(); g.globalAlpha = 0.28; leaf(W * 0.62, H * 0.04, 1.5, 0.7, p.ac, 0); leaf(-20, H * 0.78, 1.6, -0.4, p.ac, 0); g.restore(); }
  if (s.deco === 'circles') {
    g.save();
    for (let i = 0; i < 70; i++) { g.globalAlpha = 0.25 + (i % 5) * 0.1; g.fillStyle = p.ink; g.beginPath(); g.arc((i * 373) % W, (i * 619) % H, 1.5 + (i % 3), 0, 7); g.fill(); }
    g.globalAlpha = 0.95; const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, p.ac); gr.addColorStop(1, p.ac2); g.fillStyle = gr;
    [[W * 0.93, H * 0.25, W * 0.09], [W * 0.06, H * 0.55, W * 0.05], [W * 0.9, H * 0.7, W * 0.06]].forEach(c => { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.fill(); });
    g.restore();
  }
  if (s.deco === 'sparkles') {
    g.save(); g.globalAlpha = 0.08; g.fillStyle = '#fff';
    [[W * 0.85, H * 0.08, W * 0.2], [W * 0.1, H * 0.88, W * 0.25]].forEach(c => { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.fill(); });
    g.restore();
    [[W * 0.86, H * 0.1, 40], [W * 0.8, H * 0.14, 18], [W * 0.12, H * 0.27, 32], [W * 0.2, H * 0.8, 22], [W * 0.88, H * 0.83, 28]].forEach(a => star(a[0], a[1], a[2], '#fff'));
  }
}

const iniciais = est => est.split(/\s+/).filter(w => w.length > 2).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PC';

// Q: { pro, st, pal, font, fmt, t1, t2, aviso, cta, est, wa, ig, end, logo ('none'|'ini'|'img'), img (Image), cent, items:[{n,p}] }
export function desenharArte(canvas, Q0) {
  const Q = efetivo(Q0);
  g = canvas.getContext('2d');
  const [, W, H] = FMT[Q.fmt] || FMT[0];
  canvas.width = W; canvas.height = H;
  const p = PAL[Q.pal], f = FON[Q.font], s = STL[Q.st], pad = W * 0.09, U = W * Math.min(1, H / W / 1.78);
  const preco = v => 'R$ ' + (Q.cent ? (+v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(+v).toLocaleString('pt-BR'));

  const bg = g.createLinearGradient(0, 0, W * 0.3, H); bg.addColorStop(0, p.bg); bg.addColorStop(1, p.bg2);
  g.fillStyle = s.deco === 'blobs' || s.deco === 'leafline' ? p.bg : bg; g.fillRect(0, 0, W, H);
  deco(W, H, p, s, Q);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let y = pad + (s.deco === 'leaves' && Q.logo === 'none' ? 110 : 0);

  if (Q.logo !== 'none') {
    const r = U * 0.07; y += r; g.save(); g.beginPath(); g.arc(W / 2, y, r, 0, 7); g.fillStyle = p.ac; g.fill();
    if (Q.logo === 'img' && Q.img) { g.clip(); const im = Q.img, sc = Math.max(2 * r / im.width, 2 * r / im.height); g.drawImage(im, W / 2 - im.width * sc / 2, y - im.height * sc / 2, im.width * sc, im.height * sc); }
    else { g.fillStyle = p.bg; g.font = fnt(r * 0.8, f.t, f.tw); g.textBaseline = 'middle'; g.fillText(iniciais(Q.est || ''), W / 2, y + 2); }
    g.restore(); g.textBaseline = 'alphabetic'; y += r + U * 0.06;
  }
  if (Q.est) { g.fillStyle = p.ink; g.globalAlpha = 0.85; sp(U * 0.006); const z = fit(Q.est.toUpperCase(), W - 2 * pad, U * 0.03, f.b, 600); g.fillText(Q.est.toUpperCase(), W / 2, y); sp(0); g.globalAlpha = 1; y += z * 0.6; }

  const T1 = Q.t1 || '', T2 = Q.t2 || '';
  if (s.title === 'stack') {
    y += U * 0.1; sp(U * 0.012); fit(T1.toUpperCase(), W - 2 * pad, U * 0.095, f.t, f.tw); g.fillStyle = p.ink; g.fillText(T1.toUpperCase(), W / 2, y); sp(0);
    const z2 = fit(T2, W - 2 * pad, U * 0.15, f.s, 400); g.fillStyle = p.ac; g.fillText(T2, W / 2, y + z2 * 0.8); y += z2 * 0.95;
  } else if (s.title === 'one') {
    y += U * 0.12; const t = T1 + ' ' + T2; fit(t, W - 2 * pad, U * 0.12, f.t, f.tw); g.fillStyle = p.ink; g.fillText(t, W / 2, y); y += U * 0.03;
  } else if (s.title === 'big') {
    y += U * 0.17; sp(U * 0.01); fit(T1.toUpperCase(), W - 2 * pad, U * 0.17, f.t, 500); g.fillStyle = p.ac; g.fillText(T1.toUpperCase(), W / 2, y); sp(0);
    const z2 = fit(T2, W - 2 * pad, U * 0.19, f.s, 400); g.fillText(T2, W / 2, y + z2 * 0.55); y += z2 * 0.75;
  } else {
    y += U * 0.2; const z = fit(T1.toUpperCase(), W - 2 * pad, U * 0.2, f.t, f.tw);
    g.save(); g.shadowColor = p.ac; g.shadowBlur = 30; g.fillStyle = p.ac; g.fillText(T1.toUpperCase(), W / 2, y); g.restore();
    const z2 = fit(T2, W - 2 * pad, U * 0.17, f.s, 700); g.fillStyle = p.ink; g.fillText(T2, W / 2, y + z2 * 0.35); y += z2 * 0.55;
    [[pad * 0.9, y - z2 * 0.4], [W - pad * 0.9, y - z * 1.1]].forEach(a => star(a[0], a[1], 26, '#fff'));
  }
  if (Q.aviso) { y += U * 0.06; g.fillStyle = p.ac; fit(Q.aviso, W - 2 * pad, U * 0.036, f.b, 600); g.fillText(Q.aviso, W / 2, y); }

  const items = Q.items.filter(it => it.n);
  const hasF = Q.cta || Q.wa || Q.ig || Q.end, fH = hasF ? U * 0.3 : 0, top = y + U * 0.06, bot = H - pad - fH - (Q.pro ? 0 : W * 0.04);
  const n = Math.max(1, items.length), k = s.list === 'pills' ? 1.9 : 1, u = Math.min(W * 0.1, (bot - top) / (n * k)), fs = Math.min(u * 0.48, W * 0.05);
  if (s.deco === 'card') { g.save(); g.fillStyle = '#ffffff'; g.globalAlpha = 0.09; rr(pad * 0.6, top - u * 0.3, W - pad * 1.2, n * k * u + u * 0.4, 40); g.fill(); g.restore(); }
  g.textBaseline = 'middle';
  items.forEach((it, i) => {
    const cy = top + u * k * i + u * 0.5, nm = s.caps ? it.n.toUpperCase() : it.n, pr = preco(it.p);
    if (s.list === 'center') { g.textAlign = 'center'; g.fillStyle = p.ink; fit(nm + '  ' + pr, W - 2 * pad, fs * 1.25, f.b, 600); g.fillText(nm + '  ' + pr, W / 2, cy); return; }
    if (s.list === 'pills') {
      g.textAlign = 'center'; g.fillStyle = p.ink; fit(nm, W - 2 * pad, fs * 1.1, f.b, 600); g.fillText(nm, W / 2, cy);
      g.font = fnt(fs * 0.85, f.b, 700); const pw = g.measureText(pr).width + fs * 1.4; g.fillStyle = p.ac; rr(W / 2 - pw / 2, cy + u * 0.42, pw, fs * 1.35, fs * 0.67); g.fill();
      g.fillStyle = p.bg; g.fillText(pr, W / 2, cy + u * 0.42 + fs * 0.68); return;
    }
    g.font = fnt(fs * 0.95, f.b, 700); const pwid = g.measureText(pr).width; g.textAlign = 'right'; g.fillStyle = s.list === 'lines' ? p.ac2 : p.ink; g.fillText(pr, W - pad, cy);
    g.textAlign = 'left'; g.fillStyle = p.ink; sp(s.caps ? W * 0.004 : 0); fit(nm, W - 2 * pad - pwid - W * 0.05, fs, f.b, 500); g.fillText(nm, pad, cy); const nw = g.measureText(nm).width; sp(0);
    if (s.list === 'dots') { g.fillStyle = p.ac; for (let x = pad + nw + W * 0.02; x < W - pad - pwid - W * 0.02; x += W * 0.018) { g.beginPath(); g.arc(x, cy + fs * 0.25, 2.5, 0, 7); g.fill(); } }
    if (s.list === 'lines') { g.fillStyle = p.ac; g.fillRect(pad, cy + u * 0.46, W - 2 * pad, 3); }
  });
  g.textBaseline = 'alphabetic'; g.textAlign = 'center';

  if (hasF) {
    let fy = H - pad - fH + U * 0.07 - (Q.pro ? 0 : U * 0.04);
    if (Q.cta) { g.fillStyle = p.ac; fit(Q.cta, W - 2 * pad, U * 0.07, f.s, 700); g.fillText(Q.cta, W / 2, fy); }
    fy += U * 0.05;
    if (Q.wa) {
      const t = 'WhatsApp ' + Q.wa; g.font = fnt(U * 0.036, f.b, 700); const w = Math.min(W - 2 * pad, g.measureText(t).width + U * 0.1);
      g.fillStyle = p.ac; rr(W / 2 - w / 2, fy, w, U * 0.085, U * 0.0425); g.fill(); g.fillStyle = p.bg; g.textBaseline = 'middle';
      fit(t, w - U * 0.06, U * 0.036, f.b, 700); g.fillText(t, W / 2, fy + U * 0.0425); g.textBaseline = 'alphabetic';
    }
    fy += U * 0.14; const sm = [Q.ig, Q.end].filter(Boolean).join('  ·  ');
    if (sm) { g.fillStyle = p.ink; g.globalAlpha = 0.85; fit(sm, W - 2 * pad, U * 0.03, f.b, 500); g.fillText(sm, W / 2, fy); g.globalAlpha = 1; }
  }
  if (!Q.pro) {
    g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(0, H - W * 0.045, W, W * 0.045); g.fillStyle = '#fff'; g.globalAlpha = 0.9;
    g.font = fnt(W * 0.022, 'Montserrat', 600); g.textBaseline = 'middle'; g.fillText('feito com Preço Certo Unhas · faça a sua grátis', W / 2, H - W * 0.0225);
    g.globalAlpha = 1; g.textBaseline = 'alphabetic';
  }
}
