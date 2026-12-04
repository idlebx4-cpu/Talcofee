import React from 'react';
import { ArrowLeft, Coffee, Palette } from 'lucide-react';
import { AppView } from '../types/tal';
import { BloomRoomMark, TalCafeLogo } from './RealisticVisuals';

interface PortalGatewayProps {
  onSelect: (view: AppView) => void;
  onReplayLoader: () => void;
}

export const PortalGateway: React.FC<PortalGatewayProps> = ({
  onSelect,
  onReplayLoader,
}) => {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#1f3b28] px-4 py-6 text-[#faf8f5] sm:px-6">
      {/* Quiet Top Bar */}
      <header className="mx-auto flex w-full max-w-[680px] items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <TalCafeLogo size={36} />
          <div className="text-xs font-bold text-[#faf8f5]">تل كافيه × بلوم روم</div>
        </div>

        <button
          type="button"
          onClick={onReplayLoader}
          className="rounded-full border border-white/15 px-3.5 py-1.5 text-[11px] font-medium text-white/75 transition-colors hover:border-white/40 hover:text-white"
        >
          شاشة البداية
        </button>
      </header>

      {/* Compact Two-Card Selector */}
      <main className="mx-auto my-auto w-full max-w-[680px] py-8">
        <div className="rounded-3xl bg-[#faf8f5] p-6 text-[#1c241f] shadow-2xl sm:p-8">
          <div className="text-center">
            <p className="text-[11px] font-semibold tracking-wide text-[#767f79]">
              التل · ريف دمشق
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#1c241f] sm:text-2xl">
              اختر الوجهة
            </h1>
            <p className="mx-auto mt-1 max-w-sm text-xs text-[#636c66]">
              تصفح منيو تل كافيه للقهوة المختصة أو ادخل ورشة التزيين التعاونية مع بلوم روم.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Compact Card 1: Tal Cafe */}
            <button
              type="button"
              onClick={() => onSelect('cafe')}
              className="group flex flex-col justify-between rounded-2xl bg-[#1f3b28] p-5 text-right text-[#faf8f5] shadow-md transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between">
                <TalCafeLogo size={46} />
                <span className="tabular-nums text-[11px] text-white/65">8:00 ص – 2:00 ص</span>
              </div>

              <div className="mt-5">
                <h2 className="text-base font-bold text-white">موقع تل كافيه</h2>
                <p className="mt-1 text-xs leading-relaxed text-white/75">
                  المنيو، الطلب السريع، وحجز الطاولات.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/12 pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d8bc82]">
                  <Coffee className="h-3.5 w-3.5" />
                  <span>دخول الكافيه</span>
                </span>
                <ArrowLeft className="h-3.5 w-3.5 text-[#d8bc82] transition-transform group-hover:-translate-x-1" />
              </div>
            </button>

            {/* Compact Card 2: Bloom Room Workshop */}
            <button
              type="button"
              onClick={() => onSelect('workshop')}
              className="group flex flex-col justify-between rounded-2xl border border-[#d66d7a]/25 bg-[#fcf9f2] p-5 text-right text-[#2b1f18] shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between">
                <BloomRoomMark size={46} />
                <span className="text-[11px] font-medium text-[#b3515f]">مشروب مجاني من تل</span>
              </div>

              <div className="mt-5">
                <h2 className="text-base font-bold text-[#b3515f]">ورشة التزيين التعاونية</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#636c66]">
                  تزيين البنتو كيك والرسم على الأكواب.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#d66d7a]/15 pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b3515f]">
                  <Palette className="h-3.5 w-3.5" />
                  <span>دخول الورشة</span>
                </span>
                <ArrowLeft className="h-3.5 w-3.5 text-[#b3515f] transition-transform group-hover:-translate-x-1" />
              </div>
            </button>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-[680px] text-center text-[11px] text-white/50">
        © تل كافيه · التل، ريف دمشق
      </footer>
    </div>
  );
};
