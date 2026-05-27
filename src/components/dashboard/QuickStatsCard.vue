<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">Quick Stats</div>
    </div>
    <div class="card-body">
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-icon">💵</div>
          <div class="stat-value">{{ stats.earned }}</div>
          <div class="stat-label">Earned This Week</div>
          <div class="stat-trend" :class="{ positive: stats.earnedChange > 0 }">
            {{ stats.earnedChangeLabel }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-icon">⏳</div>
          <div class="stat-value">{{ stats.payoutsPending }}</div>
          <div class="stat-label">Available Balance</div>
          <a href="#" class="stat-link" @click.prevent="$emit('view-payouts')">
            View payouts →
          </a>
        </div>
        <div class="stat-item">
          <div class="stat-icon">⭐</div>
          <div class="stat-value">{{ stats.rating }}</div>
          <div class="stat-label">Your Rating</div>
          <div class="stat-trend">({{ stats.reviewCount }} reviews)</div>
        </div>
        <div class="stat-item">
          <div class="stat-icon">👍</div>
          <div class="stat-value">{{ stats.reviewPositive }}%</div>
          <div class="stat-label">Positive Feedback</div>
          <div class="stat-trend">4 and 5 star ratings</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  stats: {
    type: Object,
    default: () => ({
      earned: "—",
      earnedChange: 0,
      earnedChangeLabel: "No comparison yet",
      payoutsPending: "—",
      rating: "—",
      reviewCount: 0,
      reviewPositive: 0,
    }),
  },
});

defineEmits(["view-payouts"]);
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
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.stat-item {
  background: #f8fafc;
  border-radius: 8px;
  padding: 1rem;
  border: 1px solid #e2e8f0;
  text-align: center;
  transition: all 0.2s ease;
}

.stat-item:hover {
  background: white;
  border-color: #10b981;
}

.stat-icon {
  font-size: 1.75rem;
  margin-bottom: 0.5rem;
  display: block;
}

.stat-label {
  font-size: 0.75rem;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  margin-bottom: 0.3rem;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 0.4rem;
  line-height: 1.2;
}

.stat-trend {
  font-size: 0.7rem;
  color: #94a3b8;
  font-weight: 500;
}

.stat-trend.positive {
  color: #22c55e;
  font-weight: 700;
}

.stat-link {
  display: inline-block;
  color: #10b981;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.75rem;
  margin-top: 0.3rem;
  transition: color 0.2s ease;
}

.stat-link:hover {
  color: #059669;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }

  .stat-item {
    padding: 0.75rem;
  }

  .stat-icon {
    font-size: 1.5rem;
  }

  .stat-value {
    font-size: 1.1rem;
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .stat-item {
    padding: 0.5rem;
  }
}
</style>
