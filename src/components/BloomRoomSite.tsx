import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Coffee,
  Instagram,
  MapPin,
  Palette,
  Sparkles,
  Users,
} from 'lucide-react';
import { BLOOM_WORKSHOPS, COLLAB_CATEGORIES } from '../data/talData';
import { AppView } from '../types/tal';
import { BloomRoomMark, RealisticWorkshopShowcase } from './RealisticVisuals';

interface BloomRoomSiteProps {
  onSwitchView: (view: AppView) => void;
  cafeIg?: string;
  cafePhone?: string;
}

const FROSTING_SWATCHES = [
  { name: 'زبدة بلوم', hex: '#f9e38d' },
  { name: 'كورال وردي', hex: '#f8b6be' },
  { name: 'ماتشا تل', hex: '#cfe3b4' },
  { name: 'فانيلا كريمي', hex: '#fcf7eb' },
  { name: 'موكا إسبريسو', hex: '#c79c78' },
];

const PIPING_SWATCHES = [
  { name: 'كورال بلوم', hex: '#e85a6b' },
  { name: 'أخضر تل', hex: '#1a3324' },
  { name: 'ذهبي دافئ', hex: '#e59a16' },
  { name: 'توتي عميق', hex: '#7b3f61' },
];

const PAIRED_DRINKS = [
  'سبانش لاتيه مثلج',
  'تل ماتشا',
  'كركديه بلوبيري',
  'كراميل لاتيه',
  'هوت شوكليت',
];

export const BloomRoomSite: React.FC<BloomRoomSiteProps> = ({
  onSwitchView,
  cafePhone = '',
}) => {
  // Interactive Workshop Customizer State
  const [studioMode, setStudioMode] = useState<'cake' | 'cup'>('cake');
  const [frostingColor, setFrostingColor] = useState('#f9e38d');
  const [pipingColor, setPipingColor] = useState('#e85a6b');
  const [topping, setTopping] = useState<'cherries' | 'flowers' | 'gold' | 'sprinkles'>('cherries');
  const [cakeText, setCakeText] = useState('Bloom');
  const [pairedDrink, setPairedDrink] = useState(PAIRED_DRINKS[0]);

  // Workshop Booking Form State
  const [selectedWorkshopId, setSelectedWorkshopId] = useState(BLOOM_WORKSHOPS[0].id);
  const [bookingType, setBookingType] = useState<'general' | 'private'>('general');
  const [guestName, setGuestName] = useState('');
  const [seatCount, setSeatCount] = useState(2);
  const [contactHandle, setContactHandle] = useState('');
  const [occasionNote, setOccasionNote] = useState('');
  const [designLocked, setDesignLocked] = useState(false);

  const [workshopPass, setWorkshopPass] = useState<{
    ref: string;
    name: string;
    seats: number;
    workshopTitle: string;
    drink: string;
    total: number;
    summaryMsg: string;
  } | null>(null);
  const [copiedPass, setCopiedPass] = useState(false);

  const activeWorkshop =
    BLOOM_WORKSHOPS.find((w) => w.id === selectedWorkshopId) || BLOOM_WORKSHOPS[0];

  const handleLockDesignToBooking = () => {
    setDesignLocked(true);
    const el = document.getElementById('bloom-book');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = 'BLM-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const total = activeWorkshop.price * seatCount;
    const designNote =
      designLocked
        ? `التصميم المختار: ${studioMode === 'cake' ? 'بنتو كيك' : 'كوب سيراميك'} (${cakeText}) · المشروب: ${pairedDrink}`
        : `المشروب المرافق: ${pairedDrink}`;
    const summaryMsg = `حجز ورشة بلوم روم × تل كافيه 🌸☕\nرقم الطلب: ${ref}\nالاسم: ${guestName}\nعدد المقاعد: ${seatCount}\nالورشة: ${activeWorkshop.title}\nالنوع: ${
      bookingType === 'private' ? 'ورشة خاصة' : 'ورشة عامة'
    }\n${designNote}\nللتواصل: ${contactHandle}\nملاحظات: ${occasionNote || '—'}`;

    setWorkshopPass({
      ref,
      name: guestName,
      seats: seatCount,
      workshopTitle: activeWorkshop.title,
      drink: pairedDrink,
      total,
      summaryMsg,
    });
  };

  const handleCopySummary = async () => {
    if (!workshopPass) return;
    try {
      await navigator.clipboard.writeText(workshopPass.summaryMsg);
      setCopiedPass(true);
      window.setTimeout(() => setCopiedPass(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="min-h-screen bg-[#fcf9f2] text-[#2b170c]">
      {/* Clean Three-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#e85a6b]/15 bg-[#fcf9f2]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 text-xl font-black text-[#e85a6b] whitespace-nowrap shrink-0"
          >
            <BloomRoomMark size={30} />
            <span>بلوم روم</span>
          </button>

          {/* Zone 2: Concise Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#5a4942]">
            <button
              type="button"
              onClick={() => document.getElementById('bloom-about')?.scrollIntoView({ behavior: 'smooth' })}
              className="hover:text-[#e85a6b] transition-colors whitespace-nowrap shrink-0"
            >
              مين نحنا
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('bloom-studio')?.scrollIntoView({ behavior: 'smooth' })}
              className="hover:text-[#e85a6b] transition-colors whitespace-nowrap shrink-0"
            >
              استوديو التزيين
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('bloom-workshops')?.scrollIntoView({ behavior: 'smooth' })}
              className="hover:text-[#e85a6b] transition-colors whitespace-nowrap shrink-0"
            >
              ورشاتنا
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('bloom-collab')?.scrollIntoView({ behavior: 'smooth' })}
              className="hover:text-[#e85a6b] transition-colors whitespace-nowrap shrink-0"
            >
              تعاون معنا
            </button>
            <button
              type="button"
              onClick={() => onSwitchView('cafe')}
              className="text-[#1f3b28] hover:text-[#b69458] transition-colors whitespace-nowrap shrink-0"
            >
              موقع تل كافيه
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => document.getElementById('bloom-book')?.scrollIntoView({ behavior: 'smooth' })}
              className="rounded-full bg-[#e85a6b] px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#d64557] whitespace-nowrap shrink-0"
            >
              احجزي مقعدك
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Quick Portal Switcher */}
      <div className="border-b border-[#e85a6b]/10 bg-[#fdf4e7] px-5 py-2 text-center text-xs font-semibold text-[#5a4942]">
        <button
          type="button"
          onClick={() => onSwitchView('portal')}
          className="hover:text-[#e85a6b] hover:underline"
        >
          البوابة الرئيسية
        </button>
        <span className="mx-3 opacity-40" aria-hidden="true">
          ·
        </span>
        <button
          type="button"
          onClick={() => onSwitchView('cafe')}
          className="inline-flex items-center gap-1.5 font-bold text-[#1a3324] hover:underline"
        >
          <Coffee className="h-3.5 w-3.5 text-[#f5a623]" />
          <span>الانتقال إلى موقع تل كافيه والمنيو</span>
        </button>
      </div>

      {/* HERO SECTION: Striped Coral & Buttercup Frame + Cream Arch Card */}
      <section className="bloom-stripes px-4 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-[1160px] rounded-t-[4rem] rounded-b-[2rem] bg-[#fcf9f2] px-6 pb-10 pt-12 shadow-2xl sm:rounded-t-[6.5rem] sm:px-14 sm:pb-14 sm:pt-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-right">
              <div className="flex items-center gap-3">
                <BloomRoomMark size={64} />
                <div className="text-right">
                  <div className="text-xs font-bold text-[#e85a6b]" dir="ltr">
                    @bloomrsyr × @talcafe.sy
                  </div>
                  <div className="text-xs font-semibold text-[#6f675a]">
                    Create, Connect, Bloom · التل - دمشق
                  </div>
                </div>
              </div>

              <h1
                className="mt-5 text-3xl font-black leading-tight text-[#e85a6b] sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                ورشة تزيين تعاونية مع <span className="text-[#1a3324]">تل كافيه</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4a443a]">
                مساحة صممت للإبداع والتجارب المختلفة في قلب التل. دلّلي نفسكِ ورفقاتكِ بتجربة تزيين البنتو كيك والرسم على الأكواب مع مشروبات القهوة المختصة من تل كافيه.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <button
                  type="button"
                  onClick={() => document.getElementById('bloom-studio')?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center gap-2 rounded-full bg-[#e85a6b] px-6 py-3 text-xs font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  <Palette className="h-4 w-4" />
                  <span>جرّبي استوديو التزيين</span>
                </button>
                <button
                  type="button"
                  onClick={() => document.getElementById('bloom-book')?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center gap-2 rounded-full border border-[#e5b963] bg-[#fdf5e6] px-6 py-3 text-xs font-bold text-[#2b170c] transition-colors hover:bg-[#fae9c8]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>احجزي مقعدك</span>
                </button>
              </div>

              {/* Quick Proof Strip */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-6 border-t border-[#e85a6b]/15 pt-5 text-xs font-bold text-[#5a4942] lg:justify-start">
                <span>9,197+ متابعة في مجتمع بلوم</span>
                <span aria-hidden="true">·</span>
                <span>أول مساحة إبداعية للبنات بالتل</span>
                <span aria-hidden="true">·</span>
                <span>ضيافة قهوة مختصة مجانية</span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[2rem] border border-[#e85a6b]/20 bg-white p-3 shadow-xl">
                <RealisticWorkshopShowcase
                  frostingColor={frostingColor}
                  pipingColor={pipingColor}
                  cakeText={cakeText}
                  topping={topping}
                  mode={studioMode}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1240px] space-y-20 px-5 py-16 sm:px-8">
        {/* INTERACTIVE DECORATING STUDIO */}
        <section
          id="bloom-studio"
          className="rounded-[2.25rem] border border-[#e85a6b]/20 bg-white p-6 shadow-xl sm:p-10"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold text-[#e85a6b]">استوديو تفاعلي قبل الورشة</p>
              <h2 className="mt-1 text-3xl font-black text-[#2b170c] sm:text-4xl">
                صمّمي كيكتك أو كوبك مع مشروب تل
              </h2>
            </div>
            <div className="flex gap-1.5 rounded-full bg-[#fdf2f3] p-1.5">
              <button
                type="button"
                onClick={() => setStudioMode('cake')}
                className={`rounded-full px-5 py-2 text-xs font-black transition-colors ${
                  studioMode === 'cake'
                    ? 'bg-[#e85a6b] text-white'
                    : 'text-[#5a4942] hover:text-[#e85a6b]'
                }`}
              >
                ورشة تزيين الكيك
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('cup')}
                className={`rounded-full px-5 py-2 text-xs font-black transition-colors ${
                  studioMode === 'cup'
                    ? 'bg-[#e85a6b] text-white'
                    : 'text-[#5a4942] hover:text-[#e85a6b]'
                }`}
              >
                ورشة رسم الأكواب
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-[#e85a6b]/15 bg-[#fcf9f2] p-4 shadow-inner">
                <RealisticWorkshopShowcase
                  frostingColor={frostingColor}
                  pipingColor={pipingColor}
                  cakeText={cakeText}
                  topping={topping}
                  mode={studioMode}
                />
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              {/* Base Color */}
              <div>
                <p className="mb-2.5 text-xs font-bold text-[#5a4942]">
                  {studioMode === 'cake' ? 'لون الكريمة الأساسي' : 'لون طلاء الكوب'}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {FROSTING_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setFrostingColor(sw.hex)}
                      className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-all ${
                        frostingColor === sw.hex
                          ? 'border-[#e85a6b] bg-[#fdf2f3] shadow-sm'
                          : 'border-black/10 hover:border-black/25'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span>{sw.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Piping Color */}
              <div>
                <p className="mb-2.5 text-xs font-bold text-[#5a4942]">
                  {studioMode === 'cake' ? 'لون التزيين والكتابة' : 'لون الرسم والخط'}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {PIPING_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setPipingColor(sw.hex)}
                      className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-all ${
                        pipingColor === sw.hex
                          ? 'border-[#e85a6b] bg-[#fdf2f3] shadow-sm'
                          : 'border-black/10 hover:border-black/25'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span>{sw.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Toppings for Cake */}
              {studioMode === 'cake' && (
                <div>
                  <p className="mb-2.5 text-xs font-bold text-[#5a4942]">الإضافات الزخرفية</p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ['cherries', 'كرز طازج'],
                        ['flowers', 'زهور بلوم'],
                        ['gold', 'رقائق ذهب'],
                        ['sprinkles', 'سبرينكلز'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setTopping(id)}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                          topping === id
                            ? 'bg-[#2b170c] text-white'
                            : 'border border-black/12 bg-[#fcf9f2] text-[#4a443a]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Text & Paired Drink */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-xs font-bold text-[#5a4942]">
                  العبارة على التصميم
                  <input
                    type="text"
                    maxLength={14}
                    value={cakeText}
                    onChange={(e) => setCakeText(e.target.value)}
                    placeholder="Bloom"
                    className="rounded-xl border border-black/15 bg-[#fcf9f2] px-4 py-2.5 text-sm font-bold text-[#2b170c] outline-none focus:border-[#e85a6b]"
                  />
                </label>

                <label className="grid gap-1.5 text-xs font-bold text-[#5a4942]">
                  مشروبكِ المرافق من تل كافيه
                  <select
                    value={pairedDrink}
                    onChange={(e) => setPairedDrink(e.target.value)}
                    className="rounded-xl border border-black/15 bg-[#fcf9f2] px-3 py-2.5 text-sm font-bold text-[#1a3324] outline-none focus:border-[#1a3324]"
                  >
                    {PAIRED_DRINKS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button
                type="button"
                onClick={handleLockDesignToBooking}
                className="inline-flex items-center gap-2 rounded-full bg-[#1a3324] px-7 py-3.5 text-sm font-black text-[#f5a623] shadow-lg transition-transform hover:-translate-y-0.5"
              >
                <Sparkles className="h-4 w-4" />
                <span>اعتماد هذا التصميم في حجزي</span>
              </button>
            </div>
          </div>
        </section>

        {/* WORKSHOPS LIST */}
        <section id="bloom-workshops" className="space-y-8">
          <div className="text-center">
            <p className="text-xs font-bold text-[#e85a6b]">جدول الورشات الأسبوعي</p>
            <h2 className="mt-1 text-3xl font-black text-[#2b170c] sm:text-5xl">
              ورشاتنا التعاونية مع تل كافيه
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#5a4942]">
              كل ورشة تشمل كافة الأدوات الإبداعية بالإضافة إلى مشروبكِ المفضل من منيو تل كافيه المختصة.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {BLOOM_WORKSHOPS.map((ws) => {
              const isSelected = ws.id === selectedWorkshopId;
              return (
                <article
                  key={ws.id}
                  className={`flex flex-col justify-between rounded-[2rem] border bg-white p-6 shadow-md transition-all ${
                    isSelected
                      ? 'border-[#e85a6b] ring-2 ring-[#e85a6b]/20'
                      : 'border-black/8 hover:-translate-y-1 hover:shadow-xl'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span style={{ color: ws.accent }}>{ws.tag}</span>
                      <span className="tabular-nums text-[#6f675a]">
                        متبقي {ws.seatsLeft} مقاعد
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-black text-[#2b170c]">{ws.title}</h3>
                    <p className="mt-1 text-xs font-semibold text-[#6f675a]">{ws.subtitle}</p>

                    <div className="mt-4 space-y-1.5 border-y border-black/8 py-3.5 text-xs font-semibold text-[#4a443a]">
                      <div className="flex justify-between">
                        <span className="text-[#6f675a]">الأيام</span>
                        <span>{ws.date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6f675a]">الوقت</span>
                        <span className="tabular-nums">{ws.time}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6f675a]">المكان</span>
                        <span>{ws.location}</span>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2 text-xs text-[#4a443a]">
                      {ws.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e85a6b]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-black/8 pt-4">
                    <div>
                      <span className="tabular-nums text-2xl font-black text-[#e85a6b]">
                        {ws.price}
                      </span>{' '}
                      <span className="text-xs font-bold text-[#6f675a]">ل.س / مقعد</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWorkshopId(ws.id);
                        document.getElementById('bloom-book')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`rounded-full px-5 py-2.5 text-xs font-bold transition-colors ${
                        isSelected
                          ? 'bg-[#e85a6b] text-white'
                          : 'bg-[#fcf9f2] text-[#2b170c] ring-1 ring-black/15 hover:bg-[#e85a6b] hover:text-white'
                      }`}
                    >
                      {isSelected ? 'مختارة للحجز' : 'اختيار الورشة'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* AUTHENTIC ARCH CARDS FROM INSTAGRAM HIGHLIGHTS (WHO ARE WE, PRIVATE, COLLAB) */}
        <section id="bloom-about" className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Card 1: مين نحنا؟ (IMG_0536) */}
          <div className="bloom-stripes rounded-[2rem] p-3.5 shadow-xl">
            <div className="bloom-arch flex h-full flex-col items-center bg-[#fcf9f2] px-6 pb-8 pt-10 text-center">
              <BloomRoomMark size={52} />
              <h3 className="mt-3 text-2xl font-black text-[#e85a6b]">مين نحنا؟</h3>
              <div className="mt-5 space-y-4 text-sm font-semibold leading-relaxed text-[#d95364]">
                <p>
                  مساحة للبنات ليجرّبوا أشياء جديدة، يكتشفوا شغفهن ويطلعوا شوي من الروتين
                </p>
                <p>
                  من خلال ورشات فنية وتجارب إبداعية، منخلق مساحة للألوان، للتعبير عن حالنا، ولحظات حلوة منعيشها سوا
                </p>
                <p className="font-black">
                  مو لازم تكوني فنانة، بس كوني مستعدة تجرّبي شي جديد
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: ورشات خاصة (IMG_0538) */}
          <div className="bloom-stripes rounded-[2rem] p-3.5 shadow-xl">
            <div className="bloom-arch flex h-full flex-col items-center bg-[#fcf9f2] px-6 pb-8 pt-10 text-center">
              <BloomRoomMark size={52} />
              <h3 className="mt-3 text-2xl font-black text-[#e85a6b]">ورشات خاصة</h3>
              <div className="mt-5 space-y-4 text-sm font-semibold leading-relaxed text-[#d95364]">
                <p className="font-black">عندك مناسبة حلوة أو جمعة مع رفقاتك؟</p>
                <p>
                  منرتّبلكن تجربة إبداعية خاصة على ذوقكن، سواء عيد ميلاد، حفلة توديع عزوبية، لمّة عادية، أو أي مناسبة بتحبّوا تحتفلوا فيها بطريقة مختلفة.
                </p>
                <p>إنتوا اختاروا المناسبة، ونحنا منخلّيها أحلا</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBookingType('private');
                  document.getElementById('bloom-book')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-auto inline-flex items-center gap-2 rounded-full bg-[#e85a6b] px-5 py-2.5 text-xs font-bold text-white shadow-sm"
              >
                <Users className="h-3.5 w-3.5" />
                <span>احجزي ورشة خاصة</span>
              </button>
            </div>
          </div>

          {/* Card 3: سياسة الحجز (IMG_0537) */}
          <div className="bloom-stripes rounded-[2rem] p-3.5 shadow-xl">
            <div className="bloom-arch flex h-full flex-col items-center bg-[#fcf9f2] px-6 pb-8 pt-10 text-center">
              <BloomRoomMark size={52} />
              <h3 className="mt-3 text-2xl font-black text-[#e85a6b]">سياسة الحجز</h3>
              <div className="mt-5 space-y-4 text-sm font-semibold leading-relaxed text-[#d95364]">
                <p>
                  لتحجزي مقعدك، كل يلي منحتاجه أسمك + عدد المقاعد
                </p>
                <p className="font-black">يتم تثبيت الحجز بعد دفع كامل المبلغ</p>
                <p>وفي حال عدم الحضور بعد تثبيت الحجز</p>
                <p className="rounded-2xl bg-[#fdf2f3] p-3 font-black text-[#c73c4d]">
                  50% من المبلغ تُخصم والـ 50% المتبقية تُسترجع.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* COLLABORATE WITH US SECTION (IMG_0539) */}
        <section
          id="bloom-collab"
          className="rounded-[2.25rem] border border-[#f4b338]/30 bg-gradient-to-br from-[#fffaf0] to-[#fdf2f3] p-6 shadow-lg sm:p-10"
        >
          <div className="flex flex-col items-center text-center">
            <BloomRoomMark size={48} />
            <h2 className="mt-2 text-3xl font-black text-[#e85a6b] sm:text-4xl">تعاون معنا</h2>
            <p className="mt-2 max-w-xl text-sm text-[#5a4942]">
              نرحب بالتعاون مع الكافيهات، المشاريع المنزلية، البراندات اليدوية، وصنّاع المحتوى في التل ودمشق.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {COLLAB_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-2xl border border-[#e85a6b]/15 bg-white p-5 text-center shadow-sm"
              >
                <div>
                  <div className="text-sm font-black text-[#e85a6b]" dir="ltr">
                    {cat.en}
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#2b170c]">{cat.ar}</div>
                  <p className="mt-2 text-xs leading-relaxed text-[#6f675a]">{cat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SEAT RESERVATION FORM */}
        <section id="bloom-book" className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold text-[#e85a6b]">طريقة الحجز</p>
            <h2 className="mt-1 text-3xl font-black text-[#2b170c] sm:text-5xl">
              احجزي <span className="text-[#e85a6b]">مقعدكِ</span> الآن
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5a4942]">
              أدخلي اسمكِ وعدد المقاعد كما هو موضح في سياسة الحجز، وسيتم توليد بطاقة حجز فورية يمكنكِ إرسالها مباشرة عبر الإنستغرام أو الواتساب لتثبيت المبلغ.
            </p>

            {designLocked && (
              <div className="mt-6 rounded-2xl border border-[#1a3324]/20 bg-[#1a3324] p-5 text-[#f4f1ea]">
                <p className="text-xs font-bold text-[#f5a623]">التصميم المرفق بالحجز</p>
                <p className="mt-1 text-sm font-bold">
                  {studioMode === 'cake' ? 'بنتو كيك' : 'كوب سيراميك'} · العبارة: “{cakeText}”
                </p>
                <p className="mt-0.5 text-xs text-white/75">
                  المشروب المرافق من تل كافيه: {pairedDrink}
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleBookSubmit}
              className="space-y-5 rounded-[2rem] border border-[#e85a6b]/20 bg-white p-6 shadow-xl sm:p-8"
            >
              <div className="flex gap-2 rounded-full bg-[#fdf2f3] p-1.5">
                <button
                  type="button"
                  onClick={() => setBookingType('general')}
                  className={`flex-1 rounded-full py-2.5 text-xs font-black transition-colors ${
                    bookingType === 'general'
                      ? 'bg-[#e85a6b] text-white'
                      : 'text-[#5a4942]'
                  }`}
                >
                  حجز ورشة أسبوعية
                </button>
                <button
                  type="button"
                  onClick={() => setBookingType('private')}
                  className={`flex-1 rounded-full py-2.5 text-xs font-black transition-colors ${
                    bookingType === 'private'
                      ? 'bg-[#e85a6b] text-white'
                      : 'text-[#5a4942]'
                  }`}
                >
                  حجز ورشة خاصة (مناسبة)
                </button>
              </div>

              <label className="grid gap-1.5 text-xs font-bold text-[#5a4942]">
                اختاري الورشة
                <select
                  value={selectedWorkshopId}
                  onChange={(e) => setSelectedWorkshopId(e.target.value)}
                  className="rounded-xl border border-black/15 bg-[#fcf9f2] px-4 py-3 text-sm font-bold text-[#2b170c] outline-none focus:border-[#e85a6b]"
                >
                  {BLOOM_WORKSHOPS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title} ({w.price} ل.س)
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-xs font-bold text-[#5a4942]">
                  الاسم
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="اكتبي اسمكِ"
                    className="rounded-xl border border-black/15 bg-[#fcf9f2] px-4 py-3 text-sm font-semibold outline-none focus:border-[#e85a6b]"
                  />
                </label>

                <label className="grid gap-1.5 text-xs font-bold text-[#5a4942]">
                  حساب إنستغرام أو رقم واتساب
                  <input
                    type="text"
                    required
                    value={contactHandle}
                    onChange={(e) => setContactHandle(e.target.value)}
                    placeholder="@username أو 09xxxxxxxx"
                    className="rounded-xl border border-black/15 bg-[#fcf9f2] px-4 py-3 text-sm font-semibold outline-none focus:border-[#e85a6b]"
                  />
                </label>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold text-[#5a4942]">عدد المقاعد</p>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setSeatCount(num)}
                      className={`tabular-nums rounded-full px-4 py-2 text-xs font-black transition-colors ${
                        seatCount === num
                          ? 'bg-[#e85a6b] text-white'
                          : 'border border-black/12 bg-[#fcf9f2] text-[#2b170c]'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <label className="grid gap-1.5 text-xs font-bold text-[#5a4942]">
                {bookingType === 'private' ? 'تفاصيل المناسبة والتاريخ المطلوب' : 'ملاحظات إضافية'}
                <input
                  type="text"
                  value={occasionNote}
                  onChange={(e) => setOccasionNote(e.target.value)}
                  placeholder={
                    bookingType === 'private'
                      ? 'عيد ميلاد، توديع عزوبية، اليوم والوقت المفضل…'
                      : 'حساسية طعام، أو طلب خاص…'
                  }
                  className="rounded-xl border border-black/15 bg-[#fcf9f2] px-4 py-3 text-sm font-semibold outline-none focus:border-[#e85a6b]"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-4">
                <div>
                  <span className="text-xs font-bold text-[#6f675a]">الإجمالي التقديري</span>
                  <div className="tabular-nums text-2xl font-black text-[#e85a6b]">
                    {activeWorkshop.price * seatCount} ل.س
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#e85a6b] px-8 py-3.5 text-sm font-black text-white shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  تأكيد حجز المقعد
                </button>
              </div>
            </form>

            {workshopPass && (
              <div className="animate-ticket-pop mt-6 rounded-3xl border-2 border-[#e85a6b]/40 bg-[#fcf9f2] p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b-2 border-dashed border-[#e85a6b]/25 pb-4">
                  <div>
                    <h3 className="text-lg font-black text-[#e85a6b]">
                      بطاقة حجز بلوم روم × تل كافيه
                    </h3>
                    <div className="tabular-nums text-2xl font-black text-[#2b170c]">
                      {workshopPass.ref}
                    </div>
                  </div>
                  <BloomRoomMark size={46} />
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#6f675a]">الاسم</span>
                    <span className="font-bold">{workshopPass.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6f675a]">الورشة</span>
                    <span className="font-bold">{workshopPass.workshopTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6f675a]">عدد المقاعد</span>
                    <span className="tabular-nums font-bold">{workshopPass.seats}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6f675a]">مشروب تل كافيه</span>
                    <span className="font-bold text-[#1a3324]">{workshopPass.drink}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6f675a]">المبلغ لتثبيت الحجز</span>
                    <span className="tabular-nums font-black text-[#e85a6b]">
                      {workshopPass.total} ل.س
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href="https://instagram.com/bloomrsyr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#e85a6b] px-5 py-3 text-xs font-black text-white"
                  >
                    <Instagram className="h-4 w-4" />
                    <span>إرسال عبر إنستغرام DM</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center justify-center rounded-full border border-black/15 bg-white px-5 py-3 text-xs font-black text-[#2b170c]"
                  >
                    {copiedPass ? 'تم نسخ الحجز' : 'نسخ تفاصيل الحجز'}
                  </button>
                  {cafePhone && (
                    <a
                      href={`https://wa.me/${cafePhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                        workshopPass.summaryMsg
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full bg-[#1a3324] px-5 py-3 text-xs font-black text-[#f5a623]"
                    >
                      واتساب الكافيه
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#2b170c] px-5 py-12 text-[#fcf9f2] sm:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 text-center md:flex-row md:text-right">
          <div>
            <div className="flex items-center justify-center gap-2 md:justify-start">
              <span className="text-xl font-black text-[#f4b338]">بلوم روم</span>
              <span className="text-sm text-white/50">×</span>
              <span className="text-lg font-black text-[#f5a623]">تل كافيه</span>
            </div>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-white/75 md:justify-start">
              <MapPin className="h-3.5 w-3.5 text-[#f4b338]" />
              <span>التل، ريف دمشق · Create, Connect, Bloom</span>
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="https://instagram.com/bloomrsyr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white hover:border-[#f4b338]"
            >
              <Instagram className="h-3.5 w-3.5" />
              <span>@bloomrsyr</span>
            </a>
            <button
              type="button"
              onClick={() => onSwitchView('cafe')}
              className="inline-flex items-center gap-2 rounded-full bg-[#f5a623] px-5 py-2.5 text-xs font-black text-[#12100c]"
            >
              <Coffee className="h-3.5 w-3.5" />
              <span>زيارة موقع تل كافيه</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
