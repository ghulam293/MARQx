import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Filter, ChevronDown, Check, Lock, Sparkles, Search, X, Star } from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { getCatalogProducts } from '../services/productStore.js';

export default function UniformsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { t, isRTL } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [addedItem, setAddedItem] = useState(null);
  const selectedCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';
  const [sortBy, setSortBy] = useState('featured');

  // Unified reactive product catalog reading from persistent store
  const [allProducts, setAllProducts] = useState(() => getCatalogProducts());

  useEffect(() => {
    const handleUpdate = () => {
      setAllProducts(getCatalogProducts());
    };
    window.addEventListener('ips-products-updated', handleUpdate);
    return () => window.removeEventListener('ips-products-updated', handleUpdate);
  }, []);

  // Filtering
  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      // Category match
      if (selectedCategory !== 'all') {
        const matchesCategory =
          product.category === selectedCategory ||
          product.subCategory === selectedCategory ||
          (selectedCategory === 'school-uniforms' && (product.category === 'school-uniforms' || product.subCategory === 'boys-trousers' || product.subCategory === 'girls-skirts')) ||
          (selectedCategory === 'boys-trousers' && product.subCategory === 'boys-trousers') ||
          (selectedCategory === 'girls-skirts' && product.subCategory === 'girls-skirts') ||
          (selectedCategory === 'shoes' && (product.category === 'shoes' || product.subCategory === 'shoes')) ||
          (selectedCategory === 'accessories' && (product.category === 'accessories' || product.subCategory === 'accessories')) ||
          (selectedCategory === 'stationery-books' && product.category === 'stationery-books') ||
          (selectedCategory === 'school-bags' && product.category === 'school-bags') ||
          (selectedCategory === 'lunch-boxes' && product.category === 'lunch-boxes') ||
          (selectedCategory === 'healthcare' && product.category === 'healthcare') ||
          (selectedCategory === 'fitness-sports' && product.category === 'fitness-sports') ||
          (selectedCategory === 'electronics' && product.category === 'electronics') ||
          (selectedCategory === 'toys-educational' && product.category === 'toys-educational') ||
          (selectedCategory === 'gifts-craft' && product.category === 'gifts-craft') ||
          (selectedCategory === 'household' && product.category === 'household') ||
          (selectedCategory === 'travel-outdoor' && product.category === 'travel-outdoor');
        if (!matchesCategory) return false;
      }

      // Search match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matches =
          (product.nameEn && product.nameEn.toLowerCase().includes(query)) ||
          (product.nameAr && product.nameAr.toLowerCase().includes(query)) ||
          (product.sku && product.sku.toLowerCase().includes(query)) ||
          (product.descEn && product.descEn.toLowerCase().includes(query));
        if (!matches) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return a.id - b.id;
    });
  }, [allProducts, selectedCategory, searchQuery, sortBy]);

  const handleAddToCart = (product) => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: '/uniforms' },
          message: isRTL ? 'يرجى تسجيل الدخول أولاً لإتمام الشراء والطلب.' : 'Please log in to purchase and place an order.'
        }
      });
      return;
    }
    addToCart(product, product.defaultSize, 1);
    setAddedItem(product.id);
    setTimeout(() => setAddedItem(null), 1800);
  };

  // Categories list with short labels for mobile horizontal scroll
  const categoriesList = useMemo(() => [
    { id: 'all', label: isRTL ? 'جميع المنتجات' : 'All Products', shortLabel: isRTL ? 'الكل' : 'All', image: '/products/polo-shirt-front.jpg' },
    { id: 'school-uniforms', label: isRTL ? 'الملابس والأزياء' : 'Apparel & Clothing', shortLabel: isRTL ? 'الملابس' : 'Apparel', image: '/products/polo-shirt-front.jpg' },
    { id: 'boys-trousers', label: isRTL ? 'بناطيل الأولاد' : "Boys' Trousers", shortLabel: isRTL ? 'البناطيل' : 'Trousers', image: '/products/boys-gray-trousers.jpg' },
    { id: 'girls-skirts', label: isRTL ? 'تنانير البنات' : "Girls' Skirts", shortLabel: isRTL ? 'التنانير' : 'Skirts', image: '/products/girls-gray-skirt.jpg' },
    { id: 'shoes', label: isRTL ? 'الأحذية الرسمية والجلدية' : 'Footwear', shortLabel: isRTL ? 'الأحذية' : 'Shoes', image: '/products/boys-black-shoes.jpg' },
    { id: 'accessories', label: isRTL ? 'الإكسسوارات (أحزمة وجوارب)' : 'Belts & Accessories', shortLabel: isRTL ? 'الإكسسوارات' : 'Accessories', image: '/products/school-accessories-set.jpg' },
    { id: 'school-bags', label: isRTL ? 'الحقائب وحقائب الظهر' : 'Bags & Backpacks', shortLabel: isRTL ? 'الحقائب' : 'Bags', image: '/products/school-bags-accessories.jpg' },
    { id: 'stationery-books', label: isRTL ? 'الكتب والقرطاسية' : 'Stationery & Books', shortLabel: isRTL ? 'الكتب' : 'Books', image: '/products/cambridge-english-book.jpg' },
    { id: 'lunch-boxes', label: isRTL ? 'علب الطعام ومطارات المشروبات' : 'Lunch Boxes & Bottles', shortLabel: isRTL ? 'علب الطعام' : 'Lunch Boxes', image: '/products/lunch-boxes-drinkware.jpg' },
    { id: 'healthcare', label: isRTL ? 'الرعاية الصحية والعناية' : 'Healthcare & Care', shortLabel: isRTL ? 'العناية' : 'Health', image: '/products/healthcare-personal-care.jpg' },
    { id: 'fitness-sports', label: isRTL ? 'اللياقة والرياضة البدنية' : 'Fitness & Sports', shortLabel: isRTL ? 'الرياضة' : 'Sports', image: '/products/fitness-sports-equipment.jpg' },
    { id: 'electronics', label: isRTL ? 'الإلكترونيات وملحقات الهاتف' : 'Electronics & Tech', shortLabel: isRTL ? 'الإلكترونيات' : 'Electronics', image: '/products/electronics-mobile-accessories.jpg' },
    { id: 'toys-educational', label: isRTL ? 'ألعاب الذكاء والتعليم' : 'Toys & Educational', shortLabel: isRTL ? 'الألعاب' : 'Toys', image: '/products/toys-educational.jpg' },
    { id: 'gifts-craft', label: isRTL ? 'الهدايا والأعمال الفنية' : 'Gifts & Craft', shortLabel: isRTL ? 'الهدايا' : 'Craft', image: '/products/gifts-art-craft.jpg' },
    { id: 'household', label: isRTL ? 'المستلزمات المنزلية' : 'Household & Daily', shortLabel: isRTL ? 'المنزل' : 'Home', image: '/products/household-daily.jpg' },
    { id: 'travel-outdoor', label: isRTL ? 'السفر والرحلات' : 'Travel & Outdoor', shortLabel: isRTL ? 'السفر' : 'Travel', image: '/products/travel-outdoor.jpg' }
  ], [isRTL]);

  return (
    <div style={{ backgroundColor: 'var(--bg-base)', minHeight: 'calc(100vh - 120px)', paddingBottom: '3.5rem' }}>

      {/* ── TEMU / ALIEXPRESS STYLE MOBILE TOP BAR (Search + Horizontal Category Tabs + Trust Banner) ── */}
      <div className="mobile-top-cat-wrapper">
        {/* Mobile Search Pill */}
        <div className="mobile-search-pill-container">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchParams(prev => {
                const next = new URLSearchParams(prev);
                if (searchQuery.trim()) next.set('search', searchQuery.trim());
                else next.delete('search');
                return next;
              });
            }}
            className="mobile-search-pill"
          >
            <Search size={17} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder={isRTL ? 'ابحث في كافة المنتجات والأقسام...' : 'Search uniforms, shoes, bags, books...'}
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchParams(prev => {
                  const next = new URLSearchParams(prev);
                  if (val.trim()) next.set('search', val);
                  else next.delete('search');
                  return next;
                });
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchParams(prev => {
                    const next = new URLSearchParams(prev);
                    next.delete('search');
                    return next;
                  });
                }}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#94a3b8' }}
              >
                <X size={15} />
              </button>
            )}
          </form>
        </div>

        {/* Horizontal Scrollable Category Tabs Bar */}
        <div className="mobile-category-scroll-strip">
          {categoriesList.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSearchParams({ category: cat.id })}
                className={`mobile-cat-tab ${active ? 'active' : ''}`}
              >
                <span>{cat.shortLabel || cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Free Shipping & Trust Strip */}
        <div className="mobile-trust-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span style={{ color: '#16a34a' }}>✔</span>
            <span>{isRTL ? 'توصيل مجاني لكافة الطلبات' : 'Free shipping'}</span>
            <span style={{ color: '#bbf7d0', margin: '0 0.15rem' }}>|</span>
            <span style={{ color: '#16a34a' }}>✔</span>
            <span>{isRTL ? 'ضمان جودة واسترجاع 30 يوماً' : 'Price & quality guarantee within 30 days'}</span>
          </div>
          <span style={{ fontSize: '0.82rem', color: '#15803d', fontWeight: '900' }}>&gt;</span>
        </div>
      </div>

      {/* Desktop Breadcrumbs Header */}
      <div style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-subtle)', padding: '1rem 0' }} className="hide-mobile">
        <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '0 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              <Link to="/" style={{ color: 'var(--accent-amber)', textDecoration: 'none', fontWeight: '700' }}>
                {t('home')}
              </Link>
              <span>/</span>
              <span>{isRTL ? 'كتالوج المتجر' : 'Store Catalog'}</span>
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
              {isRTL ? 'جميع المنتجات والأقسام' : 'All Products & Categories'}
            </h1>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '3px 0 0' }}>
              {filteredProducts.length} {isRTL ? 'منتجات متوفرة للطلب الفوري' : 'products available for instant order'}
            </p>
          </div>

          {/* Quick Login Bar if Unauthenticated */}
          {!isAuthenticated && (
            <div style={{
              backgroundColor: 'var(--accent-amber-subtle)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '10px',
              padding: '0.65rem 0.95rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              fontSize: '0.82rem'
            }}>
              <Lock size={16} color="var(--accent-amber)" />
              <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                {isRTL ? 'تسجيل الدخول مطلوب للشراء' : 'Login required to checkout'}
              </span>
              <Link
                to="/login"
                style={{
                  backgroundColor: 'var(--accent-amber)',
                  color: '#1C1B1A',
                  textDecoration: 'none',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '6px',
                  fontWeight: '800',
                  fontSize: '0.76rem'
                }}
              >
                {isRTL ? 'تسجيل الدخول' : 'Sign In'}
              </Link>
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: '1360px', margin: '1rem auto 2rem', padding: '0 0.85rem', display: 'flex', gap: '1.75rem', alignItems: 'flex-start' }}>
        
        {/* Left Sidebar Category Filter (Desktop Only) */}
        <aside style={{
          width: '280px',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '16px',
          border: '1.5px solid var(--border-subtle)',
          padding: '1.25rem 1rem',
          boxShadow: 'var(--card-shadow)',
          flexShrink: 0
        }} className="hide-mobile">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <Filter size={18} color="var(--accent-amber)" />
            <h3 style={{ fontSize: '0.98rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
              {isRTL ? 'فئات المنتجات' : 'Categories'}
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: '72vh', overflowY: 'auto' }}>
            {categoriesList.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSearchParams({ category: cat.id })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.45rem 0.55rem',
                    borderRadius: '8px',
                    border: active ? '1.5px solid var(--accent-amber)' : '1px solid transparent',
                    backgroundColor: active ? 'var(--accent-amber-subtle)' : 'transparent',
                    color: active ? 'var(--accent-amber)' : 'var(--text-secondary)',
                    fontWeight: active ? '800' : '600',
                    fontSize: '0.82rem',
                    textAlign: isRTL ? 'right' : 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <img
                    src={cat.image}
                    alt=""
                    style={{
                      width: '42px',
                      height: '32px',
                      borderRadius: '6px',
                      objectFit: 'cover',
                      border: '1px solid #ebdada',
                      flexShrink: 0
                    }}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Product Grid */}
        <main style={{ flex: 1 }}>
          
          {/* Controls Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1rem',
            backgroundColor: 'var(--bg-surface)',
            padding: '0.65rem 1rem',
            borderRadius: '12px',
            border: '1px solid var(--border-subtle)',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {isRTL ? 'عرض' : 'Showing'} <strong style={{ color: 'var(--text-primary)' }}>{filteredProducts.length}</strong> {isRTL ? 'منتجات' : 'products'}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                {isRTL ? 'الترتيب:' : 'Sort:'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.82rem',
                  outline: 'none',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  fontWeight: '600'
                }}
              >
                <option value="featured">{isRTL ? 'المميز' : 'Featured'}</option>
                <option value="price_asc">{isRTL ? 'السعر: من الأقل' : 'Price: Low to High'}</option>
                <option value="price_desc">{isRTL ? 'السعر: من الأعلى' : 'Price: High to Low'}</option>
              </select>
            </div>
          </div>

          {/* Products Grid: 2 Columns on Mobile, Multi-Column on Desktop */}
          <div
            className="products-grid-container"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
              gap: '1rem'
            }}
          >
            {filteredProducts.map((prod) => (
              <div
                key={prod.id}
                className="product-card-item"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: '16px',
                  border: '1.5px solid var(--border-subtle)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: 'var(--card-shadow)',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
              >
                {/* Wishlist Button */}
                <button
                  onClick={() => toggleWishlist(prod)}
                  style={{
                    position: 'absolute',
                    top: '8px',
                    [isRTL ? 'left' : 'right']: '8px',
                    zIndex: 2,
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <Heart size={15} color={isInWishlist(prod.id) ? '#dc2626' : 'var(--text-secondary)'} fill={isInWishlist(prod.id) ? '#dc2626' : 'none'} />
                </button>

                {/* Product Image Clickable Link */}
                <Link
                  to={`/product/${prod.id}`}
                  className="product-card-image-wrap"
                  style={{
                    height: '180px',
                    backgroundColor: 'var(--bg-input)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0.65rem',
                    overflow: 'hidden',
                    borderBottom: '1px solid var(--border-subtle)',
                    textDecoration: 'none'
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
                    onMouseEnter={(e) => { e.target.style.transform = 'scale(1.06)'; }}
                    onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </Link>

                {/* Product Info */}
                <div style={{ padding: '0.75rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    {/* Rating & Sales Badge */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', color: 'var(--accent-amber)' }}>
                        <Star size={12} fill="var(--accent-amber)" color="var(--accent-amber)" />
                        <span style={{ fontSize: '0.72rem', fontWeight: '800', color: 'var(--text-primary)', marginInlineStart: '2px' }}>
                          4.9
                        </span>
                      </div>
                      <span style={{ fontSize: '0.68rem', color: 'var(--accent-sage)', fontWeight: '700', backgroundColor: 'var(--accent-sage-subtle)', padding: '1px 6px', borderRadius: '4px' }}>
                        {isRTL ? 'ممتاز' : 'Good'}
                      </span>
                    </div>

                    <Link to={`/product/${prod.id}`} style={{ textDecoration: 'none' }}>
                      <h4
                        className="product-card-title"
                        style={{
                          fontSize: '0.88rem',
                          fontWeight: '800',
                          color: 'var(--text-primary)',
                          margin: '0.1rem 0 0.35rem',
                          lineHeight: '1.4',
                          minHeight: '2.3rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {isRTL ? prod.nameAr : prod.nameEn}
                      </h4>
                    </Link>

                    {/* Savings pill (Temu style) */}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      backgroundColor: 'var(--accent-amber-subtle)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--accent-amber)',
                      fontSize: '0.68rem',
                      fontWeight: '800',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      marginBottom: '0.4rem'
                    }}>
                      <span>⚡</span>
                      <span>{isRTL ? 'أفضل قيمة' : 'Best Price'}</span>
                    </div>
                  </div>

                  {/* Price & Add to Cart Circle Button */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.55rem', marginTop: '0.35rem' }}>
                    <div>
                      <span className="product-card-price" style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                        OMR {prod.price.toFixed(3)}
                      </span>
                    </div>

                    <button
                      onClick={() => handleAddToCart(prod)}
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
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {addedItem === prod.id ? (
                        <Check size={16} />
                      ) : !isAuthenticated ? (
                        <Lock size={15} />
                      ) : (
                        <ShoppingCart size={15} />
                      )}
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              border: '1.5px solid var(--border-subtle)',
              padding: '3rem 1.5rem',
              textAlign: 'center',
              boxShadow: 'var(--card-shadow)'
            }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Filter size={24} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 0.5rem' }}>
                {isRTL ? 'لم نتمكن من العثور على منتجات مطابقة' : 'No matching products found'}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 1.25rem' }}>
                {isRTL ? 'جرب البحث بكلمات أخرى أو اختر فئة مختلفة.' : 'Try adjusting your search query or choosing another category.'}
              </p>
              <button
                onClick={() => setSearchParams({ category: 'all' })}
                style={{
                  backgroundColor: 'var(--accent-amber)',
                  color: '#1C1B1A',
                  border: 'none',
                  padding: '0.65rem 1.4rem',
                  borderRadius: '12px',
                  fontWeight: '700',
                  fontSize: '0.88rem',
                  cursor: 'pointer'
                }}
              >
                {isRTL ? 'عرض جميع المنتجات' : 'Show All Products'}
              </button>
            </div>
          )}

        </main>
      </div>

    </div>
  );
}
