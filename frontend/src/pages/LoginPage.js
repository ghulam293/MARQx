import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingCart,
  User,
  Lock,
  ArrowRight,
  ShieldAlert,
  AlertCircle,
  Eye,
  EyeOff,
  Mail,
  X,
  CheckCircle2,
  Settings,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { getGoogleClientId, saveGoogleClientId } from '../services/firebaseConfig.js';

export default function LoginPage() {
  const { login, loginWithGoogle, loginWithGoogleCredential, requestPasswordReset, confirmPasswordReset, loading } = useAuth();
  const { isRTL } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [lockState, setLockState] = useState(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Google Account Chooser & Settings
  const [showAccountChooser, setShowAccountChooser] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [googleClientIdInput, setGoogleClientIdInput] = useState('');
  const [activeGoogleClientId, setActiveGoogleClientId] = useState('');
  const [customGmail, setCustomGmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1 = enter exact email, 2 = enter code + new password
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [devResetCodeHint, setDevResetCodeHint] = useState('');

  const googleBtnContainerRef = useRef(null);
  const from = location.state?.from?.pathname || '/';

  // Load active Google Client ID
  useEffect(() => {
    const savedId = getGoogleClientId();
    if (savedId) {
      setActiveGoogleClientId(savedId);
      setGoogleClientIdInput(savedId);
    }
  }, []);

  // Initialize official Google Identity Services if client ID is set
  useEffect(() => {
    if (!activeGoogleClientId) return;

    function initGsi() {
      if (window.google?.accounts?.id && googleBtnContainerRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: activeGoogleClientId,
            callback: async (response) => {
              if (response && response.credential) {
                setIsGoogleLoading(true);
                const res = await loginWithGoogleCredential(response.credential);
                setIsGoogleLoading(false);
                if (res.success) {
                  handleSuccessfulAuth(res.user);
                } else {
                  setError(res.message || 'Google Sign-In failed.');
                }
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true
          });

          // Render official Google button
          googleBtnContainerRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: 380
          });
        } catch (e) {
          console.warn('Google Identity Services setup note:', e);
        }
      }
    }

    if (window.google?.accounts?.id) {
      initGsi();
    } else {
      const interval = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(interval);
          initGsi();
        }
      }, 300);
      return () => clearInterval(interval);
    }
  }, [activeGoogleClientId]);

  const handleSuccessfulAuth = (user) => {
    if (user && Array.isArray(user.roles) && user.roles.includes('ADMIN')) {
      navigate('/admin', { replace: true });
    } else {
      navigate(from, { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLockState(null);

    const targetEmail = email.trim();
    const targetPassword = password.trim();

    if (!targetEmail || !targetPassword) {
      setError(isRTL ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' : 'Please enter your email and password.');
      return;
    }

    const res = await login(targetEmail, targetPassword);
    if (res.success) {
      handleSuccessfulAuth(res.user);
    } else {
      setError(res.message || (isRTL ? 'فشل تسجيل الدخول.' : 'Login failed.'));
      if (res.isLocked || res.attemptsRemaining !== undefined) {
        setLockState({
          isLocked: res.isLocked,
          attempts: res.attempts,
          attemptsRemaining: res.attemptsRemaining
        });
      }
    }
  };

  // Trigger Direct Google OAuth 2.0 Login (automatically fetches user's Google email & name)
  const handleGoogleClick = async () => {
    setError('');
    setIsGoogleLoading(true);
    const res = await loginWithGoogle();
    setIsGoogleLoading(false);

    if (res.success) {
      handleSuccessfulAuth(res.user);
    } else {
      setError(
        res.notConfigured
          ? (isRTL
            ? 'تسجيل الدخول عبر Google يتطلب إضافة VITE_GOOGLE_CLIENT_ID في إعدادات المشروع.'
            : 'Google Sign-In requires VITE_GOOGLE_CLIENT_ID to be set in your Vercel / .env settings.')
          : (res.message ||
            (isRTL
              ? 'تعذر فتح نافذة تسجيل الدخول عبر Google. يرجى السماح بالنوافذ المنبثقة والمحاولة مرة أخرى.'
              : 'Could not complete Google OAuth 2.0 sign-in. Please allow popups and try again.'))
      );
    }
  };

  const handleOpenForgotPassword = () => {
    setForgotError('');
    setForgotSuccess('');
    setDevResetCodeHint('');
    setForgotStep(1);
    setForgotEmail(email.trim());
    setResetCode('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowForgotModal(true);
  };

  const handleSendResetEmail = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');
    setDevResetCodeHint('');
    setForgotLoading(true);
    const res = await requestPasswordReset(forgotEmail);
    setForgotLoading(false);

    if (res.success) {
      setForgotSuccess(
        isRTL
          ? `تم إرسال رمز إعادة تعيين كلمة المرور إلى ${forgotEmail.trim().toLowerCase()}`
          : res.message
      );
      if (res.devCode) {
        setDevResetCodeHint(res.devCode);
      }
      setForgotStep(2);
    } else {
      setForgotError(res.message || (isRTL ? 'لم يتم العثور على حساب بهذا البريد الإلكتروني.' : 'No account found with this email address.'));
    }
  };

  const handleConfirmResetPassword = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');

    if (newPassword.trim().length < 6) {
      setForgotError(isRTL ? 'يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.' : 'New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setForgotError(isRTL ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.');
      return;
    }

    setForgotLoading(true);
    const res = await confirmPasswordReset(forgotEmail, resetCode, newPassword);
    setForgotLoading(false);

    if (res.success) {
      setEmail(forgotEmail.trim().toLowerCase());
      setPassword('');
      setShowForgotModal(false);
      setError('');
      setLockState(null);
    } else {
      setForgotError(res.message || (isRTL ? 'رمز التحقق غير صحيح أو منتهي الصلاحية.' : 'Invalid or expired verification code.'));
    }
  };

  // Create & Sign In Shop Account with Google credentials
  const handleSelectGoogleAccount = async (account) => {
    setIsGoogleLoading(true);
    setError('');
    setShowAccountChooser(false);

    const res = await loginWithGoogle({
      email: account.email,
      name: account.name || account.email.split('@')[0],
      photoUrl: account.photoUrl || null,
      googleId: account.googleId || ('google_' + Date.now())
    });

    setIsGoogleLoading(false);
    if (res.success) {
      handleSuccessfulAuth(res.user);
    } else {
      setError(res.message || (isRTL ? 'فشل إنشاء أو تسجيل الدخول بحساب Google.' : 'Failed to sign in with Google account.'));
    }
  };

  return (
    <div style={{
      backgroundColor: 'var(--bg-base)',
      minHeight: 'calc(100vh - 120px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'clamp(1rem, 3vw, 2.5rem) 1rem',
      boxSizing: 'border-box',
      width: '100%'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '440px',
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '16px',
        boxShadow: 'var(--card-shadow)',
        padding: 'clamp(1.5rem, 5vw, 2.5rem) clamp(1.25rem, 5vw, 2rem)',
        border: '1.5px solid var(--border-subtle)',
        boxSizing: 'border-box',
        position: 'relative'
      }}>
        
        {/* App Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            width: '54px',
            height: '54px',
            backgroundColor: 'var(--accent-amber)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 0.9rem',
            color: '#1C1B1A',
            boxShadow: '0 6px 16px rgba(217, 119, 6, 0.25)'
          }}>
            <ShoppingCart size={26} />
          </div>
          <h2 style={{ fontSize: 'clamp(1.4rem, 4vw, 1.65rem)', fontWeight: '900', color: 'var(--text-primary)', margin: '0 0 0.4rem' }}>
            {isRTL ? 'تسجيل الدخول' : 'Sign In'}
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>
            {isRTL ? 'سجل دخولك بحساب Google أو أدخل بريدك الإلكتروني' : 'Sign in with your Google account or email'}
          </p>
        </div>

        {/* Location state message */}
        {location.state?.message && !error && !lockState && (
          <div style={{
            backgroundColor: 'var(--accent-amber-subtle)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            marginBottom: '1.25rem',
            color: 'var(--text-primary)',
            fontSize: '0.85rem',
            fontWeight: '600'
          }}>
            <Lock size={18} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
            <span>{location.state.message}</span>
          </div>
        )}

        {/* Security Lockout Alert */}
        {lockState?.isLocked ? (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1.5px solid #ef4444',
            borderRadius: '12px',
            padding: '1.25rem',
            marginBottom: '1.5rem',
            textAlign: 'center'
          }}>
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.75rem'
            }}>
              <ShieldAlert size={26} />
            </div>
            <h4 style={{ margin: '0 0 0.35rem', color: '#991b1b', fontWeight: '800', fontSize: '0.98rem' }}>
              {isRTL ? 'تم حظر الحساب لأسباب أمنية' : 'Account Blocked for Security'}
            </h4>
            <p style={{ margin: 0, color: '#b91c1c', fontSize: '0.85rem', lineHeight: '1.5' }}>
              {isRTL
                ? 'تم قفل هذا الحساب تلقائياً بسبب تسجيل 6 محاولات دخول خاطئة متتالية. يرجى التواصل مع إدارة المتجر لإلغاء القفل.'
                : 'This account has been automatically blocked after 6 consecutive invalid login attempts. Please contact store administration to unblock.'}
            </p>
          </div>
        ) : lockState?.attemptsRemaining !== undefined && lockState.attemptsRemaining > 0 ? (
          <div style={{
            backgroundColor: '#fffbeb',
            border: '1.5px solid #f59e0b',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.65rem'
          }}>
            <AlertCircle size={20} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontWeight: '800', color: '#92400e', fontSize: '0.86rem' }}>
                {isRTL ? `محاولة خاطئة (${lockState.attempts} من 6)` : `Invalid Attempt (${lockState.attempts} of 6)`}
              </div>
              <div style={{ color: '#b45309', fontSize: '0.8rem', marginTop: '2px', lineHeight: '1.4' }}>
                {isRTL
                  ? `متبقي ${lockState.attemptsRemaining} محاولات قبل حظر الحساب نهائياً.`
                  : `Account will be blocked after ${lockState.attemptsRemaining} more failed attempts.`}
              </div>
            </div>
          </div>
        ) : error ? (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fee2e2',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#dc2626',
            fontSize: '0.85rem',
            marginBottom: '1.25rem'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        ) : null}

        {/* Regular Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              {isRTL ? 'البريد الإلكتروني' : 'Email Address'}
            </label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', [isRTL ? 'right' : 'left']: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', pointerEvents: 'none' }} />
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  minHeight: '48px',
                  boxSizing: 'border-box',
                  padding: isRTL ? '0.75rem 2.8rem 0.75rem 1rem' : '0.75rem 1rem 0.75rem 2.8rem',
                  borderRadius: '12px',
                  border: '1.5px solid var(--border-subtle)',
                  fontSize: '0.95rem',
                  outline: 'none',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <label style={{ fontSize: '0.84rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                {isRTL ? 'كلمة المرور' : 'Password'}
              </label>
              <button
                type="button"
                onClick={handleOpenForgotPassword}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'var(--accent-amber)',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {isRTL ? 'نسيت كلمة المرور؟' : 'Forgot Password?'}
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', [isRTL ? 'right' : 'left']: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', pointerEvents: 'none' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  minHeight: '48px',
                  boxSizing: 'border-box',
                  padding: isRTL ? '0.75rem 2.8rem 0.75rem 2.8rem' : '0.75rem 2.8rem 0.75rem 2.8rem',
                  borderRadius: '12px',
                  border: '1.5px solid var(--border-subtle)',
                  fontSize: '0.95rem',
                  outline: 'none',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  [isRTL ? 'left' : 'right']: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || lockState?.isLocked}
            style={{
              marginTop: '0.35rem',
              minHeight: '48px',
              backgroundColor: lockState?.isLocked ? 'var(--text-muted)' : 'var(--accent-amber)',
              color: '#1C1B1A',
              border: 'none',
              padding: '0.85rem',
              borderRadius: '12px',
              fontSize: '0.96rem',
              fontWeight: '800',
              cursor: (loading || lockState?.isLocked) ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: lockState?.isLocked ? 'none' : '0 4px 14px rgba(217, 119, 6, 0.25)',
              opacity: loading ? 0.75 : 1
            }}
          >
            <span>
              {loading
                ? (isRTL ? 'جارٍ التحقق...' : 'Verifying...')
                : lockState?.isLocked
                ? (isRTL ? 'الحساب مقفل' : 'Account Blocked')
                : (isRTL ? 'تسجيل الدخول' : 'Sign In')}
            </span>
            <ArrowRight size={18} style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }} />
          </button>
        </form>

        {/* Divider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          margin: '1.25rem 0',
          color: 'var(--text-secondary)',
          fontSize: '0.82rem',
          fontWeight: '600'
        }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-subtle)' }} />
          <span style={{ padding: '0 0.85rem' }}>{isRTL ? 'أو' : 'OR'}</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-subtle)' }} />
        </div>

        {/* Container for Official Google GIS Button (if active) */}
        <div
          ref={googleBtnContainerRef}
          style={{
            display: activeGoogleClientId ? 'flex' : 'none',
            justifyContent: 'center',
            marginBottom: '0.75rem',
            width: '100%'
          }}
        />

        {/* Universal Google Account Button */}
        <button
          type="button"
          onClick={handleGoogleClick}
          disabled={isGoogleLoading || loading}
          style={{
            width: '100%',
            minHeight: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--border-subtle)',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            fontSize: '0.92rem',
            fontWeight: '700',
            color: 'var(--text-primary)',
            cursor: (isGoogleLoading || loading) ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s',
            boxShadow: 'var(--card-shadow)',
            opacity: (isGoogleLoading || loading) ? 0.75 : 1,
            boxSizing: 'border-box'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>
            {isGoogleLoading
              ? (isRTL ? 'جارٍ الاتصال بـ Google...' : 'Connecting to Google...')
              : (isRTL ? 'المتابعة باستخدام Google' : 'Continue with Google')}
          </span>
        </button>

        {/* Footer Link */}
        <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          <span>{isRTL ? 'ليس لديك حساب بعد؟ ' : "Don't have an account? "}</span>
          <Link to="/register" style={{ color: 'var(--accent-amber)', fontWeight: '800', textDecoration: 'none' }}>
            {isRTL ? 'إنشاء حساب جديد' : 'Register Here'}
          </Link>
        </div>

        {/* ── CREATE SHOP ACCOUNT WITH GOOGLE DIALOG ── */}
        {showAccountChooser && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 9999
          }}>
            <div style={{
              width: '100%',
              maxWidth: '410px',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '20px',
              padding: '1.75rem 1.5rem',
              boxShadow: 'var(--card-shadow)',
              position: 'relative',
              border: '1.5px solid var(--border-subtle)',
              maxHeight: '92vh',
              overflowY: 'auto',
              boxSizing: 'border-box'
            }}>
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowAccountChooser(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  [isRTL ? 'left' : 'right']: '16px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)'
                }}
              >
                <X size={20} />
              </button>

              {/* Google Brand Header */}
              <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-input)',
                  border: '1.5px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.75rem'
                }}>
                  <svg width="28" height="28" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                </div>
                <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {isRTL ? 'إنشاء حساب المتجر عبر Google' : 'Create Shop Account with Google'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {isRTL
                    ? 'أدخل بيانات حسابك في Google لإنشاء حسابك والدخول إلى تطبيق المتجر فوراً'
                    : 'Enter your Google/Gmail details to create your Shop profile and start shopping instantly.'}
                </p>
              </div>

              {/* Direct Account Creation Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (customGmail.trim()) {
                    handleSelectGoogleAccount({
                      name: customName.trim() || customGmail.split('@')[0],
                      email: customGmail.trim()
                    });
                  }
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                    {isRTL ? 'اسمك الكامل' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    placeholder={isRTL ? 'مثال: سالم الحارثي' : 'e.g. Salim Al-Harthy'}
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.95rem',
                      borderRadius: '10px',
                      border: '1.5px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: '0.88rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                    {isRTL ? 'البريد الإلكتروني في Google / Gmail' : 'Google / Gmail Address'} <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="yourname@gmail.com"
                    value={customGmail}
                    onChange={(e) => setCustomGmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.95rem',
                      borderRadius: '10px',
                      border: '1.5px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: '0.88rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {/* Instant Creation Feature Pill */}
                <div style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '10px',
                  backgroundColor: 'var(--accent-sage-subtle)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.76rem',
                  color: 'var(--accent-sage)',
                  fontWeight: '700'
                }}>
                  <span>✔</span>
                  <span>{isRTL ? 'إنشاء فوري لحساب متجرك الخاص • دخول آمن ومباشر' : 'Instant Shop account creation • Safe & verified'}</span>
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.45rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowAccountChooser(false)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-secondary)',
                      fontWeight: '700',
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={isGoogleLoading || !customGmail.trim()}
                    style={{
                      flex: 2,
                      padding: '0.75rem',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: 'var(--accent-amber)',
                      color: '#1C1B1A',
                      fontWeight: '800',
                      fontSize: '0.86rem',
                      cursor: (isGoogleLoading || !customGmail.trim()) ? 'not-allowed' : 'pointer',
                      opacity: (isGoogleLoading || !customGmail.trim()) ? 0.7 : 1,
                      boxShadow: '0 4px 12px rgba(217, 119, 6, 0.3)'
                    }}
                  >
                    {isGoogleLoading
                      ? (isRTL ? 'جارٍ إنشاء الحساب...' : 'Creating Account...')
                      : (isRTL ? 'إنشاء حساب المتجر والدخول' : 'Create Shop Account & Sign In')}
                  </button>
                </div>
              </form>

              {/* Footer Trust */}
              <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {isRTL
                  ? 'تسجيل الدخول مشفر ومحمي وفق معايير أمان المتاجر المعتمدة.'
                  : 'Encrypted & protected with authentic store security standards.'}
              </div>
            </div>
          </div>
        )}
        {/* ── FORGOT PASSWORD / RESET PASSWORD MODAL ── */}
        {showForgotModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 9999
          }}>
            <div style={{
              width: '100%',
              maxWidth: '410px',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '20px',
              padding: '1.75rem 1.5rem',
              boxShadow: 'var(--card-shadow)',
              position: 'relative',
              border: '1.5px solid var(--border-subtle)',
              maxHeight: '92vh',
              overflowY: 'auto',
              boxSizing: 'border-box'
            }}>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close"
                style={{
                  position: 'absolute',
                  top: '16px',
                  [isRTL ? 'left' : 'right']: '16px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)'
                }}
              >
                <X size={20} />
              </button>

              <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--accent-amber-subtle)',
                  border: '1.5px solid var(--accent-amber)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.75rem',
                  color: 'var(--accent-amber)'
                }}>
                  <Mail size={22} />
                </div>
                <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.18rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {forgotStep === 1
                    ? (isRTL ? 'استعادة كلمة المرور' : 'Reset Your Password')
                    : (isRTL ? 'تعيين كلمة مرور جديدة' : 'Enter Code & New Password')}
                </h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {forgotStep === 1
                    ? (isRTL
                      ? 'أدخل بريدك الإلكتروني المسجل بالضبط لإرسال رمز التحقق.'
                      : 'Enter your exact registered email address to receive a reset code.')
                    : (isRTL
                      ? 'أدخل الرمز المرسل إلى بريدك الإلكتروني ثم اختر كلمة مرور جديدة.'
                      : 'Enter the 6-digit code sent to your email and set your new password.')}
                </p>
              </div>

              {forgotError && (
                <div style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fee2e2',
                  borderRadius: '10px',
                  padding: '0.7rem 0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#dc2626',
                  fontSize: '0.82rem',
                  marginBottom: '1rem'
                }}>
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{forgotError}</span>
                </div>
              )}

              {forgotSuccess && (
                <div style={{
                  backgroundColor: 'var(--accent-sage-subtle)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '10px',
                  padding: '0.7rem 0.9rem',
                  color: 'var(--accent-sage)',
                  fontSize: '0.82rem',
                  fontWeight: '700',
                  marginBottom: '1rem'
                }}>
                  <div>{forgotSuccess}</div>
                  {devResetCodeHint && (
                    <div style={{ marginTop: '0.35rem', fontSize: '0.78rem', color: 'var(--accent-amber)' }}>
                      {isRTL ? `رمز التحقق: ${devResetCodeHint}` : `Verification Code: ${devResetCodeHint}`}
                    </div>
                  )}
                </div>
              )}

              {forgotStep === 1 ? (
                <form onSubmit={handleSendResetEmail} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                      {isRTL ? 'البريد الإلكتروني المسجل' : 'Exact Registered Email'} <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.95rem',
                        borderRadius: '10px',
                        border: '1.5px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                        fontSize: '0.88rem',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.65rem' }}>
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(false)}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-secondary)',
                        fontWeight: '700',
                        fontSize: '0.84rem',
                        cursor: 'pointer'
                      }}
                    >
                      {isRTL ? 'إلغاء' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading || !forgotEmail.trim()}
                      style={{
                        flex: 2,
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: 'var(--accent-amber)',
                        color: '#1C1B1A',
                        fontWeight: '800',
                        fontSize: '0.86rem',
                        cursor: (forgotLoading || !forgotEmail.trim()) ? 'not-allowed' : 'pointer',
                        opacity: (forgotLoading || !forgotEmail.trim()) ? 0.7 : 1
                      }}
                    >
                      {forgotLoading
                        ? (isRTL ? 'جارٍ الإرسال...' : 'Sending...')
                        : (isRTL ? 'إرسال رمز التحقق' : 'Send Reset Email')}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleConfirmResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                      {isRTL ? 'رمز التحقق (6 أرقام)' : '6-Digit Verification Code'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="123456"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.95rem',
                        borderRadius: '10px',
                        border: '1.5px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                        fontSize: '0.92rem',
                        fontWeight: '700',
                        letterSpacing: '0.12em',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                      {isRTL ? 'كلمة المرور الجديدة' : 'New Password'}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.95rem',
                        borderRadius: '10px',
                        border: '1.5px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                        fontSize: '0.88rem',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                      {isRTL ? 'تأكيد كلمة المرور الجديدة' : 'Confirm New Password'}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.95rem',
                        borderRadius: '10px',
                        border: '1.5px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                        fontSize: '0.88rem',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => setForgotStep(1)}
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-secondary)',
                        fontWeight: '700',
                        fontSize: '0.84rem',
                        cursor: 'pointer'
                      }}
                    >
                      {isRTL ? 'رجوع' : 'Back'}
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      style={{
                        flex: 2,
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: 'var(--accent-amber)',
                        color: '#1C1B1A',
                        fontWeight: '800',
                        fontSize: '0.86rem',
                        cursor: forgotLoading ? 'not-allowed' : 'pointer',
                        opacity: forgotLoading ? 0.7 : 1
                      }}
                    >
                      {forgotLoading
                        ? (isRTL ? 'جارٍ الحفظ...' : 'Saving...')
                        : (isRTL ? 'حفظ كلمة المرور الجديدة' : 'Save New Password')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
        {/* ── GOOGLE OAUTH 2.0 CLIENT ID SETUP MODAL ── */}
        {showConfigModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 9999
          }}>
            <div style={{
              width: '100%',
              maxWidth: '430px',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '20px',
              padding: '1.75rem 1.5rem',
              boxShadow: 'var(--card-shadow)',
              position: 'relative',
              border: '1.5px solid var(--border-subtle)',
              boxSizing: 'border-box'
            }}>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                aria-label="Close"
                style={{
                  position: 'absolute',
                  top: '16px',
                  [isRTL ? 'left' : 'right']: '16px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)'
                }}
              >
                <X size={20} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
                <Settings size={20} color="var(--accent-amber)" />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {isRTL ? 'إعداد Google OAuth 2.0' : 'Configure Google OAuth 2.0'}
                </h3>
              </div>

              <p style={{ margin: '0 0 1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                {isRTL
                  ? 'أدخل معرف عميل Google OAuth 2.0 (Client ID) لتفعيل تسجيل الدخول المباشر وجلب البريد الإلكتروني تلقائياً من حساب Google.'
                  : 'Paste your Google Cloud OAuth 2.0 Client ID (.apps.googleusercontent.com) once to enable direct Google sign-in and automatic email/profile fetch.'}
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleaned = googleClientIdInput.trim();
                  if (!cleaned) return;
                  saveGoogleClientId(cleaned);
                  setActiveGoogleClientId(cleaned);
                  setShowConfigModal(false);
                  handleGoogleClick();
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
              >
                <input
                  type="text"
                  required
                  placeholder="1234567890-abcdefg.apps.googleusercontent.com"
                  value={googleClientIdInput}
                  onChange={(e) => setGoogleClientIdInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.95rem',
                    borderRadius: '10px',
                    border: '1.5px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    fontSize: '0.84rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{ display: 'flex', gap: '0.65rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowConfigModal(false)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-secondary)',
                      fontWeight: '700',
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={!googleClientIdInput.trim()}
                    style={{
                      flex: 2,
                      padding: '0.75rem',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: 'var(--accent-amber)',
                      color: '#1C1B1A',
                      fontWeight: '800',
                      fontSize: '0.86rem',
                      cursor: !googleClientIdInput.trim() ? 'not-allowed' : 'pointer',
                      opacity: !googleClientIdInput.trim() ? 0.7 : 1
                    }}
                  >
                    {isRTL ? 'حفظ والمتابعة مع Google' : 'Save & Continue with Google'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
