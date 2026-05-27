<script setup>
import { computed, onMounted } from "vue";
import {
  DollarSign,
  Calendar,
  TrendingUp,
  AlertCircle,
} from "lucide-vue-next";
import { useFinancialsStore } from "@/stores/financials";
import coreService from "@/api/core.service";

const financialsStore = useFinancialsStore();

// Computed properties
const loading = computed(() => financialsStore.loadingPayouts);
const error = computed(() => financialsStore.error);
const payoutRequests = computed(() => financialsStore.payoutRequests);
const payoutAccounts = computed(() => financialsStore.payoutAccounts);
const wallet = computed(() => financialsStore.wallet);
const currencyCode = computed(() => wallet.value?.currency);

const summary = computed(() => ({
  totalEarnings: financialsStore.formattedTotalEarned,
  totalPayouts: financialsStore.formattedTotalPaidOut,
  pendingAmount: financialsStore.formattedBalance,
}));

/**
 * Format date to readable format
 */
const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Format payout status
 */
const getStatusClass = (status) => {
  const statusMap = {
    pending: "pending",
    processing: "pending",
    completed: "completed",
    failed: "failed",
    cancelled: "failed",
  };
  return statusMap[status] || "pending";
};

/**
 * Format amount from payout request
 */
const formatPayoutAmount = (payout) => {
  if (!payout) return "--";
  return coreService.formatCurrencyValue(
    Number(payout.amount || 0),
    payout.currency || currencyCode.value,
  );
};

/**
 * Load payouts and accounts
 */
const loadPayouts = async () => {
  try {
    // fetchFinancialOverview loads wallet + payout accounts with correct kycSubjectId
    await financialsStore.fetchFinancialOverview();
    // Payout requests loaded separately
    await financialsStore.fetchPayoutRequests();
  } catch (err) {
    console.error("Error loading payouts:", err);
  }
};

onMounted(() => {
  loadPayouts();
});
</script>

<template>
  <div class="payouts-container">
    <div class="page-header">
      <h1 class="page-title">Payouts</h1>
      <p class="page-subtitle">Manage your payment withdrawals</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading payout information...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger">
      <AlertCircle :size="20" />
      {{ error }}
      <button @click="loadPayouts" class="btn btn-sm btn-outline">Retry</button>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Summary Cards -->
      <div class="summary-grid">
        <div class="summary-card">
          <div class="summary-icon total">
            <DollarSign :size="24" />
          </div>
          <div class="summary-content">
            <p class="summary-label">Total Earnings</p>
            <p class="summary-value">{{ summary.totalEarnings }}</p>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon completed">
            <TrendingUp :size="24" />
          </div>
          <div class="summary-content">
            <p class="summary-label">Total Paid Out</p>
            <p class="summary-value">{{ summary.totalPayouts }}</p>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon pending">
            <Calendar :size="24" />
          </div>
          <div class="summary-content">
            <p class="summary-label">Pending Amount</p>
            <p class="summary-value">{{ summary.pendingAmount }}</p>
          </div>
        </div>
      </div>

      <!-- Payout Accounts -->
      <div v-if="payoutAccounts.length > 0" class="accounts-section">
        <h3 class="section-title">Payout Methods</h3>
        <div class="accounts-grid">
          <div
            v-for="account in payoutAccounts"
            :key="account.id"
            class="account-card"
          >
            <div class="account-header">
              <div class="account-icon">
                <DollarSign :size="20" />
              </div>
              <div>
                <h4 class="account-name">
                  {{ account.account_name || account.bank_name }}
                </h4>
                <p class="account-detail">{{ account.account_number }}</p>
              </div>
            </div>
            <div class="account-status">
              <span
                :class="`status-badge status-${account.verified ? 'verified' : 'unverified'}`"
              >
                {{ account.verified ? "Verified" : "Unverified" }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Payouts History -->
      <div class="payouts-card">
        <div class="card-header">
          <h3>Payout History</h3>
        </div>

        <!-- Empty State -->
        <div v-if="payoutRequests.length === 0" class="empty-state">
          <Calendar :size="48" />
          <h4>No payouts yet</h4>
          <p>Your payout requests will appear here</p>
        </div>

        <!-- Table -->
        <div v-else class="table-wrapper">
          <table class="payouts-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Method</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="payout in payoutRequests" :key="payout.id">
                <td class="date">
                  <Calendar :size="16" class="inline" />
                  {{ formatDate(payout.created_at) }}
                </td>
                <td class="amount">
                  <DollarSign :size="16" class="inline" />
                  {{ formatPayoutAmount(payout) }}
                </td>
                <td class="status">
                  <span
                    :class="`status-badge status-${getStatusClass(payout.status)}`"
                  >
                    {{ payout.status }}
                  </span>
                </td>
                <td class="method">
                  {{ payout.payout_method || payout.method || "Bank Transfer" }}
                </td>
                <td class="reference">
                  {{ payout.reference_number || payout.id }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Wallet Frozen Alert -->
      <div v-if="wallet?.is_frozen" class="alert alert-warning">
        <AlertCircle :size="20" />
        <div>
          <h4>Wallet Frozen</h4>
          <p>
            Your account has been temporarily frozen. Contact support for more
            information.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.payouts-container {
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

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.summary-card {
  display: flex;
  gap: 1rem;
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.summary-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.12);
}

.summary-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.summary-icon.total {
  background: rgba(79, 70, 229, 0.1);
  color: #4f46e5;
}

.summary-icon.completed {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.summary-icon.pending {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.summary-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.summary-label {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
  font-weight: 500;
}

.summary-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.accounts-section {
  margin-bottom: 2rem;
}

.section-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1rem;
}

.accounts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.account-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.account-header {
  display: flex;
  gap: 1rem;
  flex: 1;
}

.account-icon {
  width: 40px;
  height: 40px;
  background: rgba(79, 70, 229, 0.1);
  color: #4f46e5;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.account-name {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e293b;
}

.account-detail {
  margin: 0.25rem 0 0 0;
  font-size: 0.875rem;
  color: #64748b;
}

.account-status {
  margin-left: 1rem;
}

.status-verified {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.status-unverified {
  background: rgba(107, 114, 128, 0.1);
  color: #6b7280;
}

.payouts-card {
  background: white;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  margin-bottom: 2rem;
  overflow: hidden;
}

.card-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.card-header h3 {
  margin: 0;
  font-size: 1rem;
  color: #1e293b;
  font-weight: 700;
}

.empty-state {
  padding: 3rem 1.5rem;
  text-align: center;
  color: #64748b;
}

.empty-state svg {
  color: #cbd5e1;
  margin-bottom: 1rem;
}

.empty-state h4 {
  margin: 0.5rem 0;
  color: #1e293b;
  font-weight: 700;
}

.empty-state p {
  margin: 0;
  font-size: 0.875rem;
}

.table-wrapper {
  overflow-x: auto;
}

.payouts-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9375rem;
}

.payouts-table thead {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.payouts-table thead th {
  padding: 1rem;
  font-weight: 600;
  color: #64748b;
  text-align: left;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
}

.payouts-table tbody tr {
  border-bottom: 1px solid #e2e8f0;
  transition: background-color 0.2s ease;
}

.payouts-table tbody tr:hover {
  background: #f8fafc;
}

.payouts-table tbody td {
  padding: 1rem;
  color: #1e293b;
  vertical-align: middle;
}

.date,
.amount {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.inline {
  color: #4f46e5;
}

.status-badge {
  display: inline-block;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
}

.status-completed {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.status-pending {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.status-processing {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.status-failed {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.alert {
  padding: 1rem 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.alert-danger {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
  border: 1px solid #fecaca;
}

.alert-warning {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
  border: 1px solid #fcd34d;
}

.alert h4 {
  margin: 0 0 0.25rem 0;
  font-weight: 700;
}

.alert p {
  margin: 0;
  font-size: 0.875rem;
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

@media (max-width: 768px) {
  .page-title {
    font-size: 1.5rem;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .payouts-table {
    font-size: 0.875rem;
  }

  .payouts-table thead th,
  .payouts-table tbody td {
    padding: 0.75rem;
  }

  .accounts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
