<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">Earnings & Payouts</div>
    </div>

    <div class="card-body">
      <div class="earnings-metric">
        <div class="metric-value">{{ earnings?.weeklyTotal || "—" }}</div>
        <p class="metric-label">This Week's Total Earnings</p>
      </div>

      <div class="mini-chart" aria-label="Weekly earnings trend">
        <div
          v-for="(bar, index) in chartBars"
          :key="index"
          class="chart-bar"
          :style="{ height: `${bar}%` }"
        ></div>
      </div>

      <div class="earnings-breakdown">
        <div class="breakdown-item">
          <span class="breakdown-label">Base Fare</span>
          <span class="breakdown-value">{{ earnings?.baseFare || "—" }}</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-label">Tips</span>
          <span class="breakdown-value">{{ earnings?.tips || "—" }}</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-label">Bonuses</span>
          <span class="breakdown-value">{{ earnings?.bonuses || "—" }}</span>
        </div>
        <div class="breakdown-item">
          <span class="breakdown-label">Next Payout</span>
          <span class="breakdown-value">{{ earnings?.nextPayout || "On request" }}</span>
        </div>
      </div>
    </div>

    <div class="card-footer">
      <button class="btn btn-primary" @click="$emit('action', 'view-earnings')">
        View Detailed Earnings
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  earnings: {
    type: Object,
    default: () => ({}),
  },
});

defineEmits(["action"]);

const chartBars = computed(() => {
  const bars = props.earnings?.chartBars;
  if (Array.isArray(bars) && bars.length > 0) {
    return bars.map((value) => Math.max(8, Math.min(Number(value) || 0, 100)));
  }
  return [8, 8, 8, 8, 8, 8, 8];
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
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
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

.earnings-metric {
  text-align: center;
  margin-bottom: 1.5rem;
}

.metric-value {
  font-size: 2rem;
  font-weight: 800;
  color: #0a3161;
  line-height: 1.2;
}

.metric-label {
  font-size: 0.875rem;
  color: #666;
  margin: 0.5rem 0 0 0;
}

.mini-chart {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 80px;
  background: linear-gradient(to top, #fff3e0 0%, transparent 100%);
  border-radius: 8px;
  padding: 0 8px;
  margin-bottom: 1.5rem;
}

.chart-bar {
  flex: 1;
  width: 10px;
  background: linear-gradient(to top, #f59e0b, #fbbf24);
  border-radius: 4px 4px 0 0;
  transition: all 0.3s;
  margin: 0 2px;
}

.chart-bar:hover {
  background: linear-gradient(to top, #d97706, #f59e0b);
  filter: brightness(1.1);
}

.earnings-breakdown {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
  font-size: 0.875rem;
}

.breakdown-label {
  color: #666;
  font-weight: 500;
}

.breakdown-value {
  font-weight: 700;
  color: #1f2937;
  text-align: right;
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
  background: #f59e0b;
  color: white;
}

.btn-primary:hover {
  background: #d97706;
  transform: translateY(-2px);
}
</style>
