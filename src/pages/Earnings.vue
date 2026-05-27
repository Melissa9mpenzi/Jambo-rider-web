<template>
  <div class="earnings-container">
    <div class="page-header">
      <h1 class="page-title">Earnings</h1>
      <p class="page-subtitle">Track your delivery earnings and performance</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading your earnings...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger">
      <AlertCircle :size="20" />
      {{ error }}
      <button @click="loadEarnings" class="btn btn-sm btn-outline">
        Retry
      </button>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Summary Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Earned</div>
          <div class="stat-value">
            {{ financialsStore.formattedTotalEarned }}
          </div>
          <div class="stat-subtitle">Lifetime earnings</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Pending Payout</div>
          <div class="stat-value">{{ financialsStore.formattedBalance }}</div>
          <div class="stat-subtitle">Available to withdraw</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Total Paid Out</div>
          <div class="stat-value">
            {{ financialsStore.formattedTotalPaidOut }}
          </div>
          <div class="stat-subtitle">Withdrawn to date</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Today's Earnings</div>
          <div class="stat-value">{{ earningsToday }}</div>
          <div class="stat-subtitle">Today</div>
        </div>
      </div>

      <!-- Earnings by Period -->
      <div class="earnings-breakdown">
        <div class="breakdown-header">
          <h3>Earnings Breakdown</h3>
        </div>

        <div class="periods-grid">
          <div class="period-card">
            <div class="period-label">Today</div>
            <div class="period-value">{{ earningsToday }}</div>
            <div class="period-change">{{ getEarningsTrend("today") }}</div>
          </div>

          <div class="period-card">
            <div class="period-label">This Week</div>
            <div class="period-value">{{ earningsWeek }}</div>
            <div class="period-change">{{ getEarningsTrend("this_week") }}</div>
          </div>

          <div class="period-card">
            <div class="period-label">This Month</div>
            <div class="period-value">{{ earningsMonth }}</div>
            <div class="period-change">
              {{ getEarningsTrend("this_month") }}
            </div>
          </div>

          <div class="period-card">
            <div class="period-label">All Time</div>
            <div class="period-value">
              {{ financialsStore.formattedTotalEarned }}
            </div>
            <div class="period-change">
              +{{ financialsStore.totalEarned.toFixed(2) }}
            </div>
          </div>
        </div>
      </div>

      <!-- Info Box -->
      <div v-if="financialsStore.isWalletFrozen" class="info-box info-warning">
        <AlertCircle :size="20" />
        <div>
          <h4>Wallet Frozen</h4>
          <p>
            Your account has been temporarily frozen. Contact support for more
            information.
          </p>
        </div>
      </div>

      <div class="info-box info-success">
        <TrendingUp :size="20" />
        <div>
          <h4>Earnings Tips</h4>
          <p>
            Accept more deliveries during peak hours (12-2 PM, 6-9 PM) to
            maximize your earnings.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { AlertCircle, TrendingUp } from "lucide-vue-next";
import { useFinancialsStore } from "@/stores/financials";
import coreService from "@/api/core.service";

const financialsStore = useFinancialsStore();

// Computed properties
const loading = computed(() => financialsStore.loadingEarnings);
const error = computed(() => financialsStore.error);
const currencyCode = computed(() => financialsStore.wallet?.currency);

const amountFrom = (earning) =>
  Number(
    earning?.total ??
      earning?.total_earnings ??
      earning?.amount ??
      earning?.gross_total ??
      0,
  );

const formatAmount = (earning) => {
  if (!earning) return "--";
  return coreService.formatCurrencyValue(
    amountFrom(earning),
    earning.currency || currencyCode.value,
  );
};

const earningsToday = computed(() => {
  const earning = financialsStore.earnings.today;
  if (!earning) return "--";
  return formatAmount(earning);
});

const earningsWeek = computed(() => {
  const earning = financialsStore.earnings.this_week;
  if (!earning) return "--";
  return formatAmount(earning);
});

const earningsMonth = computed(() => {
  const earning = financialsStore.earnings.this_month;
  if (!earning) return "--";
  return formatAmount(earning);
});

/**
 * Get trend information for earnings
 */
const getEarningsTrend = (period) => {
  const earning = financialsStore.earnings[period];
  if (!earning || earning.trend === undefined) return "+0%";
  const trend = earning.trend || 0;
  return `${trend >= 0 ? "+" : ""}${trend}%`;
};

/**
 * Load earnings data
 */
const loadEarnings = async () => {
  try {
    await Promise.all([
      financialsStore.fetchEarnings("today"),
      financialsStore.fetchEarnings("this_week"),
      financialsStore.fetchEarnings("this_month"),
      financialsStore.fetchEarnings("all"),
    ]);
  } catch (err) {
    console.error("Error loading earnings:", err);
  }
};

onMounted(() => {
  loadEarnings();
});
</script>

<style scoped>
.earnings-container {
  padding: 0;
}

.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
}

.page-subtitle {
  font-size: 0.95rem;
  color: #9ca3af;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.stat-label {
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 500;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  font-size: 1.875rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.stat-subtitle {
  font-size: 0.75rem;
  color: #9ca3af;
}

.earnings-breakdown {
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.breakdown-header {
  margin-bottom: 1.5rem;
}

.breakdown-header h3 {
  margin: 0;
  font-size: 1rem;
  color: #1e293b;
  font-weight: 700;
}

.periods-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.period-card {
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  text-align: center;
}

.period-label {
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.period-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.period-change {
  font-size: 0.8125rem;
  color: #10b981;
  font-weight: 600;
}

.info-box {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  margin-bottom: 1rem;
  align-items: flex-start;
}

.info-box svg {
  flex-shrink: 0;
  margin-top: 0.25rem;
}

.info-box h4 {
  margin: 0 0 0.25rem 0;
  font-size: 0.95rem;
  font-weight: 700;
}

.info-box p {
  margin: 0;
  font-size: 0.875rem;
}

.info-warning {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
  border: 1px solid #fcd34d;
}

.info-success {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
  border: 1px solid #a7f3d0;
}

.btn {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  transition: all 0.2s ease;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
}

.btn-outline {
  background: transparent;
  border: 1px solid #64748b;
  color: #64748b;
}

.btn-outline:hover {
  background: #f8fafc;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e2e8f0;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.alert {
  padding: 1rem 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.alert-danger {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
  border: 1px solid #fecaca;
}
</style>
