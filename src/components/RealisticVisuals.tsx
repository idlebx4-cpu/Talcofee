import React, { useEffect, useState } from 'react';
import { isSafeProductImageUrl } from '../utils/bgRemover';
import { Product } from '../types/tal';
import {
  renderStudioProductImage,
  TAL_LOGO_ASSET,
} from '../utils/studioDrinkRenderer';

export const TalCafeLogo: React.FC<{
  size?: number;
  variant?: 'medallion' | 'seamless';
  className?: string;
}> = ({ size = 44, variant = 'medallion', className = '' }) => {
  if (variant === 'seamless') {
    return (
      <img
        src={TAL_LOGO_ASSET}
        alt="شعار تل كافيه"
        draggable={false}
        style={{ width: size, height: size }}
        className={`object-contain mix-blend-lighten select-none ${className}`}
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-full bg-[#1f3b28] ring-1 ring-[#b69458]/40 ${className}`}
    >
      <img
        src={TAL_LOGO_ASSET}
        alt="شعار تل كافيه"
        draggable={false}
        className="h-full w-full scale-[1.45] object-cover select-none"
      />
    </div>
  );
};

export const ShamCashQR: React.FC<{ merchantId: string; size?: number }> = ({
  merchantId,
  size = 120,
}) => {
  const seed = merchantId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 17);
  const cells = 11;
  const blocks: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= cells - 4;
      const inBottomLeft = r >= cells - 4 && c < 4;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      if ((r * 13 + c * 7 + seed) % 5 < 2 || (r === 5 && c % 2 === 0)) {
        blocks.push({ r, c });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 132 132"
      className="rounded-xl bg-white p-2 shadow-sm ring-1 ring-black/10"
      aria-label="رمز Sham Cash QR"
    >
      {[
        [8, 8],
        [92, 8],
        [8, 92],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect width="32" height="32" rx="5" fill="#1f3b28" />
          <rect x="5" y="5" width="22" height="22" rx="3" fill="#ffffff" />
          <rect x="10" y="10" width="12" height="12" rx="2" fill="#b69458" />
        </g>
      ))}
      {blocks.map(({ r, c }, idx) => (
        <rect
          key={idx}
          x={11 + c * 10}
          y={11 + r * 10}
          width="8"
          height="8"
          rx="1.8"
          fill="#1f3b28"
        />
      ))}
      <circle cx="66" cy="66" r="13" fill="#ffffff" stroke="#1f3b28" strokeWidth="2" />
      <text
        x="66"
        y="70"
        textAnchor="middle"
        fontFamily="Cairo, sans-serif"
        fontWeight="800"
        fontSize="11"
        fill="#1f3b28"
      >
        تل
      </text>
    </svg>
  );
};

export const BloomRoomMark: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 56,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Bloom Room Logo"
    >
      <path
        d="M27 28C22 28 19 24.5 21 20.5C23 16.8 29 15 39 15C56 15 67 22 67 34.5C67 43.5 60.5 49.8 51.5 52C64 54 73 62 73 74.5C73 90.5 58 99 38.5 99C24 99 15 92.5 15 84.5C15 79.5 19.5 76.5 24 77.5C28 78.4 30 82 28.5 85.5C31 87.5 34.5 88.5 38.5 88.5C48.5 88.5 55 82.5 55 73.5C55 63.5 47.5 57.5 36.5 57.5H31.5V48.5H36C45.5 48.5 50.5 43.5 50.5 35.5C50.5 28 45.5 23.8 37.5 23.8C34 23.8 31 24.8 29.5 26.5C28.8 27.4 28 28 27 28Z"
        fill="#D66D7A"
      />
      <rect x="27" y="21" width="12.5" height="72" rx="6" fill="#D66D7A" />
      <circle cx="24" cy="24" r="5.5" fill="#D66D7A" />
      <g transform="translate(76 74)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-16"
            rx="7.5"
            ry="13"
            fill="#E5B358"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="8.5" fill="#EEC674" />
        <circle cx="0" cy="0" r="5" fill="#C9963A" opacity="0.55" />
      </g>
    </svg>
  );
};

export const RealisticProductVisual: React.FC<{
  product: Product;
  className?: string;
}> = ({ product, className = '' }) => {
  const [src, setSrc] = useState<string>('');

  const hasSafeCustomImg = isSafeProductImageUrl(product.img);

  useEffect(() => {
    if (hasSafeCustomImg) return;
    let alive = true;
    renderStudioProductImage(product).then((url) => {
      if (alive && url) setSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [product, hasSafeCustomImg]);

  if (hasSafeCustomImg) {
    return (
      <img
        src={product.img}
        alt={product.n}
        referrerPolicy="no-referrer"
        draggable={false}
        className={`h-full w-full object-contain drop-shadow-[0_14px_20px_rgba(28,36,31,0.16)] select-none ${className}`}
      />
    );
  }

  if (!src) {
    return <div className={`h-full w-full ${className}`} aria-hidden="true" />;
  }

  return (
    <img
      src={src}
      alt={product.n}
      draggable={false}
      className={`h-full w-full object-contain select-none ${className}`}
    />
  );
};

export const CAFE_STOREFRONT_PHOTO = '/assets/aistudio/IMG_0451_89803dba.png';

export const RealisticStorefront: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-3xl bg-[#0a0b09] ring-1 ring-black/10 shadow-md">
      <div className="grid grid-cols-1 md:grid-cols-12 md:items-center">
        <div className="relative h-[380px] overflow-hidden bg-[#080807] sm:h-[450px] lg:h-[500px] md:col-span-6 lg:col-span-5">
          <img
            src={CAFE_STOREFRONT_PHOTO}
            alt="واجهة تل كافيه في التل - ريف دمشق"
            draggable={false}
            className="h-full w-full object-cover object-[50%_43%] scale-[1.02] select-none"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080807]/80 via-transparent to-[#080807]/35"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 hidden bg-gradient-to-l from-[#0a0b09] via-transparent to-transparent md:block"
            aria-hidden="true"
          />
        </div>

        <div className="space-y-4 p-6 text-[#faf8f5] sm:p-9 md:col-span-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d8bc82]/30 bg-[#d8bc82]/10 px-3 py-1 text-[11px] font-semibold text-[#d8bc82]">
            <span>التل · ريف دمشق</span>
            <span>·</span>
            <span>قريباً الافتتاح الرسمي</span>
          </div>

          <h3 className="text-xl font-bold leading-snug text-white sm:text-2xl">
            ركن القهوة المختصة المصمّم للهدوء والطلب السريع
          </h3>

          <p className="max-w-lg text-xs leading-relaxed text-white/75 sm:text-sm">
            واجهة تل كافيه الجديدة تجمع بين شباك الطلب والاستلام السريع (Pick Up &amp; Order) وبين الجلسات الداخلية الهادئة والمخصصة لعشاق الإسبريسو والمشروبات الباردة وورشات بلوم روم.
          </p>

          <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs sm:grid-cols-3">
            <div>
              <div className="text-[11px] text-white/50">شباك الاستلام</div>
              <div className="mt-0.5 font-semibold text-[#d8bc82]" dir="ltr">
                Pick Up · Order
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/50">ساعات الدوام</div>
              <div className="mt-0.5 tabular-nums font-semibold text-white">8:00 ص – 2:00 ص</div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-[11px] text-white/50">التخصص</div>
              <div className="mt-0.5 font-semibold text-white">قهوة مختصة · بارد</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RealisticWorkshopShowcase: React.FC<{
  frostingColor?: string;
  pipingColor?: string;
  cakeText?: string;
  topping?: 'cherries' | 'flowers' | 'gold' | 'sprinkles';
  mode?: 'cake' | 'cup';
}> = ({
  frostingColor = '#f9e38d',
  pipingColor = '#d66d7a',
  cakeText = 'Bloom',
  topping = 'cherries',
  mode = 'cake',
}) => {
  return (
    <svg viewBox="0 0 420 340" className="block h-auto w-full" aria-label="معاينة ورشة بلوم روم">
      <defs>
        <radialGradient id="wsTableCalm" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="100%" stopColor="#f3eee4" />
        </radialGradient>
        <radialGradient id="wsFrostCalm" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="100%" stopColor={frostingColor} stopOpacity="1" />
        </radialGradient>
        <filter id="wsShCalm" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#2b170c" floodOpacity="0.14" />
        </filter>
      </defs>

      <rect width="420" height="340" rx="24" fill="url(#wsTableCalm)" />

      <g transform="translate(26 218) rotate(-14)">
        <ellipse cx="46" cy="42" rx="44" ry="30" fill="#e6cfa8" stroke="#c8a878" strokeWidth="1.8" />
        <circle cx="24" cy="36" r="7.5" fill="#d66d7a" />
        <circle cx="44" cy="24" r="7" fill="#e5b358" />
        <circle cx="66" cy="32" r="6.5" fill="#1f3b28" />
      </g>

      <g transform="translate(306 72)" filter="url(#wsShCalm)">
        <path d="M18 34 L66 34 L58 140 Q42 146 26 140 Z" fill="#8b623f" />
        <path d="M22 92 Q42 84 62 92 L58 140 Q42 146 26 140 Z" fill="#f5ede0" opacity="0.7" />
        <path d="M18 34 L66 34 L58 140 Q42 146 26 140 Z" fill="none" stroke="#fff" strokeWidth="2" opacity="0.85" />
        <line x1="52" y1="8" x2="40" y2="128" stroke="#b69458" strokeWidth="4" strokeLinecap="round" />
      </g>

      {mode === 'cake' ? (
        <g transform="translate(185 168)" filter="url(#wsShCalm)">
          <circle cx="0" cy="4" r="106" fill="#ffffff" stroke="#ebe4d7" strokeWidth="2" />
          <circle cx="0" cy="0" r="84" fill={frostingColor} />
          <circle cx="0" cy="0" r="84" fill="url(#wsFrostCalm)" />

          {Array.from({ length: 16 }).map((_, idx) => {
            const ang = (idx * 360) / 16;
            const rad = (ang * Math.PI) / 180;
            const px = Math.cos(rad) * 74;
            const py = Math.sin(rad) * 74;
            return <circle key={idx} cx={px} cy={py} r="10" fill={pipingColor} />;
          })}

          {topping === 'cherries' &&
            [
              [-36, -34],
              [38, -30],
              [0, 44],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <path d={`M${cx} ${cy - 4} Q${cx + 4} ${cy - 18} ${cx + 12} ${cy - 20}`} stroke="#2e6b3e" strokeWidth="2" fill="none" />
                <circle cx={cx} cy={cy} r="8.5" fill="#b82438" />
              </g>
            ))}

          {topping === 'flowers' &&
            [
              [-38, -32, '#ffffff'],
              [40, -28, '#e5b358'],
              [0, 46, '#ffffff'],
            ].map(([cx, cy, col], idx) => (
              <g key={idx} transform={`translate(${cx} ${cy})`}>
                {[0, 60, 120, 180, 240, 300].map((d) => (
                  <ellipse key={d} cx="0" cy="-7" rx="3.5" ry="6" fill={String(col)} transform={`rotate(${d})`} />
                ))}
                <circle cx="0" cy="0" r="3.5" fill="#d66d7a" />
              </g>
            ))}

          {topping === 'gold' &&
            [
              [-42, -26],
              [34, -36],
              [28, 38],
              [-24, 42],
            ].map(([gx, gy], idx) => (
              <polygon
                key={idx}
                points={`${gx},${gy} ${gx + 10},${gy - 4} ${gx + 14},${gy + 5} ${gx + 3},${gy + 8}`}
                fill="#c9a45c"
              />
            ))}

          {topping === 'sprinkles' &&
            [
              [-40, -22, 24, '#d66d7a'],
              [36, -30, -35, '#e5b358'],
              [42, 24, 55, '#1f3b28'],
              [-32, 34, -15, '#d66d7a'],
              [4, -46, 12, '#1f3b28'],
            ].map(([sx, sy, rot, c], idx) => (
              <rect
                key={idx}
                x={Number(sx) - 5}
                y={Number(sy) - 2}
                width="10"
                height="4"
                rx="2"
                fill={String(c)}
                transform={`rotate(${rot} ${sx} ${sy})`}
              />
            ))}

          <text
            x="0"
            y="6"
            textAnchor="middle"
            fontFamily="Fraunces, Cairo, serif"
            fontWeight="800"
            fontSize="22"
            fill={pipingColor}
          >
            {cakeText || 'Bloom'}
          </text>
        </g>
      ) : (
        <g transform="translate(185 170)" filter="url(#wsShCalm)">
          <ellipse cx="0" cy="84" rx="82" ry="18" fill="#ffffff" stroke="#e4dac8" strokeWidth="2" />
          <path d="M56 -24 C96 -24, 96 48, 52 48" fill="none" stroke={frostingColor} strokeWidth="14" strokeLinecap="round" />
          <path d="M-58 -52 L58 -52 L50 70 Q0 82 -50 70 Z" fill={frostingColor} />
          <ellipse cx="0" cy="-52" rx="58" ry="12" fill="#fffdf8" stroke={frostingColor} strokeWidth="4" />
          <ellipse cx="0" cy="-50" rx="48" ry="8" fill="#3a2010" />
          <text x="0" y="16" textAnchor="middle" fontFamily="Fraunces, Cairo, serif" fontWeight="800" fontSize="20" fill={pipingColor}>
            {cakeText || 'Bloom'}
          </text>
        </g>
      )}
    </svg>
  );
};
