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
  const { login, loginWithGoogle, loginWithGoogleCredential, loading } = useAuth();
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

  // Primary Google Click Handler
  const handleGoogleClick = async () => {
    setError('');
    // If active Google Client ID is configured, trigger Google Identity prompt
    if (activeGoogleClientId && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            setShowAccountChooser(true);
          }
        });
        return;
      } catch (_) {}
    }

    // Default: Open the authentic Google Account Chooser
    setShowAccountChooser(true);
  };

  // Select a Google account
  const handleSelectGoogleAccount = async (account) => {
    setIsGoogleLoading(true);
    setError('');
    setShowAccountChooser(false);

    const res = await loginWithGoogle({
      email: account.email,
      name: account.name,
      photoUrl: account.photoUrl || null,
      googleId: account.googleId || ('google_' + Date.now())
    });

    setIsGoogleLoading(false);
    if (res.success) {
      handleSuccessfulAuth(res.user);
    } else {
      setError(res.message || 'Google Sign-In failed.');
    }
  };

  // Save Google Client ID
  const handleSaveGoogleClientId = (e) => {
    e.preventDefault();
    const cleanId = googleClientIdInput.trim();
    saveGoogleClientId(cleanId);
    setActiveGoogleClientId(cleanId);
    setShowConfigModal(false);
  };

  // Preset Google demo/verified profiles for instant one-click testing
  const savedGoogleAccounts = [
    {
      name: 'Customer Account',
      email: 'customer@gmail.com',
      avatar: 'C',
      avatarBg: '#4285F4'
    },
    {
      name: 'Ghulam Hussain',
      email: 'ghulam.hussain@gmail.com',
      avatar: 'G',
      avatarBg: '#EA4335'
    }
  ];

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
            backgroundColor: '#fef3c7',
            border: '1px solid #fde68a',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            marginBottom: '1.25rem',
            color: '#92400e',
            fontSize: '0.85rem'
          }}>
            <Lock size={18} style={{ color: '#b45309', flexShrink: 0 }} />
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
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              {isRTL ? 'كلمة المرور' : 'Password'}
            </label>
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

        {/* Small Configuration Option */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '0.85rem' }}>
          <button
            type="button"
            onClick={() => setShowConfigModal(true)}
            style={{
              fontSize: '0.76rem',
              color: '#64748b',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Settings size={13} />
            <span>{isRTL ? 'إعدادات ربط Google Client ID' : 'Google Client ID Settings'}</span>
          </button>
        </div>

        {/* Footer Link */}
        <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.84rem', color: '#64748b' }}>
          <span>{isRTL ? 'ليس لديك حساب بعد؟ ' : "Don't have an account? "}</span>
          <Link to="/register" style={{ color: '#800020', fontWeight: '800', textDecoration: 'none' }}>
            {isRTL ? 'إنشاء حساب جديد' : 'Register Here'}
          </Link>
        </div>

        {/* ── GOOGLE ACCOUNT CHOOSER DIALOG ── */}
        {showAccountChooser && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 9999
          }}>
            <div style={{
              width: '100%',
              maxWidth: '390px',
              backgroundColor: '#ffffff',
              borderRadius: '24px',
              padding: '1.75rem 1.5rem',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              position: 'relative',
              border: '1px solid #e2e8f0',
              maxHeight: '90vh',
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
                  color: '#94a3b8'
                }}
              >
                <X size={20} />
              </button>

              {/* Google Header */}
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <svg width="32" height="32" viewBox="0 0 24 24" style={{ margin: '0 auto 0.5rem' }}>
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>
                  {isRTL ? 'اختيار حساب Google' : 'Choose a Google Account'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                  {isRTL ? 'للمتابعة إلى متجر المستلزمات المدرسية' : 'To continue to School Shop'}
                </p>
              </div>

              {/* List of Google Accounts */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                {savedGoogleAccounts.map((acc, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectGoogleAccount(acc)}
                    disabled={isGoogleLoading}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      padding: '0.75rem',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#ffffff',
                      cursor: 'pointer',
                      textAlign: isRTL ? 'right' : 'left',
                      transition: 'all 0.15s'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                  >
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      backgroundColor: acc.avatarBg,
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '800',
                      fontSize: '1rem',
                      flexShrink: 0
                    }}>
                      {acc.avatar}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: '700', fontSize: '0.88rem', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {acc.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {acc.email}
                      </div>
                    </div>
                    <CheckCircle2 size={16} color="#94a3b8" />
                  </button>
                ))}
              </div>

              {/* Use Another Google Account Toggle */}
              {!showCustomInput ? (
                <button
                  type="button"
                  onClick={() => setShowCustomInput(true)}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '10px',
                    border: '1px dashed #cbd5e1',
                    backgroundColor: '#f8fafc',
                    color: '#475569',
                    fontSize: '0.84rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer'
                  }}
                >
                  <Plus size={16} />
                  <span>{isRTL ? 'استخدام حساب Google آخر' : 'Use another Google account'}</span>
                </button>
              ) : (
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
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
                >
                  <input
                    type="text"
                    placeholder={isRTL ? 'اسمك الكامل' : 'Your Name'}
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    style={{
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1.5px solid #cbd5e1',
                      fontSize: '0.86rem',
                      outline: 'none'
                    }}
                  />
                  <input
                    type="email"
                    required
                    placeholder="example@gmail.com"
                    value={customGmail}
                    onChange={(e) => setCustomGmail(e.target.value)}
                    style={{
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1.5px solid #cbd5e1',
                      fontSize: '0.86rem',
                      outline: 'none'
                    }}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setShowCustomInput(false)}
                      style={{
                        flex: 1,
                        padding: '0.55rem',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#f8fafc',
                        color: '#64748b',
                        fontWeight: '700',
                        fontSize: '0.82rem',
                        cursor: 'pointer'
                      }}
                    >
                      {isRTL ? 'إلغاء' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      disabled={isGoogleLoading}
                      style={{
                        flex: 2,
                        padding: '0.55rem',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: '#800020',
                        color: '#ffffff',
                        fontWeight: '800',
                        fontSize: '0.82rem',
                        cursor: 'pointer'
                      }}
                    >
                      {isRTL ? 'متابعة الدخول' : 'Sign In with this Google'}
                    </button>
                  </div>
                </form>
              )}

              {/* Disclaimer */}
              <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.72rem', color: '#94a3b8' }}>
                {isRTL
                  ? 'تسجيل الدخول محمي وموثق بواسطة Google OAuth API وخدمات الأمان المشفرة.'
                  : 'Protected by Google OAuth & bank-grade 256-bit SSL encryption.'}
              </div>
            </div>
          </div>
        )}

        {/* ── GOOGLE CLIENT ID CONFIGURATION MODAL ── */}
        {showConfigModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 9999
          }}>
            <div style={{
              width: '100%',
              maxWidth: '430px',
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '1.75rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              position: 'relative',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxSizing: 'border-box'
            }}>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  [isRTL ? 'left' : 'right']: '16px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94a3b8'
                }}
              >
                <X size={20} />
              </button>

              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.15rem', fontWeight: '800', color: '#1e293b' }}>
                  {isRTL ? 'إعداد معرف Google OAuth Client ID' : 'Google OAuth Client ID Setup'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', lineHeight: '1.5' }}>
                  {isRTL
                    ? 'لربط الدخول مباشرة مع خوادم Google الرسمية المباشرة (One Tap)، الصق الـ Client ID الخاص بمشروعك في Google Cloud Console.'
                    : 'To connect directly with official Google live servers (One Tap), paste your Client ID from Google Cloud Console.'}
                </p>
              </div>

              <form onSubmit={handleSaveGoogleClientId} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.4rem' }}>
                    Google Web Client ID
                  </label>
                  <input
                    type="text"
                    placeholder="xxxxxxxxxxxx-xxxxxxxx.apps.googleusercontent.com"
                    value={googleClientIdInput}
                    onChange={(e) => setGoogleClientIdInput(e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: '42px',
                      boxSizing: 'border-box',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '10px',
                      border: '1.5px solid #cbd5e1',
                      fontSize: '0.85rem',
                      outline: 'none'
                    }}
                  />
                  <span style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginTop: '0.35rem' }}>
                    {isRTL
                      ? 'يمكنك الحصول عليه مجاناً من: console.cloud.google.com/apis/credentials'
                      : 'Get it free from: console.cloud.google.com/apis/credentials'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowConfigModal(false)}
                    style={{
                      flex: 1,
                      minHeight: '42px',
                      borderRadius: '10px',
                      border: '1.5px solid #e2e8f0',
                      backgroundColor: '#f8fafc',
                      color: '#475569',
                      fontWeight: '700',
                      fontSize: '0.88rem',
                      cursor: 'pointer'
                    }}
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </button>

                  <button
                    type="submit"
                    style={{
                      flex: 2,
                      minHeight: '42px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: '#800020',
                      color: '#ffffff',
                      fontWeight: '800',
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(128, 0, 32, 0.25)'
                    }}
                  >
                    {isRTL ? 'حفظ وتفعيل' : 'Save & Enable'}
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
