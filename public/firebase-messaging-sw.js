importScripts("https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.8.1/firebase-messaging-compat.js");

// Values are substituted by the swEnvPlugin in vite.config.js from VITE_FIREBASE_* env vars.
const firebaseConfig = {
  apiKey: "__VITE_SW_API_KEY__",
  authDomain: "__VITE_SW_AUTH_DOMAIN__",
  projectId: "__VITE_SW_PROJECT_ID__",
  storageBucket: "__VITE_SW_STORAGE_BUCKET__",
  messagingSenderId: "__VITE_SW_MESSAGING_SENDER_ID__",
  appId: "__VITE_SW_APP_ID__",
};

try {
  firebase.initializeApp(firebaseConfig);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const notificationTitle =
      payload.notification?.title || "JamboApp Rider Notification";
    const notificationOptions = {
      body: payload.notification?.body || "",
      icon: "/logo.gif",
      badge: "/logo.gif",
      data: payload.data || {},
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
  });

  self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    event.waitUntil(
      clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then((clientList) => {
          if (clientList.length > 0) {
            return clientList[0].focus();
          }
          return clients.openWindow("/");
        }),
    );
  });
} catch (error) {
  console.error("[firebase-messaging-sw.js] Initialization failed:", error);
}
