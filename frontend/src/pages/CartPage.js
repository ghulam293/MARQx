import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  Package,
  Lock,
  CreditCard,
  Banknote,
  MapPin,
  Calendar,
  User,
  Phone
} from 'lucide-react';
import { useCart } from '../context/CartContext.js';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useNotification } from '../context/NotificationContext.js';
import { addNewCustomerOrder } from '../services/orderStore.js';
import { initiatePayment, verifyPayment } from '../services/paymentApi.js';
import { generateInvoicePdf } from '../utils/pdfGenerator.js';

export default function CartPage() {
  const { items, itemCount, subtotal, shippingFee, total, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated, user, login } = useAuth();
  const { t, isRTL } = useLanguage();
  const { addNotification } = useNotification();
  const navigate = useNavigate();

  const [orderPlaced, setOrderPlaced] = useState(null);
  
  // Payment Method: 'DEBIT_CARD' or 'CASH_ON_DELIVERY'
  const [paymentMethod, setPaymentMethod] = useState('DEBIT_CARD');
  const [cardBrand, setCardBrand] = useState('OMANNET'); // 'OMANNET', 'VISA', 'MASTERCARD'
  const [gatewayModal, setGatewayModal] = useState(null);
  const [gatewayOtp, setGatewayOtp] = useState('');
  const [isVerifyingGateway, setIsVerifyingGateway] = useState(false);
  
  // Card Details State
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Cash on Delivery Details
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Format Card Number (adds spaces every 4 digits)
  const handleCardNumberChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  // Format Expiry (MM/YY)
  const handleExpiryChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      setCardExpiry(`${raw.slice(0, 2)}/${raw.slice(2, 4)}`);
    } else {
      setCardExpiry(raw);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: '/cart' },
          message: isRTL
            ? 'يرجى تسجيل الدخول أولاً لإتمام عملية الشراء والدفع.'
            : 'Please log in to complete your checkout and payment.'
        }
      });
      return;
    }

    // Validation
    const cleanCard = cardNumber.replace(/\s/g, '');
    if (paymentMethod === 'DEBIT_CARD') {
      if (cleanCard.length < 15) {
        setErrorMessage(isRTL ? 'يرجى إدخال رقم بطاقة صالح مكون من 16 رقماً.' : 'Please enter a valid 16-digit debit/credit card number.');
        return;
      }
      if (!cardHolder.trim()) {
        setErrorMessage(isRTL ? 'يرجى كتابة اسم حامل البطاقة.' : 'Please enter the cardholder name.');
        return;
      }
      if (cardExpiry.length < 5) {
        setErrorMessage(isRTL ? 'يرجى إدخال تاريخ انتهاء البطاقة (MM/YY).' : 'Please enter a valid expiry date (MM/YY).');
        return;
      }
      if (cardCvv.length < 3) {
        setErrorMessage(isRTL ? 'يرجى إدخال رمز الأمان CVV.' : 'Please enter a valid 3 or 4-digit CVV code.');
        return;
      }
    } else if (paymentMethod === 'CASH_ON_DELIVERY') {
      if (!deliveryPhone.trim()) {
        setErrorMessage(isRTL ? 'يرجى إدخال رقم الهاتف للتواصل والتسليم.' : 'Please enter your phone number for delivery contact.');
        return;
      }
    }

    setIsProcessing(true);

    try {
      // Generate clean unique Order ID (e.g. #ORD-1001)
      const orderNumber = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

      // Initiate transaction with backend
      const initResult = await initiatePayment({
        orderNumber,
        customerName: user?.fullName || 'Customer',
        customerEmail: user?.email || 'customer@shop.com',
        customerPhone: deliveryPhone || user?.phone || user?.phoneNumber || '+968 91 234567',
        items: [...items],
        subtotal,
        deliveryFee: shippingFee,
        totalAmount: total,
        paymentMethod: paymentMethod === 'DEBIT_CARD' ? cardBrand : 'CASH_ON_DELIVERY',
        deliveryAddress: deliveryAddress || 'Express Home Delivery'
      });

      if (paymentMethod === 'DEBIT_CARD') {
        // Open secure Gateway Verification Modal
        setIsProcessing(false);
        setGatewayModal({
          transactionId: initResult.transactionId,
          orderNumber,
          amount: total,
          gatewayName: cardBrand === 'OMANNET' ? 'OmanNet National Switch (CBO)' : 'Visa / Mastercard 3D-Secure',
          cardBrand: cardBrand === 'OMANNET' ? 'OmanNet' : cardBrand === 'VISA' ? 'Visa' : 'Mastercard',
          cardLast4: cleanCard.slice(-4)
        });
      } else {
        // Cash on Delivery (COD) Flow: Order Placed without upfront payment
        const newOrder = {
          orderNumber,
          transactionId: initResult.transactionId,
          items: [...items],
          total,
          subtotal,
          paymentMethod: 'Cash on Delivery (COD)',
          paymentMethodCode: 'CASH_ON_DELIVERY',
          paymentDetails: 'Cash on Delivery (Pay upon arrival)',
          paymentStatus: 'Pending (COD)',
          status: 'Processing',
          customerName: user?.fullName || 'Customer',
          customerEmail: user?.email || 'customer@shop.com',
          customerPhone: deliveryPhone || user?.phone || user?.phoneNumber || '+968 91 234567',
          customerAddress: deliveryAddress || 'Express Home Delivery, Oman',
          courierName: 'Oman Express Courier',
          trackingCode: `OMN-EXP-${orderNumber.replace('ORD-', '')}`,
          date: new Date().toLocaleDateString('en-GB')
        };

        addNewCustomerOrder(newOrder);

        setIsProcessing(false);
        setOrderPlaced(newOrder);
        clearCart();
        addNotification({
          titleEn: `Order #${newOrder.orderNumber} Placed (COD)! 📦`,
          titleAr: `تم تسجيل طلبك #${newOrder.orderNumber} (الدفع عند الاستلام)! 📦`,
          messageEn: `Total ${newOrder.total?.toFixed ? newOrder.total.toFixed(3) : newOrder.total} OMR. Your order status is Processing.`,
          messageAr: `المجموع ${newOrder.total?.toFixed ? newOrder.total.toFixed(3) : newOrder.total} ر.ع. تم تسجيل طلبك وهو قيد التجهيز.`,
          url: `/track-order?order=${newOrder.orderNumber}`,
          type: 'ORDER'
        });
      }
    } catch (err) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'Payment initiation failed.');
    }
  };

  // Authorize Gateway Payment (Card 3D Secure / OmanNet)
  const handleAuthorizeGatewayPayment = async () => {
    if (!gatewayModal) return;
    if (!gatewayOtp || gatewayOtp.trim().length < 4) {
      alert(isRTL ? 'يرجى إدخال رمز التحقق البنكي المكون من 4 إلى 6 أرقام.' : 'Please enter the bank verification code.');
      return;
    }
    setIsVerifyingGateway(true);

    try {
      const verifyRes = await verifyPayment({
        transactionId: gatewayModal.transactionId,
        gatewayReference: `${gatewayModal.cardBrand.toUpperCase()}-3DS2-AUTH-${Math.floor(100000 + Math.random() * 900000)}`,
        cardLast4: gatewayModal.cardLast4,
        cardBrand: gatewayModal.cardBrand
      });

      const newOrder = {
        orderNumber: gatewayModal.orderNumber,
        transactionId: gatewayModal.transactionId,
        items: [...items],
        total: gatewayModal.amount,
        subtotal,
        paymentMethod: `Debit Card (${gatewayModal.cardBrand})`,
        paymentMethodCode: 'DEBIT_CARD',
        paymentDetails: `${gatewayModal.cardBrand} ending in •••• ${gatewayModal.cardLast4}`,
        paymentStatus: 'Paid',
        status: 'Processing',
        gatewayReference: verifyRes.transaction?.gateway_reference || `AUTH-${Date.now().toString().slice(-6)}`,
        customerName: user?.fullName || 'Customer',
        customerEmail: user?.email || 'customer@shop.com',
        customerPhone: deliveryPhone || user?.phone || user?.phoneNumber || '+968 91 234567',
        customerAddress: deliveryAddress || 'Store Pickup (Salalah)',
        courierName: 'Oman Express Courier',
        trackingCode: `OMN-EXP-${gatewayModal.orderNumber.replace('ORD-', '')}`,
        date: new Date().toLocaleDateString('en-GB')
      };

      addNewCustomerOrder(newOrder);

      setIsVerifyingGateway(false);
      setGatewayModal(null);
      setOrderPlaced(newOrder);
      clearCart();
      addNotification({
        titleEn: `Order #${newOrder.orderNumber} Confirmed & Paid! 💳`,
        titleAr: `تم تأكيد ودفع طلبك #${newOrder.orderNumber} بنجاح! 💳`,
        messageEn: `Payment of ${newOrder.totalAmount?.toFixed(3)} OMR authorized via ${cardBrand}. Live tracking is active.`,
        messageAr: `تم خصم مبلغ ${newOrder.totalAmount?.toFixed(3)} ر.ع بنجاح عبر ${cardBrand}. التتبع المباشر متاح الآن.`,
        url: '/track-order',
        type: 'ORDER'
      });
    } catch (err) {
      setIsVerifyingGateway(false);
      setErrorMessage('Gateway verification failed: ' + (err.message || 'Payment declined'));
    }
  };

  if (orderPlaced) {
    return (
      <div style={{ maxWidth: '640px', margin: '3.5rem auto', padding: '2rem 1.5rem', textAlign: 'center' }}>
        <div style={{
          width: '74px',
          height: '74px',
          backgroundColor: '#dcfce7',
          color: '#16a34a',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem',
          boxShadow: '0 4px 14px rgba(22, 163, 74, 0.2)'
        }}>
          <CheckCircle size={44} />
        </div>

        <h2 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#800020', marginBottom: '0.5rem' }}>
          {isRTL ? 'تم تأكيد طلبكم بنجاح!' : 'Order Placed Successfully!'}
        </h2>
        
        <p style={{ fontSize: '0.98rem', color: '#4b5563', marginBottom: '1.5rem' }}>
          {isRTL ? 'رقم مرجع الطلب:' : 'Order Reference:'}{' '}
          <strong style={{ color: '#111827', fontSize: '1.05rem' }}>#{orderPlaced.orderNumber}</strong>
        </p>

        {/* Receipt Box */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          padding: '1.5rem',
          textAlign: isRTL ? 'right' : 'left',
          marginBottom: '2rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>{isRTL ? 'طريقة الدفع:' : 'Payment Method:'}</span>
            <span style={{ fontWeight: '700', color: '#111827', fontSize: '0.9rem' }}>
              {orderPlaced.paymentMethod}
            </span>
          </div>

          {orderPlaced.transactionId && (
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
              <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>{isRTL ? 'رقم المعاملة (Txn ID):' : 'Transaction Reference:'}</span>
              <span style={{ fontWeight: '700', color: '#800020', fontSize: '0.82rem', fontFamily: 'monospace' }}>
                {orderPlaced.transactionId}
              </span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>{isRTL ? 'تفاصيل السداد:' : 'Payment Status:'}</span>
            <span style={{
              fontWeight: '700',
              color: orderPlaced.paymentStatus === 'PAID' ? '#15803d' : '#b45309',
              backgroundColor: orderPlaced.paymentStatus === 'PAID' ? '#dcfce7' : '#fef3c7',
              padding: '0.2rem 0.6rem',
              borderRadius: '6px',
              fontSize: '0.8rem'
            }}>
              {orderPlaced.paymentStatus === 'PAID'
                ? (isRTL ? 'تم الدفع بالبطاقة البنكية' : 'Paid via Debit Card')
                : (isRTL ? 'الدفع نقداً عند الاستلام' : 'Cash on Delivery')}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>{isRTL ? 'تاريخ الطلب:' : 'Order Date:'}</span>
            <span style={{ color: '#374151', fontSize: '0.85rem' }}>{orderPlaced.date}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
            <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#800020' }}>{isRTL ? 'إجمالي المبلغ:' : 'Total Amount:'}</span>
            <span style={{ fontSize: '1.25rem', fontWeight: '900', color: '#800020' }}>OMR {orderPlaced.total}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => generateInvoicePdf(orderPlaced)}
            style={{
              padding: '0.8rem 1.4rem',
              backgroundColor: '#800020',
              color: '#ffffff',
              borderRadius: '8px',
              fontWeight: '800',
              border: 'none',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              boxShadow: '0 4px 12px rgba(128, 0, 32, 0.25)'
            }}
          >
            📄 {isRTL ? 'تحميل الفاتورة PDF' : 'Download Invoice PDF'}
          </button>
          <Link
            to={`/track-order?order=${orderPlaced.orderNumber}`}
            style={{
              padding: '0.8rem 1.6rem',
              backgroundColor: '#9E2A2B',
              color: '#ffffff',
              borderRadius: '8px',
              fontWeight: '800',
              textDecoration: 'none',
              boxShadow: '0 4px 12px rgba(158, 42, 43, 0.25)'
            }}
          >
            🚚 {isRTL ? 'تتبع مسار شحنتك مباشرة' : 'Track Order Live'}
          </Link>
          <Link
            to="/my-orders"
            style={{
              padding: '0.8rem 1.4rem',
              backgroundColor: '#ffffff',
              border: '1.5px solid #cbd5e1',
              color: '#334155',
              borderRadius: '8px',
              fontWeight: '700',
              textDecoration: 'none'
            }}
          >
            {isRTL ? 'عرض جميع الطلبات' : 'All Orders'}
          </Link>
          <Link
            to="/uniforms"
            style={{
              padding: '0.8rem 1.4rem',
              backgroundColor: '#f1f5f9',
              color: '#334155',
              borderRadius: '8px',
              fontWeight: '700',
              textDecoration: 'none'
            }}
          >
            {isRTL ? 'متابعة التسوق' : 'Continue Shopping'}
          </Link>
        </div>
      </div>
    );
  }

  // 1. Authentication Gate: Cart cannot open without login
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{
          from: { pathname: '/cart' },
          message: isRTL ? 'يرجى تسجيل الدخول أولاً للوصول إلى سلة التسوق.' : 'Please log in to open your shopping cart.'
        }}
        replace
      />
    );
  }

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '5rem auto', padding: '2rem', textAlign: 'center' }}>
        <div style={{
          width: '80px',
          height: '80px',
          backgroundColor: '#fdf2f4',
          color: '#800020',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem'
        }}>
          <ShoppingCart size={40} />
        </div>
        <h2 style={{ fontSize: '1.65rem', fontWeight: '800', color: '#111827', marginBottom: '0.5rem' }}>
          {isRTL ? 'سلة التسوق فارغة' : 'Your Shopping Cart is Empty'}
        </h2>
        <p style={{ fontSize: '0.92rem', color: '#6b7280', marginBottom: '2rem' }}>
          {isRTL
            ? 'تصفح تشكيلة الزي المدرسي والكتب والمستلزمات وأضف المقاسات المطلوبة إلى سلتك.'
            : 'Browse our catalog and choose your items to get started.'}
        </p>
        <Link
          to="/uniforms"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.85rem 1.85rem',
            backgroundColor: '#800020',
            color: '#ffffff',
            borderRadius: '8px',
            fontWeight: '700',
            textDecoration: 'none'
          }}
        >
          <Package size={18} />
          <span>{isRTL ? 'تصفح المنتجات' : 'Browse Products'}</span>
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '2.5rem 1.25rem 4rem' }}>
      <h1 style={{
        fontSize: '1.8rem',
        fontWeight: '900',
        color: '#800020',
        marginBottom: '1.75rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.65rem'
      }}>
        <ShoppingCart size={28} />
        <span>{t('cart')} ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
      </h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
        gap: '2rem',
        alignItems: 'start'
      }}>
        
        {/* Left Column: Cart Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                gap: '1.25rem',
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '1.25rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
              }}
            >
              <img
                src={item.image}
                alt={item.nameEn}
                style={{
                  width: '90px',
                  height: '90px',
                  objectFit: 'contain',
                  backgroundColor: '#fbf9fa',
                  borderRadius: '8px',
                  padding: '0.35rem'
                }}
              />

              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '0.98rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                  {isRTL ? item.nameAr : item.nameEn}
                </h3>
                <p style={{ fontSize: '0.78rem', color: '#6b7280', margin: '3px 0 10px' }}>
                  SKU: {item.sku || 'ITEM'} • Size: <strong style={{ color: '#800020' }}>{item.size}</strong>
                </p>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem'
                }}>
                  {/* Quantity Stepper */}
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    overflow: 'hidden'
                  }}>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      style={{ padding: '0.35rem 0.75rem', backgroundColor: '#f3f4f6', cursor: 'pointer', border: 'none', fontWeight: 'bold' }}
                    >
                      -
                    </button>
                    <span style={{ padding: '0.35rem 0.95rem', fontSize: '0.88rem', fontWeight: '700' }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      style={{ padding: '0.35rem 0.75rem', backgroundColor: '#f3f4f6', cursor: 'pointer', border: 'none', fontWeight: 'bold' }}
                    >
                      +
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#800020' }}>
                      OMR {(item.price * item.quantity).toFixed(3)}
                    </span>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      title="Remove item"
                      style={{ color: '#9ca3af', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Checkout & Payment Selector */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '14px',
          padding: '1.5rem',
          boxShadow: '0 4px 14px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{
            fontSize: '1.2rem',
            fontWeight: '800',
            color: '#111827',
            margin: '0 0 1.25rem',
            borderBottom: '1px solid #f3f4f6',
            paddingBottom: '0.75rem'
          }}>
            {isRTL ? 'ملخص الطلب وطريقة الدفع' : 'Order & Payment'}
          </h2>

          {/* Pricing Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4b5563' }}>
              <span>{isRTL ? 'إجمالي المنتجات:' : 'Subtotal:'}</span>
              <span style={{ fontWeight: '600' }}>OMR {subtotal}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4b5563' }}>
              <span>{isRTL ? 'رسوم التوصيل:' : 'Delivery Fee:'}</span>
              <span style={{ color: '#16a34a', fontWeight: '700' }}>FREE</span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.2rem',
              fontWeight: '900',
              color: '#800020',
              borderTop: '2px dashed #e5e7eb',
              paddingTop: '0.85rem'
            }}>
              <span>{isRTL ? 'المبلغ النهائي:' : 'Total Amount:'}</span>
              <span>OMR {total}</span>
            </div>
          </div>

          {/* PAYMENT METHOD SELECTION (DEBIT CARD & CASH ON DELIVERY ONLY) */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.86rem',
              fontWeight: '800',
              color: '#1f2937',
              marginBottom: '0.75rem'
            }}>
              {isRTL ? 'اختر طريقة الدفع:' : 'Select Payment Method:'}
            </label>

            {/* Option 1: Debit / Credit Card */}
            <div
              onClick={() => setPaymentMethod('DEBIT_CARD')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.85rem 1rem',
                border: paymentMethod === 'DEBIT_CARD' ? '2px solid #800020' : '1px solid #d1d5db',
                borderRadius: '10px',
                backgroundColor: paymentMethod === 'DEBIT_CARD' ? '#fdf8f9' : '#ffffff',
                cursor: 'pointer',
                marginBottom: '0.75rem',
                transition: 'all 0.15s ease'
              }}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="DEBIT_CARD"
                checked={paymentMethod === 'DEBIT_CARD'}
                onChange={() => setPaymentMethod('DEBIT_CARD')}
                style={{ accentColor: '#800020' }}
              />
              <CreditCard size={22} color={paymentMethod === 'DEBIT_CARD' ? '#800020' : '#4b5563'} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#111827' }}>
                  {isRTL ? 'بطاقة بنكية (خصم / ائتمان)' : 'Debit / Credit Card'}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#6b7280' }}>
                  {isRTL ? 'دفع إلكتروني آمن وفوري' : 'Visa, Mastercard, OmanNet'}
                </div>
              </div>
            </div>

            {/* Option 2: Cash on Delivery */}
            <div
              onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.85rem 1rem',
                border: paymentMethod === 'CASH_ON_DELIVERY' ? '2px solid #800020' : '1px solid #d1d5db',
                borderRadius: '10px',
                backgroundColor: paymentMethod === 'CASH_ON_DELIVERY' ? '#fdf8f9' : '#ffffff',
                cursor: 'pointer',
                marginBottom: '1rem',
                transition: 'all 0.15s ease'
              }}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="CASH_ON_DELIVERY"
                checked={paymentMethod === 'CASH_ON_DELIVERY'}
                onChange={() => setPaymentMethod('CASH_ON_DELIVERY')}
                style={{ accentColor: '#800020' }}
              />
              <Banknote size={22} color={paymentMethod === 'CASH_ON_DELIVERY' ? '#800020' : '#4b5563'} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#111827' }}>
                  {isRTL ? 'الدفع نقداً عند الاستلام' : 'Cash on Delivery (COD)'}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#6b7280' }}>
                  {isRTL ? 'ادفع نقداً عند استلام طلبك' : 'Pay in cash upon receiving order'}
                </div>
              </div>
            </div>

            {/* Interactive Card Form when Debit Card selected */}
            {paymentMethod === 'DEBIT_CARD' && (
              <div style={{
                backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                padding: '1rem',
                marginBottom: '1.25rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#800020' }}>
                    {isRTL ? 'بيانات البطاقة والشبكة المصرفية' : 'Card Network & Details'}
                  </span>
                </div>

                {/* Card Network Selector: OmanNet, Visa, Mastercard */}
                <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.85rem' }}>
                  {[
                    { id: 'OMANNET', label: 'OmanNet (خصم مباشر)' },
                    { id: 'VISA', label: 'Visa' },
                    { id: 'MASTERCARD', label: 'Mastercard' }
                  ].map(b => (
                    <button
                      type="button"
                      key={b.id}
                      onClick={() => setCardBrand(b.id)}
                      style={{
                        flex: 1,
                        padding: '0.4rem 0.5rem',
                        fontSize: '0.74rem',
                        fontWeight: '800',
                        borderRadius: '6px',
                        border: '1.5px solid',
                        borderColor: cardBrand === b.id ? '#800020' : '#d1d5db',
                        backgroundColor: cardBrand === b.id ? '#fdf2f4' : '#ffffff',
                        color: cardBrand === b.id ? '#800020' : '#4b5563',
                        cursor: 'pointer'
                      }}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>

                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                    {isRTL ? 'رقم البطاقة البنكية:' : 'Card Number:'}
                  </label>
                  <input
                    type="text"
                    placeholder="0000 0000 0000 0000"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      fontSize: '0.9rem',
                      fontFamily: 'monospace'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                    {isRTL ? 'اسم حامل البطاقة:' : 'Cardholder Name:'}
                  </label>
                  <input
                    type="text"
                    placeholder="Full Name as on Card"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      fontSize: '0.88rem'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                      {isRTL ? 'تاريخ الانتهاء:' : 'Expiry (MM/YY):'}
                    </label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={handleExpiryChange}
                      style={{
                        width: '100%',
                        padding: '0.55rem 0.75rem',
                        borderRadius: '6px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.88rem',
                        fontFamily: 'monospace'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                      CVV:
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      placeholder="•••"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      style={{
                        width: '100%',
                        padding: '0.55rem 0.75rem',
                        borderRadius: '6px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.88rem'
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Delivery Phone when Cash on Delivery selected */}
            {paymentMethod === 'CASH_ON_DELIVERY' && (
              <div style={{
                backgroundColor: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                padding: '1rem',
                marginBottom: '1.25rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#800020' }}>
                    {isRTL ? 'بيانات التسليم والدفع نقداً' : 'Delivery Details (Cash)'}
                  </span>
                </div>

                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                    {isRTL ? 'رقم هاتف التواصل للتسليم:' : 'Contact Phone Number:'}
                  </label>
                  <input
                    type="tel"
                    placeholder="+968 9123 4567"
                    value={deliveryPhone}
                    onChange={(e) => setDeliveryPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      fontSize: '0.88rem'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                    {isRTL ? 'عنوان التسليم / ملاحظات:' : 'Delivery Address / Notes (Optional):'}
                  </label>
                  <input
                    type="text"
                    placeholder={isRTL ? 'المنطقة، الشارع أو الاستلام من المتجر' : 'City, Street or Store Pickup'}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      fontSize: '0.88rem'
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Validation Error Message */}
          {errorMessage && (
            <div style={{
              backgroundColor: '#fee2e2',
              border: '1px solid #f87171',
              color: '#b91c1c',
              padding: '0.65rem 0.85rem',
              borderRadius: '8px',
              fontSize: '0.82rem',
              marginBottom: '1rem'
            }}>
              {errorMessage}
            </div>
          )}

          {/* Checkout Submit Button */}
          <button
            onClick={handleCheckout}
            disabled={isProcessing}
            style={{
              width: '100%',
              padding: '0.9rem',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '800',
              backgroundColor: '#800020',
              color: '#ffffff',
              border: 'none',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: '0 4px 14px rgba(128, 0, 32, 0.25)',
              opacity: isProcessing ? 0.7 : 1
            }}
          >
            {isProcessing ? (
              <span>{isRTL ? 'جارٍ معالجة الطلب...' : 'Processing Order...'}</span>
            ) : isAuthenticated ? (
              <>
                <CreditCard size={18} />
                <span>
                  {paymentMethod === 'DEBIT_CARD'
                    ? (isRTL ? `دفع OMR ${total} بالبطاقة` : `Pay OMR ${total} via Debit Card`)
                    : (isRTL ? `تأكيد الطلب نقداً (OMR ${total})` : `Confirm Order with Cash (OMR ${total})`)}
                </span>
              </>
            ) : (
              <>
                <Lock size={18} />
                <span>{isRTL ? 'تسجيل الدخول لإتمام الشراء' : 'Login to Place Order'}</span>
              </>
            )}
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            marginTop: '1rem',
            color: '#6b7280',
            fontSize: '0.76rem',
            justifyContent: 'center'
          }}>
            <ShieldCheck size={16} color="#16a34a" />
            <span>{isRTL ? 'دفع آمن ومحمي ومعتمد' : 'Secure & Certified Checkout'}</span>
          </div>
        </div>

      </div>

      {/* 3D SECURE / OMANNET GATEWAY VERIFICATION MODAL */}
      {gatewayModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            maxWidth: '460px',
            width: '100%',
            padding: '1.85rem',
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#fef2f2',
              color: '#800020',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem'
            }}>
              <ShieldCheck size={32} />
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: '900', color: '#800020', margin: '0 0 0.35rem' }}>
              {gatewayModal.gatewayName}
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#6b7280', margin: '0 0 1.25rem' }}>
              Verified by Central Bank of Oman (CBO) & 3D Secure 2.0
            </p>

            <div style={{
              backgroundColor: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '10px',
              padding: '1rem',
              textAlign: isRTL ? 'right' : 'left',
              fontSize: '0.84rem',
              marginBottom: '1.25rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ color: '#6b7280' }}>Merchant:</span>
                <strong style={{ color: '#111827' }}>Official School Store</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ color: '#6b7280' }}>Order Reference:</span>
                <strong style={{ color: '#2563eb' }}>#{gatewayModal.orderNumber}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ color: '#6b7280' }}>Transaction ID:</span>
                <span style={{ fontFamily: 'monospace', fontWeight: '700', color: '#800020' }}>{gatewayModal.transactionId}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ color: '#6b7280' }}>Card:</span>
                <strong>{gatewayModal.cardBrand} •••• {gatewayModal.cardLast4}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid #e5e7eb' }}>
                <span style={{ fontWeight: '800', color: '#111827' }}>Total Amount:</span>
                <strong style={{ fontSize: '1.1rem', fontWeight: '900', color: '#800020' }}>
                  OMR {Number(gatewayModal.amount).toFixed(3)}
                </strong>
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem', textAlign: isRTL ? 'right' : 'left' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                Enter OTP / Bank Security Code:
              </label>
              <input
                type="text"
                placeholder="••••••"
                value={gatewayOtp}
                onChange={(e) => setGatewayOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  borderRadius: '7px',
                  border: '1.5px solid #d1d5db',
                  textAlign: 'center',
                  fontSize: '1.1rem',
                  fontWeight: '800',
                  letterSpacing: '4px'
                }}
              />
              <span style={{ fontSize: '0.74rem', color: '#64748b', display: 'block', marginTop: '4px' }}>
                {isRTL ? 'أدخل رمز التحقق البنكي المرسل عبر الرسائل النصية القصيرة' : 'Enter the SMS authentication code sent by your card issuer'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <button
                type="button"
                onClick={handleAuthorizeGatewayPayment}
                disabled={isVerifyingGateway}
                style={{
                  width: '100%',
                  padding: '0.8rem',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#800020',
                  color: '#ffffff',
                  fontWeight: '800',
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(128,0,32,0.25)'
                }}
              >
                {isVerifyingGateway ? 'Verifying Gateway...' : `Authorize & Pay OMR ${Number(gatewayModal.amount).toFixed(3)}`}
              </button>

              <button
                type="button"
                onClick={() => { setGatewayModal(null); setErrorMessage('Payment cancelled by customer.'); }}
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: '#4b5563',
                  fontWeight: '700',
                  fontSize: '0.82rem',
                  cursor: 'pointer'
                }}
              >
                Cancel Transaction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
