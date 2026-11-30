import React from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle, Truck, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';

export default function MyOrdersPage() {
  const { user, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();

  const [orders, setOrders] = React.useState([]);

  React.useEffect(() => {
    try {
      const savedOrders = JSON.parse(localStorage.getItem('ips_orders') || '[]');
      if (savedOrders.length > 0) {
        setOrders(savedOrders);
      } else {
        setOrders([
          {
            orderNumber: 'ORD-2026-92810',
            date: '09 Nov 2026',
            paymentStatus: 'PAID',
            paymentMethod: 'Debit Card',
            total: '16.500',
            items: [
              { nameEn: 'Maroon Polo Shirt', nameAr: 'قميص بولو عنابي', size: 'M', quantity: 1, price: 6.500 },
              { nameEn: "Boys' Gray Trousers", nameAr: 'بنطال رمادي للأولاد', size: '30', quantity: 1, price: 7.500 },
              { nameEn: 'School Belt (Black)', nameAr: 'حزام مدرسي أسود', size: 'Standard', quantity: 1, price: 2.500 }
            ]
          }
        ]);
      }
    } catch (e) {
      console.warn('Error reading saved orders', e);
    }
  }, []);

  if (!isAuthenticated) {
    return (
      <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '80vh', padding: '4rem 1rem' }}>
        <div style={{
          maxWidth: '520px',
          margin: '0 auto',
          textAlign: 'center',
          padding: '2.5rem',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '16px',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
          color: 'var(--text-primary)'
        }}>
          <Package size={48} style={{ color: 'var(--accent-amber)', margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            {isRTL ? 'تسجيل الدخول مطلوب' : 'Authentication Required'}
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: '1.5' }}>
            {isRTL ? 'يرجى تسجيل الدخول إلى حسابك لعرض وتتبع طلباتك.' : 'Please sign in to your account to view and track your orders.'}
          </p>
          <Link
            to="/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--accent-amber)',
              color: '#1C1B1A',
              padding: '0.75rem 2rem',
              borderRadius: '9999px',
              fontWeight: '800',
              fontSize: '0.88rem',
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)'
            }}
          >
            {isRTL ? 'تسجيل الدخول' : 'Sign In to View Orders'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '85vh', padding: '2.5rem 1rem 4.5rem' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '1.75rem',
            fontWeight: '900',
            color: 'var(--text-primary)',
            margin: '0 0 0.4rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem'
          }}>
            <Package size={26} color="var(--accent-amber)" />
            <span>{t('myOrders')}</span>
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>
            {isRTL ? 'تتبع طلباتك الرسمية وتفاصيل السداد وحالة التوصيل.' : 'Track your official orders, payment details and delivery status.'}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((ord, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--border-subtle)',
                borderRadius: '16px',
                padding: '1.5rem',
                boxShadow: 'var(--card-shadow)',
                color: 'var(--text-primary)'
              }}
            >
              {/* Order Card Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                borderBottom: '1px solid var(--border-subtle)',
                paddingBottom: '1rem',
                marginBottom: '1rem'
              }}>
                <div>
                  <span style={{ fontSize: '1.15rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                    #{ord.orderNumber}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginInlineStart: '0.85rem' }}>
                    {isRTL ? 'بتاريخ' : 'Placed on'} {ord.date}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{
                    backgroundColor: ord.paymentStatus === 'PAID' ? 'var(--accent-sage-subtle)' : 'var(--accent-amber-subtle)',
                    color: ord.paymentStatus === 'PAID' ? 'var(--accent-sage)' : 'var(--accent-amber)',
                    border: ord.paymentStatus === 'PAID' ? '1px solid rgba(101, 163, 13, 0.3)' : '1px solid rgba(217, 119, 6, 0.3)',
                    padding: '0.3rem 0.85rem',
                    borderRadius: '9999px',
                    fontSize: '0.76rem',
                    fontWeight: '800'
                  }}>
                    {ord.paymentStatus === 'PAID' ? (isRTL ? 'مدفوع بالبطاقة' : 'PAID (Card)') : (isRTL ? 'نقداً عند الاستلام' : 'COD (Cash)')}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                {(ord.items || []).map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.9rem',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: '600' }}>
                        {(isRTL ? (item.nameAr || item.name_ar) : (item.nameEn || item.name_en || item.name))}
                      </span>
                      <span style={{ color: 'var(--text-secondary)', marginInlineStart: '0.4rem' }}>
                        ({isRTL ? 'المقاس:' : 'Size:'} <strong style={{ color: 'var(--text-primary)' }}>{item.size}</strong>) × {item.quantity || item.qty}
                      </span>
                    </div>
                    <span style={{ fontWeight: '800', color: 'var(--text-primary)' }}>
                      OMR {((item.price || item.base_price || 0) * (item.quantity || item.qty || 1)).toFixed(3)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Order Card Footer */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px dashed var(--border-subtle)',
                paddingTop: '1rem',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--accent-sage)', fontWeight: '700' }}>
                    <CheckCircle size={16} color="var(--accent-sage)" />
                    <span>{isRTL ? 'طلب مؤكد وجارٍ التجهيز' : 'Confirmed'}</span>
                  </div>
                  <Link
                    to={`/track-order?order=${ord.orderNumber}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      backgroundColor: 'var(--accent-amber-subtle)',
                      border: '1px solid var(--accent-amber)',
                      color: 'var(--accent-amber)',
                      padding: '0.35rem 0.85rem',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      fontWeight: '800',
                      textDecoration: 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <Truck size={14} color="var(--accent-amber)" />
                    <span>{isRTL ? 'تتبع الشحنة' : 'Track Order'}</span>
                  </Link>
                </div>

                <div style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                  OMR {ord.total}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
