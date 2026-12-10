// ==================== src/services/notificationService.js ====================
// Mirrors app/src/services/notificationService.js for Web + Mobile Browser Shutter
import { io } from 'socket.io-client';
import api from './api';
import { SOCKET_URL } from '../config';

const STORAGE_LOG_KEY = 'nightbus_web_notifications_log';
const PREF_ENABLED_KEY = 'nightbus_push_enabled';
const FCM_TOKEN_KEY = 'nightbus_web_fcm_token';

export const NOTIFICATIONS_UPDATED_EVENT = 'nightbus_notifications_updated';
export const INCOMING_NOTIFICATION_EVENT = 'nightbus_incoming_notification';

// Matching vibration patterns from app/src/services/notificationService.js
const VIBRATION_MAP = {
  general: [300, 500, 300, 500],
  booking: [200, 200, 200, 200],
  booking_confirmed: [200, 200, 200, 200],
  bus_update: [500, 300, 500, 300],
  delay: [700, 300, 700, 300],
  rental_lead: [100, 200, 300, 400, 500],
  system_alert: [250, 150, 250],
};

let socketInstance = null;
let swRegistration = null;
let activeJoinedUserId = null;

const getBasePath = () => {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
};

export const isPushPreferenceEnabled = () => {
  try {
    const val = localStorage.getItem(PREF_ENABLED_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
};

export const setPushPreferenceEnabled = (enabled) => {
  try {
    localStorage.setItem(PREF_ENABLED_KEY, String(Boolean(enabled)));
  } catch {}
};

export const loadLocalNotificationLog = () => {
  try {
    const raw = localStorage.getItem(STORAGE_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveLocalNotificationLog = (items) => {
  try {
    const trimmed = Array.isArray(items) ? items.slice(0, 60) : [];
    localStorage.setItem(STORAGE_LOG_KEY, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT, { detail: trimmed }));
  } catch {}
};

export const appendLocalNotification = (notif) => {
  const existing = loadLocalNotificationLog();
  const entry = {
    _id: notif._id || `local_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    title: notif.title || 'NightBus Notification',
    body: notif.body || notif.message || '',
    type: notif.type || 'general',
    status: notif.status || 'unread',
    source: notif.source || 'web_push',
    data: notif.data || {},
    createdAt: notif.createdAt || new Date().toISOString(),
  };
  const deduped = existing.filter((x) => x._id !== entry._id);
  const next = [entry, ...deduped];
  saveLocalNotificationLog(next);
  window.dispatchEvent(new CustomEvent(INCOMING_NOTIFICATION_EVENT, { detail: entry }));
  return entry;
};

export const markLocalNotificationRead = (id) => {
  const existing = loadLocalNotificationLog();
  const next = existing.map((item) =>
    id === 'all' || item._id === id ? { ...item, status: 'read', isRead: true } : item
  );
  saveLocalNotificationLog(next);
};

export const removeLocalNotification = (id) => {
  const existing = loadLocalNotificationLog();
  saveLocalNotificationLog(existing.filter((item) => item._id !== id));
};

export const registerNotificationServiceWorker = async () => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  if (swRegistration) return swRegistration;

  try {
    const base = getBasePath();
    const reg = await navigator.serviceWorker.register(`${base}nightbus-sw.js`, { scope: base });
    await navigator.serviceWorker.ready.catch(() => reg);
    swRegistration = reg;
    return reg;
  } catch (err) {
    console.warn('Service worker registration skipped:', err?.message || err);
    return null;
  }
};

export const requestWebNotificationPermission = async () => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { supported: false, permission: 'unsupported' };
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission === 'granted') {
    await registerNotificationServiceWorker();
  }

  return {
    supported: true,
    permission,
    granted: permission === 'granted',
  };
};

export const getNotificationEnvironmentStatus = async () => {
  const supported = typeof window !== 'undefined' && 'Notification' in window;
  const permission = supported ? Notification.permission : 'unsupported';
  let swActive = Boolean(swRegistration);

  if (!swActive && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const existing = await navigator.serviceWorker.getRegistration(getBasePath());
      if (existing) {
        swRegistration = existing;
        swActive = true;
      }
    } catch {}
  }

  return {
    supported,
    permission,
    granted: permission === 'granted',
    serviceWorkerActive: swActive,
    socketConnected: Boolean(socketInstance?.connected),
    joinedUserRoom: activeJoinedUserId ? `user-${activeJoinedUserId}` : null,
    storedFcmToken: (() => {
      try {
        return localStorage.getItem(FCM_TOKEN_KEY) || null;
      } catch {
        return null;
      }
    })(),
  };
};

/**
 * Display system/browser tray notification ("mobile shutter" on Android Chrome via ServiceWorkerRegistration)
 */
export const displayBrowserTrayNotification = async ({
  title = 'NightBus Journey',
  body = 'You have a new update.',
  type = 'general',
  data = {},
  source = 'local',
  recordInLog = true,
}) => {
  if (recordInLog) {
    appendLocalNotification({ title, body, type, data, source });
  }

  if (!isPushPreferenceEnabled()) {
    return { shown: false, reason: 'disabled_in_profile' };
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { shown: false, reason: 'not_supported' };
  }

  if (Notification.permission !== 'granted') {
    return { shown: false, reason: `permission_${Notification.permission}` };
  }

  const base = getBasePath();
  const iconUrl = `${base}bus-icon.png`;
  const vibrate = VIBRATION_MAP[type] || [300, 200, 300];
  const tag = `nightbus_${type}_${Date.now()}`;

  try {
    const reg = swRegistration || (await registerNotificationServiceWorker());
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(title, {
        body,
        icon: iconUrl,
        badge: iconUrl,
        vibrate,
        tag,
        renotify: true,
        data: { ...data, url: `${base}notifications` },
      });
      return { shown: true, channel: 'service_worker_shutter' };
    }
  } catch (swErr) {
    console.warn('SW showNotification fallback to Notification API:', swErr?.message);
  }

  try {
    const n = new Notification(title, {
      body,
      icon: iconUrl,
      tag,
      data,
    });
    n.onclick = () => {
      try {
        window.focus();
      } catch {}
    };
    return { shown: true, channel: 'browser_notification' };
  } catch (err) {
    return { shown: false, reason: err?.message || 'notification_failed' };
  }
};

/**
 * Sync Web token / device marker to backend /api/auth/fcm-token
 */
export const syncFcmToken = async (token) => {
  if (!token) return null;
  try {
    localStorage.setItem(FCM_TOKEN_KEY, token);
  } catch {}
  try {
    return await api.post('/auth/fcm-token', { fcmToken: token });
  } catch {
    return null;
  }
};

/**
 * Connect real-time Socket.IO listener matching nightbus-engine/controllers/realtimeController.js
 */
export const connectNotificationSocket = (user) => {
  const userId = user?._id || user?.id || null;
  if (typeof window === 'undefined') return null;

  if (socketInstance) {
    if (userId && activeJoinedUserId !== userId && socketInstance.connected) {
      socketInstance.emit('join_user', userId);
      socketInstance.emit('join-user', userId);
      activeJoinedUserId = userId;
    }
    return socketInstance;
  }

  const socket = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 8,
    reconnectionDelay: 2000,
  });

  socket.on('connect', () => {
    if (userId) {
      socket.emit('join_user', userId);
      socket.emit('join-user', userId);
      activeJoinedUserId = userId;
    }
  });

  socket.on('notification', async (payload) => {
    if (!payload) return;
    await displayBrowserTrayNotification({
      title: payload.title || 'NightBus Notification',
      body: payload.body || payload.message || 'New live notification received.',
      type: payload.type || 'general',
      data: payload.data || {},
      source: 'server_socket',
    });
  });

  socket.on('announcement', async (payload) => {
    if (!payload) return;
    await displayBrowserTrayNotification({
      title: payload.title || 'NightBus Announcement',
      body: payload.body || payload.message || 'Important service update.',
      type: payload.type || 'general',
      data: { announcementId: payload._id },
      source: 'server_announcement',
    });
  });

  socketInstance = socket;
  return socket;
};

export const initializeWebNotifications = async (user) => {
  await registerNotificationServiceWorker();
  connectNotificationSocket(user);
};

// ── Backend REST Endpoints (nightbus-engine/routes/notifications.js) ─────────
export const getNotifications = async (page = 1, limit = 30) => {
  return await api.get('/notifications', { params: { page, limit } });
};

export const getUnreadCount = async () => {
  return await api.get('/notifications/unread-count');
};

export const markAsRead = async (notificationId) => {
  markLocalNotificationRead(notificationId);
  return await api.put(`/notifications/${notificationId}/read`);
};

export const deleteNotificationById = async (notificationId) => {
  removeLocalNotification(notificationId);
  return await api.delete(`/notifications/${notificationId}`);
};

export const triggerServerTestPush = async ({
  title = 'NightBus Live Server Push 🔔',
  message = 'End-to-end test notification triggered from server & pushed to your device!',
} = {}) => {
  return await api.post('/notifications/test-push', { title, message });
};

export const sendAdminNotification = async ({ title, message, type = 'admin_msg', userId, isBroadcast = true }) => {
  return await api.post('/notifications/send', { title, message, type, userId, isBroadcast });
};

/**
 * Trigger Test Notification — mirrors testNotification() in app/src/services/notificationService.js
 * Requests browser permission if needed, activates Service Worker shutter tray, AND optionally fires backend test-push.
 */
export const triggerTestNotification = async ({
  title = 'Test Notification 🔔',
  body = 'If you see this in your notification shutter, NightBus web push notifications are working!',
  type = 'system_alert',
  includeServerRoundtrip = true,
} = {}) => {
  setPushPreferenceEnabled(true);
  const perm = await requestWebNotificationPermission();

  if (!perm.supported) {
    const entry = appendLocalNotification({ title, body, type, source: 'in_app_fallback' });
    return {
      ok: true,
      shutterShown: false,
      channel: 'in_app_only',
      reason: 'Browser Notification API is not supported on this device/webview.',
      entry,
    };
  }

  if (!perm.granted) {
    const entry = appendLocalNotification({ title, body, type, source: 'permission_blocked' });
    return {
      ok: false,
      shutterShown: false,
      channel: 'permission_' + perm.permission,
      reason:
        perm.permission === 'denied'
          ? 'Notifications are blocked in your browser site settings. Allow Notifications for this site and tap Test again.'
          : 'Please allow the notification permission prompt to receive shutter alerts.',
      entry,
    };
  }

  let serverTestResult = null;
  if (includeServerRoundtrip) {
    try {
      const token = localStorage.getItem('nightbus_token');
      if (token) {
        serverTestResult = await triggerServerTestPush({ title, message: body });
      }
    } catch (err) {
      serverTestResult = { success: false, error: err?.message || 'Server unreachable' };
    }
  }

  const trayResult = await displayBrowserTrayNotification({
    title,
    body,
    type,
    data: { isTest: true, serverNotificationId: serverTestResult?.data?.notificationId || null },
    source: serverTestResult?.success ? 'server_and_shutter' : 'web_shutter',
  });

  return {
    ok: trayResult.shown,
    shutterShown: trayResult.shown,
    channel: trayResult.channel || trayResult.reason,
    serverPushOk: Boolean(serverTestResult?.success),
    serverNotificationId: serverTestResult?.data?.notificationId || null,
    reason: trayResult.shown ? 'Delivered to system notification tray / mobile shutter.' : trayResult.reason,
  };
};
