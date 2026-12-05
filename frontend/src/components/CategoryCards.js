import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import useStoreCategories from '../hooks/useStoreCategories.js';
import { getCatalogProducts, matchesProductCategory } from '../services/productStore.js';

// Store categories (managed by the admin). Each category holds many products and
// shows its own statement (what it sells + which options buyers choose from).
export default function CategoryCards() {
  const { isRTL } = useLanguage();
  const { categories, groupedCategories } = useStoreCategories();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('ALL');
  const products = getCatalogProducts();

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories.filter((c) => {
      if (selectedGroup !== 'ALL' && c.group !== selectedGroup) return false;
      if (!q) return true;
      return (
        (c.nameEn || '').toLowerCase().includes(q) ||
        (c.nameAr || '').includes(q) ||
        (c.statementEn || '').toLowerCase().includes(q)
      );
    });
  }, [categories, selectedGroup, searchQuery]);

  const groupTabs = [{ id: 'ALL', labelEn: 'All', labelAr: 'الكل' }, ...groupedCategories];

  return (
    <section id="categories" style={{ padding: '0 0 4rem', backgroundColor: 'var(--bg-base)', minHeight: '80vh' }}>
      <div className="mobile-top-cat-wrapper">
        <div className="mobile-search-pill-container">
          <div className="mobile-search-pill">
            <Search size={16} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder={isRTL ? 'ابحث في الفئات...' : 'Search categories...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={15} />
              </button>
            )}
          </div>
        </div>
        <div className="mobile-category-scroll-strip">
          {groupTabs.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGroup(g.id)}
              className={`mobile-cat-tab ${selectedGroup === g.id ? 'active' : ''}`}
            >
              <span>{isRTL ? g.labelAr : g.labelEn}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="categories-page-container" style={{ maxWidth: '1360px', margin: '0 auto', padding: '1.25rem 1rem 0' }}>
        <div className="category-showcase-hero hide-mobile" style={{ backgroundColor: 'var(--bg-surface)', borderRadius: '16px', border: '1.5px solid var(--border-subtle)', padding: '1.75rem', marginBottom: '1.5rem', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-amber)', fontWeight: '800', fontSize: '0.84rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                <Sparkles size={16} color="var(--accent-amber)" />
                <span>{isRTL ? 'المتجر — فئات متعددة المنتجات' : 'Store Collections — Many Products Per Category'}</span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
                {isRTL ? 'تصفح جميع الفئات' : 'Shop by Category'}
              </h1>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              {groupTabs.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setSelectedGroup(g.id)}
                  style={{
                    padding: '0.42rem 0.9rem',
                    borderRadius: '9999px',
                    fontSize: '0.82rem',
                    fontWeight: selectedGroup === g.id ? '800' : '600',
                    border: selectedGroup === g.id ? '1px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                    backgroundColor: selectedGroup === g.id ? 'var(--accent-amber)' : 'var(--bg-input)',
                    color: selectedGroup === g.id ? '#1C1B1A' : 'var(--text-secondary)',
                    cursor: 'pointer'
                  }}
                >
                  {isRTL ? g.labelAr : g.labelEn}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="departments-card-grid">
          {filtered.map((cat) => {
            const count = products.filter((p) => matchesProductCategory(p, cat.id, categories)).length;
            return (
              <Link
                key={cat.id}
                to={`/uniforms?category=${cat.id}`}
                className="category-card-item"
                style={{ display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-surface)', border: '1.5px solid var(--border-subtle)', borderRadius: '16px', overflow: 'hidden', textDecoration: 'none', boxShadow: 'var(--card-shadow)', position: 'relative' }}
              >
                <div className="category-card-img-wrap" style={{ height: '170px', backgroundColor: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.85rem', position: 'relative', borderBottom: '1px solid var(--border-subtle)' }}>
                  <img src={cat.image} alt={cat.nameEn} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} onError={(e) => { e.target.style.display = 'none'; }} />
                  <span style={{ position: 'absolute', top: '8px', left: '8px', fontSize: '1.4rem' }}>{cat.icon}</span>
                </div>
                <div className="category-card-body" style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.6rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem', marginBottom: '0.35rem' }}>
                      <h3 className="category-card-title" style={{ fontSize: '1.02rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                        {isRTL ? cat.nameAr : cat.nameEn}
                      </h3>
                      <span className="category-card-badge" style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--accent-amber)', backgroundColor: 'var(--accent-amber-subtle)', padding: '0.2rem 0.55rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', whiteSpace: 'nowrap' }}>
                        {count} {isRTL ? 'منتج' : 'items'}
                      </span>
                    </div>
                    <p className="category-card-desc hide-mobile" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.45 }}>
                      {isRTL ? (cat.statementAr || cat.statementEn) : cat.statementEn}
                    </p>
                  </div>
                  <div className="category-card-action" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'var(--accent-amber)', color: '#1C1B1A', padding: '0.55rem 0.85rem', borderRadius: '10px', fontWeight: '800', fontSize: '0.82rem' }}>
                    <span>{isRTL ? 'تصفح الفئة' : 'Explore'}</span>
                    <ArrowRight size={15} style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', backgroundColor: 'var(--bg-surface)', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              {isRTL ? 'لم يتم العثور على فئات مطابقة' : 'No matching categories found'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
