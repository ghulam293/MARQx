import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage.js'));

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

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <NotificationProvider>
            <div className="app-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
              {/* Main Header */}
              <Header />

              {/* Router Content */}
              <main style={{ flex: 1 }}>
                <Suspense fallback={<div style={{ padding: '4rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontWeight: 700 }}>Loading MARQ...</div>}>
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
                  <Route path="/coming-soon" element={<ComingSoonPage />} />
                  <Route path="/launch" element={<ComingSoonPage />} />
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
