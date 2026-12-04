import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Coffee,
  Copy,
  CreditCard,
  Gift,
  Instagram,
  LogIn,
  LogOut,
  MapPin,
  Minus,
  Palette,
  Plus,
  RefreshCw,
  Settings,
  ShoppingBag,
  Trash2,
  Truck,
  UserCheck,
  Wifi,
  X,
} from 'lucide-react';
import {
  AppView,
  CartItem,
  CustomerAccount,
  CustomerOrder,
  DeliveryZone,
  SiteSettings,
} from '../types/tal';
import { RealisticProductVisual, ShamCashQR, TalCafeLogo } from './RealisticVisuals';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  zones: DeliveryZone[];
  settings: SiteSettings;
  customer: CustomerAccount | null;
  onPlaceOrder: (payload: {
    fulfillment: 'dine_in' | 'takeaway' | 'delivery';
    zone?: DeliveryZone;
    paymentMethod: 'cash' | 'sham_cash';
    receiptNumber?: string;
    customerName: string;
    customerPhone: string;
  }) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  zones,
  settings,
  customer,
  onPlaceOrder,
}) => {
  const [fulfillment, setFulfillment] = useState<'dine_in' | 'takeaway' | 'delivery'>('takeaway');
  const activeZones = zones.filter((z) => z.active);
  const [selectedZoneId, setSelectedZoneId] = useState(activeZones[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'sham_cash'>('cash');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [copiedId, setCopiedId] = useState(false);
  const [formErr, setFormErr] = useState('');

  useEffect(() => {
    if (customer) {
      if (!name) setName(customer.name);
      if (!phone) setPhone(customer.phone);
    }
  }, [customer, name, phone]);

  if (!open) return null;

  const chosenZone = activeZones.find((z) => z.id === selectedZoneId) || activeZones[0];
  const deliveryFee = fulfillment === 'delivery' && chosenZone ? chosenZone.fee : 0;
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const rewardReady = Boolean(customer && customer.loyaltyDrinks >= 9 && cart.length > 0);
  const cheapestDrink = cart.length ? Math.min(...cart.map((c) => c.unitPrice)) : 0;
  const discount = rewardReady ? cheapestDrink : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const handleCopyShamCash = async () => {
    try {
      await navigator.clipboard.writeText(settings.shamCashId);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length) return;
    const finalName = name.trim() || customer?.name || '';
    const finalPhone = phone.trim() || customer?.phone || '';
    if (!finalName || !finalPhone) {
      setFormErr('يرجى إدخال الاسم ورقم الهاتف لإتمام الطلب.');
      return;
    }
    if (paymentMethod === 'sham_cash' && !receiptNumber.trim()) {
      setFormErr('يرجى إدخال رقم إيصال التحويل لشام كاش.');
      return;
    }
    setFormErr('');
    onPlaceOrder({
      fulfillment,
      zone: fulfillment === 'delivery' ? chosenZone : undefined,
      paymentMethod,
      receiptNumber: paymentMethod === 'sham_cash' ? receiptNumber.trim() : undefined,
      customerName: finalName,
      customerPhone: finalPhone,
    });
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
    >
      <aside className="flex h-full w-full max-w-md flex-col bg-[#faf8f5] text-[#1c241f] shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/8 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#1f3b28]" />
            <h2 className="text-base font-bold text-[#1c241f]">سلة الطلبات</h2>
            <span className="tabular-nums rounded-full bg-[#1f3b28] px-2 py-0.5 text-[11px] font-bold text-white">
              {cart.reduce((s, c) => s + c.qty, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-[#1c241f] hover:bg-black/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!cart.length ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <Coffee className="h-10 w-10 text-[#1f3b28]/25" />
              <p className="mt-3 text-sm font-bold text-[#1c241f]">السلة فارغة</p>
              <p className="mt-1 text-xs text-[#767f79]">اختر مشروبك من المنيو لإضافته هنا.</p>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2.5">
                {cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-black/6"
                  >
                    <div className="h-14 w-12 shrink-0 rounded-xl bg-[#f3efe8] p-1">
                      <RealisticProductVisual product={item.product} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-xs font-bold text-[#1c241f]">
                        {item.product.n}
                      </h4>
                      <p className="text-[11px] text-[#767f79]">
                        {item.size} · {item.temp} · {item.sugar}
                      </p>
                      <div className="mt-1 tabular-nums text-xs font-bold text-[#1f3b28]">
                        {item.unitPrice * item.qty} {settings.cur}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartId, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-black/5 text-[#1c241f]"
                        aria-label="إنقاص الكمية"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="tabular-nums w-5 text-center text-xs font-bold">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartId, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1f3b28] text-white"
                        aria-label="زيادة الكمية"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartId)}
                        className="mr-1 text-[#767f79] hover:text-red-600"
                        aria-label="حذف"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {rewardReady && (
                <div className="flex items-center gap-3 rounded-2xl bg-[#1f3b28] p-3.5 text-white">
                  <Gift className="h-4 w-4 shrink-0 text-[#d8bc82]" />
                  <div className="text-xs">
                    <div className="font-bold text-[#d8bc82]">مشروبك العاشر مجاناً</div>
                    <div className="text-white/80">
                      تم خصم {discount} {settings.cur} تلقائياً.
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-white p-4 ring-1 ring-black/6">
                <p className="mb-2.5 text-xs font-bold text-[#1c241f]">طريقة الاستلام</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['dine_in', 'داخل المقهى'],
                      ['takeaway', 'استلام سفري'],
                      ['delivery', 'توصيل للمنزل'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFulfillment(key)}
                      className={`rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
                        fulfillment === key
                          ? 'bg-[#1f3b28] text-white'
                          : 'bg-[#f3efe8] text-[#4f5852] hover:bg-black/8'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {fulfillment === 'delivery' && (
                  <label className="mt-3 grid gap-1.5 text-xs font-semibold text-[#4f5852]">
                    منطقة التوصيل في التل
                    <select
                      value={selectedZoneId}
                      onChange={(e) => setSelectedZoneId(e.target.value)}
                      className="rounded-xl border border-black/12 bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-[#1c241f]"
                    >
                      {activeZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name} (+{z.fee} {settings.cur})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <div className="rounded-2xl bg-white p-4 ring-1 ring-black/6 space-y-2.5">
                <p className="text-xs font-bold text-[#1c241f]">بيانات التواصل</p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="الاسم الكامل"
                    className="rounded-xl border border-black/12 bg-[#faf8f5] px-3 py-2 text-xs font-medium outline-none focus:border-[#1f3b28]"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="رقم الهاتف / واتساب"
                    className="rounded-xl border border-black/12 bg-[#faf8f5] px-3 py-2 text-xs font-medium outline-none focus:border-[#1f3b28]"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-white p-4 ring-1 ring-black/6 space-y-3">
                <p className="text-xs font-bold text-[#1c241f]">طريقة الدفع</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={paymentMethod === 'cash'}
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition-colors ${
                      paymentMethod === 'cash'
                        ? 'border-[#1f3b28] bg-[#1f3b28] text-white'
                        : 'border-black/10 bg-[#faf8f5] text-[#4f5852]'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>نقداً</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={paymentMethod === 'sham_cash'}
                    onClick={() => setPaymentMethod('sham_cash')}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition-colors ${
                      paymentMethod === 'sham_cash'
                        ? 'border-[#1f3b28] bg-[#1f3b28] text-white'
                        : 'border-black/10 bg-[#faf8f5] text-[#4f5852]'
                    }`}
                  >
                    <span>شام كاش · Sham Cash</span>
                  </button>
                </div>

                {paymentMethod === 'sham_cash' && (
                  <div className="space-y-2.5 rounded-2xl bg-[#f3efe8] p-4 text-center">
                    <div className="flex justify-center">
                      <ShamCashQR merchantId={settings.shamCashId} size={116} />
                    </div>
                    <div className="text-[11px] text-[#4f5852]">
                      امسح الرمز أو حوّل إلى رقم تاجر تل كافيه:
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <span
                        className="tabular-nums rounded-lg bg-white px-3 py-1 text-xs font-bold tracking-wider text-[#1f3b28] ring-1 ring-black/10"
                        dir="ltr"
                      >
                        {settings.shamCashId}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyShamCash}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1f3b28] px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        <Copy className="h-3 w-3" />
                        <span>{copiedId ? 'تم النسخ' : 'نسخ'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={receiptNumber}
                      onChange={(e) => setReceiptNumber(e.target.value)}
                      placeholder="أدخل رقم إيصال التحويل هنا…"
                      className="w-full rounded-xl border border-black/12 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-[#1f3b28]"
                    />
                  </div>
                )}
              </div>

              {formErr && <p className="text-xs font-semibold text-red-600">{formErr}</p>}
            </form>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-black/8 bg-white p-5">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#767f79]">
                <span>المجموع الفرعي</span>
                <span className="tabular-nums font-semibold">
                  {subtotal} {settings.cur}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#1f3b28] font-semibold">
                  <span>خصم الولاء</span>
                  <span className="tabular-nums">
                    -{discount} {settings.cur}
                  </span>
                </div>
              )}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-[#767f79]">
                  <span>التوصيل</span>
                  <span className="tabular-nums font-semibold">
                    +{deliveryFee} {settings.cur}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-black/8 pt-2 text-sm font-bold text-[#1c241f]">
                <span>الإجمالي</span>
                <span className="tabular-nums text-[#1f3b28]">
                  {total} {settings.cur}
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="mt-3.5 w-full rounded-full bg-[#1f3b28] py-3 text-xs font-bold text-white shadow transition-colors hover:bg-[#162b1d]"
            >
              تأكيد وإرسال الطلب
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

interface OrderTrackerModalProps {
  order: CustomerOrder | null;
  onClose: () => void;
  settings: SiteSettings;
}

const ORDER_STEPS: Array<{ key: CustomerOrder['status']; label: string }> = [
  { key: 'received', label: 'تم الاستلام' },
  { key: 'preparing', label: 'قيد التحضير' },
  { key: 'ready', label: 'جاهز للاستلام' },
  { key: 'completed', label: 'مكتمل' },
];

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  order,
  onClose,
  settings,
}) => {
  if (!order) return null;
  const activeIdx = ORDER_STEPS.findIndex((s) => s.key === order.status);
  const waText = `طلب جديد من تل كافيه\nرقم الطلب: ${order.id}\nالعميل: ${order.customerName} (${order.customerPhone})\nالاستلام: ${
    order.fulfillment === 'dine_in'
      ? 'داخل المقهى'
      : order.fulfillment === 'takeaway'
      ? 'سفري'
      : `توصيل (${order.deliveryZoneName})`
  }\nالدفع: ${order.paymentMethod === 'sham_cash' ? `شام كاش (${order.receiptNumber})` : 'نقداً'}\nالأصناف:\n${order.items
    .map((i) => `- ${i.product.n} (${i.size}, ${i.temp}) × ${i.qty}`)
    .join('\n')}\nالإجمالي: ${order.total} ${settings.cur}`;
  const phoneDigits = settings.phone.replace(/\D/g, '');
  const waHref = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(waText)}`
    : `https://instagram.com/${settings.ig.replace('@', '')}`;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5 backdrop-blur-xs"
    >
      <div className="animate-ticket-pop relative w-full max-w-md rounded-3xl bg-[#faf8f5] p-6 text-[#1c241f] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/6 hover:bg-black/12"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <TalCafeLogo size={48} />
          <p className="mt-2 text-[11px] font-semibold text-[#767f79]">تتبع حالة الطلب</p>
          <h3 className="tabular-nums text-xl font-bold text-[#1c241f]">{order.id}</h3>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2 text-center">
          {ORDER_STEPS.map((st, idx) => {
            const done = idx <= activeIdx;
            return (
              <div key={st.key} className="flex flex-col items-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    done
                      ? 'bg-[#1f3b28] text-white'
                      : 'border border-black/12 bg-white text-[#767f79]'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </div>
                <span className="mt-1.5 text-[11px] font-medium text-[#4f5852]">{st.label}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 space-y-2 rounded-2xl bg-white p-4 text-xs ring-1 ring-black/6">
          {order.items.map((item) => (
            <div key={item.cartId} className="flex justify-between">
              <span className="font-semibold">
                {item.product.n} ({item.size}) × {item.qty}
              </span>
              <span className="tabular-nums font-semibold">
                {item.unitPrice * item.qty} {settings.cur}
              </span>
            </div>
          ))}
          <div className="flex justify-between border-t border-black/8 pt-2 text-sm font-bold text-[#1f3b28]">
            <span>الإجمالي</span>
            <span className="tabular-nums">
              {order.total} {settings.cur}
            </span>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center rounded-full bg-[#1f3b28] py-3 text-xs font-bold text-white"
        >
          تأكيد عبر واتساب
        </a>
      </div>
    </div>
  );
};

interface CafeProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: SiteSettings;
  customer: CustomerAccount | null;
  onUpdateCustomer: (next: CustomerAccount | null) => void;
  orders: CustomerOrder[];
  onTrackOrder: (order: CustomerOrder) => void;
  onReorder: (order: CustomerOrder) => void;
  onSwitchView: (view: AppView) => void;
  adminToken: string | null;
  adminUsername?: string;
  onOpenAdminPanel: () => void;
  onAdminAuthenticated: (token: string, username: string) => void;
  onAdminLogout: () => void;
}

export const CafeProfileDrawer: React.FC<CafeProfileDrawerProps> = ({
  open,
  onClose,
  settings,
  customer,
  onUpdateCustomer,
  orders,
  onTrackOrder,
  onReorder,
  onSwitchView,
  adminToken,
  adminUsername,
  onOpenAdminPanel,
  onAdminAuthenticated,
  onAdminLogout,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'setup'>('login');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [copiedWifi, setCopiedWifi] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/admin/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setAdminConfigured(Boolean(data.configured));
      })
      .catch(() => {
        // Ignore status check error
      });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const identifier = authPhone.trim();
    if (!identifier || !authPass) {
      setAuthError('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }

    setAuthError('');
    setAuthBusy(true);

    try {
      if (authMode === 'setup') {
        const res = await fetch('/api/admin/bootstrap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: identifier, password: authPass }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data?.error || 'تعذر تفعيل حساب الإدارة');
          return;
        }
        setAdminConfigured(true);
        setAuthPass('');
        setAuthPhone('');
        setAuthMode('login');
        onClose();
        onAdminAuthenticated(data.token, data.username);
        return;
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password: authPass }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data?.error || 'بيانات الدخول غير صحيحة');
        return;
      }

      if (data?.role === 'admin' && data?.token) {
        setAuthPass('');
        setAuthPhone('');
        onClose();
        onAdminAuthenticated(data.token, data.username || identifier);
        return;
      }

      onUpdateCustomer({
        name: authName.trim() || 'ضيف تل كافيه',
        phone: identifier,
        loyaltyDrinks: customer?.loyaltyDrinks ?? 3,
      });
      setAuthPass('');
    } catch {
      setAuthError('حدث خطأ أثناء الاتصال بالخادم');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCopyWifi = async () => {
    try {
      await navigator.clipboard.writeText(settings.wifiPass);
      setCopiedWifi(true);
      window.setTimeout(() => setCopiedWifi(false), 2000);
    } catch {
      // Ignore
    }
  };

  const loyaltyCount = customer?.loyaltyDrinks ?? 0;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
    >
      <aside className="flex h-full w-full max-w-md flex-col bg-[#faf8f5] text-[#1c241f] shadow-2xl">
        <div className="flex items-center justify-between bg-[#1f3b28] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <TalCafeLogo size={38} />
            <div>
              <h2 className="text-sm font-bold text-white">المقهى · الحساب والمعلومات</h2>
              <p className="text-[11px] text-white/70">
                {settings.loc} · {settings.hours}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Active Authenticated Admin Quick Bar (Hidden for everyone else) */}
          {adminToken && (
            <section className="flex items-center justify-between gap-2 rounded-2xl bg-[#14241a] p-3.5 text-white ring-1 ring-[#d8bc82]/30">
              <div>
                <div className="text-xs font-bold text-[#d8bc82]">
                  جلسة الإدارة ({adminUsername || 'Admin'})
                </div>
                <div className="text-[10px] text-white/65">وصول كامل لإدارة المتجر والمنتجات</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdminPanel();
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#d8bc82] px-3 py-1.5 text-[11px] font-bold text-[#14241a]"
                >
                  <Settings className="h-3 w-3" />
                  <span>فتح اللوحة</span>
                </button>
                <button
                  type="button"
                  onClick={onAdminLogout}
                  className="rounded-full border border-white/20 px-2.5 py-1.5 text-[11px] text-white/80 hover:text-white"
                >
                  خروج
                </button>
              </div>
            </section>
          )}

          {/* Account & Loyalty */}
          <section className="rounded-2xl bg-white p-4 ring-1 ring-black/6">
            {!customer ? (
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1c241f]">
                    {authMode === 'setup' ? 'إعداد حساب الإدارة الأول' : 'تسجيل الدخول'}
                  </h3>
                  {authMode !== 'setup' ? (
                    <div className="flex gap-1 rounded-full bg-[#f3efe8] p-1 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setAuthError('');
                        }}
                        className={`rounded-full px-3 py-1 ${
                          authMode === 'login' ? 'bg-[#1f3b28] text-white' : 'text-[#767f79]'
                        }`}
                      >
                        دخول
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('register');
                          setAuthError('');
                        }}
                        className={`rounded-full px-3 py-1 ${
                          authMode === 'register' ? 'bg-[#1f3b28] text-white' : 'text-[#767f79]'
                        }`}
                      >
                        جديد
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError('');
                      }}
                      className="text-[11px] font-semibold text-[#1f3b28] underline"
                    >
                      عودة للدخول
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#767f79]">
                  {authMode === 'setup'
                    ? 'اختر اسم مستخدم وكلمة مرور لحماية لوحة التحكم (يظهر لمرة واحدة فقط).'
                    : 'احفظ طلباتك واجمع نقاط المشروب العاشر المجاني.'}
                </p>

                <form onSubmit={handleAuthSubmit} className="mt-3 space-y-2.5">
                  {authMode === 'register' && (
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="الاسم الكامل"
                      className="w-full rounded-xl border border-black/12 bg-[#faf8f5] px-3 py-2 text-xs outline-none focus:border-[#1f3b28]"
                    />
                  )}
                  <input
                    type="text"
                    required
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    placeholder={
                      authMode === 'setup'
                        ? 'اسم مستخدم الإدارة'
                        : 'اسم المستخدم أو رقم الهاتف'
                    }
                    className="w-full rounded-xl border border-black/12 bg-[#faf8f5] px-3 py-2 text-xs outline-none focus:border-[#1f3b28]"
                  />
                  <input
                    type="password"
                    required
                    value={authPass}
                    onChange={(e) => setAuthPass(e.target.value)}
                    placeholder="كلمة المرور"
                    className="w-full rounded-xl border border-black/12 bg-[#faf8f5] px-3 py-2 text-xs outline-none focus:border-[#1f3b28]"
                  />
                  {authError && <p className="text-[11px] font-semibold text-red-600">{authError}</p>}
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1f3b28] py-2.5 text-xs font-bold text-white disabled:opacity-60"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>
                      {authBusy
                        ? 'جاري التحقق…'
                        : authMode === 'setup'
                        ? 'تفعيل وحفظ حساب الإدارة'
                        : authMode === 'login'
                        ? 'دخول للحساب'
                        : 'إنشاء الحساب'}
                    </span>
                  </button>

                  {!adminConfigured && authMode === 'login' && (
                    <div className="pt-1 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('setup');
                          setAuthError('');
                        }}
                        className="text-[11px] font-medium text-[#767f79] underline hover:text-[#1f3b28]"
                      >
                        إعداد حساب الإدارة لأول مرة
                      </button>
                    </div>
                  )}
                </form>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f3b28] text-white">
                      <UserCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#1c241f]">{customer.name}</div>
                      <div className="tabular-nums text-[11px] text-[#767f79]">{customer.phone}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateCustomer(null)}
                    className="inline-flex items-center gap-1 rounded-full bg-black/5 px-3 py-1 text-[11px] font-semibold text-[#4f5852]"
                  >
                    <LogOut className="h-3 w-3" />
                    <span>خروج</span>
                  </button>
                </div>

                <div className="mt-3 rounded-2xl bg-[#1f3b28] p-3.5 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Gift className="h-4 w-4 text-[#d8bc82]" />
                      <span className="text-xs font-bold text-[#d8bc82]">متتبع المشروب المجاني</span>
                    </div>
                    <span className="tabular-nums text-xs font-bold">
                      {Math.min(loyaltyCount, 9)} / 9
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-9 gap-1">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`flex h-6 items-center justify-center rounded-md text-[10px] ${
                          idx < loyaltyCount
                            ? 'bg-[#b69458] text-white'
                            : 'bg-white/10 text-white/40'
                        }`}
                      >
                        <Coffee className="h-3 w-3" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Past Orders */}
          <section className="rounded-2xl bg-white p-4 ring-1 ring-black/6">
            <h3 className="text-xs font-bold text-[#1c241f]">طلباتي السابقة</h3>
            {!orders.length ? (
              <p className="mt-1.5 text-xs text-[#767f79]">لا توجد طلبات مسجلة بعد.</p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {orders.slice(0, 4).map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl bg-[#faf8f5] p-3 text-xs ring-1 ring-black/5"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="tabular-nums text-[#1f3b28]">{ord.id}</span>
                      <span className="tabular-nums">
                        {ord.total} {settings.cur}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#767f79]">
                      {ord.items.map((i) => `${i.product.n} ×${i.qty}`).join('، ')}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onTrackOrder(ord)}
                        className="rounded-full bg-[#1f3b28] px-3 py-1 text-[11px] font-semibold text-white"
                      >
                        تتبع الطلب
                      </button>
                      <button
                        type="button"
                        onClick={() => onReorder(ord)}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#1c241f] ring-1 ring-black/10"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>إعادة الطلب</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* WiFi Card */}
          <section className="rounded-2xl bg-[#1f3b28] p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-[#d8bc82]" />
                <h3 className="text-xs font-bold">واي فاي المقهى</h3>
              </div>
              <span className="text-[11px] text-[#d8bc82]">مجاني</span>
            </div>
            <div className="mt-2.5 space-y-1.5 rounded-xl bg-white/8 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-white/70">الشبكة</span>
                <span className="font-semibold" dir="ltr">
                  {settings.wifiName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70">كلمة المرور</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#d8bc82]" dir="ltr">
                    {settings.wifiPass}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyWifi}
                    className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-white/25"
                  >
                    {copiedWifi ? 'تم' : 'نسخ'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Info & Links */}
          <section className="rounded-2xl bg-white p-4 ring-1 ring-black/6 space-y-2.5">
            <h3 className="text-xs font-bold text-[#1c241f]">معلومات تل كافيه</h3>
            <p className="text-xs leading-relaxed text-[#4f5852]">{settings.sub}</p>

            <div className="space-y-1.5 text-xs text-[#4f5852]">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#1f3b28]" />
                <span>{settings.loc}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[#1f3b28]" />
                <span className="tabular-nums">{settings.hours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 text-[#1f3b28]" />
                <span>توصيل سريع داخل التل وضاحيتها</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`https://instagram.com/${settings.ig.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#faf8f5] py-2 text-xs font-semibold text-[#1c241f] ring-1 ring-black/8"
              >
                <Instagram className="h-3.5 w-3.5 text-[#1f3b28]" />
                <span dir="ltr">@{settings.ig.replace('@', '')}</span>
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Al+Tall+Rif+Dimashq+Syria"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#faf8f5] py-2 text-xs font-semibold text-[#1c241f] ring-1 ring-black/8"
              >
                <MapPin className="h-3.5 w-3.5 text-[#1f3b28]" />
                <span>موقعنا</span>
              </a>
            </div>

            <div className="flex gap-2 border-t border-black/8 pt-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchView('workshop');
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#c86472] py-2 text-xs font-bold text-white"
              >
                <Palette className="h-3.5 w-3.5" />
                <span>ورشة بلوم روم</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchView('portal');
                }}
                className="rounded-full border border-black/12 px-4 py-2 text-xs font-semibold text-[#4f5852]"
              >
                البوابة
              </button>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
};
