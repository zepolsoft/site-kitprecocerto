// Estúdio de artes v3 — 8 modelos com acabamento de nail designer profissional:
// assinatura em letra cursiva, título com faixa, acabamento metalizado, brilho (glitter), monograma e unhas ilustradas.
// desenhar(canvas, { modelo, cor, fmt, t1, t2, est, sub, wa, ig, end, pagamento, obs, aviso, cta,
//   grupos:[{t, itens:[{n,p}]}], mostrar:{fotos, grupos, pagamento, obs, logo}, fotos:[Image], logoImg, cent, selo })

export const FMT = [['Stories', 1080, 1920], ['Feed', 1080, 1350], ['Quadrado', 1080, 1080]];
export const FONTES_URL = 'https://fonts.googleapis.com/css2?family=Allura&family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Great+Vibes&family=Italianno&family=Josefin+Sans:wght@400;600;700&family=Montserrat:wght@400;500;600;700&family=Anton&family=Parisienne&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,500;0,700;1,500&display=swap';
const LISTA_FONTES = ['Allura', 'Cinzel', 'Cormorant Garamond', 'Great Vibes', 'Italianno', 'Josefin Sans', 'Montserrat', 'Anton', 'Parisienne', 'Pinyon Script', 'Playfair Display'];

export async function carregarFontes() {
  if (!document.querySelector('link[data-estudio]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONTES_URL; l.dataset.estudio = '1'; document.head.append(l);
    await new Promise(r => { l.onload = r; l.onerror = r; setTimeout(r, 5000); });
  }
  const pesos = ['400', '500', '600', '700', 'italic 500', 'italic 600'];
  await Promise.all(LISTA_FONTES.flatMap(f => pesos.map(w => document.fonts?.load(`${w} 40px "${f}"`).catch(() => {}))));
}

// ---------- Modelos ----------
const F = {
  mont: ['Montserrat', '500'], montB: ['Montserrat', '700'], montS: ['Montserrat', '600'],
  vibes: ['Great Vibes', '400'], pinyon: ['Pinyon Script', '400'], allura: ['Allura', '400'], italianno: ['Italianno', '400'],
  cinzel: ['Cinzel', '600'], cinzelB: ['Cinzel', '700'], corm: ['Cormorant Garamond', '600'],
  play: ['Playfair Display', '500'], josefin: ['Josefin Sans', '600'], josefinB: ['Josefin Sans', '700'], anton: ['Anton', '400']
};
export const MODELOS = [
  { id: 'rose', nome: 'Rosé Glam', fundo: 'seda', titulo: 'fita', marca: 'assinatura', grupo: 'pill', item: 'leader', foto: 'circles', rodape: 'pill', metal: 1,
    f: { t1: F.vibes, t2: F.montS, item: F.mont, preco: F.montB, grupo: F.montB, cta: F.vibes, marca: F.pinyon, sub: F.montS },
    cores: [{ n: 'Rosé', bg: '#fbeef0', bg2: '#f2d3da', ink: '#4a2430', ac: '#b85c74', ac2: '#e8b4c2' },
            { n: 'Champanhe', bg: '#fbf3ee', bg2: '#efdccf', ink: '#4b3128', ac: '#ad7559', ac2: '#e3c3b0' },
            { n: 'Lavanda', bg: '#f4eef9', bg2: '#e2d3f0', ink: '#3d2a4f', ac: '#8a5cb6', ac2: '#cbb1e4' },
            { n: 'Nude', bg: '#f6eee6', bg2: '#e9d8c6', ink: '#4a3a2e', ac: '#a07655', ac2: '#dcc0a5' },
            { n: 'Verde sálvia', bg: '#eef2ea', bg2: '#d6e1cd', ink: '#2f3d2c', ac: '#62825a', ac2: '#b5cba9' },
            { n: 'Azul serenity', bg: '#eef3fb', bg2: '#d5e0f2', ink: '#26324d', ac: '#5572b3', ac2: '#adc0e8' }] },
  { id: 'gold', nome: 'Black & Gold', fundo: 'luxo', titulo: 'stack', marca: 'assinatura', grupo: 'lines', item: 'leader', foto: 'circles', rodape: 'outline', metal: 1, escuro: 1, tiara: 1,
    f: { t1: F.cinzel, t2: F.vibes, item: F.mont, preco: F.montS, grupo: F.cinzel, cta: F.vibes, marca: F.pinyon, sub: F.cinzel },
    cores: [{ n: 'Dourado', bg: '#141210', bg2: '#060505', ink: '#f6efe3', ac: '#d9b46a', ac2: '#8f6a2c' },
            { n: 'Rosé gold', bg: '#17110f', bg2: '#070404', ink: '#f8ece8', ac: '#e3a596', ac2: '#9b5f52' },
            { n: 'Champanhe', bg: '#1a1714', bg2: '#080706', ink: '#f7f0e4', ac: '#e8d3a8', ac2: '#a8905f' },
            { n: 'Vinho e dourado', bg: '#3d0f22', bg2: '#1a0510', ink: '#fbefe8', ac: '#dcb46a', ac2: '#8f6a2c' },
            { n: 'Verde e dourado', bg: '#10302a', bg2: '#04140f', ink: '#f2efe3', ac: '#d9b46a', ac2: '#8f6a2c' },
            { n: 'Marinho e dourado', bg: '#14213d', bg2: '#060b19', ink: '#f1eee6', ac: '#d9b46a', ac2: '#8f6a2c' }] },
  { id: 'nude', nome: 'Nude Editorial', fundo: 'nude', titulo: 'editorial', marca: 'assinatura', grupo: 'caps', item: 'plain', foto: 'arch', rodape: 'linha', esquerda: 1,
    f: { t1: F.play, t2: F.italianno, item: F.mont, preco: F.montS, grupo: F.montB, cta: F.italianno, marca: F.italianno, sub: F.montS },
    cores: [{ n: 'Nude', bg: '#f1e8de', bg2: '#e4d3c2', ink: '#45362b', ac: '#94704f', ac2: '#cdb59c' },
            { n: 'Terracota', bg: '#f5e8dc', bg2: '#ebcdb7', ink: '#4f2a1e', ac: '#a9573a', ac2: '#dfa486' },
            { n: 'Oliva', bg: '#eeede4', bg2: '#d9d8c6', ink: '#30352a', ac: '#66713f', ac2: '#b5b99a' },
            { n: 'Cinza pérola', bg: '#efefed', bg2: '#dcdcd8', ink: '#2f2f33', ac: '#66676f', ac2: '#c2c3c7' },
            { n: 'Rosé seco', bg: '#f3e6e3', bg2: '#e4ccc6', ink: '#4a2d2c', ac: '#9a5851', ac2: '#d9aaa3' },
            { n: 'Café', bg: '#efe4d9', bg2: '#dcc8b4', ink: '#3a2618', ac: '#6f4a2e', ac2: '#b8957a' }] },
  { id: 'vinho', nome: 'Bordô Clássico', fundo: 'moldura', titulo: 'frame', marca: 'assinatura', grupo: 'script', item: 'leader', foto: 'circles', rodape: 'pill', metal: 1, escuro: 1, escala: 1.12,
    f: { t1: F.corm, t2: F.corm, item: F.corm, preco: F.montS, grupo: F.vibes, cta: F.vibes, marca: F.vibes, sub: F.cinzel },
    cores: [{ n: 'Bordô', bg: '#5a1430', bg2: '#2c0815', ink: '#fbefe8', ac: '#e3bf78', ac2: '#a77d35' },
            { n: 'Esmeralda', bg: '#114a3f', bg2: '#05211c', ink: '#f2f1e6', ac: '#e0c07c', ac2: '#a5843e' },
            { n: 'Marinho', bg: '#1b2a4a', bg2: '#0a1022', ink: '#f2efe8', ac: '#e2c27e', ac2: '#a5853f' },
            { n: 'Ameixa', bg: '#43203f', bg2: '#1d0b1b', ink: '#f7ecf2', ac: '#e3c07c', ac2: '#a5843e' },
            { n: 'Grafite', bg: '#2e2e33', bg2: '#111114', ink: '#f2f0ec', ac: '#e0c07c', ac2: '#a5843e' },
            { n: 'Chocolate', bg: '#3b2219', bg2: '#180c07', ink: '#f6ede4', ac: '#e3c07c', ac2: '#a5843e' }] },
  { id: 'aquarela', nome: 'Aquarela Floral', fundo: 'aquarela', titulo: 'script', marca: 'assinatura', grupo: 'script', item: 'center', foto: 'blob', rodape: 'pill',
    f: { t1: F.pinyon, t2: F.pinyon, item: F.josefin, preco: F.josefinB, grupo: F.allura, cta: F.allura, marca: F.allura, sub: F.josefin },
    cores: [{ n: 'Rosa', bg: '#fffaf8', bg2: '#fff', ink: '#4b2634', ac: '#bb3f68', ac2: '#f2a0b8' },
            { n: 'Azul e lilás', bg: '#f9fbff', bg2: '#fff', ink: '#2a2f4f', ac: '#585db0', ac2: '#a9b9f0' },
            { n: 'Coral', bg: '#fffaf5', bg2: '#fff', ink: '#4d2a22', ac: '#c65a37', ac2: '#f7b08f' },
            { n: 'Lavanda', bg: '#fcfaff', bg2: '#fff', ink: '#3a2b52', ac: '#8055ba', ac2: '#cdb5f0' },
            { n: 'Verde água', bg: '#f7fdfc', bg2: '#fff', ink: '#1f3e3b', ac: '#26807a', ac2: '#9fe0d6' },
            { n: 'Pêssego', bg: '#fffaf6', bg2: '#fff', ink: '#4f3022', ac: '#c4724a', ac2: '#f8c7a6' }] },
  { id: 'pink', nome: 'Pink Pop', fundo: 'moderno', titulo: 'bold', marca: 'caps', grupo: 'stripe', item: 'tag', foto: 'polaroid', rodape: 'pillClaro', escuro: 1,
    f: { t1: F.anton, t2: F.vibes, item: F.montS, preco: F.montB, grupo: F.montB, cta: F.vibes, marca: F.montB, sub: F.montS },
    cores: [{ n: 'Pink', bg: '#c8226b', bg2: '#8e0f4a', ink: '#ffffff', ac: '#ffffff', ac2: '#ffd1e4' },
            { n: 'Roxo', bg: '#6a35a8', bg2: '#3d1670', ink: '#ffffff', ac: '#ffffff', ac2: '#e3d0ff' },
            { n: 'Vermelho', bg: '#c8193a', bg2: '#82071f', ink: '#ffffff', ac: '#ffffff', ac2: '#ffd2da' },
            { n: 'Laranja', bg: '#b84a12', bg2: '#7a2c05', ink: '#ffffff', ac: '#ffffff', ac2: '#ffe2cc' },
            { n: 'Turquesa', bg: '#0b7a77', bg2: '#05504e', ink: '#ffffff', ac: '#ffffff', ac2: '#d0fbf8' },
            { n: 'Preto e pink', bg: '#221d20', bg2: '#050405', ink: '#ffffff', ac: '#ffffff', ac2: '#ff5fb2' }] },
  { id: 'borboleta', nome: 'Delicada', fundo: 'borboleta', titulo: 'fita', marca: 'assinatura', grupo: 'lines', item: 'leader', foto: 'circles', rodape: 'pill', cartao: 1,
    f: { t1: F.allura, t2: F.josefinB, item: F.josefin, preco: F.josefinB, grupo: F.josefinB, cta: F.allura, marca: F.allura, sub: F.josefin },
    cores: [{ n: 'Lilás', bg: '#ece3f7', bg2: '#d9c8f0', ink: '#3a2b52', ac: '#8256bd', ac2: '#c3a7ea' },
            { n: 'Rosa bebê', bg: '#fbe6ee', bg2: '#f4cadb', ink: '#4f2638', ac: '#c64f80', ac2: '#f1a8c4' },
            { n: 'Menta', bg: '#e3f3ec', bg2: '#c6e6d7', ink: '#1f3d31', ac: '#378a6a', ac2: '#9ed6bd' },
            { n: 'Azul bebê', bg: '#e5f0fb', bg2: '#c9def5', ink: '#1f3552', ac: '#4579b9', ac2: '#a9c8ee' },
            { n: 'Amarelo manteiga', bg: '#fbf5df', bg2: '#f3e6b4', ink: '#45370f', ac: '#9c7312', ac2: '#ecd38a' },
            { n: 'Nude rosado', bg: '#f8ebe6', bg2: '#efd3c9', ink: '#4b2e2a', ac: '#b26959', ac2: '#e8b9ac' }] },
  { id: 'marmore', nome: 'Mármore', fundo: 'marmore', titulo: 'frame', marca: 'assinatura', grupo: 'pillLinha', item: 'leader', foto: 'circles', rodape: 'outline', metal: 1,
    f: { t1: F.cinzel, t2: F.cinzel, item: F.mont, preco: F.montS, grupo: F.cinzelB, cta: F.pinyon, marca: F.pinyon, sub: F.cinzel },
    cores: [{ n: 'Rosé gold', bg: '#f7f4f1', bg2: '#ebe5e0', ink: '#3b3032', ac: '#b0705f', ac2: '#dcb0a5' },
            { n: 'Preto', bg: '#f6f6f5', bg2: '#e6e6e4', ink: '#1d1d1f', ac: '#2a2a2d', ac2: '#8a8a8c' },
            { n: 'Sálvia', bg: '#f4f5f1', bg2: '#e3e6dd', ink: '#2d3328', ac: '#617a56', ac2: '#b0c1a6' },
            { n: 'Dourado', bg: '#f8f5ef', bg2: '#ece5d8', ink: '#3a3125', ac: '#a07c36', ac2: '#dcc48e' },
            { n: 'Lilás', bg: '#f6f4f8', bg2: '#e7e2ee', ink: '#332b3d', ac: '#7c5ea3', ac2: '#c6b5dc' },
            { n: 'Terracota', bg: '#f8f3ef', bg2: '#ede1d8', ink: '#3d2a22', ac: '#a8583a', ac2: '#e0ad98' }] }
];
export const TITULOS = [['Tabela de', 'preços'], ['Tabela de', 'valores'], ['Novos', 'valores'], ['Nossos', 'serviços']];

// ---------- Utilidades ----------
let c;
const fnt = (f, sz) => `${f[1] || '400'} ${Math.round(sz)}px "${f[0]}", ${/Vibes|Allura|Parisienne|Pinyon|Italianno/.test(f[0]) ? 'cursive' : 'serif'}`;
function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function sp(v) { if ('letterSpacing' in c) c.letterSpacing = Math.round(v) + 'px'; }
function caber(t, f, sz, max) { c.font = fnt(f, sz); while (c.measureText(t).width > max && sz > 8) { sz *= 0.95; c.font = fnt(f, sz); } return sz; }
function rr(x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
function hexA(h, a) { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; }
function mistura(h, alvo, t) { const a = rgb(h), b = rgb(alvo); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const luz = h => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

// Acabamento metalizado (foil) na cor de destaque
function metal(cor, x0, y0, x1, y1) {
  const g = c.createLinearGradient(x0, y0, x1, y1), a = cor.ac;
  g.addColorStop(0, mistura(a, '#000000', 0.22)); g.addColorStop(0.28, mistura(a, '#ffffff', 0.42)); g.addColorStop(0.5, a);
  g.addColorStop(0.72, mistura(a, '#ffffff', 0.55)); g.addColorStop(1, mistura(a, '#000000', 0.18));
  return g;
}
const destaque = (M, cor, x0, y0, x1, y1) => M.metal ? metal(cor, x0, y0, x1, y1) : cor.ac;

// ---------- Ornamentos ----------
function brilho(x, y, r, cor, alfa = 1) {
  c.save(); c.globalAlpha = alfa; c.fillStyle = cor; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * 0.18 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.closePath(); c.fill(); c.restore();
}
function glitter(cx, cy, raio, n, cor, seed) {
  const R = rnd(seed); c.save();
  for (let i = 0; i < n; i++) {
    const ang = R() * Math.PI * 2, d = Math.pow(R(), 1.8) * raio, x = cx + Math.cos(ang) * d, y = cy + Math.sin(ang) * d * 0.8, s = 0.8 + R() * 3.2;
    c.globalAlpha = 0.35 + R() * 0.6; c.fillStyle = R() > 0.5 ? cor.ac : mistura(cor.ac, '#ffffff', 0.6);
    c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
  }
  c.restore();
  for (let i = 0; i < 4; i++) brilho(cx + (R() - 0.5) * raio, cy + (R() - 0.5) * raio * 0.7, 10 + R() * 16, mistura(cor.ac, '#ffffff', 0.5), 0.9);
}
function folha(x, y, sc, ang, cor, cheia, lw = 2.4) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc, sc); c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = lw;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(120, -40, 260, 10); c.stroke();
  for (let i = 1; i < 7; i++) {
    const t = i / 7, px = 260 * t, py = -40 * t * (1 - t) * 2 + 10 * t * t;
    c.save(); c.translate(px, py); c.rotate(i % 2 ? -0.9 : 0.9); c.beginPath(); c.ellipse(0, (i % 2 ? -1 : 1) * 17, 9, 22, 0, 0, Math.PI * 2); cheia ? c.fill() : c.stroke(); c.restore();
  }
  c.restore();
}
function flor(x, y, r, cor, linha) {
  c.save(); c.translate(x, y); c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = linha;
  for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * Math.PI * 2 / 5); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * 0.5, -r * 0.35, -r * 0.42, -r * 1.05, 0, -r); c.bezierCurveTo(r * 0.42, -r * 1.05, r * 0.5, -r * 0.35, 0, 0); c.stroke(); c.restore(); }
  c.beginPath(); c.arc(0, 0, r * 0.12, 0, 7); c.fill();
  for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.05); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * 0.34); c.stroke(); c.beginPath(); c.arc(0, -r * 0.38, r * 0.04, 0, 7); c.fill(); c.restore(); }
  c.restore();
}
function veios(W, H, cor, n, seed, alfa) {
  const R = rnd(seed); c.save(); c.strokeStyle = cor; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    let x = R() * W, y = -50; c.globalAlpha = alfa * (0.4 + R() * 0.6); c.lineWidth = 0.6 + R() * 2.6; c.beginPath(); c.moveTo(x, y);
    while (y < H + 50) { const nx = x + (R() - 0.45) * 260, ny = y + 90 + R() * 160; c.quadraticCurveTo(x + (R() - 0.5) * 200, (y + ny) / 2, nx, ny); x = nx; y = ny; }
    c.stroke();
  }
  c.restore();
}
function borboleta(x, y, s, cor) {
  c.save(); c.translate(x, y); c.rotate(-0.35); c.scale(s, s); c.strokeStyle = cor; c.fillStyle = hexA(cor, 0.16); c.lineWidth = 2.6;
  const asa = (sx, sy, w, h) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(sx * w * 0.2, sy * h * 1.1, sx * w * 1.25, sy * h * 0.9, sx * w * 0.95, sy * h * 0.15); c.bezierCurveTo(sx * w * 0.8, -sy * h * 0.05, sx * w * 0.3, -sy * h * 0.02, 0, 0); c.fill(); c.stroke(); };
  asa(-1, -1, 80, 90); asa(1, -1, 80, 90); asa(-1, 1, 55, 55); asa(1, 1, 55, 55);
  c.fillStyle = cor; c.beginPath(); c.ellipse(0, 4, 5, 40, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(-12, -70, -28, -84); c.moveTo(0, -34); c.quadraticCurveTo(12, -70, 28, -84); c.stroke();
  c.restore();
}
function tiara(cx, y, w, est) {
  c.save(); c.strokeStyle = est; c.fillStyle = est; c.lineWidth = 3.2; c.lineJoin = 'round';
  const h = w * 0.42, x0 = cx - w / 2, pts = [[0.18, 0.45], [0.33, 0.7], [0.5, 0], [0.67, 0.7], [0.82, 0.45]];
  c.beginPath(); c.moveTo(x0, y + h); c.quadraticCurveTo(cx, y + h * 0.78, x0 + w, y + h); c.stroke();
  c.beginPath(); c.moveTo(x0 + w * 0.04, y + h * 0.95);
  pts.forEach(([px, py], i) => { c.lineTo(x0 + w * px, y + h * py); if (i < pts.length - 1) c.lineTo(x0 + w * (px + pts[i + 1][0]) / 2, y + h * 0.82); });
  c.lineTo(x0 + w * 0.96, y + h * 0.95); c.stroke();
  [5, 4, 7, 4, 5].forEach((r, i) => { const [px, py] = pts[i]; c.beginPath(); c.arc(x0 + w * px, y + h * py - r - 3, r, 0, 7); c.fill(); });
  c.restore();
}

// ---------- Fundos ----------
function fundo(M, cor, W, H) {
  const g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, cor.bg); g.addColorStop(1, cor.bg2);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const R = rnd(7);
  if (M.fundo === 'seda') {
    c.save();
    [[0.15, 0.5], [0.55, 0.35], [0.9, 0.25]].forEach(([p, a], i) => {
      const y = H * p, s = c.createLinearGradient(0, y - 220, 0, y + 220); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.5, `rgba(255,255,255,${a})`); s.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = s; c.beginPath(); c.moveTo(0, y - 160); c.bezierCurveTo(W * 0.3, y - 320 + i * 60, W * 0.7, y + 120, W, y - 60); c.lineTo(W, y + 160); c.bezierCurveTo(W * 0.7, y + 300, W * 0.3, y - 40, 0, y + 200); c.closePath(); c.fill();
    });
    c.restore();
    c.save(); const est = metal(cor, 0, 0, 360, 360);
    folha(-20, 150, 1.05, -0.25, est, false, 2.2); flor(130, 120, 62, est, 2.4); flor(260, 52, 34, est, 2);
    c.translate(W, H); c.rotate(Math.PI); folha(-20, 150, 1.05, -0.25, est, false, 2.2); flor(130, 120, 62, est, 2.4); flor(260, 52, 34, est, 2);
    c.restore();
    glitter(W * 0.92, H * 0.06, 170, 90, cor, 3); glitter(W * 0.08, H * 0.93, 170, 90, cor, 5);
  }
  if (M.fundo === 'luxo') {
    const v = c.createRadialGradient(W / 2, H * 0.35, W * 0.1, W / 2, H / 2, H * 0.75); v.addColorStop(0, hexA(cor.ink, 0.07)); v.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    veios(W, H, cor.ac, 6, 11, 0.2); veios(W, H, '#ffffff', 5, 23, 0.06);
    glitter(W * 0.95, H * 0.04, 260, 150, cor, 13); glitter(W * 0.05, H * 0.96, 260, 150, cor, 17);
    c.save(); c.fillStyle = cor.ac; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.15 + R() * 0.5; c.beginPath(); c.arc(R() * W, R() * H, 0.8 + R() * 1.8, 0, 7); c.fill(); } c.restore();
  }
  if (M.fundo === 'nude') {
    c.save(); c.fillStyle = cor.bg2; c.globalAlpha = 0.75; c.beginPath(); c.arc(W * 1.02, H * 0.08, W * 0.42, 0, 7); c.fill();
    c.globalAlpha = 0.5; c.beginPath(); c.arc(-W * 0.12, H * 0.96, W * 0.5, 0, 7); c.fill();
    c.globalAlpha = 0.4; folha(W * 0.7, H * 0.94, 1.5, -0.75, cor.ac, false, 2); c.restore();
  }
  if (M.fundo === 'moldura') {
    const v = c.createRadialGradient(W / 2, H * 0.3, 40, W / 2, H * 0.5, H * 0.7); v.addColorStop(0, 'rgba(255,255,255,.08)'); v.addColorStop(1, 'rgba(0,0,0,.28)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.save(); const est = metal(cor, 0, 0, W, H); c.strokeStyle = est; c.fillStyle = est; const m = 38;
    c.lineWidth = 3; c.strokeRect(m, m, W - 2 * m, H - 2 * m); c.lineWidth = 1.2; c.strokeRect(m + 14, m + 14, W - 2 * m - 28, H - 2 * m - 28);
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => {
      c.lineWidth = 2; c.beginPath(); c.moveTo(x + sx * 14, y + sy * 90); c.bezierCurveTo(x + sx * 70, y + sy * 90, x + sx * 90, y + sy * 70, x + sx * 90, y + sy * 14); c.stroke();
      c.beginPath(); c.arc(x + sx * 46, y + sy * 46, 9, 0, 7); c.stroke(); c.beginPath(); c.arc(x + sx * 46, y + sy * 46, 3.5, 0, 7); c.fill();
    });
    c.restore();
  }
  if (M.fundo === 'aquarela') {
    const manchas = (cx, cy, raio, n, cores, seed) => {
      const Q = rnd(seed); c.save();
      for (let i = 0; i < n; i++) {
        const x = cx + (Q() - 0.5) * raio * 1.4, y = cy + (Q() - 0.5) * raio, r = raio * (0.25 + Q() * 0.45), cc = cores[i % cores.length];
        const gr = c.createRadialGradient(x, y, r * 0.1, x, y, r); gr.addColorStop(0, hexA(cc, 0.3)); gr.addColorStop(0.7, hexA(cc, 0.14)); gr.addColorStop(1, hexA(cc, 0));
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      }
      c.restore();
    };
    manchas(W * 0.92, H * 0.07, W * 0.6, 14, [cor.ac2, cor.ac, cor.ac2], 3);
    manchas(W * 0.05, H * 0.95, W * 0.6, 14, [cor.ac2, cor.ac2, cor.ac], 5);
    c.save(); c.globalAlpha = 0.8; folha(W * 0.6, 34, 1.15, 0.55, cor.ac, false, 2.2); flor(W * 0.87, 118, 54, cor.ac, 2.2); flor(W * 0.75, 205, 28, cor.ac, 1.8);
    folha(W * 0.4, H - 34, 1.15, Math.PI + 0.55, cor.ac, false, 2.2); flor(W * 0.13, H - 118, 54, cor.ac, 2.2); c.restore();
  }
  if (M.fundo === 'moderno') {
    c.save(); c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(0, H * 0.62); c.lineTo(W, H * 0.38); c.lineTo(W, H * 0.58); c.lineTo(0, H * 0.82); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; c.beginPath(); c.arc(W * 0.92, H * 0.06, W * 0.2, 0, 7); c.stroke(); c.beginPath(); c.arc(W * 0.06, H * 0.95, W * 0.16, 0, 7); c.stroke();
    c.restore();
    [[W * 0.88, H * 0.17, 28], [W * 0.1, H * 0.12, 20], [W * 0.92, H * 0.86, 24], [W * 0.13, H * 0.78, 16], [W * 0.8, H * 0.24, 12]].forEach(a => brilho(a[0], a[1], a[2], 'rgba(255,255,255,.9)'));
  }
  if (M.fundo === 'borboleta') {
    c.save(); c.globalAlpha = 0.9; borboleta(W * 0.85, H * 0.07, 1.15, cor.ac); borboleta(W * 0.12, H * 0.9, 0.75, cor.ac);
    c.fillStyle = cor.ac; for (let i = 0; i < 30; i++) { c.globalAlpha = 0.15 + R() * 0.35; c.beginPath(); c.arc(R() * W, R() * H, 2 + R() * 4, 0, 7); c.fill(); }
    c.restore();
    [[W * 0.7, H * 0.05, 14], [W * 0.95, H * 0.15, 10], [W * 0.25, H * 0.93, 12]].forEach(a => brilho(a[0], a[1], a[2], cor.ac, 0.7));
  }
  if (M.fundo === 'marmore') {
    veios(W, H, '#8d8a88', 9, 31, 0.26); veios(W, H, cor.ac2, 4, 41, 0.35);
    c.save(); c.strokeStyle = metal(cor, 0, 0, W, H); c.lineWidth = 3; c.strokeRect(46, 46, W - 92, H - 92); c.lineWidth = 1; c.strokeRect(58, 58, W - 116, H - 116); c.restore();
    glitter(W - 46, 46, 150, 70, cor, 19); glitter(46, H - 46, 150, 70, cor, 23);
  }
}

// ---------- Fotos ----------
// Ilustração de unhas (leque de unhas amendoadas, com brilho) até ela colocar as fotos dela
function unhasDesenho(x, y, w, h, cor, v = 0) {
  const fundoC = cor.ac2 || cor.ac;
  const g = c.createRadialGradient(x + w * 0.5, y + h * 0.4, w * 0.1, x + w * 0.5, y + h * 0.5, w * 0.75);
  g.addColorStop(0, mistura(fundoC, '#ffffff', 0.8)); g.addColorStop(1, mistura(fundoC, '#ffffff', 0.4));
  c.fillStyle = g; c.fillRect(x, y, w, h);
  const base = v === 1 ? mistura(cor.ac, '#ffffff', 0.4) : v === 2 ? '#f3d3cb' : cor.ac;
  const cx = x + w / 2, cy = y + h * 1.22, R = h * 0.8, nw = w * 0.14, nh = h * 0.34;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.3, rr_ = R * (i === 2 ? 1.02 : 0.95), px = cx + Math.cos(a) * rr_, py = cy + Math.sin(a) * rr_;
    c.save(); c.translate(px, py); c.rotate(a + Math.PI / 2);
    c.beginPath(); c.moveTo(-nw / 2, nh * 0.3); c.bezierCurveTo(-nw / 2, -nh * 0.25, -nw * 0.12, -nh * 0.62, 0, -nh * 0.62); c.bezierCurveTo(nw * 0.12, -nh * 0.62, nw / 2, -nh * 0.25, nw / 2, nh * 0.3); c.closePath();
    const gn = c.createLinearGradient(-nw / 2, 0, nw / 2, 0); gn.addColorStop(0, mistura(base, '#000000', 0.18)); gn.addColorStop(0.45, base); gn.addColorStop(1, mistura(base, '#000000', 0.12));
    c.fillStyle = gn; c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = w * 0.03; c.shadowOffsetY = w * 0.01; c.fill(); c.shadowColor = 'transparent';
    if (v === 2) { c.save(); c.clip(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -nh * 0.6, nw * 0.62, nh * 0.17, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-nw * 0.18, -nh * 0.2, nw * 0.07, nh * 0.28, 0.05, 0, 7); c.fill();
    if (i === 1 && v !== 2) for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? '#fff6d6' : '#ffffff'; c.beginPath(); c.arc((k % 3 - 1) * nw * 0.2, -nh * 0.1 + Math.floor(k / 3) * nh * 0.14, nw * 0.045, 0, 7); c.fill(); }
    c.restore();
  }
}
function foto(img, x, y, w, h, cor, v) {
  if (img) { const s = Math.max(w / img.width, h / img.height); c.drawImage(img, x + w / 2 - img.width * s / 2, y + h / 2 - img.height * s / 2, img.width * s, img.height * s); }
  else unhasDesenho(x, y, w, h, cor, v);
}

// Monograma: iniciais em letra cursiva dentro de anel metalizado (ou o logo dela)
function monograma(M, cor, cx, cy, r, est, img) {
  c.save();
  c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = M.escuro ? hexA(cor.bg2, 0.6) : hexA('#ffffff', 0.7); c.fill();
  const tom = M.metal ? metal(cor, cx - r, cy - r, cx + r, cy + r) : (M.id === 'pink' ? '#ffffff' : cor.ac);
  if (img) { c.save(); c.beginPath(); c.arc(cx, cy, r - 5, 0, 7); c.clip(); foto(img, cx - r, cy - r, 2 * r, 2 * r, cor); c.restore(); }
  else {
    const ini = (est || '').split(/\s+/).filter(w => w.length > 2).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PC';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = fnt(F.vibes, r * 1.05); c.fillStyle = tom; c.fillText(ini, cx, cy + r * 0.12);
  }
  c.lineWidth = Math.max(2, r * 0.05); c.strokeStyle = tom; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  c.lineWidth = 1.2; c.beginPath(); c.arc(cx, cy, r * 0.86, 0, 7); c.stroke();
  c.restore();
}

// ---------- Desenho ----------
const preco = (v, cent) => 'R$ ' + (cent ? (+v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(+v).toLocaleString('pt-BR'));

export function desenhar(canvas, Q) {
  const M = MODELOS.find(m => m.id === Q.modelo) || MODELOS[0], cor = M.cores[Q.cor || 0] || M.cores[0];
  const [, W, H] = FMT[Q.fmt || 0];
  canvas.width = W; canvas.height = H; c = canvas.getContext('2d');
  fundo(M, cor, W, H);
  const mostrar = { fotos: true, grupos: true, pagamento: true, obs: true, logo: false, ...(Q.mostrar || {}) };
  const moldura = M.fundo === 'moldura' || M.fundo === 'marmore';
  const pad = moldura ? 116 : 92, iw = W - 2 * pad, esq = !!M.esquerda, ax = esq ? pad : W / 2;
  const selo = Q.selo !== false, seloH = selo ? 70 : 0, esc = M.escala || 1;
  const t1 = Q.t1 ?? 'Tabela de', t2 = Q.t2 ?? 'preços', sub = Q.sub ?? '';
  let grupos = (Q.grupos || []).map(gr => ({ t: gr.t, itens: (gr.itens || []).filter(i => i.n) })).filter(gr => gr.itens.length);
  if (!mostrar.grupos) grupos = [{ t: '', itens: grupos.flatMap(gr => gr.itens) }];
  const nItens = grupos.reduce((a, gr) => a + gr.itens.length, 0), nGrupos = grupos.filter(gr => gr.t).length;
  const info = [mostrar.pagamento && Q.pagamento, mostrar.obs && Q.obs].filter(Boolean);
  const rodape = { cta: Q.cta, wa: Q.wa, extra: [Q.ig, Q.end].filter(Boolean).join('   ·   ') };
  const ink = cor.ink;

  const B = [];
  const temLogo = mostrar.logo && (Q.logoImg || Q.est), temTiara = M.tiara && !temLogo;
  const assinatura = M.marca === 'assinatura' && Q.est;
  const hMarca = (temLogo ? 168 : temTiara ? 86 : 0) + (Q.est ? (assinatura ? 112 : 42) : 0) + (sub && Q.est ? 40 : 0);
  if (hMarca) B.push({ id: 'marca', h: hMarca });
  B.push({ id: 'titulo', h: { stack: 250, editorial: 250, frame: 220, script: 170, bold: 330, fita: 260 }[M.titulo] });
  if (Q.aviso) B.push({ id: 'aviso', h: 60 });
  let usaFotos = mostrar.fotos;
  if (usaFotos) B.push({ id: 'fotos', h: { circles: 236, arch: 360, blob: 300, polaroid: 264 }[M.foto] });
  const linhaH = (M.item === 'tag' ? 84 : M.item === 'center' ? 70 : 66) * esc, grupoH = ['pill', 'stripe', 'pillLinha'].includes(M.grupo) ? 96 : 86;
  B.push({ id: 'lista', h: nItens * linhaH + nGrupos * grupoH + (M.cartao ? 70 : 0), main: true });
  if (info.length) B.push({ id: 'info', h: info.length * 50, main: true });
  if (rodape.cta || rodape.wa || rodape.extra) B.push({ id: 'rodape', h: (rodape.cta ? 100 : 0) + (rodape.wa ? 100 : 0) + (rodape.extra ? 50 : 0), main: true });

  const topo = pad + (M.fundo === 'seda' ? 30 : 0), base = H - pad - seloH + (selo ? 18 : 0);
  const disp = base - topo, GAP = 44;
  const medir = () => B.reduce((a, b) => a + b.h, 0) + GAP * (B.length - 1);
  let k0 = Math.min(1.3, disp / medir());
  if (usaFotos && k0 < ((Q.fmt || 0) > 0 ? 0.85 : 0.62)) { B.splice(B.findIndex(b => b.id === 'fotos'), 1); usaFotos = false; k0 = Math.min(1.3, disp / medir()); }
  let kd = k0, kl = k0;
  if (k0 < 1) {
    const deco = B.filter(b => !b.main).reduce((a, b) => a + b.h, 0) + GAP * (B.length - 1), main = B.filter(b => b.main).reduce((a, b) => a + b.h, 0);
    kd = Math.max(0.55, k0 * 0.82); kl = Math.min(1.1, (disp - deco * kd) / main);
    if (kl < k0) kd = kl = k0;
  }
  const usado = B.reduce((a, b) => a + b.h * (b.main ? kl : kd), 0) + GAP * kd * (B.length - 1);
  const extra = Math.max(0, disp - usado) / (B.length + 1);
  let y = topo + extra * 0.8;

  for (const b of B) {
    const k = b.main ? kl : kd, h = b.h * k;
    c.save(); c.textAlign = esq ? 'left' : 'center'; c.textBaseline = 'alphabetic';

    if (b.id === 'marca') {
      let yy = y;
      if (temLogo) { const r = 74 * k; monograma(M, cor, esq ? pad + r : W / 2, yy + r, r, Q.est, Q.logoImg); yy += 168 * k; }
      else if (temTiara) { tiara(W / 2, yy, 150 * k, metal(cor, W / 2 - 80, yy, W / 2 + 80, yy + 60)); yy += 86 * k; }
      if (Q.est) {
        if (assinatura) { const z = caber(Q.est, M.f.marca, 96 * k, iw); c.fillStyle = destaque(M, cor, ax - 300, yy, ax + 300, yy + z); c.fillText(Q.est, ax, yy + z * 0.86); yy += 112 * k; }
        else { sp(10 * k); const z = caber(Q.est.toUpperCase(), M.f.marca, 32 * k, iw); c.fillStyle = hexA(ink, 0.9); c.fillText(Q.est.toUpperCase(), ax, yy + z); sp(0); yy += 42 * k; }
        if (sub) { sp(11 * k); const ss = sub.toUpperCase(); caber(ss, M.f.sub, 24 * k, iw * 0.8); c.fillStyle = hexA(ink, 0.78); c.fillText(ss, ax, yy + 24 * k); sp(0); }
      }
    }

    if (b.id === 'titulo') {
      if (M.titulo === 'fita') {
        const pal = t1.split(' '), w1 = pal[0], resto = [...pal.slice(1), t2].join(' ').toUpperCase();
        const z1 = caber(w1, M.f.t1, 176 * k, iw); c.fillStyle = ink; c.fillText(w1, ax, y + z1 * 0.8);
        sp(12 * k); const z2 = caber(resto, M.f.t2, 40 * k, iw * 0.7); c.font = fnt(M.f.t2, z2); const tw = c.measureText(resto).width + 90 * k, fh = 70 * k, fy = y + z1 * 0.9;
        const fx = esq ? pad : W / 2 - tw / 2;
        c.save(); c.shadowColor = hexA(cor.ac, 0.35); c.shadowBlur = 18 * k; c.shadowOffsetY = 6 * k; rr(fx, fy, tw, fh, fh / 2); c.fillStyle = destaque(M, cor, fx, fy, fx + tw, fy + fh); c.fill(); c.restore();
        c.fillStyle = '#ffffff'; c.textBaseline = 'middle'; c.fillText(resto, esq ? fx + 45 * k : W / 2, fy + fh / 2 + 2); sp(0);
      } else if (M.titulo === 'stack') {
        sp(16 * k); const z1 = caber(t1.toUpperCase(), M.f.t1, 78 * k, iw); c.fillStyle = ink; c.fillText(t1.toUpperCase(), ax, y + z1); sp(0);
        const z2 = caber(t2, M.f.t2, 178 * k, iw); c.fillStyle = destaque(M, cor, ax - 260, y + z1, ax + 260, y + h); c.fillText(t2, ax, y + z1 + z2 * 0.86);
      } else if (M.titulo === 'editorial') {
        const p1 = t1.replace(/ de$/i, ''); const z1 = caber(p1, M.f.t1, 156 * k, iw); c.fillStyle = ink; c.fillText(p1, ax, y + z1 * 0.9);
        const resto = (/ de$/i.test(t1) ? 'de ' : '') + t2; const z2 = caber(resto, M.f.t2, 150 * k, iw); c.fillStyle = cor.ac; c.fillText(resto, ax + 6 * k, y + z1 * 0.9 + z2 * 0.78);
        c.fillStyle = cor.ac; c.fillRect(ax, y + h - 4 * k, 110 * k, 3 * k);
      } else if (M.titulo === 'frame') {
        const s1 = (t1 + ' ' + t2).toUpperCase().split(' '), meio = Math.ceil(s1.length / 2), l1 = s1.slice(0, meio).join(' '), l2 = s1.slice(meio).join(' ');
        sp(20 * k); const z1 = caber(l1, M.f.t1, 110 * k, iw * 0.95); c.fillStyle = M.escuro ? destaque(M, cor, ax - 300, y, ax + 300, y + z1) : ink; c.fillText(l1, ax, y + z1 * 0.95);
        const z2 = caber(l2, M.f.t2, 60 * k, iw * 0.6), ly = y + z1 * 0.95 + z2 * 1.55; c.fillStyle = destaque(M, cor, ax - 200, ly - z2, ax + 200, ly); c.fillText(l2, ax, ly); sp(0);
        c.font = fnt(M.f.t2, z2); const lw = c.measureText(l2).width + 20 * k * l2.length, lyy = ly - z2 * 0.35;
        c.strokeStyle = destaque(M, cor, 0, lyy, W, lyy); c.fillStyle = c.strokeStyle; c.lineWidth = 2 * k;
        [-1, 1].forEach(s => { const x1 = W / 2 + s * (lw / 2 + 20 * k), x2 = x1 + s * 120 * k; c.beginPath(); c.moveTo(x1, lyy); c.lineTo(x2, lyy); c.stroke(); c.save(); c.translate(x2 + s * 10 * k, lyy); c.rotate(Math.PI / 4); c.fillRect(-5 * k, -5 * k, 10 * k, 10 * k); c.restore(); });
      } else if (M.titulo === 'script') {
        const t = t1 + ' ' + t2; const z = caber(t, M.f.t1, 160 * k, iw); c.fillStyle = cor.ac; c.fillText(t, ax, y + z * 0.82);
        c.strokeStyle = hexA(cor.ac, 0.5); c.lineWidth = 2.5 * k; const yl = y + h - 8 * k; c.beginPath(); c.moveTo(W / 2 - 170 * k, yl); c.quadraticCurveTo(W / 2, yl + 22 * k, W / 2 + 170 * k, yl); c.stroke();
        brilho(W / 2 + 192 * k, yl + 4 * k, 12 * k, cor.ac, 0.8); brilho(W / 2 - 192 * k, yl + 4 * k, 9 * k, cor.ac, 0.8);
      } else if (M.titulo === 'bold') {
        sp(4 * k); const z1 = caber(t1.toUpperCase(), M.f.t1, 172 * k, iw); c.fillStyle = ink; c.fillText(t1.toUpperCase(), ax, y + z1 * 0.95); sp(0);
        c.save(); c.translate(W / 2, y + z1 * 0.95 + 150 * k); c.rotate(-0.06); const z2 = caber(t2, M.f.t2, 196 * k, iw); c.fillStyle = cor.ac2; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 18; c.textAlign = 'center'; c.fillText(t2, 0, 0); c.restore();
      }
    }

    if (b.id === 'aviso') {
      const z = caber(Q.aviso, M.f.item, 32 * k, iw * 0.9); c.font = fnt(M.f.item, z); const w = c.measureText(Q.aviso).width + 56 * k;
      rr(esq ? ax : W / 2 - w / 2, y + 4 * k, w, 52 * k, 26 * k); c.fillStyle = M.id === 'pink' ? 'rgba(255,255,255,.18)' : hexA(cor.ac, 0.14); c.fill();
      c.fillStyle = M.id === 'pink' ? ink : cor.ac; c.textBaseline = 'middle'; c.fillText(Q.aviso, esq ? ax + 28 * k : W / 2, y + 31 * k);
    }

    if (b.id === 'fotos') {
      const fs = (Q.fotos || []).slice(0, 3);
      if (M.foto === 'circles') {
        const n = fs.length || 3, d = (n === 1 ? 260 : 212) * k, gap = 34 * k, tot = n * d + (n - 1) * gap; let x = W / 2 - tot / 2;
        for (let i = 0; i < n; i++) {
          const cx = x + d / 2, cy = y + h / 2;
          c.save(); c.shadowColor = 'rgba(0,0,0,.2)'; c.shadowBlur = 18 * k; c.shadowOffsetY = 6 * k; c.beginPath(); c.arc(cx, cy, d / 2 + 6 * k, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore();
          c.save(); c.beginPath(); c.arc(cx, cy, d / 2, 0, 7); c.clip(); foto(fs[i], cx - d / 2, cy - d / 2, d, d, cor, i); c.restore();
          c.beginPath(); c.arc(cx, cy, d / 2 + 4 * k, 0, 7); c.lineWidth = 6 * k; c.strokeStyle = M.metal ? metal(cor, cx - d / 2, cy - d / 2, cx + d / 2, cy + d / 2) : '#fff'; c.stroke();
          x += d + gap;
        }
      } else if (M.foto === 'arch') {
        const w = Math.min(iw, 560 * k), x = esq ? pad : W / 2 - w / 2;
        c.save(); c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.clip();
        foto(fs[0], x, y, w, h, cor, 0); c.restore();
        c.strokeStyle = cor.ac; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(x + w + 22 * k, y + h); c.lineTo(x + w + 22 * k, y + w / 2 + 10 * k); c.arc(x + w / 2 + 10 * k, y + w / 2 + 10 * k, w / 2 + 12 * k, 0, Math.PI, true); c.stroke();
      } else if (M.foto === 'blob') {
        const r = h / 2, cx = W / 2, cy = y + r;
        c.save(); c.fillStyle = hexA(cor.ac2, 0.45); c.beginPath(); c.ellipse(cx + 26 * k, cy + 14 * k, r * 1.08, r * 0.98, 0.3, 0, 7); c.fill(); c.restore();
        c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); foto(fs[0], cx - r, cy - r, 2 * r, 2 * r, cor, 0); c.restore();
        c.beginPath(); c.arc(cx, cy, r + 6 * k, 0, 7); c.lineWidth = 5 * k; c.strokeStyle = '#fff'; c.stroke();
      } else if (M.foto === 'polaroid') {
        const n = fs.length || 3, d = 222 * k, gap = 28 * k, tot = n * d + (n - 1) * gap; let x = W / 2 - tot / 2;
        [-0.07, 0.04, -0.03].slice(0, n).forEach((ang, i) => {
          c.save(); c.translate(x + d / 2, y + h / 2); c.rotate(ang); c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 22 * k; c.shadowOffsetY = 8 * k;
          c.fillStyle = '#fff'; rr(-d / 2, -d / 2, d, d + 22 * k, 10 * k); c.fill(); c.shadowColor = 'transparent';
          c.beginPath(); rr(-d / 2 + 12 * k, -d / 2 + 12 * k, d - 24 * k, d - 24 * k, 6 * k); c.clip(); foto(fs[i], -d / 2 + 12 * k, -d / 2 + 12 * k, d - 24 * k, d - 24 * k, { ...cor, ac: cor.bg }, i); c.restore();
          x += d + gap;
        });
      }
    }

    if (b.id === 'lista') {
      let yy = y + (M.cartao ? 35 * k : 0);
      if (M.cartao) { c.save(); c.fillStyle = 'rgba(255,255,255,.75)'; c.shadowColor = hexA(cor.ac, 0.18); c.shadowBlur = 30; rr(pad - 30, y, iw + 60, h, 36 * k); c.fill(); c.restore(); }
      const x0 = pad + (M.cartao ? 26 : 0), x1 = W - pad - (M.cartao ? 26 : 0), lw = x1 - x0;
      grupos.forEach((gr, gi) => {
        if (gr.t) {
          const gy = yy + grupoH * k / 2 + (gi ? 4 * k : 0);
          c.textBaseline = 'middle';
          if (M.grupo === 'pill' || M.grupo === 'pillLinha') {
            const linha = M.grupo === 'pillLinha', tt = linha ? gr.t.toUpperCase() : gr.t;
            sp((linha ? 8 : 3) * k); const z = caber(tt, M.f.grupo, (linha ? 28 : 33) * k, lw * 0.7); c.font = fnt(M.f.grupo, z); const w = c.measureText(tt).width + 64 * k, ph = 60 * k;
            const px = linha ? W / 2 - w / 2 : x0;
            rr(px, gy - ph / 2, w, ph, ph / 2);
            if (linha) { c.lineWidth = 2.5 * k; c.strokeStyle = destaque(M, cor, px, gy, px + w, gy); c.stroke(); c.fillStyle = cor.ac; }
            else { c.save(); c.shadowColor = hexA(cor.ac, 0.3); c.shadowBlur = 10 * k; c.shadowOffsetY = 3 * k; c.fillStyle = destaque(M, cor, px, gy - ph / 2, px + w, gy + ph / 2); c.fill(); c.restore(); c.fillStyle = '#fff'; }
            c.textAlign = 'center'; c.fillText(tt, px + w / 2, gy + 2); sp(0);
            if (linha) { c.strokeStyle = hexA(cor.ac, 0.45); c.lineWidth = 1.5 * k; [[x0 + 10 * k, px - 18 * k], [px + w + 18 * k, x1 - 10 * k]].forEach(([a, z2]) => { c.beginPath(); c.moveTo(a, gy); c.lineTo(z2, gy); c.stroke(); }); }
          } else if (M.grupo === 'lines') {
            sp(10 * k); const tt = gr.t.toUpperCase(); const z = caber(tt, M.f.grupo, 36 * k, lw * 0.7); c.font = fnt(M.f.grupo, z); const w = c.measureText(tt).width;
            c.fillStyle = destaque(M, cor, W / 2 - w / 2, gy - z, W / 2 + w / 2, gy + z); c.textAlign = 'center'; c.fillText(tt, W / 2, gy); sp(0);
            c.strokeStyle = destaque(M, cor, x0, gy, x1, gy); c.globalAlpha = 0.85; c.lineWidth = 1.8 * k;
            [-1, 1].forEach(s => { c.beginPath(); c.moveTo(W / 2 + s * (w / 2 + 24 * k), gy); c.lineTo(s < 0 ? x0 + 30 * k : x1 - 30 * k, gy); c.stroke(); });
            c.globalAlpha = 1;
          } else if (M.grupo === 'caps') {
            sp(8 * k); const tt = gr.t.toUpperCase(); caber(tt, M.f.grupo, 28 * k, lw); c.fillStyle = cor.ac; c.textAlign = 'left'; c.fillText(tt, x0, gy); sp(0);
            c.fillStyle = hexA(ink, 0.25); c.fillRect(x0, gy + 28 * k, lw, 1.5 * k);
          } else if (M.grupo === 'script') {
            const z = caber(gr.t, M.f.grupo, 74 * k, lw); c.fillStyle = destaque(M, cor, W / 2 - 220, gy - z / 2, W / 2 + 220, gy + z / 2); c.textAlign = 'center'; c.fillText(gr.t, W / 2, gy + 4 * k);
          } else if (M.grupo === 'stripe') {
            c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0, gy - 31 * k, W, 62 * k);
            sp(9 * k); const tt = gr.t.toUpperCase(); caber(tt, M.f.grupo, 30 * k, lw); c.fillStyle = ink; c.textAlign = 'center'; c.fillText(tt, W / 2, gy + 1); sp(0);
          }
          yy += grupoH * k;
        }
        gr.itens.forEach(it => {
          const cy = yy + linhaH * k / 2, pr = preco(it.p, Q.cent); c.textBaseline = 'middle';
          if (M.item === 'center') {
            const t = it.n + '   ' + pr; const z = caber(t, M.f.item, 40 * k, lw);
            c.font = fnt(M.f.item, z); const wn = c.measureText(it.n + '   ').width; c.font = fnt(M.f.preco, z); const wp = c.measureText(pr).width; const xs = W / 2 - (wn + wp) / 2;
            c.textAlign = 'left'; c.font = fnt(M.f.item, z); c.fillStyle = ink; c.fillText(it.n, xs, cy);
            c.font = fnt(M.f.preco, z); c.fillStyle = cor.ac; c.fillText(pr, xs + wn, cy);
          } else if (M.item === 'tag') {
            c.font = fnt(M.f.preco, 35 * k); const wp = c.measureText(pr).width + 46 * k;
            c.fillStyle = '#fff'; rr(x1 - wp, cy - 29 * k, wp, 58 * k, 29 * k); c.fill(); c.fillStyle = cor.bg2; c.textAlign = 'center'; c.fillText(pr, x1 - wp / 2, cy + 1);
            caber(it.n, M.f.item, 40 * k, lw - wp - 30 * k); c.fillStyle = ink; c.textAlign = 'left'; c.fillText(it.n, x0, cy);
          } else {
            c.font = fnt(M.f.preco, 38 * k * esc); const wp = c.measureText(pr).width;
            c.fillStyle = ink; c.textAlign = 'right'; c.fillText(pr, x1, cy);
            const caixa = M.id === 'gold' || M.id === 'marmore'; const nm = caixa ? it.n.toUpperCase() : it.n; if (caixa) sp(3 * k);
            caber(nm, M.f.item, 37 * k * esc, lw - wp - 60 * k); c.fillStyle = ink; c.textAlign = 'left'; c.fillText(nm, x0, cy); const wn = c.measureText(nm).width; sp(0);
            if (M.item === 'leader') {
              c.fillStyle = M.metal ? hexA(cor.ac, 0.75) : hexA(ink, 0.4);
              for (let x = x0 + wn + 18 * k; x < x1 - wp - 16 * k; x += 13 * k) { c.beginPath(); c.arc(x, cy + 10 * k, 2 * k, 0, 7); c.fill(); }
            } else if (M.item === 'plain') { c.fillStyle = hexA(ink, 0.12); c.fillRect(x0, cy + linhaH * k / 2 - 1, lw, 1); }
          }
          yy += linhaH * k;
        });
      });
    }

    if (b.id === 'info') info.forEach((t, i) => { caber(t, M.f.item, 34 * k, iw); c.fillStyle = hexA(ink, 0.85); c.fillText(t, ax, y + 34 * k + i * 50 * k); });

    if (b.id === 'rodape') {
      let yy = y;
      if (rodape.cta) { const z = caber(rodape.cta, M.f.cta, 88 * k, iw); c.fillStyle = M.id === 'pink' ? cor.ac2 : destaque(M, cor, ax - 300, yy, ax + 300, yy + z); c.fillText(rodape.cta, ax, yy + z * 0.85); yy += 100 * k; }
      if (rodape.wa) {
        const t = 'WhatsApp  ' + rodape.wa; c.font = fnt(F.montB, 34 * k); const w = Math.min(iw, c.measureText(t).width + 124 * k), hh = 80 * k, x = esq ? pad : W / 2 - w / 2;
        const claro = M.rodape === 'pillClaro', contorno = M.rodape === 'outline', linha = M.rodape === 'linha';
        let tc;
        if (linha) { c.fillStyle = cor.ac; c.fillRect(x, yy + hh - 6 * k, Math.min(w, 440 * k), 2.5 * k); tc = ink; }
        else {
          rr(x, yy, w, hh, hh / 2);
          if (contorno) { c.strokeStyle = destaque(M, cor, x, yy, x + w, yy + hh); c.lineWidth = 3 * k; c.stroke(); tc = M.escuro ? cor.ac : ink; }
          else { c.save(); c.shadowColor = hexA(claro ? '#000000' : cor.ac, 0.3); c.shadowBlur = 16 * k; c.shadowOffsetY = 5 * k; c.fillStyle = claro ? '#fff' : destaque(M, cor, x, yy, x + w, yy + hh); c.fill(); c.restore(); tc = claro ? cor.bg2 : (luz(cor.ac) > 0.6 ? cor.bg2 : '#fff'); }
        }
        const ix = linha ? x + 18 * k : x + 50 * k, iy = yy + hh / 2;
        c.strokeStyle = tc; c.lineWidth = 3.2 * k; c.beginPath(); c.arc(ix, iy, 17 * k, 0.5, Math.PI * 2 - 0.1); c.stroke();
        c.fillStyle = tc; c.beginPath(); c.moveTo(ix - 12 * k, iy + 10 * k); c.lineTo(ix - 20 * k, iy + 21 * k); c.lineTo(ix - 4 * k, iy + 16 * k); c.fill();
        c.textAlign = 'left'; c.textBaseline = 'middle'; caber(t, F.montB, 33 * k, w - 110 * k); c.fillStyle = tc; c.fillText(t, ix + 32 * k, iy + 1);
        yy += 100 * k;
      }
      if (rodape.extra) { c.textBaseline = 'middle'; caber(rodape.extra, F.mont, 28 * k, iw); c.fillStyle = hexA(ink, 0.82); c.textAlign = esq ? 'left' : 'center'; c.fillText(rodape.extra, ax, yy + 22 * k); }
    }
    c.restore();
    y += h + GAP * kd + extra;
  }

  if (selo) { // selo do plano grátis: pequeno, legível e sempre por cima da decoração
    const t = '✦  feita no app Preço Certo Unhas  ·  kitprecocerto.com.br';
    c.save(); c.font = fnt(F.montS, 22); const w = c.measureText(t).width + 60, hh = 48, x = W / 2 - w / 2, yy = H - (moldura ? 82 : 28) - hh;
    const escuro = luz(cor.bg) < 0.45;
    rr(x, yy, w, hh, hh / 2); c.fillStyle = escuro ? hexA(cor.bg2, 0.9) : hexA(cor.bg, 0.95); c.fill();
    c.lineWidth = 1; c.strokeStyle = escuro ? 'rgba(255,255,255,.22)' : hexA(cor.ink, 0.14); c.stroke();
    c.fillStyle = escuro ? 'rgba(255,255,255,.9)' : hexA(cor.ink, 0.78); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, yy + hh / 2 + 1);
    c.restore();
  }
}
