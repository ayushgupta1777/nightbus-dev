// ==================== public/nightbus-sw.js ====================
// Service Worker for NightBus Web Push & Mobile Shutter Tray Notifications

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {
      title: 'NightBus Journey',
      body: event.data ? event.data.text() : 'You have a new update.',
    };
  }

  const title = payload.notification?.title || payload.title || 'NightBus Alert';
  const body = payload.notification?.body || payload.body || 'New trip update received.';
  const targetUrl = payload.data?.url || '/nightbus-dev/notifications';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/nightbus-dev/bus-icon.png',
      badge: '/nightbus-dev/bus-icon.png',
      vibrate: [200, 150, 200],
      tag: payload.tag || `nightbus-${Date.now()}`,
      renotify: true,
      data: { ...(payload.data || {}), url: targetUrl },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/nightbus-dev/notifications';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client && targetUrl) {
            return client.navigate(targetUrl).catch(() => client);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
