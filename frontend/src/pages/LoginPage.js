import React, { useState } from 'react';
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
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';

export default function LoginPage() {
  const { login, loginWithGoogle, loading } = useAuth();
  const { isRTL } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [lockState, setLockState] = useState(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Modal for Google / Gmail quick account sign-in
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [gmailInput, setGmailInput] = useState('');
  const [gmailName, setGmailName] = useState('');

  const from = location.state?.from?.pathname || '/';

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

  const handleGoogleSignIn = async () => {
    setError('');
    setIsGoogleLoading(true);
    const res = await loginWithGoogle();
    setIsGoogleLoading(false);

    if (res.success) {
      handleSuccessfulAuth(res.user);
    } else if (res.needsPrompt) {
      // In mobile WebView or if popup is not supported, open the fast Google / Gmail sign-in dialog
      setShowGoogleModal(true);
    } else if (res.message) {
      setError(res.message);
    }
  };

  const handleGoogleModalSubmit = async (e) => {
    e.preventDefault();
    const targetGmail = gmailInput.trim();
    if (!targetGmail || !targetGmail.includes('@')) {
      setError(isRTL ? 'يرجى إدخال عنوان Gmail صالح.' : 'Please enter a valid Gmail address.');
      return;
    }

    setIsGoogleLoading(true);
    setError('');
    const res = await loginWithGoogle({
      email: targetGmail,
      name: gmailName.trim() || targetGmail.split('@')[0],
      photoUrl: null
    });
    setIsGoogleLoading(false);

    if (res.success) {
      setShowGoogleModal(false);
      handleSuccessfulAuth(res.user);
    } else {
      setError(res.message || 'Google Sign-In failed.');
    }
  };

  return (
    <div style={{
      backgroundColor: '#f8fafc',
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
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        boxShadow: '0 10px 30px rgba(128, 0, 32, 0.08)',
        padding: 'clamp(1.5rem, 5vw, 2.5rem) clamp(1.25rem, 5vw, 2rem)',
        border: '1.5px solid #ebdada',
        boxSizing: 'border-box',
        position: 'relative'
      }}>
        
        {/* App Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            width: '54px',
            height: '54px',
            backgroundColor: '#800020',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 0.9rem',
            color: '#ffffff',
            boxShadow: '0 6px 16px rgba(128, 0, 32, 0.25)'
          }}>
            <ShoppingCart size={26} />
          </div>
          <h2 style={{ fontSize: 'clamp(1.4rem, 4vw, 1.65rem)', fontWeight: '900', color: '#111827', margin: '0 0 0.4rem' }}>
            {isRTL ? 'تسجيل الدخول' : 'Sign In'}
          </h2>
          <p style={{ fontSize: '0.86rem', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
            {isRTL ? 'أدخل بريدك الإلكتروني أو سجل الدخول بحساب Google / Gmail' : 'Enter your email or sign in with Google / Gmail'}
          </p>
        </div>

        {/* Location state message if redirected from protected cart */}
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

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.4rem' }}>
              {isRTL ? 'البريد الإلكتروني' : 'Email Address'}
            </label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', [isRTL ? 'right' : 'left']: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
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
                  border: '1.5px solid #cbd5e1',
                  fontSize: '0.95rem',
                  outline: 'none',
                  backgroundColor: '#ffffff',
                  transition: 'border-color 0.15s, box-shadow 0.15s'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.4rem' }}>
              {isRTL ? 'كلمة المرور' : 'Password'}
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', [isRTL ? 'right' : 'left']: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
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
                  border: '1.5px solid #cbd5e1',
                  fontSize: '0.95rem',
                  outline: 'none',
                  backgroundColor: '#ffffff',
                  transition: 'border-color 0.15s, box-shadow 0.15s'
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
                  color: '#94a3b8',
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
              backgroundColor: lockState?.isLocked ? '#9ca3af' : '#800020',
              color: '#ffffff',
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
              boxShadow: lockState?.isLocked ? 'none' : '0 4px 14px rgba(128, 0, 32, 0.25)',
              opacity: loading ? 0.75 : 1,
              transition: 'all 0.15s'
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
          color: '#94a3b8',
          fontSize: '0.82rem',
          fontWeight: '600'
        }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
          <span style={{ padding: '0 0.85rem' }}>{isRTL ? 'أو' : 'OR'}</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
        </div>

        {/* Continue with Google / Gmail Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading || loading}
          style={{
            width: '100%',
            minHeight: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            backgroundColor: '#ffffff',
            border: '1.5px solid #cbd5e1',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            fontSize: '0.92rem',
            fontWeight: '700',
            color: '#1e293b',
            cursor: (isGoogleLoading || loading) ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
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
              : (isRTL ? 'المتابعة بحساب Google أو Gmail' : 'Continue with Google / Gmail')}
          </span>
        </button>

        {/* Quick helper link to enter Gmail directly */}
        <div style={{ textAlign: 'center', marginTop: '0.65rem' }}>
          <button
            type="button"
            onClick={() => setShowGoogleModal(true)}
            style={{
              fontSize: '0.78rem',
              color: '#64748b',
              background: 'none',
              border: 'none',
              textDecoration: 'underline',
              cursor: 'pointer'
            }}
          >
            {isRTL ? 'أو اختر بريد Gmail يدوياً' : 'Or enter your Gmail directly'}
          </button>
        </div>

        {/* Footer Link */}
        <div style={{ marginTop: '1.4rem', textAlign: 'center', fontSize: '0.84rem', color: '#64748b' }}>
          <span>{isRTL ? 'ليس لديك حساب بعد؟ ' : "Don't have an account? "}</span>
          <Link to="/register" style={{ color: '#800020', fontWeight: '800', textDecoration: 'none' }}>
            {isRTL ? 'إنشاء حساب جديد' : 'Register Here'}
          </Link>
        </div>

        {/* Google / Gmail Quick Sign-In Modal */}
        {showGoogleModal && (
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
              maxWidth: '400px',
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '1.75rem 1.5rem',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              position: 'relative'
            }}>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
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

              <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: '#f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.75rem'
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                </div>
                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.2rem', fontWeight: '800', color: '#1e293b' }}>
                  {isRTL ? 'المتابعة بحساب Google / Gmail' : 'Sign In with Google / Gmail'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                  {isRTL ? 'أدخل بريدك الإلكتروني لتسجيل الدخول فوراً وبأمان' : 'Enter your Gmail to sign in instantly and securely'}
                </p>
              </div>

              <form onSubmit={handleGoogleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.35rem' }}>
                    {isRTL ? 'الاسم الكامل (اختياري)' : 'Full Name (Optional)'}
                  </label>
                  <input
                    type="text"
                    placeholder={isRTL ? 'مثال: محمد أحمد' : 'e.g. John Doe'}
                    value={gmailName}
                    onChange={(e) => setGmailName(e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: '44px',
                      boxSizing: 'border-box',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '10px',
                      border: '1.5px solid #cbd5e1',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.35rem' }}>
                    {isRTL ? 'بريد Google / Gmail' : 'Google / Gmail Address'} *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} style={{ position: 'absolute', [isRTL ? 'right' : 'left']: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                      type="email"
                      required
                      placeholder="username@gmail.com"
                      value={gmailInput}
                      onChange={(e) => setGmailInput(e.target.value)}
                      style={{
                        width: '100%',
                        minHeight: '44px',
                        boxSizing: 'border-box',
                        padding: isRTL ? '0.65rem 2.4rem 0.65rem 0.85rem' : '0.65rem 0.85rem 0.65rem 2.4rem',
                        borderRadius: '10px',
                        border: '1.5px solid #cbd5e1',
                        fontSize: '0.9rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowGoogleModal(false)}
                    style={{
                      flex: 1,
                      minHeight: '44px',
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
                    disabled={isGoogleLoading}
                    style={{
                      flex: 2,
                      minHeight: '44px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: '#800020',
                      color: '#ffffff',
                      fontWeight: '800',
                      fontSize: '0.88rem',
                      cursor: isGoogleLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      boxShadow: '0 4px 12px rgba(128, 0, 32, 0.25)',
                      opacity: isGoogleLoading ? 0.75 : 1
                    }}
                  >
                    <span>
                      {isGoogleLoading
                        ? (isRTL ? 'جارٍ تسجيل الدخول...' : 'Signing In...')
                        : (isRTL ? 'متابعة الدخول' : 'Sign In Now')}
                    </span>
                    <ArrowRight size={16} style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }} />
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
