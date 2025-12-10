self.addEventListener('push', function(event) {
  if (!event.data) return;

  // サーバーから送られたJSONをパース
  const data = event.data.json();
  const title = data.title || '通知';
  const options = {
    body: data.body || '',
    icon: '/vite.svg', // プロジェクトにあるアイコンパスを指定
    badge: '/vite.svg'
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  // 通知クリック時にアプリを開く/フォーカスする
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(windowClients => {
      for (let client of windowClients) {
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});