// Busca por imagem 100% no navegador: compara cor, forma e textura de uma foto enviada
// com as fotos do catálogo (sem enviar nada para servidores).

const SIZE = 24;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
}

function normalize(v: number[]) {
  const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / n);
}

export interface Signature {
  shape: number[]; // máscara do objeto (silhueta)
  tone: number[]; // miniatura em tons de cinza
  color: number[]; // histograma de cor (matiz x saturação x brilho)
}

export async function signatureOf(src: string): Promise<Signature> {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, SIZE, SIZE);
  const scale = Math.min(SIZE / img.width, SIZE / img.height);
  const w = img.width * scale, h = img.height * scale;
  ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
  const data = ctx.getImageData(0, 0, SIZE, SIZE).data;

  const shape: number[] = [], tone: number[] = [];
  const color = new Array(8 * 3 * 3 + 4).fill(0);
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const gray = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
    const isBg = r > 235 && g > 235 && b > 235;
    shape.push(isBg ? 0 : 1);
    tone.push(isBg ? 1 : gray);
    if (isBg) continue;
    count++;
    const [hh, s, v] = rgbToHsv(r, g, b);
    if (s < 0.15 || v < 0.15) {
      // neutros: preto / cinza / branco
      color[8 * 3 * 3 + (v < 0.25 ? 0 : v < 0.55 ? 1 : v < 0.85 ? 2 : 3)]++;
    } else {
      color[Math.floor(hh / 45) % 8 * 9 + Math.min(2, Math.floor(s * 3)) * 3 + Math.min(2, Math.floor(v * 3))]++;
    }
  }
  return {
    shape: normalize(shape),
    tone: normalize(tone.map((x) => x - 0.5)),
    color: normalize(color.map((x) => x / (count || 1))),
  };
}

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

export function similarity(a: Signature, b: Signature) {
  return 0.45 * dot(a.shape, b.shape) + 0.35 * dot(a.color, b.color) + 0.2 * Math.max(0, dot(a.tone, b.tone));
}
