import React, { useState } from 'react';
import { Mail, Phone, MessageSquare, Send, CheckCircle2, Globe, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { GCC_COUNTRIES } from '../services/gccConfig.js';

export default function ContactPage() {
  const { isRTL } = useLanguage();
  const { user } = useAuth();

  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [country, setCountry] = useState('SA');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    const ticketId = `MRQ-${Date.now().toString().slice(-6)}`;
    const entry = {
      id: ticketId,
      name: name.trim(),
      email: email.trim(),
      country,
      subject: subject.trim() || 'General Inquiry',
      message: message.trim(),
      createdAt: new Date().toISOString()
    };

    try {
      const existing = JSON.parse(localStorage.getItem('marq_customer_queries') || '[]');
      localStorage.setItem('marq_customer_queries', JSON.stringify([entry, ...existing]));
    } catch (_) {}

    setSubmittedTicket(ticketId);
    setSubject('');
    setMessage('');
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '80vh', padding: '2rem 1rem 5rem', color: 'var(--text-primary)' }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: '800', color: 'var(--accent-amber)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            {isRTL ? 'خدمة عملاء MARQ' : 'MARQ GCC SUPPORT'}
          </span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: '900', margin: '0.35rem 0 0.5rem', color: 'var(--text-primary)' }}>
            {isRTL ? 'تواصل معنا وأرسل استفسارك' : 'Contact Us & Submit a Query'}
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
            {isRTL
              ? 'فريقنا جاهز للرد على استفساراتكم حول الطلبات والشحن في جميع دول الخليج.'
              : 'Have a question about an order, delivery, or product? Send us a message anytime.'}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
          {/* Support Info Card */}
          <div style={{ backgroundColor: 'var(--bg-surface)', border: '1.5px solid var(--border-subtle)', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--card-shadow)', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: '800', color: 'var(--text-primary)' }}>
              {isRTL ? 'قنوات الدعم المباشر' : 'Direct Support Channels'}
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Mail size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: '700' }}>{isRTL ? 'البريد الإلكتروني' : 'Email Support'}</div>
                <div style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-primary)' }}>support@marq-store.com</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Phone size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: '700' }}>{isRTL ? 'الهاتف والواتساب' : 'Phone & WhatsApp'}</div>
                <div style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-primary)' }}>+966 50 000 0000</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Globe size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: '700' }}>{isRTL ? 'التغطية' : 'GCC Coverage'}</div>
                <div style={{ fontSize: '0.86rem', fontWeight: '700', color: 'var(--text-primary)' }}>KSA • UAE • Oman • Qatar • Bahrain • Kuwait</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: '700' }}>{isRTL ? 'ساعات العمل' : 'Support Hours'}</div>
                <div style={{ fontSize: '0.86rem', fontWeight: '700', color: 'var(--text-primary)' }}>9:00 AM – 10:00 PM (AST)</div>
              </div>
            </div>
          </div>

          {/* Query Form Card */}
          <div style={{ backgroundColor: 'var(--bg-surface)', border: '1.5px solid var(--border-subtle)', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--card-shadow)' }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.08rem', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageSquare size={18} color="var(--accent-amber)" />
              <span>{isRTL ? 'أرسل استفسارك' : 'Send Your Query'}</span>
            </h3>

            {submittedTicket && (
              <div style={{ backgroundColor: 'var(--accent-sage-subtle)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '0.85rem 1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--accent-sage)', fontSize: '0.86rem', fontWeight: '700' }}>
                <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                <span>
                  {isRTL
                    ? `تم استلام استفسارك بنجاح! رقم التذكرة: ${submittedTicket}`
                    : `Your query has been received! Ticket ID: ${submittedTicket}`}
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <input
                  type="text"
                  required
                  placeholder={isRTL ? 'الاسم الكامل *' : 'Full Name *'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1.5px solid var(--border-subtle)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
                <input
                  type="email"
                  required
                  placeholder={isRTL ? 'البريد الإلكتروني *' : 'Email Address *'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1.5px solid var(--border-subtle)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1.5px solid var(--border-subtle)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.88rem', fontWeight: '600', boxSizing: 'border-box' }}
                >
                  {GCC_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                      {isRTL ? c.nameAr : c.nameEn}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder={isRTL ? 'الموضوع / رقم الطلب' : 'Subject / Order #'}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1.5px solid var(--border-subtle)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.88rem', boxSizing: 'border-box' }}
                />
              </div>

              <textarea
                rows={4}
                required
                placeholder={isRTL ? 'اكتب رسالتك أو استفسارك هنا... *' : 'Write your question or message here... *'}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '10px', border: '1.5px solid var(--border-subtle)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.88rem', resize: 'vertical', boxSizing: 'border-box' }}
              />

              <button
                type="submit"
                style={{
                  padding: '0.85rem 1.25rem',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: 'var(--accent-amber)',
                  color: '#1C1B1A',
                  fontWeight: '800',
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <Send size={16} />
                <span>{isRTL ? 'إرسال الاستفسار' : 'Submit Query'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
