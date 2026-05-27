<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">📦 Recent Activity</div>
    </div>
    <div class="card-body">
      <div v-if="activities && activities.length > 0" class="activity-list">
        <div
          v-for="(activity, index) in activities.slice(0, 5)"
          :key="index"
          class="activity-item"
        >
          <div class="activity-icon" :class="`icon-${activity.type}`">
            {{ getIcon(activity.type) }}
          </div>
          <div class="activity-content">
            <div class="activity-title">
              {{ activity.message || activity.description }}
            </div>
            <div class="activity-meta">
              <span class="activity-date">{{
                activity.date || activity.time
              }}</span>
              <span v-if="activity.amount" class="activity-amount">{{
                activity.amount
              }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <div style="font-size: 3rem; margin-bottom: 1rem">📭</div>
        <p style="color: #64748b; text-align: center">No recent activity</p>
      </div>
      <button
        class="btn-secondary"
        @click="$emit('action')"
        style="margin-top: 1rem"
      >
        View All Orders →
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({ activities: Array });
defineEmits(["action"]);
const getIcon = (type) => {
  const icons = {
    delivery: "📦",
    payout: "💰",
    rating: "⭐",
    alert: "⚠️",
    earning: "💵",
    bonus: "🎁",
  };
  return icons[type] || "📌";
};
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
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  border-color: var(--kpy-accent);
}

.card-header {
  padding: 1rem;
  background: linear-gradient(135deg, #64748b 0%, #475569 100%);
  color: white;
}

.card-title {
  font-size: 0.95rem;
  font-weight: 700;
}

.card-body {
  padding: 1rem;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
}

.activity-item:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.activity-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
  margin-top: 0.2rem;
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #0a3161;
  margin-bottom: 0.25rem;
}

.activity-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.8rem;
}

.activity-date {
  color: #94a3b8;
}

.activity-amount {
  color: #22c55e;
  font-weight: 600;
}

.empty-state {
  text-align: center;
  padding: 1.5rem 0;
}

.btn-secondary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  background: #f1f5f9;
  color: #0a3161;
  width: 100%;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: #e2e8f0;
  transform: translateY(-1px);
}

@media (max-width: 640px) {
  .card-body {
    padding: 0.75rem;
  }

  .activity-item {
    padding: 0.6rem;
    gap: 0.6rem;
  }

  .activity-icon {
    font-size: 1.1rem;
  }

  .activity-title {
    font-size: 0.85rem;
  }

  .activity-meta {
    font-size: 0.75rem;
  }
}
</style>
