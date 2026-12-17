import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header.js';
import Footer from './components/Footer.js';
import BottomNavBar from './components/BottomNavBar.js';
import HomePage from './pages/HomePage.js';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { CartProvider } from './context/CartContext.js';
import { NotificationProvider } from './context/NotificationContext.js';
import { ThemeProvider } from './context/ThemeContext.js';

// Route-level code splitting for faster mobile initial load
const UniformsPage = lazy(() => import('./pages/UniformsPage.js'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.js'));
const CartPage = lazy(() => import('./pages/CartPage.js'));
const LoginPage = lazy(() => import('./pages/LoginPage.js'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.js'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage.js'));
const MyOrdersPage = lazy(() => import('./pages/MyOrdersPage.js'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage.js'));
const ContactPage = lazy(() => import('./pages/ContactPage.js'));
const DealsPage = lazy(() => import('./pages/DealsPage.js'));

// Route Guard: Protected routes requiring user authentication
function RequireAuth({ children, message = 'Please log in to continue.' }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          message
        }}
        replace
      />
    );
  }

  return children;
}

// Smart Back-Button Handler for Mobile (Android/Capacitor) & Web Browsers
// Ensures pressing Back goes ONLY one step back inside the app instead of exiting directly.
function BackButtonHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const lastBackPressRef = useRef(0);
  const [showExitHint, setShowExitHint] = useState(false);

  // Push a single history guard when on Home ('/') so one Back tap doesn't exit immediately
  useEffect(() => {
    if (location.pathname === '/' && !window.history.state?.marqGuard) {
      window.history.pushState({ ...(window.history.state || {}), marqGuard: true }, '', window.location.href);
    }
  }, [location.pathname]);

  useEffect(() => {
    const triggerExitHint = () => {
      setShowExitHint(true);
      setTimeout(() => setShowExitHint(false), 2000);
    };

    // 1. Browser / Mobile Web Back Button (popstate)
    const handlePopState = () => {
      if (location.pathname === '/') {
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          // Second back press within 2s: allow normal exit
          return;
        }
        lastBackPressRef.current = now;
        window.history.pushState({ marqGuard: true }, '', window.location.href);
        triggerExitHint();
      }
    };

    // 2. Android Hardware / Gesture Back Button (Capacitor / Cordova event)
    const handleAndroidBack = (e) => {
      e.preventDefault();
      if (location.pathname !== '/') {
        navigate(-1);
        return;
      }
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        if (window.Capacitor?.Plugins?.App?.exitApp) {
          window.Capacitor.Plugins.App.exitApp();
        } else if (navigator.app?.exitApp) {
          navigator.app.exitApp();
        }
      } else {
        lastBackPressRef.current = now;
        triggerExitHint();
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('backbutton', handleAndroidBack, false);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('backbutton', handleAndroidBack, false);
    };
  }, [location.pathname, navigate]);

  if (!showExitHint) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: '82px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 99999,
        backgroundColor: '#1C1B1A',
        color: '#F5F5F4',
        border: '1.5px solid var(--accent-amber)',
        padding: '0.6rem 1.15rem',
        borderRadius: '9999px',
        fontSize: '0.82rem',
        fontWeight: '700',
        boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
        whiteSpace: 'nowrap'
      }}
    >
      Press back again to exit MARQX
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <NotificationProvider>
            <BackButtonHandler />
            <div className="app-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
              {/* Main Header */}
              <Header />

              {/* Router Content */}
              <main style={{ flex: 1 }}>
                <Suspense fallback={<div style={{ padding: '4rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontWeight: 700 }}>Loading MARQX...</div>}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/home" element={<Navigate to="/" replace />} />
                  <Route path="/uniforms" element={<UniformsPage />} />
                  <Route path="/shop" element={<UniformsPage />} />
                  <Route path="/product" element={<ProductDetailPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  {/* Protected Routes: Cart, Orders, Tracking strictly require login */}
                  <Route
                    path="/cart"
                    element={
                      <RequireAuth message="Please log in to open your shopping cart.">
                        <CartPage />
                      </RequireAuth>
                    }
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/deals" element={<DealsPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route
                    path="/my-orders"
                    element={
                      <RequireAuth message="Please log in to view your orders.">
                        <MyOrdersPage />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/track-order"
                    element={
                      <RequireAuth message="Please log in to track your orders.">
                        <TrackOrderPage />
                      </RequireAuth>
                    }
                  />
                  <Route path="*" element={<HomePage />} />
                </Routes>
                </Suspense>
              </main>

              {/* Main Footer */}
              <Footer />

              {/* Native Mobile App Bottom Navigation Bar */}
              <BottomNavBar />
            </div>
          </NotificationProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
