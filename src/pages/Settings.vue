<script setup>
import { computed, onMounted, ref } from "vue";
import { Bell, Globe, Lock, Save, ShieldCheck } from "lucide-vue-next";
import api from "@/utils/api";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";

const auth = useAuthStore();
const ui = useUiStore();

const profile = ref(null);
const topics = ref([]);
const preferences = ref([]);
const loading = ref(true);
const savingProfile = ref(false);
const savingPreferenceKey = ref("");
const changingPassword = ref(false);
const error = ref("");

const profileForm = ref({
  phone_number: "",
  language: "en",
});

const passwordForm = ref({
  old_password: "",
  new_password: "",
  confirm_password: "",
});

const riderName = computed(
  () => auth.rider?.name || auth.user?.first_name || auth.user?.username || "Rider",
);

const activeTopics = computed(() =>
  topics.value.filter((topic) => !topic.status_code || topic.status_code === "active"),
);

const channels = [
  { code: "email", label: "Email" },
  { code: "sms", label: "SMS" },
  { code: "push", label: "Push" },
  { code: "whatsapp", label: "WhatsApp" },
];

const preferenceKey = (topicId, channel) => `${topicId}:${channel}`;

const findPreference = (topicId, channel) =>
  preferences.value.find(
    (pref) => Number(pref.topic) === Number(topicId) && pref.channel === channel,
  );

const isEnabled = (topicId, channel) => {
  const pref = findPreference(topicId, channel);
  return pref ? pref.is_enabled : true;
};

const loadSettings = async () => {
  loading.value = true;
  error.value = "";
  try {
    const [profileRes, topicsRes, preferencesRes] = await Promise.all([
      api.get("/users/profile/me/"),
      api.get("/notifications/topics/", { params: { page_size: 100 } }),
      api.get("/notifications/preferences/", { params: { page_size: 500 } }),
    ]);

    profile.value = profileRes.data;
    profileForm.value = {
      phone_number: profileRes.data?.phone_number || "",
      language: profileRes.data?.language || "en",
    };
    topics.value = topicsRes.data.results || topicsRes.data || [];
    preferences.value = preferencesRes.data.results || preferencesRes.data || [];
  } catch (err) {
    error.value =
      err.response?.data?.detail ||
      err.response?.data?.error ||
      "Failed to load settings.";
  } finally {
    loading.value = false;
  }
};

const saveProfile = async () => {
  savingProfile.value = true;
  try {
    const res = await api.patch("/users/profile/update_me/", profileForm.value);
    profile.value = res.data;
    ui.addToast({ type: "success", message: "Preferences updated successfully." });
  } catch (err) {
    ui.addToast({
      type: "danger",
      message:
        err.response?.data?.phone_number?.[0] ||
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Failed to update preferences.",
    });
  } finally {
    savingProfile.value = false;
  }
};

const togglePreference = async (topic, channel) => {
  const key = preferenceKey(topic.topic_id || topic.id, channel);
  savingPreferenceKey.value = key;
  const topicId = topic.topic_id || topic.id;
  const current = findPreference(topicId, channel);
  const nextEnabled = !isEnabled(topicId, channel);

  try {
    if (current) {
      const res = await api.patch(
        `/notifications/preferences/${current.preference_id}/`,
        { is_enabled: nextEnabled },
      );
      Object.assign(current, res.data);
    } else {
      const res = await api.post("/notifications/preferences/", {
        topic: topicId,
        channel,
        is_enabled: nextEnabled,
      });
      preferences.value.push(res.data);
    }
  } catch (err) {
    ui.addToast({
      type: "danger",
      message:
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Failed to update notification preference.",
    });
  } finally {
    savingPreferenceKey.value = "";
  }
};

const changePassword = async () => {
  changingPassword.value = true;
  try {
    await api.post("/users/auth/change-password/", passwordForm.value);
    passwordForm.value = {
      old_password: "",
      new_password: "",
      confirm_password: "",
    };
    ui.addToast({ type: "success", message: "Password changed successfully." });
  } catch (err) {
    ui.addToast({
      type: "danger",
      message:
        err.response?.data?.error ||
        err.response?.data?.confirm_password?.[0] ||
        "Failed to change password.",
    });
  } finally {
    changingPassword.value = false;
  }
};

onMounted(loadSettings);
</script>

<template>
  <div class="settings-page">
    <header class="hero">
      <div>
        <p>Account Settings</p>
        <h1>{{ riderName }}</h1>
        <span>{{ auth.user?.email }}</span>
      </div>
      <ShieldCheck :size="34" />
    </header>

    <div v-if="loading" class="state-card">Loading settings...</div>
    <div v-else-if="error" class="state-card error">{{ error }}</div>

    <template v-else>
      <section class="panel">
        <div class="panel-heading">
          <Globe :size="18" />
          <h2>Profile Preferences</h2>
        </div>
        <div class="form-grid">
          <label>
            Phone number
            <input v-model="profileForm.phone_number" type="tel" />
          </label>
          <label>
            Language
            <select v-model="profileForm.language">
              <option value="en">English</option>
              <option value="sw">Swahili</option>
              <option value="lu">Luganda</option>
            </select>
          </label>
        </div>
        <button class="primary-btn" :disabled="savingProfile" @click="saveProfile">
          <Save :size="16" />
          {{ savingProfile ? "Saving..." : "Save Preferences" }}
        </button>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <Lock :size="18" />
          <h2>Change Password</h2>
        </div>
        <div class="form-grid password-grid">
          <label>
            Current password
            <input v-model="passwordForm.old_password" type="password" />
          </label>
          <label>
            New password
            <input v-model="passwordForm.new_password" type="password" />
          </label>
          <label>
            Confirm new password
            <input v-model="passwordForm.confirm_password" type="password" />
          </label>
        </div>
        <button
          class="primary-btn"
          :disabled="
            changingPassword ||
            !passwordForm.old_password ||
            !passwordForm.new_password ||
            !passwordForm.confirm_password
          "
          @click="changePassword"
        >
          <Lock :size="16" />
          {{ changingPassword ? "Updating..." : "Update Password" }}
        </button>
      </section>
    </template>
  </div>
</template>

<style scoped>
.settings-page {
  display: grid;
  gap: 1.25rem;
}

.hero,
.panel,
.state-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
}

.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  background:
    radial-gradient(circle at top right, rgba(14, 165, 233, 0.16), transparent 32%),
    linear-gradient(135deg, #0f172a, #0a3161);
  color: white;
}

.hero p,
.hero span {
  margin: 0;
  color: rgba(255, 255, 255, 0.72);
}

.hero h1 {
  margin: 0.25rem 0;
  font-size: 1.8rem;
}

.panel {
  padding: 1.25rem;
}

.panel-heading {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 1rem;
}

.panel-heading h2 {
  margin: 0;
  font-size: 1.05rem;
}

.panel-copy {
  color: #64748b;
  margin: -0.25rem 0 1rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.password-grid {
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

label {
  display: grid;
  gap: 0.35rem;
  color: #475569;
  font-size: 0.9rem;
  font-weight: 600;
}

input,
select {
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 0.7rem 0.8rem;
  background: #f8fafc;
}

.primary-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border: none;
  border-radius: 999px;
  background: #0a3161;
  color: white;
  padding: 0.7rem 1rem;
  font-weight: 700;
}

.primary-btn:disabled {
  opacity: 0.6;
}

.topic-list {
  display: grid;
  gap: 0.85rem;
}

.topic-list article {
  display: grid;
  gap: 0.8rem;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 1rem;
}

.topic-list strong,
.topic-list span {
  display: block;
}

.topic-list span {
  color: #64748b;
  font-size: 0.88rem;
}

.channel-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.channel-grid button {
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #475569;
  border-radius: 999px;
  padding: 0.4rem 0.75rem;
}

.channel-grid button.enabled {
  border-color: #0a3161;
  background: #dbeafe;
  color: #0a3161;
  font-weight: 700;
}

.state-card,
.empty-row {
  padding: 1rem;
  color: #64748b;
}

.state-card.error {
  color: #b91c1c;
}
</style>
