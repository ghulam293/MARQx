import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tag, ShoppingCart, Eye, CheckCircle2, ArrowUpDown, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import { useCart } from '../context/CartContext.js';
import { useAuth } from '../context/AuthContext.js';
import useGccCurrency from '../hooks/useGccCurrency.js';
import { formatGccPrice } from '../services/gccConfig.js';
import {
  getDealProducts,
  getEffectiveOriginalPrice,
  getEffectiveSalePrice,
  getDealDiscountPercent,
  matchesProductCategory
} from '../services/productStore.js';

const DEAL_FILTERS = [
  { id: 'ALL', labelEn: 'All Deals', labelAr: 'كل العروض' },
  { id: 'BEST', labelEn: 'Best Discounts', labelAr: 'أكبر الخصومات' },
  { id: 'apparel', labelEn: 'Fashion', labelAr: 'الأزياء' },
  { id: 'electronics', labelEn: 'Electronics', labelAr: 'الإلكترونيات' },
  { id: 'home-kitchen', labelEn: 'Home & Kitchen', labelAr: 'المنزل والمطبخ' },
  { id: 'healthcare', labelEn: 'Beauty & Care', labelAr: 'الجمال والعناية' },
  { id: 'footwear', labelEn: 'Footwear', labelAr: 'الأحذية' },
  { id: 'accessories', labelEn: 'Accessories', labelAr: 'الإكسسوارات' },
  { id: 'OTHER', labelEn: 'Other Categories', labelAr: 'فئات أخرى' }
];

const SORT_OPTIONS = [
  { id: 'BIGGEST_DISCOUNT', labelEn: 'Biggest Discount', labelAr: 'أكبر خصم' },
  { id: 'PRICE_ASC', labelEn: 'Price: Low to High', labelAr: 'السعر: من الأقل للأعلى' },
  { id: 'PRICE_DESC', labelEn: 'Price: High to Low', labelAr: 'السعر: من الأعلى للأقل' },
  { id: 'NEWEST', labelEn: 'Newest Deals', labelAr: 'أحدث العروض' }
];

export default function DealsPage() {
  const { isRTL } = useLanguage();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { countryCode } = useGccCurrency();
  const navigate = useNavigate();

  const [deals, setDeals] = useState(() => getDealProducts());
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('BIGGEST_DISCOUNT');
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const sync = () => setDeals(getDealProducts());
    window.addEventListener('ips-products-updated', sync);
    return () => window.removeEventListener('ips-products-updated', sync);
  }, []);

  const filteredDeals = useMemo(() => {
    const knownSlugs = ['apparel', 'electronics', 'home-kitchen', 'healthcare', 'footwear', 'accessories'];
    let list = deals.filter((p) => {
      if (activeFilter === 'ALL') return true;
      if (activeFilter === 'BEST') return getDealDiscountPercent(p) >= 15;
      if (activeFilter === 'OTHER') return !knownSlugs.some((slug) => matchesProductCategory(p, slug));
      return matchesProductCategory(p, activeFilter);
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'BIGGEST_DISCOUNT') return getDealDiscountPercent(b) - getDealDiscountPercent(a);
      if (sortBy === 'PRICE_ASC') return getEffectiveSalePrice(a) - getEffectiveSalePrice(b);
      if (sortBy === 'PRICE_DESC') return getEffectiveSalePrice(b) - getEffectiveSalePrice(a);
      return (b.id || 0) - (a.id || 0);
    });

    return list;
  }, [deals, activeFilter, sortBy]);

  const handleAddToCart = (prod) => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: '/deals' },
          message: isRTL ? 'يرجى تسجيل الدخول لإضافة المنتجات للسلة.' : 'Please log in to add items to your cart.'
        }
      });
      return;
    }
    const salePrice = getEffectiveSalePrice(prod);
    addToCart(
      {
        id: prod.id,
        sku: prod.sku,
        name_en: prod.nameEn,
        name_ar: prod.nameAr,
        base_price: salePrice,
        image: prod.images?.[0] || '/products/polo-shirt-front.jpg'
      },
      prod.defaultSize || prod.sizes?.[0] || 'Standard',
      1
    );
    setAddedId(prod.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '85vh', padding: '1.5rem clamp(0.85rem, 2vw, 2rem) 4rem', direction: isRTL ? 'rtl' : 'ltr' }}>
      <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
        {/* Hero Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1C1917 0%, #292524 65%, #451A03 100%)',
          border: '1.5px solid rgba(217, 119, 6, 0.5)',
          borderRadius: '18px',
          padding: 'clamp(1.35rem, 3vw, 2.25rem)',
          marginBottom: '1.5rem',
          boxShadow: '0 10px 28px rgba(0,0,0,0.22)'
        }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#F59E0B', fontSize: '0.74rem', fontWeight: '800', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
            <Tag size={14} />
            <span>{isRTL ? 'عروض MARQX' : 'MARQX DEALS'}</span>
          </div>
          <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 'clamp(1.55rem, 3.5vw, 2.25rem)', fontWeight: '800', color: '#FAF8F5', margin: '0 0 0.45rem' }}>
            {isRTL ? 'عروض حصرية وخصومات خاصة' : 'Exclusive Deals & Special Offers'}
          </h1>
          <p style={{ color: '#D6D3D1', fontSize: '0.95rem', margin: 0, maxWidth: '640px' }}>
            {isRTL ? 'اكتشف خصومات مذهلة عبر فئات التسوق المفضلة لديك.' : 'Discover amazing discounts across your favourite shopping categories.'}
          </p>
        </div>

        {/* Filters & Sorting Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {DEAL_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '9999px',
                  fontSize: '0.8rem',
                  fontWeight: activeFilter === f.id ? '800' : '600',
                  border: activeFilter === f.id ? '1px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                  backgroundColor: activeFilter === f.id ? 'var(--accent-amber)' : 'var(--bg-surface)',
                  color: activeFilter === f.id ? '#1C1B1A' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {isRTL ? f.labelAr : f.labelEn}
              </button>
            ))}
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <ArrowUpDown size={15} color="var(--accent-amber)" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort Deals"
              style={{
                padding: '0.45rem 0.8rem',
                borderRadius: '10px',
                border: '1.5px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {isRTL ? opt.labelAr : opt.labelEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Deals Grid or Empty State */}
        {filteredDeals.length === 0 ? (
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--border-subtle)',
            borderRadius: '16px',
            padding: '3rem 1.5rem',
            textAlign: 'center'
          }}>
            <Sparkles size={34} color="var(--accent-amber)" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ margin: '0 0 0.45rem', color: 'var(--text-primary)', fontSize: '1.25rem' }}>
              {isRTL ? 'لا توجد عروض نشطة حالياً في هذا القسم' : 'No Active Deals Right Now'}
            </h2>
            <p style={{ margin: '0 0 1.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {isRTL ? 'تصفح جميع المنتجات أو تحقق لاحقاً عند تفعيل خصومات جديدة من الإدارة.' : 'Browse all products or check back soon when new discounts are activated.'}
            </p>
            <Link to="/uniforms" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>
              {isRTL ? 'تصفح المتجر' : 'Shop All Products'}
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '1.1rem' }}>
            {filteredDeals.map((prod) => {
              const origPrice = getEffectiveOriginalPrice(prod);
              const salePrice = getEffectiveSalePrice(prod);
              const discountPct = getDealDiscountPercent(prod);
              const inStock = (prod.total_available_stock ?? 20) > 0;

              return (
                <div
                  key={prod.id}
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1.5px solid var(--border-subtle)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: 'var(--card-shadow)',
                    position: 'relative'
                  }}
                >
                  {/* Discount Badge */}
                  <span style={{
                    position: 'absolute',
                    top: '10px',
                    left: isRTL ? undefined : '10px',
                    right: isRTL ? '10px' : undefined,
                    backgroundColor: '#D97706',
                    color: '#1C1B1A',
                    fontSize: '0.72rem',
                    fontWeight: '900',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '9999px',
                    zIndex: 2
                  }}>
                    {discountPct}% OFF
                  </span>

                  <Link to={`/product/${prod.id}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '190px', backgroundColor: '#fff', padding: '0.75rem' }}>
                    <img
                      src={prod.images?.[0] || '/products/polo-shirt-front.jpg'}
                      alt={prod.nameEn}
                      style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  </Link>

                  <div style={{ padding: '0.95rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1.35 }}>
                      {isRTL ? prod.nameAr : prod.nameEn}
                    </h3>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.55rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '1.08rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                        {formatGccPrice(salePrice, countryCode)}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                        {formatGccPrice(origPrice, countryCode)}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: inStock ? '#22c55e' : '#ef4444' }}>
                      {inStock ? (isRTL ? 'متوفر في المخزون' : 'In Stock') : (isRTL ? 'نفد المخزون' : 'Out of Stock')}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.4rem' }}>
                      <button
                        type="button"
                        disabled={!inStock}
                        onClick={() => handleAddToCart(prod)}
                        style={{
                          flex: 1,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.35rem',
                          padding: '0.55rem 0.65rem',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: addedId === prod.id ? '#16a34a' : 'var(--accent-amber)',
                          color: addedId === prod.id ? '#fff' : '#1C1B1A',
                          fontWeight: '800',
                          fontSize: '0.78rem',
                          cursor: inStock ? 'pointer' : 'not-allowed',
                          opacity: inStock ? 1 : 0.5
                        }}
                      >
                        {addedId === prod.id ? <CheckCircle2 size={14} /> : <ShoppingCart size={14} />}
                        <span>{addedId === prod.id ? (isRTL ? 'تمت الإضافة' : 'Added') : (isRTL ? 'أضف للسلة' : 'Add to Cart')}</span>
                      </button>

                      <Link
                        to={`/product/${prod.id}`}
                        title={isRTL ? 'عرض المنتج' : 'View Product'}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0.55rem 0.65rem',
                          borderRadius: '10px',
                          border: '1px solid var(--border-subtle)',
                          backgroundColor: 'var(--bg-surface-elevated)',
                          color: 'var(--text-primary)',
                          textDecoration: 'none'
                        }}
                      >
                        <Eye size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
