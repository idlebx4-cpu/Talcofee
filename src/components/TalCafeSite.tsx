import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Download,
  Gift,
  Lock,
  LogOut,
  MapPin,
  Minus,
  Palette,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { parseNumericPrice, SEATING_ZONES } from '../data/talData';
import {
  prepareOriginalProductImage,
  removeImageBackground,
} from '../utils/bgRemover';
import {
  AppView,
  CartItem,
  CustomerAccount,
  CustomerOrder,
  DeliveryZone,
  Product,
  PromoAd,
  TalStore,
} from '../types/tal';
import {
  CafeProfileDrawer,
  CartCheckoutDrawer,
  OrderTrackerModal,
} from './CafeModals';
import {
  CAFE_STOREFRONT_PHOTO,
  RealisticProductVisual,
  RealisticStorefront,
  TalCafeLogo,
} from './RealisticVisuals';

interface TalCafeSiteProps {
  store: TalStore;
  onUpdateStore: (next: TalStore) => void;
  customer: CustomerAccount | null;
  onUpdateCustomer: (next: CustomerAccount | null) => void;
  orders: CustomerOrder[];
  onUpdateOrders: (next: CustomerOrder[]) => void;
  onSwitchView: (view: AppView) => void;
  adminToken: string | null;
  adminUsername: string;
  adminOpen: boolean;
  onOpenAdmin: () => void;
  onCloseAdmin: () => void;
  onAdminAuthenticated: (token: string, username: string) => void;
  onAdminLogout: () => void;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

const scrollToSection = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
};

const getShortStageWord = (p?: Product): string => {
  if (!p) return 'قهوة';
  const s = `${p.n} ${p.d}`;
  if (/ماتشا|Matcha/i.test(s)) return 'ماتشا';
  if (/موهيتو|Mojito/i.test(s)) return 'موهيتو';
  if (/كركديه|Hibiscus/i.test(s)) return 'كركديه';
  if (/سبانش|Spanish/i.test(s)) return 'سبانش';
  if (/كابتشينو|Cappuccino/i.test(s)) return 'كابتشينو';
  if (/كراميل|Caramel/i.test(s)) return 'كراميل';
  if (/مانجو|Mango/i.test(s)) return 'مانجو';
  if (/باشن|Passion/i.test(s)) return 'باشن';
  if (/شوكليت|Chocolate|موكا|Mocha/i.test(s)) return 'موكا';
  if (/V60/i.test(s)) return 'V60';
  if (/إسبريسو|Espresso/i.test(s)) return 'إسبريسو';
  if (/أمريكانو|Americano/i.test(s)) return 'أمريكانو';
  if (/لاتيه|Latte/i.test(s)) return 'لاتيه';
  if (/كورتادو|Cortado/i.test(s)) return 'كورتادو';
  if (/فلات|Flat/i.test(s)) return 'فلات';
  if (/تركية|Turkish/i.test(s)) return 'تركية';
  if (/شاي كرك|Karak/i.test(s)) return 'كرك';
  if (/روما|Roma/i.test(s)) return 'روما';
  if (/كوكيز|Cookies/i.test(s)) return 'كوكيز';
  if (/كرواسون|Croissants/i.test(s)) return 'كرواسون';
  return 'قهوة';
};

export const TalCafeSite: React.FC<TalCafeSiteProps> = ({
  store,
  onUpdateStore,
  customer,
  onUpdateCustomer,
  orders,
  onUpdateOrders,
  onSwitchView,
  adminToken,
  adminUsername,
  adminOpen,
  onOpenAdmin,
  onCloseAdmin,
  onAdminAuthenticated,
  onAdminLogout,
}) => {
  const activeItems = useMemo(() => store.prods.filter((p) => p.on), [store.prods]);
  const activeAds = useMemo(() => store.ads.filter((a) => a.active), [store.ads]);

  const [liveIdx, setLiveIdx] = useState(0);
  const [adIdx, setAdIdx] = useState(0);
  const [adDir, setAdDir] = useState(1);
  const [adPaused, setAdPaused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [scrolled, setScrolled] = useState(false);

  // Customization Modal + Cart + Checkout + Profile Hub
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [optSize, setOptSize] = useState<'وسط' | 'كبير'>('وسط');
  const [optTemp, setOptTemp] = useState<'ساخن' | 'مثلج'>('ساخن');
  const [optSugar, setOptSugar] = useState<'بدون سكر' | 'وسط' | 'زيادة'>('وسط');
  const [optNotes, setOptNotes] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<CustomerOrder | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  // Table Booking State
  const todayStr = useMemo(() => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }, []);
  const [zoneIdx, setZoneIdx] = useState(0);
  const [guests, setGuests] = useState<string | number>(2);
  const [bookDate, setBookDate] = useState(todayStr);
  const [bookTime, setBookTime] = useState('');
  const [bookName, setBookName] = useState('');
  const [bookPhone, setBookPhone] = useState('');
  const [bookNotes, setBookNotes] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [ticket, setTicket] = useState<{
    ref: string;
    name: string;
    zone: string;
    guests: string | number;
    date: string;
    time: string;
    waHref: string;
  } | null>(null);

  // Admin Panel State (Visible ONLY when server-verified adminToken exists in memory)
  const [adminTab, setAdminTab] = useState<'p' | 'c' | 'a' | 'o' | 'z' | 's' | 'b'>('p');
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [prodOriginalImg, setProdOriginalImg] = useState<string>('');
  const [prodRemoveBg, setProdRemoveBg] = useState<boolean>(true);
  const [prodBgTolerance, setProdBgTolerance] = useState<number>(38);
  const [prodImgBusy, setProdImgBusy] = useState<boolean>(false);
  const [prodImgError, setProdImgError] = useState<string>('');
  const [credCurrPass, setCredCurrPass] = useState('');
  const [credNewUser, setCredNewUser] = useState('');
  const [credNewPass, setCredNewPass] = useState('');
  const [credMsg, setCredMsg] = useState('');
  const [credBusy, setCredBusy] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newAdTitle, setNewAdTitle] = useState('');
  const [newAdSub, setNewAdSub] = useState('');
  const [newAdCta, setNewAdCta] = useState('اكتشف الآن');
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneFee, setNewZoneFee] = useState('30');
  const [importJson, setImportJson] = useState('');
  const [zipExporting, setZipExporting] = useState(false);

  // Turntable Stage Controls & Physics
  const [stageSize, setStageSize] = useState<'وسط' | 'كبير'>('وسط');
  const [stageQty, setStageQty] = useState(1);
  const [facadePreviewOpen, setFacadePreviewOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const plateRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const heroFootRef = useRef<HTMLDivElement | null>(null);
  const adsWrapRef = useRef<HTMLDivElement | null>(null);
  const mainBodyRef = useRef<HTMLDivElement | null>(null);
  const adDragStartXRef = useRef<number | null>(null);
  const ringboxRef = useRef<HTMLDivElement | null>(null);
  const turnContainerRef = useRef<HTMLDivElement | null>(null);
  const slotsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const userDrivenRef = useRef(false);
  const turnStateRef = useRef({
    p: 0,
    aim: 0,
    lastP: 0,
    lean: 0,
    spinning: false,
    dragged: false,
  });

  const N = activeItems.length;
  const V = N < 2 ? N : N * Math.ceil(5 / N);
  const currentDrink = activeItems[mod(liveIdx, Math.max(N, 1))] || activeItems[0];
  const stageWord = getShortStageWord(currentDrink);
  const stagePrice = currentDrink
    ? parseNumericPrice(currentDrink.p) +
      (currentDrink.c !== 'المخبوزات' && stageSize === 'كبير' ? 30 : 0)
    : 0;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 2400);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Medium-speed gradual entrance reveal focused on the 3D cups showcase
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.from(headerRef.current, {
          opacity: 0,
          y: -14,
          duration: 0.85,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
      if (plateRef.current) {
        gsap.from(plateRef.current, {
          opacity: 0,
          scale: 0.84,
          duration: 1.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
      if (wordRef.current) {
        gsap.fromTo(
          wordRef.current,
          { opacity: 0, y: 22 },
          {
            opacity: 0.14,
            y: 0,
            duration: 1.15,
            delay: 0.1,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }
      if (turnContainerRef.current) {
        gsap.from(turnContainerRef.current, {
          opacity: 0,
          y: 30,
          scale: 0.94,
          duration: 1.05,
          delay: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }
      if (pillRef.current) {
        gsap.from(pillRef.current, {
          opacity: 0,
          y: 16,
          scale: 0.92,
          duration: 0.85,
          delay: 0.34,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
      if (heroFootRef.current) {
        gsap.from(heroFootRef.current, {
          opacity: 0,
          y: 22,
          duration: 0.9,
          delay: 0.28,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
      if (adsWrapRef.current) {
        gsap.from(adsWrapRef.current, {
          opacity: 0,
          y: 18,
          duration: 0.9,
          delay: 0.42,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
      if (mainBodyRef.current) {
        gsap.from(mainBodyRef.current, {
          opacity: 0,
          y: 20,
          duration: 0.95,
          delay: 0.52,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
    });
    return () => ctx.revert();
  }, []);

  const stepAd = (delta: number) => {
    if (activeAds.length < 2) return;
    setAdDir(delta >= 0 ? 1 : -1);
    setAdIdx((prev) => mod(prev + delta, activeAds.length));
  };

  useEffect(() => {
    if (activeAds.length < 2 || adPaused) return;
    const id = window.setInterval(() => {
      setAdDir(1);
      setAdIdx((prev) => (prev + 1) % activeAds.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [activeAds.length, adPaused, adIdx]);

  const openProductCustomizer = (p: Product) => {
    const isColdDefault = /آيس|بارد|موهيتو|كركديه|مانجو|باشن|Iced|Mojito|Hibiscus|🧊|🍹/i.test(
      `${p.n} ${p.d} ${p.e}`
    );
    setOptSize('وسط');
    setOptTemp(isColdDefault ? 'مثلج' : 'ساخن');
    setOptSugar('وسط');
    setOptNotes('');
    setModalProduct(p);
  };

  const handleAddToCart = () => {
    if (!modalProduct) return;
    const base = parseNumericPrice(modalProduct.p);
    const unitPrice = base + (optSize === 'كبير' ? 30 : 0);
    const newItem: CartItem = {
      cartId: `${modalProduct.id}-${optSize}-${optTemp}-${optSugar}-${Date.now()}`,
      product: modalProduct,
      size: optSize,
      temp: optTemp,
      sugar: optSugar,
      notes: optNotes.trim(),
      qty: 1,
      unitPrice,
    };
    setCart((prev) => [...prev, newItem]);
    setModalProduct(null);
    showToast(`تمت إضافة "${modalProduct.n}" إلى السلة`);
  };

  const handleQuickStageAdd = () => {
    if (!currentDrink) return;
    userDrivenRef.current = true;
    const isColdDefault = /آيس|بارد|موهيتو|كركديه|مانجو|باشن|ماتشا|Iced|Mojito|Hibiscus|🧊|🍹/i.test(
      `${currentDrink.n} ${currentDrink.d} ${currentDrink.e}`
    );
    const sz = currentDrink.c === 'المخبوزات' ? 'وسط' : stageSize;
    const newItem: CartItem = {
      cartId: `${currentDrink.id}-${sz}-${Date.now()}`,
      product: currentDrink,
      size: sz,
      temp: isColdDefault ? 'مثلج' : 'ساخن',
      sugar: 'وسط',
      notes: '',
      qty: stageQty,
      unitPrice: stagePrice,
    };
    setCart((prev) => [...prev, newItem]);
    setStageQty(1);
    showToast(`تمت إضافة ${stageQty} × "${currentDrink.n}" إلى السلة`);
  };

  const handlePlaceOrder = (payload: {
    fulfillment: 'dine_in' | 'takeaway' | 'delivery';
    zone?: DeliveryZone;
    paymentMethod: 'cash' | 'sham_cash';
    receiptNumber?: string;
    customerName: string;
    customerPhone: string;
  }) => {
    const subtotal = cart.reduce((s, item) => s + item.unitPrice * item.qty, 0);
    const deliveryFee = payload.zone ? payload.zone.fee : 0;
    const rewardReady = Boolean(customer && customer.loyaltyDrinks >= 9 && cart.length > 0);
    const cheapestDrink = cart.length ? Math.min(...cart.map((c) => c.unitPrice)) : 0;
    const discount = rewardReady ? cheapestDrink : 0;
    const total = Math.max(0, subtotal - discount + deliveryFee);
    const drinkQtyAdded = cart.reduce((s, item) => s + item.qty, 0);

    const newOrder: CustomerOrder = {
      id: 'ORD-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
      createdAt: new Date().toISOString(),
      items: cart,
      fulfillment: payload.fulfillment,
      deliveryZoneName: payload.zone?.name,
      deliveryFee,
      paymentMethod: payload.paymentMethod,
      receiptNumber: payload.receiptNumber,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      subtotal,
      discount,
      total,
      status: 'received',
    };

    onUpdateOrders([newOrder, ...orders]);
    if (customer) {
      const nextLoyalty = rewardReady
        ? Math.max(0, customer.loyaltyDrinks - 9 + drinkQtyAdded)
        : Math.min(9, customer.loyaltyDrinks + drinkQtyAdded);
      onUpdateCustomer({ ...customer, loyaltyDrinks: nextLoyalty });
    }
    setCart([]);
    setCartOpen(false);
    setTrackedOrder(newOrder);
  };

  const handleAdCta = (ad: PromoAd) => {
    if (ad.action === 'workshop') onSwitchView('workshop');
    else if (ad.action === 'menu') scrollToSection('menu');
    else if (ad.action === 'book') scrollToSection('book');
    else if (ad.action === 'product' && ad.productId) {
      const prod = store.prods.find((p) => p.id === ad.productId);
      if (prod) openProductCustomizer(prod);
    }
  };

  // Weighted 3D Turntable Layout & Easing inspired by Yuka Lab turntable
  const getGap = () => window.innerWidth * (window.innerWidth < 760 ? 0.45 : 0.44);
  const off = (k: number, p: number) => {
    const d = mod(k - p, V);
    return d >= V / 2 ? d - V : d;
  };

  const layoutTurntable = () => {
    if (!V || !ringboxRef.current) return;
    const stp = 360 / V;
    const rad = (stp * Math.PI) / 180;
    const Rx = V > 1 ? getGap() / Math.sin(rad) : 0;
    const sigma = stp * 1.458;
    const lift = ringboxRef.current.clientHeight * 0.16;
    const st = turnStateRef.current;
    const v = st.p - st.lastP;
    st.lastP = st.p;
    st.lean += (Math.max(-2.5, Math.min(2.5, v * 58)) - st.lean) * 0.18;
    if (Math.abs(st.lean) < 0.01) st.lean = 0;

    for (let i = 0; i < V; i++) {
      const el = slotsRef.current[i];
      if (!el) continue;
      const o = off(i, st.p);
      const deg = o * stp;
      const a = (deg * Math.PI) / 180;
      const q = deg / sigma;
      const near = Math.exp(-q * q);
      const x = Math.sin(a) * Rx * -1;

      el.style.transform = `translate3d(${x}px, ${-(1 - near) * lift}px, 0) rotate(${(
        -st.lean * near
      ).toFixed(3)}deg) scale(${0.2 + near * 0.8})`;
      el.style.opacity = (0.1 + 0.9 * Math.pow(near, 1.475)).toFixed(3);
      const bl = Math.min(((1 - near) / 0.375) * 6.5, 8);
      el.style.filter = bl > 0.25 ? `blur(${bl.toFixed(1)}px)` : 'none';
      el.style.zIndex = String(Math.round(near * 100));
      const hit = near > 0.3;
      el.style.pointerEvents = hit ? 'auto' : 'none';
      el.classList.toggle('lit', hit);
      el.tabIndex = near > 0.8 ? 0 : -1;
    }
  };

  const spinTo = (target: number, carried = false, slow = false) => {
    const st = turnStateRef.current;
    st.aim = target;
    gsap.killTweensOf(st);
    const mv = st.spinning || carried;
    st.spinning = true;
    gsap.to(st, {
      p: target,
      duration: mv ? 1.0 : slow ? 1.65 : 1.25,
      ease: mv ? 'power3.out' : 'power2.inOut',
      onUpdate: layoutTurntable,
      onComplete: () => {
        st.p = st.aim = st.lastP = mod(target, V);
        st.lean = 0;
        st.spinning = false;
        layoutTurntable();
      },
    });
  };

  const stepBy = (delta: number, isAuto = false) => {
    if (N < 2) return;
    if (!isAuto) userDrivenRef.current = true;
    const target = Math.round(turnStateRef.current.aim) + delta;
    setLiveIdx(mod(target, N));
    if (wordRef.current) {
      gsap.fromTo(
        wordRef.current,
        { yPercent: delta > 0 ? 35 : -35, opacity: 0 },
        { yPercent: 0, opacity: 0.14, duration: 0.65, ease: 'expo.out', overwrite: true }
      );
    }
    if (pillRef.current) {
      gsap.fromTo(
        pillRef.current,
        { scale: 0.92, opacity: 0.5 },
        { scale: 1, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: true }
      );
    }
    spinTo(target, !isAuto, isAuto);
  };

  useEffect(() => {
    turnStateRef.current.p =
      turnStateRef.current.aim =
      turnStateRef.current.lastP =
        mod(liveIdx, Math.max(V, 1));
    layoutTurntable();
    const onResize = () => layoutTurntable();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [N, V]);

  useEffect(() => {
    const turnEl = turnContainerRef.current;
    if (!turnEl || N < 2) return;
    let pointerId: number | null = null;
    let x0 = 0;
    let p0 = 0;
    let gVal = 1;

    const onDown = (e: PointerEvent) => {
      if (
        (e.pointerType === 'mouse' && e.button !== 0) ||
        (e.target as HTMLElement).closest('button.tal-arrow')
      ) {
        return;
      }
      userDrivenRef.current = true;
      pointerId = e.pointerId;
      x0 = e.clientX;
      p0 = turnStateRef.current.p;
      gVal = getGap();
      turnStateRef.current.dragged = false;
    };

    const onMove = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      let dx = e.clientX - x0;
      if (Math.abs(dx) > 6 && !turnStateRef.current.dragged) {
        turnStateRef.current.dragged = true;
        gsap.killTweensOf(turnStateRef.current);
        turnStateRef.current.spinning = false;
        x0 = e.clientX;
        dx = 0;
        p0 = turnStateRef.current.p;
      }
      if (turnStateRef.current.dragged) {
        turnStateRef.current.p = p0 + dx / gVal;
        layoutTurntable();
      }
    };

    const onUp = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      pointerId = null;
      if (!turnStateRef.current.dragged) return;
      const d = turnStateRef.current.p - p0;
      const steps =
        Math.abs(d) < 0.18
          ? 0
          : d > 0
          ? Math.max(1, Math.round(d))
          : Math.min(-1, Math.round(d));
      const target = Math.round(p0) + steps;
      setLiveIdx(mod(target, N));
      spinTo(target, true, false);
      window.setTimeout(() => {
        turnStateRef.current.dragged = false;
      }, 0);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test((e.target as HTMLElement).tagName)) return;
      if (e.key === 'ArrowRight') stepBy(-1);
      if (e.key === 'ArrowLeft') stepBy(1);
    };

    turnEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      turnEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [N, V]);

  // Shop-window gentle auto rotation until customer interacts (like Yuka Lab)
  useEffect(() => {
    if (N < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let stageVisible = true;
    const timer = window.setInterval(() => {
      if (userDrivenRef.current || !stageVisible || document.hidden) return;
      if (modalProduct || cartOpen || profileOpen || facadePreviewOpen) return;
      stepBy(1, true);
    }, 4500);

    let io: IntersectionObserver | null = null;
    if (stageRef.current && window.IntersectionObserver) {
      io = new IntersectionObserver(
        (entries) => {
          stageVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.3 }
      );
      io.observe(stageRef.current);
    }

    return () => {
      window.clearInterval(timer);
      io?.disconnect();
    };
  }, [N, modalProduct, cartOpen, profileOpen, facadePreviewOpen]);

  const visibleCats = useMemo(() => {
    const list = [...store.cats];
    store.prods.forEach((p) => {
      if (p.on && !list.includes(p.c)) list.push(p.c);
    });
    return selectedCategory === 'الكل' ? list : list.filter((c) => c === selectedCategory);
  }, [selectedCategory, store.cats, store.prods]);

  const timeSlots = useMemo(() => {
    const now = new Date();
    const nowMinutes =
      (now.getHours() < 8 ? now.getHours() + 24 : now.getHours()) * 60 + now.getMinutes();
    const list: Array<{ label: string; disabled: boolean }> = [];
    for (let h = 8; h < 26; h++) {
      for (const m of [0, 30]) {
        const hour12 = h % 12 || 12;
        const suffix = h % 24 < 12 ? ' ص' : ' م';
        const label = `${hour12}:${m ? '30' : '00'}${suffix}${h >= 24 ? ' (بعد منتصف الليل)' : ''}`;
        const disabled = bookDate === todayStr && h * 60 + m <= nowMinutes;
        list.push({ label, disabled });
      }
    }
    return list;
  }, [bookDate, todayStr]);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTime) {
      setBookingError('يرجى اختيار وقت الحجز أولاً.');
      return;
    }
    setBookingError('');
    const ref = 'TAL-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const zone = SEATING_ZONES[zoneIdx].title;
    const msg = `حجز جديد في تل كافيه\nرقم الحجز: ${ref}\nالاسم: ${bookName}\nالواتساب: ${bookPhone}\nالجلسة: ${zone}\nعدد الأشخاص: ${guests}\nالتاريخ: ${bookDate}\nالوقت: ${bookTime}\nملاحظات: ${bookNotes || '—'}`;
    const phoneDigits = store.set.phone.replace(/\D/g, '');
    const waHref = phoneDigits
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}`
      : `https://instagram.com/${store.set.ig.replace('@', '')}`;
    setTicket({ ref, name: bookName, zone, guests, date: bookDate, time: bookTime, waHref });
  };

  const startEditProduct = (prod: Product) => {
    setEditingProd({ ...prod });
    setProdOriginalImg(prod.img || '');
    setProdRemoveBg(!prod.img);
    setProdBgTolerance(38);
    setProdImgError('');
  };

  const applyProductBgProcessing = async (
    baseSrc: string,
    shouldRemove: boolean,
    tolerance: number
  ) => {
    if (!baseSrc) return;
    if (!shouldRemove) {
      setEditingProd((prev) => (prev ? { ...prev, img: baseSrc } : prev));
      return;
    }
    setProdImgBusy(true);
    setProdImgError('');
    try {
      const processed = await removeImageBackground(baseSrc, tolerance);
      setEditingProd((prev) => (prev ? { ...prev, img: processed } : prev));
    } catch (err) {
      setProdImgError(err instanceof Error ? err.message : 'تعذر إزالة الخلفية');
    } finally {
      setProdImgBusy(false);
    }
  };

  const handleProductImageUpload = async (file: File | undefined) => {
    if (!file || !editingProd) return;
    setProdImgBusy(true);
    setProdImgError('');
    try {
      const origUrl = await prepareOriginalProductImage(file);
      setProdOriginalImg(origUrl);
      if (prodRemoveBg) {
        const cleaned = await removeImageBackground(origUrl, prodBgTolerance);
        setEditingProd((prev) => (prev ? { ...prev, img: cleaned } : prev));
      } else {
        setEditingProd((prev) => (prev ? { ...prev, img: origUrl } : prev));
      }
    } catch (err) {
      setProdImgError(err instanceof Error ? err.message : 'تعذر رفع الصورة');
    } finally {
      setProdImgBusy(false);
    }
  };

  const handleChangeAdminCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setCredBusy(true);
    setCredMsg('');
    try {
      const res = await fetch('/api/admin/change-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          currentPassword: credCurrPass,
          newUsername: credNewUser.trim() || adminUsername,
          newPassword: credNewPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCredMsg(data?.error || 'تعذر تحديث بيانات الدخول');
        return;
      }
      if (data.token) {
        onAdminAuthenticated(data.token, data.username || adminUsername);
      }
      setCredCurrPass('');
      setCredNewPass('');
      setCredNewUser('');
      setCredMsg('تم تحديث بيانات لوحة التحكم بنجاح');
    } catch {
      setCredMsg('تعذر الاتصال بالخادم');
    } finally {
      setCredBusy(false);
    }
  };

  const totalCartItems = cart.reduce((s, item) => s + item.qty, 0);
  const currentAd = activeAds[adIdx % Math.max(activeAds.length, 1)];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1c241f]">
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1f3b28] px-4 py-2 text-xs font-semibold text-white shadow-lg md:bottom-6">
          {toastMsg}
        </div>
      )}

      {/* Calm Single-Tier Three-Zone Header */}
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-black/8 bg-[#faf8f5]/92 backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-5 py-3 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <TalCafeLogo size={34} />
            <span className="text-base font-bold text-[#1c241f]">تل كافيه</span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-[#4f5852]">
            <button
              type="button"
              onClick={() => scrollToSection('menu')}
              className="hover:text-[#1f3b28] transition-colors whitespace-nowrap shrink-0"
            >
              المنيو
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('book')}
              className="hover:text-[#1f3b28] transition-colors whitespace-nowrap shrink-0"
            >
              الحجوزات
            </button>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="inline-flex items-center gap-1.5 text-[#1f3b28] hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
            >
              <User className="h-3.5 w-3.5" />
              <span>المقهى</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchView('workshop')}
              className="text-[#b3515f] hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
            >
              الورشة التعاونية
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="سلة الطلبات"
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1f3b28] ring-1 ring-black/10 transition-colors hover:bg-[#f3efe8]"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalCartItems > 0 && (
                <span className="tabular-nums absolute -left-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1f3b28] px-1 text-[10px] font-bold text-white">
                  {totalCartItems}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('book')}
              className="rounded-full bg-[#1f3b28] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162b1d] whitespace-nowrap shrink-0"
            >
              احجز طاولة
            </button>
          </div>
        </div>
      </header>

      {/* Inspired 3D Turntable Stage */}
      <section
        ref={stageRef}
        className="tal-stage relative flex flex-col justify-between overflow-hidden pt-20 pb-8"
        style={{ '--c': currentDrink?.col || '#1f3b28' } as React.CSSProperties}
      >
        <div
          ref={turnContainerRef}
          className="turn relative z-10 mx-auto flex w-full max-w-[1200px] items-center justify-center select-none touch-pan-y min-h-[280px] sm:min-h-[395px]"
        >
          <div
            ref={ringboxRef}
            className="tal-ringbox relative flex h-[270px] w-full items-center justify-center sm:h-[380px]"
          >
            {/* Glowing Elliptical Turntable Floor Plate */}
            <div ref={plateRef} className="tal-plate" aria-hidden="true" />

            {/* Subtle Giant Watermark Flavor Word Behind Front Cup */}
            <div
              ref={wordRef}
              aria-hidden="true"
              className="tal-word pointer-events-none absolute inset-x-0 top-1/2 z-[1] -translate-y-1/2 select-none text-center text-[21vw] font-black leading-none tracking-tight sm:text-[150px]"
            >
              {stageWord}
            </div>

            {Array.from({ length: V }).map((_, k) => {
              const it = activeItems[k % N];
              if (!it) return null;
              return (
                <button
                  key={`${it.id}-${k}`}
                  ref={(el) => {
                    slotsRef.current[k] = el;
                  }}
                  type="button"
                  aria-label={it.n}
                  onClick={() => {
                    if (turnStateRef.current.dragged) return;
                    const o = Math.round(off(k, turnStateRef.current.p));
                    if (o === 0) openProductCustomizer(it);
                    else stepBy(o > 0 ? 1 : -1);
                  }}
                  className="tal-slot absolute bottom-[7%] left-1/2 -ml-[95px] flex h-[230px] w-[190px] cursor-pointer items-end justify-center sm:-ml-[130px] sm:h-[340px] sm:w-[260px]"
                >
                  <div className="tal-visual h-full w-full">
                    <RealisticProductVisual product={it} />
                  </div>
                </button>
              );
            })}

            {/* Floating Price & Size Pill Anchored at Center Cup Base */}
            {currentDrink && (
              <div
                ref={pillRef}
                className="pointer-events-none absolute bottom-[2%] left-1/2 z-[110] flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 shadow-[0_12px_26px_rgba(28,36,31,0.14)] ring-1 ring-black/6"
              >
                <b className="tabular-nums text-xs font-bold text-[#1f3b28]">
                  {stagePrice} {store.set.cur}
                </b>
                <span className="text-[10px] font-medium text-[#767f79]">
                  {currentDrink.c === 'المخبوزات' ? 'طازج' : stageSize}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="المشروب السابق"
            className="tal-arrow absolute right-4 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#1f3b28] ring-1 ring-black/10 backdrop-blur-sm transition-colors hover:bg-[#1f3b28] hover:text-white sm:right-10"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="المشروب التالي"
            className="tal-arrow absolute left-4 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#1f3b28] ring-1 ring-black/10 backdrop-blur-sm transition-colors hover:bg-[#1f3b28] hover:text-white sm:left-10"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Calm Hero Drink Foot + Direct Size & Quick-Add Controls */}
        <div
          ref={heroFootRef}
          className="relative z-10 mx-auto flex w-full max-w-lg flex-col items-center px-5 pt-2 text-center"
        >
          <h1 className="text-xl font-bold text-[#1c241f] sm:text-2xl">
            {currentDrink?.n}
          </h1>
          <p className="mt-1 text-xs text-[#636c66] sm:text-sm">
            {currentDrink?.d}
          </p>

          {currentDrink && currentDrink.c !== 'المخبوزات' && (
            <div className="mt-3 flex items-center gap-1.5">
              {(['وسط', 'كبير'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    userDrivenRef.current = true;
                    setStageSize(sz);
                  }}
                  className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition-colors ${
                    stageSize === sz
                      ? 'bg-[#1f3b28] text-white'
                      : 'bg-white/75 text-[#4f5852] ring-1 ring-black/10 hover:text-[#1c241f]'
                  }`}
                >
                  {sz} {sz === 'كبير' ? '(+30)' : ''}
                </button>
              ))}
            </div>
          )}

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            {/* Compact Quantity Stepper */}
            <div className="flex items-center gap-1 rounded-full bg-white/85 p-1 ring-1 ring-black/10">
              <button
                type="button"
                aria-label="تقليل الكمية"
                disabled={stageQty <= 1}
                onClick={() => {
                  userDrivenRef.current = true;
                  setStageQty((q) => Math.max(1, q - 1));
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#1f3b28] hover:bg-[#f3efe8] disabled:opacity-30"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="tabular-nums min-w-[22px] text-center text-xs font-bold text-[#1c241f]">
                {stageQty}
              </span>
              <button
                type="button"
                aria-label="زيادة الكمية"
                disabled={stageQty >= 12}
                onClick={() => {
                  userDrivenRef.current = true;
                  setStageQty((q) => Math.min(12, q + 1));
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#1f3b28] hover:bg-[#f3efe8] disabled:opacity-30"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleQuickStageAdd}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1f3b28] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162b1d]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>أضف إلى السلة</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('menu')}
              className="inline-flex items-center rounded-full border border-black/12 bg-white px-4 py-2 text-xs font-semibold text-[#1c241f] transition-colors hover:bg-[#f3efe8]"
            >
              تصفح المنيو
            </button>
          </div>

          <p className="mt-2.5 text-[10px] font-medium text-[#767f79] sm:hidden">
            اسحب لتدوير القرص · انقر على الكوب للتخصيص
          </p>
        </div>

        {/* Full-Width Cinematic Promo Ads Bar (2s auto-slide + swipe/arrows flip) */}
        {currentAd && (
          <div
            ref={adsWrapRef}
            onMouseEnter={() => setAdPaused(true)}
            onMouseLeave={() => setAdPaused(false)}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest('button, a')) return;
              adDragStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (adDragStartXRef.current === null) return;
              const dx = e.clientX - adDragStartXRef.current;
              adDragStartXRef.current = null;
              if (Math.abs(dx) > 36) {
                stepAd(dx < 0 ? 1 : -1);
              }
            }}
            className="relative z-20 mt-6 w-full select-none border-y border-black/8 bg-white/95 shadow-xs backdrop-blur-xs touch-pan-y"
          >
            <div className="flex w-full items-center gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-3.5">
              {activeAds.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepAd(-1)}
                  aria-label="الإعلان السابق"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f5f2eb] text-[#1f3b28] ring-1 ring-black/8 transition-colors hover:bg-[#1f3b28] hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}

              <div className="relative min-h-[62px] flex-1 overflow-hidden sm:min-h-[64px]">
                <AnimatePresence initial={false} custom={adDir} mode="popLayout">
                  <motion.div
                    key={currentAd.id}
                    custom={adDir}
                    variants={{
                      enter: (dir: number) => ({
                        x: dir * 64,
                        opacity: 0,
                        scale: 0.99,
                        filter: 'blur(2px)',
                      }),
                      center: {
                        x: 0,
                        opacity: 1,
                        scale: 1,
                        filter: 'blur(0px)',
                      },
                      exit: (dir: number) => ({
                        x: dir * -64,
                        opacity: 0,
                        scale: 0.99,
                        filter: 'blur(2px)',
                      }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: 0.48,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {currentAd.id === 'ad-cafe-facade' ? (
                        <button
                          type="button"
                          onClick={() => setFacadePreviewOpen(true)}
                          aria-label="عرض صورة تل كافيه بالحجم الكامل"
                          className="group relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-[#0a0b09] ring-1 ring-black/10 sm:h-16 sm:w-20"
                        >
                          <img
                            src={CAFE_STOREFRONT_PHOTO}
                            alt="صورة واجهة تل كافيه"
                            draggable={false}
                            className="h-full w-full object-cover object-[50%_44%] scale-[1.05] transition-transform duration-300 group-hover:scale-[1.12] select-none"
                          />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setFacadePreviewOpen(true)}
                          aria-label="عرض صورة تل كافيه بالحجم الكامل"
                          className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl ring-1 ring-black/8 sm:h-16 sm:w-20"
                          style={{
                            backgroundColor:
                              currentAd.action === 'workshop'
                                ? '#fcf1f3'
                                : currentAd.id === 'ad-loyalty'
                                ? '#edf4ef'
                                : '#fbf4e6',
                          }}
                        >
                          {currentAd.action === 'workshop' ? (
                            <Palette className="h-6 w-6 text-[#c86472]" />
                          ) : currentAd.id === 'ad-loyalty' ? (
                            <Gift className="h-6 w-6 text-[#1f3b28]" />
                          ) : (
                            <Sparkles className="h-6 w-6 text-[#b69458]" />
                          )}
                        </button>
                      )}

                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold text-[#9a7b43]">
                          إعلانات تل كافيه
                        </div>
                        <h2 className="truncate text-xs font-bold text-[#1c241f] sm:text-sm">
                          {currentAd.title}
                        </h2>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#636c66]">
                          {currentAd.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          currentAd.id === 'ad-cafe-facade'
                            ? scrollToSection('story')
                            : handleAdCta(currentAd)
                        }
                        className="rounded-full bg-[#f3efe8] px-4 py-1.5 text-[11px] font-bold text-[#1f3b28] transition-colors hover:bg-[#1f3b28] hover:text-white whitespace-nowrap"
                      >
                        {currentAd.ctaLabel}
                      </button>

                      {activeAds.length > 1 && (
                        <div className="flex items-center gap-1.5">
                          {activeAds.map((a, idx) => (
                            <button
                              key={a.id}
                              type="button"
                              aria-label={`عرض الإعلان ${idx + 1}`}
                              onClick={() => {
                                const cur = mod(adIdx, activeAds.length);
                                setAdDir(idx >= cur ? 1 : -1);
                                setAdIdx(idx);
                              }}
                              className={`h-1.5 rounded-full transition-all ${
                                idx === adIdx % activeAds.length
                                  ? 'w-4 bg-[#1f3b28]'
                                  : 'w-1.5 bg-black/15'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {activeAds.length > 1 && (
                <button
                  type="button"
                  onClick={() => stepAd(1)}
                  aria-label="الإعلان التالي"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f5f2eb] text-[#1f3b28] ring-1 ring-black/8 transition-colors hover:bg-[#1f3b28] hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}
            </div>

            {activeAds.length > 1 && !adPaused && (
              <motion.div
                key={`ad-progress-${adIdx}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2, ease: 'linear' }}
                style={{ transformOrigin: '100% 50%' }}
                className="h-[2px] w-full bg-[#b69458]/60"
              />
            )}
          </div>
        )}

        {/* Crisp Lightbox Preview for Cafe Photo from Ads */}
        {facadePreviewOpen && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setFacadePreviewOpen(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          >
            <div className="relative w-full max-w-[390px] overflow-hidden rounded-3xl bg-[#0a0b09] shadow-2xl ring-1 ring-white/15">
              <button
                type="button"
                onClick={() => setFacadePreviewOpen(false)}
                aria-label="إغلاق"
                className="absolute left-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="h-[560px] overflow-hidden bg-[#080807]">
                <img
                  src={CAFE_STOREFRONT_PHOTO}
                  alt="تل كافيه التل"
                  className="h-full w-full object-cover object-[50%_32%]"
                />
              </div>
              <div className="flex items-center justify-between bg-[#141915] px-5 py-3.5 text-xs text-white">
                <span className="font-semibold text-[#d8bc82]">تل كافيه · التل، ريف دمشق</span>
                <button
                  type="button"
                  onClick={() => {
                    setFacadePreviewOpen(false);
                    scrollToSection('story');
                  }}
                  className="rounded-full bg-[#1f3b28] px-3.5 py-1 text-[11px] font-semibold text-white"
                >
                  قسم قصتنا
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Main Content */}
      <div
        ref={mainBodyRef}
        className="mx-auto max-w-[1200px] space-y-16 px-5 pb-16 pt-10 sm:px-8"
      >
        {/* MENU SECTION */}
        <section id="menu">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] font-semibold text-[#767f79]">قائمة المشروبات</p>
              <h2 className="mt-0.5 text-xl font-bold text-[#1c241f] sm:text-2xl">
                {store.set.tag}
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#f1ede5] p-1">
              {['الكل', ...store.cats].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#1f3b28] text-white'
                      : 'text-[#4f5852] hover:text-[#1c241f]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 space-y-10">
            {visibleCats.map((cat) => {
              const list = store.prods.filter((p) => p.on && p.c === cat);
              if (!list.length) return null;
              return (
                <div key={cat}>
                  <div className="mb-4 flex items-baseline justify-between border-b border-black/8 pb-2.5">
                    <h3 className="text-base font-bold text-[#1c241f]">{cat}</h3>
                    <span className="tabular-nums text-[11px] text-[#767f79]">
                      {list.length} أصناف
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {list.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => openProductCustomizer(p)}
                        className="group flex flex-col overflow-hidden rounded-2xl bg-white p-2 text-right ring-1 ring-black/6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-[#f5f2eb] p-2.5 sm:h-48">
                          <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]">
                            <RealisticProductVisual product={p} />
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between px-2 pb-1.5 pt-2.5">
                          <div>
                            <span className="text-xs font-bold text-[#1c241f] sm:text-sm">
                              {p.n}
                            </span>
                            {p.b && (
                              <p className="mt-0.5 text-[10px] font-semibold text-[#9a7b43]">
                                {p.b}
                              </p>
                            )}
                          </div>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-[#767f79]">
                            <div className="flex items-baseline gap-1">
                              <span className="tabular-nums text-sm font-bold text-[#1f3b28]">
                                {p.p}
                              </span>
                              <span>{store.set.cur}</span>
                            </div>
                            <span className="font-semibold text-[#1f3b28]">+ أضف</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* TABLE RESERVATION SECTION */}
        <section id="book" className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <p className="text-[11px] font-semibold text-[#767f79]">حجز الطاولات</p>
              <h2 className="mt-0.5 text-xl font-bold text-[#1c241f] sm:text-2xl">
                احجز طاولتك في تل كافيه
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#636c66] sm:text-sm">
                اختر نوع الجلسة والوقت المناسب، وسنؤكد حجزك مباشرة عبر واتساب.
              </p>
            </div>

            <div className="rounded-2xl border border-[#d66d7a]/20 bg-[#fcf9f2] p-5">
              <p className="text-[11px] font-semibold text-[#b3515f]">Bloom Room × Tal Cafe</p>
              <h3 className="mt-1 text-sm font-bold text-[#1c241f]">
                ورشة تزيين الكيك والرسم التعاونية
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#636c66]">
                احجزي مقعدكِ في ورشات التزيين والرسم مع مشروب مجاني من تل كافيه.
              </p>
              <button
                type="button"
                onClick={() => onSwitchView('workshop')}
                className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#c86472] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#b3515f]"
              >
                <Palette className="h-3.5 w-3.5" />
                <span>دخول الورشة التعاونية</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleBookingSubmit}
              className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-black/6"
            >
              <div>
                <p className="mb-2 text-xs font-semibold text-[#4f5852]">منطقة الجلوس</p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {SEATING_ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setZoneIdx(z.id)}
                      className={`rounded-xl border p-3 text-right transition-colors ${
                        zoneIdx === z.id
                          ? 'border-[#1f3b28] bg-[#1f3b28]/6'
                          : 'border-black/10 hover:border-black/25'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#1c241f]">{z.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#767f79]">{z.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs font-semibold text-[#4f5852]">
                  الاسم
                  <input
                    type="text"
                    required
                    value={bookName}
                    onChange={(e) => setBookName(e.target.value)}
                    placeholder="الاسم الكامل"
                    className="rounded-xl border border-black/12 bg-[#faf8f5] px-3.5 py-2.5 text-xs text-[#1c241f] outline-none focus:border-[#1f3b28]"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-[#4f5852]">
                  رقم الواتساب
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={bookPhone}
                    onChange={(e) => setBookPhone(e.target.value)}
                    placeholder="09xxxxxxxx"
                    className="rounded-xl border border-black/12 bg-[#faf8f5] px-3.5 py-2.5 text-xs text-[#1c241f] outline-none focus:border-[#1f3b28]"
                  />
                </label>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#4f5852]">عدد الأشخاص</p>
                <div className="flex flex-wrap gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, '10+'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGuests(g)}
                      className={`tabular-nums rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        guests === g
                          ? 'bg-[#1f3b28] text-white'
                          : 'border border-black/10 bg-[#faf8f5] text-[#1c241f]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs font-semibold text-[#4f5852]">
                  التاريخ
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={bookDate}
                    onChange={(e) => {
                      setBookDate(e.target.value);
                      setBookTime('');
                    }}
                    className="rounded-xl border border-black/12 bg-[#faf8f5] px-3.5 py-2.5 text-xs text-[#1c241f] outline-none focus:border-[#1f3b28]"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-[#4f5852]">
                  ملاحظات
                  <input
                    type="text"
                    value={bookNotes}
                    onChange={(e) => setBookNotes(e.target.value)}
                    placeholder="طاولة هادئة، مناسبة…"
                    className="rounded-xl border border-black/12 bg-[#faf8f5] px-3.5 py-2.5 text-xs text-[#1c241f] outline-none focus:border-[#1f3b28]"
                  />
                </label>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#4f5852]">
                  الوقت (8:00 ص – 1:30 ص)
                </p>
                <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.label}
                      type="button"
                      disabled={slot.disabled}
                      onClick={() => setBookTime(slot.label)}
                      className={`tabular-nums rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                        bookTime === slot.label
                          ? 'bg-[#1f3b28] text-white'
                          : 'border border-black/10 bg-[#faf8f5] text-[#1c241f]'
                      } disabled:opacity-30`}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              {bookingError && <p className="text-xs font-semibold text-red-600">{bookingError}</p>}

              <button
                type="submit"
                className="rounded-full bg-[#1f3b28] px-7 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#162b1d]"
              >
                تأكيد الحجز
              </button>
            </form>

            {ticket && (
              <div className="animate-ticket-pop mt-5 max-w-md rounded-2xl border border-[#1f3b28]/20 bg-white p-5 shadow-lg">
                <div className="border-b border-dashed border-black/15 pb-3">
                  <h3 className="text-sm font-bold text-[#1f3b28]">تل كافيه · بطاقة حجز</h3>
                  <div className="mt-0.5 tabular-nums text-xl font-bold text-[#9a7b43]">
                    {ticket.ref}
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#767f79]">الاسم</span>
                    <span className="font-semibold">{ticket.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#767f79]">الجلسة</span>
                    <span className="font-semibold">{ticket.zone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#767f79]">التاريخ والوقت</span>
                    <span className="tabular-nums font-semibold">
                      {ticket.date} · {ticket.time}
                    </span>
                  </div>
                </div>
                <a
                  href={ticket.waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex w-full items-center justify-center rounded-full bg-[#1f3b28] py-2.5 text-xs font-bold text-white"
                >
                  تأكيد عبر واتساب
                </a>
              </div>
            )}
          </div>
        </section>

        {/* STORY SECTION */}
        <section id="story" className="space-y-4">
          <div>
            <p className="text-[11px] font-semibold text-[#767f79]">قصتنا</p>
            <h2 className="mt-0.5 text-xl font-bold text-[#1c241f] sm:text-2xl">
              من قلب التل، ريف دمشق
            </h2>
            <p className="mt-1 max-w-lg text-xs text-[#636c66] sm:text-sm">
              {store.set.sub}
            </p>
          </div>
          <RealisticStorefront />
        </section>
      </div>

      {/* FOOTER */}
      <footer
        id="info"
        className="bg-[#1f3b28] px-5 pb-24 pt-12 text-[#faf8f5] sm:px-8 md:pb-12"
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <TalCafeLogo size={42} />
              <div>
                <h2 className="text-base font-bold text-white">تل كافيه</h2>
                <p className="text-xs text-white/70">{store.set.loc}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.google.com/maps/search/?api=1&query=Al+Tall+Rif+Dimashq+Syria"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>الخريطة</span>
              </a>
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <User className="h-3.5 w-3.5" />
                <span>المقهى والحساب</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchView('workshop')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#c86472] px-4 py-2 text-xs font-semibold text-white"
              >
                <Palette className="h-3.5 w-3.5" />
                <span>الورشة</span>
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 border-t border-white/12 pt-6 text-xs sm:grid-cols-2">
            <div>
              <span className="text-white/55">ساعات العمل: </span>
              <span className="tabular-nums font-medium">{store.set.hours}</span>
            </div>
            <div className="sm:text-left">
              <span className="text-white/55">إنستغرام: </span>
              <span dir="ltr">@{store.set.ig.replace('@', '')}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="التنقل السفلي"
        className="fixed inset-x-3 bottom-2 z-30 grid h-14 grid-cols-5 items-center rounded-2xl bg-white/95 shadow-lg ring-1 ring-black/8 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => scrollToSection('menu')}
          className="flex flex-col items-center justify-center text-[#1f3b28]"
        >
          <Coffee className="h-4 w-4" />
          <span className="mt-0.5 text-[10px] font-semibold">المنيو</span>
        </button>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex flex-col items-center justify-center text-[#1c241f]"
        >
          <ShoppingBag className="h-4 w-4" />
          <span className="mt-0.5 text-[10px] font-semibold">السلة ({totalCartItems})</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('book')}
          className="mx-auto -mt-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#1f3b28] text-white shadow-md"
          aria-label="احجز طاولتك"
        >
          <Calendar className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          className="flex flex-col items-center justify-center text-[#1f3b28]"
        >
          <User className="h-4 w-4" />
          <span className="mt-0.5 text-[10px] font-semibold">المقهى</span>
        </button>
        <button
          type="button"
          onClick={() => onSwitchView('workshop')}
          className="flex flex-col items-center justify-center text-[#b3515f]"
        >
          <Palette className="h-4 w-4" />
          <span className="mt-0.5 text-[10px] font-semibold">الورشة</span>
        </button>
      </nav>

      {/* Product Customizer Modal */}
      {modalProduct && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalProduct(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5 backdrop-blur-xs"
        >
          <div className="animate-ticket-pop relative w-full max-w-md rounded-3xl bg-[#faf8f5] p-5 shadow-2xl">
            <button
              type="button"
              onClick={() => setModalProduct(null)}
              aria-label="إغلاق"
              className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/6 text-[#1c241f] hover:bg-black/12"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex h-48 items-center justify-center rounded-2xl bg-[#f3efe8] p-3">
              <RealisticProductVisual product={modalProduct} />
            </div>

            <div className="mt-3 text-center">
              <h3 className="text-lg font-bold text-[#1c241f]">{modalProduct.n}</h3>
              <p className="mt-0.5 text-xs text-[#636c66]">{modalProduct.d}</p>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#4f5852]">الحجم</span>
                <div className="flex gap-1.5">
                  {(['وسط', 'كبير'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setOptSize(sz)}
                      className={`rounded-full px-3 py-1 font-semibold ${
                        optSize === sz
                          ? 'bg-[#1f3b28] text-white'
                          : 'bg-white text-[#1c241f] ring-1 ring-black/10'
                      }`}
                    >
                      {sz} {sz === 'كبير' ? '(+30)' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {modalProduct.c !== 'المخبوزات' && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#4f5852]">الحرارة</span>
                    <div className="flex gap-1.5">
                      {(['ساخن', 'مثلج'] as const).map((tmp) => (
                        <button
                          key={tmp}
                          type="button"
                          onClick={() => setOptTemp(tmp)}
                          className={`rounded-full px-3 py-1 font-semibold ${
                            optTemp === tmp
                              ? 'bg-[#1f3b28] text-white'
                              : 'bg-white text-[#1c241f] ring-1 ring-black/10'
                          }`}
                        >
                          {tmp}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#4f5852]">السكر</span>
                    <div className="flex gap-1.5">
                      {(['بدون سكر', 'وسط', 'زيادة'] as const).map((sg) => (
                        <button
                          key={sg}
                          type="button"
                          onClick={() => setOptSugar(sg)}
                          className={`rounded-full px-3 py-1 font-semibold ${
                            optSugar === sg
                              ? 'bg-[#1f3b28] text-white'
                              : 'bg-white text-[#1c241f] ring-1 ring-black/10'
                          }`}
                        >
                          {sg}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <input
                type="text"
                value={optNotes}
                onChange={(e) => setOptNotes(e.target.value)}
                placeholder="ملاحظات إضافية…"
                className="w-full rounded-xl border border-black/12 bg-white px-3 py-2 text-xs outline-none focus:border-[#1f3b28]"
              />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-black/8 pt-3">
              <div className="tabular-nums text-lg font-bold text-[#1f3b28]">
                {parseNumericPrice(modalProduct.p) + (optSize === 'كبير' ? 30 : 0)} {store.set.cur}
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex items-center gap-2 rounded-full bg-[#1f3b28] px-5 py-2.5 text-xs font-bold text-white"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>أضف إلى السلة</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drawers & Modals */}
      <CartCheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={(cartId, delta) =>
          setCart((prev) =>
            prev
              .map((i) => (i.cartId === cartId ? { ...i, qty: i.qty + delta } : i))
              .filter((i) => i.qty > 0)
          )
        }
        onRemoveItem={(cartId) => setCart((prev) => prev.filter((i) => i.cartId !== cartId))}
        zones={store.zones}
        settings={store.set}
        customer={customer}
        onPlaceOrder={handlePlaceOrder}
      />

      <OrderTrackerModal
        order={trackedOrder}
        onClose={() => setTrackedOrder(null)}
        settings={store.set}
      />

      <CafeProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        settings={store.set}
        customer={customer}
        onUpdateCustomer={onUpdateCustomer}
        orders={orders}
        onTrackOrder={(ord) => {
          setProfileOpen(false);
          setTrackedOrder(ord);
        }}
        onReorder={(ord) => {
          setCart((prev) => [
            ...prev,
            ...ord.items.map((item) => ({
              ...item,
              cartId: `${item.product.id}-re-${Date.now()}-${Math.random()}`,
            })),
          ]);
          setProfileOpen(false);
          setCartOpen(true);
        }}
        onSwitchView={onSwitchView}
        adminToken={adminToken}
        adminUsername={adminUsername}
        onOpenAdminPanel={onOpenAdmin}
        onAdminAuthenticated={onAdminAuthenticated}
        onAdminLogout={onAdminLogout}
      />

      {/* Hidden Protected Admin Control Panel (Rendered ONLY after verified admin login) */}
      {adminOpen && adminToken && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#14241a] p-6 text-white sm:p-10">
          <div className="mx-auto max-w-3xl">
            {editingProd ? (
              <div className="space-y-4 rounded-2xl border border-white/15 bg-white/5 p-6">
                <h2 className="text-lg font-bold text-[#d8bc82]">تعديل / إضافة منتج</h2>
                <label className="grid gap-1 text-xs">
                  الاسم
                  <input
                    value={editingProd.n}
                    onChange={(e) => setEditingProd({ ...editingProd, n: e.target.value })}
                    className="rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                  />
                </label>
                <label className="grid gap-1 text-xs">
                  الوصف
                  <textarea
                    rows={2}
                    value={editingProd.d}
                    onChange={(e) => setEditingProd({ ...editingProd, d: e.target.value })}
                    className="rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1 text-xs">
                    السعر
                    <input
                      value={editingProd.p}
                      onChange={(e) => setEditingProd({ ...editingProd, p: e.target.value })}
                      className="rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                    />
                  </label>
                  <label className="grid gap-1 text-xs">
                    القسم
                    <select
                      value={editingProd.c}
                      onChange={(e) => setEditingProd({ ...editingProd, c: e.target.value })}
                      className="rounded-xl border border-white/20 bg-[#14241a] p-2 text-white"
                    >
                      {store.cats.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Custom Product Image + Automatic Studio Background Removal */}
                <div className="space-y-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#d8bc82]">صورة المنتج وإخفاء الخلفية</div>
                      <p className="mt-0.5 text-[11px] text-white/65">
                        ارفع صورة للمنتج ويمكنك إزالة الخلفية تلقائياً بضغطة زر لتندمج مع عرض 3D.
                      </p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#d8bc82] px-3.5 py-2 text-xs font-bold text-[#14241a]">
                      <span>{editingProd.img ? 'تغيير الصورة' : 'رفع صورة'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => {
                          handleProductImageUpload(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {prodImgError && <p className="text-[11px] text-red-400">{prodImgError}</p>}

                  {(editingProd.img || prodOriginalImg) && (
                    <div className="grid gap-4 pt-1 sm:grid-cols-12 sm:items-center">
                      <div
                        className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border border-white/15 sm:col-span-5"
                        style={{
                          backgroundImage:
                            'linear-gradient(45deg, #22382b 25%, transparent 25%), linear-gradient(-45deg, #22382b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #22382b 75%), linear-gradient(-45deg, transparent 75%, #22382b 75%)',
                          backgroundSize: '18px 18px',
                          backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0',
                          backgroundColor: '#192b20',
                        }}
                      >
                        <img
                          src={editingProd.img || prodOriginalImg}
                          alt="معاينة صورة المنتج"
                          className="max-h-36 max-w-[86%] object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
                        />
                        {prodImgBusy && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-bold text-[#d8bc82]">
                            جاري إخفاء الخلفية…
                          </div>
                        )}
                      </div>

                      <div className="space-y-3 sm:col-span-7">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={prodImgBusy}
                            onClick={() => {
                              const next = !prodRemoveBg;
                              setProdRemoveBg(next);
                              const base = prodOriginalImg || editingProd.img;
                              if (!prodOriginalImg && editingProd.img) {
                                setProdOriginalImg(editingProd.img);
                              }
                              applyProductBgProcessing(base, next, prodBgTolerance);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                              prodRemoveBg
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white/15 text-[#d8bc82] hover:bg-white/25'
                            }`}
                          >
                            <Wand2 className="h-3.5 w-3.5" />
                            <span>
                              {prodRemoveBg ? 'تم تفعيل إخفاء الخلفية' : 'إخفاء الخلفية تلقائياً'}
                            </span>
                          </button>

                          {prodOriginalImg && prodRemoveBg && (
                            <button
                              type="button"
                              disabled={prodImgBusy}
                              onClick={() => {
                                setProdRemoveBg(false);
                                setEditingProd({ ...editingProd, img: prodOriginalImg });
                              }}
                              className="inline-flex items-center gap-1 rounded-xl border border-white/20 px-3 py-2 text-xs text-white/80 hover:text-white"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>استعادة الأصل</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setProdOriginalImg('');
                              setProdRemoveBg(false);
                              setEditingProd({ ...editingProd, img: '' });
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-red-400/30 px-3 py-2 text-xs text-red-300 hover:bg-red-500/15"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف الصورة</span>
                          </button>
                        </div>

                        {prodRemoveBg && (prodOriginalImg || editingProd.img) && (
                          <label className="grid gap-1 text-[11px] text-white/80">
                            <div className="flex justify-between">
                              <span>دقة إزالة الخلفية</span>
                              <span className="tabular-nums text-[#d8bc82]">{prodBgTolerance}</span>
                            </div>
                            <input
                              type="range"
                              min={16}
                              max={76}
                              step={2}
                              value={prodBgTolerance}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setProdBgTolerance(val);
                                const base = prodOriginalImg || editingProd.img;
                                applyProductBgProcessing(base, true, val);
                              }}
                              className="accent-[#d8bc82]"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={prodImgBusy}
                    onClick={() => {
                      if (!editingProd.n.trim()) return;
                      const exists = store.prods.some((x) => x.id === editingProd.id);
                      const nextProds = exists
                        ? store.prods.map((x) => (x.id === editingProd.id ? editingProd : x))
                        : [editingProd, ...store.prods];
                      onUpdateStore({ ...store, prods: nextProds });
                      setEditingProd(null);
                    }}
                    className="rounded-xl bg-[#d8bc82] px-5 py-2 text-xs font-bold text-[#14241a] disabled:opacity-50"
                  >
                    حفظ
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProd(null)}
                    className="rounded-xl border border-white/20 px-4 py-2 text-xs"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-[#d8bc82]">إدارة تل كافيه</h2>
                    <p className="text-[11px] text-white/60">
                      مسجّل كمدير: {adminUsername || 'Admin'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onCloseAdmin}
                      className="rounded-xl border border-white/20 px-4 py-2 text-xs hover:bg-white/10"
                    >
                      عرض الموقع
                    </button>
                    <button
                      type="button"
                      onClick={onAdminLogout}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-400/35 bg-red-500/10 px-3.5 py-2 text-xs text-red-200 hover:bg-red-500/20"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>تسجيل خروج</span>
                    </button>
                  </div>
                </div>

                <div className="mb-6 flex flex-wrap gap-2">
                  {(
                    [
                      ['p', 'المنتجات'],
                      ['c', 'الأقسام'],
                      ['a', 'الإعلانات'],
                      ['o', 'الطلبات'],
                      ['z', 'التوصيل'],
                      ['s', 'الإعدادات'],
                      ['b', 'نسخة احتياطية'],
                    ] as const
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setAdminTab(k)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                        adminTab === k
                          ? 'bg-[#d8bc82] text-[#14241a]'
                          : 'border border-white/15 bg-white/10 text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {adminTab === 'p' && (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        startEditProduct({
                          id: 'p-' + Date.now(),
                          n: '',
                          d: '',
                          p: '',
                          c: store.cats[0] || '',
                          e: '☕',
                          col: '#2b1f18',
                          b: '',
                          on: true,
                          img: '',
                        })
                      }
                      className="rounded-xl bg-[#d8bc82] px-4 py-2 text-xs font-bold text-[#14241a]"
                    >
                      + منتج جديد
                    </button>
                    {store.prods.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold">{p.n}</div>
                          <div className="text-white/60">
                            {p.c} · {p.p} {store.set.cur}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStore({
                                ...store,
                                prods: store.prods.map((x) =>
                                  x.id === p.id ? { ...x, on: !x.on } : x
                                ),
                              })
                            }
                            className={`rounded-lg px-2.5 py-1 ${
                              p.on ? 'bg-emerald-700 text-white' : 'bg-white/10 text-white/60'
                            }`}
                          >
                            {p.on ? 'ظاهر' : 'مخفي'}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditProduct(p)}
                            className="rounded-lg bg-white/10 px-2.5 py-1"
                          >
                            تعديل
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'c' && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="اسم القسم الجديد"
                        className="flex-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newCatName.trim()) return;
                          onUpdateStore({ ...store, cats: [...store.cats, newCatName.trim()] });
                          setNewCatName('');
                        }}
                        className="rounded-xl bg-[#d8bc82] px-4 py-2 text-xs font-bold text-[#14241a]"
                      >
                        إضافة
                      </button>
                    </div>
                    {store.cats.map((c, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs"
                      >
                        <span>{c}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStore({ ...store, cats: store.cats.filter((_, i) => i !== idx) })
                          }
                          className="text-red-300"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'a' && (
                  <div className="space-y-3">
                    <div className="grid gap-2 rounded-xl border border-white/15 bg-white/5 p-3">
                      <input
                        value={newAdTitle}
                        onChange={(e) => setNewAdTitle(e.target.value)}
                        placeholder="عنوان الإعلان"
                        className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white"
                      />
                      <input
                        value={newAdSub}
                        onChange={(e) => setNewAdSub(e.target.value)}
                        placeholder="النص الفرعي"
                        className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white"
                      />
                      <div className="flex gap-2">
                        <input
                          value={newAdCta}
                          onChange={(e) => setNewAdCta(e.target.value)}
                          placeholder="نص الزر"
                          className="flex-1 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newAdTitle.trim()) return;
                            const nextAd: PromoAd = {
                              id: 'ad-' + Date.now(),
                              title: newAdTitle.trim(),
                              subtitle: newAdSub.trim(),
                              ctaLabel: newAdCta.trim() || 'تصفح',
                              action: 'menu',
                              accent: '#1f3b28',
                              active: true,
                            };
                            onUpdateStore({ ...store, ads: [nextAd, ...store.ads] });
                            setNewAdTitle('');
                            setNewAdSub('');
                          }}
                          className="rounded-lg bg-[#d8bc82] px-4 py-2 text-xs font-bold text-[#14241a]"
                        >
                          نشر
                        </button>
                      </div>
                    </div>
                    {store.ads.map((ad) => (
                      <div
                        key={ad.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold">{ad.title}</div>
                          <div className="text-white/60">{ad.subtitle}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStore({
                              ...store,
                              ads: store.ads.map((x) =>
                                x.id === ad.id ? { ...x, active: !x.active } : x
                              ),
                            })
                          }
                          className={`rounded-lg px-2.5 py-1 ${
                            ad.active ? 'bg-emerald-700 text-white' : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {ad.active ? 'نشط' : 'متوقف'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'o' && (
                  <div className="space-y-2.5">
                    {!orders.length ? (
                      <p className="text-xs text-white/60">لا توجد طلبات حالياً.</p>
                    ) : (
                      orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="space-y-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs"
                        >
                          <div className="flex justify-between font-bold">
                            <span>
                              {ord.id} · {ord.customerName}
                            </span>
                            <span className="tabular-nums">
                              {ord.total} {store.set.cur}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(
                              [
                                ['received', 'تم الاستلام'],
                                ['preparing', 'قيد التحضير'],
                                ['ready', 'جاهز'],
                                ['completed', 'مكتمل'],
                              ] as const
                            ).map(([st, lbl]) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  onUpdateOrders(
                                    orders.map((x) => (x.id === ord.id ? { ...x, status: st } : x))
                                  )
                                }
                                className={`rounded-lg px-2.5 py-1 ${
                                  ord.status === st
                                    ? 'bg-[#d8bc82] text-[#14241a] font-bold'
                                    : 'bg-white/10 text-white/75'
                                }`}
                              >
                                {lbl}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === 'z' && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        value={newZoneName}
                        onChange={(e) => setNewZoneName(e.target.value)}
                        placeholder="المنطقة"
                        className="flex-1 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="number"
                        value={newZoneFee}
                        onChange={(e) => setNewZoneFee(e.target.value)}
                        className="w-20 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newZoneName.trim()) return;
                          onUpdateStore({
                            ...store,
                            zones: [
                              ...store.zones,
                              {
                                id: 'z-' + Date.now(),
                                name: newZoneName.trim(),
                                fee: Number(newZoneFee) || 25,
                                active: true,
                              },
                            ],
                          });
                          setNewZoneName('');
                        }}
                        className="rounded-lg bg-[#d8bc82] px-4 py-2 text-xs font-bold text-[#14241a]"
                      >
                        إضافة
                      </button>
                    </div>
                    {store.zones.map((z) => (
                      <div
                        key={z.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs"
                      >
                        <span>
                          {z.name} · {z.fee} {store.set.cur}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStore({
                              ...store,
                              zones: store.zones.filter((x) => x.id !== z.id),
                            })
                          }
                          className="text-red-300"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 's' && (
                  <div className="space-y-6">
                    <div className="grid gap-2.5 text-xs">
                      {(
                        [
                          ['tag', 'العنوان الرئيسي'],
                          ['sub', 'الوصف'],
                          ['hours', 'ساعات العمل'],
                          ['loc', 'الموقع'],
                          ['phone', 'رقم الواتساب'],
                          ['ig', 'إنستغرام'],
                          ['wifiName', 'اسم الواي فاي'],
                          ['wifiPass', 'كلمة مرور الواي فاي'],
                          ['shamCashId', 'رقم تاجر شام كاش'],
                        ] as const
                      ).map(([k, label]) => (
                        <label key={k} className="grid gap-1">
                          {label}
                          <input
                            value={store.set[k]}
                            onChange={(e) =>
                              onUpdateStore({
                                ...store,
                                set: { ...store.set, [k]: e.target.value },
                              })
                            }
                            className="rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                          />
                        </label>
                      ))}
                    </div>

                    <form
                      onSubmit={handleChangeAdminCredentials}
                      className="space-y-3 rounded-2xl border border-[#d8bc82]/30 bg-white/5 p-4 text-xs"
                    >
                      <div className="flex items-center gap-1.5 font-bold text-[#d8bc82]">
                        <Lock className="h-3.5 w-3.5" />
                        <span>تحديث بيانات دخول الإدارة</span>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        <input
                          type="password"
                          required
                          value={credCurrPass}
                          onChange={(e) => setCredCurrPass(e.target.value)}
                          placeholder="كلمة المرور الحالية"
                          className="rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                        />
                        <input
                          type="text"
                          value={credNewUser}
                          onChange={(e) => setCredNewUser(e.target.value)}
                          placeholder={`اسم المستخدم (${adminUsername || 'الحالي'})`}
                          className="rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                        />
                        <input
                          type="password"
                          required
                          value={credNewPass}
                          onChange={(e) => setCredNewPass(e.target.value)}
                          placeholder="كلمة المرور الجديدة"
                          className="rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                        />
                      </div>
                      {credMsg && <p className="text-[11px] text-[#d8bc82]">{credMsg}</p>}
                      <button
                        type="submit"
                        disabled={credBusy}
                        className="rounded-xl bg-[#d8bc82] px-4 py-2 text-xs font-bold text-[#14241a] disabled:opacity-50"
                      >
                        {credBusy ? 'جاري التحديث…' : 'حفظ بيانات الدخول'}
                      </button>
                    </form>
                  </div>
                )}

                {adminTab === 'b' && (
                  <div className="space-y-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d8bc82]/30 bg-white/5 p-4">
                      <div>
                        <div className="font-bold text-[#d8bc82]">تصدير ملفات الموقع كاملة (ZIP)</div>
                        <p className="mt-0.5 text-[11px] text-white/65">
                          حزمة كاملة وجاهزة للاستضافة والرفع على أي خادم بدون أي بيانات حساسة.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={zipExporting}
                        onClick={async () => {
                          if (!adminToken) return;
                          setZipExporting(true);
                          try {
                            const res = await fetch('/api/admin/export-zip', {
                              headers: { Authorization: `Bearer ${adminToken}` },
                            });
                            if (!res.ok) {
                              showToast('تعذر تجهيز ملف ZIP');
                              return;
                            }
                            const blob = await res.blob();
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = 'tal-cafe-site.zip';
                            document.body.appendChild(a);
                            a.click();
                            a.remove();
                            URL.revokeObjectURL(url);
                            showToast('تم تحميل ملفات الموقع بنجاح');
                          } catch {
                            showToast('تعذر تحميل ملف ZIP');
                          } finally {
                            setZipExporting(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#d8bc82] px-4 py-2 font-bold text-[#14241a] disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>
                          {zipExporting ? 'جاري التجهيز…' : 'تحميل ملفات الموقع (ZIP)'}
                        </span>
                      </button>
                    </div>

                    <textarea
                      rows={4}
                      readOnly
                      value={JSON.stringify(store)}
                      className="w-full rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                    />
                    <textarea
                      rows={3}
                      value={importJson}
                      onChange={(e) => setImportJson(e.target.value)}
                      placeholder="الصق النسخة الاحتياطية هنا…"
                      className="w-full rounded-xl border border-white/20 bg-white/10 p-2 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          const parsed = JSON.parse(importJson);
                          if (parsed?.prods && parsed?.set) {
                            onUpdateStore(parsed);
                            setImportJson('');
                          }
                        } catch {
                          // Ignore
                        }
                      }}
                      className="rounded-xl bg-[#d8bc82] px-4 py-2 font-bold text-[#14241a]"
                    >
                      استعادة
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
