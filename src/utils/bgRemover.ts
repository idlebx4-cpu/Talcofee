const ALLOWED_UPLOAD_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

export function validateProductImageFile(file: File): boolean {
  return ALLOWED_UPLOAD_MIME.has(file.type.toLowerCase());
}

export function isSafeProductImageUrl(src?: string): boolean {
  if (!src) return false;
  const trimmed = src.trim();
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  if (/^\/assets\/[A-Za-z0-9_./-]+$/.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function prepareOriginalProductImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!validateProductImageFile(file)) {
      reject(new Error('صيغة الصورة غير مدعومة (يرجى اختيار PNG أو JPG أو WebP)'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('تعذر تحميل الصورة'));
      img.onload = () => {
        const scale = Math.min(1, 800 / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر تهيئة معالج الصور'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function perceptualDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db) / 3;
}

/**
 * Edge-connected studio background removal:
 * 1. Samples perimeter pixels into dominant background tones.
 * 2. Runs a border-seeded BFS flood-fill so interior white highlights/foam stay untouched.
 * 3. Feathers boundary alpha & trims excess empty margins so the product floats cleanly.
 */
export function removeImageBackground(
  dataUrl: string,
  tolerance = 38
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!isSafeProductImageUrl(dataUrl)) {
      reject(new Error('رابط الصورة غير صالح'));
      return;
    }

    const img = new Image();
    img.onerror = () => reject(new Error('تعذر معالجة الصورة'));
    img.onload = () => {
      const scale = Math.min(1, 800 / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Sample border ring to check existing transparency & build perimeter palette
      let borderTotal = 0;
      let borderTransparent = 0;
      const samples: Array<[number, number, number]> = [];
      const inset = Math.min(2, Math.floor(Math.min(w, h) / 10));

      const samplePx = (x: number, y: number) => {
        const idx = (y * w + x) * 4;
        borderTotal++;
        if (data[idx + 3] < 40) {
          borderTransparent++;
          return;
        }
        samples.push([data[idx], data[idx + 1], data[idx + 2]]);
      };

      const stepX = Math.max(1, Math.floor(w / 90));
      const stepY = Math.max(1, Math.floor(h / 90));
      for (let x = 0; x < w; x += stepX) {
        samplePx(x, inset);
        samplePx(x, Math.max(0, h - 1 - inset));
      }
      for (let y = 0; y < h; y += stepY) {
        samplePx(inset, y);
        samplePx(Math.max(0, w - 1 - inset), y);
      }

      // Already transparent cutout
      if (borderTotal > 0 && borderTransparent / borderTotal > 0.82) {
        resolve(dataUrl);
        return;
      }

      if (!samples.length) {
        resolve(dataUrl);
        return;
      }

      // Cluster perimeter samples into up to 4 representative background colors
      const clusters: Array<{ r: number; g: number; b: number; count: number }> = [];
      for (const [sr, sg, sb] of samples) {
        let matched = false;
        for (const cl of clusters) {
          if (perceptualDist(sr, sg, sb, cl.r, cl.g, cl.b) < 22) {
            cl.r = (cl.r * cl.count + sr) / (cl.count + 1);
            cl.g = (cl.g * cl.count + sg) / (cl.count + 1);
            cl.b = (cl.b * cl.count + sb) / (cl.count + 1);
            cl.count += 1;
            matched = true;
            break;
          }
        }
        if (!matched && clusters.length < 6) {
          clusters.push({ r: sr, g: sg, b: sb, count: 1 });
        }
      }
      clusters.sort((a, b) => b.count - a.count);
      const topPalette = clusters.slice(0, 3);

      const distToBgPalette = (r: number, g: number, b: number) => {
        let best = Infinity;
        for (const p of topPalette) {
          const d = perceptualDist(r, g, b, p.r, p.g, p.b);
          if (d < best) best = d;
        }
        return best;
      };

      const total = w * h;
      const visited = new Uint8Array(total);
      const isBg = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;

      const trySeed = (x: number, y: number) => {
        const pIdx = y * w + x;
        if (visited[pIdx]) return;
        const off = pIdx * 4;
        const a = data[off + 3];
        const d = a < 40 ? 0 : distToBgPalette(data[off], data[off + 1], data[off + 2]);
        if (d <= tolerance * 1.15) {
          visited[pIdx] = 1;
          isBg[pIdx] = 1;
          queue[tail++] = pIdx;
        }
      };

      for (let x = 0; x < w; x++) {
        trySeed(x, 0);
        trySeed(x, h - 1);
      }
      for (let y = 1; y < h - 1; y++) {
        trySeed(0, y);
        trySeed(w - 1, y);
      }

      const dx = [1, -1, 0, 0, 1, -1, 1, -1];
      const dy = [0, 0, 1, -1, 1, -1, -1, 1];
      const localGradMax = Math.max(12, tolerance * 0.56);

      while (head < tail) {
        const curr = queue[head++];
        const cx = curr % w;
        const cy = (curr - cx) / w;
        const cOff = curr * 4;
        const cr = data[cOff];
        const cg = data[cOff + 1];
        const cb = data[cOff + 2];

        for (let k = 0; k < 8; k++) {
          const nx = cx + dx[k];
          const ny = cy + dy[k];
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (visited[nIdx]) continue;

          const nOff = nIdx * 4;
          const na = data[nOff + 3];
          if (na < 35) {
            visited[nIdx] = 1;
            isBg[nIdx] = 1;
            queue[tail++] = nIdx;
            continue;
          }

          const nr = data[nOff];
          const ng = data[nOff + 1];
          const nb = data[nOff + 2];
          const palD = distToBgPalette(nr, ng, nb);
          const stepD = perceptualDist(cr, cg, cb, nr, ng, nb);

          if (palD <= tolerance && stepD <= localGradMax) {
            visited[nIdx] = 1;
            isBg[nIdx] = 1;
            queue[tail++] = nIdx;
          }
        }
      }

      // Apply transparent background + 1.5px soft edge feathering
      const primaryBg = topPalette[0];
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const pIdx = y * w + x;
          const off = pIdx * 4;
          if (isBg[pIdx]) {
            data[off + 3] = 0;
            continue;
          }

          // Count background neighbors for soft anti-aliased edge
          let bgNeighbors = 0;
          for (let k = 0; k < 8; k++) {
            const nx = x + dx[k];
            const ny = y + dy[k];
            if (nx < 0 || nx >= w || ny < 0 || ny >= h || isBg[ny * w + nx]) {
              bgNeighbors++;
            }
          }

          if (bgNeighbors > 0) {
            const palD = distToBgPalette(data[off], data[off + 1], data[off + 2]);
            const softness = Math.min(1, palD / Math.max(tolerance * 1.35, 1));
            const alphaFactor = Math.max(0.28, 1 - (bgNeighbors / 8) * (1 - softness) * 0.72);
            data[off + 3] = Math.round(data[off + 3] * alphaFactor);

            // Subtle despill away from primary background color
            if (primaryBg && alphaFactor < 0.85) {
              const lift = (1 - alphaFactor) * 0.35;
              data[off] = Math.min(
                255,
                Math.max(0, Math.round((data[off] - primaryBg.r * lift) / (1 - lift)))
              );
              data[off + 1] = Math.min(
                255,
                Math.max(0, Math.round((data[off + 1] - primaryBg.g * lift) / (1 - lift)))
              );
              data[off + 2] = Math.min(
                255,
                Math.max(0, Math.round((data[off + 2] - primaryBg.b * lift) / (1 - lift)))
              );
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Trim empty transparent space with balanced 5% margin
      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX <= minX || maxY <= minY) {
        resolve(canvas.toDataURL('image/png'));
        return;
      }

      const cropW = maxX - minX + 1;
      const cropH = maxY - minY + 1;
      const pad = Math.round(Math.max(cropW, cropH) * 0.05);
      const out = document.createElement('canvas');
      out.width = cropW + pad * 2;
      out.height = cropH + pad * 2;
      const oCtx = out.getContext('2d');
      if (!oCtx) {
        resolve(canvas.toDataURL('image/png'));
        return;
      }
      oCtx.drawImage(canvas, minX, minY, cropW, cropH, pad, pad, cropW, cropH);
      resolve(out.toDataURL('image/png'));
    };

    img.src = dataUrl;
  });
}
