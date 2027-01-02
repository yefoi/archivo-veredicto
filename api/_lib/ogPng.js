/**
 * Generador nativo de imágenes Open Graph (1200x630 PNG y SVG) sin dependencias npm.
 * Utiliza rasterización vectorial suavizada (cápsulas anti-aliased) + zlib PNG.
 */

import zlib from 'node:zlib';

const STATUS_STYLE = {
  confirmada: { label: 'CONFIRMADA DOCUMENTALMENTE', fg: [34, 197, 94], bg: [14, 42, 24], hexFg: '#22c55e', hexBg: '#0e2a18' },
  parcial: { label: 'PARCIALMENTE CIERTA', fg: [254, 167, 54], bg: [46, 30, 10], hexFg: '#fea736', hexBg: '#2e1e0a' },
  abierto: { label: 'EXPEDIENTE ABIERTO', fg: [56, 189, 248], bg: [10, 34, 48], hexFg: '#38bdf8', hexBg: '#0a2230' },
  en_curso: { label: 'PREDICCION EN CURSO', fg: [255, 90, 31], bg: [48, 17, 9], hexFg: '#ff5a1f', hexBg: '#301109' },
  desmentida: { label: 'DESMENTIDA / LARP', fg: [239, 68, 68], bg: [46, 13, 13], hexFg: '#ef4444', hexBg: '#2e0d0d' }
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
  '=': [[0.16, 0.36, 0.84, 0.36], [0.16, 0.66, 0.84, 0.66]],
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

const STATUS_LABELS_I18N = {
  es: {
    confirmada: 'CONFIRMADA DOCUMENTALMENTE',
    parcial: 'PARCIALMENTE CIERTA',
    abierto: 'EXPEDIENTE ABIERTO',
    en_curso: 'PREDICCION EN CURSO',
    desmentida: 'DESMENTIDA / LARP',
    evLabel: 'INDICE DE EVIDENCIA DOCUMENTAL',
    commLabel: 'TERMOMETRO COMUNIDAD',
    buzzLabel: 'RUIDO VIRAL EN REDES',
    commZero: 'SIN QUORUM COMUNITARIO',
    gapHype: 'BRECHA HYPE',
    gapBase: 'BRECHA',
    voteCta: 'VOTA REAL O HUMO EN VIVO',
    origin: 'ORIGEN'
  },
  en: {
    confirmada: 'DOCUMENT-CONFIRMED',
    parcial: 'PARTIALLY TRUE',
    abierto: 'OPEN CASE',
    en_curso: 'LIVE PREDICTION',
    desmentida: 'DEBUNKED / LARP',
    evLabel: 'DOCUMENTARY EVIDENCE INDEX',
    commLabel: 'COMMUNITY THERMOMETER',
    buzzLabel: 'INTERNET VIRAL BUZZ',
    commZero: 'NEEDS VOTE QUORUM',
    gapHype: 'HYPE GAP',
    gapBase: 'GAP',
    voteCta: 'VOTE REAL OR SMOKE LIVE',
    origin: 'ORIGIN'
  },
  pt: {
    confirmada: 'CONFIRMADA DOCUMENTALMENTE',
    parcial: 'PARCIALMENTE VERDADEIRA',
    abierto: 'CASO EM ABERTO',
    en_curso: 'PREVISAO EM CURSO',
    desmentida: 'DESMENTIDA / LARP',
    evLabel: 'INDICE DE EVIDENCIA DOCUMENTAL',
    commLabel: 'TERMOMETRO COMUNITARIO',
    buzzLabel: 'RUIDO VIRAL NAS REDES',
    commZero: 'SEM QUORUM COMUNITARIO',
    gapHype: 'BRECHA HYPE',
    gapBase: 'BRECHA',
    voteCta: 'VOTE REAL OU FUMACA AO VIVO',
    origin: 'ORIGEM'
  },
  fr: {
    confirmada: 'CONFIRMEE PAR DOCUMENTS',
    parcial: 'PARTIELLEMENT VRAIE',
    abierto: 'DOSSIER OUVERT',
    en_curso: 'PREDICTION EN COURS',
    desmentida: 'DEMENTIE / LARP',
    evLabel: 'INDICE DE PREUVE DOCUMENTAIRE',
    commLabel: 'THERMOMETRE COMMUNAUTE',
    buzzLabel: 'BRUIT VIRAL EN LIGNE',
    commZero: 'QUORUM NON ATTEINT',
    gapHype: 'ECART HYPE',
    gapBase: 'ECART',
    voteCta: 'VOTEZ VRAI OU VENT EN DIRECT',
    origin: 'ORIGINE'
  },
  de: {
    confirmada: 'DOKUMENTARISCH BESTATIGT',
    parcial: 'TEILWEISE WAHR',
    abierto: 'OFFENE AKTE',
    en_curso: 'LAUFENDE PROGNOSE',
    desmentida: 'WIDERLEGT / LARP',
    evLabel: 'DOKUMENTARISCHER EVIDENZ-INDEX',
    commLabel: 'COMMUNITY-THERMOMETER',
    buzzLabel: 'VIRALES NETZ-RAUSCHEN',
    commZero: 'KEIN QUORUM ERREICHT',
    gapHype: 'HYPE-LUCKE',
    gapBase: 'LUCKE',
    voteCta: 'JETZT LIVE ABSTIMMEN',
    origin: 'HERKUNFT'
  }
};

export function renderOgPngBuffer({
  isHome = false,
  id = 'RADAR',
  title = 'TINFOILRADAR',
  subtitle = 'EVIDENCIA DOCUMENTAL VS. HYPE VIRAL',
  category = 'RADAR PUBLICO',
  status = 'abierto',
  sigilCode = 'TERMINAL//TR',
  evidenceScore = 50,
  communityPercent = null,
  viralBuzz = null,
  totalVotes = 0,
  originYear = 2027,
  customStamp = null,
  leftLabel = null,
  leftValue = null,
  leftBarPct = null,
  rightLabel = null,
  rightValue = null,
  rightBarPct = null,
  footerLeft = null,
  footerRight = null,
  lang = 'es'
}) {
  const W = 1200;
  const H = 630;
  const c = makeCanvas(W, H);

  const PITCH = [6, 19, 32];
  const SURFACE = [10, 26, 43];
  const CARD = [15, 36, 57];
  const WHITE = [234, 241, 248];
  const MUTED = [142, 166, 190];
  const BORDER = [30, 56, 82];
  const TRACK = [21, 46, 71];
  const ORANGE = [254, 167, 54];
  const SIGNAL = [255, 107, 43];
  const BLACK = [6, 19, 32];

  const st = STATUS_STYLE[status] || STATUS_STYLE.abierto;
  const L = STATUS_LABELS_I18N[lang] || STATUS_LABELS_I18N.es;
  const hasComm = typeof communityPercent === 'number' && Number.isFinite(communityPercent) && totalVotes >= 10;
  const hasBuzz = typeof viralBuzz === 'number' && Number.isFinite(viralBuzz);
  const hypeVal = hasComm ? communityPercent : hasBuzz ? viralBuzz : null;
  const gap = hypeVal !== null ? hypeVal - evidenceScore : 0;

  // Fondo terminal negro carbón + marco naranja señal
  c.fillRect(0, 0, W, H, PITCH);
  c.fillRect(28, 28, W - 56, H - 56, SURFACE);
  c.strokeRect(28, 28, W - 56, H - 56, 3, ORANGE);

  // Barra superior estilo CryptoPanic (bloque naranja + sigilo)
  c.fillRect(28, 28, W - 56, 56, CARD);
  c.fillRect(28, 28, 232, 56, ORANGE);
  c.drawText('TINFOILRADAR', 48, 47, 18, BLACK, { weight: 0.17, tracking: 0.22 });
  c.drawText(`${id} · ${sigilCode} · ${category}`, 280, 48, 15, ORANGE, { weight: 0.14, tracking: 0.2 });

  // Sello de estado a la derecha
  const stampText = customStamp || L[status] || st.label;
  const stampW = Math.min(460, stampText.length * 14.5 + 36);
  const stampX = W - 62 - stampW;
  c.fillRect(stampX, 110, stampW, 42, st.bg);
  c.strokeRect(stampX, 110, stampW, 42, 2.5, st.fg);
  c.drawText(stampText, stampX + stampW / 2, 123, 15, st.fg, {
    weight: 0.16,
    tracking: 0.2,
    align: 'center'
  });

  // Titular en naranja fósforo (ajustado a la izquierda del sello)
  const availTitleW = Math.max(460, stampX - 62 - 28);
  const titleCharStep = 34 * (0.62 + 0.22);
  const maxTitleChars = Math.max(18, Math.floor(availTitleW / titleCharStep));
  const titleLines = wrapUpper(title, maxTitleChars, 2);
  let y = 114;
  for (const line of titleLines) {
    c.drawText(line, 62, y, 34, ORANGE, { weight: 0.16, tracking: 0.22 });
    y += 46;
  }

  // Subtítulo en blanco-plata de alta legibilidad
  const subLines = wrapUpper(subtitle, 62, 2);
  y = Math.max(y + 12, 220);
  for (const line of subLines) {
    c.drawText(line, 62, y, 16, WHITE, { weight: 0.12, tracking: 0.22 });
    y += 26;
  }

  // Dos cajas duelo (Evidencia vs. Comunidad)
  const boxY = 312;
  const boxH = 194;
  const boxW = Math.floor((W - 124 - 24) / 2);

  c.fillRect(62, boxY, boxW, boxH, CARD);
  c.strokeRect(62, boxY, boxW, boxH, 2, BORDER);
  const box1Title = leftLabel || L.evLabel;
  const box1Val = leftValue || `${evidenceScore}/100`;
  const box1Pct = typeof leftBarPct === 'number' ? leftBarPct : evidenceScore;
  c.drawText(box1Title, 86, boxY + 24, 15, MUTED, { weight: 0.14, tracking: 0.2 });
  c.drawText(box1Val, 86, boxY + 62, 60, ORANGE, { weight: 0.16, tracking: 0.22 });
  c.fillRect(86, boxY + 150, boxW - 48, 16, TRACK);
  c.fillRect(86, boxY + 150, Math.round(((boxW - 48) * Math.max(0, Math.min(100, box1Pct))) / 100), 16, ORANGE);

  const box2X = 62 + boxW + 24;
  c.fillRect(box2X, boxY, boxW, boxH, CARD);
  c.strokeRect(box2X, boxY, boxW, boxH, 2, BORDER);
  const commTitle = rightLabel
    ? rightLabel
    : hasComm
    ? `${L.commLabel} (${totalVotes})`
    : hasBuzz
    ? `${L.buzzLabel} (${totalVotes}/10)`
    : L.commZero;
  const box2Val = rightValue ? rightValue : hasComm ? `${communityPercent}%` : hasBuzz ? `${viralBuzz}/100` : '--%';
  const box2Pct = typeof rightBarPct === 'number' ? rightBarPct : hypeVal;
  c.drawText(commTitle, box2X + 24, boxY + 24, 15, MUTED, { weight: 0.14, tracking: 0.2 });
  c.drawText(box2Val, box2X + 24, boxY + 62, 60, SIGNAL, { weight: 0.16, tracking: 0.22 });
  c.fillRect(box2X + 24, boxY + 150, boxW - 48, 16, TRACK);
  if (box2Pct !== null) {
    c.fillRect(box2X + 24, boxY + 150, Math.round(((boxW - 48) * Math.max(0, Math.min(100, box2Pct))) / 100), 16, SIGNAL);
  }

  // Pie de tarjeta
  const gapStr = hypeVal !== null ? (gap > 0 ? `${L.gapHype}: +${gap} PTS` : `${L.gapBase}: ${gap} PTS`) : L.voteCta;
  const leftFoot = footerLeft || `${gapStr} · ${L.origin} ${originYear}`;
  const rightFoot = footerRight || (isHome ? 'TINFOILRADAR.VERCEL.APP' : `TINFOILRADAR · /EXPEDIENTE/${id}`);
  c.drawText(leftFoot, 62, 540, 15, SIGNAL, { weight: 0.16, tracking: 0.2 });
  c.drawText(rightFoot, W - 62, 540, 14, WHITE, {
    weight: 0.14,
    tracking: 0.18,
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
  id = 'RADAR',
  title = 'TinfoilRadar',
  subtitle = 'Evidencia documental vs. Hype viral',
  category = 'Archivo público',
  status = 'abierto',
  evidenceScore = 50,
  communityPercent = null,
  viralBuzz = null,
  totalVotes = 0,
  originYear = 2027,
  lang = 'es'
}) {
  const st = STATUS_STYLE[status] || STATUS_STYLE.abierto;
  const L = STATUS_LABELS_I18N[lang] || STATUS_LABELS_I18N.es;
  const hasComm = typeof communityPercent === 'number' && Number.isFinite(communityPercent) && totalVotes >= 10;
  const hasBuzz = typeof viralBuzz === 'number' && Number.isFinite(viralBuzz);
  const hypeVal = hasComm ? communityPercent : hasBuzz ? viralBuzz : null;
  const gap = hypeVal !== null ? hypeVal - evidenceScore : 0;
  const gapLabel = hasComm ? (gap > 0 ? `${L.gapHype}: +${gap} PTS` : `${L.gapBase}: ${gap} PTS`) : L.voteCta;
  const commDisplay = hasComm ? `${communityPercent}%` : '--%';
  const commBarW = hasComm ? Math.round((474 * communityPercent) / 100) : 0;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f3eee2"/>
  <rect x="42" y="42" width="1128" height="558" fill="#121110"/>
  <rect x="32" y="32" width="1128" height="558" fill="#faf7f0" stroke="#121110" stroke-width="3"/>
  <rect x="32" y="32" width="1128" height="58" fill="#121110"/>
  <rect x="32" y="32" width="276" height="58" fill="#d9381e"/>
  <text x="54" y="68" fill="#ffffff" font-family="monospace" font-size="20" font-weight="700">TINFOILRADAR</text>
  <text x="330" y="68" fill="#f4efe4" font-family="monospace" font-size="18" font-weight="600">${escapeXml(id)} · ${escapeXml(category.toUpperCase())}</text>

  <rect x="770" y="114" width="360" height="42" fill="${st.hexBg}" stroke="${st.hexFg}" stroke-width="2.5"/>
  <text x="950" y="141" text-anchor="middle" fill="${st.hexFg}" font-family="monospace" font-size="16" font-weight="700">${escapeXml(L[status] || st.label)}</text>

  <text x="66" y="152" fill="#121110" font-family="Georgia, serif" font-size="40" font-weight="700">${escapeXml(title.slice(0, 36))}</text>
  <text x="66" y="206" fill="#3f3b35" font-family="sans-serif" font-size="22">${escapeXml(subtitle.slice(0, 82))}</text>

  <rect x="66" y="316" width="522" height="194" fill="#ffffff" stroke="#121110" stroke-width="2.5"/>
  <text x="90" y="352" fill="#696257" font-family="monospace" font-size="16" font-weight="700">${escapeXml(L.evLabel)}</text>
  <text x="90" y="438" fill="#0f7a4a" font-family="monospace" font-size="68" font-weight="700">${evidenceScore}/100</text>
  <rect x="90" y="466" width="474" height="16" fill="#e8e1d2"/>
  <rect x="90" y="466" width="${Math.round((474 * evidenceScore) / 100)}" height="16" fill="#0f7a4a"/>

  <rect x="612" y="316" width="522" height="194" fill="#ffffff" stroke="#121110" stroke-width="2.5"/>
  <text x="636" y="352" fill="#696257" font-family="monospace" font-size="16" font-weight="700">${escapeXml(hasComm ? `${L.commLabel} (${totalVotes})` : L.commZero)}</text>
  <text x="636" y="438" fill="#d95b16" font-family="monospace" font-size="72" font-weight="700">${commDisplay}</text>
  <rect x="636" y="466" width="474" height="16" fill="#e8e1d2"/>
  <rect x="636" y="466" width="${commBarW}" height="16" fill="#d95b16"/>

  <text x="66" y="556" fill="#d9381e" font-family="monospace" font-size="18" font-weight="700">${escapeXml(gapLabel)} · ${escapeXml(L.origin)} ${escapeXml(String(originYear))}</text>
  <text x="1134" y="556" text-anchor="end" fill="#121110" font-family="monospace" font-size="17" font-weight="700">TINFOILRADAR</text>
</svg>`;
}
