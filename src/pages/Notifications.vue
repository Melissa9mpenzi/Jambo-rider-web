<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import { Bell, CheckCircle, Megaphone } from "lucide-vue-next";
import api from "@/utils/api";
import { useAnnouncementsStore } from "@/stores/announcements";

const announcementsStore = useAnnouncementsStore();
const inbox = ref([]);
const loadingInbox = ref(false);
const inboxError = ref("");

const unreadCount = computed(() => inbox.value.filter((item) => !item.is_read).length);
const announcements = computed(() => announcementsStore.announcements);

const loadInbox = async () => {
  loadingInbox.value = true;
  inboxError.value = "";
  try {
    const res = await api.get("/notifications/inbox/");
    inbox.value = res.data.results || res.data || [];
  } catch (err) {
    inboxError.value =
      err.response?.data?.detail || "Failed to load notifications.";
  } finally {
    loadingInbox.value = false;
  }
};

const markRead = async (item) => {
  if (item.is_read) return;
  await api.post(`/notifications/inbox/${item.id}/mark_read/`);
  item.is_read = true;
};

const markAllRead = async () => {
  await api.post("/notifications/inbox/mark_all_read/");
  inbox.value = inbox.value.map((item) => ({ ...item, is_read: true }));
};

const markAnnouncementRead = async (announcement) => {
  if (!announcement.is_read) {
    await announcementsStore.markRead(announcement.id);
  }
};

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

onMounted(async () => {
  await Promise.all([loadInbox(), announcementsStore.fetchAnnouncements()]);
  window.addEventListener("rider-notifications-refresh", handleNotificationRefresh);
});

onBeforeUnmount(() => {
  window.removeEventListener("rider-notifications-refresh", handleNotificationRefresh);
});

const handleNotificationRefresh = async () => {
  await Promise.all([loadInbox(), announcementsStore.fetchAnnouncements()]);
};
</script>

<template>
  <div class="notifications-page">
    <header class="hero">
      <div>
        <p>Notifications</p>
        <h1>Your inbox and platform announcements</h1>
      </div>
      <button v-if="unreadCount > 0" @click="markAllRead">
        <CheckCircle :size="16" />
        Mark all read
      </button>
    </header>

    <section class="panel">
      <div class="panel-heading">
        <Bell :size="18" />
        <h2>Inbox</h2>
        <span>{{ unreadCount }} unread</span>
      </div>
      <div v-if="loadingInbox" class="empty-row">Loading notifications...</div>
      <div v-else-if="inboxError" class="empty-row error">{{ inboxError }}</div>
      <div v-else-if="!inbox.length" class="empty-row">
        No notifications yet.
      </div>
      <div v-else class="item-list">
        <button
          v-for="item in inbox"
          :key="item.id"
          :class="{ unread: !item.is_read }"
          @click="markRead(item)"
        >
          <div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.message }}</p>
          </div>
          <time>{{ formatDate(item.created_at) }}</time>
        </button>
      </div>
    </section>

    <section class="panel">
      <div class="panel-heading">
        <Megaphone :size="18" />
        <h2>Announcements</h2>
      </div>
      <div v-if="announcementsStore.loading" class="empty-row">
        Loading announcements...
      </div>
      <div v-else-if="!announcements.length" class="empty-row">
        No announcements yet.
      </div>
      <div v-else class="item-list">
        <button
          v-for="announcement in announcements"
          :key="announcement.id"
          :class="{ unread: !announcement.is_read }"
          @click="markAnnouncementRead(announcement)"
        >
          <div>
            <strong>{{ announcement.title }}</strong>
            <p>{{ announcement.body }}</p>
          </div>
          <time>{{ formatDate(announcement.published_at || announcement.created_at) }}</time>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.notifications-page {
  display: grid;
  gap: 1.25rem;
}

.hero,
.panel {
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  background: white;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
}

.hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background:
    radial-gradient(circle at top right, rgba(14, 165, 233, 0.18), transparent 30%),
    linear-gradient(135deg, #0f172a, #0a3161);
  color: white;
}

.hero p {
  margin: 0 0 0.25rem;
  color: rgba(255, 255, 255, 0.72);
}

.hero h1 {
  margin: 0;
  font-size: 1.6rem;
}

.hero button {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border: none;
  border-radius: 999px;
  background: white;
  color: #0a3161;
  padding: 0.65rem 0.9rem;
  font-weight: 700;
}

.panel {
  padding: 1.25rem;
}

.panel-heading {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.panel-heading h2 {
  margin: 0;
  font-size: 1.05rem;
}

.panel-heading span {
  margin-left: auto;
  color: #64748b;
  font-size: 0.85rem;
}

.item-list {
  display: grid;
  gap: 0.75rem;
}

.item-list button {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  text-align: left;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
  padding: 1rem;
}

.item-list button.unread {
  background: #eff6ff;
  border-color: #93c5fd;
}

.item-list strong,
.item-list p {
  display: block;
}

.item-list p {
  margin: 0.25rem 0 0;
  color: #64748b;
}

.item-list time {
  color: #94a3b8;
  font-size: 0.8rem;
  white-space: nowrap;
}

.empty-row {
  color: #64748b;
}

.empty-row.error {
  color: #b91c1c;
}

@media (max-width: 700px) {
  .hero,
  .item-list button {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
