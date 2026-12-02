// Fotos do Estúdio de artes: tratadas e guardadas só neste aparelho (IndexedDB).
// Ao regravar a imagem no canvas, os dados escondidos do arquivo (EXIF), inclusive a localização GPS, são descartados.

const LIMITE_ENTRADA = 25 * 1024 * 1024; // 25 MB do arquivo original

let banco = null;
function abrir() {
  if (banco) return banco;
  banco = new Promise((ok, erro) => {
    const r = indexedDB.open('preco-certo-unhas', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('fotos');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
  return banco;
}
async function op(modo, fn) {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const tx = db.transaction('fotos', modo), req = fn(tx.objectStore('fotos'));
    tx.oncomplete = () => ok(req?.result); tx.onerror = () => erro(tx.error); tx.onabort = () => erro(tx.error);
  });
}
export const guardar = (chave, blob) => op('readwrite', s => s.put(blob, chave));
export const apagar = chave => op('readwrite', s => s.delete(chave));
export const ler = chave => op('readonly', s => s.get(chave));

// Abre o arquivo como imagem (o navegador já corrige a rotação da câmera)
function abrirImagem(arquivo) {
  return new Promise((ok, erro) => {
    const u = URL.createObjectURL(arquivo), im = new Image();
    im.onload = () => { URL.revokeObjectURL(u); ok(im); };
    im.onerror = () => { URL.revokeObjectURL(u); erro(new Error('formato')); };
    im.src = u;
  });
}

// Corta no centro (quadrado ou não), reduz e regrava. Foto: JPEG. Logo: PNG (mantém o fundo transparente).
export async function tratar(arquivo, { lado = 640, quadrado = true, logo = false } = {}) {
  if (!arquivo || !/^image\//.test(arquivo.type || 'image/')) throw new Error('Escolha um arquivo de imagem (foto).');
  if (arquivo.size > LIMITE_ENTRADA) throw new Error('Essa foto é grande demais. Escolha outra ou tire um print dela.');
  let im;
  try { im = await abrirImagem(arquivo); }
  catch { throw new Error('Não consegui abrir essa foto. Tente outra, ou tire um print dela e use o print.'); }
  let sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight;
  if (quadrado) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; }
  const esc = Math.min(1, lado / Math.max(sw, sh)), cv = document.createElement('canvas');
  cv.width = Math.round(sw * esc); cv.height = Math.round(sh * esc);
  const g = cv.getContext('2d');
  if (!logo) { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); }
  g.imageSmoothingQuality = 'high';
  g.drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  const blob = await new Promise(r => cv.toBlob(r, logo ? 'image/png' : 'image/jpeg', 0.84));
  if (!blob) throw new Error('Não consegui preparar essa foto. Tente outra.');
  return blob;
}

// Blob guardado -> imagem pronta para desenhar
export function imagemDe(blob) {
  return new Promise(ok => {
    if (!blob) return ok(null);
    const u = URL.createObjectURL(blob), im = new Image();
    im.onload = () => ok(im); im.onerror = () => ok(null); im.src = u;
  });
}
