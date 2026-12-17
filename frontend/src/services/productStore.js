// Unified Persistent Multi-Product & Dynamic Category Store for Shop
// Supports Multi-Category E-Commerce (Apparel, Footwear, Electronics, Home, Beauty, Groceries, etc.),
// Dynamic Admin Category Creation/Editing/Deletion, and Category-Specific Product Statements & Specs.

const BASE_STORE_CATEGORIES = [
  {
    id: 'apparel',
    aliases: ['school-uniforms', 'boys-trousers', 'girls-skirts', 'uniforms'],
    number: 1,
    nameEn: 'Fashion & Apparel',
    nameAr: 'الأزياء والملابس',
    group: 'FASHION',
    icon: '👕',
    tagEn: 'Apparel',
    tagAr: 'الملابس',
    image: '/products/polo-shirt-front.jpg',
    statementEn: 'Men’s, women’s & kids’ clothing — configure garment sizes (XS–XXL) or waist measurements.',
    statementAr: 'ملابس رجالية ونسائية وأطفال — حدد مقاسات الملابس (XS–XXL) أو مقاسات الخصر.',
    optionLabelEn: 'Clothing Size',
    optionLabelAr: 'مقاس الملابس',
    defaultOptions: 'S, M, L, XL, XXL',
    optionPresets: [
      { label: 'Tops (XS–XXL)', value: 'XS, S, M, L, XL, XXL' },
      { label: 'Waist (28–38)', value: '28, 30, 32, 34, 36, 38' },
      { label: 'Free Size', value: 'Free Size' }
    ],
    exampleNameEn: 'e.g. Classic Cotton Polo Shirt',
    exampleNameAr: 'مثال: قميص بولو قطني كلاسيكي'
  },
  {
    id: 'footwear',
    aliases: ['shoes'],
    number: 2,
    nameEn: 'Footwear & Shoes',
    nameAr: 'الأحذية الرسمية والرياضية',
    group: 'FASHION',
    icon: '👞',
    tagEn: 'Footwear',
    tagAr: 'الأحذية',
    image: '/products/boys-black-shoes.jpg',
    statementEn: 'Leather shoes, sneakers, sandals & boots — specify EU or UK numeric shoe sizes.',
    statementAr: 'أحذية رسمية ورياضية وصنادل — حدد مقاسات الأحذية الأوروبية (EU).',
    optionLabelEn: 'Shoe Size (EU)',
    optionLabelAr: 'مقاس الحذاء (EU)',
    defaultOptions: '38, 39, 40, 41, 42, 43, 44',
    optionPresets: [
      { label: 'Adult EU (38–44)', value: '38, 39, 40, 41, 42, 43, 44' },
      { label: 'Youth EU (30–37)', value: '30, 32, 34, 36, 37' },
      { label: 'Women EU (36–41)', value: '36, 37, 38, 39, 40, 41' }
    ],
    exampleNameEn: 'e.g. Genuine Leather Oxford Shoes',
    exampleNameAr: 'مثال: حذاء جلدي كلاسيكي'
  },
  {
    id: 'electronics',
    aliases: ['electronics'],
    number: 3,
    nameEn: 'Electronics & Mobile Tech',
    nameAr: 'الإلكترونيات والهواتف والتقنية',
    group: 'TECH_SPORTS',
    icon: '⚡',
    tagEn: 'Electronics',
    tagAr: 'التقنية',
    image: '/products/electronics-mobile-accessories.jpg',
    statementEn: 'Smartphones, audio, chargers & gadgets — specify storage capacity, model variant, or color.',
    statementAr: 'الهواتف والسماعات والشواحن والأجهزة الذكية — حدد السعة التخزينية أو الإصدار أو اللون.',
    optionLabelEn: 'Model / Storage / Spec',
    optionLabelAr: 'الإصدار / السعة / المواصفات',
    defaultOptions: 'Standard, Pro Edition',
    optionPresets: [
      { label: 'Storage (128GB–512GB)', value: '128GB, 256GB, 512GB' },
      { label: 'Color (Black / Silver)', value: 'Midnight Black, Silver, Gold' },
      { label: 'Standard Model', value: 'Standard' }
    ],
    exampleNameEn: 'e.g. Wireless Noise-Cancelling Headphones',
    exampleNameAr: 'مثال: سماعات بلوتوث عازلة للضوضاء'
  },
  {
    id: 'home-kitchen',
    aliases: ['household', 'lunch-boxes'],
    number: 4,
    nameEn: 'Home, Kitchen & Dining',
    nameAr: 'المنزل والمطبخ والضيافة',
    group: 'HOME_LIVING',
    icon: '🏠',
    tagEn: 'Home & Kitchen',
    tagAr: 'المنزل والمطبخ',
    image: '/products/household-daily-essentials.jpg',
    statementEn: 'Home appliances, cookware, organizers & drinkware — specify capacity (ml/L), dimensions, or set pieces.',
    statementAr: 'مستلزمات المنزل والمطبخ والتخزين والضيافة — حدد السعة اللترية أو الحجم أو عدد القطع.',
    optionLabelEn: 'Capacity / Set Size',
    optionLabelAr: 'السعة / حجم الطقم',
    defaultOptions: 'Standard, Large',
    optionPresets: [
      { label: 'Volume (750ml / 1L / 2L)', value: '750ml, 1000ml, 2000ml' },
      { label: 'Set Count (3-Pack / 6-Pack)', value: 'Single, 3-Piece Set, 6-Piece Set' },
      { label: 'Box Size (S / M / L)', value: 'Small, Medium, Large' }
    ],
    exampleNameEn: 'e.g. Thermal Stainless Carafe & Organizer Set',
    exampleNameAr: 'مثال: طقم ضيافة وحافظات منزلية'
  },
  {
    id: 'beauty-care',
    aliases: ['healthcare'],
    number: 5,
    nameEn: 'Beauty, Perfumes & Care',
    nameAr: 'العطور والجمال والعناية الشخصية',
    group: 'BEAUTY_HEALTH',
    icon: '✨',
    tagEn: 'Beauty & Care',
    tagAr: 'العطور والعناية',
    image: '/products/healthcare-personal-care.jpg',
    statementEn: 'Perfumes, oud, skincare, grooming & health kits — specify bottle volume (ml) or kit type.',
    statementAr: 'العطور والعود والعناية بالبشرة والصحة — حدد حجم العبوة (مل) أو نوع المجموعة.',
    optionLabelEn: 'Volume / Kit Option',
    optionLabelAr: 'الحجم (مل) / نوع المجموعة',
    defaultOptions: '50ml, 100ml',
    optionPresets: [
      { label: 'Perfume (50ml / 100ml)', value: '50ml, 100ml, 200ml' },
      { label: 'Care Kit (Standard / Deluxe)', value: 'Standard Kit, Deluxe Pack' },
      { label: 'Single Pack', value: 'Standard' }
    ],
    exampleNameEn: 'e.g. Royal Omani Oud Eau de Parfum',
    exampleNameAr: 'مثال: عطر العود العماني الفاخر'
  },
  {
    id: 'bags-luggage',
    aliases: ['school-bags', 'travel-outdoor'],
    number: 6,
    nameEn: 'Bags, Travel & Luggage',
    nameAr: 'الحقائب والسفر والأمتعة',
    group: 'FASHION',
    icon: '🎒',
    tagEn: 'Bags & Travel',
    tagAr: 'الحقائب والسفر',
    image: '/products/travel-outdoor-accessories.jpg',
    statementEn: 'Backpacks, handbags, laptop bags & travel suitcases — specify liter capacity or cabin/check-in size.',
    statementAr: 'حقائب الظهر واليد واللابتوب وحقائب السفر — حدد السعة أو مقاس الحقيبة.',
    optionLabelEn: 'Bag Size / Capacity',
    optionLabelAr: 'حجم وسعة الحقيبة',
    defaultOptions: 'Medium (35L), Large (55L)',
    optionPresets: [
      { label: 'Luggage (20" / 24" / 28")', value: 'Cabin 20", Medium 24", Large 28"' },
      { label: 'Capacity (25L / 35L / 55L)', value: 'Compact (25L), Medium (35L), Large (55L)' },
      { label: 'Standard Bag', value: 'Standard' }
    ],
    exampleNameEn: 'e.g. Waterproof Travel Duffel & Laptop Bag',
    exampleNameAr: 'مثال: حقيبة سفر ولابتوب مقاومة للماء'
  },
  {
    id: 'watches-accessories',
    aliases: ['accessories'],
    number: 7,
    nameEn: 'Watches, Belts & Accessories',
    nameAr: 'الساعات والأحزمة والإكسسوارات',
    group: 'FASHION',
    icon: '⌚',
    tagEn: 'Accessories',
    tagAr: 'الإكسسوارات',
    image: '/products/school-accessories-set.jpg',
    statementEn: 'Wristwatches, leather belts, sunglasses, wallets & socks — specify strap style, finish, or size.',
    statementAr: 'الساعات والأحزمة الجلدية والنظارات والمحافظ — حدد اللون أو المقاس.',
    optionLabelEn: 'Style / Strap Size',
    optionLabelAr: 'النمط / المقاس',
    defaultOptions: 'Standard (Adjustable)',
    optionPresets: [
      { label: 'Adjustable / One Size', value: 'Standard (Adjustable)' },
      { label: 'Watch Case (40mm / 44mm)', value: '40mm, 44mm' },
      { label: 'Socks (S / M / L)', value: 'S, M, L' }
    ],
    exampleNameEn: 'e.g. Classic Leather Belt & Buckle Set',
    exampleNameAr: 'مثال: حزام جلدي كلاسيكي فاخر'
  },
  {
    id: 'sports-fitness',
    aliases: ['fitness-sports'],
    number: 8,
    nameEn: 'Sports, Gym & Fitness',
    nameAr: 'الرياضة واللياقة البدنية',
    group: 'TECH_SPORTS',
    icon: '🏃',
    tagEn: 'Sports',
    tagAr: 'الرياضة',
    image: '/products/fitness-sports-equipment.jpg',
    statementEn: 'Gym weights, resistance bands, footballs & active gear — specify weight (kg) or athletic size.',
    statementAr: 'معدات الجيم والأثقال والرياضة — حدد الوزن بالكيلوجرام أو المقاس الرياضي.',
    optionLabelEn: 'Weight / Gear Spec',
    optionLabelAr: 'الوزن / المواصفات الرياضية',
    defaultOptions: '2kg Pair, 5kg Pair, 10kg Pair',
    optionPresets: [
      { label: 'Weights (2kg / 5kg / 10kg)', value: '2kg Pair, 5kg Pair, 10kg Pair' },
      { label: 'Resistance (Light / Med / Heavy)', value: 'Light, Medium, Heavy' },
      { label: 'Standard Gear', value: 'Standard' }
    ],
    exampleNameEn: 'e.g. Neoprene Training Dumbbells & Jump Rope',
    exampleNameAr: 'مثال: طقم أثقال تدريب وحبل قفز'
  },
  {
    id: 'groceries-dining',
    aliases: ['groceries'],
    number: 9,
    nameEn: 'Groceries, Honey & Beverages',
    nameAr: 'المواد الغذائية والعسل والقهوة',
    group: 'HOME_LIVING',
    icon: '🍯',
    tagEn: 'Groceries',
    tagAr: 'الأغذية والقهوة',
    image: '/products/lunch-boxes-drinkware.jpg',
    statementEn: 'Omani honey, dates, specialty coffee, spices & gourmet pantry — specify net weight (g/kg) or pack count.',
    statementAr: 'العسل العماني والتمور والقهوة المختصة والمواد الغذائية — حدد الوزن الصافي (جم / كجم).',
    optionLabelEn: 'Net Weight / Pack',
    optionLabelAr: 'الوزن الصافي / العبوة',
    defaultOptions: '250g, 500g, 1kg',
    optionPresets: [
      { label: 'Weight (250g / 500g / 1kg)', value: '250g, 500g, 1kg' },
      { label: 'Beverage (12-Pack / 24-Pack)', value: 'Single Pack, Box of 12, Box of 24' },
      { label: 'Standard Pack', value: 'Standard Pack' }
    ],
    exampleNameEn: 'e.g. Pure Omani Sidr Honey',
    exampleNameAr: 'مثال: عسل سدر عماني طبيعي'
  },
  {
    id: 'books-stationery',
    aliases: ['stationery-books'],
    number: 10,
    nameEn: 'Books, Office & Stationery',
    nameAr: 'الكتب والقرطاسية والمكاتب',
    group: 'STUDY_KIDS',
    icon: '📚',
    tagEn: 'Books & Office',
    tagAr: 'الكتب والمكاتب',
    image: '/products/cambridge-english-book.jpg',
    statementEn: 'Books, executive notebooks, pens & office supplies — specify edition, format, or pack quantity.',
    statementAr: 'الكتب والدفاتر والأدوات المكتبية — حدد الطبعة أو نوع الغلاف أو حجم المجموعة.',
    optionLabelEn: 'Edition / Format',
    optionLabelAr: 'الطبعة / النوع',
    defaultOptions: 'Standard Edition, Hardcover',
    optionPresets: [
      { label: 'Book Format (Paperback / Hardcover)', value: 'Paperback, Hardcover' },
      { label: 'Stages (Stage 1–6)', value: 'Stage 1, Stage 2, Stage 3, Stage 4, Stage 5, Stage 6' },
      { label: 'Office Pack (Single / Box of 10)', value: 'Single, Pack of 5, Box of 10' }
    ],
    exampleNameEn: 'e.g. Executive Hardcover Journal & Pen Set',
    exampleNameAr: 'مثال: دفتر ملاحظات فاخر مع طقم أقلام'
  },
  {
    id: 'toys-gifts',
    aliases: ['toys-educational', 'gifts-craft'],
    number: 11,
    nameEn: 'Toys, Kids, Art & Gifts',
    nameAr: 'الألعاب والفنون والهدايا',
    group: 'STUDY_KIDS',
    icon: '🎨',
    tagEn: 'Toys & Gifts',
    tagAr: 'الألعاب والهدايا',
    image: '/products/gifts-art-craft.jpg',
    statementEn: 'Educational toys, puzzles, fine art supplies & gift boxes — specify age group or set size.',
    statementAr: 'ألعاب الأطفال والأطقم الفنية وصناديق الهدايا — حدد الفئة العمرية أو حجم الطقم.',
    optionLabelEn: 'Set / Age Option',
    optionLabelAr: 'حجم الطقم / الفئة العمرية',
    defaultOptions: 'Standard Set, Deluxe Gift Box',
    optionPresets: [
      { label: 'Art Set (12-Color / 24-Color)', value: '12-Color Set, 24-Color Set, 48-Color Set' },
      { label: 'Age Group (3–6 / 7–12)', value: 'Ages 3-6, Ages 7-12' },
      { label: 'Gift Box (Standard / Luxury)', value: 'Standard Set, Luxury Gift Box' }
    ],
    exampleNameEn: 'e.g. Artist Acrylic Painting & Gift Set',
    exampleNameAr: 'مثال: طقم ألوان رسم وصندوق هدايا'
  }
];

// Builds a marketplace-style category (Daraz / Temu style departments)
const mkCat = (number, id, group, icon, nameEn, nameAr, tagEn, tagAr, image, statementEn, optionLabelEn, defaultOptions, presets) => ({
  id,
  aliases: [],
  number,
  nameEn,
  nameAr,
  group,
  icon,
  tagEn,
  tagAr,
  image,
  statementEn,
  statementAr: statementEn,
  optionLabelEn,
  optionLabelAr: optionLabelEn,
  defaultOptions,
  optionPresets: presets.map((v) => ({ label: v, value: v })),
  exampleNameEn: `e.g. Premium ${nameEn} Item`,
  exampleNameAr: `مثال: منتج ${nameAr}`
});

const EXTRA_STORE_CATEGORIES = [
  mkCat(12, 'mobiles-tablets', 'TECH_SPORTS', '📱', 'Mobiles & Tablets', 'الهواتف والأجهزة اللوحية', 'Mobiles', 'الهواتف', '/products/electronics-mobile-accessories.jpg', 'Smartphones, tablets, cases & accessories — specify storage, color or model.', 'Storage / Color', '64GB, 128GB, 256GB', ['64GB, 128GB, 256GB', 'Black, Silver, Gold']),
  mkCat(13, 'computers-gaming', 'TECH_SPORTS', '💻', 'Computers & Gaming', 'الحواسيب والألعاب', 'Computers', 'الحواسيب', '/products/electronics-mobile-accessories.jpg', 'Laptops, monitors, keyboards, consoles & gaming gear — specify RAM, storage or model.', 'Spec / Model', '8GB / 256GB, 16GB / 512GB', ['8GB / 256GB, 16GB / 512GB', 'Standard']),
  mkCat(14, 'mens-fashion', 'FASHION', '👔', "Men's Fashion", 'أزياء الرجال', "Men", 'رجالي', '/products/polo-shirt-front.jpg', "Shirts, trousers, thobes & men's wear — specify clothing size.", 'Clothing Size', 'S, M, L, XL, XXL', ['S, M, L, XL, XXL', '30, 32, 34, 36, 38']),
  mkCat(15, 'womens-fashion', 'FASHION', '👗', "Women's Fashion", 'أزياء النساء', 'Women', 'نسائي', '/products/girls-gray-skirt.jpg', "Dresses, abayas, skirts & women's wear — specify clothing size.", 'Clothing Size', 'XS, S, M, L, XL', ['XS, S, M, L, XL', 'Free Size']),
  mkCat(16, 'jewelry-beauty-acc', 'FASHION', '💍', 'Jewelry & Accessories', 'المجوهرات والإكسسوارات', 'Jewelry', 'المجوهرات', '/products/school-accessories-set.jpg', 'Rings, necklaces, bracelets & fashion accessories — specify size or finish.', 'Size / Finish', 'Small, Medium, Large', ['Small, Medium, Large', 'Standard']),
  mkCat(17, 'home-appliances', 'HOME_LIVING', '🔌', 'Home Appliances', 'الأجهزة المنزلية', 'Appliances', 'الأجهزة', '/products/household-daily-essentials.jpg', 'Kitchen & home appliances — specify model, capacity or power.', 'Model / Capacity', 'Standard, Large', ['Standard, Large', '1L, 2L, 5L']),
  mkCat(18, 'furniture-decor', 'HOME_LIVING', '🛋️', 'Furniture & Decor', 'الأثاث والديكور', 'Furniture', 'الأثاث', '/products/household-daily-essentials.jpg', 'Furniture, lighting, rugs & home decor — specify size or color.', 'Size / Color', 'Small, Medium, Large', ['Small, Medium, Large', 'Standard']),
  mkCat(19, 'garden-outdoor', 'HOME_LIVING', '🌿', 'Garden & Outdoor', 'الحدائق والأماكن الخارجية', 'Garden', 'الحدائق', '/products/travel-outdoor-accessories.jpg', 'Plants, garden tools, camping & outdoor gear — specify size or pack.', 'Size / Pack', 'Standard, Large', ['Standard, Large', 'Single, 3-Pack']),
  mkCat(20, 'baby-kids', 'BABY_PETS', '🍼', 'Baby & Kids', 'الأطفال والرضع', 'Baby', 'الأطفال', '/products/toys-educational-products.jpg', 'Baby care, kids clothing, strollers & feeding — specify age or size.', 'Age / Size', '0-6M, 6-12M, 1-3Y', ['0-6M, 6-12M, 1-3Y', 'Standard']),
  mkCat(21, 'pets', 'BABY_PETS', '🐾', 'Pet Supplies', 'مستلزمات الحيوانات', 'Pets', 'الحيوانات', '/products/gifts-art-craft.jpg', 'Pet food, toys, beds & accessories — specify weight or size.', 'Weight / Size', '500g, 1kg, 5kg', ['500g, 1kg, 5kg', 'Small, Medium, Large']),
  mkCat(22, 'automotive', 'AUTO_TOOLS', '🚗', 'Automotive & Motorbike', 'السيارات والدراجات', 'Auto', 'السيارات', '/products/travel-outdoor-accessories.jpg', 'Car care, accessories, tyres & motorbike gear — specify fit or size.', 'Fit / Size', 'Universal, Standard', ['Universal, Standard', 'Small, Medium, Large']),
  mkCat(23, 'tools-hardware', 'AUTO_TOOLS', '🛠️', 'Tools & Hardware', 'الأدوات والمعدات', 'Tools', 'الأدوات', '/products/fitness-sports-equipment.jpg', 'Power tools, hand tools & hardware — specify set or size.', 'Set / Size', 'Single, Set of 10', ['Single, Set of 10', 'Standard'])
];

export const DEFAULT_STORE_CATEGORIES = [...BASE_STORE_CATEGORIES, ...EXTRA_STORE_CATEGORIES];

export const STORE_TEMPLATE_IMAGES = [
  { label: 'Apparel / Shirt', url: '/products/polo-shirt-front.jpg', category: 'apparel' },
  { label: 'Trousers / Pants', url: '/products/boys-gray-trousers.jpg', category: 'apparel' },
  { label: 'Footwear / Shoes', url: '/products/boys-black-shoes.jpg', category: 'footwear' },
  { label: 'Tech & Electronics', url: '/products/electronics-mobile-accessories.jpg', category: 'electronics' },
  { label: 'Home & Storage', url: '/products/household-daily-essentials.jpg', category: 'home-kitchen' },
  { label: 'Drinkware & Pantry', url: '/products/lunch-boxes-drinkware.jpg', category: 'groceries-dining' },
  { label: 'Beauty & Care', url: '/products/healthcare-personal-care.jpg', category: 'beauty-care' },
  { label: 'Travel & Luggage', url: '/products/travel-outdoor-accessories.jpg', category: 'bags-luggage' },
  { label: 'Backpacks', url: '/products/school-bags-accessories.jpg', category: 'bags-luggage' },
  { label: 'Watches & Belts', url: '/products/school-accessories-set.jpg', category: 'watches-accessories' },
  { label: 'Sports & Gym', url: '/products/fitness-sports-equipment.jpg', category: 'sports-fitness' },
  { label: 'Books & Office', url: '/products/cambridge-english-book.jpg', category: 'books-stationery' },
  { label: 'Art & Gifts', url: '/products/gifts-art-craft.jpg', category: 'toys-gifts' }
];

// Exported alias for backward compatibility
export const OFFICIAL_CATEGORIES = DEFAULT_STORE_CATEGORIES;

// Category groups used to organise the store menu, category page and admin select
export const CATEGORY_GROUPS = [
  { id: 'FASHION', labelEn: 'Fashion & Accessories', labelAr: 'الأزياء والإكسسوارات' },
  { id: 'TECH_SPORTS', labelEn: 'Tech & Sports', labelAr: 'التقنية والرياضة' },
  { id: 'HOME_LIVING', labelEn: 'Home & Living', labelAr: 'المنزل والمعيشة' },
  { id: 'BEAUTY_HEALTH', labelEn: 'Beauty & Health', labelAr: 'الجمال والصحة' },
  { id: 'STUDY_KIDS', labelEn: 'Books, Kids & Gifts', labelAr: 'الكتب والأطفال والهدايا' },
  { id: 'BABY_PETS', labelEn: 'Baby & Pets', labelAr: 'الأطفال والحيوانات' },
  { id: 'AUTO_TOOLS', labelEn: 'Automotive & Tools', labelAr: 'السيارات والأدوات' },
  { id: 'CUSTOM', labelEn: 'Other Categories', labelAr: 'فئات أخرى' }
];

const CATEGORIES_STORAGE_KEY = 'shop_store_categories_v2';
const PREVIOUS_CATEGORIES_KEY = 'shop_store_categories_v1';

// Read all dynamic store categories (default + any admin-created categories)
export function getStoreCategories() {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading store categories:', err);
  }
  // Migrate from v1: keep admin-created custom categories, add the new marketplace defaults
  try {
    const prev = JSON.parse(localStorage.getItem(PREVIOUS_CATEGORIES_KEY) || '[]');
    const custom = Array.isArray(prev) ? prev.filter((c) => c && c.isCustom) : [];
    const merged = [...DEFAULT_STORE_CATEGORIES, ...custom];
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch (_) {}
  return DEFAULT_STORE_CATEGORIES;
}

// Save categories and broadcast update to Header, HomePage, UniformsPage, CategoryCards & Admin
export function saveStoreCategories(categories) {
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error('Error saving store categories:', err);
  }
  try {
    window.dispatchEvent(new CustomEvent('ips-categories-updated', { detail: categories }));
  } catch (_) {}
}

// Add a new custom store category
export function addStoreCategory(catInput) {
  const current = getStoreCategories();
  const cleanName = (catInput.nameEn || 'New Category').trim();
  const baseSlug = (catInput.id || cleanName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || `cat-${Date.now().toString().slice(-5)}`;

  const uniqueId = current.some(c => c.id === baseSlug)
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const optionLabelEn = (catInput.optionLabelEn || 'Option / Variant').trim();
  const defaultOptions = (catInput.defaultOptions || 'Standard').trim();
  const statementEn = (catInput.statementEn || `Products in ${cleanName} — specify ${optionLabelEn.toLowerCase()} and pricing details.`).trim();

  const newCat = {
    id: uniqueId,
    aliases: [],
    number: current.length + 1,
    nameEn: cleanName,
    nameAr: (catInput.nameAr || cleanName).trim(),
    group: catInput.group || 'CUSTOM',
    icon: (catInput.icon || '🛍️').trim(),
    tagEn: (catInput.tagEn || cleanName.split(' ')[0] || 'Store').trim(),
    tagAr: (catInput.tagAr || catInput.nameAr || cleanName).trim(),
    image: (catInput.image || '/products/household-daily-essentials.jpg').trim(),
    statementEn,
    statementAr: (catInput.statementAr || statementEn).trim(),
    optionLabelEn,
    optionLabelAr: (catInput.optionLabelAr || 'الخيار / المواصفات').trim(),
    defaultOptions,
    optionPresets: [
      { label: `Default (${defaultOptions})`, value: defaultOptions },
      { label: 'Standard Single Item', value: 'Standard' }
    ],
    exampleNameEn: `e.g. Premium ${cleanName} Item`,
    exampleNameAr: `مثال: منتج ${catInput.nameAr || cleanName}`,
    isCustom: true
  };

  const updated = [...current, newCat];
  saveStoreCategories(updated);
  return newCat;
}

// Update an existing store category
export function updateStoreCategory(id, updates) {
  const current = getStoreCategories();
  const updated = current.map(c => {
    if (c.id !== id) return c;
    const merged = { ...c, ...updates };
    if (updates.defaultOptions) {
      merged.optionPresets = [
        { label: `Default (${updates.defaultOptions})`, value: updates.defaultOptions },
        ...(c.optionPresets || []).filter(p => p.value !== updates.defaultOptions).slice(0, 2)
      ];
    }
    return merged;
  });
  saveStoreCategories(updated);
  return updated.find(c => c.id === id);
}

// Delete a store category
export function deleteStoreCategory(id) {
  const current = getStoreCategories();
  const updated = current.filter(c => c.id !== id);
  saveStoreCategories(updated);
  return updated;
}

// Reset categories to default multi-product store categories
export function resetCategoriesToDefault() {
  saveStoreCategories(DEFAULT_STORE_CATEGORIES);
  return DEFAULT_STORE_CATEGORIES;
}

// Helper: check whether a product belongs to a selected category ID (supports custom categories & legacy aliases)
export function matchesProductCategory(product, selectedCategoryId, categories = null) {
  if (!selectedCategoryId || selectedCategoryId === 'all' || selectedCategoryId === 'ALL') return true;
  if (product.category === selectedCategoryId || product.subCategory === selectedCategoryId) return true;

  const list = categories || getStoreCategories();
  const catObj = list.find(c => c.id === selectedCategoryId || (Array.isArray(c.aliases) && c.aliases.includes(selectedCategoryId)));
  if (!catObj) return false;

  const validSlugs = [catObj.id, ...(catObj.aliases || [])];
  return validSlugs.includes(product.category) || validSlugs.includes(product.subCategory);
}

// Helper: resolve category object for any product or category ID
export function resolveCategoryForProduct(categoryOrProduct, categories = null) {
  const list = categories || getStoreCategories();
  const rawCat = typeof categoryOrProduct === 'string'
    ? categoryOrProduct
    : (categoryOrProduct?.subCategory || categoryOrProduct?.category || '');
  const primaryCat = typeof categoryOrProduct === 'object' ? categoryOrProduct?.category : rawCat;

  return (
    list.find(c => c.id === rawCat) ||
    list.find(c => c.id === primaryCat) ||
    list.find(c => Array.isArray(c.aliases) && (c.aliases.includes(rawCat) || c.aliases.includes(primaryCat))) ||
    list[0]
  );
}

export const INITIAL_PRODUCTS = [
  {
    id: 1,
    sku: 'APP-POLO-MRN',
    nameEn: 'Classic Cotton Polo Shirt (Maroon)',
    nameAr: 'قميص بولو قطني كلاسيكي (عنابي)',
    subtitleEn: 'Breathable Pique Cotton — Maroon Polo',
    subtitleAr: 'قطن بيكيه فاخر ومريح — قميص بولو عنابي',
    category: 'apparel',
    collectionEn: 'Fashion & Apparel',
    collectionAr: 'الأزياء والملابس',
    price: 6.000,
    stock: 85,
    threshold: 15,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeLabel: 'Clothing Size',
    defaultSize: 'M',
    image: '/products/polo-shirt-front.jpg',
    images: [
      '/products/polo-shirt-front.jpg',
      '/products/polo-shirt-back.jpg',
      '/products/polo-collar-detail.jpg',
      '/products/polo-fabric-detail.jpg'
    ],
    descEn: 'Breathable cotton pique polo shirt with contrast gold-trimmed collar and reinforced stitching for everyday comfort.',
    descAr: 'قميص بولو قطني مريح بياقة أنيقة وتطريز متين ملائم للاستخدام اليومي.',
    isActive: true
  },
  {
    id: 2,
    sku: 'APP-TRSR-GRY',
    nameEn: 'Tailored Regular-Fit Trousers (Gray)',
    nameAr: 'بنطال رمادي كلاسيكي مريح',
    subtitleEn: 'Wrinkle-Resistant Formal & Casual Trousers',
    subtitleAr: 'بنطال رمادي أنيق مقاوم للتجاعيد',
    category: 'apparel',
    collectionEn: 'Fashion & Apparel',
    collectionAr: 'الأزياء والملابس',
    price: 8.500,
    stock: 55,
    threshold: 10,
    sizes: ['28', '30', '32', '34', '36', '38'],
    sizeLabel: 'Waist Size (Inches)',
    defaultSize: '32',
    image: '/products/boys-gray-trousers.jpg',
    images: ['/products/boys-gray-trousers.jpg'],
    descEn: 'Regular fit tailored trousers with adjustable inner waist and durable wrinkle-resistant fabric.',
    descAr: 'بنطال رمادي مريح بخياطة متينة ومقاس أنيق مع خصر داخلي قابل للتعديل.',
    isActive: true
  },
  {
    id: 3,
    sku: 'APP-SKRT-GRY',
    nameEn: 'Classic Pleated Midi Skirt (Gray)',
    nameAr: 'تنورة رمادية كلاسيكية بكسرات',
    subtitleEn: 'Soft Twill Pleated Skirt',
    subtitleAr: 'تنورة بكسرات أنيقة وقماش ناعم',
    category: 'apparel',
    collectionEn: 'Fashion & Apparel',
    collectionAr: 'الأزياء والملابس',
    price: 8.000,
    stock: 60,
    threshold: 10,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    sizeLabel: 'Clothing Size',
    defaultSize: 'M',
    image: '/products/girls-gray-skirt.jpg',
    images: ['/products/girls-gray-skirt.jpg'],
    descEn: 'Comfortable classic pleated skirt crafted from wrinkle-resistant twill with a flexible waist.',
    descAr: 'تنورة مريحة بكسرات أنيقة وقماش متين مقاوم للتجعد.',
    isActive: true
  },
  {
    id: 4,
    sku: 'SHOE-OXF-BLK',
    nameEn: 'Genuine Leather Oxford Shoes (Black)',
    nameAr: 'حذاء جلدي كلاسيكي أسود',
    subtitleEn: 'Genuine Leather Lace-up Dress Shoes',
    subtitleAr: 'حذاء جلدي طبيعي برباط ونعل مريح',
    category: 'footwear',
    collectionEn: 'Footwear & Shoes',
    collectionAr: 'الأحذية الرسمية والرياضية',
    price: 12.500,
    stock: 35,
    threshold: 8,
    sizes: ['38', '39', '40', '41', '42', '43', '44'],
    sizeLabel: 'Shoe Size (EU)',
    defaultSize: '41',
    image: '/products/boys-black-shoes.jpg',
    images: ['/products/boys-black-shoes.jpg'],
    descEn: 'Genuine scuff-resistant leather with non-marking rubber outsole and cushioned arch support.',
    descAr: 'حذاء جلدي متين ومريح بنعل طبي مانع للانزلاق ومقاوم للاحتكاك.',
    isActive: true
  },
  {
    id: 5,
    sku: 'SHOE-MRY-BLK',
    nameEn: 'Classic Strap Leather Flats (Black)',
    nameAr: 'حذاء جلدي كلاسيكي بحزام مريح (أسود)',
    subtitleEn: 'Cushioned Everyday Leather Footwear',
    subtitleAr: 'حذاء جلدي أنيق بحزام مريح ونعل داعم',
    category: 'footwear',
    collectionEn: 'Footwear & Shoes',
    collectionAr: 'الأحذية الرسمية والرياضية',
    price: 12.500,
    stock: 28,
    threshold: 6,
    sizes: ['36', '37', '38', '39', '40', '41'],
    sizeLabel: 'Shoe Size (EU)',
    defaultSize: '38',
    image: '/products/girls-black-shoes.jpg',
    images: ['/products/girls-black-shoes.jpg'],
    descEn: 'Classic leather flats with supportive arch insole and easy strap closure.',
    descAr: 'حذاء كلاسيكي أنيق ومريح بحزام عملي ونعل داخلي يدعم القدم.',
    isActive: true
  },
  {
    id: 6,
    sku: 'ACCS-BELT-BLK',
    nameEn: 'Classic Leather Belt & Silver Buckle',
    nameAr: 'حزام جلدي أسود بإبزيم فضي',
    subtitleEn: 'Adjustable Dress & Casual Belt',
    subtitleAr: 'حزام جلدي أسود قابل للتعديل',
    category: 'watches-accessories',
    collectionEn: 'Watches, Belts & Accessories',
    collectionAr: 'الساعات والأحزمة والإكسسوارات',
    price: 2.500,
    stock: 120,
    threshold: 15,
    sizes: ['Standard (Adjustable)'],
    sizeLabel: 'Style / Strap Size',
    defaultSize: 'Standard (Adjustable)',
    image: '/products/school-accessories-set.jpg',
    images: ['/products/school-accessories-set.jpg'],
    descEn: 'Sturdy black leather belt with polished silver buckle and precision adjustment holes.',
    descAr: 'حزام جلدي أسود أنيق قابل للتعديل ومتين بإبزيم معدني مصقول.',
    isActive: true
  },
  {
    id: 7,
    sku: 'ACCS-SOCK-WHT',
    nameEn: 'Combed Cotton Crew Socks Pack (White)',
    nameAr: 'جوارب قطنية ناعمة (زوج أبيض)',
    subtitleEn: 'Breathable Everyday Cotton Crew Socks',
    subtitleAr: 'جوارب قطنية بيضاء مريحة ومتينة',
    category: 'watches-accessories',
    collectionEn: 'Watches, Belts & Accessories',
    collectionAr: 'الساعات والأحزمة والإكسسوارات',
    price: 1.000,
    stock: 200,
    threshold: 25,
    sizes: ['S (35-38)', 'M (39-42)', 'L (43-46)'],
    sizeLabel: 'Sock Size',
    defaultSize: 'M (39-42)',
    image: '/products/school-socks-white.jpg',
    images: ['/products/school-socks-white.jpg'],
    descEn: 'Breathable combed cotton crew socks with reinforced heel and toe for lasting comfort.',
    descAr: 'جوارب قطنية ناعمة ومتينة تدوم طويلاً وتوفر راحة طوال اليوم.',
    isActive: true
  },
  {
    id: 8,
    sku: 'ELEC-CALC-KIT',
    nameEn: 'Smart Computing & Fast-Charging Tech Kit',
    nameAr: 'طقم الشحن السريع والآلة الحاسبة الذكية',
    subtitleEn: 'Braided USB-C Fast Charger & Precision Calculator',
    subtitleAr: 'شاحن سريع مع كابل مضفر وحاسبة متعددة الوظائف',
    category: 'electronics',
    collectionEn: 'Electronics & Mobile Tech',
    collectionAr: 'الإلكترونيات والهواتف والتقنية',
    price: 8.500,
    stock: 30,
    threshold: 8,
    sizes: ['Standard Kit', 'Fast-Charge Pro Bundle'],
    sizeLabel: 'Model / Storage / Spec',
    defaultSize: 'Standard Kit',
    image: '/products/electronics-mobile-accessories.jpg',
    images: ['/products/electronics-mobile-accessories.jpg'],
    descEn: 'High-contrast multi-function calculator, braided USB-C fast charging cable, and portable power adapter.',
    descAr: 'آلة حاسبة دقيقة مع شاحن جداري سريع وكابل مضفر مقاوم للقطع.',
    isActive: true
  },
  {
    id: 9,
    sku: 'HOME-BENTO-SET',
    nameEn: 'Insulated Thermal Bento & Stainless Flask Set',
    nameAr: 'طقم حافظة طعام حرارية ومطارة ستانلس ستيل',
    subtitleEn: 'BPA-Free Leakproof Dining & Drinkware Set',
    subtitleAr: 'حافظة طعام ومطارة ستانلس ستيل عازلة للحرارة',
    category: 'home-kitchen',
    collectionEn: 'Home, Kitchen & Dining',
    collectionAr: 'المنزل والمطبخ والضيافة',
    price: 5.500,
    stock: 52,
    threshold: 10,
    sizes: ['750ml Set', '1000ml Large Set'],
    sizeLabel: 'Capacity / Set Size',
    defaultSize: '750ml Set',
    image: '/products/lunch-boxes-drinkware.jpg',
    images: ['/products/lunch-boxes-drinkware.jpg'],
    descEn: 'BPA-free leakproof thermal container with double-wall stainless steel insulated bottle.',
    descAr: 'حافظة طعام مانعة للتسرب صحية مع مطارة ماء ستانلس ستيل تحفظ الحرارة والبرودة.',
    isActive: true
  },
  {
    id: 10,
    sku: 'HOME-STOR-ORGN',
    nameEn: 'Multipurpose Modular Storage Organizers',
    nameAr: 'صناديق تنظيم وترتيب منزلية متعددة الاستخدام',
    subtitleEn: 'Stackable Clear Storage Boxes',
    subtitleAr: 'صناديق ترتيب أنيقة ومتينة للمنزل والمكتب',
    category: 'home-kitchen',
    collectionEn: 'Home, Kitchen & Dining',
    collectionAr: 'المنزل والمطبخ والضيافة',
    price: 5.200,
    stock: 45,
    threshold: 8,
    sizes: ['Medium 3-Pack', 'Large 2-Pack'],
    sizeLabel: 'Capacity / Set Size',
    defaultSize: 'Medium 3-Pack',
    image: '/products/household-daily-essentials.jpg',
    images: ['/products/household-daily-essentials.jpg'],
    descEn: 'Stackable transparent storage boxes with ergonomic handles for home, kitchen, and office organization.',
    descAr: 'صناديق ترتيب أنيقة ومتينة للمنزل والمكتب بأحجام متعددة.',
    isActive: true
  },
  {
    id: 11,
    sku: 'CARE-WELL-KIT',
    nameEn: 'Personal Care, Hygiene & Digital Health Kit',
    nameAr: 'مجموعة العناية الشخصية والصحة المتكاملة',
    subtitleEn: 'Touchless Thermometer & Daily Care Essentials',
    subtitleAr: 'ميزان حرارة رقمي ومستلزمات العناية اليومية',
    category: 'beauty-care',
    collectionEn: 'Beauty, Perfumes & Care',
    collectionAr: 'العطور والجمال والعناية الشخصية',
    price: 6.800,
    stock: 45,
    threshold: 8,
    sizes: ['Standard Kit', 'Deluxe Family Pack'],
    sizeLabel: 'Volume / Kit Option',
    defaultSize: 'Standard Kit',
    image: '/products/healthcare-personal-care.jpg',
    images: ['/products/healthcare-personal-care.jpg'],
    descEn: 'Complete personal care and wellness kit with infrared digital thermometer, sanitizers, and travel pouches.',
    descAr: 'طقم متكامل للعناية الشخصية وميزان حرارة إلكتروني ومستلزمات صحية.',
    isActive: true
  },
  {
    id: 12,
    sku: 'BAG-BACK-PRO',
    nameEn: 'Ergonomic Waterproof Laptop & Everyday Backpack',
    nameAr: 'حقيبة ظهر مريحة ومقاومة للماء مع جيب لابتوب',
    subtitleEn: 'Multi-Compartment Padded Backpack',
    subtitleAr: 'حقيبة ظهر مبطنة متعددة الجيوب ومقاومة للماء',
    category: 'bags-luggage',
    collectionEn: 'Bags, Travel & Luggage',
    collectionAr: 'الحقائب والسفر والأمتعة',
    price: 14.500,
    stock: 40,
    threshold: 8,
    sizes: ['Compact (25L)', 'Large Laptop (35L)'],
    sizeLabel: 'Bag Size / Capacity',
    defaultSize: 'Large Laptop (35L)',
    image: '/products/school-bags-accessories.jpg',
    images: ['/products/school-bags-accessories.jpg'],
    descEn: 'Multi-compartment water-resistant backpack with padded laptop sleeve, ergonomic back support, and organizer pouch.',
    descAr: 'حقيبة ظهر مريحة مبطنة ومقاومة للماء مع حافظة لابتوب ومنظم داخلي.',
    isActive: true
  },
  {
    id: 13,
    sku: 'TRVL-DUFF-BAG',
    nameEn: 'Heavy-Duty Waterproof Travel Duffel Bag',
    nameAr: 'حقيبة سفر ورحلات خارجية مقاومة للماء',
    subtitleEn: 'All-Weather Weekender & Adventure Luggage',
    subtitleAr: 'حقيبة سفر متينة مع منظمات داخلية وحزام كتف',
    category: 'bags-luggage',
    collectionEn: 'Bags, Travel & Luggage',
    collectionAr: 'الحقائب والسفر والأمتعة',
    price: 13.000,
    stock: 35,
    threshold: 5,
    sizes: ['Medium (35L)', 'Large (55L)'],
    sizeLabel: 'Bag Size / Capacity',
    defaultSize: 'Medium (35L)',
    image: '/products/travel-outdoor-accessories.jpg',
    images: ['/products/travel-outdoor-accessories.jpg'],
    descEn: 'Reinforced travel duffel with packing organizer pouches, padded shoulder strap, and waterproof fabric.',
    descAr: 'حقيبة سفر ورحلات خارجية متينة مع منظمات مدمجة وحزام كتف مريح.',
    isActive: true
  },
  {
    id: 14,
    sku: 'SPRT-TRAIN-SET',
    nameEn: 'Neoprene Fitness Dumbbells & Cardio Set',
    nameAr: 'أثقال تدريب رياضية وطقم لياقة بدنية',
    subtitleEn: 'Non-Slip Dumbbells, Speed Rope & Training Gear',
    subtitleAr: 'أثقال تدريب نيوبرين وحبل قفز سريع ومعدات رياضة',
    category: 'sports-fitness',
    collectionEn: 'Sports, Gym & Fitness',
    collectionAr: 'الرياضة واللياقة البدنية',
    price: 11.500,
    stock: 32,
    threshold: 6,
    sizes: ['2kg Pair', '5kg Pair', '10kg Pair'],
    sizeLabel: 'Weight / Gear Spec',
    defaultSize: '5kg Pair',
    image: '/products/fitness-sports-equipment.jpg',
    images: ['/products/fitness-sports-equipment.jpg'],
    descEn: 'Non-slip neoprene coated dumbbells, high-speed skipping rope, and fitness ball for home and gym workouts.',
    descAr: 'أثقال تدريب مغلفة بالنيوبرين وحبل قفز سريع وكرة تمارين للياقة البدنية.',
    isActive: true
  },
  {
    id: 15,
    sku: 'BOOK-ENG-ED',
    nameEn: 'Illustrated English Language & Reading Book',
    nameAr: 'كتاب القراءة واللغة الإنجليزية المصور',
    subtitleEn: 'International Edition Reading & Reference Book',
    subtitleAr: 'إصدار دولي للقراءة وتطوير المهارات اللغوية',
    category: 'books-stationery',
    collectionEn: 'Books, Office & Stationery',
    collectionAr: 'الكتب والقرطاسية والمكاتب',
    price: 7.500,
    stock: 68,
    threshold: 12,
    sizes: ['Paperback', 'Hardcover'],
    sizeLabel: 'Edition / Format',
    defaultSize: 'Paperback',
    image: '/products/cambridge-english-book.jpg',
    images: ['/products/cambridge-english-book.jpg'],
    descEn: 'Comprehensive illustrated English reading and language development book with practical exercises.',
    descAr: 'كتاب شامل ومصور لتطوير مهارات القراءة واللغة الإنجليزية.',
    isActive: true
  },
  {
    id: 16,
    sku: 'BOOK-ARB-LIT',
    nameEn: 'Modern Arabic Literature & Language Book',
    nameAr: 'كتاب اللغة العربية والأدب الحديث',
    subtitleEn: 'Classic & Modern Arabic Reading Edition',
    subtitleAr: 'إصدار مميز للقراءة والأدب العربي',
    category: 'books-stationery',
    collectionEn: 'Books, Office & Stationery',
    collectionAr: 'الكتب والقرطاسية والمكاتب',
    price: 6.500,
    stock: 90,
    threshold: 15,
    sizes: ['Standard Edition', 'Hardcover'],
    sizeLabel: 'Edition / Format',
    defaultSize: 'Standard Edition',
    image: '/products/arabic-language-book.jpg',
    images: ['/products/arabic-language-book.jpg'],
    descEn: 'Richly illustrated Arabic reading, grammar, and literature volume printed on archival eye-comfort paper.',
    descAr: 'كتاب اللغة العربية والأدب بطباعة فاخرة وورق مريح للعين.',
    isActive: true
  },
  {
    id: 17,
    sku: 'TOYS-STEM-BLKS',
    nameEn: 'Wooden Logic Puzzles & STEM Discovery Kit',
    nameAr: 'مكعبات خشبية وألغاز ذكاء وتجارب علمية',
    subtitleEn: 'Brain-Building Puzzles & Creative Play Set',
    subtitleAr: 'ألعاب ذكاء وتفكير إبداعي وتجارب ممتعة',
    category: 'toys-gifts',
    collectionEn: 'Toys, Kids, Art & Gifts',
    collectionAr: 'الألعاب والفنون والهدايا',
    price: 9.500,
    stock: 25,
    threshold: 5,
    sizes: ['Ages 4-8', 'Ages 8-14'],
    sizeLabel: 'Set / Age Option',
    defaultSize: 'Ages 8-14',
    image: '/products/toys-educational-products.jpg',
    images: ['/products/toys-educational-products.jpg'],
    descEn: 'Hands-on discovery kit with geometric wooden puzzle blocks and interactive logic challenges.',
    descAr: 'مجموعة ألغاز ومكعبات خشبية لتنمية مهارات التفكير الإبداعي والذكاء.',
    isActive: true
  },
  {
    id: 18,
    sku: 'ART-PALET-KIT',
    nameEn: 'Artist Acrylic Paint Palette & Brush Studio Set',
    nameAr: 'طقم ألوان أكريليك وباليتة خشبية وفراشي رسم',
    subtitleEn: 'Fine Arts Pigments, Wooden Palette & Brushes',
    subtitleAr: 'ألوان فنية فاخرة مع باليتة خشبية ومجموعة فراشي',
    category: 'toys-gifts',
    collectionEn: 'Toys, Kids, Art & Gifts',
    collectionAr: 'الألعاب والفنون والهدايا',
    price: 4.800,
    stock: 50,
    threshold: 10,
    sizes: ['12-Color Set', '24-Color Set'],
    sizeLabel: 'Set / Age Option',
    defaultSize: '24-Color Set',
    image: '/products/gifts-art-craft.jpg',
    images: ['/products/gifts-art-craft.jpg'],
    descEn: 'Rich pigment acrylic paint tubes, wooden mixing palette, and precision artist brushes for studio and hobby art.',
    descAr: 'ألوان رسم ناصعة مع باليتة خشبية ومجموعة فراشي احترافية للفنون والهدايا.',
    isActive: true
  }
];

const STORAGE_KEY = 'shop_catalog_products_v3';
const PREVIOUS_STORAGE_KEY = 'shop_catalog_products_v2';

// Read all catalog products from localStorage.
// Migrates from the previous 20-category catalog: the new multi-product store catalog replaces
// the default items, while any custom products added by the admin (id > 20) are preserved.
export function getCatalogProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const previousRaw = localStorage.getItem(PREVIOUS_STORAGE_KEY) || localStorage.getItem('ips_catalog_products');
    if (previousRaw) {
      const previousParsed = JSON.parse(previousRaw);
      if (Array.isArray(previousParsed)) {
        const customItems = previousParsed.filter(p => p && p.id > 20);
        if (customItems.length > 0) {
          const merged = [...customItems, ...INITIAL_PRODUCTS];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          return merged;
        }
      }
    }
  } catch (err) {
    console.warn('Error reading catalog products from storage:', err);
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
  } catch (_) {}
  return INITIAL_PRODUCTS;
}

// Save all products and notify listeners across windows / components
export function saveCatalogProducts(products) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (err) {
    console.error('Error saving catalog products:', err);
  }
  try {
    window.dispatchEvent(new CustomEvent('ips-products-updated', { detail: products }));
  } catch (_) {}
}

// Add a new product to any store category
export function addProduct(newProduct) {
  const current = getCatalogProducts();
  const categories = getStoreCategories();
  const maxId = current.reduce((max, p) => (p.id > max ? p.id : max), 0);
  const newId = maxId + 1;

  const catObj = resolveCategoryForProduct(newProduct.category, categories);
  const parsedSizes = Array.isArray(newProduct.sizes) && newProduct.sizes.length > 0
    ? newProduct.sizes
    : (typeof newProduct.sizes === 'string' && newProduct.sizes.trim()
        ? newProduct.sizes.split(',').map(s => s.trim()).filter(Boolean)
        : [catObj?.defaultOptions?.split(',')[0]?.trim() || 'Standard']);

  const photo = newProduct.image?.trim() || catObj?.image || '/products/household-daily-essentials.jpg';

  const fullProduct = {
    id: newId,
    sku: newProduct.sku?.trim() || `SHOP-${Date.now().toString().slice(-6)}`,
    nameEn: newProduct.nameEn?.trim() || 'New Store Product',
    nameAr: newProduct.nameAr?.trim() || newProduct.nameEn?.trim() || 'منتج متجر جديد',
    subtitleEn: newProduct.subtitleEn?.trim() || catObj?.nameEn || '',
    subtitleAr: newProduct.subtitleAr?.trim() || catObj?.nameAr || '',
    category: newProduct.category || catObj.id,
    subCategory: newProduct.subCategory || '',
    collectionEn: catObj?.nameEn || 'Store Collection',
    collectionAr: catObj?.nameAr || 'تشكيلة المتجر',
    price: parseFloat(newProduct.price) || 1.000,
    stock: parseInt(newProduct.stock, 10) || 20,
    threshold: parseInt(newProduct.threshold, 10) || 5,
    sizes: parsedSizes,
    sizeLabel: newProduct.sizeLabel?.trim() || catObj?.optionLabelEn || 'Option / Variant',
    defaultSize: parsedSizes[0] || 'Standard',
    image: photo,
    images: [photo],
    descEn: newProduct.descEn?.trim() || 'Authentic quality product available for immediate delivery.',
    descAr: newProduct.descAr?.trim() || 'منتج أصلي عالي الجودة متوفر للتوصيل السريع.',
    isActive: true
  };

  const updated = [fullProduct, ...current];
  saveCatalogProducts(updated);
  return fullProduct;
}

// Update existing product (Price, Options/Sizes, Stock, Category, Descriptions, Image, etc.)
export function updateProduct(id, updates) {
  const current = getCatalogProducts();
  const categories = getStoreCategories();
  const updated = current.map(p => {
    if (p.id === id) {
      const merged = { ...p, ...updates };
      if (updates.price !== undefined) {
        merged.price = parseFloat(updates.price);
      }
      if (updates.stock !== undefined) {
        merged.stock = parseInt(updates.stock, 10);
      }
      if (updates.threshold !== undefined) {
        merged.threshold = parseInt(updates.threshold, 10);
      }
      if (typeof updates.sizes === 'string') {
        merged.sizes = updates.sizes.split(',').map(s => s.trim()).filter(Boolean);
        if (!merged.sizes.includes(merged.defaultSize)) {
          merged.defaultSize = merged.sizes[0] || 'Standard';
        }
      }
      if (updates.category) {
        const catObj = resolveCategoryForProduct(updates.category, categories);
        if (catObj) {
          merged.collectionEn = catObj.nameEn;
          merged.collectionAr = catObj.nameAr;
          if (!updates.sizeLabel) {
            merged.sizeLabel = catObj.optionLabelEn || merged.sizeLabel;
          }
        }
      }
      if (updates.image) {
        merged.images = [updates.image, ...(p.images || []).filter(img => img !== updates.image)];
      }
      return merged;
    }
    return p;
  });

  saveCatalogProducts(updated);
  return updated.find(p => p.id === id);
}

// Delete product
export function deleteProduct(id) {
  const current = getCatalogProducts();
  const updated = current.filter(p => p.id !== id);
  saveCatalogProducts(updated);
  return updated;
}

// Reset catalog to default multi-product store items
export function resetCatalogToDefault() {
  saveCatalogProducts(INITIAL_PRODUCTS);
  return INITIAL_PRODUCTS;
}

// ── REAL DEAL & DISCOUNT HELPERS (Never show fake discounts) ──────────────
export function isActiveDeal(prod) {
  if (!prod) return false;
  if (prod.discountActive === false) return false;

  const now = Date.now();
  if (prod.discountStart) {
    const startMs = new Date(prod.discountStart).getTime();
    if (!Number.isNaN(startMs) && now < startMs) return false;
  }
  if (prod.discountEnd) {
    const endMs = new Date(prod.discountEnd).getTime();
    if (!Number.isNaN(endMs) && now > endMs) return false;
  }

  const price = Number(prod.price) || 0;
  const orig = Number(prod.originalPrice) || 0;
  const sale = Number(prod.salePrice) || 0;
  const pct = Number(prod.discountPercent) || 0;

  if (sale > 0 && price > 0 && sale < price) return true;
  if (orig > 0 && price > 0 && orig > price) return true;
  if (pct > 0 && pct < 100 && price > 0) return true;
  return false;
}

export function getEffectiveOriginalPrice(prod) {
  const price = Number(prod?.price) || 0;
  const orig = Number(prod?.originalPrice) || 0;
  if (orig > price) return orig;
  return price;
}

export function getEffectiveSalePrice(prod) {
  const price = Number(prod?.price) || 0;
  const sale = Number(prod?.salePrice) || 0;
  const pct = Number(prod?.discountPercent) || 0;
  if (sale > 0 && sale < price) return sale;
  if (Number(prod?.originalPrice) > price) return price;
  if (pct > 0 && pct < 100) return Number((price * (1 - pct / 100)).toFixed(3));
  return price;
}

export function getDealDiscountPercent(prod) {
  if (!isActiveDeal(prod)) return 0;
  const orig = getEffectiveOriginalPrice(prod);
  const sale = getEffectiveSalePrice(prod);
  if (orig > 0 && sale < orig) {
    return Math.round(((orig - sale) / orig) * 100);
  }
  return Math.round(Number(prod?.discountPercent) || 0);
}

export function getDealProducts() {
  return getCatalogProducts().filter(isActiveDeal);
}
