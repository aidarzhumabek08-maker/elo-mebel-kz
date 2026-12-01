/**
 * ELO MEBEL (elo_mebel.kz) — Interactive Furniture Cost Calculator & Spec Engine
 * Calibrated for Almaty bespoke furniture market (KZT ₸)
 * Real @elo_mebel.kz offers:
 *  - 15–18 календарных дней производство
 *  - Рассрочка Kaspi Bank / Jusan Bank (0-0-12 / 0-0-24)
 *  - 5% скидка при заказе свыше 3 000 000 ₸
 *  - Бесплатный замер + 3D-проект + присадка на станках + чистый монтаж
 */

(function (global) {
  'use strict';

  const WHATSAPP_PHONE = '77762010051'; // +7 (776) 201-00-51 from @elo_mebel.kz bio
  const DISCOUNT_THRESHOLD = 3000000;
  const DISCOUNT_RATE = 0.05;

  const CATEGORIES = {
    kitchen: {
      id: 'kitchen',
      name: 'Кухонный гарнитур',
      shortName: 'Кухня',
      dim1: { label: 'Длина гарнитура', min: 1.8, max: 6.0, step: 0.1, def: 3.4, unit: 'м' },
      dim2: { label: 'Высота (до потолка)', min: 2.1, max: 3.0, step: 0.1, def: 2.5, unit: 'м' },
      basePerUnit: 235000, // KZT per linear meter base
      layouts: [
        { id: 'straight', label: 'Прямая', sub: 'Базовая', mult: 1.0 },
        { id: 'lshape', label: 'Угловая (Г-обр.)', sub: '+32% объём', mult: 1.32 },
        { id: 'ushape', label: 'П-образная', sub: '+58% объём', mult: 1.58 },
        { id: 'island', label: 'С островом', sub: '+48% остров', mult: 1.48 }
      ],
      materials: [
        { id: 'ldsp', label: 'ЛДСП Egger', sub: 'Австрия · базовый', mult: 1.0 },
        { id: 'mdf_film', label: 'МДФ в плёнке', sub: '+16% матовый', mult: 1.16 },
        { id: 'mdf_enamel', label: 'МДФ Эмаль', sub: '+34% премиум', mult: 1.34 },
        { id: 'veneer', label: 'Шпон + МДФ', sub: '+48% натуральный', mult: 1.48 }
      ],
      hardware: [
        { id: 'boyard', label: 'Boyard', sub: 'Базовая', add: 0 },
        { id: 'hettich', label: 'Hettich', sub: '+115 000 ₸', add: 115000 },
        { id: 'blum', label: 'Blum (Австрия)', sub: '+245 000 ₸', add: 245000 }
      ],
      extraGroupLabel: 'Столешница',
      extraOptions: [
        { id: 'postform', label: 'Постформинг', sub: 'Влагостойкий', addPerM: 28000 },
        { id: 'acrylic', label: 'Акриловый камень', sub: 'Бесшовный', addPerM: 82000 },
        { id: 'quartz', label: 'Кварцевый агломерат', sub: 'Премиум камень', addPerM: 128000 }
      ],
      addons: [
        { id: 'led', label: 'Тёплая LED-подсветка', price: 45000, checked: true },
        { id: 'cargo', label: 'Выдвижные карго / сушка', price: 68000, checked: false },
        { id: 'gola', label: 'Профиль Gola (без ручек)', price: 95000, checked: true },
        { id: 'builtin', label: 'Вырез и интеграция техники', price: 55000, checked: false }
      ],
      defaultLayout: 'lshape',
      defaultMaterial: 'mdf_enamel',
      defaultHardware: 'blum',
      defaultExtra: 'quartz',
      defaultFinish: 'cashmere',
      leadTime: '15–18 дней'
    },

    wardrobe: {
      id: 'wardrobe',
      name: 'Шкаф-купе / Гардеробная',
      shortName: 'Шкаф-купе',
      dim1: { label: 'Ширина шкафа', min: 1.2, max: 5.0, step: 0.1, def: 2.8, unit: 'м' },
      dim2: { label: 'Высота потолка', min: 2.1, max: 3.0, step: 0.1, def: 2.6, unit: 'м' },
      basePerUnit: 175000,
      layouts: [
        { id: 'sliding', label: 'Шкаф-купе', sub: 'Раздвижной', mult: 1.0 },
        { id: 'hinged', label: 'Распашной до потолка', sub: 'Скрытые петли', mult: 1.12 },
        { id: 'open_closet', label: 'Гардеробная система', sub: 'Открытые секции', mult: 1.28 }
      ],
      materials: [
        { id: 'ldsp', label: 'ЛДСП Egger', sub: 'Базовый', mult: 1.0 },
        { id: 'mirror', label: 'Зеркало / Бронза', sub: '+18% в профиле', mult: 1.18 },
        { id: 'mdf_fluted', label: 'МДФ фрезеровка', sub: '+30% дизайн', mult: 1.30 },
        { id: 'glass_bronze', label: 'Тонированное стекло', sub: '+42% витрина', mult: 1.42 }
      ],
      hardware: [
        { id: 'boyard', label: 'Стандарт', sub: 'Плавный ход', add: 0 },
        { id: 'hettich', label: 'Hettich TopLine', sub: '+95 000 ₸', add: 95000 },
        { id: 'blum', label: 'Blum + Алюм. профиль', sub: '+165 000 ₸', add: 165000 }
      ],
      addons: [
        { id: 'led', label: 'Вертикальная LED с датчиком', price: 58000, checked: true },
        { id: 'pantograph', label: 'Пантограф (лифт для одежды)', price: 48000, checked: false },
        { id: 'drawers', label: 'Блок из 4 ящиков + велюр', price: 72000, checked: true },
        { id: 'shoe', label: 'Выдвижная обувница', price: 39000, checked: false }
      ],
      defaultLayout: 'sliding',
      defaultMaterial: 'glass_bronze',
      defaultHardware: 'hettich',
      defaultFinish: 'graphite',
      leadTime: '15–18 дней'
    },

    sofa: {
      id: 'sofa',
      name: 'Мягкий диван на заказ',
      shortName: 'Диван',
      dim1: { label: 'Длина дивана', min: 1.8, max: 4.2, step: 0.1, def: 2.8, unit: 'м' },
      dim2: { label: 'Глубина посадки', min: 0.9, max: 1.3, step: 0.05, def: 1.05, unit: 'м' },
      basePerUnit: 195000,
      layouts: [
        { id: 'straight', label: 'Прямой 3-местный', sub: 'Классика', mult: 1.0 },
        { id: 'corner', label: 'Угловой (Оттоманка)', sub: '+35% зона отдыха', mult: 1.35 },
        { id: 'modular_u', label: 'Модульный П-обр.', sub: '+65% гостиная', mult: 1.65 }
      ],
      materials: [
        { id: 'velour', label: 'Велюр Anti-Claw', sub: 'Антикоготь', mult: 1.0 },
        { id: 'boucle', label: 'Букле Премиум', sub: '+18% тренд', mult: 1.18 },
        { id: 'suede', label: 'Итальянская замша', sub: '+28% люкс', mult: 1.28 },
        { id: 'chenille', label: 'Шенилл плотный', sub: '+14% износост.', mult: 1.14 }
      ],
      hardware: [
        { id: 'fixed', label: 'Без раскладки', sub: 'Монолитный уют', add: 0 },
        { id: 'tiktak', label: 'Пантограф (Тик-Так)', sub: '+75 000 ₸', add: 75000 },
        { id: 'dolphin', label: 'Дельфин + короб', sub: '+95 000 ₸', add: 95000 }
      ],
      addons: [
        { id: 'memory', label: 'Наполнение Memory Foam', price: 65000, checked: true },
        { id: 'pillows', label: 'Набор 4 декор. подушек', price: 32000, checked: true },
        { id: 'usb', label: 'Скрытый подлокотник-столик', price: 48000, checked: false },
        { id: 'led', label: 'Декоративная подсветка цоколя', price: 35000, checked: false }
      ],
      defaultLayout: 'corner',
      defaultMaterial: 'boucle',
      defaultHardware: 'tiktak',
      defaultFinish: 'ivory',
      leadTime: '15–18 дней'
    },

    bed: {
      id: 'bed',
      name: 'Интерьерная кровать',
      shortName: 'Кровать',
      dim1: { label: 'Ширина спального места', min: 1.4, max: 2.2, step: 0.2, def: 1.8, unit: 'м' },
      dim2: { label: 'Высота изголовья', min: 1.0, max: 1.6, step: 0.1, def: 1.3, unit: 'м' },
      basePerUnit: 215000,
      layouts: [
        { id: 'classic', label: 'Стандартный подиум', sub: 'Классика', mult: 1.0 },
        { id: 'floating', label: 'Парящая кровать', sub: '+16% скрытая опора', mult: 1.16 },
        { id: 'wide_panel', label: 'Широкое изголовье', sub: '+30% стеновые панели', mult: 1.30 }
      ],
      materials: [
        { id: 'velour', label: 'Велюр матовый', sub: 'Мягкий ворс', mult: 1.0 },
        { id: 'boucle', label: 'Букле Бельгия', sub: '+18% фактура', mult: 1.18 },
        { id: 'microsuede', label: 'Микрозамша', sub: '+22% премиум', mult: 1.22 }
      ],
      hardware: [
        { id: 'ortho', label: 'Ортопедическое основание', sub: 'Базовое', add: 0 },
        { id: 'lift', label: 'Подъёмный газлифт + короб', sub: '+88 000 ₸', add: 88000 }
      ],
      addons: [
        { id: 'led', label: 'Парящая LED-подсветка снизу', price: 38000, checked: true },
        { id: 'nightstands', label: '2 парящие прикроватные тумбы', price: 118000, checked: true },
        { id: 'mattress', label: 'Ортопедический матрас', price: 185000, checked: false },
        { id: 'sockets', label: 'Встроенные розетки в панели', price: 29000, checked: false }
      ],
      defaultLayout: 'wide_panel',
      defaultMaterial: 'microsuede',
      defaultHardware: 'lift',
      defaultFinish: 'travertine',
      leadTime: '15–18 дней'
    },

    vanity: {
      id: 'vanity',
      name: 'Туалетный столик',
      shortName: 'Туалетный столик',
      dim1: { label: 'Ширина столика', min: 0.8, max: 1.8, step: 0.1, def: 1.2, unit: 'м' },
      dim2: { label: 'Высота столешницы', min: 0.72, max: 0.85, step: 0.02, def: 0.78, unit: 'м' },
      basePerUnit: 135000,
      layouts: [
        { id: 'legs', label: 'На латунных ножках', sub: 'Изящный каркас', mult: 1.0 },
        { id: 'floating', label: 'Навесной парящий', sub: 'Скрытый монтаж', mult: 0.95 },
        { id: 'pedestal', label: 'С боковой тумбой', sub: '+34% хранение', mult: 1.34 }
      ],
      materials: [
        { id: 'ldsp', label: 'ЛДСП Egger', sub: 'Базовый', mult: 1.0 },
        { id: 'mdf_enamel', label: 'МДФ Эмаль', sub: '+26% сатин', mult: 1.26 },
        { id: 'fluted_oak', label: 'Рифлёный МДФ + Дуб', sub: '+38% дизайнерский', mult: 1.38 }
      ],
      hardware: [
        { id: 'boyard', label: 'Доводчики Стандарт', sub: 'Плавные ящики', add: 0 },
        { id: 'blum', label: 'Blum Tip-On / SoftClose', sub: '+48 000 ₸', add: 48000 }
      ],
      addons: [
        { id: 'led', label: 'Зеркало с сенсорной LED-подсветкой', price: 62000, checked: true },
        { id: 'pouf', label: 'Мягкий пуф Букле в тон', price: 54000, checked: true },
        { id: 'velvet_tray', label: 'Велюровый органайзер в ящик', price: 24000, checked: false },
        { id: 'stone_top', label: 'Столешница травертин/кварц', price: 78000, checked: false }
      ],
      defaultLayout: 'legs',
      defaultMaterial: 'fluted_oak',
      defaultHardware: 'blum',
      defaultFinish: 'oak',
      leadTime: '12–15 дней'
    },

    tvzone: {
      id: 'tvzone',
      name: 'ТВ-зона / Прихожая',
      shortName: 'ТВ-зона',
      dim1: { label: 'Общая ширина зоны', min: 1.6, max: 4.6, step: 0.1, def: 3.0, unit: 'м' },
      dim2: { label: 'Высота композиции', min: 2.2, max: 3.0, step: 0.1, def: 2.6, unit: 'м' },
      basePerUnit: 165000,
      layouts: [
        { id: 'console_slats', label: 'Консоль + Рейки', sub: 'Лёгкий минимализм', mult: 1.0 },
        { id: 'full_wall', label: 'Полная стена + Витрина', sub: '+42% шкаф со стеклом', mult: 1.42 },
        { id: 'hallway', label: 'Прихожая + Банкетка', sub: '+32% входная группа', mult: 1.32 }
      ],
      materials: [
        { id: 'ldsp', label: 'ЛДСП Egger', sub: 'Базовый', mult: 1.0 },
        { id: 'mdf_slats', label: 'МДФ + Дубовые рейки', sub: '+25% архитектура', mult: 1.25 },
        { id: 'enamel_stone', label: 'МДФ Эмаль + Шпон', sub: '+40% премиум', mult: 1.40 }
      ],
      hardware: [
        { id: 'push', label: 'Push-to-Open (без ручек)', sub: 'В комплекте', add: 0 },
        { id: 'blum', label: 'Blum Tip-On + Скрытые навесы', sub: '+85 000 ₸', add: 85000 }
      ],
      addons: [
        { id: 'led', label: 'Вертикальная LED в рейках', price: 46000, checked: true },
        { id: 'marble_panel', label: 'Стеновая панель под мрамор', price: 115000, checked: true },
        { id: 'cable', label: 'Скрытый кабель-канал ТВ', price: 22000, checked: false }
      ],
      defaultLayout: 'full_wall',
      defaultMaterial: 'mdf_slats',
      defaultHardware: 'blum',
      defaultFinish: 'walnut',
      leadTime: '15–18 дней'
    }
  };

  function formatKZT(val) {
    return Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸';
  }

  function calculatePrice(state) {
    const cat = CATEGORIES[state.category];
    const layoutObj = cat.layouts.find((l) => l.id === state.layout) || cat.layouts[0];
    const matObj = cat.materials.find((m) => m.id === state.material) || cat.materials[0];
    const hwObj = cat.hardware.find((h) => h.id === state.hardware) || cat.hardware[0];

    // Height / depth scaling factor gently applied
    const heightScale = state.category === 'kitchen' || state.category === 'wardrobe' || state.category === 'tvzone'
      ? 1 + Math.max(0, (state.dim2 - 2.4) * 0.22)
      : 1 + Math.max(0, (state.dim2 - cat.dim2.def) * 0.25);

    const baseCost = state.dim1 * cat.basePerUnit * layoutObj.mult * heightScale;
    const materialDelta = baseCost * (matObj.mult - 1);
    const hardwareCost = hwObj.add;

    let extraCost = 0;
    let extraLabel = '';
    if (cat.extraOptions && state.extra) {
      const exObj = cat.extraOptions.find((e) => e.id === state.extra) || cat.extraOptions[0];
      extraCost = exObj.addPerM * state.dim1 * (layoutObj.mult > 1.2 ? 1.22 : 1.0);
      extraLabel = exObj.label;
    }

    let addonsCost = 0;
    const selectedAddons = [];
    cat.addons.forEach((a) => {
      if (state.addons && state.addons[a.id]) {
        addonsCost += a.price;
        selectedAddons.push(a.label);
      }
    });

    const subtotal = Math.round((baseCost + materialDelta + hardwareCost + extraCost + addonsCost) / 1000) * 1000;
    const hasVipDiscount = subtotal >= DISCOUNT_THRESHOLD;
    const discountAmount = hasVipDiscount ? Math.round((subtotal * DISCOUNT_RATE) / 1000) * 1000 : 0;
    const finalTotal = subtotal - discountAmount;

    const kaspi12 = Math.round(finalTotal / 12);
    const jusan24 = Math.round(finalTotal / 24);
    const toDiscount = Math.max(0, DISCOUNT_THRESHOLD - subtotal);
    const discountProgress = Math.min(100, Math.round((subtotal / DISCOUNT_THRESHOLD) * 100));

    return {
      categoryName: cat.name,
      layoutLabel: layoutObj.label,
      materialLabel: matObj.label,
      hardwareLabel: hwObj.label,
      extraLabel,
      selectedAddons,
      baseCost: Math.round(baseCost / 1000) * 1000,
      materialDelta: Math.round(materialDelta / 1000) * 1000,
      hardwareCost,
      extraCost: Math.round(extraCost / 1000) * 1000,
      addonsCost,
      subtotal,
      hasVipDiscount,
      discountAmount,
      finalTotal,
      kaspi12,
      jusan24,
      toDiscount,
      discountProgress,
      leadTime: cat.leadTime
    };
  }

  function buildWhatsAppLink(state, calcResult, finishName) {
    const cat = CATEGORIES[state.category];
    const lines = [
      `Здравствуйте, ELO MEBEL! 👋`,
      `Рассчитал(а) проект в 3D-калькуляторе на сайте:`,
      ``,
      `📌 Категория: ${calcResult.categoryName}`,
      `📐 Размеры: ${state.dim1.toFixed(1)} ${cat.dim1.unit} × ${state.dim2.toFixed(1)} ${cat.dim2.unit}`,
      `🏗 Конфигурация: ${calcResult.layoutLabel}`,
      `🎨 Материал: ${calcResult.materialLabel} (${finishName})`,
      calcResult.extraLabel ? `🪨 Столешница: ${calcResult.extraLabel}` : null,
      `⚙️ Фурнитура / Механизм: ${calcResult.hardwareLabel}`,
      calcResult.selectedAddons.length ? `✨ Опции: ${calcResult.selectedAddons.join(', ')}` : null,
      ``,
      `💰 Ориентировочная стоимость: ${formatKZT(calcResult.finalTotal)}` + (calcResult.hasVipDiscount ? ` (учтена скидка 5% свыше 3 млн ₸!)` : ''),
      `💳 Рассрочка Kaspi / Jusan: от ${formatKZT(calcResult.jusan24)}/мес`,
      ``,
      `Хочу записаться на бесплатный замер и точный 3D-проект в Алматы!`
    ].filter(Boolean);

    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function buildB2BWhatsAppLink(sheets, urgent) {
    const perSheet = urgent ? 7500 : 5500;
    const total = sheets * perSheet;
    const msg = [
      `Здравствуйте, ELO MEBEL! 🔧`,
      `Интересует профессиональная присадка деталей для мебельщиков (Алматы):`,
      `• Объём: ${sheets} листов ЛДСП/МДФ`,
      `• Срочность: ${urgent ? 'Срочный заказ' : 'Стандартный срок'}`,
      `• Предварительный расчёт: ${formatKZT(total)}`,
      `Готов(а) отправить чертежи / схему присадки.`
    ].join('\n');
    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
  }

  function summarizeProjectBasket(items) {
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const hasVipDiscount = subtotal >= DISCOUNT_THRESHOLD;
    const discountAmount = hasVipDiscount ? Math.round((subtotal * DISCOUNT_RATE) / 1000) * 1000 : 0;
    const finalTotal = subtotal - discountAmount;
    return {
      count: items.length,
      subtotal,
      hasVipDiscount,
      discountAmount,
      finalTotal,
      kaspi12: Math.round(finalTotal / 12),
      jusan24: Math.round(finalTotal / 24),
      toDiscount: Math.max(0, DISCOUNT_THRESHOLD - subtotal),
      discountProgress: Math.min(100, Math.round((subtotal / DISCOUNT_THRESHOLD) * 100))
    };
  }

  function buildMultiProjectWhatsAppLink(items) {
    const summary = summarizeProjectBasket(items);
    const lines = [
      `Здравствуйте, ELO MEBEL! 👋`,
      `Собрал(а) комплексный проект квартиры в 3D-калькуляторе (${items.length} поз.):`,
      ``
    ];
    items.forEach((it, idx) => {
      lines.push(`${idx + 1}. ${it.categoryName} (${it.dims}, ${it.layoutLabel}, ${it.materialLabel}, ${it.finishName}) — ${formatKZT(it.subtotal)}`);
    });
    lines.push(``);
    if (summary.hasVipDiscount) {
      lines.push(`🎁 Скидка 5% (заказ свыше 3 млн ₸): −${formatKZT(summary.discountAmount)}`);
    }
    lines.push(`💰 Итого под ключ: ${formatKZT(summary.finalTotal)}`);
    lines.push(`💳 Рассрочка Kaspi / Jusan: от ${formatKZT(summary.jusan24)}/мес`);
    lines.push(``);
    lines.push(`Хочу записаться на бесплатный замер и 3D-проект всей квартиры в Алматы!`);
    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  global.ELO_CALCULATOR = {
    CATEGORIES,
    WHATSAPP_PHONE,
    DISCOUNT_THRESHOLD,
    formatKZT,
    calculatePrice,
    buildWhatsAppLink,
    buildB2BWhatsAppLink,
    summarizeProjectBasket,
    buildMultiProjectWhatsAppLink
  };
})(window);
