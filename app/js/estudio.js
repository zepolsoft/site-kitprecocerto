// Estúdio de artes v2: 8 modelos prontos, 3 cores cada, layout que se ajusta sozinho ao conteúdo.
// Uso: desenhar(canvas, { modelo, cor, fmt, t1, t2, est, wa, ig, end, pagamento, obs, cta, grupos:[{t, itens:[{n,p}]}],
//        mostrar:{fotos, grupos, pagamento, obs, logo}, fotos:[Image], logoImg, cent, selo })

export const FMT = [['Stories', 1080, 1920], ['Feed', 1080, 1350], ['Quadrado', 1080, 1080]];
export const FONTES_URL = 'https://fonts.googleapis.com/css2?family=Allura&family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Great+Vibes&family=Italiana&family=Josefin+Sans:wght@400;600;700&family=Montserrat:wght@400;500;600;700&family=Anton&family=Parisienne&family=Playfair+Display:ital,wght@0,500;0,700;1,500&display=swap';
const LISTA_FONTES = ['Allura', 'Cinzel', 'Cormorant Garamond', 'Great Vibes', 'Italiana', 'Josefin Sans', 'Montserrat', 'Anton', 'Parisienne', 'Playfair Display'];

export async function carregarFontes() {
  if (!document.querySelector('link[data-estudio]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONTES_URL; l.dataset.estudio = '1'; document.head.append(l);
    await new Promise(r => { l.onload = r; l.onerror = r; setTimeout(r, 5000); });
  }
  const pesos = ['400', '500', '600', '700', 'italic 500'];
  await Promise.all(LISTA_FONTES.flatMap(f => pesos.map(w => document.fonts?.load(`${w} 40px "${f}"`).catch(() => {}))));
}

// ---------- Modelos ----------
export const MODELOS = [
  { id: 'rose', nome: 'Rosé com flores', fundo: 'floral', titulo: 'stack', marca: 'caps', grupo: 'pill', item: 'leader', foto: 'circles', rodape: 'pill',
    f: { t1: ['Cormorant Garamond', '700'], t2: ['Great Vibes', '400'], item: ['Montserrat', '500'], preco: ['Montserrat', '700'], grupo: ['Montserrat', '700'], cta: ['Great Vibes', '400'], marca: ['Montserrat', '600'] },
    cores: [{ n: 'Rosé', bg: '#fbeef0', bg2: '#f3d6dc', ink: '#4a2430', ac: '#c4607b', ac2: '#e9a9b8' },
            { n: 'Pêssego', bg: '#fcf0e8', bg2: '#f5d9c8', ink: '#5a3326', ac: '#cf7a5c', ac2: '#efb9a0' },
            { n: 'Lilás', bg: '#f4eef8', bg2: '#e3d4ee', ink: '#3e2a4f', ac: '#9563bd', ac2: '#c9aee0' },
            { n: 'Nude', bg: '#f6eee6', bg2: '#ead9c8', ink: '#4a3a2e', ac: '#a9805f', ac2: '#dcc0a5' },
            { n: 'Verde sálvia', bg: '#eef2ea', bg2: '#d7e2cf', ink: '#2f3d2c', ac: '#6a8a5e', ac2: '#b7cdab' },
            { n: 'Azul serenity', bg: '#eef2fa', bg2: '#d6e0f3', ink: '#26324d', ac: '#5a77bb', ac2: '#adc0e8' }] },
  { id: 'gold', nome: 'Preto e dourado', fundo: 'marmorePreto', titulo: 'stack', marca: 'caps', grupo: 'lines', item: 'leader', foto: 'circles', rodape: 'outline', ouro: true,
    f: { t1: ['Cinzel', '600'], t2: ['Great Vibes', '400'], item: ['Montserrat', '500'], preco: ['Montserrat', '600'], grupo: ['Cinzel', '600'], cta: ['Great Vibes', '400'], marca: ['Montserrat', '600'] },
    cores: [{ n: 'Dourado', bg: '#141210', bg2: '#060505', ink: '#f6efe3', ac: '#d9b46a', ac2: '#8f6a2c' },
            { n: 'Rosé gold', bg: '#17110f', bg2: '#070404', ink: '#f8ece8', ac: '#e3a596', ac2: '#9b5f52' },
            { n: 'Champanhe', bg: '#1a1714', bg2: '#080706', ink: '#f7f0e4', ac: '#e8d3a8', ac2: '#a8905f' },
            { n: 'Vinho e dourado', bg: '#3d0f22', bg2: '#1a0510', ink: '#fbefe8', ac: '#dcb46a', ac2: '#8f6a2c' },
            { n: 'Verde e dourado', bg: '#10302a', bg2: '#04140f', ink: '#f2efe3', ac: '#d9b46a', ac2: '#8f6a2c' },
            { n: 'Marinho e dourado', bg: '#14213d', bg2: '#060b19', ink: '#f1eee6', ac: '#d9b46a', ac2: '#8f6a2c' }] },
  { id: 'nude', nome: 'Nude minimalista', fundo: 'nude', titulo: 'editorial', marca: 'caps', grupo: 'caps', item: 'plain', foto: 'arch', rodape: 'text', esquerda: true,
    f: { t1: ['Playfair Display', '500'], t2: ['Playfair Display', 'italic 500'], item: ['Montserrat', '500'], preco: ['Montserrat', '600'], grupo: ['Montserrat', '700'], cta: ['Playfair Display', 'italic 500'], marca: ['Montserrat', '600'] },
    cores: [{ n: 'Nude', bg: '#f1e8de', bg2: '#e4d3c2', ink: '#45362b', ac: '#9b7556', ac2: '#cdb59c' },
            { n: 'Terracota', bg: '#f5e8dc', bg2: '#ebcdb7', ink: '#4f2a1e', ac: '#b8613f', ac2: '#dfa486' },
            { n: 'Oliva', bg: '#eeede4', bg2: '#d9d8c6', ink: '#30352a', ac: '#6f7a4c', ac2: '#b5b99a' },
            { n: 'Cinza pérola', bg: '#efefed', bg2: '#dcdcd8', ink: '#2f2f33', ac: '#6e6f77', ac2: '#c2c3c7' },
            { n: 'Rosé seco', bg: '#f3e6e3', bg2: '#e4ccc6', ink: '#4a2d2c', ac: '#a25f58', ac2: '#d9aaa3' },
            { n: 'Café', bg: '#efe4d9', bg2: '#dcc8b4', ink: '#3a2618', ac: '#6f4a2e', ac2: '#b8957a' }] },
  { id: 'vinho', nome: 'Vinho elegante', escala: 1.16, fundo: 'moldura', titulo: 'frame', marca: 'script', grupo: 'script', item: 'leader', foto: 'circles', rodape: 'pill', ouro: true,
    f: { t1: ['Cormorant Garamond', '600'], t2: ['Cormorant Garamond', '600'], item: ['Cormorant Garamond', '600'], preco: ['Cormorant Garamond', '700'], grupo: ['Great Vibes', '400'], cta: ['Great Vibes', '400'], marca: ['Great Vibes', '400'] },
    cores: [{ n: 'Vinho', bg: '#5a1430', bg2: '#2c0815', ink: '#fbefe8', ac: '#e3bf78', ac2: '#a77d35' },
            { n: 'Esmeralda', bg: '#114a3f', bg2: '#05211c', ink: '#f2f1e6', ac: '#e0c07c', ac2: '#a5843e' },
            { n: 'Marinho', bg: '#1b2a4a', bg2: '#0a1022', ink: '#f2efe8', ac: '#e2c27e', ac2: '#a5853f' },
            { n: 'Ameixa', bg: '#43203f', bg2: '#1d0b1b', ink: '#f7ecf2', ac: '#e3c07c', ac2: '#a5843e' },
            { n: 'Grafite', bg: '#2e2e33', bg2: '#111114', ink: '#f2f0ec', ac: '#e0c07c', ac2: '#a5843e' },
            { n: 'Chocolate', bg: '#3b2219', bg2: '#180c07', ink: '#f6ede4', ac: '#e3c07c', ac2: '#a5843e' }] },
  { id: 'aquarela', nome: 'Aquarela', fundo: 'aquarela', titulo: 'script', marca: 'caps', grupo: 'script', item: 'center', foto: 'blob', rodape: 'pill',
    f: { t1: ['Parisienne', '400'], t2: ['Parisienne', '400'], item: ['Josefin Sans', '600'], preco: ['Josefin Sans', '700'], grupo: ['Parisienne', '400'], cta: ['Parisienne', '400'], marca: ['Josefin Sans', '600'] },
    cores: [{ n: 'Rosa', bg: '#fffaf8', bg2: '#fff', ink: '#4b2634', ac: '#c2476f', ac2: '#f2a0b8' },
            { n: 'Azul e lilás', bg: '#f9fbff', bg2: '#fff', ink: '#2a2f4f', ac: '#5e63b6', ac2: '#a9b9f0' },
            { n: 'Coral', bg: '#fffaf5', bg2: '#fff', ink: '#4d2a22', ac: '#d0623f', ac2: '#f7b08f' },
            { n: 'Lavanda', bg: '#fcfaff', bg2: '#fff', ink: '#3a2b52', ac: '#8558c0', ac2: '#cdb5f0' },
            { n: 'Verde água', bg: '#f7fdfc', bg2: '#fff', ink: '#1f3e3b', ac: '#2a8a7f', ac2: '#9fe0d6' },
            { n: 'Pêssego', bg: '#fffaf6', bg2: '#fff', ink: '#4f3022', ac: '#cf7d50', ac2: '#f8c7a6' }] },
  { id: 'pink', nome: 'Pink moderno', fundo: 'moderno', titulo: 'bold', marca: 'caps', grupo: 'stripe', item: 'tag', foto: 'polaroid', rodape: 'pillClaro',
    f: { t1: ['Anton', '400'], t2: ['Great Vibes', '400'], item: ['Montserrat', '600'], preco: ['Montserrat', '700'], grupo: ['Montserrat', '700'], cta: ['Great Vibes', '400'], marca: ['Montserrat', '700'] },
    cores: [{ n: 'Pink', bg: '#e0337f', bg2: '#a8135a', ink: '#ffffff', ac: '#ffffff', ac2: '#ffd1e4' },
            { n: 'Roxo', bg: '#6a35a8', bg2: '#3d1670', ink: '#ffffff', ac: '#ffffff', ac2: '#e3d0ff' },
            { n: 'Vermelho', bg: '#c8193a', bg2: '#82071f', ink: '#ffffff', ac: '#ffffff', ac2: '#ffd2da' },
            { n: 'Laranja', bg: '#ee6f2a', bg2: '#b3420c', ink: '#ffffff', ac: '#ffffff', ac2: '#ffe2cc' },
            { n: 'Turquesa', bg: '#139e9b', bg2: '#08615f', ink: '#ffffff', ac: '#ffffff', ac2: '#d0fbf8' },
            { n: 'Preto e pink', bg: '#221d20', bg2: '#050405', ink: '#ffffff', ac: '#ffffff', ac2: '#ff5fb2' }] },
  { id: 'borboleta', nome: 'Delicada', fundo: 'borboleta', titulo: 'stack', marca: 'caps', grupo: 'lines', item: 'leader', foto: 'circles', rodape: 'pill', cartao: true,
    f: { t1: ['Josefin Sans', '600'], t2: ['Allura', '400'], item: ['Josefin Sans', '600'], preco: ['Josefin Sans', '700'], grupo: ['Josefin Sans', '700'], cta: ['Allura', '400'], marca: ['Josefin Sans', '600'] },
    cores: [{ n: 'Lilás', bg: '#ece3f7', bg2: '#d9c8f0', ink: '#3a2b52', ac: '#8a5cc4', ac2: '#c3a7ea' },
            { n: 'Rosa bebê', bg: '#fbe6ee', bg2: '#f4cadb', ink: '#4f2638', ac: '#d0598a', ac2: '#f1a8c4' },
            { n: 'Menta', bg: '#e3f3ec', bg2: '#c6e6d7', ink: '#1f3d31', ac: '#3f9473', ac2: '#9ed6bd' },
            { n: 'Azul bebê', bg: '#e5f0fb', bg2: '#c9def5', ink: '#1f3552', ac: '#4a80c2', ac2: '#a9c8ee' },
            { n: 'Amarelo manteiga', bg: '#fbf5df', bg2: '#f3e6b4', ink: '#45370f', ac: '#a87d16', ac2: '#ecd38a' },
            { n: 'Nude rosado', bg: '#f8ebe6', bg2: '#efd3c9', ink: '#4b2e2a', ac: '#bb7262', ac2: '#e8b9ac' }] },
  { id: 'marmore', nome: 'Mármore', fundo: 'marmore', titulo: 'frame', marca: 'caps', grupo: 'lines', item: 'leader', foto: 'circles', rodape: 'outline',
    f: { t1: ['Cinzel', '500'], t2: ['Cinzel', '500'], item: ['Montserrat', '500'], preco: ['Montserrat', '600'], grupo: ['Cinzel', '600'], cta: ['Cormorant Garamond', 'italic 500'], marca: ['Montserrat', '600'] },
    cores: [{ n: 'Rosé gold', bg: '#f7f4f1', bg2: '#ebe5e0', ink: '#3b3032', ac: '#b8796b', ac2: '#dcb0a5' },
            { n: 'Preto', bg: '#f6f6f5', bg2: '#e6e6e4', ink: '#1d1d1f', ac: '#1d1d1f', ac2: '#8a8a8c' },
            { n: 'Sálvia', bg: '#f4f5f1', bg2: '#e3e6dd', ink: '#2d3328', ac: '#6c8361', ac2: '#b0c1a6' },
            { n: 'Dourado', bg: '#f8f5ef', bg2: '#ece5d8', ink: '#3a3125', ac: '#a8843f', ac2: '#dcc48e' },
            { n: 'Lilás', bg: '#f6f4f8', bg2: '#e7e2ee', ink: '#332b3d', ac: '#8466aa', ac2: '#c6b5dc' },
            { n: 'Terracota', bg: '#f8f3ef', bg2: '#ede1d8', ink: '#3d2a22', ac: '#b0603f', ac2: '#e0ad98' }] }
];
export const TITULOS = [['Tabela de', 'preços'], ['Tabela de', 'valores'], ['Novos', 'valores'], ['Nossos', 'serviços']];

// ---------- Utilidades ----------
let c; // contexto 2d em uso
const fnt = (f, sz) => `${f[1] || '400'} ${Math.round(sz)}px "${f[0]}", ${/Vibes|Allura|Parisienne/.test(f[0]) ? 'cursive' : 'serif'}`;
function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function sp(v) { if ('letterSpacing' in c) c.letterSpacing = Math.round(v) + 'px'; }
function caber(t, f, sz, max) { c.font = fnt(f, sz); while (c.measureText(t).width > max && sz > 8) { sz *= 0.95; c.font = fnt(f, sz); } return sz; }
function rr(x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function tinta(M, cor, y0, y1) { // dourado em gradiente nos modelos "ouro"
  if (!M.ouro) return cor.ac;
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, cor.ac2); g.addColorStop(0.45, cor.ac); g.addColorStop(0.55, '#fff3d6'); g.addColorStop(1, cor.ac2);
  return g;
}

// ---------- Fundos ----------
function folha(x, y, sc, ang, cor, cheia) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc, sc); c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(120, -40, 260, 10); c.stroke();
  for (let i = 1; i < 7; i++) {
    const t = i / 7, px = 260 * t, py = -40 * t * (1 - t) * 2 + 10 * t * t;
    c.save(); c.translate(px, py); c.rotate(i % 2 ? -0.9 : 0.9); c.beginPath(); c.ellipse(0, (i % 2 ? -1 : 1) * 17, 9, 22, 0, 0, Math.PI * 2); cheia ? c.fill() : c.stroke(); c.restore();
  }
  c.restore();
}
function flor(x, y, r, cor, linha) {
  c.save(); c.translate(x, y); c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = linha;
  for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * Math.PI * 2 / 5); c.beginPath(); c.ellipse(0, -r * 0.62, r * 0.36, r * 0.62, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
  c.beginPath(); c.arc(0, 0, r * 0.16, 0, 7); c.fill();
  for (let i = 0; i < 7; i++) { c.save(); c.rotate(i * 0.9); c.beginPath(); c.arc(0, -r * 0.3, r * 0.035, 0, 7); c.fill(); c.restore(); }
  c.restore();
}
function brilho(x, y, r, cor) {
  c.save(); c.fillStyle = cor; c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? r * 0.2 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.closePath(); c.fill(); c.restore();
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
  c.save(); c.translate(x, y); c.rotate(-0.35); c.scale(s, s); c.strokeStyle = cor; c.fillStyle = hexA(cor, 0.18); c.lineWidth = 3;
  [[-1, -1, 62, 80], [1, -1, 62, 80], [-1, 1, 42, 52], [1, 1, 42, 52]].forEach(([sx, sy, w, h]) => {
    c.beginPath(); c.ellipse(sx * w * 0.62, sy * h * 0.42, w * 0.62, h * 0.5, sx * sy * 0.5, 0, 7); c.fill(); c.stroke();
  });
  c.fillStyle = cor; c.beginPath(); c.ellipse(0, 0, 6, 46, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(0, -44); c.quadraticCurveTo(-14, -80, -30, -92); c.moveTo(0, -44); c.quadraticCurveTo(14, -80, 30, -92); c.stroke();
  c.restore();
}

function fundo(M, cor, W, H) {
  const g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, cor.bg); g.addColorStop(1, cor.bg2);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const R = rnd(7);
  if (M.fundo === 'floral') {
    c.save(); c.globalAlpha = 0.85;
    folha(-30, 120, 1.15, -0.2, cor.ac2, true); folha(40, -20, 0.95, 0.55, cor.ac2, true); flor(120, 150, 70, cor.ac, 3.2); flor(250, 60, 40, cor.ac, 2.6);
    folha(W + 30, H - 140, 1.15, Math.PI - 0.2, cor.ac2, true); folha(W - 40, H + 20, 0.95, Math.PI + 0.55, cor.ac2, true); flor(W - 120, H - 170, 70, cor.ac, 3.2); flor(W - 250, H - 70, 40, cor.ac, 2.6);
    c.restore();
  }
  if (M.fundo === 'marmorePreto') {
    const v = c.createRadialGradient(W / 2, H * 0.4, W * 0.1, W / 2, H / 2, H * 0.75); v.addColorStop(0, hexA(cor.ink, 0.06)); v.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    veios(W, H, cor.ac, 6, 11, 0.22); veios(W, H, '#ffffff', 5, 23, 0.07);
    c.save(); c.fillStyle = cor.ac; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.2 + R() * 0.6; c.beginPath(); c.arc(R() * W, R() * H, 0.8 + R() * 2.2, 0, 7); c.fill(); } c.restore();
  }
  if (M.fundo === 'nude') {
    c.save(); c.fillStyle = cor.bg2; c.globalAlpha = 0.7; c.beginPath(); c.arc(-W * 0.15, H * 0.98, W * 0.55, 0, 7); c.fill();
    c.globalAlpha = 0.35; folha(W * 0.68, H * 0.93, 1.6, -0.7, cor.ac, false); c.restore();
  }
  if (M.fundo === 'moldura') {
    const v = c.createRadialGradient(W / 2, H * 0.35, 40, W / 2, H * 0.5, H * 0.7); v.addColorStop(0, 'rgba(255,255,255,.07)'); v.addColorStop(1, 'rgba(0,0,0,.25)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.save(); c.strokeStyle = cor.ac; c.globalAlpha = 0.75; const m = 38;
    c.lineWidth = 2.5; c.strokeRect(m, m, W - 2 * m, H - 2 * m); c.lineWidth = 1; c.strokeRect(m + 14, m + 14, W - 2 * m - 28, H - 2 * m - 28);
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => {
      c.beginPath(); c.moveTo(x + sx * 14, y + sy * 70); c.bezierCurveTo(x + sx * 60, y + sy * 70, x + sx * 70, y + sy * 60, x + sx * 70, y + sy * 14);
      c.moveTo(x + sx * 40, y + sy * 40); c.arc(x + sx * 40, y + sy * 40, 6, 0, 7); c.stroke();
    });
    c.restore();
  }
  if (M.fundo === 'aquarela') {
    const manchas = (cx, cy, raio, n, cores, seed) => {
      const Q = rnd(seed); c.save();
      for (let i = 0; i < n; i++) {
        const x = cx + (Q() - 0.5) * raio * 1.4, y = cy + (Q() - 0.5) * raio, r = raio * (0.25 + Q() * 0.45), cc = cores[i % cores.length];
        const gr = c.createRadialGradient(x, y, r * 0.1, x, y, r); gr.addColorStop(0, hexA(cc, 0.32)); gr.addColorStop(0.7, hexA(cc, 0.16)); gr.addColorStop(1, hexA(cc, 0));
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      }
      c.restore();
    };
    manchas(W * 0.92, H * 0.08, W * 0.6, 14, [cor.ac2, cor.ac, cor.ac2], 3);
    manchas(W * 0.05, H * 0.95, W * 0.6, 14, [cor.ac2, cor.ac2, cor.ac], 5);
    c.save(); c.fillStyle = cor.ac; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.12 + R() * 0.25; c.beginPath(); c.arc(W * 0.55 + R() * W * 0.45, H * 0.72 + R() * H * 0.25, 2 + R() * 6, 0, 7); c.fill(); } c.restore();
  }
  if (M.fundo === 'moderno') {
    c.save(); c.fillStyle = 'rgba(255,255,255,.09)'; c.beginPath(); c.moveTo(0, H * 0.62); c.lineTo(W, H * 0.38); c.lineTo(W, H * 0.58); c.lineTo(0, H * 0.82); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3; c.beginPath(); c.arc(W * 0.92, H * 0.06, W * 0.2, 0, 7); c.stroke(); c.beginPath(); c.arc(W * 0.06, H * 0.95, W * 0.16, 0, 7); c.stroke();
    [[W * 0.88, H * 0.17, 26], [W * 0.1, H * 0.12, 18], [W * 0.92, H * 0.86, 22], [W * 0.15, H * 0.78, 14]].forEach(a => brilho(a[0], a[1], a[2], 'rgba(255,255,255,.85)'));
    c.restore();
  }
  if (M.fundo === 'borboleta') {
    c.save(); c.globalAlpha = 0.9; borboleta(W * 0.84, H * 0.07, 1.1, cor.ac); borboleta(W * 0.13, H * 0.9, 0.7, cor.ac);
    c.fillStyle = cor.ac; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.15 + R() * 0.35; c.beginPath(); c.arc(R() * W, R() * H, 2 + R() * 4, 0, 7); c.fill(); }
    c.restore();
  }
  if (M.fundo === 'marmore') {
    veios(W, H, '#8d8a88', 9, 31, 0.28); veios(W, H, cor.ac2, 4, 41, 0.35);
    c.save(); c.strokeStyle = cor.ac; c.globalAlpha = 0.8; c.lineWidth = 2; c.strokeRect(46, 46, W - 92, H - 92); c.restore();
  }
}

// ---------- Fotos ----------
function unhasDesenho(x, y, w, h, cor) { // ilustração no lugar da foto, até ela pôr as dela
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#f6dccb'); g.addColorStop(1, '#e8b99f');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  const dedos = [[0.2, 0.42], [0.4, 0.3], [0.6, 0.34], [0.8, 0.5]], lw = w * 0.17;
  dedos.forEach(([px, py]) => {
    const cx = x + w * px, top = y + h * py;
    c.fillStyle = '#efc7ae'; rr(cx - lw / 2, top, lw, h, lw / 2); c.fill();
    c.strokeStyle = 'rgba(160,100,80,.25)'; c.lineWidth = Math.max(1, w * 0.008); c.stroke();
    c.fillStyle = cor; c.beginPath(); c.ellipse(cx, top + lw * 0.62, lw * 0.36, lw * 0.6, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(cx - lw * 0.12, top + lw * 0.45, lw * 0.07, lw * 0.25, -0.2, 0, 7); c.fill();
  });
}
function foto(img, x, y, w, h, cor) {
  if (img) { const s = Math.max(w / img.width, h / img.height); c.drawImage(img, x + w / 2 - img.width * s / 2, y + h / 2 - img.height * s / 2, img.width * s, img.height * s); }
  else unhasDesenho(x, y, w, h, cor);
}

// ---------- Desenho ----------
const preco = (v, cent) => 'R$ ' + (cent ? (+v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(+v).toLocaleString('pt-BR'));

export function desenhar(canvas, Q) {
  const M = MODELOS.find(m => m.id === Q.modelo) || MODELOS[0], cor = M.cores[Q.cor || 0] || M.cores[0];
  const [, W, H] = FMT[Q.fmt || 0];
  canvas.width = W; canvas.height = H; c = canvas.getContext('2d');
  fundo(M, cor, W, H);
  const mostrar = { fotos: true, grupos: true, pagamento: true, obs: true, logo: false, ...(Q.mostrar || {}) };
  const pad = M.fundo === 'moldura' || M.fundo === 'marmore' ? 112 : 92, iw = W - 2 * pad, esq = !!M.esquerda;
  const ax = esq ? pad : W / 2;
  const selo = Q.selo !== false, seloH = selo ? 64 : 0;
  const t1 = Q.t1 ?? 'Tabela de', t2 = Q.t2 ?? 'preços';
  let grupos = (Q.grupos || []).map(gr => ({ t: gr.t, itens: (gr.itens || []).filter(i => i.n) })).filter(gr => gr.itens.length);
  if (!mostrar.grupos) grupos = [{ t: '', itens: grupos.flatMap(gr => gr.itens) }];
  const nItens = grupos.reduce((a, gr) => a + gr.itens.length, 0), nGrupos = grupos.filter(gr => gr.t).length;
  const info = [mostrar.pagamento && Q.pagamento, mostrar.obs && Q.obs].filter(Boolean);
  const rodape = { cta: Q.cta, wa: Q.wa, extra: [Q.ig, Q.end].filter(Boolean).join('   ·   ') };

  // Alturas-base de cada bloco (k = 1). O layout escala tudo para caber e distribui a sobra.
  const B = [];
  const temLogo = mostrar.logo && (Q.logoImg || Q.est);
  if (temLogo || Q.est) B.push({ id: 'marca', h: (temLogo ? 150 : 0) + (Q.est ? (M.marca === 'script' ? 86 : 40) : 0) });
  const hTit = { stack: 250, editorial: 260, frame: 220, script: 170, bold: 330 }[M.titulo];
  B.push({ id: 'titulo', h: hTit });
  if (Q.aviso) B.push({ id: 'aviso', h: 56 });
  const fotoH = { circles: 230, arch: 360, blob: 300, polaroid: 260 }[M.foto];
  let usaFotos = mostrar.fotos;
  if (usaFotos) B.push({ id: 'fotos', h: fotoH });
  const esc = M.escala || 1, linhaH = (M.item === 'tag' ? 84 : M.item === 'center' ? 70 : 66) * esc, grupoH = M.grupo === 'pill' || M.grupo === 'stripe' ? 92 : 84;
  const listaH = nItens * linhaH + nGrupos * grupoH + (M.cartao ? 70 : 0);
  B.push({ id: 'lista', h: listaH, main: true });
  if (info.length) B.push({ id: 'info', h: info.length * 50, main: true });
  const temRod = rodape.cta || rodape.wa || rodape.extra;
  if (temRod) B.push({ id: 'rodape', h: (rodape.cta ? 96 : 0) + (rodape.wa ? 100 : 0) + (rodape.extra ? 50 : 0), main: true });

  const topo = pad + (M.fundo === 'floral' ? 40 : 0), base = H - pad - seloH + (selo ? 20 : 0);
  const disp = base - topo, GAP = 46;
  const medir = () => B.reduce((a, b) => a + b.h, 0) + GAP * (B.length - 1);
  let k0 = Math.min(1.3, disp / medir());
  if (usaFotos && k0 < ((Q.fmt || 0) > 0 ? 0.85 : 0.62)) { B.splice(B.findIndex(b => b.id === 'fotos'), 1); usaFotos = false; k0 = Math.min(1.3, disp / medir()); }
  // Com muitos serviços, título e fotos encolhem primeiro: a lista é o que a cliente lê
  let kd = k0, kl = k0;
  if (k0 < 1) {
    const deco = B.filter(b => !b.main).reduce((a, b) => a + b.h, 0) + GAP * (B.length - 1), main = B.filter(b => b.main).reduce((a, b) => a + b.h, 0);
    kd = Math.max(0.55, k0 * 0.82); kl = Math.min(1.1, (disp - deco * kd) / main);
    if (kl < k0) { kd = kl = k0; }
  }
  const usado = B.reduce((a, b) => a + b.h * (b.main ? kl : kd), 0) + GAP * kd * (B.length - 1);
  const extra = Math.max(0, disp - usado) / (B.length + 1);
  let y = topo + extra * 0.8;

  const corPreco = M.id === 'pink' ? cor.bg2 : cor.ink;
  for (const b of B) {
    const k = b.main ? kl : kd, h = b.h * k;
    c.save(); c.textAlign = esq ? 'left' : 'center'; c.textBaseline = 'alphabetic';
    if (b.id === 'marca') {
      let yy = y;
      if (temLogo) {
        const r = 62 * k, cy = yy + r, lx = esq ? pad + r : W / 2;
        c.beginPath(); c.arc(lx, cy, r, 0, 7); c.fillStyle = tinta(M, cor, cy - r, cy + r); c.fill();
        if (Q.logoImg) { c.save(); c.beginPath(); c.arc(lx, cy, r - 4, 0, 7); c.clip(); foto(Q.logoImg, lx - r, cy - r, 2 * r, 2 * r, cor.ac); c.restore(); }
        else { const ini = (Q.est || '').split(/\s+/).filter(w => w.length > 2).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PC'; c.fillStyle = M.id === 'pink' ? cor.bg : cor.bg; c.textAlign = 'center'; c.font = fnt(M.f.t1, r * 0.85); c.textBaseline = 'middle'; c.fillText(ini, lx, cy + 2); c.textBaseline = 'alphabetic'; c.textAlign = esq ? 'left' : 'center'; }
        yy += 150 * k;
      }
      if (Q.est) {
        if (M.marca === 'script') { const z = caber(Q.est, M.f.marca, 76 * k, iw); c.fillStyle = tinta(M, cor, yy, yy + z); c.fillText(Q.est, ax, yy + z * 0.85); }
        else { sp(9 * k); const z = caber(Q.est.toUpperCase(), M.f.marca, 30 * k, iw); c.fillStyle = hexA(cor.ink, 0.85); c.fillText(Q.est.toUpperCase(), ax, yy + z); sp(0); }
      }
    }
    if (b.id === 'titulo') {
      const T1 = t1, T2 = t2;
      if (M.titulo === 'stack') {
        sp(14 * k); const z1 = caber(T1.toUpperCase(), M.f.t1, 74 * k, iw); c.fillStyle = cor.ink; c.fillText(T1.toUpperCase(), ax, y + z1); sp(0);
        const z2 = caber(T2, M.f.t2, 170 * k, iw); c.fillStyle = tinta(M, cor, y + z1, y + h); c.fillText(T2, ax, y + z1 + z2 * 0.86);
      } else if (M.titulo === 'editorial') {
        const z1 = caber(T1.replace(/ de$/i, ''), M.f.t1, 150 * k, iw); c.fillStyle = cor.ink; c.fillText(T1.replace(/ de$/i, ''), ax, y + z1 * 0.9);
        const resto = (/ de$/i.test(T1) ? 'de ' : '') + T2; const z2 = caber(resto, M.f.t2, 104 * k, iw); c.fillStyle = cor.ac; c.fillText(resto, ax, y + z1 * 0.9 + z2 * 1.05);
        c.fillStyle = cor.ac; c.fillRect(ax, y + h - 6 * k, 90 * k, 4 * k);
      } else if (M.titulo === 'frame') {
        const s1 = (T1 + ' ' + T2).toUpperCase(), partes = s1.split(' '); const meio = Math.ceil(partes.length / 2);
        const l1 = partes.slice(0, meio).join(' '), l2 = partes.slice(meio).join(' ');
        sp(18 * k); const z1 = caber(l1, M.f.t1, 112 * k, iw * 0.95); c.fillStyle = M.ouro ? tinta(M, cor, y, y + z1) : cor.ink; c.fillText(l1, ax, y + z1 * 0.95);
        const z2 = caber(l2, M.f.t2, 64 * k, iw * 0.6); c.fillStyle = M.ouro ? tinta(M, cor, y + z1, y + z1 + z2 * 2) : cor.ac; c.fillText(l2, ax, y + z1 * 0.95 + z2 * 1.55); sp(0);
        c.font = fnt(M.f.t2, z2); const lw = c.measureText(l2).width + 18 * k * l2.length;
        const ly = y + z1 * 0.95 + z2 * 1.2; c.strokeStyle = M.ouro ? cor.ac : cor.ac; c.lineWidth = 2 * k; c.globalAlpha = 0.8;
        [[-1], [1]].forEach(([s]) => { c.beginPath(); c.moveTo(W / 2 + s * (lw / 2 + 24 * k), ly); c.lineTo(W / 2 + s * (lw / 2 + 24 * k + 110 * k), ly); c.stroke(); c.beginPath(); c.arc(W / 2 + s * (lw / 2 + 24 * k + 118 * k), ly, 5 * k, 0, 7); c.fillStyle = cor.ac; c.fill(); });
        c.globalAlpha = 1;
      } else if (M.titulo === 'script') {
        const t = T1 + ' ' + T2; const z = caber(t, M.f.t1, 150 * k, iw); c.fillStyle = cor.ac; c.fillText(t, ax, y + z * 0.82);
        c.strokeStyle = hexA(cor.ac, 0.5); c.lineWidth = 2.5 * k; c.beginPath(); const yl = y + h - 8 * k; c.moveTo(W / 2 - 150 * k, yl); c.quadraticCurveTo(W / 2, yl + 22 * k, W / 2 + 150 * k, yl); c.stroke();
      } else if (M.titulo === 'bold') {
        sp(4 * k); const z1 = caber(T1.toUpperCase(), M.f.t1, 168 * k, iw); c.fillStyle = cor.ink; c.fillText(T1.toUpperCase(), ax, y + z1 * 0.95); sp(0);
        c.save(); c.translate(W / 2, y + z1 * 0.95 + 150 * k); c.rotate(-0.06); const z2 = caber(T2, M.f.t2, 190 * k, iw); c.fillStyle = cor.ac2; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 18; c.textAlign = 'center'; c.fillText(T2, 0, 0); c.restore();
      }
    }
    if (b.id === 'aviso') {
      const z = caber(Q.aviso, M.f.item, 32 * k, iw); c.font = fnt(M.f.item, z); const w = c.measureText(Q.aviso).width + 50 * k;
      c.fillStyle = hexA(cor.ac, M.id === 'pink' ? 0.0 : 0.14); rr(esq ? ax : W / 2 - w / 2, y + 4 * k, w, 48 * k, 24 * k); c.fill();
      c.fillStyle = M.id === 'pink' ? cor.ink : cor.ac; c.textBaseline = 'middle'; c.fillText(Q.aviso, esq ? ax + 25 * k : W / 2, y + 29 * k);
    }
    if (b.id === 'fotos') {
      const fs = (Q.fotos || []).slice(0, 3);
      if (M.foto === 'circles') {
        const n = fs.length || 3, d = (n === 1 ? 260 : 210) * k, gap = 36 * k, tot = n * d + (n - 1) * gap; let x = W / 2 - tot / 2;
        for (let i = 0; i < n; i++) {
          const cx = x + d / 2, cy = y + h / 2;
          c.save(); c.beginPath(); c.arc(cx, cy, d / 2, 0, 7); c.clip(); foto(fs[i], cx - d / 2, cy - d / 2, d, d, cor.ac); c.restore();
          c.beginPath(); c.arc(cx, cy, d / 2 + 5 * k, 0, 7); c.lineWidth = 7 * k; c.strokeStyle = M.ouro ? tinta(M, cor, cy - d / 2, cy + d / 2) : (M.id === 'marmore' ? cor.ac : '#fff'); c.stroke();
          x += d + gap;
        }
      } else if (M.foto === 'arch') {
        const w = Math.min(iw, 560 * k), hh = h, x = esq ? pad : W / 2 - w / 2;
        c.save(); c.beginPath(); c.moveTo(x, y + hh); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + hh); c.closePath(); c.clip();
        foto(fs[0], x, y, w, hh, cor.ac); c.restore();
        c.strokeStyle = cor.ac; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(x + w + 22 * k, y + hh); c.lineTo(x + w + 22 * k, y + w / 2 + 10 * k); c.arc(x + w / 2 + 10 * k, y + w / 2 + 10 * k, w / 2 + 12 * k, 0, Math.PI, true); c.stroke();
      } else if (M.foto === 'blob') {
        const r = h / 2, cx = W / 2, cy = y + r;
        c.save(); c.fillStyle = hexA(cor.ac2, 0.45); c.beginPath(); c.ellipse(cx + 26 * k, cy + 14 * k, r * 1.08, r * 0.98, 0.3, 0, 7); c.fill(); c.restore();
        c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); foto(fs[0], cx - r, cy - r, 2 * r, 2 * r, cor.ac); c.restore();
        c.beginPath(); c.arc(cx, cy, r + 6 * k, 0, 7); c.lineWidth = 5 * k; c.strokeStyle = '#fff'; c.stroke();
      } else if (M.foto === 'polaroid') {
        const n = fs.length || 3, d = 220 * k, gap = 28 * k, tot = n * d + (n - 1) * gap; let x = W / 2 - tot / 2;
        [-0.07, 0.04, -0.03].slice(0, n).forEach((ang, i) => {
          c.save(); c.translate(x + d / 2, y + h / 2); c.rotate(ang); c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 22 * k; c.shadowOffsetY = 8 * k;
          c.fillStyle = '#fff'; rr(-d / 2, -d / 2, d, d + 20 * k, 10 * k); c.fill(); c.shadowColor = 'transparent';
          c.beginPath(); rr(-d / 2 + 12 * k, -d / 2 + 12 * k, d - 24 * k, d - 24 * k, 6 * k); c.clip(); foto(fs[i], -d / 2 + 12 * k, -d / 2 + 12 * k, d - 24 * k, d - 24 * k, cor.bg); c.restore();
          x += d + gap;
        });
      }
    }
    if (b.id === 'lista') {
      let yy = y + (M.cartao ? 35 * k : 0);
      if (M.cartao) { c.save(); c.fillStyle = 'rgba(255,255,255,.72)'; c.shadowColor = hexA(cor.ac, 0.18); c.shadowBlur = 30; rr(pad - 30, y, iw + 60, h, 36 * k); c.fill(); c.restore(); }
      const x0 = pad + (M.cartao ? 26 : 0), x1 = W - pad - (M.cartao ? 26 : 0), lw = x1 - x0;
      grupos.forEach((gr, gi) => {
        if (gr.t) {
          const gy = yy + grupoH * k / 2 + (gi ? 4 * k : 0);
          c.textBaseline = 'middle';
          if (M.grupo === 'pill') {
            sp(3 * k); const z = caber(gr.t, M.f.grupo, 34 * k, lw * 0.6); c.font = fnt(M.f.grupo, z); const w = c.measureText(gr.t).width + 60 * k;
            c.fillStyle = cor.ac; rr(x0, gy - 30 * k, w, 60 * k, 30 * k); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(gr.t, x0 + 27 * k, gy + 1); sp(0);
          } else if (M.grupo === 'lines') {
            sp(10 * k); const tt = gr.t.toUpperCase(); const z = caber(tt, M.f.grupo, 32 * k, lw * 0.7); c.font = fnt(M.f.grupo, z); const w = c.measureText(tt).width;
            c.fillStyle = M.ouro ? tinta(M, cor, gy - z, gy + z) : cor.ac; c.textAlign = 'center'; c.fillText(tt, W / 2, gy); sp(0);
            c.strokeStyle = cor.ac; c.globalAlpha = 0.6; c.lineWidth = 1.6 * k;
            [[-1], [1]].forEach(([s]) => { c.beginPath(); c.moveTo(W / 2 + s * (w / 2 + 24 * k), gy); c.lineTo(s < 0 ? x0 + 30 * k : x1 - 30 * k, gy); c.stroke(); });
            c.globalAlpha = 1;
          } else if (M.grupo === 'caps') {
            sp(7 * k); const tt = gr.t.toUpperCase(); caber(tt, M.f.grupo, 26 * k, lw); c.fillStyle = cor.ac; c.textAlign = 'left'; c.fillText(tt, x0, gy); sp(0);
            c.fillStyle = hexA(cor.ink, 0.25); c.fillRect(x0, gy + 28 * k, lw, 1.5 * k);
          } else if (M.grupo === 'script') {
            const z = caber(gr.t, M.f.grupo, 64 * k, lw); c.fillStyle = M.ouro ? tinta(M, cor, gy - z / 2, gy + z / 2) : cor.ac; c.textAlign = 'center'; c.fillText(gr.t, W / 2, gy + 4 * k);
          } else if (M.grupo === 'stripe') {
            c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0, gy - 30 * k, W, 60 * k);
            sp(8 * k); const tt = gr.t.toUpperCase(); caber(tt, M.f.grupo, 28 * k, lw); c.fillStyle = cor.ink; c.textAlign = 'center'; c.fillText(tt, W / 2, gy + 1); sp(0);
          }
          yy += grupoH * k;
        }
        gr.itens.forEach(it => {
          const cy = yy + linhaH * k / 2, pr = preco(it.p, Q.cent); c.textBaseline = 'middle';
          if (M.item === 'center') {
            const t = it.n + '   ' + pr; const z = caber(t, M.f.item, 38 * k, lw);
            c.font = fnt(M.f.item, z); const wn = c.measureText(it.n + '   ').width; c.font = fnt(M.f.preco, z); const wp = c.measureText(pr).width; const xs = W / 2 - (wn + wp) / 2;
            c.textAlign = 'left'; c.font = fnt(M.f.item, z); c.fillStyle = cor.ink; c.fillText(it.n, xs, cy);
            c.font = fnt(M.f.preco, z); c.fillStyle = cor.ac; c.fillText(pr, xs + wn, cy);
          } else if (M.item === 'tag') {
            c.font = fnt(M.f.preco, 34 * k); const wp = c.measureText(pr).width + 44 * k;
            c.fillStyle = '#fff'; rr(x1 - wp, cy - 28 * k, wp, 56 * k, 28 * k); c.fill(); c.fillStyle = corPreco; c.textAlign = 'center'; c.fillText(pr, x1 - wp / 2, cy + 1);
            const z = caber(it.n, M.f.item, 38 * k, lw - wp - 30 * k); c.fillStyle = cor.ink; c.textAlign = 'left'; c.fillText(it.n, x0, cy);
          } else {
            c.font = fnt(M.f.preco, 38 * k * esc); const wp = c.measureText(pr).width;
            c.fillStyle = M.ouro ? tinta(M, cor, cy - 20 * k, cy + 20 * k) : cor.ink; c.textAlign = 'right'; c.fillText(pr, x1, cy);
            const nm = M.grupo === 'lines' && M.id !== 'borboleta' ? it.n.toUpperCase() : it.n; if (nm !== it.n) sp(3 * k);
            caber(nm, M.f.item, 37 * k * esc, lw - wp - 60 * k); c.fillStyle = cor.ink; c.textAlign = 'left'; c.fillText(nm, x0, cy); const wn = c.measureText(nm).width; sp(0);
            if (M.item === 'leader') {
              c.fillStyle = hexA(M.ouro ? cor.ac : cor.ink, 0.45);
              for (let x = x0 + wn + 18 * k; x < x1 - wp - 16 * k; x += 13 * k) { c.beginPath(); c.arc(x, cy + 10 * k, 2 * k, 0, 7); c.fill(); }
            }
          }
          yy += linhaH * k;
        });
      });
    }
    if (b.id === 'info') {
      info.forEach((t, i) => { const z = caber(t, M.f.item, 34 * k, iw); c.fillStyle = hexA(cor.ink, 0.82); c.fillText(t, ax, y + 34 * k + i * 50 * k); });
    }
    if (b.id === 'rodape') {
      let yy = y;
      if (rodape.cta) { const z = caber(rodape.cta, M.f.cta, (/Italiana|Playfair|Cormorant/.test(M.f.cta[0]) ? 58 : 80) * k, iw); c.fillStyle = M.ouro ? tinta(M, cor, yy, yy + z) : (M.id === 'pink' ? cor.ac2 : cor.ac); c.fillText(rodape.cta, ax, yy + z * 0.85); yy += 96 * k; }
      if (rodape.wa) {
        const t = 'WhatsApp  ' + rodape.wa; c.font = fnt(['Montserrat', '700'], 34 * k); const w = Math.min(iw, c.measureText(t).width + 120 * k), hh = 78 * k, x = esq ? pad : W / 2 - w / 2;
        const claro = M.rodape === 'pillClaro', contorno = M.rodape === 'outline', texto = M.rodape === 'text';
        if (texto) { c.fillStyle = cor.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x, yy + hh / 2); }
        else {
          rr(x, yy, w, hh, hh / 2);
          if (contorno) { c.strokeStyle = M.ouro ? tinta(M, cor, yy, yy + hh) : cor.ac; c.lineWidth = 3 * k; c.stroke(); } else { c.fillStyle = claro ? '#fff' : (M.ouro ? tinta(M, cor, yy, yy + hh) : cor.ac); c.fill(); }
          const tc = claro ? cor.bg2 : contorno ? (M.ouro ? cor.ac : cor.ink) : (M.ouro ? cor.bg2 : '#fff');
          const ix = x + 48 * k, iy = yy + hh / 2; c.strokeStyle = tc; c.lineWidth = 3.2 * k; c.beginPath(); c.arc(ix, iy, 17 * k, 0.5, Math.PI * 2 - 0.1); c.stroke();
          c.fillStyle = tc; c.beginPath(); c.moveTo(ix - 12 * k, iy + 10 * k); c.lineTo(ix - 20 * k, iy + 21 * k); c.lineTo(ix - 4 * k, iy + 16 * k); c.fill();
          c.textAlign = 'left'; c.textBaseline = 'middle'; caber(t, ['Montserrat', '700'], 32 * k, w - 110 * k); c.fillStyle = tc; c.fillText(t, x + 80 * k, iy + 1);
        }
        yy += 100 * k;
      }
      if (rodape.extra) { c.textBaseline = 'middle'; caber(rodape.extra, ['Montserrat', '500'], 27 * k, iw); c.fillStyle = hexA(cor.ink, 0.8); c.textAlign = esq ? 'left' : 'center'; c.fillText(rodape.extra, ax, yy + 22 * k); }
    }
    c.restore();
    y += h + GAP * kd + extra;
  }

  if (selo) { // selo do plano grátis: pequeno, na cor do modelo
    const t = '✦  feita no app Preço Certo Unhas  ·  kitprecocerto.com.br';
    c.save(); c.font = fnt(['Montserrat', '600'], 22); const w = c.measureText(t).width + 56, hh = 46, x = W / 2 - w / 2, yy = H - 26 - hh;
    const escuro = parseInt(cor.bg.slice(1, 3), 16) < 120 || M.id === 'pink';
    c.fillStyle = escuro ? 'rgba(255,255,255,.14)' : hexA(cor.ink, 0.07); rr(x, yy, w, hh, hh / 2); c.fill();
    c.fillStyle = escuro ? 'rgba(255,255,255,.85)' : hexA(cor.ink, 0.72); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W / 2, yy + hh / 2 + 1);
    c.restore();
  }
}
