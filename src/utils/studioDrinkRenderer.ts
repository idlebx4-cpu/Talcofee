import { Product } from '../types/tal';

export const TAL_LOGO_ASSET =
  '/assets/aistudio/telegram-photo-0-5224179167392375508_5a3a15f8.jpeg';

export type StudioDrinkKind =
  | 'croissant'
  | 'cookie'
  | 'cold'
  | 'v60'
  | 'turkish'
  | 'espresso'
  | 'latteArt'
  | 'hotChoc'
  | 'karak'
  | 'hot';

export function getDrinkKind(p: Product): StudioDrinkKind {
  const s = `${p.n} ${p.d} ${p.e}`;
  if (/كرواسون|Croissants|🥐/i.test(s)) return 'croissant';
  if (/كوكيز|Cookies|🍪|🍰|كيك/i.test(s) || p.c === 'المخبوزات') return 'cookie';
  if (/هوت شوكليت|Hot Chocolate|🍫/i.test(s)) return 'hotChoc';
  if (/شاي كرك|Karak/i.test(s)) return 'karak';
  if (
    /آيس|بارد|موهيتو|كركديه|مانجو|باشن|ماتشا|سبانش|كولد|Iced|Mojito|Hibiscus|Matcha|Mango|Spanish|🧊|🍹|🥤|🍋/i.test(
      s
    )
  ) {
    return 'cold';
  }
  if (/V60/i.test(s)) return 'v60';
  if (/تركية|Turkish/i.test(s)) return 'turkish';
  if (/إسبريسو|كورتادو|Espresso|Cortado/i.test(s)) return 'espresso';
  if (/كابتشينو|لاتيه|فلات وايت|روما|Cappuccino|Latte|Flat white|Roma/i.test(s)) {
    return 'latteArt';
  }
  return 'hot';
}

// Transparent white & forest cutout extractor from the user's real logo JPEG
let logoWhitePromise: Promise<HTMLCanvasElement | null> | null = null;
let logoGreenPromise: Promise<HTMLCanvasElement | null> | null = null;

function loadCutoutLogo(targetColor: [number, number, number]): Promise<HTMLCanvasElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = 360;
        const h = 360;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        if (!ctx) return resolve(null);
        // Crop tighter to center logo region (approx 18%..82%)
        const sx = img.width * 0.16;
        const sy = img.height * 0.24;
        const sw = img.width * 0.68;
        const sh = img.height * 0.52;
        ctx.drawImage(img, sx, sy, sw, sh, 0, (h - h * 0.76) / 2, w, h * 0.76);
        const id = ctx.getImageData(0, 0, w, h);
        const d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          // Luminance above dark green background (#1f3b28 -> lum ~52)
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const alpha = Math.max(0, Math.min(255, ((lum - 70) / 145) * 255));
          d[i] = targetColor[0];
          d[i + 1] = targetColor[1];
          d[i + 2] = targetColor[2];
          d[i + 3] = Math.round(alpha);
        }
        ctx.putImageData(id, 0, 0);
        resolve(c);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = TAL_LOGO_ASSET;
  });
}

export function getWhiteLogoCanvas(): Promise<HTMLCanvasElement | null> {
  if (!logoWhitePromise) logoWhitePromise = loadCutoutLogo([250, 248, 245]);
  return logoWhitePromise;
}

export function getGreenLogoCanvas(): Promise<HTMLCanvasElement | null> {
  if (!logoGreenPromise) logoGreenPromise = loadCutoutLogo([31, 59, 40]);
  return logoGreenPromise;
}

// Subtle paper/stoneware texture noise pattern cached once
let grainPatternCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement {
  if (grainPatternCanvas) return grainPatternCanvas;
  const g = document.createElement('canvas');
  g.width = 96;
  g.height = 96;
  const ctx = g.getContext('2d')!;
  const img = ctx.createImageData(96, 96);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const v = Math.abs(n) > 0.5 ? 255 : 0;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 9;
  }
  ctx.putImageData(img, 0, 0);
  grainPatternCanvas = g;
  return g;
}

function drawContactShadow(ctx: CanvasRenderingContext2D, cx: number, y: number, rx: number, ry: number) {
  ctx.save();
  const grad = ctx.createRadialGradient(cx, y, rx * 0.15, cx, y, rx);
  grad.addColorStop(0, 'rgba(20, 24, 21, 0.32)');
  grad.addColorStop(0.55, 'rgba(20, 24, 21, 0.12)');
  grad.addColorStop(1, 'rgba(20, 24, 21, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stampLogo(
  ctx: CanvasRenderingContext2D,
  logo: HTMLCanvasElement | null,
  cx: number,
  cy: number,
  w: number,
  h: number,
  alpha = 0.94
) {
  if (logo) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  } else {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#faf8f5';
    ctx.textAlign = 'center';
    ctx.font = '800 32px Cairo, sans-serif';
    ctx.fillText('تل', cx, cy + 8);
    ctx.restore();
  }
}

function drawPorcelainSaucer(ctx: CanvasRenderingContext2D, cx: number, y: number, rx: number, ry: number) {
  ctx.save();
  // Bottom rim depth
  const baseGrad = ctx.createLinearGradient(cx - rx, y, cx + rx, y);
  baseGrad.addColorStop(0, '#cec7ba');
  baseGrad.addColorStop(0.35, '#f8f5ef');
  baseGrad.addColorStop(0.75, '#e8e2d6');
  baseGrad.addColorStop(1, '#bcb4a6');
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.ellipse(cx, y + 6, rx * 0.96, ry * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top glazed face
  const topGrad = ctx.createRadialGradient(cx - rx * 0.2, y - ry * 0.25, rx * 0.1, cx, y, rx);
  topGrad.addColorStop(0, '#ffffff');
  topGrad.addColorStop(0.68, '#f5f1e9');
  topGrad.addColorStop(1, '#ddd6c8');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Inner well shadow
  ctx.strokeStyle = 'rgba(130, 120, 106, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, y + 1, rx * 0.62, ry * 0.56, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Spoon resting neatly on right rim
  ctx.strokeStyle = '#c8bdab';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + rx * 0.45, y - 4);
  ctx.lineTo(cx + rx * 0.88, y - 16);
  ctx.stroke();
  ctx.fillStyle = '#ddd4c4';
  ctx.beginPath();
  ctx.ellipse(cx + rx * 0.44, y - 3, 10, 5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCeramicLatteCup(
  ctx: CanvasRenderingContext2D,
  logo: HTMLCanvasElement | null,
  cx: number,
  topY: number,
  isCaramel: boolean
) {
  drawContactShadow(ctx, cx, 466, 136, 22);
  drawPorcelainSaucer(ctx, cx, 434, 134, 30);

  // Cup Handle
  ctx.save();
  ctx.strokeStyle = '#193121';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 96, topY + 34);
  ctx.bezierCurveTo(cx + 148, topY + 32, cx + 146, topY + 112, cx + 86, topY + 116);
  ctx.stroke();
  // Handle specular rim
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 104, topY + 38);
  ctx.bezierCurveTo(cx + 140, topY + 38, cx + 140, topY + 94, cx + 102, topY + 108);
  ctx.stroke();
  ctx.restore();

  // Wide Bowl Body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 102, topY);
  ctx.bezierCurveTo(cx - 98, topY + 118, cx - 56, 436, cx, 436);
  ctx.bezierCurveTo(cx + 56, 436, cx + 98, topY + 118, cx + 102, topY);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(cx - 102, topY, cx + 102, topY);
  bodyGrad.addColorStop(0, '#2a4d36');
  bodyGrad.addColorStop(0.24, '#1f3b28');
  bodyGrad.addColorStop(0.75, '#172d1f');
  bodyGrad.addColorStop(1, '#0d1b12');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Soft studio highlight on left shoulder
  ctx.clip();
  const shine = ctx.createLinearGradient(cx - 95, topY, cx - 25, topY + 120);
  shine.addColorStop(0, 'rgba(255,255,255,0.18)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(cx - 105, topY, 90, 175);

  const pat = ctx.createPattern(getGrainCanvas(), 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(cx - 110, topY, 220, 180);
  }
  ctx.restore();

  // Porcelain Rim & Crema Surface
  ctx.save();
  ctx.fillStyle = '#faf6ee';
  ctx.beginPath();
  ctx.ellipse(cx, topY, 102, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  const cremaGrad = ctx.createRadialGradient(cx - 14, topY - 4, 12, cx, topY + 2, 95);
  cremaGrad.addColorStop(0, '#c67d3d');
  cremaGrad.addColorStop(0.62, '#914d1d');
  cremaGrad.addColorStop(0.92, '#5c2a0c');
  cremaGrad.addColorStop(1, '#3b1805');
  ctx.fillStyle = cremaGrad;
  ctx.beginPath();
  ctx.ellipse(cx, topY + 2, 93, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Organic Poured Micro-Foam Tulip Latte Art
  ctx.fillStyle = 'rgba(253, 248, 240, 0.92)';
  ctx.beginPath();
  ctx.moveTo(cx, topY + 19);
  ctx.bezierCurveTo(cx - 32, topY + 10, cx - 40, topY - 8, cx - 20, topY - 13);
  ctx.bezierCurveTo(cx - 8, topY - 15, cx - 2, topY - 6, cx, topY - 1);
  ctx.bezierCurveTo(cx + 2, topY - 6, cx + 8, topY - 15, cx + 20, topY - 13);
  ctx.bezierCurveTo(cx + 40, topY - 8, cx + 32, topY + 10, cx, topY + 19);
  ctx.fill();

  // Inner Crema Layer inside heart
  ctx.fillStyle = 'rgba(155, 89, 36, 0.55)';
  ctx.beginPath();
  ctx.moveTo(cx, topY + 10);
  ctx.bezierCurveTo(cx - 15, topY + 5, cx - 18, topY - 3, cx - 8, topY - 6);
  ctx.bezierCurveTo(cx - 2, topY - 7, cx, topY - 2, cx, topY - 2);
  ctx.bezierCurveTo(cx, topY - 2, cx + 2, topY - 7, cx + 8, topY - 6);
  ctx.bezierCurveTo(cx + 18, topY - 3, cx + 15, topY + 5, cx, topY + 10);
  ctx.fill();

  if (isCaramel) {
    ctx.strokeStyle = 'rgba(222, 142, 42, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 46, topY - 4);
    ctx.quadraticCurveTo(cx, topY - 10, cx + 46, topY - 4);
    ctx.moveTo(cx - 40, topY + 6);
    ctx.quadraticCurveTo(cx, topY + 13, cx + 40, topY + 6);
    ctx.stroke();
  }
  ctx.restore();

  // Stamp real Tal logo on front of cup
  stampLogo(ctx, logo, cx, topY + 94, 96, 96, 0.94);
}

function drawHotTakeawayCup(
  ctx: CanvasRenderingContext2D,
  logo: HTMLCanvasElement | null,
  cx: number,
  sleeveHex: string
) {
  drawContactShadow(ctx, cx, 476, 96, 16);

  // Tapered double-wall cup body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 94, 178);
  ctx.lineTo(cx + 94, 178);
  ctx.lineTo(cx + 68, 456);
  ctx.quadraticCurveTo(cx, 472, cx - 68, 456);
  ctx.closePath();

  const cupGrad = ctx.createLinearGradient(cx - 94, 178, cx + 94, 178);
  cupGrad.addColorStop(0, '#2a4d36');
  cupGrad.addColorStop(0.28, '#1f3b28');
  cupGrad.addColorStop(0.76, '#162c1e');
  cupGrad.addColorStop(1, '#0c1810');
  ctx.fillStyle = cupGrad;
  ctx.fill();
  ctx.clip();

  // Subtle ribbed kraft sleeve
  ctx.beginPath();
  ctx.moveTo(cx - 92, 248);
  ctx.lineTo(cx + 92, 248);
  ctx.lineTo(cx + 78, 392);
  ctx.quadraticCurveTo(cx, 404, cx - 78, 392);
  ctx.closePath();
  const slGrad = ctx.createLinearGradient(cx - 90, 250, cx + 90, 250);
  slGrad.addColorStop(0, sleeveHex);
  slGrad.addColorStop(0.35, sleeveHex);
  slGrad.addColorStop(1, '#120d09');
  ctx.fillStyle = slGrad;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Fine gold hairline borders
  ctx.strokeStyle = 'rgba(212, 180, 118, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 90, 249);
  ctx.lineTo(cx + 90, 249);
  ctx.moveTo(cx - 78, 392);
  ctx.quadraticCurveTo(cx, 404, cx + 78, 392);
  ctx.stroke();

  // Soft studio vertical light highlight
  const softbox = ctx.createLinearGradient(cx - 88, 178, cx - 32, 178);
  softbox.addColorStop(0, 'rgba(255,255,255,0.16)');
  softbox.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = softbox;
  ctx.fillRect(cx - 96, 178, 70, 300);

  const pat = ctx.createPattern(getGrainCanvas(), 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(cx - 100, 178, 200, 300);
  }
  ctx.restore();

  // Sculpted matte cream sipper lid
  ctx.save();
  const lidGrad = ctx.createLinearGradient(cx - 104, 140, cx + 104, 140);
  lidGrad.addColorStop(0, '#fefcf8');
  lidGrad.addColorStop(0.42, '#f1ece1');
  lidGrad.addColorStop(1, '#cfc7b7');
  ctx.fillStyle = lidGrad;
  // Upper crown
  ctx.beginPath();
  ctx.roundRect(cx - 88, 122, 176, 30, 12);
  ctx.fill();
  // Lower collar
  ctx.beginPath();
  ctx.roundRect(cx - 102, 148, 204, 34, 14);
  ctx.fill();
  // Subtle lid shadow line
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 98, 181);
  ctx.lineTo(cx + 98, 181);
  ctx.stroke();
  // Sip hole
  ctx.fillStyle = '#2d231a';
  ctx.beginPath();
  ctx.roundRect(cx - 56, 129, 22, 6, 3);
  ctx.fill();
  ctx.restore();

  stampLogo(ctx, logo, cx, 322, 114, 114, 0.95);
}

function drawIcedCrystalCup(
  ctx: CanvasRenderingContext2D,
  logo: HTMLCanvasElement | null,
  cx: number,
  product: Product
) {
  const txt = `${product.n} ${product.d}`;
  const isMatcha = /ماتشا|Matcha/i.test(txt);
  const isBerry = /كركديه|بلوبيري|Hibiscus/i.test(txt);
  const isMango = /مانجو|باشن|Mango|Passion/i.test(txt);
  const isMojito = /موهيتو|Mojito/i.test(txt);

  drawContactShadow(ctx, cx, 476, 94, 16);

  // Brass/steel straw behind dome top
  ctx.save();
  const stGrad = ctx.createLinearGradient(cx + 18, 42, cx + 32, 180);
  stGrad.addColorStop(0, '#d8be84');
  stGrad.addColorStop(0.5, '#b69458');
  stGrad.addColorStop(1, '#7c5f2f');
  ctx.strokeStyle = stGrad;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 34, 48);
  ctx.lineTo(cx + 12, 184);
  ctx.stroke();
  ctx.restore();

  // Clip cup interior
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 94, 182);
  ctx.lineTo(cx + 94, 182);
  ctx.lineTo(cx + 68, 456);
  ctx.quadraticCurveTo(cx, 474, cx - 68, 456);
  ctx.closePath();
  ctx.clip();

  // Inner refracted straw
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = '#b69458';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 12, 182);
  ctx.lineTo(cx - 12, 438);
  ctx.stroke();
  ctx.restore();

  // Liquid gradient
  const liqGrad = ctx.createLinearGradient(cx, 204, cx, 472);
  if (isMatcha) {
    liqGrad.addColorStop(0, '#5a832c');
    liqGrad.addColorStop(0.45, '#466b21');
    liqGrad.addColorStop(0.74, '#e9e4d7');
    liqGrad.addColorStop(1, '#f8f4ec');
  } else if (isMojito) {
    liqGrad.addColorStop(0, 'rgba(155, 224, 174, 0.85)');
    liqGrad.addColorStop(0.55, 'rgba(56, 152, 98, 0.9)');
    liqGrad.addColorStop(1, '#1d613d');
  } else if (isBerry) {
    liqGrad.addColorStop(0, '#8e2046');
    liqGrad.addColorStop(0.55, '#59184a');
    liqGrad.addColorStop(1, '#2b0d2c');
  } else if (isMango) {
    liqGrad.addColorStop(0, '#f7a52a');
    liqGrad.addColorStop(0.58, '#de6b19');
    liqGrad.addColorStop(1, '#a93910');
  } else {
    liqGrad.addColorStop(0, '#56321a');
    liqGrad.addColorStop(0.38, '#8a5832');
    liqGrad.addColorStop(0.72, '#e6d4bc');
    liqGrad.addColorStop(1, '#f7efe1');
  }
  ctx.fillStyle = liqGrad;
  ctx.fillRect(cx - 100, 206, 200, 270);

  // Realistic Espresso / Milk Plume Swirls
  if (!isBerry && !isMango && !isMojito) {
    const cloud = ctx.createRadialGradient(cx - 18, 355, 10, cx, 360, 105);
    cloud.addColorStop(0, 'rgba(255, 249, 240, 0.58)');
    cloud.addColorStop(1, 'rgba(255, 249, 240, 0)');
    ctx.fillStyle = cloud;
    ctx.beginPath();
    ctx.ellipse(cx - 10, 365, 85, 65, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lime & Mint for Mojito
  if (isMojito) {
    ctx.save();
    ctx.translate(cx - 38, 260);
    ctx.fillStyle = '#8ad14b';
    ctx.strokeStyle = '#eeffd6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Fresh dark mint leaf
    ctx.save();
    ctx.translate(cx + 38, 250);
    ctx.rotate(-0.4);
    ctx.fillStyle = '#205e36';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fresh floating berries
  if (isBerry) {
    [
      [cx - 36, 238, 9],
      [cx + 34, 248, 10],
      [cx - 6, 268, 8],
    ].forEach(([bx, by, r]) => {
      ctx.save();
      const bGrad = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, r);
      bGrad.addColorStop(0, '#5a63a8');
      bGrad.addColorStop(1, '#1a193b');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Refracted Beveled Ice Cubes floating at meniscus
  const cubes = [
    { x: cx - 44, y: 218, r: -0.22, s: 38 },
    { x: cx + 14, y: 222, r: 0.28, s: 40 },
    { x: cx - 18, y: 256, r: 0.14, s: 34 },
  ];
  cubes.forEach((cb) => {
    ctx.save();
    ctx.translate(cb.x, cb.y);
    ctx.rotate(cb.r);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.strokeStyle = 'rgba(255,255,255,0.58)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(0, 0, cb.s, cb.s, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.moveTo(6, 12);
    ctx.lineTo(cb.s - 10, 6);
    ctx.stroke();
    ctx.restore();
  });

  // Top meniscus glint
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, 208, 88, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  stampLogo(ctx, logo, cx, 365, 104, 104, 0.92);
  ctx.restore();

  // Outer crystal PET cup reflection + specular highlights + droplets
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 94, 182);
  ctx.lineTo(cx + 94, 182);
  ctx.lineTo(cx + 68, 456);
  ctx.quadraticCurveTo(cx, 474, cx - 68, 456);
  ctx.closePath();

  const glassOverlay = ctx.createLinearGradient(cx - 94, 182, cx + 94, 182);
  glassOverlay.addColorStop(0, 'rgba(255,255,255,0.44)');
  glassOverlay.addColorStop(0.18, 'rgba(255,255,255,0.08)');
  glassOverlay.addColorStop(0.62, 'rgba(255,255,255,0)');
  glassOverlay.addColorStop(0.88, 'rgba(255,255,255,0.18)');
  glassOverlay.addColorStop(1, 'rgba(255,255,255,0.42)');
  ctx.fillStyle = glassOverlay;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Vertical crisp softbox specular strip
  ctx.strokeStyle = 'rgba(255,255,255,0.52)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 76, 198);
  ctx.lineTo(cx - 58, 444);
  ctx.stroke();

  // Realistic 3D Condensation Droplets
  [
    [cx - 52, 294, 3.2],
    [cx - 44, 318, 2.1],
    [cx + 50, 286, 2.8],
    [cx + 42, 314, 2.0],
    [cx + 48, 355, 3.1],
  ].forEach(([dx, dy, r]) => {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.arc(dx, dy + 1.5, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Crystal Dome Lid
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 98, 180);
  ctx.bezierCurveTo(cx - 92, 108, cx + 92, 108, cx + 98, 180);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#faf8f5';
  ctx.beginPath();
  ctx.roundRect(cx - 104, 174, 208, 12, 6);
  ctx.fill();
  ctx.restore();
}

function drawSpecialtyGlassOrPastry(
  ctx: CanvasRenderingContext2D,
  logo: HTMLCanvasElement | null,
  cx: number,
  kind: StudioDrinkKind,
  product: Product
) {
  if (kind === 'v60') {
    drawContactShadow(ctx, cx, 474, 96, 16);
    // Glass handle
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.86)';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 56, 260);
    ctx.bezierCurveTo(cx + 108, 260, cx + 114, 372, cx + 68, 396);
    ctx.stroke();

    // Server glass bulb
    ctx.beginPath();
    ctx.moveTo(cx - 46, 240);
    ctx.lineTo(cx + 46, 240);
    ctx.lineTo(cx + 80, 384);
    ctx.bezierCurveTo(cx + 88, 434, cx + 52, 464, cx, 464);
    ctx.bezierCurveTo(cx - 52, 464, cx - 88, 434, cx - 80, 384);
    ctx.closePath();

    const gGrad = ctx.createLinearGradient(cx - 80, 240, cx + 80, 240);
    gGrad.addColorStop(0, 'rgba(255,255,255,0.52)');
    gGrad.addColorStop(0.25, 'rgba(255,255,255,0.08)');
    gGrad.addColorStop(0.85, 'rgba(255,255,255,0.22)');
    gGrad.addColorStop(1, 'rgba(255,255,255,0.5)');
    ctx.fillStyle = gGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.clip();
    const coffeeGrad = ctx.createLinearGradient(cx, 326, cx, 464);
    coffeeGrad.addColorStop(0, '#723112');
    coffeeGrad.addColorStop(0.5, '#3b1506');
    coffeeGrad.addColorStop(1, '#1a0802');
    ctx.fillStyle = coffeeGrad;
    ctx.fillRect(cx - 90, 330, 180, 140);

    // Amber meniscus
    ctx.fillStyle = 'rgba(208, 128, 62, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, 330, 62, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    stampLogo(ctx, logo, cx, 405, 88, 88, 0.9);
    ctx.restore();

    // Ribbed Porcelain V60 Cone
    ctx.save();
    const coneGrad = ctx.createLinearGradient(cx - 86, 114, cx + 86, 114);
    coneGrad.addColorStop(0, '#ffffff');
    coneGrad.addColorStop(0.6, '#f4efe4');
    coneGrad.addColorStop(1, '#d8cfbf');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 84, 114);
    ctx.lineTo(cx + 84, 114);
    ctx.lineTo(cx + 34, 230);
    ctx.lineTo(cx - 34, 230);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d4cbb9';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Dripper collar
    ctx.fillStyle = '#1f3b28';
    ctx.beginPath();
    ctx.roundRect(cx - 60, 226, 120, 14, 6);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (kind === 'turkish') {
    drawContactShadow(ctx, cx, 456, 102, 18);
    // Brass plate
    const brGrad = ctx.createLinearGradient(cx - 102, 424, cx + 102, 424);
    brGrad.addColorStop(0, '#f2d399');
    brGrad.addColorStop(0.5, '#b69458');
    brGrad.addColorStop(1, '#6c5124');
    ctx.fillStyle = brGrad;
    ctx.beginPath();
    ctx.ellipse(cx, 426, 104, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f3b28';
    ctx.beginPath();
    ctx.ellipse(cx, 422, 82, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Porcelain Finjan
    ctx.save();
    ctx.strokeStyle = '#f8f5ef';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 48, 314);
    ctx.bezierCurveTo(cx + 82, 314, cx + 82, 376, cx + 42, 376);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 52, 286);
    ctx.lineTo(cx + 52, 286);
    ctx.lineTo(cx + 38, 412);
    ctx.quadraticCurveTo(cx, 424, cx - 38, 412);
    ctx.closePath();
    const fGrad = ctx.createLinearGradient(cx - 52, 286, cx + 52, 286);
    fGrad.addColorStop(0, '#ffffff');
    fGrad.addColorStop(0.6, '#f4efe6');
    fGrad.addColorStop(1, '#d3cab9');
    ctx.fillStyle = fGrad;
    ctx.fill();
    ctx.clip();

    // Green middle band
    ctx.fillStyle = '#1f3b28';
    ctx.fillRect(cx - 56, 326, 112, 62);
    ctx.restore();

    // Rich Kaymak Foam Top
    ctx.fillStyle = '#381a08';
    ctx.beginPath();
    ctx.ellipse(cx, 286, 52, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(208, 152, 92, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx - 6, 285, 32, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    stampLogo(ctx, logo, cx, 358, 72, 72, 0.94);
    return;
  }

  if (kind === 'espresso') {
    drawContactShadow(ctx, cx, 464, 102, 18);
    drawPorcelainSaucer(ctx, cx, 434, 104, 24);
    ctx.save();
    ctx.strokeStyle = '#1f3b28';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 56, 310);
    ctx.bezierCurveTo(cx + 96, 310, cx + 96, 376, cx + 48, 380);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 64, 276);
    ctx.lineTo(cx + 64, 276);
    ctx.lineTo(cx + 46, 414);
    ctx.quadraticCurveTo(cx, 432, cx - 46, 414);
    ctx.closePath();
    const eGrad = ctx.createLinearGradient(cx - 64, 276, cx + 64, 276);
    eGrad.addColorStop(0, '#2a4d36');
    eGrad.addColorStop(0.5, '#1f3b28');
    eGrad.addColorStop(1, '#0e1d13');
    ctx.fillStyle = eGrad;
    ctx.fill();

    ctx.fillStyle = '#faf6ee';
    ctx.beginPath();
    ctx.ellipse(cx, 276, 64, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b97132';
    ctx.beginPath();
    ctx.ellipse(cx, 277, 54, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(236, 188, 126, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - 10, 276, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    stampLogo(ctx, logo, cx, 355, 86, 86, 0.94);
    return;
  }

  if (kind === 'karak') {
    drawContactShadow(ctx, cx, 464, 96, 16);
    ctx.fillStyle = '#b69458';
    ctx.beginPath();
    ctx.ellipse(cx, 436, 94, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f3b28';
    ctx.beginPath();
    ctx.ellipse(cx, 432, 76, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 58, 232);
    ctx.lineTo(cx + 58, 232);
    ctx.lineTo(cx + 42, 418);
    ctx.quadraticCurveTo(cx, 430, cx - 42, 418);
    ctx.closePath();
    const kGrad = ctx.createLinearGradient(cx, 232, cx, 430);
    kGrad.addColorStop(0, '#d79b52');
    kGrad.addColorStop(0.6, '#b4742d');
    kGrad.addColorStop(1, '#7c4814');
    ctx.fillStyle = kGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.clip();

    // Ribbed flutes
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3;
    [-34, -17, 0, 17, 34].forEach((dx) => {
      ctx.beginPath();
      ctx.moveTo(cx + dx, 240);
      ctx.lineTo(cx + dx * 0.72, 422);
      ctx.stroke();
    });
    ctx.restore();

    ctx.fillStyle = '#ebd4aa';
    ctx.beginPath();
    ctx.ellipse(cx, 232, 58, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    stampLogo(ctx, logo, cx, 338, 78, 78, 0.9);
    return;
  }

  if (kind === 'hotChoc') {
    drawContactShadow(ctx, cx, 464, 100, 16);
    drawPorcelainSaucer(ctx, cx, 436, 102, 24);
    ctx.save();
    ctx.strokeStyle = '#3b2116';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 68, 266);
    ctx.bezierCurveTo(cx + 114, 266, cx + 114, 344, cx + 62, 348);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 74, 238);
    ctx.lineTo(cx + 74, 238);
    ctx.lineTo(cx + 54, 418);
    ctx.quadraticCurveTo(cx, 436, cx - 54, 418);
    ctx.closePath();
    const hcGrad = ctx.createLinearGradient(cx - 74, 238, cx + 74, 238);
    hcGrad.addColorStop(0, '#523021');
    hcGrad.addColorStop(0.5, '#3b2116');
    hcGrad.addColorStop(1, '#1d0e08');
    ctx.fillStyle = hcGrad;
    ctx.fill();

    // Rich frothy cocoa top
    ctx.fillStyle = '#faf6ee';
    ctx.beginPath();
    ctx.ellipse(cx, 238, 74, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5e3422';
    ctx.beginPath();
    ctx.ellipse(cx, 239, 64, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Soft whipped microfoam center
    ctx.fillStyle = 'rgba(255,248,240,0.92)';
    ctx.beginPath();
    ctx.ellipse(cx, 236, 40, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b2116';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 24, 235);
    ctx.quadraticCurveTo(cx, 226, cx + 24, 237);
    ctx.stroke();
    ctx.restore();
    stampLogo(ctx, logo, cx, 336, 88, 88, 0.92);
    return;
  }

  if (kind === 'croissant') {
    drawContactShadow(ctx, cx, 466, 140, 22);
    drawPorcelainSaucer(ctx, cx, 434, 146, 34);

    ctx.save();
    // Authentic horizontal crescent butter croissant in warm 3/4 studio perspective
    // Left curved horn
    const hornL = ctx.createLinearGradient(cx - 122, 330, cx - 32, 412);
    hornL.addColorStop(0, '#c87324');
    hornL.addColorStop(0.55, '#a65715');
    hornL.addColorStop(1, '#6f3308');
    ctx.fillStyle = hornL;
    ctx.beginPath();
    ctx.moveTo(cx - 118, 412);
    ctx.bezierCurveTo(cx - 126, 368, cx - 88, 332, cx - 44, 326);
    ctx.bezierCurveTo(cx - 34, 348, cx - 48, 396, cx - 88, 418);
    ctx.quadraticCurveTo(cx - 108, 424, cx - 118, 412);
    ctx.fill();

    // Right curved horn
    const hornR = ctx.createLinearGradient(cx + 32, 326, cx + 122, 416);
    hornR.addColorStop(0, '#c87324');
    hornR.addColorStop(0.55, '#9d4f12');
    hornR.addColorStop(1, '#682e06');
    ctx.fillStyle = hornR;
    ctx.beginPath();
    ctx.moveTo(cx + 118, 412);
    ctx.bezierCurveTo(cx + 126, 368, cx + 88, 332, cx + 44, 326);
    ctx.bezierCurveTo(cx + 34, 348, cx + 48, 396, cx + 88, 418);
    ctx.quadraticCurveTo(cx + 108, 424, cx + 118, 412);
    ctx.fill();

    // Left shoulder fold
    const foldL = ctx.createLinearGradient(cx - 76, 306, cx - 26, 398);
    foldL.addColorStop(0, '#eba852');
    foldL.addColorStop(0.5, '#cc7b29');
    foldL.addColorStop(1, '#843f0d');
    ctx.fillStyle = foldL;
    ctx.beginPath();
    ctx.ellipse(cx - 52, 354, 30, 42, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Right shoulder fold
    const foldR = ctx.createLinearGradient(cx + 26, 306, cx + 76, 398);
    foldR.addColorStop(0, '#eba852');
    foldR.addColorStop(0.5, '#c47224');
    foldR.addColorStop(1, '#7d3b0b');
    ctx.fillStyle = foldR;
    ctx.beginPath();
    ctx.ellipse(cx + 52, 354, 30, 42, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Plump Center Crown Layer
    const centerCr = ctx.createLinearGradient(cx - 42, 286, cx + 42, 398);
    centerCr.addColorStop(0, '#f5c26b');
    centerCr.addColorStop(0.45, '#d6832d');
    centerCr.addColorStop(0.85, '#994c12');
    centerCr.addColorStop(1, '#682f07');
    ctx.fillStyle = centerCr;
    ctx.beginPath();
    ctx.ellipse(cx, 342, 42, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flaky laminated ridge seams & roasted crispy edge highlights
    ctx.strokeStyle = 'rgba(72, 28, 4, 0.55)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, 342, 42, 48, 0, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // Specular butter glaze sheen
    ctx.fillStyle = 'rgba(255, 240, 200, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx - 10, 314, 22, 10, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 232, 180, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx - 56, 330, 12, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 50, 330, 12, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Subtle flaky crumbs on plate
    [
      [cx - 82, 434, 3],
      [cx + 76, 436, 2.5],
      [cx - 32, 444, 2],
      [cx + 40, 442, 2.2],
    ].forEach(([x, y, r]) => {
      ctx.fillStyle = '#b46a25';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    return;
  }

  // Stacked gourmet Belgian chocolate-chunk cookies on porcelain plate
  drawContactShadow(ctx, cx, 466, 138, 22);
  drawPorcelainSaucer(ctx, cx, 436, 142, 34);

  const drawCookieDisc = (x: number, y: number, rx: number, ry: number, rot: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    // Cookie thickness rim
    ctx.fillStyle = '#733b10';
    ctx.beginPath();
    ctx.ellipse(0, 10, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Baked golden dough top
    const ckGrad = ctx.createRadialGradient(-rx * 0.2, -ry * 0.25, rx * 0.12, 0, 0, rx);
    ckGrad.addColorStop(0, '#e3a558');
    ckGrad.addColorStop(0.65, '#ba752e');
    ckGrad.addColorStop(1, '#7a4112');
    ctx.fillStyle = ckGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Melted dark chocolate chunks
    [
      [-rx * 0.42, -ry * 0.16, 16, 10, -0.2],
      [rx * 0.34, -ry * 0.22, 18, 11, 0.3],
      [0, ry * 0.18, 20, 11, 0.05],
      [-rx * 0.32, ry * 0.38, 13, 8, -0.35],
      [rx * 0.44, ry * 0.28, 14, 9, 0.4],
    ].forEach(([cxp, cyp, crx, cry, crot]) => {
      ctx.save();
      ctx.translate(cxp, cyp);
      ctx.rotate(crot);
      ctx.fillStyle = '#241005';
      ctx.beginPath();
      ctx.ellipse(0, 0, crx, cry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.ellipse(-crx * 0.22, -cry * 0.25, crx * 0.35, cry * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  };

  // Bottom horizontal cookie + leaned top cookie
  drawCookieDisc(cx + 18, 412, 92, 34, 0.04);
  drawCookieDisc(cx - 14, 344, 88, 52, -0.22);
  void product;
}

const renderCache = new Map<string, string>();

export async function renderStudioProductImage(product: Product): Promise<string> {
  const kind = getDrinkKind(product);
  const key = `${product.id}::${kind}::${product.col}`;
  const cached = renderCache.get(key);
  if (cached) return cached;

  const logo = await getWhiteLogoCanvas();
  const width = 440;
  const height = 540;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const cx = width / 2;
  const isCaramel = /كراميل|Caramel/i.test(`${product.n} ${product.d}`);

  ctx.save();
  if (kind === 'espresso' || kind === 'turkish') {
    ctx.translate(cx, 445);
    ctx.scale(1.26, 1.26);
    ctx.translate(-cx, -445);
  } else if (kind === 'latteArt') {
    ctx.translate(cx, 445);
    ctx.scale(1.18, 1.18);
    ctx.translate(-cx, -445);
  } else if (kind === 'croissant' || kind === 'cookie') {
    ctx.translate(cx, 445);
    ctx.scale(1.16, 1.16);
    ctx.translate(-cx, -445);
  }

  if (kind === 'latteArt') {
    drawCeramicLatteCup(ctx, logo, cx, 304, isCaramel);
  } else if (kind === 'cold') {
    drawIcedCrystalCup(ctx, logo, cx, product);
  } else if (kind === 'hot') {
    drawHotTakeawayCup(ctx, logo, cx, product.col || '#2b1f18');
  } else {
    drawSpecialtyGlassOrPastry(ctx, logo, cx, kind, product);
  }
  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  renderCache.set(key, dataUrl);
  return dataUrl;
}
