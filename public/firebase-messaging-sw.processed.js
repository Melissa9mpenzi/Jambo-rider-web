importScripts("https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.8.1/firebase-messaging-compat.js");

// Values are substituted by the swEnvPlugin in vite.config.js from VITE_FIREBASE_* env vars.
const firebaseConfig = {
  apiKey: "AIzaSyB_Yw5Wbny5u7F18WFJlDlZDgIbJROOQuM",
  authDomain: "jamboapp-a1019.firebaseapp.com",
  projectId: "jamboapp-a1019",
  storageBucket: "jamboapp-a1019.firebasestorage.app",
  messagingSenderId: "679512124774",
  appId: "1:679512124774:web:5af9ce72b708929709aca7",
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
