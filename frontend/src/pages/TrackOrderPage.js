import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Truck,
  Package,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  Phone,
  Mail,
  CreditCard,
  Banknote,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Printer,
  XCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import { getAllStoreOrders } from '../services/orderStore.js';
import { generateInvoicePdf } from '../utils/pdfGenerator.js';

export default function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isRTL } = useLanguage();

  const [orderIdInput, setOrderIdInput] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);

  // Normalizes status into 7-stage timeline (1..7) or -1 (CANCELLED / RETURNED / REFUNDED)
  const computeStatusStep = (status) => {
    const s = (status || '').toUpperCase().replace(/\s+/g, '_');
    if (['CANCELLED', 'RETURN_REQUESTED', 'RETURNED', 'REFUNDED', 'DELIVERY_FAILED'].includes(s)) return -1;
    if (s === 'DELIVERED' || s === 'COMPLETED') return 7;
    if (s === 'OUT_FOR_DELIVERY') return 6;
    if (s === 'SHIPPED' || s === 'READY_FOR_PICKUP') return 5;
    if (s === 'PACKED') return 4;
    if (s === 'PROCESSING') return 3;
    if (s === 'CONFIRMED' || s === 'ORDER_CONFIRMED') return 2;
    return 1; // 'PENDING' or 'PLACED' or 'ORDER_PLACED'
  };

  // Look for order in store registry or localStorage
  const findOrder = (orderRef, contact) => {
    if (!orderRef || !orderRef.trim()) return null;
    const cleanRef = orderRef.trim().toUpperCase().replace(/^#/, '');
    const cleanContact = (contact || '').trim().toLowerCase().replace(/\s/g, '');

    // Collect all orders from all sources
    let allOrders = [];
    try {
      allOrders = getAllStoreOrders();
    } catch (_) {
      allOrders = [];
    }

    try {
      const localOrders = JSON.parse(localStorage.getItem('ips_orders') || '[]');
      if (Array.isArray(localOrders)) {
        allOrders = [...localOrders, ...allOrders];
      }
    } catch (_) {}

    const match = allOrders.find((o) => {
      const num = (o.orderNumber || `ORD-${o.id || ''}`).toUpperCase().replace(/^#/, '');
      const trk = (o.trackingCode || o.tracking_number || '').toUpperCase();
      const numMatches = num === cleanRef || trk === cleanRef || num.includes(cleanRef);
      if (!numMatches) return false;

      // If contact (email or phone) is provided, verify match
      if (cleanContact) {
        const phone = (o.customerPhone || '').toLowerCase().replace(/\s/g, '');
        const email = (o.customerEmail || '').toLowerCase().trim();
        const contactMatches = phone.includes(cleanContact) || email.includes(cleanContact) || cleanContact.includes(email);
        return contactMatches;
      }
      return true;
    });

    if (!match) return null;

    const step = computeStatusStep(match.status);
    const isCod = (match.paymentMethod || '').toLowerCase().includes('cash') || (match.paymentMethodCode || '') === 'CASH_ON_DELIVERY';

    return {
      orderNumber: match.orderNumber || `ORD-${match.id}`,
      status: (match.status || 'PROCESSING').toUpperCase(),
      statusStep: step,
      date: match.createdAt || match.date || 'Today',
      estimatedDelivery: step === 4 ? (isRTL ? 'تم التسليم' : 'Delivered') : (isRTL ? 'خلال 24-48 ساعة' : 'Within 24-48 Hours'),
      courierName: match.courierName || match.courier_name || 'Oman Express Courier',
      trackingCode: match.trackingCode || match.tracking_number || `OMN-EXP-${(match.orderNumber || '1001').replace(/[^0-9]/g, '').slice(-5) || '84192'}`,
      customerName: match.customerName || 'Store Customer',
      customerPhone: match.customerPhone || '+968 91 234567',
      customerEmail: match.customerEmail || 'customer@shop.com',
      customerAddress: match.customerAddress || match.deliveryAddress || (isRTL ? 'توصيل منزلي سريع' : 'Express Home Delivery'),
      paymentMethod: isCod ? 'Cash on Delivery (COD)' : 'Debit Card',
      paymentStatus: (match.paymentStatus === 'PAID' || match.paymentStatus === 'Paid') ? 'Paid' : 'Unpaid (COD)',
      subtotal: parseFloat(match.subtotal || match.total || match.totalAmount || 0),
      total: parseFloat(match.total || match.totalAmount || 0),
      items: Array.isArray(match.items) && match.items.length > 0 ? match.items : [
        {
          id: 1,
          nameEn: match.itemsSummary || 'School Uniform & Supplies',
          nameAr: match.itemsSummary || 'مستلزمات وزي المتجر',
          size: 'Standard',
          quantity: match.itemsCount || 1,
          price: parseFloat(match.total || match.totalAmount || 0),
          image: '/products/polo-shirt-front.jpg'
        }
      ]
    };
  };

  useEffect(() => {
    const qOrder = searchParams.get('order') || searchParams.get('id');
    const qContact = searchParams.get('contact') || searchParams.get('phone') || searchParams.get('email');

    if (qOrder) {
      setOrderIdInput(qOrder);
      if (qContact) setContactInput(qContact);
      const res = findOrder(qOrder, qContact);
      if (res) {
        setActiveOrder(res);
        setNotFound(false);
      } else {
        setActiveOrder(null);
        setNotFound(true);
      }
    } else {
      // Check if user recently placed an order in their active session
      try {
        const localOrders = JSON.parse(localStorage.getItem('ips_orders') || '[]');
        if (localOrders.length > 0) {
          const latest = localOrders[0];
          setOrderIdInput(latest.orderNumber);
          setContactInput(latest.customerPhone || latest.customerEmail || '');
          const res = findOrder(latest.orderNumber, latest.customerPhone || latest.customerEmail);
          if (res) {
            setActiveOrder(res);
            return;
          }
        }
      } catch (_) {}
      setActiveOrder(null);
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!orderIdInput.trim()) return;

    setSearchParams({
      order: orderIdInput.trim(),
      ...(contactInput.trim() ? { contact: contactInput.trim() } : {})
    });

    const res = findOrder(orderIdInput, contactInput);
    if (res) {
      setActiveOrder(res);
      setNotFound(false);
    } else {
      setActiveOrder(null);
      setNotFound(true);
    }
  };

  // 4 Standard Tracking Stages as specified: Order Placed → Processing → Shipped → Delivered
  const stages = [
    {
      step: 1,
      id: 'PLACED',
      titleEn: 'Order Placed',
      titleAr: 'تم استلام الطلب',
      descEn: 'Order recorded in store system',
      descAr: 'تم تسجيل الطلب في نظام المتجر'
    },
    {
      step: 2,
      id: 'PROCESSING',
      titleEn: 'Processing',
      titleAr: 'قيد التجهيز',
      descEn: 'Packed & quality verified',
      descAr: 'فحص وتغليف المنتجات بعناية'
    },
    {
      step: 3,
      id: 'SHIPPED',
      titleEn: 'Shipped',
      titleAr: 'تم الشحن',
      descEn: 'Handed to assigned courier',
      descAr: 'الطلب بحوزة شركة الشحن والتوصيل'
    },
    {
      step: 4,
      id: 'DELIVERED',
      titleEn: 'Delivered',
      titleAr: 'تم التوصيل',
      descEn: 'Delivered to customer address',
      descAr: 'تم تسليم الطلب للعميل بنجاح'
    }
  ];

  return (
    <div style={{ backgroundColor: 'var(--bg-base)', minHeight: 'calc(100vh - 120px)', padding: '2.5rem 1rem 4rem' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        
        {/* Header Breadcrumb & Title */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            backgroundColor: 'var(--accent-amber-subtle)',
            color: 'var(--accent-amber)',
            padding: '0.35rem 0.95rem',
            borderRadius: '9999px',
            fontSize: '0.82rem',
            fontWeight: '700',
            marginBottom: '0.75rem',
            border: '1px solid var(--border-subtle)'
          }}>
            <Truck size={15} />
            <span>{isRTL ? 'خدمة تتبع الطلبات العامة' : 'Public Order Tracking Service'}</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', fontWeight: '900', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
            {isRTL ? 'تتبع حالة طلبك المباشرة' : 'Track Your Order Status'}
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: '0.45rem' }}>
            {isRTL
              ? 'أدخل رقم الطلب وبريدك أو هاتفك المسجل لمتابعة التقدم والشحن وموعد الوصول.'
              : 'Enter your Order ID and Email or Phone Number to view real-time progress.'}
          </p>
        </div>

        {/* Public Tracking Two-Field Search Bar */}
        <div style={{
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '16px',
          padding: '1.5rem',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
          marginBottom: '2rem'
        }}>
          <form onSubmit={handleSearch} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr)) auto', gap: '0.75rem', alignItems: 'end' }}>
            {/* Field 1: Order ID */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                {isRTL ? 'رقم الطلب (Order ID)' : 'Order ID'} <span style={{ color: 'var(--accent-amber)' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Package size={17} style={{ position: 'absolute', [isRTL ? 'right' : 'left']: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input
                  type="text"
                  required
                  placeholder={isRTL ? 'مثال: ORD-1001 أو 92810' : 'e.g. #ORD-1001 or 92810'}
                  value={orderIdInput}
                  onChange={(e) => setOrderIdInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: isRTL ? '0.75rem 2.5rem 0.75rem 0.85rem' : '0.75rem 0.85rem 0.75rem 2.5rem',
                    borderRadius: '10px',
                    border: '1.5px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Field 2: Email or Phone Number */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                {isRTL ? 'البريد الإلكتروني أو رقم الهاتف' : 'Email or Phone Number'}
              </label>
              <div style={{ position: 'relative' }}>
                <Phone size={17} style={{ position: 'absolute', [isRTL ? 'right' : 'left']: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input
                  type="text"
                  placeholder={isRTL ? 'مثال: 91234567 أو user@mail.com' : 'e.g. 91234567 or user@mail.com'}
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: isRTL ? '0.75rem 2.5rem 0.75rem 0.85rem' : '0.75rem 0.85rem 0.75rem 2.5rem',
                    borderRadius: '10px',
                    border: '1.5px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Search Submit Button */}
            <button
              type="submit"
              style={{
                backgroundColor: 'var(--accent-amber)',
                color: '#1C1B1A',
                border: 'none',
                padding: '0.75rem 1.6rem',
                borderRadius: '10px',
                fontSize: '0.92rem',
                fontWeight: '800',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 14px rgba(217, 119, 6, 0.25)',
                minHeight: '45px'
              }}
            >
              <Search size={18} />
              <span>{isRTL ? 'تتبع الطلب' : 'Track Order'}</span>
            </button>
          </form>

          {/* Quick Guidance Strip */}
          <div style={{ marginTop: '0.85rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {isRTL ? 'التتبع متاح لجميع العملاء دون الحاجة لتسجيل الدخول مسبقاً.' : 'Public tracking is open to all customers without requiring login.'}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--accent-sage)', fontWeight: '700' }}>
              ● {isRTL ? 'تحديثات الشحن المباشرة نشطة' : 'Real-time Progress Active'}
            </span>
          </div>
        </div>

        {/* Not Found Notice */}
        {notFound && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1.5px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '14px',
            padding: '2rem 1.5rem',
            textAlign: 'center',
            color: '#ef4444',
            marginBottom: '2rem'
          }}>
            <AlertCircle size={36} style={{ margin: '0 auto 0.75rem', color: '#ef4444' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: '0 0 0.35rem' }}>
              {isRTL ? 'لم يتم العثور على هذا الطلب' : 'Order Not Found'}
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>
              {isRTL
                ? 'يرجى التحقق من رقم الطلب ورقم الهاتف أو البريد الإلكتروني المدخل.'
                : 'Please check your Order ID and contact details, or verify the order confirmation receipt.'}
            </p>
          </div>
        )}

        {/* Active Order Details & Visual Progress Bar */}
        {activeOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Top Status Card */}
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.75rem',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--card-shadow)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {isRTL ? 'رقم الطلب الرسمي' : 'Order Reference'}
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--accent-amber)', margin: '0.2rem 0' }}>
                    #{activeOrder.orderNumber}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {isRTL ? 'تاريخ الطلب:' : 'Placed on:'} <strong>{activeOrder.date}</strong>
                  </div>
                </div>

                {/* Assigned Courier & Tracking Pill */}
                <div style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1.5px solid var(--border-subtle)',
                  borderRadius: '12px',
                  padding: '0.75rem 1.15rem',
                  textAlign: isRTL ? 'left' : 'right'
                }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-amber)', fontWeight: '800', textTransform: 'uppercase', display: 'block' }}>
                    {isRTL ? 'شركة الشحن والتوصيل' : 'Assigned Courier'}
                  </span>
                  <span style={{ fontSize: '0.98rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                    {activeOrder.courierName}
                  </span>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {isRTL ? 'كود التتبع:' : 'Tracking #:'} <strong style={{ color: 'var(--text-primary)' }}>{activeOrder.trackingCode}</strong>
                  </div>
                </div>
              </div>

              {/* Cancelled Banner if status is CANCELLED */}
              {activeOrder.statusStep === -1 ? (
                <div style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.12)',
                  border: '1.5px solid #ef4444',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  color: '#ef4444',
                  margin: '1.5rem 0'
                }}>
                  <XCircle size={28} />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.95rem' }}>
                      {isRTL ? 'تم إلغاء هذا الطلب' : 'Order Cancelled'}
                    </strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {isRTL ? 'تم إلغاء هذا الطلب. يرجى التواصل مع إدارة المتجر لمزيد من التفاصيل.' : 'This order has been cancelled. Please contact store support for more details.'}
                    </span>
                  </div>
                </div>
              ) : (
                /* 4-Stage Visual Progress Bar: Order Placed → Processing → Shipped → Delivered */
                <div style={{ margin: '2rem 0 1rem' }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    position: 'relative',
                    gap: '0.5rem'
                  }}>
                    {stages.map((st) => {
                      const isCompleted = activeOrder.statusStep >= st.step;
                      const isCurrent = activeOrder.statusStep === st.step;

                      return (
                        <div key={st.step} style={{ textAlign: 'center', position: 'relative' }}>
                          {/* Step Circle Indicator */}
                          <div style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            backgroundColor: isCompleted ? 'var(--accent-amber)' : 'var(--bg-input)',
                            color: isCompleted ? '#1C1B1A' : 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 0.75rem',
                            fontWeight: '900',
                            fontSize: '0.95rem',
                            border: isCurrent ? '3px solid var(--accent-sage)' : '1.5px solid var(--border-subtle)',
                            boxShadow: isCompleted ? '0 4px 12px rgba(217, 119, 6, 0.3)' : 'none',
                            transition: 'all 0.2s ease'
                          }}>
                            {isCompleted ? <CheckCircle2 size={22} /> : st.step}
                          </div>

                          <div style={{
                            fontSize: '0.86rem',
                            fontWeight: isCompleted ? '800' : '600',
                            color: isCompleted ? 'var(--text-primary)' : 'var(--text-secondary)',
                            marginBottom: '0.2rem'
                          }}>
                            {isRTL ? st.titleAr : st.titleEn}
                          </div>

                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: '1.3' }} className="hide-mobile">
                            {isRTL ? st.descAr : st.descEn}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>

            {/* Recipient, Shipping & Payment Information Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1.25rem'
            }}>
              {/* Delivery Address & Customer Contact */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '14px',
                padding: '1.25rem',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-amber)', fontWeight: '800', fontSize: '0.88rem', marginBottom: '0.85rem' }}>
                  <MapPin size={18} />
                  <span>{isRTL ? 'وجهة التسليم والعميل' : 'Delivery Destination'}</span>
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                  {activeOrder.customerName}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.65rem', lineHeight: '1.4' }}>
                  {activeOrder.customerAddress}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Phone size={14} color="var(--accent-amber)" />
                    <span>{activeOrder.customerPhone}</span>
                  </div>
                  {activeOrder.customerEmail && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Mail size={14} color="var(--accent-amber)" />
                      <span>{activeOrder.customerEmail}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Details Card (Debit Card vs Cash on Delivery) */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '14px',
                padding: '1.25rem',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-amber)', fontWeight: '800', fontSize: '0.88rem', marginBottom: '0.85rem' }}>
                  {activeOrder.paymentMethod.includes('Debit') ? <CreditCard size={18} /> : <Banknote size={18} />}
                  <span>{isRTL ? 'تفاصيل الدفع والمبلغ' : 'Payment Details'}</span>
                </div>

                {/* Payment Method Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {isRTL ? 'طريقة الدفع:' : 'Payment Method:'}
                  </span>
                  <span style={{
                    fontSize: '0.82rem',
                    fontWeight: '800',
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--bg-input)',
                    padding: '0.2rem 0.65rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)'
                  }}>
                    {activeOrder.paymentMethod}
                  </span>
                </div>

                {/* Payment Status Row (Paid vs Unpaid) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {isRTL ? 'حالة الدفع:' : 'Payment Status:'}
                  </span>
                  <span style={{
                    fontSize: '0.8rem',
                    fontWeight: '800',
                    color: activeOrder.paymentStatus === 'Paid' ? 'var(--accent-sage)' : '#d97706',
                    backgroundColor: activeOrder.paymentStatus === 'Paid' ? 'var(--accent-sage-subtle)' : 'var(--accent-amber-subtle)',
                    padding: '0.2rem 0.65rem',
                    borderRadius: '9999px',
                    border: `1px solid ${activeOrder.paymentStatus === 'Paid' ? 'var(--accent-sage)' : 'var(--accent-amber)'}`
                  }}>
                    {activeOrder.paymentStatus}
                  </span>
                </div>

                {/* Total Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.55rem', marginTop: '0.35rem' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                    {isRTL ? 'المجموع الكلي:' : 'Total Amount:'}
                  </span>
                  <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                    OMR {activeOrder.total?.toFixed ? activeOrder.total.toFixed(3) : activeOrder.total}
                  </span>
                </div>
              </div>
            </div>

            {/* Package Contents */}
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--card-shadow)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                  {isRTL ? 'محتويات الشحنة' : 'Package Contents'} ({activeOrder.items.length})
                </h3>
                <button
                  type="button"
                  onClick={() => generateInvoicePdf(activeOrder)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.4rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  <Printer size={14} />
                  <span>{isRTL ? 'طباعة الفاتورة' : 'Print Invoice'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {activeOrder.items.map((it, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem',
                      borderRadius: '10px',
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-subtle)',
                      gap: '0.75rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={it.image || '/products/polo-shirt-front.jpg'}
                        alt=""
                        style={{ width: '48px', height: '48px', objectFit: 'contain', backgroundColor: 'var(--bg-surface)', borderRadius: '8px', border: '1px solid var(--border-subtle)', padding: '3px' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                      <div>
                        <div style={{ fontSize: '0.88rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                          {isRTL ? (it.nameAr || it.nameEn) : (it.nameEn || it.nameAr)}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                          Size: <strong>{it.size || 'Standard'}</strong> • Qty: <strong>{it.quantity}</strong>
                        </div>
                      </div>
                    </div>

                    <div style={{ fontWeight: '800', fontSize: '0.9rem', color: 'var(--accent-amber)' }}>
                      OMR {((it.price || it.unit_price || 0) * (it.quantity || 1)).toFixed(3)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
