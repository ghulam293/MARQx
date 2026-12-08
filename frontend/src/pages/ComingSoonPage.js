import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Bell, CheckCircle2, Globe2, ArrowRight, Mail, ShieldCheck, Truck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import { useTheme } from '../context/ThemeContext.js';
import { GCC_COUNTRIES } from '../services/gccConfig.js';

export default function ComingSoonPage() {
  const { isRTL } = useLanguage();
  const { isWarmDark } = useTheme();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Target launch countdown (30 days from first visit, persisted in localStorage)
  const [timeLeft, setTimeLeft] = useState({ days: 30, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const STORAGE_KEY = 'marq_launch_target';
    let target = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
    if (!target || target < Date.now()) {
      target = Date.now() + 30 * 24 * 60 * 60 * 1000;
      localStorage.setItem(STORAGE_KEY, String(target));
    }

    const updateTimer = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem('marq_waitlist_emails') || '[]');
      if (!existing.includes(email.trim())) {
        existing.push(email.trim());
        localStorage.setItem('marq_waitlist_emails', JSON.stringify(existing));
      }
    } catch {
      // ignore storage errors
    }
    setSubmitted(true);
    setEmail('');
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 140px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1.25rem 4rem',
        background: isWarmDark
          ? 'radial-gradient(circle at top, rgba(217, 119, 6, 0.16) 0%, var(--bg-canvas) 60%)'
          : 'radial-gradient(circle at top, rgba(217, 119, 6, 0.12) 0%, var(--bg-canvas) 60%)',
        direction: isRTL ? 'rtl' : 'ltr'
      }}
    >
      <div
        style={{
          maxWidth: '760px',
          width: '100%',
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid var(--border-subtle)',
          borderRadius: '24px',
          padding: 'clamp(1.75rem, 5vw, 3.25rem)',
          textAlign: 'center',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.18)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Top Accent Line */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'linear-gradient(90deg, transparent, var(--accent-amber), transparent)'
          }}
        />

        {/* MARQ Luxury Circular Medallion */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <span
            style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              overflow: 'hidden',
              backgroundColor: '#141312',
              border: '2.5px solid var(--accent-amber)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 28px rgba(217, 119, 6, 0.35)'
            }}
          >
            <img
              src="/marq-logo.jpg"
              alt="MARQ"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 10%', transform: 'scale(1.6)' }}
            />
          </span>
          <div>
            <div
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 'clamp(1.75rem, 4vw, 2.4rem)',
                fontWeight: '800',
                letterSpacing: '0.2em',
                color: isWarmDark ? 'var(--accent-amber)' : 'var(--text-primary)',
                lineHeight: 1.1
              }}
            >
              MARQ
            </div>
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: '800',
                letterSpacing: '0.28em',
                color: 'var(--accent-amber)',
                textTransform: 'uppercase',
                marginTop: '4px'
              }}
            >
              GCC OFFICIAL STORE
            </div>
          </div>
        </div>

        {/* Status Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.4rem 1rem',
            borderRadius: '9999px',
            backgroundColor: 'var(--accent-amber-subtle)',
            border: '1px solid rgba(217, 119, 6, 0.35)',
            color: 'var(--accent-amber)',
            fontSize: '0.78rem',
            fontWeight: '800',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: '1.25rem'
          }}
        >
          <Sparkles size={14} />
          <span>{isRTL ? 'الإطلاق الرسمي قريباً في دول الخليج' : 'Grand Launch Coming Soon Across the GCC'}</span>
        </div>

        {/* Headline & Subtitle */}
        <h1
          style={{
            fontSize: 'clamp(1.6rem, 4vw, 2.35rem)',
            fontWeight: '900',
            color: 'var(--text-primary)',
            margin: '0 0 0.85rem',
            lineHeight: 1.2
          }}
        >
          {isRTL ? 'تجربة تسوق فاخرة وموحدة لدول مجلس التعاون' : 'A Elevated Shopping Experience for the GCC'}
        </h1>
        <p
          style={{
            fontSize: 'clamp(0.92rem, 2.2vw, 1.05rem)',
            color: 'var(--text-secondary)',
            maxWidth: '580px',
            margin: '0 auto 2rem',
            lineHeight: 1.65
          }}
        >
          {isRTL
            ? 'نضع اللمسات الأخيرة على متجر MARQ الرسمي مع دعم 6 عملات خليجية، توصيل سريع، ودفع آمن بالبطاقة أو عند الاستلام.'
            : 'We are putting the final touches on the official MARQ GCC Store — featuring curated apparel, footwear, electronics, and daily essentials with 6 GCC currencies, fast delivery, and secure checkout.'}
        </p>

        {/* Live Countdown */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '0.75rem',
            maxWidth: '460px',
            margin: '0 auto 2rem'
          }}
        >
          {[
            { label: isRTL ? 'يوم' : 'Days', value: timeLeft.days },
            { label: isRTL ? 'ساعة' : 'Hours', value: timeLeft.hours },
            { label: isRTL ? 'دقيقة' : 'Minutes', value: timeLeft.minutes },
            { label: isRTL ? 'ثانية' : 'Seconds', value: timeLeft.seconds }
          ].map((item) => (
            <div
              key={item.label}
              style={{
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '14px',
                padding: '0.85rem 0.5rem'
              }}
            >
              <div style={{ fontSize: 'clamp(1.35rem, 3.5vw, 1.85rem)', fontWeight: '900', color: 'var(--accent-amber)', lineHeight: 1 }}>
                {String(item.value).padStart(2, '0')}
              </div>
              <div style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', marginTop: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Notify Me Waitlist Form */}
        {submitted ? (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.9rem 1.4rem',
              borderRadius: '14px',
              backgroundColor: 'rgba(22, 163, 74, 0.14)',
              border: '1px solid rgba(22, 163, 74, 0.4)',
              color: '#22c55e',
              fontWeight: '700',
              fontSize: '0.92rem',
              marginBottom: '2rem'
            }}
          >
            <CheckCircle2 size={20} />
            <span>{isRTL ? 'تم تسجيل بريدك بنجاح! سنبلغك فور الإطلاق.' : "You're on the VIP launch list! We'll notify you as soon as we open."}</span>
          </div>
        ) : (
          <form
            onSubmit={handleNotifySubmit}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.65rem',
              justifyContent: 'center',
              maxWidth: '500px',
              margin: '0 auto 2rem'
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 240px' }}>
              <Mail
                size={16}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: isRTL ? undefined : '14px',
                  right: isRTL ? '14px' : undefined,
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isRTL ? 'أدخل بريدك الإلكتروني للتنبيه...' : 'Enter your email for launch alert...'}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: isRTL ? '0.85rem 2.5rem 0.85rem 1rem' : '0.85rem 1rem 0.85rem 2.5rem',
                  borderRadius: '12px',
                  border: '1.5px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  outline: 'none'
                }}
              />
            </div>
            <button
              type="submit"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                padding: '0.85rem 1.4rem',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: 'var(--accent-amber)',
                color: '#1C1B1A',
                fontWeight: '800',
                fontSize: '0.9rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(217, 119, 6, 0.35)'
              }}
            >
              <Bell size={16} />
              <span>{isRTL ? 'أبلغني' : 'Notify Me'}</span>
            </button>
          </form>
        )}

        {/* GCC 6-Country Strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.5rem',
            marginBottom: '2rem'
          }}
        >
          {GCC_COUNTRIES.map((c) => (
            <span
              key={c.code}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.35rem 0.7rem',
                borderRadius: '9999px',
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: 'var(--text-secondary)'
              }}
            >
              <Globe2 size={12} color="var(--accent-amber)" />
              <span>{c.name} ({c.currency})</span>
            </span>
          ))}
        </div>

        {/* Highlights + Action Links */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1.25rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            color: 'var(--text-muted)'
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Truck size={15} color="var(--accent-amber)" /> GCC Express Shipping
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldCheck size={15} color="var(--accent-amber)" /> Secure Card & COD
          </span>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              color: 'var(--accent-amber)',
              fontWeight: '800',
              textDecoration: 'none'
            }}
          >
            <span>{isRTL ? 'معاينة المتجر' : 'Preview Live Store'}</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
