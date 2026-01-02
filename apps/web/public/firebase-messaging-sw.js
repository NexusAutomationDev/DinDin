importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");

// Firebase config (public keys - safe to expose)
firebase.initializeApp({
  apiKey: "AIzaSyAOU7E4Hd1wS5GG2wlQjmseXcAzEkGEBS4",
  authDomain: "biellil.firebaseapp.com",
  projectId: "biellil",
  storageBucket: "biellil.firebasestorage.app",
  messagingSenderId: "634586405234",
  appId: "1:634586405234:web:9cd06cb46def9d993b65eb",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("[firebase-messaging-sw.js] Received background message:", payload);

  const notificationTitle = payload.notification?.title || "DinDin";
  const notificationOptions = {
    body: payload.notification?.body || "",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    data: payload.data,
    tag: payload.data?.type || "dindin-notification",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener("notificationclick", (event) => {
  console.log("[firebase-messaging-sw.js] Notification clicked:", event);

  event.notification.close();

  // Open or focus on the app
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // If app is already open, focus it
      for (const client of clientList) {
        if (client.url.includes("/dashboard") && "focus" in client) {
          return client.focus();
        }
      }
      // Otherwise open new window
      if (clients.openWindow) {
        return clients.openWindow("/dashboard");
      }
    })
  );
});
