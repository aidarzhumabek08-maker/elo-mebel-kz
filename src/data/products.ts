export type ProductCategory = 'Кухни' | 'Мягкая мебель' | 'Хранение' | 'Спальня';

export type ModelVariant =
  | 'lounge-chair'
  | 'modular-sofa'
  | 'kitchen-island'
  | 'wardrobe-glass'
  | 'platform-bed'
  | 'vanity-console'
  | 'tv-monolith'
  | 'dining-table';

export interface ProductSwatch {
  id: string;
  name: string;
  hex: string;
  frameHex: string;
  roughness: number;
  metalness: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  rating: number;
  reviewsCount: number;
  badge?: string;
  backdrop: '#E8EDE6' | '#F3ECE1' | '#E7EFF6';
  image: string;
  modelVariant: ModelVariant;
  description: string;
  leadTime: string;
  swatches: ProductSwatch[];
  details: string[];
  dimensions: { label: string; value: string }[];
  care: string[];
}

export interface OrderRecord {
  id: string;
  customer: string;
  district: string;
  date: string;
  itemsSummary: string;
  itemCount: number;
  total: number;
  deliverySpeed: 'Standard' | 'Express';
  status: 'Paid' | 'Packing' | 'Shipped' | 'Delivered';
}

export const CATEGORIES: ('Все' | ProductCategory)[] = [
  'Все',
  'Кухни',
  'Мягкая мебель',
  'Хранение',
  'Спальня',
];

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';
const asset = (path: string) => `${BASE_PATH}${path}`;

export const PRODUCTS: Product[] = [
  {
    id: 'elo-01',
    slug: 'monolith-lounge',
    name: 'Monolith Lounge 01',
    subtitle: 'Архитектурное кресло · Букле и орех',
    category: 'Мягкая мебель',
    price: 420000,
    rating: 4.9,
    reviewsCount: 48,
    badge: 'Флагман',
    backdrop: '#F3ECE1',
    image: asset('/images/cat-sofa.webp'),
    modelVariant: 'lounge-chair',
    description:
      'Скульптурное кресло с выверенным углом посадки 104°. Каркас из массива американского ореха с ЧПУ-стыковкой ±0.1 мм и обивка бельгийским букле Anti-Claw.',
    leadTime: '15–18 дней',
    swatches: [
      { id: 'alabaster', name: 'Алебастр Букле', hex: '#E8E2D8', frameHex: '#4E3829', roughness: 0.42, metalness: 0.06 },
      { id: 'sage', name: 'Шалфей Мат', hex: '#7C8A7B', frameHex: '#352B23', roughness: 0.38, metalness: 0.08 },
      { id: 'terracotta', name: 'Кирпичный Эмбер', hex: '#C85328', frameHex: '#25211E', roughness: 0.35, metalness: 0.08 },
      { id: 'charcoal', name: 'Антрацит Велюр', hex: '#2B2B29', frameHex: '#8E6D4B', roughness: 0.32, metalness: 0.12 },
    ],
    details: [
      'Скрытая шиповая стыковка каркаса на 5-осевом станке ЧПУ (±0.1 мм)',
      'Многослойный наполнитель Memory Foam HR40 + независимая поддержка',
      'Бельгийская ткань EasyClean · ресурс 100 000 циклов Мартиндейла',
      'Официальная гарантия ELO MEBEL 36 месяцев и бесплатная доставка по Алматы',
    ],
    dimensions: [
      { label: 'Ширина', value: '820 мм' },
      { label: 'Глубина', value: '860 мм' },
      { label: 'Высота', value: '760 мм' },
      { label: 'Высота посадки', value: '420 мм' },
      { label: 'Вес конструкции', value: '24 кг' },
    ],
    care: [
      'Сухая чистка мягкой щёткой или пылесосом 1 раз в неделю',
      'Свежие пятна удаляются влажной микрофиброй благодаря пропитке EasyClean',
      'Деревянный каркас обработан матовым маслом Osmo — избегайте абразивов',
    ],
  },
  {
    id: 'elo-02',
    slug: 'gola-quartz-kitchen',
    name: 'Gola Quartz Kitchen',
    subtitle: 'Кухонный гарнитур с островом · МДФ Эмаль',
    category: 'Кухни',
    price: 2360000,
    rating: 5.0,
    reviewsCount: 84,
    badge: 'Хит Алматы',
    backdrop: '#E8EDE6',
    image: asset('/images/hero-kitchen.webp'),
    modelVariant: 'kitchen-island',
    description:
      'Архитектурная кухня до потолка без видимых ручек (система Gola). 6-слойная сатиновая эмаль, кварцевый агломерат и скрытый врезной профиль LED 3000K.',
    leadTime: '15–18 дней',
    swatches: [
      { id: 'cashmere', name: 'Кашемир Сатин', hex: '#CFC6B8', frameHex: '#5E4431', roughness: 0.28, metalness: 0.08 },
      { id: 'graphite', name: 'Графит Soft-Touch', hex: '#343432', frameHex: '#8E6C4A', roughness: 0.30, metalness: 0.14 },
      { id: 'ivory', name: 'Тёплый Алебастр', hex: '#EDE8DF', frameHex: '#7A5B40', roughness: 0.26, metalness: 0.06 },
      { id: 'olive', name: 'Скандинавский Мох', hex: '#6F7C6E', frameHex: '#3B3028', roughness: 0.32, metalness: 0.08 },
    ],
    details: [
      'Австрийская фурнитура Blum Legrabox и подъёмники Aventos HF (200 000 циклов)',
      'Монолитный кварцевый агломерат 20 мм — стойкость к ножам и температуре',
      'Фрезерованный алюминиевый профиль LED 3000K с бесконтактным диммером',
      'Бесплатный лазерный замер, 3D-проект и чистый монтаж за 1 день',
    ],
    dimensions: [
      { label: 'Длина базового проекта', value: '3 400 мм' },
      { label: 'Высота до потолка', value: '2 550 мм' },
      { label: 'Глубина базы', value: '600 мм' },
      { label: 'Остров (опция)', value: '1 800 × 900 мм' },
    ],
    care: [
      'Антибликовые фасады Anti-Fingerprint легко протираются мягкой салфеткой',
      'Для кварцевой столешницы используйте нейтральные pH-средства',
      'Рекомендуемая влажность в помещении 40–60%',
    ],
  },
  {
    id: 'elo-03',
    slug: 'bronze-vitrine-wardrobe',
    name: 'Vitrine Bronze Wardrobe',
    subtitle: 'Гардеробная система до потолка · Стекло бронза',
    category: 'Хранение',
    price: 890000,
    rating: 4.9,
    reviewsCount: 61,
    badge: 'LED-датчик',
    backdrop: '#E7EFF6',
    image: asset('/images/cat-wardrobe.webp'),
    modelVariant: 'wardrobe-glass',
    description:
      'Встроенный шкаф-гардеробная с ультратонким алюминиевым профилем и закалённым стеклом бронза 4 мм. Автоматическая вертикальная LED-подсветка при открывании.',
    leadTime: '15–18 дней',
    swatches: [
      { id: 'bronze-oak', name: 'Дуб + Стекло Бронза', hex: '#8A6B4F', frameHex: '#1D1C1A', roughness: 0.30, metalness: 0.16 },
      { id: 'walnut-smoke', name: 'Орех + Дымчатый', hex: '#5D402D', frameHex: '#191918', roughness: 0.28, metalness: 0.18 },
      { id: 'sand-champagne', name: 'Песчаный + Шампань', hex: '#C7BBA8', frameHex: '#9C825E', roughness: 0.34, metalness: 0.12 },
    ],
    details: [
      'Экологичные плиты Egger (Австрия, класс E0.5) с герметичной PUR-кромкой 2 мм',
      'Бесшумная раздвижная система Hettich TopLine с доводчиками',
      'Велюровый органайзер для аксессуаров и выдвижные брючницы',
    ],
    dimensions: [
      { label: 'Ширина секций', value: '2 800 мм' },
      { label: 'Высота', value: '2 650 мм' },
      { label: 'Глубина', value: '620 мм' },
    ],
    care: [
      'Стекло очищается стандартным средством без аммиака',
      'Направляющие не требуют смазки — достаточно удалять пыль раз в полгода',
    ],
  },
  {
    id: 'elo-04',
    slug: 'cloud-boucle-sofa',
    name: 'Cloud Bouclé Modular',
    subtitle: 'Модульный диван · Бельгийское букле',
    category: 'Мягкая мебель',
    price: 940000,
    rating: 5.0,
    reviewsCount: 39,
    badge: 'Новинка',
    backdrop: '#F3ECE1',
    image: asset('/images/cat-sofa.webp'),
    modelVariant: 'modular-sofa',
    description:
      'Глубокий модульный диван для современной гостиной. Свободная перестановка секций, обволакивающая посадка Memory Foam и защита ткани от когтей домашних животных.',
    leadTime: '15–18 дней',
    swatches: [
      { id: 'milk-boucle', name: 'Молочный Букле', hex: '#ECE7DD', frameHex: '#49392C', roughness: 0.44, metalness: 0.04 },
      { id: 'warm-taupe', name: 'Тёплый Тауп', hex: '#ACA194', frameHex: '#3A2E25', roughness: 0.40, metalness: 0.05 },
      { id: 'forest', name: 'Глубокий Эвкалипт', hex: '#546458', frameHex: '#252320', roughness: 0.38, metalness: 0.06 },
    ],
    details: [
      'Каркас из камерного бруса и берёзовой фанеры 18 мм (без ДСП)',
      'Опциональный механизм ежедневного сна «Тик-Так» + бельевой короб',
      'Индивидуальная длина от 2.0 м до 4.2 м с шагом 10 см',
    ],
    dimensions: [
      { label: 'Длина', value: '2 900 мм' },
      { label: 'Глубина', value: '1 080 мм' },
      { label: 'Высота спинки', value: '740 мм' },
    ],
    care: [
      'Съёмные чехлы подушек допускают деликатную химчистку',
      'Ткань Anti-Claw устойчива к зацепкам и пролитым напиткам',
    ],
  },
  {
    id: 'elo-05',
    slug: 'atelier-panel-bed',
    name: 'Atelier Panel Bed',
    subtitle: 'Парящая кровать · Широкое изголовье',
    category: 'Спальня',
    price: 680000,
    rating: 4.9,
    reviewsCount: 52,
    backdrop: '#E8EDE6',
    image: asset('/images/cat-bed.webp'),
    modelVariant: 'platform-bed',
    description:
      'Интерьерная кровать с архитектурным стеновым изголовьем, парящими прикроватными тумбами и контурной тёплой подсветкой цоколя 3000K.',
    leadTime: '15–18 дней',
    swatches: [
      { id: 'mocha-suede', name: 'Мокко Микрозамша', hex: '#846955', frameHex: '#B99268', roughness: 0.42, metalness: 0.05 },
      { id: 'travertine', name: 'Травертин Песок', hex: '#CBBFA9', frameHex: '#5E4735', roughness: 0.38, metalness: 0.06 },
      { id: 'slate', name: 'Сланцевый Серый', hex: '#5A5C5E', frameHex: '#2A2826', roughness: 0.36, metalness: 0.08 },
    ],
    details: [
      'Усиленный подъёмный механизм на газлифтах с вместительным коробом',
      'Две интегрированные парящие тумбы с доводчиками Blum',
      'Встроенные скрытые розетки и USB-C в стеновой панели по запросу',
    ],
    dimensions: [
      { label: 'Спальное место', value: '1 800 × 2 000 мм' },
      { label: 'Ширина панели', value: '3 100 мм' },
      { label: 'Высота изголовья', value: '1 300 мм' },
    ],
    care: [
      'Микрозамша легко обновляется мягкой резиновой щёткой',
      'Рекомендуется проветривание короба раз в месяц',
    ],
  },
  {
    id: 'elo-06',
    slug: 'fluted-oak-vanity',
    name: 'Fluted Oak Vanity',
    subtitle: 'Туалетный столик · Рифлёный дуб и травертин',
    category: 'Спальня',
    price: 265000,
    rating: 4.9,
    reviewsCount: 34,
    backdrop: '#F3ECE1',
    image: asset('/images/cat-vanity.webp'),
    modelVariant: 'vanity-console',
    description:
      'Изящная бьюти-консоль с рифлёным дубовым фасадом, столешницей под натуральный травертин, тонкими латунными опорами и круглым LED-зеркалом.',
    leadTime: '12–15 дней',
    swatches: [
      { id: 'oak-brass', name: 'Натуральный Дуб', hex: '#BC9468', frameHex: '#A78752', roughness: 0.34, metalness: 0.14 },
      { id: 'walnut-noir', name: 'Орех + Чёрный металл', hex: '#63432E', frameHex: '#1C1B1A', roughness: 0.32, metalness: 0.18 },
      { id: 'cashmere-gold', name: 'Кашемир Эмаль', hex: '#D3C9BC', frameHex: '#B99864', roughness: 0.28, metalness: 0.14 },
    ],
    details: [
      'Сенсорное круглое зеркало с тёплой и нейтральной подсветкой 3000K–4500K',
      'Бархатный органайзер для украшений в выдвижном ящике Blum Tip-On',
      'Пуф в ткани букле в единой палитре (опция)',
    ],
    dimensions: [
      { label: 'Ширина', value: '1 200 мм' },
      { label: 'Глубина', value: '450 мм' },
      { label: 'Высота', value: '780 мм' },
    ],
    care: [
      'Протирайте поверхность слегка влажной мягкой тканью',
      'Избегайте контакта парфюмерии с латунным покрытием опор',
    ],
  },
  {
    id: 'elo-07',
    slug: 'slat-marble-tvzone',
    name: 'Slat & Marble TV Wall',
    subtitle: 'ТВ-зона · Парящая консоль и рейки',
    category: 'Хранение',
    price: 520000,
    rating: 4.8,
    reviewsCount: 29,
    backdrop: '#E7EFF6',
    image: asset('/images/cat-tvzone.webp'),
    modelVariant: 'tv-monolith',
    description:
      'Цельная архитектурная стена гостиной: парящая консоль из травертина и шпона ореха, акустические дубовые рейки, тёмный мрамор и скрытые кабель-каналы.',
    leadTime: '15–18 дней',
    swatches: [
      { id: 'walnut-nero', name: 'Орех + Мрамор Неро', hex: '#6C4832', frameHex: '#232322', roughness: 0.30, metalness: 0.12 },
      { id: 'oak-ivory', name: 'Дуб + Светлый Камень', hex: '#B99368', frameHex: '#DDD6CA', roughness: 0.34, metalness: 0.08 },
    ],
    details: [
      'Скрытые усиленные консольные навесы выдерживают до 90 кг',
      'Вертикальные световые линии LED встроены в боковые рейки',
      'Полная маскировка всех проводов ТВ, роутера и игровых консолей',
    ],
    dimensions: [
      { label: 'Ширина композиции', value: '3 000 мм' },
      { label: 'Высота', value: '2 600 мм' },
      { label: 'Глубина консоли', value: '420 мм' },
    ],
    care: [
      'Достаточно регулярного сухого ухода антистатической салфеткой',
    ],
  },
  {
    id: 'elo-08',
    slug: 'nordic-island-table',
    name: 'Nordic Monolith Table',
    subtitle: 'Обеденный стол · Шпон дуба и сталь',
    category: 'Кухни',
    price: 395000,
    rating: 5.0,
    reviewsCount: 22,
    backdrop: '#E8EDE6',
    image: asset('/images/workshop-cnc.webp'),
    modelVariant: 'dining-table',
    description:
      'Архитектурный обеденный стол со скошенной фаской 45° и массивными цилиндрическими опорами. Идеальный центр кухни-гостиной на 6–8 персон.',
    leadTime: '12–15 дней',
    swatches: [
      { id: 'natural-oak', name: 'Дуб Натуральный', hex: '#C09A6D', frameHex: '#3A322A', roughness: 0.34, metalness: 0.08 },
      { id: 'smoked-walnut', name: 'Копчёный Орех', hex: '#543A28', frameHex: '#1C1B19', roughness: 0.30, metalness: 0.10 },
      { id: 'travertine-top', name: 'Травертин Мат', hex: '#DDD5C7', frameHex: '#48433D', roughness: 0.28, metalness: 0.12 },
    ],
    details: [
      'Столешница МДФ 38 мм в натуральном шпоне под 3 слоями матового лака',
      'Высокая стойкость к горячей посуде и влаге',
      'Доступен в размерах от 160 см до 260 см',
    ],
    dimensions: [
      { label: 'Длина', value: '2 000 мм' },
      { label: 'Ширина', value: '950 мм' },
      { label: 'Высота', value: '750 мм' },
    ],
    care: [
      'Используйте подставки под кипящие кастрюли',
      'Очищайте мягкой влажной микрофиброй без спирта',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Сколько времени занимает изготовление мебели на заказ в Алматы?',
    a: 'Стандартный производственный цикл составляет 15–18 календарных дней с момента лазерного замера и утверждения 3D-проекта. Благодаря собственной станочной ЧПУ-присадке монтаж у вас дома занимает всего 1 день — чисто и без подгонок на месте.',
  },
  {
    q: 'Как работает рассрочка Kaspi Bank и Jusan Bank 0-0-24?',
    a: 'Оформляем рассрочку без переплат через Kaspi Bank (0-0-12 / 0-0-24) и Jusan Bank — в том числе дистанционно сразу после согласования спецификации. Вы видите ориентировочный платёж прямо в карточке каждого изделия и в корзине.',
  },
  {
    q: 'Как активируется VIP-скидка −5% на заказ всей квартиры?',
    a: 'При сумме корзины свыше 3 000 000 ₸ (например, кухня + гардеробная + спальня) скидка −5% рассчитывается и применяется автоматически в корзине и при оформлении заказа.',
  },
  {
    q: 'Можно ли изменить размеры и материалы под мою планировку?',
    a: 'Да. Все модели ELO MEBEL проектируются параметрически под миллиметры вашего помещения. Технолог приезжает на бесплатный замер по Алматы с физическими образцами Egger, эмали, кварца и бельгийских тканей.',
  },
  {
    q: 'Выполняете ли вы ЧПУ-присадку для мебельных мастеров (B2B)?',
    a: 'Да, наш цех принимает заказы B2B на точную станочную присадку деталей ЛДСП/МДФ (±0.1 мм) по картам раскроя и Базис-Мебельщик, включая срочный выпуск за 24 часа.',
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ELO-2641',
    customer: 'Айгерим Нурланова',
    district: 'ЖК Rams City · Алматы',
    date: '17 дек, 18:40',
    itemsSummary: 'Gola Quartz Kitchen + Vitrine Bronze',
    itemCount: 2,
    total: 3087500,
    deliverySpeed: 'Standard',
    status: 'Paid',
  },
  {
    id: 'ELO-2640',
    customer: 'Данияр Касымов',
    district: 'ЖК Esentai City · Алматы',
    date: '17 дек, 14:15',
    itemsSummary: 'Cloud Bouclé Modular · Молочный',
    itemCount: 1,
    total: 940000,
    deliverySpeed: 'Express',
    status: 'Packing',
  },
  {
    id: 'ELO-2639',
    customer: 'Мадина Серикбаева',
    district: 'Бостандыкский р-н',
    date: '16 дек, 19:05',
    itemsSummary: 'Monolith Lounge 01 (×2)',
    itemCount: 2,
    total: 840000,
    deliverySpeed: 'Standard',
    status: 'Shipped',
  },
  {
    id: 'ELO-2638',
    customer: 'Ерлан Муратов',
    district: 'ЖК Almaty Towers',
    date: '15 дек, 11:20',
    itemsSummary: 'Atelier Panel Bed + Fluted Oak Vanity',
    itemCount: 2,
    total: 945000,
    deliverySpeed: 'Standard',
    status: 'Delivered',
  },
  {
    id: 'ELO-2637',
    customer: 'Асель Жумабекова',
    district: 'Медеуский р-н',
    date: '14 дек, 16:50',
    itemsSummary: 'Slat & Marble TV Wall',
    itemCount: 1,
    total: 520000,
    deliverySpeed: 'Express',
    status: 'Delivered',
  },
];

export const REVENUE_30D = [
  { day: '19 ноя', revenue: 1120000, orders: 2 },
  { day: '21 ноя', revenue: 1680000, orders: 3 },
  { day: '23 ноя', revenue: 940000, orders: 1 },
  { day: '25 ноя', revenue: 2450000, orders: 4 },
  { day: '27 ноя', revenue: 1890000, orders: 3 },
  { day: '29 ноя', revenue: 3120000, orders: 5 },
  { day: '1 дек', revenue: 2210000, orders: 3 },
  { day: '3 дек', revenue: 2840000, orders: 4 },
  { day: '5 дек', revenue: 1960000, orders: 3 },
  { day: '7 дек', revenue: 3480000, orders: 6 },
  { day: '9 дек', revenue: 2790000, orders: 4 },
  { day: '11 дек', revenue: 3920000, orders: 6 },
  { day: '13 дек', revenue: 3150000, orders: 5 },
  { day: '15 дек', revenue: 4280000, orders: 7 },
  { day: '18 дек', revenue: 4860000, orders: 8 },
];

export function formatKZT(val: number): string {
  return `${Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`;
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
