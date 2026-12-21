import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Search,
  Bell,
  User,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  LogOut,
  ShieldAlert,
  Package,
  CheckCircle2,
  Sparkles,
  Layers,
  Truck,
  ArrowRight,
  Info,
  Calendar,
  Tag,
  Home,
  ShoppingBag,
  Grid,
  Heart,
  ChevronRight,
  Globe
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { useCart } from '../context/CartContext.js';
import { useNotification } from '../context/NotificationContext.js';
import { useTheme } from '../context/ThemeContext.js';
import useStoreCategories from '../hooks/useStoreCategories.js';
import useGccCurrency from '../hooks/useGccCurrency.js';
import { GCC_COUNTRIES } from '../services/gccConfig.js';

export default function Header() {
  const { toggleLanguage, t, isRTL } = useLanguage();
  const { categories: storeCategories } = useStoreCategories();
  const { countryCode, changeCountry } = useGccCurrency();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, cartAlert } = useCart();
  const { theme, toggleTheme, isWarmDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const {
    notifications,
    unreadCount,
    permissionState,
    enablePushNotifications,
    markAsRead,
    markAllAsRead,
    clearAllNotifications
  } = useNotification();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categoriesMenuOpen, setCategoriesMenuOpen] = useState(false);
  const [enablingPush, setEnablingPush] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 768);

  const handleEnablePush = async () => {
    setEnablingPush(true);
    try {
      await enablePushNotifications();
    } finally {
      setTimeout(() => setEnablingPush(false), 600);
    }
  };

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const notifRef = useRef(null);
  const mobileNotifModalRef = useRef(null);
  const userMenuRef = useRef(null);
  const categoriesRef = useRef(null);

  const handleNotificationClick = (notif) => {
    markAsRead(notif.id);
    setSelectedNotif(notif);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      // In mobile view, the portal modal is managed by its own backdrop overlay
      if (mobileNotifModalRef.current && mobileNotifModalRef.current.contains(event.target)) {
        return;
      }
      if (!isMobile && notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
        setCategoriesMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobile]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/uniforms?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || (path.includes('?') && `${location.pathname}${location.search}` === path);
  };

  // Store categories (managed by the admin: default multi-product categories + custom ones)
  const allCategoryPoints = storeCategories.map((c) => ({
    id: c.id,
    nameEn: c.nameEn,
    nameAr: c.nameAr,
    link: `/uniforms?category=${c.id}`,
    icon: c.icon,
    badge: c.tagEn
  }));

  return (
    <header className="header-wrapper" style={{ backgroundColor: 'var(--header-bg)', borderBottom: '1px solid var(--border-subtle)', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', transition: 'background-color 0.25s ease, border-color 0.25s ease' }}>
      <div className="header-container" style={{ maxWidth: '1440px', width: '100%', boxSizing: 'border-box', margin: '0 auto', padding: isMobile ? '0.45rem 0.55rem' : '0.6rem 0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: isMobile ? '0.25rem' : '0.5rem' }}>
        
        {/* Left: Hamburger & Clean Shop Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '0.35rem' : '0.75rem', flexShrink: 0 }}>
          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
            style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', padding: isMobile ? '2px' : undefined }}
          >
            {mobileMenuOpen ? <X size={isMobile ? 20 : 24} /> : <Menu size={isMobile ? 20 : 24} />}
          </button>

          <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', gap: isMobile ? '0.28rem' : '0.6rem', flexShrink: 0 }}>
            <span style={{
              width: isMobile ? '32px' : '50px',
              height: isMobile ? '32px' : '50px',
              borderRadius: '50%',
              overflow: 'hidden',
              backgroundColor: '#242321',
              border: '2px solid #D6A044',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 10px rgba(214, 160, 68, 0.3)'
            }}>
              <img
                src="/marq-markhor.jpg"
                alt="MARQX®"
                style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center', transform: 'scale(1.06)' }}
              />
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', lineHeight: 1, flexShrink: 0 }}>
              <img
                src="/marq-wordmark.png"
                alt="MARQX®"
                style={{
                  height: isMobile ? '18px' : '32px',
                  width: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                  backgroundColor: 'transparent'
                }}
              />
              <span style={{
                fontSize: isMobile ? '7.5px' : '11px',
                fontWeight: '800',
                color: '#D6A044',
                letterSpacing: isMobile ? '0.08em' : '0.16em',
                marginTop: '2px',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap'
              }}>
                SMART E-STORE
              </span>
            </span>
          </Link>
        </div>

        {/* Center: Clean, Fluid Navigation (No Overflow on Laptops) */}
        <nav className="header-nav" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexWrap: 'nowrap', minWidth: 0 }}>
          {/* Point 1: Home */}
          <Link
            to="/"
            className={`nav-link ${isActive('/') ? 'active-pill' : ''}`}
          >
            {t('home')}
          </Link>

          {/* Point 2: Categories Dropdown */}
          <div style={{ position: 'relative' }} ref={categoriesRef}>
            <button
              type="button"
              onClick={() => setCategoriesMenuOpen(!categoriesMenuOpen)}
              onMouseEnter={() => setCategoriesMenuOpen(true)}
              className={`nav-link ${(location.search.includes('category') || categoriesMenuOpen) ? 'active-pill' : ''}`}
              style={{
                cursor: 'pointer',
                border: 'none',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                backgroundColor: (location.search.includes('category') || categoriesMenuOpen) ? 'var(--accent-amber)' : 'transparent',
                color: (location.search.includes('category') || categoriesMenuOpen) ? '#1C1B1A' : 'var(--text-primary)'
              }}
            >
              <Layers size={15} color={(location.search.includes('category') || categoriesMenuOpen) ? '#1C1B1A' : 'currentColor'} />
              <span>{isRTL ? 'الفئات والأقسام' : 'Categories'}</span>
              <ChevronDown
                size={14}
                style={{
                  color: (location.search.includes('category') || categoriesMenuOpen) ? '#1C1B1A' : 'currentColor',
                  opacity: 0.85,
                  transform: categoriesMenuOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s'
                }}
              />
            </button>

            {categoriesMenuOpen && (
              <div
                className="dropdown-panel nav-dropdown"
                onMouseLeave={() => setCategoriesMenuOpen(false)}
                style={{
                  minWidth: '340px',
                  maxHeight: '460px',
                  overflowY: 'auto',
                  padding: '0.6rem 0',
                  borderRadius: '16px',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1.5px solid var(--border-subtle)',
                  boxShadow: 'var(--card-shadow)',
                  zIndex: 1000
                }}
              >
                <div className="dropdown-header" style={{ padding: '0.65rem 1rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-surface-elevated)' }}>
                  <span style={{ fontSize: '0.84rem', fontWeight: '800', color: 'var(--accent-amber)' }}>
                    {isRTL ? 'جميع الفئات' : 'All Categories'}
                  </span>
                  <Link
                    to="/uniforms"
                    onClick={() => setCategoriesMenuOpen(false)}
                    style={{ fontSize: '0.74rem', color: 'var(--accent-amber)', fontWeight: '700', textDecoration: 'underline' }}
                  >
                    {isRTL ? 'عرض الكل' : 'View All'}
                  </Link>
                </div>
                <div className="dropdown-body" style={{ padding: '0.4rem 0.5rem' }}>
                  {allCategoryPoints.map((item) => (
                    <Link
                      key={item.id}
                      to={item.link}
                      onClick={() => setCategoriesMenuOpen(false)}
                      className="dropdown-link"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.55rem 0.75rem',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        color: 'var(--text-primary)',
                        transition: 'background-color 0.15s ease'
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                        <span>{item.icon}</span>
                        <span>{isRTL ? item.nameAr : item.nameEn}</span>
                      </span>
                      <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--accent-amber)', backgroundColor: 'var(--accent-amber-subtle)', padding: '0.15rem 0.45rem', borderRadius: '4px' }}>
                        {item.badge}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Point 3: Shop / Catalog */}
          <Link
            to="/uniforms"
            className={`nav-link ${isActive('/uniforms') && !location.search.includes('category') ? 'active-pill' : ''}`}
          >
            {isRTL ? 'المتجر' : 'Shop'}
          </Link>

          {/* Deals Tab (Between Shop and Track Order) */}
          <Link
            to="/deals"
            className={`nav-link ${isActive('/deals') ? 'active-pill' : ''}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.32rem',
              color: isActive('/deals') ? '#1C1B1A' : 'var(--accent-amber)',
              fontWeight: '800',
              whiteSpace: 'nowrap'
            }}
          >
            <Tag size={14} />
            <span>{isRTL ? 'العروض' : 'Deals'}</span>
          </Link>

          {/* Point 4: Public Track Order (Always Visible) */}
          <Link
            to="/track-order"
            className={`nav-link ${isActive('/track-order') ? 'active-pill' : ''}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <Truck size={15} />
            <span>{isRTL ? 'تتبع الطلب' : 'Track Order'}</span>
          </Link>

          {/* Point 5: My Orders (Logged In Users) */}
          {isAuthenticated && (
            <Link
              to="/my-orders"
              className={`nav-link ${isActive('/my-orders') ? 'active-pill' : ''}`}
            >
              {t('myOrders')}
            </Link>
          )}

          {/* Point 6: Admin Dashboard - EXCLUSIVELY SHOWN TO ADMINISTRATORS */}
          {isAdmin && (
            <Link
              to="/admin"
              className={`nav-link ${isActive('/admin') ? 'active-pill' : ''}`}
              style={{
                color: isActive('/admin') ? '#1C1B1A' : 'var(--accent-amber)',
                fontWeight: '800',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              <ShieldAlert size={15} />
              <span>{isRTL ? 'لوحة التحكم' : 'Admin'}</span>
            </Link>
          )}
        </nav>

        {/* Right Controls: Search, Currency, Notifications, Cart, User Login, Language */}
        <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '0.14rem' : '0.45rem', flexShrink: 0, marginLeft: isMobile ? 0 : '0.5rem' }}>

          {/* GCC 6-Country Currency Selector */}
          <select
            aria-label="Select GCC Currency"
            value={countryCode}
            onChange={(e) => changeCountry(e.target.value)}
            style={{
              padding: isMobile ? '0.22rem 0.3rem' : '0.32rem 0.5rem',
              borderRadius: '9999px',
              border: '1.5px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-surface-elevated)',
              color: 'var(--accent-amber)',
              fontSize: isMobile ? '0.68rem' : '0.74rem',
              fontWeight: '800',
              cursor: 'pointer',
              outline: 'none',
              flexShrink: 0
            }}
          >
            {GCC_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                {c.currency}
              </option>
            ))}
          </select>
          
          {/* Search Input Pill */}
          <form onSubmit={handleSearchSubmit} className="search-box-pill hide-mobile" style={{ position: 'relative', width: '140px', maxWidth: '140px', overflow: 'hidden', flexShrink: 0 }}>
            <button
              type="submit"
              title="Search"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', flexShrink: 0 }}
            >
              <Search size={15} className="search-icon-inside" style={{ color: 'var(--text-muted)' }} />
            </button>
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input-pill"
              style={{ width: '100%', minWidth: 0 }}
            />
          </form>

          {/* Notifications Dropdown */}
          <div style={{ position: 'relative' }} ref={notifRef}>
            <button
              className="icon-btn-round"
              title="Notifications"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              style={{ width: isMobile ? '30px' : '36px', height: isMobile ? '30px' : '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', position: 'relative', color: 'var(--text-primary)' }}
            >
              <Bell size={isMobile ? 16 : 18} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-1px',
                  right: '-1px',
                  minWidth: '17px',
                  height: '17px',
                  padding: '0 4px',
                  backgroundColor: 'var(--accent-amber)',
                  color: '#1C1B1A',
                  fontSize: '0.66rem',
                  fontWeight: '800',
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid var(--bg-surface)'
                }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              isMobile ? (
                createPortal(
                  <>
                    <div
                      style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.65)',
                        backdropFilter: 'blur(4px)',
                        WebkitBackdropFilter: 'blur(4px)',
                        zIndex: 99998
                      }}
                      onClick={() => setNotificationsOpen(false)}
                    />
                    <div
                      ref={mobileNotifModalRef}
                      style={{
                        position: 'fixed',
                        top: '58px',
                        left: '12px',
                        right: '12px',
                        maxWidth: '420px',
                        margin: '0 auto',
                        backgroundColor: 'var(--bg-surface)',
                        border: '1.5px solid var(--border-subtle)',
                        borderRadius: '16px',
                        boxShadow: '0 20px 48px rgba(0, 0, 0, 0.55)',
                        zIndex: 99999,
                        overflow: 'hidden',
                        color: 'var(--text-primary)',
                        maxHeight: 'calc(100vh - 80px)',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      {/* Header */}
                      <div style={{
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid var(--border-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: 'var(--bg-surface-elevated)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <Bell size={16} color="var(--accent-amber)" />
                          <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                            {isRTL ? 'إشعارات المتجر' : 'Store Notifications'}
                          </h4>
                          {unreadCount > 0 && (
                            <span style={{ fontSize: '0.7rem', fontWeight: '800', padding: '1px 6px', backgroundColor: 'var(--accent-amber)', color: '#1C1B1A', borderRadius: '10px' }}>
                              {unreadCount}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {unreadCount > 0 && (
                            <button
                              onClick={markAllAsRead}
                              style={{ background: 'none', border: 'none', color: 'var(--accent-amber)', fontSize: '0.74rem', fontWeight: '700', cursor: 'pointer', padding: 0 }}
                            >
                              {isRTL ? 'تعيين الكل كمقروء' : 'Mark all read'}
                            </button>
                          )}
                          <button
                            onClick={() => setNotificationsOpen(false)}
                            aria-label="Close notifications"
                            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '2px', display: 'flex', alignItems: 'center' }}
                          >
                            <X size={17} />
                          </button>
                        </div>
                      </div>

                      {/* Push Notification Activation Banner (if not granted) */}
                      {permissionState !== 'granted' && (
                        <div style={{
                          padding: '0.7rem 1rem',
                          backgroundColor: 'var(--accent-amber-subtle)',
                          borderBottom: '1px solid var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem'
                        }}>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-primary)', fontWeight: '600' }}>
                            {isRTL ? 'تفعيل إشعارات فايربيس المباشرة' : 'Enable live order & push alerts'}
                          </div>
                          <button
                            onClick={handleEnablePush}
                            disabled={enablingPush}
                            style={{
                              padding: '0.35rem 0.75rem',
                              backgroundColor: 'var(--accent-amber)',
                              color: '#1C1B1A',
                              border: 'none',
                              borderRadius: '8px',
                              fontSize: '0.74rem',
                              fontWeight: '800',
                              cursor: enablingPush ? 'wait' : 'pointer',
                              whiteSpace: 'nowrap',
                              opacity: enablingPush ? 0.75 : 1
                            }}
                          >
                            {enablingPush ? (isRTL ? 'جاري التفعيل...' : 'Enabling...') : (isRTL ? 'تفعيل' : 'Turn On')}
                          </button>
                        </div>
                      )}

                      {/* Notifications List */}
                      <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
                        {notifications.length === 0 ? (
                          <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                            {isRTL ? 'لا توجد إشعارات جديدة' : 'No notifications yet'}
                          </div>
                        ) : (
                          notifications.map((notif) => {
                            const isUnread = !notif.isRead;
                            return (
                              <div
                                key={notif.id}
                                onClick={() => handleNotificationClick(notif)}
                                style={{
                                  padding: '0.75rem 1rem',
                                  borderBottom: '1px solid var(--border-subtle)',
                                  display: 'flex',
                                  gap: '0.7rem',
                                  alignItems: 'flex-start',
                                  backgroundColor: isUnread ? 'var(--accent-amber-subtle)' : 'var(--bg-surface)',
                                  cursor: 'pointer',
                                  transition: 'background-color 0.15s ease'
                                }}
                              >
                                <div style={{
                                  width: '30px',
                                  height: '30px',
                                  borderRadius: '50%',
                                  backgroundColor: isUnread ? 'rgba(217, 119, 6, 0.2)' : 'var(--bg-input)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                  marginTop: '2px'
                                }}>
                                  {notif.type === 'ORDER' ? (
                                    <Truck size={15} color="var(--accent-amber)" />
                                  ) : notif.type === 'CATALOG' ? (
                                    <Sparkles size={15} color="var(--accent-amber)" />
                                  ) : notif.type === 'FCM' ? (
                                    <Bell size={15} color="var(--accent-amber)" />
                                  ) : (
                                    <CheckCircle2 size={15} color="var(--accent-sage)" />
                                  )}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <p style={{
                                      fontSize: '0.84rem',
                                      fontWeight: isUnread ? '800' : '600',
                                      color: 'var(--text-primary)',
                                      margin: 0,
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis'
                                    }}>
                                      {isRTL ? (notif.titleAr || notif.titleEn) : notif.titleEn}
                                    </p>
                                    {isUnread && (
                                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--accent-amber)', flexShrink: 0 }} />
                                    )}
                                  </div>
                                  <p style={{
                                    fontSize: '0.76rem',
                                    color: 'var(--text-secondary)',
                                    margin: '2px 0 4px',
                                    lineHeight: '1.4'
                                  }}>
                                    {isRTL ? (notif.messageAr || notif.messageEn) : notif.messageEn}
                                  </p>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '500' }}>
                                    {notif.time || 'Recent'}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Footer */}
                      {notifications.length > 0 && (
                        <div style={{
                          padding: '0.65rem 1rem',
                          borderTop: '1px solid var(--border-subtle)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          backgroundColor: 'var(--bg-surface-elevated)'
                        }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearAllNotifications();
                            }}
                            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.74rem', cursor: 'pointer', padding: 0, fontWeight: '700' }}
                          >
                            {isRTL ? 'مسح الكل' : 'Clear all'}
                          </button>
                          <Link
                            to="/track-order"
                            onClick={() => setNotificationsOpen(false)}
                            style={{ color: 'var(--accent-amber)', fontSize: '0.76rem', fontWeight: '800', textDecoration: 'none' }}
                          >
                            {isRTL ? 'تتبع الشحنات ←' : 'Track Orders →'}
                          </Link>
                        </div>
                      )}
                    </div>
                  </>,
                  document.body
                )
              ) : (
                <div
                  className="dropdown-panel notif-dropdown"
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: isRTL ? 'auto' : 0,
                    left: isRTL ? 0 : 'auto',
                    width: '340px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--card-shadow)',
                    color: 'var(--text-primary)'
                  }}
                >
                  {/* Header */}
                  <div style={{
                    padding: '0.85rem 1rem',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: 'var(--bg-surface-elevated)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Bell size={16} color="var(--accent-amber)" />
                      <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                        {isRTL ? 'إشعارات المتجر' : 'Store Notifications'}
                      </h4>
                      {unreadCount > 0 && (
                        <span style={{ fontSize: '0.7rem', fontWeight: '800', padding: '1px 6px', backgroundColor: 'var(--accent-amber)', color: '#1C1B1A', borderRadius: '10px' }}>
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          style={{ background: 'none', border: 'none', color: 'var(--accent-amber)', fontSize: '0.74rem', fontWeight: '700', cursor: 'pointer', padding: 0 }}
                        >
                          {isRTL ? 'تعيين الكل كمقروء' : 'Mark all read'}
                        </button>
                      )}
                      <button
                        onClick={() => setNotificationsOpen(false)}
                        aria-label="Close notifications"
                        style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '2px', display: 'flex', alignItems: 'center' }}
                      >
                        <X size={17} />
                      </button>
                    </div>
                  </div>

                  {/* Push Notification Activation Banner (if not granted) */}
                  {permissionState !== 'granted' && (
                    <div style={{
                      padding: '0.7rem 1rem',
                      backgroundColor: 'var(--accent-amber-subtle)',
                      borderBottom: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem'
                    }}>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-primary)', fontWeight: '600' }}>
                        {isRTL ? 'تفعيل إشعارات فايربيس المباشرة' : 'Enable live order & push alerts'}
                      </div>
                      <button
                        onClick={handleEnablePush}
                        disabled={enablingPush}
                        style={{
                          padding: '0.35rem 0.75rem',
                          backgroundColor: 'var(--accent-amber)',
                          color: '#1C1B1A',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '0.74rem',
                          fontWeight: '800',
                          cursor: enablingPush ? 'wait' : 'pointer',
                          whiteSpace: 'nowrap',
                          opacity: enablingPush ? 0.75 : 1
                        }}
                      >
                        {enablingPush ? (isRTL ? 'جاري التفعيل...' : 'Enabling...') : (isRTL ? 'تفعيل' : 'Turn On')}
                      </button>
                    </div>
                  )}

                  {/* Notifications List */}
                  <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                        {isRTL ? 'لا توجد إشعارات جديدة' : 'No notifications yet'}
                      </div>
                    ) : (
                      notifications.map((notif) => {
                        const isUnread = !notif.isRead;
                        return (
                          <div
                            key={notif.id}
                            onClick={() => handleNotificationClick(notif)}
                            style={{
                              padding: '0.75rem 1rem',
                              borderBottom: '1px solid var(--border-subtle)',
                              display: 'flex',
                              gap: '0.7rem',
                              alignItems: 'flex-start',
                              backgroundColor: isUnread ? 'var(--accent-amber-subtle)' : 'var(--bg-surface)',
                              cursor: 'pointer',
                              transition: 'background-color 0.15s ease'
                            }}
                          >
                            <div style={{
                              width: '30px',
                              height: '30px',
                              borderRadius: '50%',
                              backgroundColor: isUnread ? 'rgba(217, 119, 6, 0.2)' : 'var(--bg-input)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              marginTop: '2px'
                            }}>
                              {notif.type === 'ORDER' ? (
                                <Truck size={15} color="var(--accent-amber)" />
                              ) : notif.type === 'CATALOG' ? (
                                <Sparkles size={15} color="var(--accent-amber)" />
                              ) : notif.type === 'FCM' ? (
                                <Bell size={15} color="var(--accent-amber)" />
                              ) : (
                                <CheckCircle2 size={15} color="var(--accent-sage)" />
                              )}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <p style={{
                                  fontSize: '0.84rem',
                                  fontWeight: isUnread ? '800' : '600',
                                  color: 'var(--text-primary)',
                                  margin: 0,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis'
                                }}>
                                  {isRTL ? (notif.titleAr || notif.titleEn) : notif.titleEn}
                                </p>
                                {isUnread && (
                                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--accent-amber)', flexShrink: 0 }} />
                                )}
                              </div>
                              <p style={{
                                fontSize: '0.76rem',
                                color: 'var(--text-secondary)',
                                margin: '2px 0 4px',
                                lineHeight: '1.4'
                              }}>
                                {isRTL ? (notif.messageAr || notif.messageEn) : notif.messageEn}
                              </p>
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '500' }}>
                                {notif.time || 'Recent'}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Footer */}
                  {notifications.length > 0 && (
                    <div style={{
                      padding: '0.65rem 1rem',
                      borderTop: '1px solid var(--border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-surface-elevated)'
                    }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearAllNotifications();
                        }}
                        style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.74rem', cursor: 'pointer', padding: 0, fontWeight: '700' }}
                      >
                        {isRTL ? 'مسح الكل' : 'Clear all'}
                      </button>
                      <Link
                        to="/track-order"
                        onClick={() => setNotificationsOpen(false)}
                        style={{ color: 'var(--accent-amber)', fontSize: '0.76rem', fontWeight: '800', textDecoration: 'none' }}
                      >
                        {isRTL ? 'تتبع الشحنات ←' : 'Track Orders →'}
                      </Link>
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          {/* Shopping Cart Pill - Cannot open cart without login */}
          <Link
            to={isAuthenticated ? '/cart' : '/login'}
            state={!isAuthenticated ? { from: { pathname: '/cart' }, message: isRTL ? 'يرجى تسجيل الدخول أولاً للوصول إلى سلة التسوق.' : 'Please log in to open your shopping cart.' } : undefined}
            title={t('cart')}
            style={{
              position: 'relative',
              width: isMobile ? '30px' : '36px',
              height: isMobile ? '30px' : '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-primary)',
              textDecoration: 'none'
            }}
          >
            <ShoppingCart size={isMobile ? 16 : 18} />
            {itemCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                backgroundColor: '#9E2A2B',
                color: '#ffffff',
                fontSize: '0.68rem',
                fontWeight: '800',
                padding: '1px 5px',
                borderRadius: '9999px',
                minWidth: '16px',
                textAlign: 'center'
              }}>
                {itemCount}
              </span>
            )}
          </Link>

          {/* User Account / Login Pill — WHITE-SPACE NOWRAP ENSURES NO 'Lo...' TRUNCATION */}
          <div style={{ position: 'relative' }} ref={userMenuRef}>
            {isAuthenticated ? (
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                aria-expanded={userMenuOpen}
                aria-label="User account menu"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: isMobile ? '0' : '0.35rem',
                  backgroundColor: userMenuOpen ? 'var(--accent-amber-subtle)' : (isAdmin ? 'var(--accent-amber)' : 'var(--bg-surface-elevated)'),
                  color: isAdmin ? '#1C1B1A' : (userMenuOpen ? 'var(--accent-amber)' : 'var(--text-primary)'),
                  border: userMenuOpen ? '1.5px solid var(--accent-amber)' : '1.5px solid var(--border-subtle)',
                  padding: isMobile ? '0' : '0.4rem 0.65rem',
                  width: isMobile ? '32px' : undefined,
                  height: isMobile ? '32px' : undefined,
                  borderRadius: '9999px',
                  fontWeight: '800',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  boxShadow: userMenuOpen ? '0 0 0 2px var(--accent-amber-subtle)' : 'var(--card-shadow)',
                  transition: 'all 0.2s ease'
                }}
              >
                {user?.photoUrl ? (
                  <img
                    src={user.photoUrl}
                    alt={user.fullName || 'User'}
                    referrerPolicy="no-referrer"
                    style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  />
                ) : (
                  <User size={15} color={isAdmin ? '#1C1B1A' : 'var(--accent-amber)'} />
                )}
                <span className="hide-mobile" style={{ maxWidth: '75px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.fullName ? user.fullName.split(' ')[0] : 'Account'}
                </span>
                {!isMobile && (userMenuOpen ? (
                  <ChevronUp size={15} color="var(--accent-amber)" style={{ flexShrink: 0, strokeWidth: 2.5 }} />
                ) : (
                  <ChevronDown size={15} color="var(--text-secondary)" style={{ flexShrink: 0, strokeWidth: 2.5 }} />
                ))}
              </button>
            ) : (
              <Link
                to="/login"
                title={isRTL ? 'تسجيل الدخول' : 'Login'}
                aria-label={isRTL ? 'تسجيل الدخول' : 'Login'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: isMobile ? '0' : '0.4rem',
                  backgroundColor: 'var(--accent-amber)',
                  color: '#1C1B1A',
                  padding: isMobile ? '0' : '0.45rem 0.95rem',
                  width: isMobile ? '30px' : undefined,
                  height: isMobile ? '30px' : undefined,
                  borderRadius: '9999px',
                  fontWeight: '800',
                  fontSize: '0.82rem',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  boxShadow: '0 2px 6px rgba(217, 119, 6, 0.25)'
                }}
              >
                <User size={15} />
                {!isMobile && <span>{isRTL ? 'تسجيل الدخول' : 'Login'}</span>}
              </Link>
            )}

            {userMenuOpen && isAuthenticated && (
              <div
                className="dropdown-panel user-dropdown"
                style={{
                  right: isRTL ? 'auto' : 0,
                  left: isRTL ? 0 : 'auto',
                  minWidth: '260px',
                  maxWidth: '300px',
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: '14px',
                  border: '1.5px solid var(--border-subtle)',
                  boxShadow: 'var(--card-shadow)',
                  overflow: 'hidden',
                  zIndex: 250
                }}
              >
                {/* User Info Header: Vertical column with avatar, warm colors and clean ellipsis */}
                <div style={{
                  padding: '0.85rem 1rem',
                  borderBottom: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.65rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', overflow: 'hidden', flex: 1, minWidth: 0 }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent-amber-subtle)',
                      color: 'var(--accent-amber)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '900',
                      fontSize: '0.9rem',
                      flexShrink: 0
                    }}>
                      {(user.fullName || user.name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: '0.88rem',
                        fontWeight: '800',
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {user.fullName || user.name}
                      </div>
                      <div style={{
                        fontSize: '0.74rem',
                        color: 'var(--text-secondary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginTop: '1px'
                      }}>
                        {user.email}
                      </div>
                    </div>
                  </div>

                  {/* Close Dropdown Button */}
                  <button
                    onClick={() => setUserMenuOpen(false)}
                    aria-label="Close menu"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '6px'
                    }}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="dropdown-body" style={{ padding: '0.45rem', backgroundColor: 'var(--bg-surface)' }}>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="dropdown-link"
                      style={{
                        color: 'var(--accent-amber)',
                        fontWeight: '700',
                        backgroundColor: 'var(--accent-amber-subtle)',
                        marginBottom: '0.25rem',
                        borderRadius: '8px'
                      }}
                    >
                      <ShieldAlert size={16} />
                      <span>{isRTL ? 'لوحة تحكم الإدارة' : 'Admin Dashboard'}</span>
                    </Link>
                  )}
                  <Link
                    to="/track-order"
                    onClick={() => setUserMenuOpen(false)}
                    className="dropdown-link"
                  >
                    <Truck size={16} color="var(--accent-amber)" />
                    <span>{isRTL ? 'تتبع الطلب' : 'Track Order'}</span>
                  </Link>
                  <Link
                    to="/my-orders"
                    onClick={() => setUserMenuOpen(false)}
                    className="dropdown-link"
                  >
                    <Package size={16} color="var(--accent-amber)" />
                    <span>{t('myOrders')}</span>
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setUserMenuOpen(false)}
                    className="dropdown-link"
                  >
                    <ShoppingCart size={16} color="var(--accent-amber)" />
                    <span>{t('cart')} ({itemCount})</span>
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                      navigate('/');
                    }}
                    className="dropdown-link"
                    style={{
                      width: '100%',
                      border: 'none',
                      background: 'none',
                      color: '#ef4444',
                      fontWeight: '700',
                      cursor: 'pointer',
                      marginTop: '0.2rem'
                    }}
                  >
                    <LogOut size={16} />
                    <span>{t('logout')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Eye Comfort Theme Toggle: Warm Dark vs Soft Paper */}
          <button
            onClick={toggleTheme}
            className="btn-theme-toggle"
            title={isWarmDark ? 'Switch to Soft Paper mode' : 'Switch to Warm Dark mode'}
            aria-label="Toggle Eye Comfort Theme"
            style={{
              padding: '0',
              width: isMobile ? '26px' : '34px',
              height: isMobile ? '26px' : '34px',
              borderRadius: '50%',
              border: '1.5px solid var(--border-subtle)',
              fontSize: isMobile ? '0.78rem' : '0.9rem',
              fontWeight: '700',
              color: isWarmDark ? '#D97706' : '#292524',
              backgroundColor: 'var(--bg-surface-elevated)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              flexShrink: 0
            }}
          >
            <span style={{ fontSize: isMobile ? '0.9rem' : '0.95rem', lineHeight: 1 }}>{isWarmDark ? '🌙' : '☀️'}</span>
          </button>

          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="btn-lang-toggle"
            title="Switch Language"
            style={{
              padding: isMobile ? '0' : '0.35rem 0.65rem',
              width: isMobile ? '26px' : 'auto',
              height: isMobile ? '26px' : 'auto',
              borderRadius: isMobile ? '50%' : '16px',
              border: '1px solid var(--border-subtle)',
              fontSize: isMobile ? '0.68rem' : '0.78rem',
              fontWeight: '700',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-surface)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {isMobile ? <Globe size={14} /> : (isRTL ? 'English' : 'عربي')}
          </button>
        </div>
      </div>

      {/* Premium Slide-In MARQX MENU Drawer */}
      {mobileMenuOpen && createPortal(
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            zIndex: 999990,
            display: 'flex',
            justifyContent: isRTL ? 'flex-end' : 'flex-start'
          }}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '85%',
              maxWidth: '360px',
              height: '100dvh',
              backgroundColor: '#161514',
              color: '#F5F5F4',
              borderRight: isRTL ? 'none' : '1px solid rgba(217, 119, 6, 0.25)',
              borderLeft: isRTL ? '1px solid rgba(217, 119, 6, 0.25)' : 'none',
              display: 'flex',
              flexDirection: 'column',
              direction: isRTL ? 'rtl' : 'ltr',
              boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
              overflow: 'hidden'
            }}
          >
            {/* 1. Compact Drawer Header */}
            <div style={{
              padding: '0.9rem 1rem',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  backgroundColor: '#000',
                  border: '1.5px solid #D97706',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <img src="/marq-logo.jpg" alt="MARQX" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </span>
                <span style={{ fontSize: '0.88rem', fontWeight: '900', letterSpacing: '0.12em', color: '#F59E0B' }}>
                  {isRTL ? 'قائمة MARQX' : 'MARQX MENU'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '1px solid rgba(255,255,255,0.12)',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  color: '#F5F5F4',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* 2. Compact Search Bar */}
            <form
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setMobileMenuOpen(false);
              }}
              style={{ padding: '0.75rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}
            >
              <div style={{ position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', [isRTL ? 'right' : 'left']: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#A8A29E' }} />
                <input
                  type="text"
                  placeholder={isRTL ? 'ابحث عن المنتجات والفئات...' : 'Search products and categories...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: isRTL ? '0.55rem 2.2rem 0.55rem 0.75rem' : '0.55rem 0.75rem 0.55rem 2.2rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    backgroundColor: '#23211F',
                    color: '#F5F5F4',
                    fontSize: '0.82rem',
                    outline: 'none'
                  }}
                />
              </div>
            </form>

            {/* 3. Independently Scrollable Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '0.65rem 0.75rem 1.25rem' }}>
              {/* Quick Navigation */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '1rem' }}>
                {[
                  { to: '/', icon: Home, label: isRTL ? 'الرئيسية' : 'Home', active: isActive('/') },
                  { to: '/uniforms', icon: ShoppingBag, label: isRTL ? 'جميع المنتجات' : 'Shop All Products', active: isActive('/uniforms') },
                  { to: '/deals', icon: Tag, label: isRTL ? 'العروض والخصومات' : 'Deals & Offers', active: isActive('/deals') },
                  { to: '/#categories', icon: Grid, label: isRTL ? 'جميع الفئات' : 'All Categories', active: false },
                  { to: '/track-order', icon: Truck, label: isRTL ? 'تتبع الطلب' : 'Track Order', active: isActive('/track-order') },
                  { to: '/uniforms?wishlist=1', icon: Heart, label: isRTL ? 'المفضلة' : 'Wishlist', active: false },
                  { to: isAdmin ? '/admin' : (isAuthenticated ? '/my-orders' : '/login'), icon: User, label: isAdmin ? (isRTL ? 'لوحة التحكم' : 'Admin Dashboard') : (isRTL ? 'حسابي' : 'My Account'), active: isActive('/my-orders') || isActive('/admin') }
                ].map((nav) => {
                  const Icon = nav.icon;
                  return (
                    <Link
                      key={nav.to + nav.label}
                      to={nav.to}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.62rem 0.75rem',
                        borderRadius: '10px',
                        textDecoration: 'none',
                        backgroundColor: nav.active ? 'rgba(217, 119, 6, 0.16)' : 'transparent',
                        border: nav.active ? '1px solid rgba(217, 119, 6, 0.45)' : '1px solid transparent',
                        color: nav.active ? '#F59E0B' : '#F5F5F4',
                        fontSize: '0.86rem',
                        fontWeight: nav.active ? '800' : '600'
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                        <Icon size={17} color={nav.active ? '#F59E0B' : '#D6D3D1'} />
                        <span>{nav.label}</span>
                      </span>
                      <ChevronRight size={15} color="#78716C" style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }} />
                    </Link>
                  );
                })}
              </div>

              {/* SHOP BY CATEGORY */}
              <div style={{
                padding: '0.5rem 0.65rem 0.4rem',
                fontSize: '0.7rem',
                fontWeight: '800',
                color: '#F59E0B',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                borderTop: '1px solid rgba(255,255,255,0.08)'
              }}>
                {isRTL ? 'تسوق حسب الفئة' : 'SHOP BY CATEGORY'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginBottom: '1rem' }}>
                {allCategoryPoints.map((item) => (
                  <Link
                    key={item.id}
                    to={item.link}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.52rem 0.75rem',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      color: '#E7E5E4',
                      fontSize: '0.82rem',
                      fontWeight: '500'
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                      <span style={{ fontSize: '0.95rem', flexShrink: 0 }}>{item.icon}</span>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {isRTL ? item.nameAr : item.nameEn}
                      </span>
                    </span>
                    <ChevronRight size={14} color="#78716C" style={{ flexShrink: 0, transform: isRTL ? 'rotate(180deg)' : 'none' }} />
                  </Link>
                ))}
              </div>

              {/* Compact Settings Section */}
              <div style={{
                padding: '0.6rem 0.65rem 0.35rem',
                fontSize: '0.7rem',
                fontWeight: '800',
                color: '#A8A29E',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                borderTop: '1px solid rgba(255,255,255,0.08)'
              }}>
                {isRTL ? 'الإعدادات' : 'SETTINGS'}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', padding: '0.25rem 0.5rem' }}>
                <button
                  type="button"
                  onClick={toggleTheme}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.65rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    backgroundColor: '#23211F',
                    color: '#F5F5F4',
                    fontSize: '0.76rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  {isWarmDark ? '🌙 Dark' : '☀️ Light'}
                </button>
                <button
                  type="button"
                  onClick={toggleLanguage}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.65rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    backgroundColor: '#23211F',
                    color: '#F5F5F4',
                    fontSize: '0.76rem',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  {isRTL ? 'English' : 'عربي'}
                </button>
              </div>
            </div>

            {/* 4. Drawer Footer */}
            <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#dc2626',
                    color: '#ffffff',
                    fontWeight: '800',
                    fontSize: '0.84rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    cursor: 'pointer'
                  }}
                >
                  <LogOut size={16} />
                  <span>{t('logout')}</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '10px',
                    backgroundColor: '#D97706',
                    color: '#1C1B1A',
                    fontWeight: '800',
                    fontSize: '0.84rem',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    boxSizing: 'border-box'
                  }}
                >
                  <User size={16} />
                  <span>{isRTL ? 'تسجيل الدخول' : 'Login'}</span>
                </Link>
              )}
            </div>
          </aside>
        </div>,
        document.body
      )}

      {/* Private Cart Notification Toast (Only notified when adding to cart, only for this person) */}
      {cartAlert && cartAlert.show && (
        <div style={{
          position: 'fixed',
          top: '75px',
          right: isRTL ? 'auto' : '20px',
          left: isRTL ? '20px' : 'auto',
          zIndex: 9999,
          backgroundColor: '#15803d',
          color: '#ffffff',
          borderRadius: '12px',
          padding: '0.85rem 1.35rem',
          boxShadow: '0 8px 24px rgba(21, 128, 61, 0.28)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          maxWidth: '380px'
        }}>
          <CheckCircle2 size={22} color="#ffffff" style={{ flexShrink: 0 }} />
          <div>
            <p style={{ margin: 0, fontWeight: '800', fontSize: '0.88rem' }}>
              {isRTL ? 'تمت الإضافة إلى سلتك!' : 'Added to Your Cart!'}
            </p>
            <p style={{ margin: '2px 0 0', fontSize: '0.78rem', opacity: 0.95 }}>
              {cartAlert.productName} ({isRTL ? 'المقاس:' : 'Size:'} {cartAlert.size}) × {cartAlert.quantity}
            </p>
          </div>
        </div>
      )}

      {/* Notification Information Modal (Full details view instead of sudden redirect) */}
      {selectedNotif && createPortal(
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.72)',
              backdropFilter: 'blur(5px)',
              WebkitBackdropFilter: 'blur(5px)',
              zIndex: 999998
            }}
            onClick={() => setSelectedNotif(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notif-detail-title"
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 'calc(100% - 32px)',
              maxWidth: '480px',
              maxHeight: '88vh',
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-subtle)',
              borderRadius: '20px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
              zIndex: 999999,
              overflow: 'hidden',
              color: 'var(--text-primary)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Header */}
            <div style={{
              padding: '1rem 1.25rem',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--bg-surface-elevated)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(217, 119, 6, 0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-amber)',
                  flexShrink: 0
                }}>
                  {selectedNotif.type === 'ORDER' ? (
                    <Truck size={18} />
                  ) : selectedNotif.type === 'CATALOG' ? (
                    <Sparkles size={18} />
                  ) : (
                    <Bell size={18} />
                  )}
                </div>
                <div>
                  <h3 id="notif-detail-title" style={{ fontSize: '0.96rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                    {isRTL ? 'معلومات وتفاصيل الإشعار' : 'Notification Information'}
                  </h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    {selectedNotif.time || (isRTL ? 'الآن' : 'Just now')}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedNotif(null)}
                aria-label="Close notification info"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Content Body */}
            <div style={{ padding: '1.25rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Category & Status Badges */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--accent-amber-subtle)',
                  color: 'var(--accent-amber)',
                  border: '1px solid rgba(217, 119, 6, 0.28)'
                }}>
                  {selectedNotif.type === 'ORDER'
                    ? (isRTL ? '📦 تحديث الشحن والتسليم' : '📦 Order Tracking & Delivery')
                    : selectedNotif.type === 'CATALOG'
                    ? (isRTL ? '✨ مستجدات الزي والكتالوج' : '✨ Official Uniform & Catalog Restock')
                    : (isRTL ? '🔔 إشعار وتنبيه متجر' : '🔔 Live Store Notification')}
                </span>

                <span style={{
                  fontSize: '0.72rem',
                  color: 'var(--accent-sage)',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <CheckCircle2 size={14} /> {isRTL ? 'تمت القراءة' : 'Delivered & Read'}
                </span>
              </div>

              {/* Title Section */}
              <div style={{
                backgroundColor: 'var(--bg-surface-elevated)',
                padding: '0.9rem 1rem',
                borderRadius: '14px',
                border: '1.5px solid var(--border-subtle)'
              }}>
                <h4 style={{ fontSize: '0.98rem', fontWeight: '800', margin: '0 0 0.35rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                  {isRTL ? (selectedNotif.titleAr || selectedNotif.titleEn) : (selectedNotif.titleEn || selectedNotif.titleAr)}
                </h4>
                {selectedNotif.titleEn && selectedNotif.titleAr && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                    {isRTL ? selectedNotif.titleEn : selectedNotif.titleAr}
                  </p>
                )}
              </div>

              {/* Full Message Section */}
              <div style={{
                backgroundColor: 'var(--bg-input)',
                padding: '1.1rem 1.15rem',
                borderRadius: '14px',
                border: '1px solid var(--border-subtle)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', color: 'var(--accent-amber)', fontSize: '0.76rem', fontWeight: '800', textTransform: 'uppercase' }}>
                  <Info size={14} />
                  <span>{isRTL ? 'نص وتفاصيل الرسالة' : 'Full Message Details'}</span>
                </div>
                <p style={{
                  fontSize: '0.88rem',
                  lineHeight: '1.65',
                  color: 'var(--text-primary)',
                  margin: '0 0 0.65rem',
                  whiteSpace: 'pre-line'
                }}>
                  {isRTL ? (selectedNotif.messageAr || selectedNotif.messageEn) : (selectedNotif.messageEn || selectedNotif.messageAr)}
                </p>

                {selectedNotif.messageEn && selectedNotif.messageAr && (
                  <div style={{
                    paddingTop: '0.65rem',
                    marginTop: '0.65rem',
                    borderTop: '1px dashed var(--border-subtle)',
                    fontSize: '0.8rem',
                    lineHeight: '1.6',
                    color: 'var(--text-secondary)'
                  }}>
                    {isRTL ? selectedNotif.messageEn : selectedNotif.messageAr}
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div style={{
              padding: '0.9rem 1.25rem',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              backgroundColor: 'var(--bg-surface-elevated)'
            }}>
              <button
                type="button"
                onClick={() => setSelectedNotif(null)}
                style={{
                  padding: '0.55rem 1.1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  fontSize: '0.84rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {isRTL ? 'إغلاق' : 'Close'}
              </button>

              {(selectedNotif.url || selectedNotif.type === 'ORDER' || selectedNotif.type === 'CATALOG') && (
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedNotif.url || (selectedNotif.type === 'ORDER' ? '/track-order' : selectedNotif.type === 'CATALOG' ? '/uniforms' : '/track-order');
                    setSelectedNotif(null);
                    setNotificationsOpen(false);
                    navigate(target);
                  }}
                  style={{
                    padding: '0.55rem 1.2rem',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: 'var(--accent-amber)',
                    color: '#1C1B1A',
                    fontSize: '0.84rem',
                    fontWeight: '800',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem'
                  }}
                >
                  <span>
                    {selectedNotif.type === 'ORDER'
                      ? (isRTL ? 'تتبع الطلب الآن' : 'Track Order Page')
                      : selectedNotif.type === 'CATALOG'
                      ? (isRTL ? 'تصفح المتجر' : 'Browse Catalog')
                      : (isRTL ? 'فتح الصفحة' : 'Open Page')}
                  </span>
                  <ArrowRight size={15} style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }} />
                </button>
              )}
            </div>
          </div>
        </>,
        document.body
      )}
    </header>
  );
}
