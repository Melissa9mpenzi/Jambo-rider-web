<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">👤 Profile Information</div>
      <span class="card-badge">EDIT</span>
    </div>
    <div class="card-body">
      <div class="profile-section">
        <div class="avatar">{{ initials }}</div>
        <div class="profile-name">{{ profile?.name || "User Profile" }}</div>
      </div>
      <div class="info-grid">
        <div class="info-row">
          <span class="info-label">Email</span>
          <span class="info-value">{{ profile?.email || "Not set" }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Phone</span>
          <span class="info-value">{{ profile?.phone || "Not set" }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Status</span>
          <span
            class="info-value"
            :style="{ color: profile?.verified ? '#22c55e' : '#f59e0b' }"
            >{{ profile?.verified ? "✓ Verified" : "⏳ Pending" }}</span
          >
        </div>
        <div class="info-row">
          <span class="info-label">Account Age</span>
          <span class="info-value">{{ accountAge }}</span>
        </div>
      </div>
      <button class="btn-secondary" @click="handleEditClick">
        Edit Profile →
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({ profile: Object });
const emit = defineEmits(["edit-profile"]);

const handleEditClick = () => {
  console.log("✓ Button clicked, emitting edit-profile event");
  emit("edit-profile");
};

const initials = computed(() => {
  if (props.profile?.name) {
    return props.profile.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  }
  return "JS";
});

const accountAge = computed(() => {
  if (!props.profile?.created_at) return "Not available";
  const createdDate = new Date(props.profile.created_at);
  if (Number.isNaN(createdDate.getTime())) return "Not available";
  const diffDays = Math.max(
    0,
    Math.ceil((Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24)),
  );
  return `${diffDays} day${diffDays === 1 ? "" : "s"}`;
});
</script>

<style scoped>
.card {
  background: white;
  border-radius: 12px;
  padding: 0;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
  border: 2px solid transparent;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: var(--kpy-accent, #ffa500);
}
.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card-title {
  font-size: 1rem;
  font-weight: 700;
}
.card-badge {
  padding: 0.375rem 0.75rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  background: white;
  color: #7c3aed;
}
.card-body {
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}
.profile-section {
  text-align: center;
  margin-bottom: 1.5rem;
}
.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 auto 0.75rem;
}
.profile-name {
  font-size: 1.1rem;
  font-weight: 700;
  color: #0a3161;
}
.info-grid {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 1rem 0;
}
.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.9rem;
  gap: 1rem;
}
.info-row:last-child {
  border-bottom: none;
}
.info-label {
  color: #64748b;
  font-weight: 600;
  flex: 0 0 auto;
}
.info-value {
  font-weight: 700;
  color: #0a3161;
  text-align: right;
  flex: 1;
}
.btn-secondary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: auto;
  background: #f1f5f9;
  color: #0a3161;
}
.btn-secondary:hover {
  background: #e2e8f0;
}
</style>
