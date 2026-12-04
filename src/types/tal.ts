export type AppView = 'portal' | 'cafe' | 'workshop';

export interface Product {
  id: string;
  n: string;
  d: string;
  p: string | number;
  c: string;
  e: string;
  col: string;
  b: string;
  on: boolean;
  img: string;
}

export interface PromoAd {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  action: 'workshop' | 'menu' | 'book' | 'product';
  productId?: string;
  accent: string;
  active: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  active: boolean;
}

export interface CartItem {
  cartId: string;
  product: Product;
  size: 'وسط' | 'كبير';
  temp: 'ساخن' | 'مثلج';
  sugar: 'بدون سكر' | 'وسط' | 'زيادة';
  notes: string;
  qty: number;
  unitPrice: number;
}

export interface CustomerOrder {
  id: string;
  createdAt: string;
  items: CartItem[];
  fulfillment: 'dine_in' | 'takeaway' | 'delivery';
  deliveryZoneName?: string;
  deliveryFee: number;
  paymentMethod: 'cash' | 'sham_cash';
  receiptNumber?: string;
  customerName: string;
  customerPhone: string;
  subtotal: number;
  discount: number;
  total: number;
  status: 'received' | 'preparing' | 'ready' | 'completed';
}

export interface CustomerAccount {
  name: string;
  phone: string;
  loyaltyDrinks: number;
}

export interface SiteSettings {
  tag: string;
  tag0: string;
  sub: string;
  hours: string;
  loc: string;
  phone: string;
  ig: string;
  fb: string;
  wifiName: string;
  wifiPass: string;
  shamCashId: string;
  posts: string;
  fol: string;
  cur: string;
  y: string;
  g: string;
}

export interface TalStore {
  set: SiteSettings;
  cats: string[];
  prods: Product[];
  ads: PromoAd[];
  zones: DeliveryZone[];
}

export interface WorkshopSession {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  time: string;
  location: string;
  price: number;
  seatsLeft: number;
  pairedDrink: string;
  accent: string;
  tag: string;
  highlights: string[];
}

export interface CollabCategory {
  id: string;
  en: string;
  ar: string;
  desc: string;
}
