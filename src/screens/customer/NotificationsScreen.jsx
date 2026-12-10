// ==================== src/screens/customer/NotificationsScreen.jsx ====================
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Bell,
  BellRing,
  CheckCircle2,
  XCircle,
  Bus,
  Flag,
  AlertTriangle,
  RefreshCw,
  Trash2,
  CheckCheck,
  Send,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import {
  getNotifications,
  markAsRead,
  deleteNotificationById,
  loadLocalNotificationLog,
  NOTIFICATIONS_UPDATED_EVENT,
  requestWebNotificationPermission,
  getNotificationEnvironmentStatus,
  triggerTestNotification,
} from '../../services/notificationService';

const QUICK_SCENARIOS = [
  {
    label: 'Booking Confirmed',
    type: 'booking_confirmed',
    title: 'Booking Confirmed! 🎫',
    body: 'PNR NB88492019 confirmed. Boarding OTP: 591842. Berth L4 reserved.',
  },
  {
    label: 'Bus Delayed (15m)',
    type: 'delay',
    title: 'Bus Delay Alert ⏱️',
    body: 'Your Katni → Indore AC Sleeper is delayed by 15 mins due to highway traffic.',
  },
  {
    label: 'Yatra Update',
    type: 'bus_update',
    title: 'Char Dham Yatra Update 🛕',
    body: 'Coach has departed Haridwar Gateway. Live GPS tracking & meals active.',
  },
  {
    label: 'Refund Credited',
    type: 'booking',
    title: 'Refund Initiated 💸',
    body: '₹1,250 refund for cancelled seat has been processed to your NightBus Wallet.',
  },
];

const NotificationsScreen = () => {
  const { user, token } = useSelector((state) => state.auth);
  const [notifications, setNotifications] = useState(() => loadLocalNotificationLog());
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testTitle, setTestTitle] = useState('NightBus Test Notification 🔔');
  const [testBody, setTestBody] = useState('Push notification test: arriving cleanly in your mobile shutter!');
  const [testType, setTestType] = useState('system_alert');
  const [statusFeedback, setStatusFeedback] = useState(null);
  const [envStatus, setEnvStatus] = useState({
    supported: true,
    permission: 'default',
    granted: false,
    serviceWorkerActive: false,
    socketConnected: false,
    joinedUserRoom: null,
  });

  const refreshStatus = async () => {
    const info = await getNotificationEnvironmentStatus();
    setEnvStatus(info);
  };

  const fetchAllNotifications = async () => {
    setLoading(true);
    const localItems = loadLocalNotificationLog();
    try {
      if (token) {
        const res = await getNotifications(1, 30);
        const serverList = res?.data?.notifications || res?.notifications || [];
        const seen = new Set();
        const merged = [];
        for (const item of [...localItems, ...serverList]) {
          if (!item) continue;
          const key = item._id || `${item.title}_${item.createdAt}`;
          if (seen.has(key)) continue;
          seen.add(key);
          merged.push(item);
        }
        merged.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setNotifications(merged);
      } else {
        setNotifications(localItems);
      }
    } catch {
      setNotifications(localItems);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshStatus();
    fetchAllNotifications();
    const onUpdate = () => {
      fetchAllNotifications();
      refreshStatus();
    };
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, onUpdate);
  }, [user?._id, token]);

  const handleEnablePermission = async () => {
    const perm = await requestWebNotificationPermission();
    await refreshStatus();
    setStatusFeedback({
      ok: perm.granted,
      message: perm.granted
        ? 'Browser & Mobile Shutter permission granted! Service Worker ready.'
        : perm.permission === 'denied'
          ? 'Notifications blocked in browser settings. Enable Notifications for this site in Chrome Site Settings.'
          : 'Permission prompt dismissed.',
    });
  };

  const handleTriggerTest = async (customScenario) => {
    setTesting(true);
    setStatusFeedback(null);
    const payload = customScenario || {
      title: testTitle.trim() || 'Test Notification 🔔',
      body: testBody.trim() || 'Push notification test from NightBus Web.',
      type: testType,
    };

    try {
      const result = await triggerTestNotification({
        title: payload.title,
        body: payload.body,
        type: payload.type,
        includeServerRoundtrip: true,
      });
      await refreshStatus();
      setStatusFeedback({
        ok: result.ok,
        message: result.shutterShown
          ? `Sent! Check your notification shutter (${result.channel})${result.serverPushOk ? ' + saved on server' : ''}.`
          : result.reason,
      });
    } catch (err) {
      setStatusFeedback({
        ok: false,
        message: err?.message || 'Failed to trigger test notification.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id);
    } catch {}
    setNotifications((prev) =>
      prev.map((n) => (id === 'all' || n._id === id ? { ...n, status: 'read', isRead: true } : n))
    );
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotificationById(id);
    } catch {}
    setNotifications((prev) => prev.filter((n) => n._id !== id));
  };

  const getIcon = (type) => {
    if (type === 'booking_confirmed' || type === 'booking') return <CheckCircle2 size={18} color="#10b981" />;
    if (type === 'booking_cancelled') return <XCircle size={18} color="#ef4444" />;
    if (type === 'delay') return <AlertTriangle size={18} color="#f59e0b" />;
    if (type === 'bus_update') return <Bus size={18} color="#3b82f6" />;
    if (type === 'journey_completed') return <Flag size={18} color="#8b5cf6" />;
    return <Bell size={18} color="#4f46e5" />;
  };

  const filteredList = notifications.filter((n) => {
    if (filter === 'unread') return n.status !== 'read' && !n.isRead;
    return true;
  });

  const unreadCount = notifications.filter((n) => n.status !== 'read' && !n.isRead).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#f1f5f9', minHeight: '100%' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #4f46e5 100%)',
        padding: '20px 18px 22px',
        borderBottomLeftRadius: '24px',
        borderBottomRightRadius: '24px',
        color: '#ffffff',
        boxShadow: '0 4px 16px rgba(79, 70, 229, 0.25)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <BellRing size={20} color="#fef08a" />
            </div>
            <div>
              <h1 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>Notifications & Push Lab</h1>
              <div style={{ fontSize: '11px', color: '#c7d2fe', marginTop: '2px' }}>
                Mobile Shutter • Service Worker • Live Server Socket
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchAllNotifications}
            style={{
              background: 'rgba(255,255,255,0.16)',
              border: 'none',
              borderRadius: '10px',
              padding: '8px',
              color: '#ffffff',
              cursor: 'pointer',
            }}
            title="Refresh Notifications"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Status Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '14px' }}>
          <span style={{
            fontSize: '10px',
            fontWeight: 800,
            padding: '4px 8px',
            borderRadius: '99px',
            background: envStatus.granted ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)',
            color: envStatus.granted ? '#a7f3d0' : '#fef08a',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <ShieldCheck size={11} />
            Permission: {envStatus.permission.toUpperCase()}
          </span>

          <span style={{
            fontSize: '10px',
            fontWeight: 800,
            padding: '4px 8px',
            borderRadius: '99px',
            background: envStatus.serviceWorkerActive ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255,255,255,0.15)',
            color: '#e0e7ff',
          }}>
            SW: {envStatus.serviceWorkerActive ? 'Active' : 'Initializing'}
          </span>

          <span style={{
            fontSize: '10px',
            fontWeight: 800,
            padding: '4px 8px',
            borderRadius: '99px',
            background: envStatus.socketConnected ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255,255,255,0.15)',
            color: '#e0e7ff',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <Radio size={11} />
            Socket: {envStatus.socketConnected ? 'Live' : 'Standby'}
          </span>
        </div>
      </div>

      <div style={{ padding: '16px 14px 90px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Push Notification Tester Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '18px',
          padding: '15px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 900, color: '#0f172a' }}>
                Test Push Notification (Mobile Shutter)
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                Verifies OS tray delivery + backend /api/notifications/test-push
              </div>
            </div>
            {!envStatus.granted && (
              <button
                type="button"
                onClick={handleEnablePermission}
                style={{
                  background: '#f59e0b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '6px 10px',
                  fontSize: '11px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                Allow Permission
              </button>
            )}
          </div>

          <input
            type="text"
            value={testTitle}
            onChange={(e) => setTestTitle(e.target.value)}
            placeholder="Notification title"
            style={{
              padding: '9px 11px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#0f172a',
            }}
          />

          <input
            type="text"
            value={testBody}
            onChange={(e) => setTestBody(e.target.value)}
            placeholder="Notification body message"
            style={{
              padding: '9px 11px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              fontSize: '12px',
              fontWeight: 600,
              color: '#334155',
            }}
          />

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select
              value={testType}
              onChange={(e) => setTestType(e.target.value)}
              style={{
                padding: '8px 10px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '11.5px',
                fontWeight: 700,
                background: '#f8fafc',
                color: '#0f172a',
              }}
            >
              <option value="system_alert">System / General</option>
              <option value="booking_confirmed">Booking Confirmed</option>
              <option value="bus_update">Bus Live Update</option>
              <option value="delay">Delay Alert</option>
              <option value="rental_lead">Rental Lead</option>
            </select>

            <button
              type="button"
              disabled={testing}
              onClick={() => handleTriggerTest()}
              style={{
                flex: 1,
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '12.5px',
                fontWeight: 900,
                cursor: testing ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Send size={14} />
              <span>{testing ? 'Sending Push...' : 'Send Test Notification Now'}</span>
            </button>
          </div>

          {/* Quick Scenario Pills */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '2px' }}>
            {QUICK_SCENARIOS.map((sc) => (
              <button
                key={sc.label}
                type="button"
                disabled={testing}
                onClick={() => {
                  setTestTitle(sc.title);
                  setTestBody(sc.body);
                  setTestType(sc.type);
                  handleTriggerTest(sc);
                }}
                style={{
                  background: '#eef2ff',
                  color: '#4338ca',
                  border: '1px solid #c7d2fe',
                  borderRadius: '99px',
                  padding: '4px 10px',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                ⚡ {sc.label}
              </button>
            ))}
          </div>

          {statusFeedback && (
            <div style={{
              background: statusFeedback.ok ? '#ecfdf5' : '#fef2f2',
              border: `1px solid ${statusFeedback.ok ? '#a7f3d0' : '#fecaca'}`,
              color: statusFeedback.ok ? '#065f46' : '#991b1b',
              borderRadius: '10px',
              padding: '8px 11px',
              fontSize: '11.5px',
              fontWeight: 700,
            }}>
              {statusFeedback.ok ? '✓ ' : '⚠ '}
              {statusFeedback.message}
            </div>
          )}
        </div>

        {/* Filter & Mark All Read Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setFilter('all')}
              style={{
                padding: '6px 12px',
                borderRadius: '99px',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                background: filter === 'all' ? '#4f46e5' : '#ffffff',
                color: filter === 'all' ? '#ffffff' : '#475569',
              }}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              style={{
                padding: '6px 12px',
                borderRadius: '99px',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                background: filter === 'unread' ? '#4f46e5' : '#ffffff',
                color: filter === 'unread' ? '#ffffff' : '#475569',
              }}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => handleMarkRead('all')}
              style={{
                background: 'none',
                border: 'none',
                color: '#4f46e5',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <CheckCheck size={14} />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        {/* Notifications List */}
        {loading && filteredList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: '#64748b', fontSize: '13px' }}>
            Loading notifications...
          </div>
        ) : filteredList.length === 0 ? (
          <div style={{
            background: '#ffffff',
            borderRadius: '18px',
            padding: '28px 18px',
            textAlign: 'center',
            color: '#64748b',
            fontSize: '13px',
          }}>
            <Bell size={34} color="#cbd5e1" style={{ marginBottom: '8px' }} />
            <div style={{ fontWeight: 800, color: '#0f172a' }}>No notifications yet</div>
            <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
              Tap &quot;Send Test Notification Now&quot; above to verify shutter delivery.
            </div>
          </div>
        ) : (
          filteredList.map((n) => {
            const isUnread = n.status !== 'read' && !n.isRead;
            return (
              <div
                key={n._id}
                style={{
                  background: isUnread ? '#ffffff' : '#f8fafc',
                  borderRadius: '16px',
                  padding: '13px 14px',
                  border: isUnread ? '1.5px solid #c7d2fe' : '1px solid #e2e8f0',
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'flex-start',
                }}
              >
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: '#eef2ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {getIcon(n.type)}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                      {n.title}
                    </div>
                    {isUnread && (
                      <span style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#4f46e5',
                        marginTop: '5px',
                        flexShrink: 0,
                      }} />
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px', lineHeight: 1.4 }}>
                    {n.body}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', gap: '8px' }}>
                    <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 700 }}>
                      {n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Just now'}
                      {n.source ? ` • ${n.source}` : ''}
                    </span>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      {isUnread && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(n._id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#4f46e5',
                            fontSize: '11px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(n._id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          padding: '2px',
                        }}
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NotificationsScreen;
