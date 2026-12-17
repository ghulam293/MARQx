import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Camera,
  Star,
  ShoppingCart,
  Check,
  Heart,
  Sparkles,
  ArrowRight,
  X,
  Grid,
  ShoppingBag,
  SlidersHorizontal,
  Flame,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { getCatalogProducts, matchesProductCategory } from '../services/productStore.js';
import useStoreCategories from '../hooks/useStoreCategories.js';
import useGccCurrency from '../hooks/useGccCurrency.js';
import { formatGccPrice } from '../services/gccConfig.js';
import CategoryCards from '../components/CategoryCards.js';
import '../styles/home.css';

export default function HomePage() {
  const { t, isRTL } = useLanguage();
  const { categories: storeCategories } = useStoreCategories();
  const { countryCode } = useGccCurrency();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedItem, setAddedItem] = useState(null);
  const [viewMode, setViewMode] = useState('feed'); // 'feed' (Temu 2-col product grid) or 'departments' (Category tiles)

  // Reactive product catalog reading from persistent store
  const [allProducts, setAllProducts] = useState(() => getCatalogProducts());

  useEffect(() => {
    const handleUpdate = () => {
      setAllProducts(getCatalogProducts());
    };
    window.addEventListener('ips-products-updated', handleUpdate);
    return () => window.removeEventListener('ips-products-updated', handleUpdate);
  }, []);

  // Category tabs follow the store categories managed by the admin
  const categoryTabs = useMemo(() => [
    { id: 'all', labelEn: 'All', labelAr: 'الكل' },
    ...storeCategories.map((c) => ({
      id: c.id,
      labelEn: c.tagEn || c.nameEn,
      labelAr: c.tagAr || c.nameAr
    }))
  ], [storeCategories]);

  // Filtering products (supports multiple products per category and legacy category slugs)
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      // Category filter
      if (activeCategory !== 'all' && !matchesProductCategory(product, activeCategory, storeCategories)) {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          (product.nameEn && product.nameEn.toLowerCase().includes(q)) ||
          (product.nameAr && product.nameAr.includes(q)) ||
          (product.sku && product.sku.toLowerCase().includes(q)) ||
          (product.descEn && product.descEn.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [allProducts, activeCategory, searchQuery, storeCategories]);

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: '/' },
          message: isRTL ? 'يرجى تسجيل الدخول أولاً لإضافة المنتجات إلى السلة.' : 'Please sign in to add items to your cart.'
        }
      });
      return;
    }
    addToCart(product, product.defaultSize || 'Standard', 1);
    setAddedItem(product.id);
    setTimeout(() => setAddedItem(null), 1800);
  };

  // Best-seller labels map
  const getProductRankTag = (index) => {
    const ranks = [
      '#1 Best-Selling Item',
      'Top Rated Choice',
      'Popular Trend',
      'Essential Pick',
      'Bestseller in Category'
    ];
    return ranks[index % ranks.length];
  };

  return (
    <div className="homepage-wrapper" style={{ backgroundColor: 'var(--bg-base)', minHeight: '100vh', paddingBottom: '4.5rem' }}>

      {/* ══════════════════════════════════════════════════════════════════
          TEMU-STYLE MOBILE TOP BAR (Search + Horizontal Category Strip + Trust Banner)
          Matches Image 1 precisely with Zero Glare & Eye Comfort Palette
         ══════════════════════════════════════════════════════════════════ */}
      <div className="mobile-top-cat-wrapper" style={{ position: 'sticky', top: 0, zIndex: 90, backgroundColor: 'var(--header-bg)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border-subtle)' }}>
        
        {/* Top Search Input with Search & Camera Icons (Temu Style) */}
        <div style={{ padding: '0.55rem 0.85rem 0.35rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-input)',
            borderRadius: '9999px',
            border: '1.5px solid var(--border-subtle)',
            padding: '0.42rem 0.85rem',
            gap: '0.55rem'
          }}>
            <Search size={17} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder={isRTL ? 'ابحث عن أي منتج، حقائب، كتب...' : 'Search clippers, uniforms, books, bags...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: '0.88rem',
                color: 'var(--text-primary)',
                fontFamily: 'inherit'
              }}
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={15} />
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--text-secondary)' }}>
                <Camera size={17} style={{ opacity: 0.8 }} />
                <span style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--accent-amber)' }}>🔍</span>
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Category Scroll Tabs (Temu Style) */}
        <div className="mobile-category-scroll-strip" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.15rem',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
          padding: '0 0.85rem',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
          borderBottom: '1px solid var(--border-subtle)'
        }}>
          {categoryTabs.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveCategory(tab.id);
                  if (viewMode !== 'feed') setViewMode('feed');
                }}
                className={`mobile-cat-tab ${active ? 'active' : ''}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.6rem 0.15rem 0.5rem',
                  background: 'none',
                  border: 'none',
                  borderBottom: active ? '2.5px solid var(--accent-amber)' : '2.5px solid transparent',
                  color: active ? 'var(--accent-amber)' : 'var(--text-secondary)',
                  fontSize: '0.92rem',
                  fontWeight: active ? '800' : '600',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{isRTL ? tab.labelAr : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          DESKTOP HERO & CATEGORY BAR (Zero Glare, Clean Sans-Serif)
         ══════════════════════════════════════════════════════════════════ */}
      <div className="hide-mobile" style={{ maxWidth: '1360px', margin: '1.25rem auto 0.75rem', padding: '0 1rem' }}>
        <div style={{
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '16px',
          border: '1.5px solid var(--border-subtle)',
          padding: '1.5rem',
          boxShadow: 'var(--card-shadow)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-amber)', fontWeight: '800', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.2rem' }}>
              <Sparkles size={15} color="var(--accent-amber)" />
              <span>{isRTL ? 'المتجر الرسمي — عروض حصرية' : 'Official Store — Direct Catalog'}</span>
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
              {isRTL ? 'تصفح جميع المنتجات والأقسام' : 'Browse Products & Collections'}
            </h1>
          </div>

          {/* Desktop Category Filters */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {categoryTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                style={{
                  padding: '0.42rem 0.9rem',
                  borderRadius: '9999px',
                  fontSize: '0.82rem',
                  fontWeight: activeCategory === tab.id ? '800' : '600',
                  border: activeCategory === tab.id ? '1px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                  backgroundColor: activeCategory === tab.id ? 'var(--accent-amber)' : 'var(--bg-input)',
                  color: activeCategory === tab.id ? '#1C1B1A' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {isRTL ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          VIEW SWITCHER & STATUS BAR
         ══════════════════════════════════════════════════════════════════ */}
        <Link
          to="/deals"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            textDecoration: 'none',
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid rgba(217, 119, 6, 0.4)',
            borderRadius: '14px',
            padding: '0.85rem 1.15rem',
            marginBottom: '0.95rem'
          }}
        >
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
              {isRTL ? 'عروض ساخنة – عروض لفترة محدودة' : 'Hot Deals – Limited-Time Offers'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {isRTL ? 'تصفح جميع المنتجات المخفضة النشطة الآن.' : 'Browse all active discounted products across every category.'}
            </div>
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-amber)', fontWeight: '800', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
            <span>{isRTL ? 'عرض كل العروض' : 'View All Deals'}</span>
            <ArrowRight size={14} style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }} />
          </span>
        </Link>

      {/* Marketplace hero: classical luxury MARQX banner + category icons */}
      <div style={{ maxWidth: '1360px', margin: '0.75rem auto 0', padding: '0 0.85rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.85rem',
            background: 'linear-gradient(135deg, #1C1917 0%, #292524 62%, #451A03 100%)',
            color: '#F5F5F4',
            border: '1.5px solid rgba(217, 119, 6, 0.55)',
            borderRadius: '16px',
            padding: '1.1rem 1.25rem',
            marginBottom: '0.85rem',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.22)'
          }}
        >
          <div style={{ flex: '1 1 240px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.68rem',
              fontWeight: '800',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#F59E0B',
              whiteSpace: 'nowrap'
            }}>
              <Flame size={13} color="#F59E0B" />
              <span>{isRTL ? 'MARQX المتجر الذكي' : 'MARQX SMART E-STORE'}</span>
            </div>
            <div style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 'clamp(1.15rem, 3.2vw, 1.55rem)',
              fontWeight: '800',
              lineHeight: 1.22,
              marginTop: '4px',
              color: '#FAF8F5'
            }}>
              {isRTL ? 'اكتشف المزيد. تسوق بذكاء.' : 'Discover More. Shop Smarter.'}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#D6D3D1', marginTop: '4px', lineHeight: 1.45 }}>
              {isRTL ? 'استكشف آلاف المنتجات عبر فئاتك المفضلة.' : 'Explore thousands of products across your favourite categories.'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
            <Link
              to="/uniforms"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: '#D97706',
                color: '#1C1B1A',
                fontWeight: '900',
                fontSize: '0.8rem',
                padding: '0.55rem 1.05rem',
                borderRadius: '9999px',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                boxShadow: '0 3px 10px rgba(217, 119, 6, 0.35)'
              }}
            >
              <span>{isRTL ? 'تسوق الآن' : 'Shop Now'}</span>
              <ArrowRight size={14} style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }} />
            </Link>
            <Link
              to="/deals"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(217, 119, 6, 0.5)',
                color: '#F59E0B',
                fontWeight: '800',
                fontSize: '0.8rem',
                padding: '0.52rem 0.95rem',
                borderRadius: '9999px',
                textDecoration: 'none',
                whiteSpace: 'nowrap'
              }}
            >
              <span>{isRTL ? 'استكشف العروض' : 'Explore Deals'}</span>
            </Link>
          </div>
        </div>

        {/* Compact Shopping Trust Section */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '0.5rem',
          marginBottom: '0.95rem'
        }}>
          {[
            { labelEn: 'Secure Checkout', labelAr: 'دفع آمن' },
            { labelEn: 'Easy Shopping', labelAr: 'تسوق سهل' },
            { labelEn: 'Customer Support', labelAr: 'دعم العملاء' },
            { labelEn: 'Fast Delivery', labelAr: 'توصيل سريع' }
          ].map((item) => (
            <div
              key={item.labelEn}
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '0.45rem 0.65rem',
                fontSize: '0.73rem',
                fontWeight: '700',
                color: 'var(--text-secondary)',
                textAlign: 'center'
              }}
            >
              {isRTL ? item.labelAr : item.labelEn}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.85rem', overflowX: 'auto', paddingBottom: '0.5rem', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
          {storeCategories.map((c) => {
            const active = activeCategory === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => { setActiveCategory(active ? 'all' : c.id); setViewMode('feed'); }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0, width: '74px', padding: 0 }}
              >
                <span style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.7rem',
                  backgroundColor: active ? 'var(--accent-amber)' : 'var(--accent-amber-subtle)',
                  border: active ? '2px solid var(--accent-amber)' : '1.5px solid var(--border-subtle)'
                }}>
                  {c.icon}
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: active ? '800' : '600', color: active ? 'var(--accent-amber)' : 'var(--text-primary)', textAlign: 'center', lineHeight: 1.2, maxWidth: '74px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                  {isRTL ? (c.tagAr || c.nameAr) : (c.tagEn || c.nameEn)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ maxWidth: '1360px', margin: '0.65rem auto 0.4rem', padding: '0 0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)' }}>
            {filteredProducts.length} {isRTL ? 'منتجات متوفرة' : 'items'}
          </span>
          {activeCategory !== 'all' && (
            <button
              onClick={() => setActiveCategory('all')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-amber)',
                fontSize: '0.78rem',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.2rem'
              }}
            >
              <span>{isRTL ? 'عرض الكل' : 'Clear filter'}</span>
              <X size={13} />
            </button>
          )}
        </div>

        {/* Toggle between Product Feed and Department Tiles */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', backgroundColor: 'var(--bg-input)', padding: '2px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
          <button
            onClick={() => setViewMode('feed')}
            title="Products Grid"
            style={{
              padding: '0.3rem 0.6rem',
              borderRadius: '6px',
              border: 'none',
              background: viewMode === 'feed' ? 'var(--accent-amber)' : 'transparent',
              color: viewMode === 'feed' ? '#1C1B1A' : 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.76rem',
              fontWeight: '700'
            }}
          >
            <ShoppingBag size={14} />
            <span>{isRTL ? 'المنتجات' : 'Products'}</span>
          </button>
          <button
            onClick={() => setViewMode('departments')}
            title="Departments Directory"
            style={{
              padding: '0.3rem 0.6rem',
              borderRadius: '6px',
              border: 'none',
              background: viewMode === 'departments' ? 'var(--accent-amber)' : 'transparent',
              color: viewMode === 'departments' ? '#1C1B1A' : 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.76rem',
              fontWeight: '700'
            }}
          >
            <Grid size={14} />
            <span>{isRTL ? 'الأقسام' : 'Departments'}</span>
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          MAIN CONTENT AREA: 2-COLUMN TEMU PRODUCT GRID OR DEPARTMENTS
         ══════════════════════════════════════════════════════════════════ */}
      {viewMode === 'feed' ? (
        <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '0 0.85rem' }}>
          {/* 2-Column Grid on Mobile, Responsive Multi-Column on Desktop */}
          <div
            className="products-grid-container"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: '0.75rem'
            }}
          >
            {filteredProducts.map((prod, idx) => {
              const inWish = isInWishlist(prod.id);
              const rankTag = getProductRankTag(idx);

              return (
                <div
                  key={prod.id}
                  className="product-card-item"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderRadius: '14px',
                    border: '1.5px solid var(--border-subtle)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: 'var(--card-shadow)',
                    transition: 'transform 0.2s ease, border-color 0.2s ease',
                    position: 'relative'
                  }}
                >
                  {/* Wishlist Heart Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(prod);
                    }}
                    style={{
                      position: 'absolute',
                      top: '8px',
                      [isRTL ? 'left' : 'right']: '8px',
                      zIndex: 3,
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.15)'
                    }}
                    aria-label="Wishlist"
                  >
                    <Heart size={14} color={inWish ? '#dc2626' : 'var(--text-secondary)'} fill={inWish ? '#dc2626' : 'none'} />
                  </button>

                  {/* Product Photo Wrap */}
                  <Link
                    to={`/product/${prod.id}`}
                    className="product-card-image-wrap"
                    style={{
                      height: '165px',
                      backgroundColor: 'var(--bg-input)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.65rem',
                      overflow: 'hidden',
                      borderBottom: '1px solid var(--border-subtle)',
                      textDecoration: 'none',
                      position: 'relative'
                    }}
                  >
                    <img
                      src={prod.image}
                      alt={prod.nameEn}
                      style={{
                        maxHeight: '100%',
                        maxWidth: '100%',
                        objectFit: 'contain',
                        transition: 'transform 0.3s ease'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </Link>

                  {/* Product Details Section (Temu Style Image 1) */}
                  <div style={{ padding: '0.65rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      {/* Product Title */}
                      <Link to={`/product/${prod.id}`} style={{ textDecoration: 'none' }}>
                        <h4
                          className="product-card-title"
                          style={{
                            fontSize: '0.84rem',
                            fontWeight: '700',
                            color: 'var(--text-primary)',
                            margin: '0 0 0.3rem',
                            lineHeight: '1.35',
                            minHeight: '2.25rem',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                        >
                          {isRTL ? prod.nameAr : prod.nameEn}
                        </h4>
                      </Link>

                      {/* Best-selling Ranking Tag (Temu Style) */}
                      <div style={{
                        fontSize: '0.68rem',
                        fontWeight: '700',
                        color: 'var(--accent-amber)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginBottom: '0.25rem'
                      }}>
                        {rankTag}
                      </div>

                      {/* Star Rating & Good Tag */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', color: 'var(--accent-amber)' }}>
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={11} fill="var(--accent-amber)" color="var(--accent-amber)" />
                          ))}
                          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)', marginInlineStart: '4px' }}>
                            (5.0)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Price & Luxury Circular Cart Button */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.5rem', marginTop: '0.35rem' }}>
                      <span className="product-card-price" style={{ fontSize: '1.02rem', fontWeight: '900', color: 'var(--accent-amber)', lineHeight: '1.2', letterSpacing: '0.01em' }}>
                        {formatGccPrice(prod.price, countryCode)}
                      </span>

                      {/* Add to Cart Circular Button with Icon */}
                      <button
                        type="button"
                        onClick={(e) => handleAddToCart(e, prod)}
                        className="product-card-btn-cart"
                        title={isRTL ? 'أضف للسلة' : 'Add to cart'}
                        style={{
                          backgroundColor: addedItem === prod.id ? 'var(--accent-sage)' : 'var(--accent-amber)',
                          color: '#1C1B1A',
                          border: 'none',
                          borderRadius: '50%',
                          width: '34px',
                          height: '34px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.18)',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {addedItem === prod.id ? (
                          <Check size={16} strokeWidth={2.5} />
                        ) : (
                          <ShoppingCart size={16} strokeWidth={2.2} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem', backgroundColor: 'var(--bg-surface)', borderRadius: '16px', border: '1.5px solid var(--border-subtle)', marginTop: '1rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>
                {isRTL ? 'لا توجد منتجات مطابقة لهذا البحث أو القسم' : 'No products found matching your filter or search query.'}
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Department View: Clean Visual Tiles without Extra Clutter */
        <CategoryCards />
      )}
    </div>
  );
}
