import { createApp } from "vue";
import App from "./App.vue";
import router from "./router/index";
import pinia from "./stores";
import { useAuthStore } from "./stores/auth";
import "bootstrap/dist/css/bootstrap.min.css";
import "./style.css";

const app = createApp(App);

app.use(pinia);
app.use(router);

// Hydrate auth (user + permissions) if token exists before mounting routes
(async () => {
  try {
    const auth = useAuthStore(pinia);
    if (auth?.token) {
      // Attempt to hydrate user and permissions from backend
      await auth.hydrate();
    }
  } catch (e) {
    // Ignore hydrate errors; router/interceptor will handle unauthorized cases
  } finally {
    app.mount("#app");
    // Set up FCM push notifications after the app is mounted and user is hydrated
    try {
      const { setupFCM, startForegroundMessageListener } = await import('./services/fcm.js');
      const auth = useAuthStore(pinia);
      if (auth?.token) {
        setupFCM();
        startForegroundMessageListener();
      }
    } catch (e) {
      console.warn('[FCM Rider] Could not initialise FCM:', e);
    }
  }
})();
