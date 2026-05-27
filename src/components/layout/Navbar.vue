<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  AlertTriangle,
  Search,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Bell,
  MessageSquare,
} from "lucide-vue-next";
import { useAuthStore } from "../../stores/auth";
import { useCommsStore } from "../../stores/comms";
import { useUiStore } from "../../stores/ui";
import api from "../../utils/api";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const commsStore = useCommsStore();
const uiStore = useUiStore();

// Notification bell
const notifOpen = ref(false);
const notifCount = ref(0);
const notifList = ref([]);

async function fetchNotifs() {
  try {
    const res = await api.get("/notifications/inbox/?is_read=false&page_size=10");
    const data = res.data.results || res.data;
    notifList.value = Array.isArray(data) ? data : [];
    notifCount.value = notifList.value.length;
  } catch (_) {}
}

async function openNotification(notification) {
  if (!notification?.is_read) {
    try {
      await api.post(`/notifications/inbox/${notification.id}/mark_read/`);
      notification.is_read = true;
      notifCount.value = Math.max(0, notifCount.value - 1);
    } catch (_) {}
  }
}

function toggleNotif() {
  notifOpen.value = !notifOpen.value;
  if (notifOpen.value) fetchNotifs();
}

// Chat
const chatUnread = computed(() => commsStore.totalUnreadChat);

function goToChat() {
  router.push("/support/chat");
}

// React to FCM push messages
function handleFcmMessage(e) {
  const data = e.detail?.data || {};
  const event = data.event || data.type;

  if (event === "announcement") {
    fetchNotifs();
    // Show in-app toast for the incoming announcement
    const priority = data.priority || 'info';
    const toastType = priority === 'critical' ? 'error' : priority === 'warning' ? 'warning' : 'info';
    uiStore.addToast({
      type: toastType,
      message: `📢 New announcement: ${data.title || 'You have a new announcement'}`,
    });
  }
  if (event === "notification") {
    fetchNotifs();
  }
  if (event === "new_message" || event === "new_conversation") {
    commsStore.fetchConversations();
  }
}

function handleNotificationRefresh() {
  fetchNotifs();
}

// Search functionality
const searchQuery = ref("");
const searchOpen = ref(false);

const toggleSearch = () => {
  searchOpen.value = !searchOpen.value;
  if (searchOpen.value) {
    setTimeout(() => {
      document.querySelector(".search-input")?.focus();
    }, 100);
  }
};

const performSearch = () => {
  if (searchQuery.value.trim()) {
    console.log("Searching for:", searchQuery.value);
  }
};

// Dropdowns
const userOpen = ref(false);
const sosOpen = ref(false);
const sosSending = ref(false);
const sosCategory = ref("emergency");
const sosCustomMsg = ref("");

const SOS_CATEGORIES = [
  { value: "emergency", label: "General Emergency" },
  { value: "robbery", label: "Robbery / Theft" },
  { value: "medical", label: "Medical Emergency" },
  { value: "vehicle", label: "Vehicle Breakdown" },
  { value: "security", label: "Security Threat" },
  { value: "other", label: "Other" },
];

const toggleUser = () => {
  userOpen.value = !userOpen.value;
};

const openSos = () => {
  sosOpen.value = true;
  sosCategory.value = "emergency";
  sosCustomMsg.value = "";
};

const closeSos = () => {
  if (!sosSending.value) sosOpen.value = false;
};

const submitSos = async () => {
  if (sosSending.value) return;
  sosSending.value = true;

  try {
    let lat = null;
    let lng = null;

    if (navigator.geolocation) {
      await new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            lat = position.coords.latitude;
            lng = position.coords.longitude;
            resolve();
          },
          () => resolve(),
          { timeout: 5000, enableHighAccuracy: true },
        );
      });
    }

    const categoryLabel =
      SOS_CATEGORIES.find((item) => item.value === sosCategory.value)?.label ||
      "Emergency";
    const descriptionParts = [categoryLabel];
    if (sosCustomMsg.value.trim()) {
      descriptionParts.push(sosCustomMsg.value.trim());
    }

    await api.post("/comms/tickets/", {
      subject: `SOS: ${categoryLabel}`,
      description: descriptionParts.join(" - "),
      priority: "sos",
      is_sos: true,
      sos_location_lat: lat,
      sos_location_lng: lng,
      raised_by_role: "rider",
    });

    sosOpen.value = false;
    uiStore.addToast({
      type: "warning",
      message: "SOS sent. Support is being alerted immediately.",
    });
  } catch {
    uiStore.addToast({
      type: "danger",
      message: "Failed to send SOS. Please call support directly.",
    });
  } finally {
    sosSending.value = false;
  }
};

// Close dropdowns when clicking outside
const handleDoc = (e) => {
  if (!e.target.closest(".user-menu")) userOpen.value = false;
  if (!e.target.closest(".search-area")) searchOpen.value = false;
  if (!e.target.closest(".notif-area")) notifOpen.value = false;
};

const userAvatar = computed(() => {
  // Check if rider has avatar
  if (authStore.rider?.avatar) {
    return authStore.rider.avatar;
  }
  // Fallback to user avatar
  if (authStore.user?.avatar) {
    return authStore.user.avatar;
  }
  // Generate avatar from initials
  const username =
    authStore.rider?.name ||
    authStore.user?.username ||
    authStore.user?.first_name ||
    "?";
  const initials = username
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(
    initials,
  )}&background=0a3161&color=fff&size=80&bold=true`;
});

const userName = computed(
  () =>
    authStore.rider?.name ||
    authStore.user?.username ||
    authStore.user?.first_name ||
    "User",
);

const userEmail = computed(() => authStore.user?.email || "");

const handleLogout = async () => {
  try {
    await authStore.logout();
    userOpen.value = false;
    router.push("/login");
  } catch (error) {
    console.error("Logout error:", error);
    router.push("/login");
  }
};

onMounted(() => {
  document.addEventListener("click", handleDoc);
  window.addEventListener("fcm-message", handleFcmMessage);
  window.addEventListener("rider-notifications-refresh", handleNotificationRefresh);
  fetchNotifs();
  commsStore.fetchConversations();
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDoc);
  window.removeEventListener("fcm-message", handleFcmMessage);
  window.removeEventListener("rider-notifications-refresh", handleNotificationRefresh);
});
</script>

<template>
  <header class="navbar">
    <!-- Emergency SOS -->
    <div style="position:relative;margin-left:auto;">
      <button class="nav-action nav-sos-btn" @click.stop="openSos" title="Emergency SOS">
        <AlertTriangle :size="18" />
      </button>
    </div>

    <!-- Notification Bell -->
    <div class="notif-area" style="position:relative;">
      <button class="nav-action" @click.stop="toggleNotif" title="Notifications">
        <Bell :size="20" />
        <span v-if="notifCount > 0" class="badge-dot">{{ notifCount }}</span>
      </button>
      <div v-if="notifOpen" class="notif-dropdown">
        <div class="notif-header">Notifications</div>
        <div v-if="!notifList.length" class="notif-empty">No new notifications</div>
        <button
          v-for="n in notifList"
          :key="n.id"
          class="notif-item"
          @click="openNotification(n)"
        >
          <div class="notif-item__title">{{ n.title || "Notification" }}</div>
          <div class="notif-item__body">{{ n.message || "" }}</div>
        </button>
        <router-link to="/notifications" class="notif-footer" @click="notifOpen = false">
          View all notifications
        </router-link>
      </div>
    </div>

    <!-- Chat Badge -->
    <div style="position:relative;">
      <button class="nav-action" @click="goToChat" title="Chat">
        <MessageSquare :size="20" />
        <span v-if="chatUnread > 0" class="badge-dot">{{ chatUnread }}</span>
      </button>
    </div>

    <!-- Search -->
    <div class="search-icon-wrapper search-area">
      <button class="nav-action" @click.stop="toggleSearch" title="Search">
        <Search :size="20" />
      </button>

      <div v-if="searchOpen" class="search-dropdown">
        <div class="search-wrapper">
          <Search :size="18" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="Search..."
            @keyup.enter="performSearch"
          />
        </div>
      </div>
    </div>

    <!-- User Menu -->
    <div class="user-menu">
      <button class="user-button" @click.stop="toggleUser">
        <img :src="userAvatar" :alt="userName" class="user-avatar" />
        <div class="user-info">
          <div class="user-name">{{ userName }}</div>
          <div class="user-email">{{ userEmail }}</div>
        </div>
        <ChevronDown :size="18" class="chevron" :class="{ open: userOpen }" />
      </button>

      <!-- User Dropdown -->
      <div v-if="userOpen" class="user-dropdown">
        <div class="dropdown-header">
          <img :src="userAvatar" :alt="userName" class="dropdown-avatar" />
          <div>
            <div class="dropdown-user-name">{{ userName }}</div>
            <div class="dropdown-user-email">{{ userEmail }}</div>
          </div>
        </div>
        <div class="dropdown-divider"></div>
        <router-link
          to="/profile"
          class="dropdown-item"
          @click="userOpen = false"
        >
          <User :size="16" />
          <span>Profile</span>
        </router-link>
        <router-link
          to="/settings"
          class="dropdown-item"
          @click="userOpen = false"
        >
          <Settings :size="16" />
          <span>Settings</span>
        </router-link>
        <div class="dropdown-divider"></div>
        <button class="dropdown-item logout" @click="handleLogout">
          <LogOut :size="16" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="sos-fade">
      <div v-if="sosOpen" class="sos-overlay" @click.self="closeSos">
        <section class="sos-modal" role="dialog" aria-modal="true" aria-labelledby="sos-title">
          <div class="sos-modal-header">
            <AlertTriangle :size="22" class="sos-icon-shake" />
            <h2 id="sos-title">Emergency SOS</h2>
          </div>

          <div class="sos-modal-body">
            <p class="sos-warning">
              This will immediately alert available support agents. Only use this for genuine emergencies.
            </p>

            <div class="sos-field">
              <label class="sos-label">Emergency Type</label>
              <select v-model="sosCategory" class="sos-select">
                <option v-for="item in SOS_CATEGORIES" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </div>

            <div class="sos-field">
              <label class="sos-label">Additional Details</label>
              <textarea
                v-model="sosCustomMsg"
                rows="3"
                maxlength="300"
                class="sos-textarea"
                placeholder="Briefly describe what is happening"
              ></textarea>
            </div>
          </div>

          <footer class="sos-modal-footer">
            <button class="sos-btn-cancel" :disabled="sosSending" @click="closeSos">
              Cancel
            </button>
            <button class="sos-btn-confirm" :disabled="sosSending" @click="submitSos">
              {{ sosSending ? "Sending..." : "Send Emergency Alert" }}
            </button>
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
:root {
  --navbar-height: 64px;
  --primary-color: #4f46e5;
  --text-primary: #1e293b;
  --text-secondary: #64748b;
  --border-color: #e2e8f0;
  --bg-color: #ffffff;
  --hover-bg: #f8fafc;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 2rem;
  width: 100%;
  flex: 1;
  padding: 0 1.5rem;
}

/* Main Navigation Links */
.main-links {
  display: flex;
  align-items: center;
  gap: 0;
  flex: 1;
  margin: 0;
  padding: 0;
  list-style: none;
}

.main-link {
  display: inline-flex;
  align-items: center;
  padding: 0.75rem 1rem;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.9375rem;
  font-weight: 500;
  transition: all 0.2s ease;
  border-bottom: 3px solid transparent;
  white-space: nowrap;
}

.main-link:hover {
  color: var(--primary-color);
  border-bottom-color: rgba(79, 70, 229, 0.2);
}

.main-link.active {
  color: var(--primary-color);
  border-bottom-color: var(--primary-color);
  font-weight: 600;
}

/* Notification badge dot */
.badge-dot {
  position: absolute;
  top: 4px; right: 4px;
  min-width: 16px; height: 16px;
  background: #ef4444; color: #fff;
  font-size: 0.6rem; font-weight: 700;
  border-radius: 999px; display: flex;
  align-items: center; justify-content: center;
  padding: 0 3px;
}

.nav-sos-btn {
  color: #fff;
  background: #dc2626;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(220, 38, 38, 0.4);
}

.nav-sos-btn:hover {
  color: #fff;
  background: #b91c1c;
  box-shadow: 0 3px 12px rgba(220, 38, 38, 0.55);
}

/* Notification dropdown */
.notif-dropdown {
  position: absolute;
  top: 100%; right: 0; margin-top: .5rem;
  background: #fff; border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0,0,0,.1);
  min-width: 300px; max-height: 400px;
  overflow-y: auto; z-index: 9998;
  border: 1px solid var(--border-color);
}
.notif-header {
  padding: .75rem 1rem;
  font-weight: 700; font-size: .9rem;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-color);
}
.notif-empty { padding: 1.5rem 1rem; color: var(--text-secondary); font-size: .875rem; text-align: center; }
.notif-item {
  padding: .75rem 1rem;
  border-bottom: 1px solid var(--border-color);
}
.notif-item__title { font-weight: 600; font-size: .875rem; color: var(--text-primary); }
.notif-item__body { font-size: .8rem; color: var(--text-secondary); }
.notif-footer {
  display: block; padding: .6rem 1rem;
  text-align: center; font-size: .8rem;
  color: #4f46e5; text-decoration: none;
  font-weight: 600;
}
.notif-footer:hover { background: #f8fafc; }

/* Search */
.search-icon-wrapper {
  position: relative;
}

.nav-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.nav-action:hover {
  background-color: var(--hover-bg);
  color: var(--text-primary);
}

.search-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  min-width: 300px;
  z-index: 9998;
  border: 1px solid var(--border-color);
}

.search-wrapper {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  gap: 0.75rem;
}

.search-icon {
  color: var(--text-secondary);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.9375rem;
  color: var(--text-primary);
  width: 100%;
  background: transparent;
}

.search-input::placeholder {
  color: #cbd5e1;
}

/* Spacer */
.navbar-spacer {
  flex: 1;
}

/* User Menu */
.user-menu {
  position: relative;
  margin-left: 1rem;
}

.user-button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem 0.5rem 0.5rem;
  border: 1px solid var(--border-color);
  background: var(--hover-bg);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: var(--text-primary);
}

.user-button:hover {
  background-color: var(--bg-color);
  border-color: var(--primary-color);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info {
  display: flex;
  flex-direction: column;
  text-align: left;
  gap: 0.125rem;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.user-email {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.chevron {
  color: var(--text-secondary);
  transition: transform 0.2s ease;
}

.chevron.open {
  transform: rotate(180deg);
}

/* User Dropdown */
.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  min-width: 280px;
  z-index: 9998;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.dropdown-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--hover-bg);
  border-bottom: 1px solid var(--border-color);
}

.dropdown-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.dropdown-user-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
}

.dropdown-user-email {
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.dropdown-divider {
  height: 1px;
  background-color: var(--border-color);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: none;
  background: transparent;
  color: var(--text-primary);
  text-decoration: none;
  cursor: pointer;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  text-align: left;
}

.dropdown-item:hover {
  background-color: var(--hover-bg);
  color: var(--primary-color);
}

/* Premium topbar visuals without behavior changes */
.navbar {
  background: #ffffff;
  border: none !important;
  box-shadow: 0 8px 24px rgba(10, 49, 97, 0.08);
  border-radius: 14px;
}

.icon-btn {
  border-radius: 12px;
  border: none !important;
  background: #fff;
  box-shadow: 0 0 0 1px rgba(10, 49, 97, 0.14) inset;
}

.icon-btn:hover {
  box-shadow: 0 6px 16px rgba(10, 49, 97, 0.12);
}

.notif-dropdown,
.search-dropdown,
.user-dropdown {
  border-radius: 14px;
  border: none !important;
  box-shadow: 0 14px 28px rgba(10, 49, 97, 0.14);
}

.user-button {
  border-radius: 12px;
  background: #ffffff;
  border: none !important;
  box-shadow: 0 0 0 1px rgba(10, 49, 97, 0.14) inset;
}

.user-name {
  color: #0a3161;
}

.dropdown-item.logout {
  color: #dc2626;
}

.dropdown-item.logout:hover {
  background-color: rgba(220, 38, 38, 0.05);
}

.dropdown-item svg {
  flex-shrink: 0;
}

.sos-overlay {
  position: fixed;
  inset: 0;
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(3px);
}

.sos-modal {
  width: 100%;
  max-width: 440px;
  overflow: hidden;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.sos-modal-header {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 1rem 1.25rem;
  background: #dc2626;
  color: #fff;
}

.sos-modal-header h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
}

.sos-warning {
  margin: 0 0 1rem;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 0.65rem 0.85rem;
  background: #fef2f2;
  color: #64748b;
  font-size: 0.82rem;
  line-height: 1.5;
}

.sos-modal-body {
  padding: 1.25rem;
}

.sos-field {
  margin-bottom: 1rem;
}

.sos-label {
  display: block;
  margin-bottom: 0.35rem;
  color: #374151;
  font-size: 0.8rem;
  font-weight: 600;
}

.sos-select,
.sos-textarea {
  width: 100%;
  resize: none;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
  background: #fff;
  color: #1e293b;
  font-size: 0.875rem;
}

.sos-modal-footer {
  display: flex;
  gap: 0.75rem;
  border-top: 1px solid #f1f5f9;
  padding: 1rem 1.25rem;
  background: #fafafa;
}

.sos-btn-cancel {
  flex: 1;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 0.6rem;
  background: #fff;
  color: #374151;
  font-size: 0.875rem;
  font-weight: 600;
}

.sos-btn-confirm {
  flex: 2;
  border: 0;
  border-radius: 8px;
  padding: 0.6rem;
  background: #dc2626;
  color: white;
  font-size: 0.875rem;
  font-weight: 700;
}

.sos-btn-cancel:disabled,
.sos-btn-confirm:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

@keyframes shake {
  0%, 100% { transform: rotate(0deg); }
  20% { transform: rotate(-12deg); }
  40% { transform: rotate(12deg); }
  60% { transform: rotate(-8deg); }
  80% { transform: rotate(8deg); }
}

.sos-icon-shake {
  animation: shake 1.2s ease-in-out infinite;
}

.sos-fade-enter-active,
.sos-fade-leave-active {
  transition: opacity 0.18s ease;
}

.sos-fade-enter-from,
.sos-fade-leave-to {
  opacity: 0;
}

/* Responsive */
@media (max-width: 1024px) {
  .main-links {
    flex: 0;
    gap: 0.5rem;
  }

  .main-link {
    padding: 0.5rem 0.75rem;
    font-size: 0.875rem;
  }
}

@media (max-width: 768px) {
  .navbar {
    gap: 1rem;
    padding: 0 1rem;
  }

  .main-links {
    display: none;
  }

  .search-dropdown {
    min-width: 250px;
  }

  .user-info {
    display: none;
  }

  .user-button {
    padding: 0.5rem;
  }
}
</style>
