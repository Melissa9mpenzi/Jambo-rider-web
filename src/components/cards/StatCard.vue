<script setup>
defineProps({
  icon: {
    type: null,
    required: true,
  },
  value: {
    type: [String, Number],
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  sublabel: {
    type: String,
    default: "",
  },
  iconBgClass: {
    type: String,
    default: "bg-primary bg-opacity-10 text-primary",
  },
  trend: {
    type: String,
    default: null,
  },
  trendValue: {
    type: String,
    default: "",
  },
});
</script>

<template>
  <div class="stat-card">
    <div class="stat-icon" :class="iconBgClass">
      <component :is="icon" :size="24" />
    </div>
    <div class="stat-content">
      <div class="stat-value">{{ value }}</div>
      <div class="stat-label">{{ label }}</div>
      <div v-if="trend" class="stat-trend" :class="trend">
        {{ trendValue }}
      </div>
      <small v-else-if="sublabel" class="stat-sublabel">{{ sublabel }}</small>
    </div>
  </div>
</template>

<style scoped>
.stat-card {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.stat-card:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 0.5rem;
  flex-shrink: 0;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 1;
}

.stat-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #64748b;
}

.stat-sublabel {
  font-size: 0.75rem;
  color: #94a3b8;
  display: block;
  margin-top: 0.25rem;
}

.stat-trend {
  font-size: 0.8125rem;
  font-weight: 600;
  margin-top: 0.25rem;
}

.stat-trend.positive {
  color: #16a34a;
}

.stat-trend.negative {
  color: #dc2626;
}

.stat-trend.neutral {
  color: #f59e0b;
}

/* Icon Color Variants */
.bg-primary {
  background: rgba(79, 70, 229, 0.1);
  color: #4f46e5;
}

.bg-success {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.bg-warning {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.bg-danger {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.bg-info {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.bg-opacity-10 {
  opacity: 0.1;
}
</style>
