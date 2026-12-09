import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Star,
  CheckCircle,
  Truck,
  ShieldCheck,
  RefreshCw,
  Lock,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { getCatalogProducts } from '../services/productStore.js';
import useGccCurrency from '../hooks/useGccCurrency.js';
import { formatGccPrice } from '../services/gccConfig.js';

// All store catalog products with genuine size matrices
export const officialProductsList = [
  {
    id: 1,
    sku: 'UNIF-POLO-MRN',
    nameEn: 'Classic Polo Shirt (Maroon)',
    nameAr: 'قميص بولو كلاسيكي (عنابي)',
    subtitleEn: 'Premium Cotton — Maroon Polo Shirt',
    subtitleAr: 'التشكيلة الراقية — قميص بولو عنابي',
    category: 'Uniforms',
    categorySlug: 'uniforms',
    price: 6.500,
    rating: 5.0,
    reviewsCount: 128,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    sizeLabel: 'Shirt Size',
    defaultSize: 'M',
    images: [
      '/products/polo-shirt-front.jpg',
      '/products/polo-shirt-back.jpg',
      '/products/polo-collar-detail.jpg',
      '/products/polo-fabric-detail.jpg'
    ],
    descEn: 'Premium cotton-blend pique polo shirt with breathable fabric, contrast gold-trimmed collar, and reinforced cuffs for all-day comfort.',
    descAr: 'قميص بولو قطني راقي ومريح، مصنوع من أجود خامات القطن مع تطريز أنيق وياقة بأطراف مذهبة فاخرة.'
  },
  {
    id: 2,
    sku: 'UNIF-TRSR-GRY',
    nameEn: "Boys' Formal Trousers (Gray)",
    nameAr: 'بنطال أولاد رمادي رسمي',
    subtitleEn: 'Regular Fit — Formal Gray Trousers',
    subtitleAr: 'التشكيلة الراقية — بنطال رمادي مريح للأولاد',
    category: "Boys' Trousers",
    categorySlug: 'boys-trousers',
    price: 8.500,
    rating: 4.9,
    reviewsCount: 94,
    sizes: ['26', '28', '30', '32', '34', '36'],
    sizeLabel: 'Waist Size (Inches)',
    defaultSize: '30',
    images: [
      '/products/boys-gray-trousers.jpg'
    ],
    descEn: 'Tailored gray trousers for boys. Wrinkle-resistant fabric with adjustable inner waistband for maximum all-day comfort.',
    descAr: 'بنطال رمادي أنيق ومريح للأولاد، مقاوم للتجاعيد مع حزام خصر داخلي قابل للتعديل لتوفير أقصى درجات الراحة.'
  },
  {
    id: 3,
    sku: 'UNIF-SKRT-GRY',
    nameEn: "Girls' Pleated Skirt (Gray)",
    nameAr: 'تنورة بنات رمادية بكسرات',
    subtitleEn: 'Classic Knife-Pleated Skirt',
    subtitleAr: 'التشكيلة الراقية — تنورة بكسرات أنيقة للبنات',
    category: "Girls' Skirts",
    categorySlug: 'girls-skirts',
    price: 8.000,
    rating: 5.0,
    reviewsCount: 112,
    sizes: ['26', '28', '30', '32', '34', '36'],
    sizeLabel: 'Waist Size (Inches)',
    defaultSize: '28',
    images: [
      '/products/girls-gray-skirt.jpg'
    ],
    descEn: 'Classic gray knife-pleated skirt for girls featuring elegant pleats, elasticated comfort waist, and durable premium twill.',
    descAr: 'تنورة رمادية أنيقة بكسرات وتصميم مريح مع خصر مرن وقماش عالي الجودة يدوم طويلاً.'
  },
  {
    id: 4,
    sku: 'SHOE-BOY-BLK',
    nameEn: "Boys' Black Leather Shoes",
    nameAr: 'حذاء جلدي رسمي أسود للأولاد',
    subtitleEn: 'Genuine Leather Lace-up Shoes',
    subtitleAr: 'حذاء جلدي برباط للأولاد بنعل طبي',
    category: 'Shoes',
    categorySlug: 'shoes',
    price: 12.500,
    rating: 4.8,
    reviewsCount: 86,
    sizes: ['32', '34', '36', '38', '40', '42'],
    sizeLabel: 'Shoe Size (EU)',
    defaultSize: '36',
    images: [
      '/products/boys-black-shoes.jpg'
    ],
    descEn: 'Genuine leather lace-up shoes for boys. Cushioned insole, non-marking rubber outsole, and scuff-resistant toe cap designed for active daily routines.',
    descAr: 'حذاء رسمي أنيق للأولاد مصنوع من الجلد الطبيعي برباط، مزود بنعل داخلي مبطن ومقاوم للانزلاق لضمان الراحة طوال اليوم.'
  },
  {
    id: 5,
    sku: 'SHOE-GRL-BLK',
    nameEn: "Girls' Mary Jane Shoes (Black)",
    nameAr: 'حذاء ماري جين أسود للبنات',
    subtitleEn: 'Classic Mary Jane Leather Shoes',
    subtitleAr: 'حذاء ماري جين كلاسيكي للبنات بحزام مريح',
    category: 'Shoes',
    categorySlug: 'shoes',
    price: 12.500,
    rating: 4.9,
    reviewsCount: 79,
    sizes: ['30', '32', '34', '36', '38', '40'],
    sizeLabel: 'Shoe Size (EU)',
    defaultSize: '34',
    images: [
      '/products/girls-black-shoes.jpg'
    ],
    descEn: 'Classic Mary Jane shoes for girls with secure hook-and-loop strap, supportive arch support, and sleek glossy finish.',
    descAr: 'حذاء ماري جين الكلاسيكي للبنات بحزام إغلاق عملي وقوس داعم للقدم مع مظهر أنيق ومريح طوال اليوم.'
  },
  {
    id: 6,
    sku: 'ACCS-BELT-BLK',
    nameEn: 'Classic Leather Belt (Black)',
    nameAr: 'حزام جلدي أسود كلاسيكي',
    subtitleEn: 'Adjustable Leather Belt with Silver Buckle',
    subtitleAr: 'حزام جلدي أسود بإبزيم فضي كلاسيكي',
    category: 'Accessories',
    categorySlug: 'accessories',
    price: 2.500,
    rating: 4.8,
    reviewsCount: 65,
    sizes: ['Standard (Adjustable)'],
    sizeLabel: 'Belt Size',
    defaultSize: 'Standard (Adjustable)',
    images: [
      '/products/school-accessories-set.jpg'
    ],
    descEn: 'Sturdy black synthetic leather belt with classic silver-finish buckle and multiple adjustment holes.',
    descAr: 'حزام جلدي أسود أنيق مزود بإبزيم فضي كلاسيكي متين ومناسب لجميع المقاسات.'
  },
  {
    id: 7,
    sku: 'ACCS-SOCK-WHT',
    nameEn: 'Cotton Crew Socks (White)',
    nameAr: 'جوارب قطنية بيضاء (زوج)',
    subtitleEn: 'Breathable Cotton Crew Socks',
    subtitleAr: 'جوارب قطنية بيضاء ناعمة ومتينة',
    category: 'Accessories',
    categorySlug: 'accessories',
    price: 1.000,
    rating: 4.9,
    reviewsCount: 140,
    sizes: ['S (Shoe 28-33)', 'M (Shoe 34-38)', 'L (Shoe 39-44)'],
    sizeLabel: 'Sock Size',
    defaultSize: 'M (Shoe 34-38)',
    images: [
      '/products/school-socks-white.jpg'
    ],
    descEn: 'Pack of soft, high-cotton white crew socks with reinforced heel and toe for durability and breathability.',
    descAr: 'جوارب قطنية بيضاء ناعمة ومريحة مع كعب ومشط معزز لمتانة تدوم مع كثرة الغسيل.'
  },
  {
    id: 8,
    sku: 'BOOK-ENG-P1',
    nameEn: "Cambridge Primary English Learner's Book",
    nameAr: 'كتاب كامبريدج للغة الإنجليزية للمرحلة الابتدائية',
    subtitleEn: 'Cambridge Primary English Curriculum',
    subtitleAr: 'المنهاج المعتمد — كامبريدج الابتدائية للغة الإنجليزية',
    category: 'School Books',
    categorySlug: 'books',
    price: 7.500,
    rating: 5.0,
    reviewsCount: 88,
    sizes: ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5', 'Stage 6'],
    sizeLabel: 'Curriculum Stage',
    defaultSize: 'Stage 3',
    images: ['/products/cambridge-english-book.jpg'],
    descEn: 'Official Cambridge Primary English Learner Book approved for academic curriculum.',
    descAr: 'كتاب الطالب المعتمد لمنهاج كامبريدج للغة الإنجليزية.'
  },
  {
    id: 9,
    sku: 'BOOK-MTH-P1',
    nameEn: "Cambridge Primary Mathematics Learner's Book",
    nameAr: 'كتاب كامبريدج للرياضيات للمرحلة الابتدائية',
    subtitleEn: 'Cambridge Primary Mathematics Curriculum',
    subtitleAr: 'المنهاج المعتمد — كامبريدج للرياضيات',
    category: 'School Books',
    categorySlug: 'books',
    price: 7.500,
    rating: 4.9,
    reviewsCount: 76,
    sizes: ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5', 'Stage 6'],
    sizeLabel: 'Curriculum Stage',
    defaultSize: 'Stage 3',
    images: ['/products/cambridge-math-book.jpg'],
    descEn: 'Official Cambridge Primary Mathematics Learner Book for learners.',
    descAr: 'كتاب كامبريدج المعتمد للرياضيات للمرحلة الابتدائية.'
  },
  {
    id: 10,
    sku: 'BOOK-ARB-P1',
    nameEn: 'Arabic Language Curriculum Textbook',
    nameAr: 'كتاب لغتي الجميلة — منهاج اللغة العربية',
    subtitleEn: 'Official Arabic Language Curriculum Textbook',
    subtitleAr: 'المنهاج المعتمد — كتاب اللغة العربية والقراءة',
    category: 'School Books',
    categorySlug: 'books',
    price: 6.500,
    rating: 4.9,
    reviewsCount: 110,
    sizes: ['Grade 1-3', 'Grade 4-6', 'Grade 7-9'],
    sizeLabel: 'Grade Level',
    defaultSize: 'Grade 4-6',
    images: ['/products/arabic-language-book.jpg'],
    descEn: 'Approved textbook for Arabic grammar, reading, and literature with engaging illustrations.',
    descAr: 'كتاب اللغة العربية المعتمد للقراءة والنحو والإملاء مع نصوص وتمارين تطبيقية.'
  },
  {
    id: 11,
    sku: 'BOOK-SCI-P1',
    nameEn: 'Cambridge Primary Science Textbook',
    nameAr: 'كتاب كامبريدج للعلوم العامة والاكتشاف',
    subtitleEn: 'Cambridge Primary Science Curriculum',
    subtitleAr: 'المنهاج المعتمد — كامبريدج للعلوم والاكتشاف',
    category: 'School Books',
    categorySlug: 'books',
    price: 7.500,
    rating: 5.0,
    reviewsCount: 95,
    sizes: ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5', 'Stage 6'],
    sizeLabel: 'Curriculum Stage',
    defaultSize: 'Stage 4',
    images: ['/products/cambridge-science-book.jpg'],
    descEn: 'Official Cambridge Science learner textbook featuring scientific inquiry, biology, chemistry, and physics basics.',
    descAr: 'كتاب كامبريدج للعلوم العامة يغطي التجارب العلمية والمفاهيم البيولوجية والفيزيائية.'
  },
  {
    id: 12,
    sku: 'BAG-SPINE-MRN',
    nameEn: 'Ergonomic Spine-Support School Backpack',
    nameAr: 'حقيبة مدرسية طبية مريحة مع مقلمة',
    subtitleEn: 'Ergonomic Spine-Support School Backpack',
    subtitleAr: 'حقيبة مدرسية طبية مع دعم للعمود الفقري ومقلمة مطابقة',
    category: 'School Bags',
    categorySlug: 'school-bags',
    price: 14.500,
    rating: 5.0,
    reviewsCount: 132,
    sizes: ['Junior (Grades 1-4)', 'Senior (Grades 5-12)'],
    sizeLabel: 'Backpack Size',
    defaultSize: 'Senior (Grades 5-12)',
    images: ['/products/school-bags-accessories.jpg'],
    descEn: 'Premium ergonomic maroon backpack with orthopedic back padding, multi-compartment organizers, reflective safety strips, water-repellent fabric, and matching pencil case.',
    descAr: 'حقيبة مدرسية طبية متطورة تدعم الظهر ومزودة بحافظة لابتوب ومقلمة متناسقة وأقمشة مانعة لتسرب الماء.'
  },
  {
    id: 13,
    sku: 'LUNCH-BENTO-SET',
    nameEn: 'Thermal Bento Lunch Box & Water Bottle Set',
    nameAr: 'طقم حافظة طعام ومطارة ماء عازلة للحرارة',
    subtitleEn: 'Food-grade Stainless Steel & BPA-Free Container',
    subtitleAr: 'ستانلس ستيل غذائي آمن ومضاد للتسرب خالي من مادة BPA',
    category: 'Lunch Boxes',
    categorySlug: 'lunch-boxes',
    price: 5.500,
    rating: 4.9,
    reviewsCount: 64,
    sizes: ['Standard (750ml)', 'Large (1000ml)'],
    sizeLabel: 'Capacity Size',
    defaultSize: 'Standard (750ml)',
    images: ['/products/lunch-boxes-drinkware.jpg'],
    descEn: 'High-grade insulated lunch box with multi-layer compartments and matching leakproof water bottle. Keeps food fresh for hours.',
    descAr: 'حافظة طعام معزولة عالية الجودة مع أقسام متعددة ومطارة ماء مانعة للتسرب، تحفظ الطعام طازجاً لساعات.'
  },
  {
    id: 14,
    sku: 'HLTH-KIT-DIGI',
    nameEn: 'Comprehensive First-Aid & Hygiene Care Kit',
    nameAr: 'حقيبة الإسعافات الأولية ومستلزمات العناية',
    subtitleEn: 'Official Healthcare & Daily Hygiene Pack',
    subtitleAr: 'طقم الرعاية الصحية المعتمد وحقيبة الإسعافات الطبية',
    category: 'Healthcare',
    categorySlug: 'healthcare',
    price: 6.800,
    rating: 5.0,
    reviewsCount: 52,
    sizes: ['Standard Kit', 'Deluxe Family Pack'],
    sizeLabel: 'Kit Version',
    defaultSize: 'Standard Kit',
    images: ['/products/healthcare-personal-care.jpg'],
    descEn: 'Comprehensive health and first-aid kit containing touchless digital thermometer, medical dressings, antiseptics, sanitizers, and travel care pouches.',
    descAr: 'حقيبة إسعافات ورعاية صحية متكاملة تحتوي على ميزان حرارة رقمي، معقمات، ضمادات طبية ومستلزمات النظافة اليومية.'
  },
  {
    id: 15,
    sku: 'SPRT-TRAIN-SET',
    nameEn: 'Athletics Training Dumbbells & Sports Gear',
    nameAr: 'أثقال تدريب رياضية ومستلزمات اللياقة',
    subtitleEn: 'Neoprene Dumbbells, Athletic Ball & Skipping Rope',
    subtitleAr: 'أثقال تدريب نيوبرين وحبل قفز وكرة رياضية',
    category: 'Fitness & Sports',
    categorySlug: 'fitness-sports',
    price: 11.500,
    rating: 4.9,
    reviewsCount: 88,
    sizes: ['2kg Pair', '3kg Pair', '5kg Pair'],
    sizeLabel: 'Weight / Size',
    defaultSize: '3kg Pair',
    images: ['/products/fitness-sports-equipment.jpg'],
    descEn: 'Non-slip neoprene exercise dumbbells, high-speed skipping rope, and athletic training ball for physical education and fitness training.',
    descAr: 'أثقال تدريبية مغلفة بالنيوبرين مانعة للانزلاق مع حبل قفز متطور وكرة تدريب للأنشطة والتربية البدنية.'
  },
  {
    id: 16,
    sku: 'ELEC-CALC-FAST',
    nameEn: 'Scientific Calculator & Fast Charging Tech Kit',
    nameAr: 'آلة حاسبة علمية وطقم شحن سريع وكابلات',
    subtitleEn: 'Exam-Approved Scientific & Computing Kit',
    subtitleAr: 'طقم حسابي متطور معتمد للاختبارات والمناهج وشاحن سريع',
    category: 'Electronics',
    categorySlug: 'electronics',
    price: 8.500,
    rating: 4.8,
    reviewsCount: 71,
    sizes: ['Exam Standard'],
    sizeLabel: 'Version',
    defaultSize: 'Exam Standard',
    images: ['/products/electronics-mobile-accessories.jpg'],
    descEn: 'Multifunctional dual-power scientific calculator with high-contrast display, braided fast-charging cable, and portable emergency power accessory.',
    descAr: 'آلة حاسبة علمية دقيقة معتمدة للاختبارات مع كابل شحن سريع وشاحن جداري موثوق.'
  },
  {
    id: 17,
    sku: 'TOYS-STEM-BLKS',
    nameEn: 'STEM Science Experiment Kit & Wooden Puzzles',
    nameAr: 'طقم تجارب علمية STEM ومكعبات تعليمية',
    subtitleEn: 'Learning-Based Play & Brain Development Toys',
    subtitleAr: 'ألعاب تعليمية وتفكير وذكاء وتجارب علمية ممتعة',
    category: 'Toys & Educational',
    categorySlug: 'toys-educational',
    price: 9.500,
    rating: 5.0,
    reviewsCount: 46,
    sizes: ['Age 4-8', 'Age 8-14'],
    sizeLabel: 'Age Group',
    defaultSize: 'Age 8-14',
    images: ['/products/toys-educational-products.jpg'],
    descEn: 'Engaging STEM hands-on experiment kit with wooden building blocks and logic puzzles to foster spatial intelligence and scientific thinking.',
    descAr: 'مجموعة أنشطة علمية وتطبيقية مع مكعبات وألغاز ذكاء لتعزيز التفكير الإبداعي لدى الطلاب والأطفال.'
  },
  {
    id: 18,
    sku: 'ART-PALET-KIT',
    nameEn: 'Artist Acrylic Palette & Craft Painting Set',
    nameAr: 'طقم ألوان وفراشي رسم وأشغال فنية يدوية',
    subtitleEn: 'Rich Pigment Artist Paints, Wooden Palette & Brushes',
    subtitleAr: 'ألوان زيتية ومائية فاخرة مع باليتة خشبية ومجموعة فراشي احترافية',
    category: 'Gifts & Art',
    categorySlug: 'gifts-craft',
    price: 4.800,
    rating: 4.9,
    reviewsCount: 58,
    sizes: ['12-Color Set', '24-Color Set'],
    sizeLabel: 'Set Size',
    defaultSize: '24-Color Set',
    images: ['/products/gifts-art-craft.jpg'],
    descEn: 'Complete fine-art painting set with non-toxic vibrant pigments, classic wooden palette, sketch paper, and precision artist brushes.',
    descAr: 'طقم رسم وفنون تشكيلية متكامل بألوان ناصعة غير سامة وباليتة خشبية متينة وفراشي رسم دقيقة.'
  },
  {
    id: 19,
    sku: 'HOME-STOR-ORGN',
    nameEn: 'Multipurpose Home & Study Storage Organizers',
    nameAr: 'صناديق تنظيم وترتيب منزلية ومكتبية',
    subtitleEn: 'Stackable Transparent Storage Boxes & Dispensers',
    subtitleAr: 'صناديق شفافة قابلة للتكديس لتنظيم المكاتب والمستلزمات المنزلية',
    category: 'Household',
    categorySlug: 'household',
    price: 5.200,
    rating: 4.8,
    reviewsCount: 63,
    sizes: ['Medium 3-Pack', 'Large 2-Pack'],
    sizeLabel: 'Pack Size',
    defaultSize: 'Medium 3-Pack',
    images: ['/products/household-daily-essentials.jpg'],
    descEn: 'Durable, stackable storage organizers with ergonomic handles and clear view compartments for household essentials, study items, and tools.',
    descAr: 'صناديق تنظيم عملية وشفافة متعددة الاستخدامات لتخزين الأدوات المدرسية والمنزلية بسهولة.'
  },
  {
    id: 20,
    sku: 'TRVL-DUFF-BAG',
    nameEn: 'Waterproof Travel Luggage Duffel & Outdoor Bag',
    nameAr: 'حقيبة سفر ورحلات خارجية متينة مقاومة للماء',
    subtitleEn: 'Heavy-Duty Water-Repellent Adventure Bag',
    subtitleAr: 'حقيبة رحلات متينة ومقاومة للماء مع منظمات داخلية وحزام كتف مريح',
    category: 'Travel & Outdoor',
    categorySlug: 'travel-outdoor',
    price: 13.000,
    rating: 5.0,
    reviewsCount: 71,
    sizes: ['Medium (35L)', 'Large (55L)'],
    sizeLabel: 'Bag Capacity',
    defaultSize: 'Medium (35L)',
    images: ['/products/travel-outdoor-accessories.jpg'],
    descEn: 'Spacious all-weather travel bag with reinforced carry handles, adjustable shoulder strap, water-resistant zippers, and travel packing pouch organizers.',
    descAr: 'حقيبة سفر واسعة ومقاومة لجميع الظروف الجوية مزودة بمقابض معززة وحزام كتف قابل للتعديل ومقصورة خاصة للمستلزمات.'
  }
];

const SHIRT_COLOR_VARIANTS = [
  { name: 'Maroon', hex: '#7F1D1D', filter: 'none' },
  { name: 'Royal Navy', hex: '#1E3A8A', filter: 'hue-rotate(215deg) saturate(1.15) brightness(0.92)' },
  { name: 'Forest Green', hex: '#14532D', filter: 'hue-rotate(125deg) saturate(1.05) brightness(0.9)' },
  { name: 'Charcoal Black', hex: '#27272A', filter: 'grayscale(1) brightness(0.68) contrast(1.15)' }
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { t, isRTL } = useLanguage();
  const { isAuthenticated, login } = useAuth();
  const { countryCode } = useGccCurrency();
  const navigate = useNavigate();

  const [productsList, setProductsList] = useState(() => getCatalogProducts());

  useEffect(() => {
    const handleUpdate = () => {
      setProductsList(getCatalogProducts());
    };
    window.addEventListener('ips-products-updated', handleUpdate);
    return () => window.removeEventListener('ips-products-updated', handleUpdate);
  }, []);

  // Find the exact product clicked
  const productId = parseInt(id, 10) || 1;
  const product = useMemo(() => {
    return productsList.find(p => p.id === productId) || productsList[0] || {};
  }, [productsList, productId]);

  const [selectedSize, setSelectedSize] = useState(product?.defaultSize || (product?.sizes && product.sizes[0]) || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isShirtProduct = useMemo(() => {
    const title = (product?.nameEn || '').toLowerCase();
    return title.includes('polo') || title.includes('shirt') || product?.id === 1;
  }, [product]);

  // Update selected size and reset thumbnail when navigating between products
  useEffect(() => {
    if (product) {
      setSelectedSize(product.defaultSize || (product.sizes && product.sizes[0]) || 'Standard');
      setActiveThumb(0);
      setSelectedColorIdx(0);
      setQuantity(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [product]);

  // Recommended items excluding current product
  const recommendedItems = useMemo(() => {
    return productsList.filter(p => p.id !== product?.id).slice(0, 6);
  }, [productsList, product?.id]);

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: `/product/${product.id}` },
          message: isRTL ? 'يرجى تسجيل الدخول أولاً لإتمام الشراء.' : 'Please log in to purchase.'
        }
      });
      return;
    }
    addToCart(
      {
        id: product.id,
        sku: product.sku,
        name_en: product.nameEn,
        name_ar: product.nameAr,
        base_price: product.price,
        image: product.images[0]
      },
      selectedSize,
      quantity
    );
    navigate('/cart');
  };

  const handleBuyRecommended = (rec) => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: `/product/${rec.id}` },
          message: isRTL ? 'يرجى تسجيل الدخول أولاً لإتمام الشراء.' : 'Please log in to purchase.'
        }
      });
      return;
    }
    addToCart(
      {
        id: rec.id,
        sku: rec.sku,
        name_en: rec.nameEn,
        name_ar: rec.nameAr,
        base_price: rec.price,
        image: rec.images[0]
      },
      rec.defaultSize,
      1
    );
    navigate('/cart');
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '85vh', padding: '1.5rem clamp(1rem, 2vw, 2rem) 4rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Dynamic Breadcrumb */}
        <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>{t('home')}</Link>
          <span>&gt;</span>
          <Link to="/uniforms" style={{ color: 'var(--accent-amber)', textDecoration: 'none', fontWeight: '700' }}>{t('uniforms')}</Link>
          <span>&gt;</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>
            {isRTL ? product.nameAr : product.nameEn}
          </span>
        </div>

        {/* Main Product Showcase */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', marginBottom: '4rem', alignItems: 'start' }}>
          
          {/* Left: Thumbnail Column (Desktop) / Horizontal Row (Mobile) + Large Image */}
          <div style={{
            display: 'flex',
            flexDirection: isMobile ? 'column-reverse' : 'row',
            gap: '1rem',
            alignItems: isMobile ? 'center' : 'flex-start',
            justifyContent: 'center'
          }}>
            
            {/* Thumbnails / Shirt Color Variants: Horizontal on Mobile, Vertical on Laptop */}
            {(isShirtProduct || product.images.length > 1) && (
              <div style={{
                display: 'flex',
                flexDirection: isMobile ? 'row' : 'column',
                flexWrap: isMobile ? 'wrap' : 'nowrap',
                justifyContent: 'center',
                gap: isMobile ? '0.6rem' : '0.75rem',
                width: isMobile ? '100%' : 'auto'
              }}>
                {isShirtProduct ? (
                  SHIRT_COLOR_VARIANTS.map((variant, idx) => (
                    <button
                      key={variant.name}
                      onClick={() => {
                        setSelectedColorIdx(idx);
                        setActiveThumb(0);
                      }}
                      title={variant.name}
                      style={{
                        width: isMobile ? '62px' : '64px',
                        height: isMobile ? '62px' : '64px',
                        borderRadius: '10px',
                        border: selectedColorIdx === idx ? '2.5px solid var(--accent-amber)' : '1.5px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-surface)',
                        padding: '4px',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'border-color 0.15s'
                      }}
                    >
                      <svg viewBox="0 0 64 64" width="48" height="48" aria-label={variant.name}>
                        <path
                          d="M20 12 L26 16 L38 16 L44 12 L56 22 L49 32 L44 28 L44 54 L20 54 L20 28 L15 32 L8 22 Z"
                          fill={variant.hex}
                          stroke="#D6D3D1"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <path d="M26 16 L32 23 L38 16" fill="none" stroke="#E7E5E4" strokeWidth="1.8" strokeLinecap="round" />
                        <line x1="32" y1="23" x2="32" y2="30" stroke="#E7E5E4" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </button>
                  ))
                ) : (
                  product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveThumb(idx)}
                      style={{
                        width: isMobile ? '62px' : '64px',
                        height: isMobile ? '62px' : '64px',
                        borderRadius: '10px',
                        border: activeThumb === idx ? '2px solid var(--accent-amber)' : '1.5px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-surface)',
                        padding: '4px',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        transition: 'border-color 0.15s'
                      }}
                    >
                      <img
                        src={img}
                        alt="thumbnail"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Main Large Image Container */}
            <div style={{
              flex: 1,
              width: isMobile ? '100%' : undefined,
              minWidth: '280px',
              maxWidth: '480px',
              aspectRatio: '1 / 1',
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-subtle)',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: isMobile ? '1.25rem' : '2rem',
              position: 'relative',
              boxShadow: 'var(--card-shadow)'
            }}>
              {isShirtProduct ? (
                <svg
                  viewBox="0 0 220 220"
                  style={{ width: '88%', height: '88%', filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.28))', transition: 'all 0.25s ease' }}
                  aria-label={`${product.nameEn} - ${SHIRT_COLOR_VARIANTS[selectedColorIdx]?.name}`}
                >
                  <path
                    d="M68 32 L90 46 L130 46 L152 32 L198 72 L174 108 L154 94 L154 192 L66 192 L66 94 L46 108 L22 72 Z"
                    fill={SHIRT_COLOR_VARIANTS[selectedColorIdx]?.hex || '#7F1D1D'}
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path d="M84 36 L110 66 L136 36" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                  <line x1="110" y1="66" x2="110" y2="96" stroke="rgba(255,255,255,0.4)" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="110" cy="76" r="2.5" fill="rgba(255,255,255,0.75)" />
                  <circle cx="110" cy="88" r="2.5" fill="rgba(255,255,255,0.75)" />
                </svg>
              ) : (
                <img
                  src={product.images[activeThumb] || product.images[0]}
                  alt={product.nameEn}
                  style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                />
              )}
              {isShirtProduct && (
                <span style={{
                  position: 'absolute',
                  bottom: '12px',
                  right: '14px',
                  padding: '0.28rem 0.7rem',
                  borderRadius: '9999px',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.74rem',
                  fontWeight: '800',
                  color: 'var(--accent-amber)'
                }}>
                  {SHIRT_COLOR_VARIANTS[selectedColorIdx]?.name}
                </span>
              )}
            </div>

          </div>

          {/* Right: Product Details, SIZES, and Actions */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            
            <h1 style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2.15rem)', fontWeight: '900', color: 'var(--text-primary)', margin: '0 0 0.35rem', lineHeight: 1.2 }}>
              {isRTL ? product.nameAr : product.nameEn}
            </h1>

            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', margin: '0 0 1rem' }}>
              {isRTL ? product.subtitleAr : product.subtitleEn}
            </p>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', color: 'var(--accent-amber)' }}>
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} fill="var(--accent-amber)" color="var(--accent-amber)" />
                ))}
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>({product.reviewsCount} Reviews)</span>
            </div>

            {/* Price & Stock Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <span style={{ fontSize: 'clamp(1.75rem, 2.5vw, 2.15rem)', fontWeight: '900', color: 'var(--accent-amber)' }}>
                {formatGccPrice(product.price, countryCode)}
              </span>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: 'var(--accent-sage-subtle)',
                color: 'var(--accent-sage)',
                border: '1px solid var(--accent-sage)',
                padding: '0.35rem 0.85rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: '700'
              }}>
                <CheckCircle size={15} />
                <span>{isRTL ? 'متوفر بالمخزون (الخليج)' : 'In Stock (GCC)'}</span>
              </span>
            </div>

            {/* Product Description */}
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '1.75rem' }}>
              {isRTL ? product.descAr : product.descEn}
            </p>

            {/* ACCURATE SIZES FOR THIS PRODUCT */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {product.sizeLabel}:
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-amber)', fontWeight: '700' }}>
                  Selected: {selectedSize}
                </span>
              </div>
              
              {/* Size Pills */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    style={{
                      padding: '0.55rem 1.15rem',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: '800',
                      border: selectedSize === sz ? '2px solid var(--accent-amber)' : '1.5px solid var(--border-subtle)',
                      backgroundColor: selectedSize === sz ? 'var(--accent-amber)' : 'var(--bg-input)',
                      color: selectedSize === sz ? '#1C1B1A' : 'var(--text-primary)',
                      cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: '800', color: 'var(--text-primary)' }}>Quantity:</span>
              <div style={{ display: 'inline-flex', alignItems: 'center', border: '1.5px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--bg-input)' }}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{ padding: '0.45rem 0.85rem', backgroundColor: 'transparent', color: 'var(--text-primary)', border: 'none', cursor: 'pointer', fontSize: '1rem', fontWeight: '800' }}
                >
                  -
                </button>
                <span style={{ padding: '0.45rem 1.15rem', fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  style={{ padding: '0.45rem 0.85rem', backgroundColor: 'transparent', color: 'var(--text-primary)', border: 'none', cursor: 'pointer', fontSize: '1rem', fontWeight: '800' }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Button: Buy */}
            <div style={{ display: 'flex', marginBottom: '2.5rem' }}>
              <button
                onClick={handleBuyNow}
                style={{
                  flex: 1,
                  padding: '0.9rem 1.5rem',
                  borderRadius: '8px',
                  fontSize: '0.98rem',
                  fontWeight: '800',
                  backgroundColor: 'var(--accent-amber)',
                  color: '#1C1B1A',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)'
                }}
              >
                <ShoppingCart size={18} />
                <span>{isRTL ? 'شراء' : 'Buy'}</span>
              </button>
            </div>

            {/* Trust Feature Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                <ShieldCheck size={18} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
                <span>School Approved Uniform</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                <CheckCircle size={18} style={{ color: 'var(--accent-sage)', flexShrink: 0 }} />
                <span>Quality Fabric & Durable</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                <RefreshCw size={18} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
                <span>Easy Size Exchange</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                <Lock size={18} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
                <span>Secure School Shopping</span>
              </div>
            </div>

          </div>

        </div>

        {/* Recommended with This Item Section */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
            <span style={{ width: '5px', height: '22px', backgroundColor: 'var(--accent-amber)', borderRadius: '3px' }} />
            <h2 style={{ fontSize: '1.35rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
              {isRTL ? 'منتجات موصى بها مع هذا المنتج' : 'Recommended with This Item'}
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '1rem' }}>
            {recommendedItems.map((rec) => (
              <div
                key={rec.id}
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1.5px solid var(--border-subtle)',
                  borderRadius: '14px',
                  padding: '0.85rem',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  boxShadow: 'var(--card-shadow)',
                  color: 'var(--text-primary)'
                }}
              >
                <button
                  onClick={() => toggleWishlist(rec)}
                  style={{ position: 'absolute', top: '8px', right: '8px', border: 'none', background: 'none', color: isInWishlist(rec.id) ? '#dc2626' : 'var(--text-secondary)', cursor: 'pointer', zIndex: 5 }}
                >
                  <Heart size={15} fill={isInWishlist(rec.id) ? '#dc2626' : 'none'} />
                </button>

                <Link to={`/product/${rec.id}`} style={{ height: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.5rem', backgroundColor: 'var(--bg-input)', borderRadius: '8px', padding: '0.5rem' }}>
                  <img
                    src={rec.images[0]}
                    alt={rec.nameEn}
                    style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                  />
                </Link>

                <Link to={`/product/${rec.id}`} style={{ textDecoration: 'none' }}>
                  <h4 style={{ fontSize: '0.84rem', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {isRTL ? rec.nameAr : rec.nameEn}
                  </h4>
                </Link>

                <div style={{ fontSize: '0.98rem', fontWeight: '900', color: 'var(--accent-amber)', marginBottom: '0.75rem' }}>
                  {formatGccPrice(rec.price, countryCode)}
                </div>

                <button
                  onClick={() => handleBuyRecommended(rec)}
                  style={{
                    width: '100%',
                    padding: '0.45rem',
                    fontSize: '0.78rem',
                    borderRadius: '6px',
                    fontWeight: '800',
                    marginTop: 'auto',
                    backgroundColor: 'var(--accent-amber)',
                    color: '#1C1B1A',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <ShoppingCart size={13} />
                  <span>{isRTL ? 'شراء' : 'Buy'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
