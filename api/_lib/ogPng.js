/**
 * Generador nativo de imágenes Open Graph (1200x630 PNG y SVG) sin dependencias npm.
 * Utiliza rasterización vectorial suavizada (cápsulas anti-aliased) + zlib PNG.
 */

import zlib from 'node:zlib';

const STATUS_STYLE = {
  confirmada: { label: 'CONFIRMADA DOCUMENTALMENTE', fg: [15, 122, 74], bg: [223, 244, 233], hexFg: '#0f7a4a', hexBg: '#dff4e9' },
  parcial: { label: 'PARCIALMENTE CIERTA', fg: [180, 83, 9], bg: [254, 240, 214], hexFg: '#b45309', hexBg: '#fef0d6' },
  abierto: { label: 'EXPEDIENTE ABIERTO', fg: [29, 93, 140], bg: [224, 238, 249], hexFg: '#1d5d8c', hexBg: '#e0eef9' },
  en_curso: { label: 'PREDICCION EN CURSO', fg: [217, 56, 30], bg: [253, 231, 227], hexFg: '#d9381e', hexBg: '#fde7e3' },
  desmentida: { label: 'DESMENTIDA / LARP', fg: [153, 27, 27], bg: [252, 226, 226], hexFg: '#991b1b', hexBg: '#fce2e2' }
};

// Segmentos vectoriales normalizados en caja [0..1] x [0..1] (y=0 arriba, y=1 abajo)
const GLYPHS = {
  A: [[0, 1, 0.5, 0], [0.5, 0, 1, 1], [0.2, 0.66, 0.8, 0.66]],
  B: [[0.1, 0, 0.1, 1], [0.1, 0, 0.72, 0], [0.72, 0, 0.9, 0.18], [0.9, 0.18, 0.72, 0.48], [0.1, 0.48, 0.78, 0.48], [0.78, 0.48, 0.95, 0.72], [0.95, 0.72, 0.75, 1], [0.1, 1, 0.75, 1]],
  C: [[0.92, 0.18, 0.65, 0], [0.65, 0, 0.28, 0], [0.28, 0, 0.08, 0.22], [0.08, 0.22, 0.08, 0.78], [0.08, 0.78, 0.28, 1], [0.28, 1, 0.68, 1], [0.68, 1, 0.92, 0.82]],
  D: [[0.1, 0, 0.1, 1], [0.1, 0, 0.62, 0], [0.62, 0, 0.92, 0.25], [0.92, 0.25, 0.92, 0.75], [0.92, 0.75, 0.62, 1], [0.1, 1, 0.62, 1]],
  E: [[0.12, 0, 0.12, 1], [0.12, 0, 0.92, 0], [0.12, 0.48, 0.76, 0.48], [0.12, 1, 0.92, 1]],
  F: [[0.12, 0, 0.12, 1], [0.12, 0, 0.92, 0], [0.12, 0.48, 0.76, 0.48]],
  G: [[0.92, 0.18, 0.65, 0], [0.65, 0, 0.28, 0], [0.28, 0, 0.08, 0.22], [0.08, 0.22, 0.08, 0.78], [0.08, 0.78, 0.28, 1], [0.28, 1, 0.75, 1], [0.75, 1, 0.92, 0.8], [0.92, 0.8, 0.92, 0.54], [0.52, 0.54, 0.92, 0.54]],
  H: [[0.1, 0, 0.1, 1], [0.9, 0, 0.9, 1], [0.1, 0.5, 0.9, 0.5]],
  I: [[0.25, 0, 0.75, 0], [0.5, 0, 0.5, 1], [0.25, 1, 0.75, 1]],
  J: [[0.25, 0, 0.85, 0], [0.7, 0, 0.7, 0.78], [0.7, 0.78, 0.45, 1], [0.45, 1, 0.2, 1], [0.2, 1, 0.08, 0.82]],
  K: [[0.1, 0, 0.1, 1], [0.9, 0, 0.14, 0.54], [0.35, 0.4, 0.92, 1]],
  L: [[0.12, 0, 0.12, 1], [0.12, 1, 0.92, 1]],
  M: [[0.06, 1, 0.06, 0], [0.06, 0, 0.5, 0.58], [0.5, 0.58, 0.94, 0], [0.94, 0, 0.94, 1]],
  N: [[0.1, 1, 0.1, 0], [0.1, 0, 0.9, 1], [0.9, 1, 0.9, 0]],
  O: [[0.3, 0, 0.7, 0], [0.7, 0, 0.92, 0.22], [0.92, 0.22, 0.92, 0.78], [0.92, 0.78, 0.7, 1], [0.7, 1, 0.3, 1], [0.3, 1, 0.08, 0.78], [0.08, 0.78, 0.08, 0.22], [0.08, 0.22, 0.3, 0]],
  P: [[0.1, 0, 0.1, 1], [0.1, 0, 0.72, 0], [0.72, 0, 0.92, 0.22], [0.92, 0.22, 0.72, 0.52], [0.1, 0.52, 0.72, 0.52]],
  Q: [[0.3, 0, 0.7, 0], [0.7, 0, 0.92, 0.22], [0.92, 0.22, 0.92, 0.74], [0.92, 0.74, 0.7, 0.96], [0.7, 0.96, 0.3, 0.96], [0.3, 0.96, 0.08, 0.74], [0.08, 0.74, 0.08, 0.22], [0.08, 0.22, 0.3, 0], [0.58, 0.72, 0.96, 1.05]],
  R: [[0.1, 0, 0.1, 1], [0.1, 0, 0.72, 0], [0.72, 0, 0.92, 0.22], [0.92, 0.22, 0.72, 0.52], [0.1, 0.52, 0.72, 0.52], [0.52, 0.52, 0.92, 1]],
  S: [[0.9, 0.16, 0.68, 0], [0.68, 0, 0.28, 0], [0.28, 0, 0.1, 0.2], [0.1, 0.2, 0.25, 0.45], [0.25, 0.45, 0.75, 0.55], [0.75, 0.55, 0.92, 0.78], [0.92, 0.78, 0.72, 1], [0.72, 1, 0.26, 1], [0.26, 1, 0.08, 0.84]],
  T: [[0.04, 0, 0.96, 0], [0.5, 0, 0.5, 1]],
  U: [[0.1, 0, 0.1, 0.78], [0.1, 0.78, 0.32, 1], [0.32, 1, 0.68, 1], [0.68, 1, 0.9, 0.78], [0.9, 0.78, 0.9, 0]],
  V: [[0.06, 0, 0.5, 1], [0.5, 1, 0.94, 0]],
  W: [[0.04, 0, 0.24, 1], [0.24, 1, 0.5, 0.42], [0.5, 0.42, 0.76, 1], [0.76, 1, 0.96, 0]],
  X: [[0.08, 0, 0.92, 1], [0.92, 0, 0.08, 1]],
  Y: [[0.08, 0, 0.5, 0.48], [0.92, 0, 0.5, 0.48], [0.5, 0.48, 0.5, 1]],
  Z: [[0.08, 0, 0.92, 0], [0.92, 0, 0.08, 1], [0.08, 1, 0.92, 1]],
  '0': [[0.28, 0, 0.72, 0], [0.72, 0, 0.9, 0.2], [0.9, 0.2, 0.9, 0.8], [0.9, 0.8, 0.72, 1], [0.72, 1, 0.28, 1], [0.28, 1, 0.1, 0.8], [0.1, 0.8, 0.1, 0.2], [0.1, 0.2, 0.28, 0], [0.22, 0.76, 0.78, 0.24]],
  '1': [[0.24, 0.22, 0.54, 0], [0.54, 0, 0.54, 1], [0.2, 1, 0.84, 1]],
  '2': [[0.12, 0.22, 0.34, 0], [0.34, 0, 0.7, 0], [0.7, 0, 0.9, 0.22], [0.9, 0.22, 0.84, 0.45], [0.84, 0.45, 0.1, 1], [0.1, 1, 0.92, 1]],
  '3': [[0.14, 0.14, 0.36, 0], [0.36, 0, 0.72, 0], [0.72, 0, 0.9, 0.2], [0.9, 0.2, 0.7, 0.48], [0.38, 0.48, 0.7, 0.48], [0.7, 0.48, 0.92, 0.74], [0.92, 0.74, 0.72, 1], [0.72, 1, 0.32, 1], [0.32, 1, 0.12, 0.84]],
  '4': [[0.72, 1, 0.72, 0], [0.72, 0, 0.08, 0.66], [0.08, 0.66, 0.94, 0.66]],
  '5': [[0.88, 0, 0.16, 0], [0.16, 0, 0.14, 0.46], [0.14, 0.46, 0.66, 0.46], [0.66, 0.46, 0.9, 0.66], [0.9, 0.66, 0.9, 0.8], [0.9, 0.8, 0.68, 1], [0.68, 1, 0.26, 1], [0.26, 1, 0.1, 0.86]],
  '6': [[0.82, 0.12, 0.62, 0], [0.62, 0, 0.3, 0], [0.3, 0, 0.1, 0.26], [0.1, 0.26, 0.1, 0.78], [0.1, 0.78, 0.3, 1], [0.3, 1, 0.7, 1], [0.7, 1, 0.9, 0.78], [0.9, 0.78, 0.9, 0.62], [0.9, 0.62, 0.68, 0.46], [0.68, 0.46, 0.1, 0.46]],
  '7': [[0.1, 0, 0.92, 0], [0.92, 0, 0.36, 1]],
  '8': [[0.3, 0, 0.7, 0], [0.7, 0, 0.88, 0.2], [0.88, 0.2, 0.7, 0.48], [0.3, 0.48, 0.7, 0.48], [0.3, 0.48, 0.12, 0.2], [0.12, 0.2, 0.3, 0], [0.7, 0.48, 0.92, 0.74], [0.92, 0.74, 0.7, 1], [0.7, 1, 0.3, 1], [0.3, 1, 0.08, 0.74], [0.08, 0.74, 0.3, 0.48]],
  '9': [[0.9, 0.52, 0.3, 0.52], [0.3, 0.52, 0.1, 0.34], [0.1, 0.34, 0.1, 0.2], [0.1, 0.2, 0.32, 0], [0.32, 0, 0.7, 0], [0.7, 0, 0.9, 0.22], [0.9, 0.22, 0.9, 0.76], [0.9, 0.76, 0.68, 1], [0.68, 1, 0.24, 1]],
  '%': [[0.12, 0.96, 0.88, 0.04], [0.12, 0.12, 0.32, 0.12], [0.32, 0.12, 0.32, 0.32], [0.32, 0.32, 0.12, 0.32], [0.12, 0.32, 0.12, 0.12], [0.68, 0.68, 0.88, 0.68], [0.88, 0.68, 0.88, 0.88], [0.88, 0.88, 0.68, 0.88], [0.68, 0.88, 0.68, 0.68]],
  '-': [[0.16, 0.5, 0.84, 0.5]],
  '+': [[0.16, 0.5, 0.84, 0.5], [0.5, 0.18, 0.5, 0.82]],
  ':': [[0.48, 0.26, 0.52, 0.26], [0.48, 0.78, 0.52, 0.78]],
  '.': [[0.46, 0.92, 0.54, 0.92]],
  ',': [[0.52, 0.88, 0.38, 1.08]],
  '/': [[0.84, 0.04, 0.16, 0.96]],
  '(': [[0.68, 0, 0.36, 0.3], [0.36, 0.3, 0.36, 0.7], [0.36, 0.7, 0.68, 1]],
  ')': [[0.32, 0, 0.64, 0.3], [0.64, 0.3, 0.64, 0.7], [0.64, 0.7, 0.32, 1]],
  '?': [[0.16, 0.22, 0.36, 0], [0.36, 0, 0.7, 0], [0.7, 0, 0.88, 0.2], [0.88, 0.2, 0.52, 0.54], [0.52, 0.54, 0.52, 0.7], [0.5, 0.92, 0.54, 0.92]],
  '·': [[0.48, 0.5, 0.52, 0.5]],
  '|': [[0.5, 0, 0.5, 1]],
  '&': [[0.88, 0.96, 0.18, 0.34], [0.18, 0.34, 0.3, 0.06], [0.3, 0.06, 0.62, 0.06], [0.62, 0.06, 0.68, 0.28], [0.68, 0.28, 0.12, 0.68], [0.12, 0.68, 0.26, 0.98], [0.26, 0.98, 0.6, 0.96], [0.6, 0.96, 0.88, 0.56]],
  ' ': []
};

function normalizeForGlyphs(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[«»"“”]/g, '')
    .replace(/[—–]/g, '-')
    .replace(/¿/g, '')
    .replace(/¡/g, '')
    .toUpperCase();
}

function wrapUpper(text, maxChars, maxLines) {
  const words = normalizeForGlyphs(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        lines.push(rest.length > maxChars ? `${rest.slice(0, maxChars - 3)}...` : rest);
        return lines;
      }
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

function makeCanvas(width, height) {
  const data = new Uint8Array(width * height * 3);

  function blendPixel(x, y, rgb, alpha) {
    if (x < 0 || y < 0 || x >= width || y >= height || alpha <= 0) return;
    const idx = (y * width + x) * 3;
    if (alpha >= 0.999) {
      data[idx] = rgb[0];
      data[idx + 1] = rgb[1];
      data[idx + 2] = rgb[2];
      return;
    }
    const inv = 1 - alpha;
    data[idx] = Math.round(data[idx] * inv + rgb[0] * alpha);
    data[idx + 1] = Math.round(data[idx + 1] * inv + rgb[1] * alpha);
    data[idx + 2] = Math.round(data[idx + 2] * inv + rgb[2] * alpha);
  }

  function fillRect(x, y, w, h, rgb) {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(width, Math.ceil(x + w));
    const y1 = Math.min(height, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      let idx = (py * width + x0) * 3;
      for (let px = x0; px < x1; px++) {
        data[idx++] = rgb[0];
        data[idx++] = rgb[1];
        data[idx++] = rgb[2];
      }
    }
  }

  function strokeRect(x, y, w, h, thickness, rgb) {
    fillRect(x, y, w, thickness, rgb);
    fillRect(x, y + h - thickness, w, thickness, rgb);
    fillRect(x, y, thickness, h, rgb);
    fillRect(x + w - thickness, y, thickness, h, rgb);
  }

  function drawSegment(x1, y1, x2, y2, radius, rgb) {
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - radius - 1));
    const maxX = Math.min(width - 1, Math.ceil(Math.max(x1, x2) + radius + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - radius - 1));
    const maxY = Math.min(height - 1, Math.ceil(Math.max(y1, y2) + radius + 1));
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        let t = 0;
        if (lenSq > 0.0001) {
          t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
        }
        const cx = x1 + t * dx;
        const cy = y1 + t * dy;
        const dist = Math.hypot(px - cx, py - cy);
        const alpha = Math.max(0, Math.min(1, radius + 0.65 - dist));
        if (alpha > 0) blendPixel(px, py, rgb, alpha);
      }
    }
  }

  function drawText(text, x, y, size, rgb, { weight = 0.13, tracking = 0.28, align = 'left' } = {}) {
    const str = normalizeForGlyphs(text);
    const charW = size * 0.62;
    const step = charW + size * tracking;
    const totalW = Math.max(0, str.length * step - size * tracking);
    let cursorX = align === 'right' ? x - totalW : align === 'center' ? x - totalW / 2 : x;
    const radius = Math.max(0.95, size * weight * 0.52);

    for (const ch of str) {
      const segs = GLYPHS[ch];
      if (segs) {
        for (const [ax, ay, bx, by] of segs) {
          drawSegment(
            cursorX + ax * charW,
            y + ay * size,
            cursorX + bx * charW,
            y + by * size,
            radius,
            rgb
          );
        }
      }
      cursorX += step;
    }
    return totalW;
  }

  return { data, width, height, fillRect, strokeRect, drawText };
}

// CRC32 para chunks PNG
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, payload) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(payload.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, payload])), 0);
  return Buffer.concat([lenBuf, typeBuf, payload, crcBuf]);
}

function encodePngRgb(width, height, rgbData) {
  const stride = width * 3;
  // Filtro PNG tipo 1 (Sub) para alta compresión de fondos planos
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * (stride + 1);
    const srcOff = y * stride;
    raw[rowOff] = 1; // Sub filter
    for (let x = 0; x < stride; x++) {
      const cur = rgbData[srcOff + x];
      const left = x >= 3 ? rgbData[srcOff + x - 3] : 0;
      raw[rowOff + 1 + x] = (cur - left) & 0xff;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB color type
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

export function renderOgPngBuffer({
  id = 'ARCHIVO',
  title = 'ARCHIVO VEREDICTO',
  subtitle = 'EVIDENCIA DOCUMENTAL VS. HYPE VIRAL',
  category = 'HEMEROTECA PUBLICA',
  status = 'abierto',
  evidenceScore = 50,
  communityPercent = 50,
  totalVotes = 0,
  originYear = 2026
}) {
  const W = 1200;
  const H = 630;
  const c = makeCanvas(W, H);

  const PAPER = [243, 238, 226];
  const SURFACE = [250, 247, 240];
  const WHITE = [255, 255, 255];
  const INK = [18, 17, 16];
  const MUTED = [105, 98, 87];
  const TRACK = [232, 225, 210];
  const VERMILION = [217, 56, 30];
  const GREEN = [15, 122, 74];
  const ORANGE = [217, 91, 22];

  const st = STATUS_STYLE[status] || STATUS_STYLE.abierto;
  const gap = communityPercent - evidenceScore;

  // Fondo papel + sombra de tinta + tarjeta editorial
  c.fillRect(0, 0, W, H, PAPER);
  c.fillRect(42, 42, W - 72, H - 72, INK);
  c.fillRect(32, 32, W - 72, H - 72, SURFACE);
  c.strokeRect(32, 32, W - 72, H - 72, 3, INK);

  // Barra superior negra + bloque bermellón
  c.fillRect(32, 32, W - 72, 58, INK);
  c.fillRect(32, 32, 286, 58, VERMILION);
  c.drawText('ARCHIVO VEREDICTO', 52, 51, 18, WHITE, { weight: 0.16, tracking: 0.22 });
  c.drawText(`${id} · ${category}`, 338, 52, 16, SURFACE, { weight: 0.14, tracking: 0.2 });

  // Sello de estado a la derecha
  const stampText = st.label;
  const stampW = Math.min(460, stampText.length * 14.5 + 36);
  const stampX = W - 66 - stampW;
  c.fillRect(stampX, 114, stampW, 42, st.bg);
  c.strokeRect(stampX, 114, stampW, 42, 3, st.fg);
  c.drawText(stampText, stampX + stampW / 2, 127, 15, st.fg, {
    weight: 0.16,
    tracking: 0.2,
    align: 'center'
  });

  // Titular (hasta 2 líneas, ajustado al espacio libre a la izquierda del sello)
  const availTitleW = Math.max(460, stampX - 66 - 28);
  const titleCharStep = 34 * (0.62 + 0.22);
  const maxTitleChars = Math.max(18, Math.floor(availTitleW / titleCharStep));
  const titleLines = wrapUpper(title, maxTitleChars, 2);
  let y = 118;
  for (const line of titleLines) {
    c.drawText(line, 66, y, 34, INK, { weight: 0.15, tracking: 0.22 });
    y += 46;
  }

  // Subtítulo (hasta 2 líneas)
  const subLines = wrapUpper(subtitle, 62, 2);
  y = Math.max(y + 12, 224);
  for (const line of subLines) {
    c.drawText(line, 66, y, 16, MUTED, { weight: 0.12, tracking: 0.22 });
    y += 26;
  }

  // Dos cajas duelo (Evidencia vs. Comunidad)
  const boxY = 316;
  const boxH = 194;
  const boxW = Math.floor((W - 132 - 24) / 2);

  // Caja 1: Evidencia
  c.fillRect(66, boxY, boxW, boxH, WHITE);
  c.strokeRect(66, boxY, boxW, boxH, 3, INK);
  c.drawText('INDICE DE EVIDENCIA DOCUMENTAL', 90, boxY + 24, 15, MUTED, { weight: 0.14, tracking: 0.2 });
  c.drawText(`${evidenceScore}%`, 90, boxY + 62, 66, GREEN, { weight: 0.16, tracking: 0.22 });
  c.fillRect(90, boxY + 150, boxW - 48, 16, TRACK);
  c.fillRect(90, boxY + 150, Math.round(((boxW - 48) * Math.max(0, Math.min(100, evidenceScore))) / 100), 16, GREEN);

  // Caja 2: Comunidad
  const box2X = 66 + boxW + 24;
  c.fillRect(box2X, boxY, boxW, boxH, WHITE);
  c.strokeRect(box2X, boxY, boxW, boxH, 3, INK);
  const commTitle = totalVotes > 0 ? `TERMOMETRO COMUNIDAD (${totalVotes})` : 'TERMOMETRO COMUNITARIO';
  c.drawText(commTitle, box2X + 24, boxY + 24, 15, MUTED, { weight: 0.14, tracking: 0.2 });
  c.drawText(`${communityPercent}%`, box2X + 24, boxY + 62, 66, ORANGE, { weight: 0.16, tracking: 0.22 });
  c.fillRect(box2X + 24, boxY + 150, boxW - 48, 16, TRACK);
  c.fillRect(box2X + 24, boxY + 150, Math.round(((boxW - 48) * Math.max(0, Math.min(100, communityPercent))) / 100), 16, ORANGE);

  // Pie de tarjeta
  const gapStr = gap > 0 ? `BRECHA HYPE: +${gap} PTS` : `BRECHA: ${gap} PTS`;
  c.drawText(`${gapStr} · ORIGEN ${originYear}`, 66, 542, 16, VERMILION, { weight: 0.16, tracking: 0.2 });
  c.drawText('REAL O HUMO? · ARCHIVO-VEREDICTO.VERCEL.APP', W - 66, 542, 15, INK, {
    weight: 0.15,
    tracking: 0.2,
    align: 'right'
  });

  return encodePngRgb(W, H, c.data);
}

function escapeXml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function renderOgSvg({
  id = 'ARCHIVO',
  title = 'Archivo Veredicto',
  subtitle = 'Evidencia documental vs. Hype viral',
  category = 'Hemeroteca pública',
  status = 'abierto',
  evidenceScore = 50,
  communityPercent = 50,
  totalVotes = 0,
  originYear = 2026
}) {
  const st = STATUS_STYLE[status] || STATUS_STYLE.abierto;
  const gap = communityPercent - evidenceScore;
  const gapLabel = gap > 0 ? `BRECHA HYPE: +${gap} PTS` : `BRECHA: ${gap} PTS`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f3eee2"/>
  <rect x="42" y="42" width="1128" height="558" fill="#121110"/>
  <rect x="32" y="32" width="1128" height="558" fill="#faf7f0" stroke="#121110" stroke-width="3"/>
  <rect x="32" y="32" width="1128" height="58" fill="#121110"/>
  <rect x="32" y="32" width="276" height="58" fill="#d9381e"/>
  <text x="54" y="68" fill="#ffffff" font-family="monospace" font-size="20" font-weight="700">ARCHIVO VEREDICTO</text>
  <text x="330" y="68" fill="#f4efe4" font-family="monospace" font-size="18" font-weight="600">${escapeXml(id)} · ${escapeXml(category.toUpperCase())}</text>

  <rect x="770" y="114" width="360" height="42" fill="${st.hexBg}" stroke="${st.hexFg}" stroke-width="2.5"/>
  <text x="950" y="141" text-anchor="middle" fill="${st.hexFg}" font-family="monospace" font-size="16" font-weight="700">${escapeXml(st.label)}</text>

  <text x="66" y="152" fill="#121110" font-family="Georgia, serif" font-size="40" font-weight="700">${escapeXml(title.slice(0, 36))}</text>
  <text x="66" y="206" fill="#3f3b35" font-family="sans-serif" font-size="22">${escapeXml(subtitle.slice(0, 82))}</text>

  <rect x="66" y="316" width="522" height="194" fill="#ffffff" stroke="#121110" stroke-width="2.5"/>
  <text x="90" y="352" fill="#696257" font-family="monospace" font-size="16" font-weight="700">ÍNDICE DE EVIDENCIA DOCUMENTAL</text>
  <text x="90" y="438" fill="#0f7a4a" font-family="monospace" font-size="72" font-weight="700">${evidenceScore}%</text>
  <rect x="90" y="466" width="474" height="16" fill="#e8e1d2"/>
  <rect x="90" y="466" width="${Math.round((474 * evidenceScore) / 100)}" height="16" fill="#0f7a4a"/>

  <rect x="612" y="316" width="522" height="194" fill="#ffffff" stroke="#121110" stroke-width="2.5"/>
  <text x="636" y="352" fill="#696257" font-family="monospace" font-size="16" font-weight="700">TERMÓMETRO COMUNITARIO (${totalVotes})</text>
  <text x="636" y="438" fill="#d95b16" font-family="monospace" font-size="72" font-weight="700">${communityPercent}%</text>
  <rect x="636" y="466" width="474" height="16" fill="#e8e1d2"/>
  <rect x="636" y="466" width="${Math.round((474 * communityPercent) / 100)}" height="16" fill="#d95b16"/>

  <text x="66" y="556" fill="#d9381e" font-family="monospace" font-size="18" font-weight="700">${escapeXml(gapLabel)} · ORIGEN ${escapeXml(String(originYear))}</text>
  <text x="1134" y="556" text-anchor="end" fill="#121110" font-family="monospace" font-size="17" font-weight="700">¿REAL O HUMO? · ARCHIVO-VEREDICTO.VERCEL.APP</text>
</svg>`;
}
