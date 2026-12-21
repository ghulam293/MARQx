import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Mail, Phone, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';

export default function RegisterPage() {
  const { isRTL } = useLanguage();
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [phoneCode, setPhoneCode] = useState('+968');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    const res = await register(formData);
    if (res.success) {
      navigate('/uniforms');
    } else {
      setError(res.message || 'Registration failed. Please check your details.');
    }
  };

  return (
    <div style={{
      backgroundColor: 'var(--bg-base)',
      minHeight: 'calc(100vh - 120px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2.5rem 1rem'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '520px',
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '16px',
        boxShadow: 'var(--card-shadow)',
        padding: '2.5rem',
        border: '1.5px solid var(--border-subtle)',
        color: 'var(--text-primary)'
      }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            backgroundColor: 'var(--accent-amber)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 0.75rem',
            color: '#1C1B1A'
          }}>
            <ShoppingCart size={24} />
          </div>
          <h2 style={{ fontSize: '1.65rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
            {isRTL ? 'المتجر' : 'Shop'}
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
            {isRTL ? 'إنشاء حساب جديد للتسوق' : 'Create an Account to Shop & Order'}
          </p>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'rgba(220, 38, 38, 0.15)',
            border: '1px solid rgba(220, 38, 38, 0.35)',
            color: '#ef4444',
            padding: '0.75rem',
            borderRadius: '8px',
            fontSize: '0.82rem',
            marginBottom: '1.25rem'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Customer Full Name */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              {isRTL ? 'الاسم الكامل *' : 'Full Name *'}
            </label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Salim Al-Shanfari"
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem 0.65rem 2.4rem',
                  border: '1.5px solid var(--border-subtle)',
                  borderRadius: '8px',
                  fontSize: '0.88rem',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                {isRTL ? 'البريد الإلكتروني *' : 'Email Address *'}
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="customer@example.com"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem 0.65rem 2.4rem',
                    border: '1.5px solid var(--border-subtle)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                {isRTL ? 'رقم الهاتف (عُمان / السعودية / الإمارات) *' : 'Phone Number (Oman / Saudi / UAE) *'}
              </label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <select
                  aria-label="Country Code"
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value)}
                  style={{
                    padding: '0.65rem 0.45rem',
                    border: '1.5px solid var(--border-subtle)',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--accent-amber)',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  <option value="+968">OM +968</option>
                  <option value="+966">SA +966</option>
                  <option value="+971">AE +971</option>
                </select>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Phone size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="tel"
                    name="phoneNumber"
                    required
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder={phoneCode === '+966' ? '5X XXX XXXX' : phoneCode === '+971' ? '5X XXX XXXX' : '91234567'}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '0.65rem 0.85rem 0.65rem 2.25rem',
                      border: '1.5px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                {isRTL ? 'كلمة المرور (8 أحرف على الأقل) *' : 'Password (min 8 chars) *'}
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem 0.65rem 2.4rem',
                    border: '1.5px solid var(--border-subtle)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                {isRTL ? 'تأكيد كلمة المرور *' : 'Confirm Password *'}
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem 0.65rem 2.4rem',
                    border: '1.5px solid var(--border-subtle)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.8rem',
              borderRadius: '9999px',
              fontSize: '0.95rem',
              fontWeight: '800',
              marginTop: '0.5rem',
              backgroundColor: 'var(--accent-amber)',
              color: '#1C1B1A',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)'
            }}
          >
            <span>{loading ? (isRTL ? 'جارٍ إنشاء الحساب...' : 'Registering Account...') : (isRTL ? 'إنشاء حساب' : 'Create Account')}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '1.5rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid var(--border-subtle)',
          fontSize: '0.84rem',
          color: 'var(--text-secondary)'
        }}>
          <span>{isRTL ? 'لديك حساب بالفعل؟ ' : 'Already registered? '}</span>
          <Link to="/login" style={{ color: 'var(--accent-amber)', fontWeight: '700', textDecoration: 'none' }}>
            {isRTL ? 'سجل الدخول هنا' : 'Sign In Here'}
          </Link>
        </div>

      </div>
    </div>
  );
}
