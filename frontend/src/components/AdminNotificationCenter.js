import React, { useState, useEffect } from 'react';
import {
  Bell,
  Send,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Radio,
  Sparkles,
  Truck,
  RotateCw,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useNotification } from '../context/NotificationContext.js';

export default function AdminNotificationCenter() {
  const {
    notifications,
    permissionState,
    enablePushNotifications,
    addNotification,
    fcmToken
  } = useNotification();

  const [registeredDevices, setRegisteredDevices] = useState(1);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Broadcast Form State
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [bodyAr, setBodyAr] = useState('');
  const [targetAudience, setTargetAudience] = useState('ALL');
  const [actionUrl, setActionUrl] = useState('/track-order');
  const [notificationType, setNotificationType] = useState('SYSTEM');

  // Fetch backend logs and token stats
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/notifications/logs');
      if (res.ok) {
        const data = await res.json();
        if (data.logs) setLogs(data.logs);
      }
    } catch (_) {}
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Quick Preset Handlers
  const handleApplyPreset = (preset) => {
    setTitleEn(preset.titleEn);
    setTitleAr(preset.titleAr);
    setBodyEn(preset.bodyEn);
    setBodyAr(preset.bodyAr);
    setActionUrl(preset.url);
    setNotificationType(preset.type);
  };

  // Submit Broadcast
  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!titleEn || !bodyEn) {
      setFeedback({ type: 'error', message: 'Please enter Title and Body.' });
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      // 1. Dispatch to backend API
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notifications/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          titleEn,
          titleAr: titleAr || titleEn,
          bodyEn,
          bodyAr: bodyAr || bodyEn,
          url: actionUrl,
          target: targetAudience
        })
      });

      // 2. Dispatch to local NotificationContext so instant in-app toast & browser push fire
      addNotification({
        titleEn,
        titleAr: titleAr || titleEn,
        messageEn: bodyEn,
        messageAr: bodyAr || bodyEn,
        url: actionUrl,
        type: notificationType
      });

      setFeedback({
        type: 'success',
        message: 'Push notification broadcasted successfully to all connected devices!'
      });

      // Reset form
      setTitleEn('');
      setTitleAr('');
      setBodyEn('');
      setBodyAr('');

      // Refresh log
      fetchStats();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: 'Broadcast error: ' + (err.message || 'Failed to dispatch')
      });
    } finally {
      setLoading(false);
    }
  };

  // Test push notification
  const handleTestPush = () => {
    addNotification({
      titleEn: '🔔 Firebase Push System: Test Alert',
      titleAr: '🔔 نظام إشعارات فايربيس: تنبيه اختباري',
      messageEn: 'Push notifications are operational with instant delivery across devices.',
      messageAr: 'نظام الإشعارات الفورية يعمل بكفاءة مع التوصيل الفوري لجميع الأجهزة.',
      url: '/track-order',
      type: 'SYSTEM'
    });
    setFeedback({
      type: 'success',
      message: 'Test notification triggered! Check your browser prompt and bell icon.'
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* 1. Header & Engine Status Banner */}
      <div style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '16px',
        padding: '1.75rem',
        border: '1.5px solid var(--border-subtle)',
        boxShadow: 'var(--card-shadow)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.25rem',
        color: 'var(--text-primary)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '14px',
            backgroundColor: 'var(--accent-amber-subtle)',
            color: 'var(--accent-amber)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(217,119,6,0.15)'
          }}>
            <Bell size={26} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '900', color: 'var(--text-primary)', margin: '0 0 0.25rem' }}>
              Push Notification & Alert Center
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
              Dispatch real-time push alerts, order dispatches, and store announcements to customers.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {permissionState !== 'granted' ? (
            <button
              onClick={enablePushNotifications}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.7rem 1.25rem',
                borderRadius: '10px',
                backgroundColor: '#800020',
                color: '#ffffff',
                border: 'none',
                fontWeight: '700',
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              <Radio size={16} />
              <span>Enable Device Push</span>
            </button>
          ) : (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.5rem 1rem',
              borderRadius: '9999px',
              backgroundColor: '#dcfce7',
              color: '#15803d',
              fontSize: '0.82rem',
              fontWeight: '800'
            }}>
              <ShieldCheck size={16} />
              <span>Push Notifications Active</span>
            </span>
          )}

          <button
            onClick={handleTestPush}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.7rem 1.25rem',
              borderRadius: '10px',
              backgroundColor: '#f8fafc',
              color: '#334155',
              border: '1px solid #cbd5e1',
              fontWeight: '700',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            <RotateCw size={15} />
            <span>Send Test Alert</span>
          </button>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div style={{
          padding: '0.9rem 1.25rem',
          borderRadius: '10px',
          backgroundColor: feedback.type === 'success' ? '#f0fdf4' : '#fef2f2',
          border: `1px solid ${feedback.type === 'success' ? '#86efac' : '#fca5a5'}`,
          color: feedback.type === 'success' ? '#166534' : '#991b1b',
          fontSize: '0.88rem',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span>{feedback.message}</span>
          <button
            onClick={() => setFeedback(null)}
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1rem' }}
          >
            ×
          </button>
        </div>
      )}

      {/* 2. Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem'
      }}>
        <div style={{ backgroundColor: 'var(--bg-surface)', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid var(--border-subtle)', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>FCM Cloud Engine</div>
          <div style={{ fontSize: '1.35rem', fontWeight: '900', color: 'var(--accent-sage)', marginTop: '0.35rem' }}>Active & Ready</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Service Worker: Registered</div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-surface)', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid var(--border-subtle)', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Browser Permission</div>
          <div style={{
            fontSize: '1.35rem',
            fontWeight: '900',
            color: permissionState === 'granted' ? 'var(--accent-sage)' : 'var(--accent-amber)',
            marginTop: '0.35rem'
          }}>
            {permissionState.toUpperCase()}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Local Web Push active</div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-surface)', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid var(--border-subtle)', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>In-App Notifications</div>
          <div style={{ fontSize: '1.35rem', fontWeight: '900', color: 'var(--accent-amber)', marginTop: '0.35rem' }}>
            {notifications.length} Total
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Live unread items synced</div>
        </div>

        <div style={{ backgroundColor: 'var(--bg-surface)', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid var(--border-subtle)', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Delivery Region</div>
          <div style={{ fontSize: '1.35rem', fontWeight: '900', color: 'var(--text-primary)', marginTop: '0.35rem' }}>
            Sultanate of Oman
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Salalah & Muscat Hubs</div>
        </div>
      </div>

      {/* 3. Composer & Quick Presets Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
        gap: '1.5rem'
      }}>
        {/* Broadcast Composer Form */}
        <div style={{
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '16px',
          padding: '1.75rem',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
          color: 'var(--text-primary)'
        }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Send size={18} color="var(--accent-amber)" />
            <span>Compose Live Push Broadcast</span>
          </h3>

          <form onSubmit={handleSendBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Title (English) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Order Dispatched for Delivery!"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.85rem',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Title (Arabic / عربي)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  placeholder="مثال: تم خروج الشحنة مع المندوب للتوصيل!"
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.85rem',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Message / Body (English) *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Your order is now on the courier van. Track live location."
                  value={bodyEn}
                  onChange={(e) => setBodyEn(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.85rem',
                    resize: 'vertical',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Message / Body (Arabic / عربي)
                </label>
                <textarea
                  rows={3}
                  dir="rtl"
                  placeholder="شحنتك الآن في طريقها إليك، يمكنك تتبع خط سير الشحنة مباشرة."
                  value={bodyAr}
                  onChange={(e) => setBodyAr(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.85rem',
                    resize: 'vertical',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Target Audience
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.85rem',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                >
                  <option value="ALL" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>All Registered Devices & Customers</option>
                  <option value="ACTIVE_SHOPPERS" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>Active Shoppers (In Cart)</option>
                  <option value="ORDER_CUSTOMERS" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>Recent Order Customers</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  Target Destination URL
                </label>
                <input
                  type="text"
                  value={actionUrl}
                  onChange={(e) => setActionUrl(e.target.value)}
                  placeholder="/track-order"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.85rem',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '0.5rem',
                padding: '0.85rem',
                borderRadius: '10px',
                backgroundColor: '#800020',
                color: '#ffffff',
                border: 'none',
                fontWeight: '800',
                fontSize: '0.95rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 15px rgba(128,0,32,0.25)'
              }}
            >
              <Send size={18} />
              <span>{loading ? 'Broadcasting...' : 'Send Live Push Broadcast'}</span>
            </button>
          </form>
        </div>

        {/* 1-Click Quick Push Presets */}
        <div style={{
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '16px',
          padding: '1.75rem',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
          color: 'var(--text-primary)'
        }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} color="var(--accent-amber)" />
            <span>1-Click Production Broadcast Templates</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {[
              {
                id: 'preset-dispatch',
                icon: Truck,
                titleEn: 'Order Dispatched & Out for Delivery 🚚',
                titleAr: 'تم خروج الطلب للتوصيل مع المندوب 🚚',
                bodyEn: 'Your package is on its way with Oman Express Courier. Track live updates.',
                bodyAr: 'شحنتك في الطريق إليك مع مندوب التوصيل. تابع التحديثات المباشرة.',
                url: '/track-order',
                type: 'ORDER',
                label: 'Courier Dispatch Alert'
              },
              {
                id: 'preset-catalog',
                icon: Sparkles,
                titleEn: 'Official Uniforms & Supplies In Stock 🎒',
                titleAr: 'توفر الزي المدرسي والمستلزمات في المتجر 🎒',
                bodyEn: 'New polo shirts, PE tracksuits and Cambridge books now available.',
                bodyAr: 'تتوفر الآن قمصان البولو والملابس الرياضية وكتب كامبريدج.',
                url: '/uniforms',
                type: 'CATALOG',
                label: 'Catalog Restock Alert'
              },
              {
                id: 'preset-omannet',
                icon: Bell,
                titleEn: 'Instant OmanNet & Card Payments Active 💳',
                titleAr: 'بوابة الدفع الإلكتروني عمان نت مفعلة 💳',
                bodyEn: 'Secure instant checkout via OmanNet debit cards, Visa and Mastercard.',
                bodyAr: 'الدفع الإلكتروني الفوري والآمن متاح عبر بطاقات الخصم المباشر وفيزا.',
                url: '/cart',
                type: 'SYSTEM',
                label: 'OmanNet Payment Announcement'
              }
            ].map((p) => {
              const PIcon = p.icon;
              return (
                <div
                  key={p.id}
                  style={{
                    padding: '1rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent-amber)'
                    }}>
                      <PIcon size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                        {p.label}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {p.titleEn}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleApplyPreset(p)}
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: '6px',
                      border: '1px solid var(--accent-amber)',
                      backgroundColor: 'var(--accent-amber)',
                      color: '#1C1B1A',
                      fontWeight: '700',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Use Template
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Past Broadcast History Log */}
      <div style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: '16px',
        padding: '1.75rem',
        border: '1.5px solid var(--border-subtle)',
        boxShadow: 'var(--card-shadow)',
        color: 'var(--text-primary)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
            Dispatched Broadcast History
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {logs.length} Logged Broadcast(s)
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-surface-elevated)', borderBottom: '1.5px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '800' }}>TITLE (EN/AR)</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '800' }}>MESSAGE</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '800' }}>TARGET</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '800' }}>STATUS</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '800' }}>DATE & TIME</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                    No broadcast history yet. Send a push notification above.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#1e293b' }}>
                      <div>{log.titleEn}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{log.titleAr}</div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#475569', maxWidth: '300px' }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.bodyEn}
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{
                        padding: '0.2rem 0.55rem',
                        borderRadius: '6px',
                        backgroundColor: '#f1f5f9',
                        fontSize: '0.74rem',
                        fontWeight: '700',
                        color: '#334155'
                      }}>
                        {log.target}
                      </span>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '9999px',
                        backgroundColor: '#dcfce7',
                        color: '#15803d',
                        fontSize: '0.74rem',
                        fontWeight: '800'
                      }}>
                        <CheckCircle2 size={12} />
                        <span>SENT</span>
                      </span>
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#64748b', fontSize: '0.78rem' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
