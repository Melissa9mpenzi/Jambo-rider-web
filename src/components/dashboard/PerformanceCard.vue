<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">Performance</div>
    </div>

    <div class="card-body">
      <div class="tier-badge">
        <span class="tier-icon">{{ tier.icon }}</span>
        <div>
          <div class="tier-name">{{ tier.label }}</div>
          <p class="tier-subtitle">{{ tier.description }}</p>
        </div>
      </div>

      <div class="metrics-grid">
        <div class="metric">
          <span class="metric-label">Available Orders</span>
          <span class="metric-value">{{ performance?.availableOrders ?? 0 }}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Active Deliveries</span>
          <span class="metric-value">{{ performance?.activeDeliveries ?? 0 }}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Completed Deliveries</span>
          <span class="metric-value">{{ performance?.completedDeliveries ?? 0 }}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Success Rate</span>
          <span class="metric-value">{{ performance?.successRate ?? 0 }}%</span>
        </div>
      </div>
    </div>

    <div class="card-footer">
      <button
        class="btn btn-primary"
        @click="$emit('action', 'view-orders')"
      >
        View Available Orders
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  performance: {
    type: Object,
    default: () => ({}),
  },
});

defineEmits(["action"]);

const tier = computed(() => {
  const completed = Number(props.performance?.completedDeliveries || 0);
  if (completed >= 100) {
    return {
      icon: "🏆",
      label: "Experienced Rider",
      description: "You have a strong delivery record on the platform.",
    };
  }
  if (completed >= 20) {
    return {
      icon: "⭐",
      label: "Growing Rider",
      description: "Keep completing deliveries to build your rider profile.",
    };
  }
  return {
    icon: "🚚",
    label: "Active Rider",
    description: "Start accepting orders to build your performance history.",
  };
});
</script>

<style scoped>
.card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  width: 100%;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  color: white;
}

.card-title {
  font-size: 1.125rem;
  font-weight: 700;
  margin: 0;
}

.card-body {
  padding: 1.5rem;
}

.tier-badge {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: linear-gradient(135deg, #0a3161, #1e5a8e);
  border-radius: 10px;
  color: white;
  margin-bottom: 1.5rem;
}

.tier-icon {
  font-size: 2rem;
}

.tier-name {
  font-weight: 700;
  font-size: 0.95rem;
  margin-bottom: 0.25rem;
}

.tier-subtitle {
  font-size: 0.8rem;
  opacity: 0.9;
  margin: 0;
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.metric {
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
  text-align: center;
}

.metric-label {
  font-size: 0.75rem;
  color: #666;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.5rem;
}

.metric-value {
  font-size: 1.5rem;
  font-weight: 800;
  color: #3b82f6;
}

.card-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #f3f4f6;
  display: flex;
  gap: 0.75rem;
}

.btn {
  flex: 1;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
  transform: translateY(-2px);
}
</style>
