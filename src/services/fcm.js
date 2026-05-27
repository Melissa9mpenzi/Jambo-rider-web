import api from '@/utils/api';
import { useAuthStore } from '@/stores/auth';

let firebaseModulesPromise = null;
let firebaseApp = null;
let messaging = null;

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

function hasFirebaseConfig() {
  return Object.values(firebaseConfig).every(Boolean) && Boolean(VAPID_KEY);
}

async function loadFirebaseModules() {
  if (!hasFirebaseConfig()) {
    console.info('[FCM Rider] Firebase config is incomplete; push notifications disabled.');
    return null;
  }

  if (!firebaseModulesPromise) {
    firebaseModulesPromise = Promise.all([
      import(/* @vite-ignore */ 'firebase/app'),
      import(/* @vite-ignore */ 'firebase/messaging'),
    ])
      .then(([appModule, messagingModule]) => ({
        initializeApp: appModule.initializeApp,
        getApps: appModule.getApps,
        getMessaging: messagingModule.getMessaging,
        getToken: messagingModule.getToken,
        onMessage: messagingModule.onMessage,
      }))
      .catch((error) => {
        console.warn('[FCM Rider] Firebase package is not available; push notifications disabled.', error);
        return null;
      });
  }

  return firebaseModulesPromise;
}

async function getMessagingClient() {
  const modules = await loadFirebaseModules();
  if (!modules) return null;

  if (!firebaseApp) {
    firebaseApp = modules.getApps().length === 0
      ? modules.initializeApp(firebaseConfig)
      : modules.getApps()[0];
  }

  if (!messaging) {
    messaging = modules.getMessaging(firebaseApp);
  }

  return { messaging, getToken: modules.getToken, onMessage: modules.onMessage };
}

async function getActiveServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;

  const base = import.meta.env.BASE_URL || '/';
  const swReg = await navigator.serviceWorker.register(
    `${base}firebase-messaging-sw.processed.js`,
    { scope: base }
  );
  if (swReg.active) return swReg;
  return new Promise((resolve) => {
    const sw = swReg.installing || swReg.waiting;
    if (!sw) { resolve(swReg); return; }
    sw.addEventListener('statechange', () => {
      if (sw.state === 'activated') resolve(swReg);
    });
  });
}

export async function setupFCM() {
  try {
    if (!('Notification' in window)) return;
    const client = await getMessagingClient();
    if (!client) return;

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const swReg = await getActiveServiceWorker();
      const currentToken = await client.getToken(client.messaging, {
        vapidKey: VAPID_KEY,
        ...(swReg ? { serviceWorkerRegistration: swReg } : {}),
      });
      if (currentToken) {
        await registerTokenWithDjango(currentToken);
      }
    }
  } catch (error) {
    console.error('[FCM Rider] Setup error:', error);
  }
}

export async function startForegroundMessageListener() {
  const client = await getMessagingClient();
  if (!client) return;

  client.onMessage(client.messaging, (payload) => {
    console.log('[FCM Rider] Foreground message received:', payload);
    const event = new CustomEvent('fcm-message', { detail: payload });
    window.dispatchEvent(event);
  });
}

async function registerTokenWithDjango(token) {
  try {
    const authStore = useAuthStore();
    if (!authStore.token) return;

    await api.post('/notifications/fcm-tokens/', {
      token: token,
      device_type: 'rider_web',
    });
    console.log('[FCM Rider] Token registered with backend.');
  } catch (error) {
    if (error?.response?.status === 409) {
      // Token already registered — expected
    } else {
      console.error('[FCM Rider] Failed to register token:', error?.response?.data || error.message);
    }
  }
}

export async function unregisterToken() {
  try {
    const authStore = useAuthStore();
    if (!authStore.token) return;
    const client = await getMessagingClient();
    if (!client) return;

    const swReg = await getActiveServiceWorker();
    const token = await client.getToken(client.messaging, {
      vapidKey: VAPID_KEY,
      ...(swReg ? { serviceWorkerRegistration: swReg } : {}),
    });
    if (!token) return;

    await api.delete('/notifications/fcm-tokens/0/', { data: { token } });
  } catch (error) {
    console.error('[FCM Rider] Error unregistering token:', error);
  }
}
