import {
  CollabCategory,
  DeliveryZone,
  Product,
  PromoAd,
  TalStore,
  WorkshopSession,
} from '../types/tal';

export const CATS = [
  'القهوة السوداء',
  'القهوة البيضاء',
  'مشروبات أخرى',
  'المخبوزات',
];

const mk = (
  n: string,
  en: string,
  d: string,
  p: string | number,
  catIdx: number,
  e: string,
  col: string,
  b = ''
): Product => ({
  id: 'd-' + en.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  n,
  d: `${en} · ${d}`,
  p,
  c: CATS[catIdx],
  e,
  col,
  b,
  on: true,
  img: '',
});

export const INITIAL_MENU: Product[] = [
  mk('قهوة اليوم', 'Today’s coffee', 'اختيار المحمّصة اليومي', 130, 0, '☕', '#2b170c'),
  mk('قهوة V60', 'V60', 'مفلترة بنكهات صافية', 250, 0, '🫖', '#3a2010', 'مختصة'),
  mk('قهوة تركية', 'Turkish coffee', 'تحضير تقليدي غني', '60 - 120', 0, '☕', '#2b170c'),
  mk('إسبريسو', 'Espresso', 'شوت مركّز بإيحاءات الشوكولاتة', '70 - 130', 0, '☕', '#241208'),
  mk('أمريكانو', 'Americano', 'نقي وخفيف', 150, 0, '☕', '#3a2212'),
  mk('كابتشينو', 'Cappuccino', 'رغوة كثيفة وتوازن مثالي', 220, 0, '☕', '#5b3820'),

  mk('آيس وايت موكا', 'Iced White Mocha', 'شوكولاتة بيضاء وحليب بارد', 250, 1, '🧊', '#9a7a55'),
  mk('لاتيه', 'Latte', 'حليب مخملي وإسبريسو', 220, 1, '🥛', '#7a4e2d'),
  mk('كورتادو', 'Cortado', 'إسبريسو بحليب دافئ', 180, 1, '☕', '#6a4426'),
  mk('فلات وايت', 'Flat white', 'غني وناعم', 200, 1, '☕', '#6a4426'),
  mk('سبانش لاتيه', 'Spanish Latte', 'حلاوة الحليب المكثّف', 280, 1, '🥤', '#9a6a40', 'الأكثر طلباً'),
  mk('كراميل لاتيه', 'Caramel latte', 'كراميل ذهبي', 280, 1, '🥤', '#a8743a'),

  mk('هوت شوكليت', 'Hot Chocolate', 'شوكولاتة دافئة', 170, 2, '🍫', '#3b1d10'),
  mk('موهيتو طاقة', 'Energy Mojito', 'منعش بنكهة الطاقة', 250, 2, '🍹', '#2f8f6a'),
  mk('كركديه بلوبيري', 'Hibiscus blueberry', 'حامض حلو بالتوت الأزرق', 240, 2, '🫐', '#5a2a6a'),
  mk('تل ماتشا', 'Tal matcha', 'ماتشا توقيع تل', 350, 2, '🍵', '#5b7a2e', 'الأفضل'),
  mk('كلاسيك ماتشا', 'Classic matcha', 'ماتشا كلاسيكية', 300, 2, '🍵', '#6b8a3a'),
  mk('روما أروما', 'Roma Aroma', 'مشروب بنكهة مميزة', 280, 2, '☕', '#7a4a2a'),
  mk('ريد هوت مانجو', 'Red hot mango', 'مانجو بلمسة حارة', 280, 2, '🥭', '#d9741a'),
  mk('موهيتو عادي', 'Regular Mojito', 'ليمون ونعناع', 200, 2, '🍋', '#6aa84f'),
  mk('كركديه بارد', 'Iced Hibiscus Tea', 'منعش وبارد', 180, 2, '🧊', '#8a1f33'),
  mk('شاي كرك', 'Karak tea', 'شاي بالحليب والتوابل', 120, 2, '🫖', '#b07a3a'),
  mk('موهيتو تل', 'Tal mojito', 'خلطة تل الخاصة', 250, 2, '🍹', '#3f9a6a', 'توقيعنا'),
  mk('آيس تي باشن فروت', 'Iced tea passion fruit', 'شاي مثلّج بفاكهة العاطفة', 280, 2, '🧊', '#d98a1a'),

  mk('كوكيز', 'Cookies', 'طازجة ومقرمشة', 150, 3, '🍪', '#3a2212'),
  mk('كرواسون', 'Croissants', 'زبدة مقرمشة كل صباح', 70, 3, '🥐', '#3a2212'),
];

export const INITIAL_ADS: PromoAd[] = [
  {
    id: 'ad-cafe-facade',
    title: 'واجهة تل كافيه الجديدة · طلب واستلام سريع',
    subtitle: 'قهوة مختصة محضّرة يومياً في التل · اطلب واستلم مباشرة من شباك القهوة أو احجز طاولتك',
    ctaLabel: 'شاهد الكافيه',
    action: 'book',
    accent: '#b69458',
    active: true,
  },
  {
    id: 'ad-workshop',
    title: 'ورشة تزيين البنتو كيك × تل كافيه',
    subtitle: 'احجزي مقعدكِ الآن واحصلي على مشروب مجاني من اختياركِ مع بلوم روم',
    ctaLabel: 'دخول الورشة',
    action: 'workshop',
    accent: '#e85a6b',
    active: true,
  },
  {
    id: 'ad-morning',
    title: 'صباح القهوة المختصة في التل',
    subtitle: 'اطلب قهوة V60 أو سبانش لاتيه مع كرواسون الزبدة الطازج من الساعة 8 صباحاً',
    ctaLabel: 'تصفح المنيو',
    action: 'menu',
    accent: '#f5a623',
    active: true,
  },
  {
    id: 'ad-loyalty',
    title: 'برنامج الولاء · مشروبك العاشر مجاناً',
    subtitle: 'سجّل دخولك في قسم المقهى واجمع نقاط مشروباتك المختصة مع كل طلب',
    ctaLabel: 'احجز طاولتك',
    action: 'book',
    accent: '#1a3324',
    active: true,
  },
];

export const INITIAL_ZONES: DeliveryZone[] = [
  { id: 'z1', name: 'وسط التل · الساحة', fee: 25, active: true },
  { id: 'z2', name: 'ضاحية التل والبلدية', fee: 35, active: true },
  { id: 'z3', name: 'وادي موسى ومنين', fee: 50, active: true },
  { id: 'z4', name: 'معربا والتل الجديد', fee: 45, active: true },
];

export const INITIAL_STORE: TalStore = {
  set: {
    tag: 'تل.. متعة تذوق القهوة المختصة',
    tag0: 'تـل متعة تذوق القهوة المختصة',
    sub: 'تجربة قهوة استثنائية وأجواء دافئة في قلب التل، ريف دمشق',
    hours: '8:00 ص – 2:00 ص',
    loc: 'التل، ريف دمشق، سوريا',
    phone: '',
    ig: 'Talcafe.sy',
    fb: 'Talcafe.sy',
    wifiName: 'TAL_CAFE_5G',
    wifiPass: 'talcoffee2026',
    shamCashId: '98421045',
    posts: '28',
    fol: '7.6K',
    cur: 'ل.س',
    y: '#f5a623',
    g: '#1a3324',
  },
  cats: CATS,
  prods: INITIAL_MENU,
  ads: INITIAL_ADS,
  zones: INITIAL_ZONES,
};

export const SEATING_ZONES = [
  {
    id: 0,
    title: 'الجلسات الداخلية الهادئة',
    desc: 'مثالية للعمل والقراءة',
  },
  {
    id: 1,
    title: 'جلسات الأصدقاء والجمعات',
    desc: 'مساحة واسعة للمجموعات',
  },
  {
    id: 2,
    title: 'الجلسة الخارجية / إطلالة التل',
    desc: 'هواء الريف والإطلالة',
  },
];

export const BLOOM_WORKSHOPS: WorkshopSession[] = [
  {
    id: 'cake-tal',
    title: 'ورشة تزيين الكيك × تل كافيه',
    subtitle: 'Bento Cake Decorating & Specialty Coffee',
    date: 'كل خميس وجمعة',
    time: '4:30 - 6:30 PM',
    location: 'قاعة تل كافيه التعاونية · التل، دمشق',
    price: 450,
    seatsLeft: 6,
    pairedDrink: 'سبانش لاتيه أو تل ماتشا مجاني مع الورشة',
    accent: '#e85a6b',
    tag: 'التعاون المميز',
    highlights: [
      'ميني بنتو كيك جاهز للتغليف والكريمة',
      'أدوات التزيين الاحترافية والألوان الطبيعية',
      'مشروبك المفضل من منيو تل كافيه المختصة',
      'علبة أنيقة لأخذ الكيك الخاص بكِ',
    ],
  },
  {
    id: 'paint-fairuz',
    title: 'ديت رسم وأكواب × أجواء فيروز',
    subtitle: 'Canvas & Ceramic Cup Painting',
    date: 'كل سبت وثلاثاء',
    time: '5:00 - 7:30 PM',
    location: 'ركن بلوم روم في تل كافيه · التل',
    price: 380,
    seatsLeft: 8,
    pairedDrink: 'لاتيه ساخن أو كركديه بلوبيري من تل كافيه',
    accent: '#f4b338',
    tag: 'الأكثر طلباً',
    highlights: [
      'لوحة كانفاس أو كوب سيراميك للرسم والتلوين',
      'ألوان أكريليك فاخرة وفراشي متنوعة',
      'موسيقى فيروزية هادئة وأجواء للبنات',
      'مشروب مختص دافئ أو بارد من تل كافيه',
    ],
  },
  {
    id: 'cookies-craft',
    title: 'ورشة تزيين الكوكيز والفخار',
    subtitle: 'Royal Icing Cookies & Clay Charms',
    date: 'كل أحد وأربعاء',
    time: '4:00 - 6:00 PM',
    location: 'تل كافيه × بلوم روم · التل، دمشق',
    price: 340,
    seatsLeft: 5,
    pairedDrink: 'كراميل لاتيه أو هوت شوكليت من تل كافيه',
    accent: '#1a3324',
    tag: 'تجربة جديدة',
    highlights: [
      'تشكيل وتزيين الكوكيز الطازجة بالرويال آيسنغ',
      'صناعة تعليقات لطيفة للأكواب والهدايا',
      'أجواء تفاعلية وصور تذكارية احترافية',
      'تشكيلة ضيافة قهوة من تل كافيه',
    ],
  },
];

export const COLLAB_CATEGORIES: CollabCategory[] = [
  {
    id: 'cafes',
    en: 'Cafés & Restaurants',
    ar: 'للتعاون واستضافة الورشات',
    desc: 'شراكة متكاملة لاستضافة ورشاتنا الإبداعية داخل الكافيه مع قائمة مشروبات مخصصة.',
  },
  {
    id: 'home',
    en: 'Home Businesses',
    ar: 'كيك، حلويات ومخبوزات',
    desc: 'تجهيز قوالب الكيك، الكوكيز، والضيافة اليدوية لورشات التزيين الأسبوعية.',
  },
  {
    id: 'handmade',
    en: 'Handmade Brands',
    ar: 'منتجات وأعمال يدوية متنوعة',
    desc: 'توزيعات، شمع، فخار، وإكسسوارات ترافق تجربة الضيوف في كل ورشة.',
  },
  {
    id: 'content',
    en: 'Content Collaboration',
    ar: 'للتعاون بصناعة المحتوى والترويج',
    desc: 'تصوير ريلز، تغطية لحظات الإبداع، ومحتوى بصري يعكس هوية المكانين.',
  },
  {
    id: 'ads',
    en: 'Advertising',
    ar: 'إعلانات للبراندات والمنتجات من خلال ورشاتنا وحسابنا',
    desc: 'عرض منتجاتكم أمام مجتمع بلوم روم وزوار تل كافيه بشكل إبداعي وطبيعي.',
  },
];

export const parseNumericPrice = (p: string | number): number => {
  if (typeof p === 'number') return p;
  const nums = String(p).match(/\d+/g);
  return nums && nums.length ? Number(nums[0]) : 100;
};
