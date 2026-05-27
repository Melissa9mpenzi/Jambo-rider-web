<script setup>
import { ref, computed, onMounted, watch } from "vue";
import {
  DollarSign,
  TrendingUp,
  Clock,
  Truck,
  Plus,
  Edit,
  AlertCircle,
  AlertTriangle,
  Send,
} from "lucide-vue-next";
import StatCard from "../cards/StatCard.vue";
import { useFinancialsStore } from "@/stores/financials";
import coreService from "@/api/core.service";

const props = defineProps({
  financialsData: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(["add-payout", "edit-payout", "data-loaded"]);

// Use Pinia store for state management
const financialsStore = useFinancialsStore();

// Local component state
const submitting = ref(false);
const showRequestPayoutModal = ref(false);
const requestingPayout = ref(false);
const requestPayoutError = ref("");
const requestPayoutSuccess = ref("");
const requestPayoutForm = ref({ amount: "", payout_account_id: "" });

// Computed properties from store
const loading = computed(() => financialsStore.loading);
const error = computed(() => financialsStore.error);
const wallet = computed(() => financialsStore.wallet);
const earnings = computed(() => financialsStore.earnings);
const payoutAccounts = computed(() => financialsStore.payoutAccounts);
const transactions = computed(() => financialsStore.formattedTransactions);
const riderProfile = computed(() => financialsStore.riderProfile);
const currencyData = computed(() => financialsStore.currencyData);
const isWalletFrozen = computed(() => financialsStore.isWalletFrozen);

/**
 * Fetch all financial data from store
 */
const fetchFinancialData = async () => {
  try {
    console.log("🔍 FinancialsTab: Starting to fetch financial data...");
    await financialsStore.fetchFinancialOverview();

    console.log("✅ FinancialsTab: Data loaded!");
    console.log(
      "📦 FinancialsTab: riderProfile from store:",
      riderProfile.value,
    );
    console.log(
      "📦 FinancialsTab: riderProfile.kyc_subject_id:",
      riderProfile.value?.kyc_subject_id,
    );
    console.log(
      "📦 FinancialsTab: payoutAccounts from store:",
      payoutAccounts.value,
    );

    console.log("✅ FinancialsTab: Wallet data loaded:", {
      wallet_id: wallet.value?.wallet_id,
      currency: wallet.value?.currency,
      currency_symbol: wallet.value?.currency_symbol,
      currency_minor_unit: wallet.value?.currency_minor_unit,
      balance: wallet.value?.balance,
    });

    emit("data-loaded", {
      wallet: wallet.value,
      earnings: earnings.value,
      payoutAccounts: payoutAccounts.value,
    });
  } catch (err) {
    console.error("❌ FinancialsTab: Error loading financial data:", err);
    // Error is already set in store
  }
};

/**
 * Refresh financial data (clears cache and refetches)
 * Call this after successful payout or account updates
 */
const refreshData = async () => {
  try {
    await financialsStore.refreshAll();
  } catch (err) {
    console.error("Error refreshing data:", err);
  }
};

/**
 * Format currency using store method
 */
const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return "—";
  // Store handles currency formatting with proper defaults
  return coreService.formatCurrencyValue(amount, wallet.value?.currency);
};

/**
 * Format date
 */
const formatDate = (dateString) => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Get transaction type icon
 */
const getTransactionTypeIcon = (transactionType) => {
  // Match backend transaction types
  if (!transactionType) return Clock;

  const typeCode = transactionType?.code || transactionType;

  const icons = {
    earning: TrendingUp,
    payout: DollarSign,
    refund: AlertCircle,
    adjustment: AlertCircle,
    chargeback: AlertTriangle,
  };
  return icons[typeCode] || Clock;
};

/**
 * Get transaction type color
 */
const getTransactionTypeColor = (transactionType) => {
  const typeCode = transactionType?.code || transactionType;

  const colors = {
    earning: "text-success",
    payout: "text-info",
    refund: "text-warning",
    adjustment: "text-warning",
    chargeback: "text-danger",
  };
  return colors[typeCode] || "text-secondary";
};

/**
 * Get transaction description
 */
const getTransactionDescription = (transaction) => {
  if (transaction.description) return transaction.description;

  const type =
    transaction.transaction_type?.code || transaction.transaction_type;
  const amount = formatCurrency(Math.abs(transaction.amount));

  const descriptions = {
    earning: `Delivery Earning - ${amount}`,
    payout: `Payout Request - ${amount}`,
    refund: `Refund - ${amount}`,
    adjustment: `Account Adjustment - ${amount}`,
    chargeback: `Chargeback - ${amount}`,
  };
  return descriptions[type] || `Transaction - ${amount}`;
};

/**
 * Mask account number - show last 4 digits only
 */
const maskAccountNumber = (accountNumber) => {
  if (!accountNumber) return "****";
  const str = String(accountNumber);
  if (str.length <= 4) return "****";
  return "****" + str.slice(-4);
};

/**
 * Get payout account type display
 */
const getPayoutTypeDisplay = (payoutType) => {
  const types = {
    bank: "Bank Account",
    mobile_money: "Mobile Money",
  };
  return types[payoutType] || payoutType;
};

/**
 * Get verification status badge class
 */
const getStatusBadge = (status) => {
  if (!status) return "bg-secondary text-white";

  const statusCode = status?.code || status;

  const badges = {
    verified: "bg-success text-white",
    pending: "bg-warning text-dark",
    unverified: "bg-warning text-dark",
    rejected: "bg-danger text-white",
  };
  return badges[statusCode] || "bg-secondary text-white";
};

/**
 * Get verification status display
 */
const getStatusDisplay = (status) => {
  if (!status) return "Unknown";
  return status?.name || status;
};

/**
 * Get payout card border class based on verification status
 */
const getPayoutCardBorderClass = (status) => {
  if (!status) return "border-secondary";

  const statusCode = status?.code || status;

  const borderClasses = {
    verified: "border-success",
    pending: "border-warning",
    unverified: "border-warning",
    rejected: "border-danger",
  };
  return borderClasses[statusCode] || "border-secondary";
};

/**
 * Handle add payout
 */
const handleAddPayout = () => {
  console.log("🎯 FinancialsTab: handleAddPayout called");
  console.log("🎯 FinancialsTab: riderProfile.value:", riderProfile.value);
  console.log(
    "🎯 FinancialsTab: riderProfile.kyc_subject_id:",
    riderProfile.value?.kyc_subject_id,
  );

  emit("add-payout", {
    riderProfile: riderProfile.value,
  });
};

/**
 * Handle edit payout
 */
const handleEditPayout = (account) => {
  emit("edit-payout", account);
};

/**
 * Verified accounts available for payout requests
 */
const verifiedAccounts = computed(() =>
  payoutAccounts.value.filter(
    (a) =>
      a.verification_status === "verified" ||
      a.verification_status?.code === "verified",
  ),
);

const hasVerifiedAccount = computed(() => verifiedAccounts.value.length > 0);

const openRequestPayoutModal = () => {
  requestPayoutForm.value = {
    amount: "",
    payout_account_id:
      verifiedAccounts.value[0]?.payout_account_id ||
      verifiedAccounts.value[0]?.id ||
      "",
  };
  requestPayoutError.value = "";
  requestPayoutSuccess.value = "";
  showRequestPayoutModal.value = true;
};

const closeRequestPayoutModal = () => {
  showRequestPayoutModal.value = false;
};

const confirmRequestPayout = async () => {
  requestPayoutError.value = "";
  const amount = parseFloat(requestPayoutForm.value.amount);
  if (!amount || amount <= 0) {
    requestPayoutError.value = "Please enter a valid amount greater than zero.";
    return;
  }
  if (!requestPayoutForm.value.payout_account_id) {
    requestPayoutError.value = "Please select a payout account.";
    return;
  }

  requestingPayout.value = true;
  try {
    await financialsStore.requestPayout({
      amount,
      payout_account_id: requestPayoutForm.value.payout_account_id,
    });
    requestPayoutSuccess.value =
      "Payout request submitted! It will be processed shortly.";
    // Refresh wallet balance
    await financialsStore.refreshAll();
    setTimeout(() => {
      closeRequestPayoutModal();
    }, 2000);
  } catch (err) {
    requestPayoutError.value =
      err.response?.data?.message ||
      err.response?.data?.detail ||
      "Failed to submit payout request. Please try again.";
  } finally {
    requestingPayout.value = false;
  }
};

/**
 * Computed properties from store
 */
const totalEarnings = computed(() => financialsStore.totalEarned);

const pendingPayout = computed(() => financialsStore.pendingPayout);

const totalDeliveries = computed(() => {
  return earnings.value?.delivery_count || 0;
});

/**
 * Load data on component mount
 * Uses store caching to avoid refetching on navigation
 */
onMounted(() => {
  console.log("🎯 FinancialsTab mounted - fetching data");
  fetchFinancialData();
});

// Watch wallet for changes
watch(
  () => wallet.value,
  (newWallet) => {
    if (newWallet) {
      console.log("💱 Wallet updated:", {
        wallet_id: newWallet.wallet_id,
        currency: newWallet.currency,
        balance: newWallet.balance,
        timestamp: new Date().toISOString(),
      });
    }
  },
  { deep: true },
);

// Watch for wallet currency specifically
watch(
  () => wallet.value?.currency,
  (newCurrency, oldCurrency) => {
    console.log("💵 Currency changed:", oldCurrency, "→", newCurrency);
  },
);
</script>

<template>
  <div class="financials-tab">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading financial data...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger">
      <AlertCircle :size="20" class="me-2" />
      <div>
        <strong>Error Loading Financials</strong>
        <p class="mb-0">{{ error }}</p>
      </div>
    </div>

    <!-- Wallet Frozen Warning -->
    <div v-else-if="isWalletFrozen" class="alert alert-warning mb-4">
      <AlertTriangle :size="20" class="me-2" />
      <div>
        <strong>Your Account is Frozen</strong>
        <p class="mb-0">
          {{ wallet?.freeze_reason || "Contact support for more information" }}
        </p>
      </div>
    </div>

    <!-- Main Content -->
    <template v-else>
      <!-- Financial Summary Cards -->
      <div class="row g-4 mb-4">
        <div class="col-md-3">
          <StatCard
            :icon="DollarSign"
            :value="formatCurrency(totalEarnings)"
            label="Total Earnings"
            sublabel="From completed deliveries"
            icon-bg-class="bg-primary bg-opacity-10 text-primary"
          />
        </div>

        <div class="col-md-3">
          <StatCard
            :icon="TrendingUp"
            :value="formatCurrency(pendingPayout)"
            label="Pending Payout"
            sublabel="Available for withdrawal"
            icon-bg-class="bg-success bg-opacity-10 text-success"
          />
        </div>

        <div class="col-md-3">
          <StatCard
            :icon="Clock"
            :value="
              wallet?.currency_symbol
                ? `${wallet.currency_symbol} (${wallet.currency})`
                : wallet?.currency || '—'
            "
            label="Account Currency"
            :sublabel="`Decimal places: ${wallet?.currency_minor_unit ?? 2}`"
            icon-bg-class="bg-warning bg-opacity-10 text-warning"
          />
        </div>

        <div class="col-md-3">
          <StatCard
            :icon="Truck"
            :value="totalDeliveries"
            label="Deliveries"
            sublabel="Completed deliveries"
            icon-bg-class="bg-info bg-opacity-10 text-info"
          />
        </div>
      </div>

      <!-- Payout Accounts Section -->
      <div class="card mb-4 border-0 shadow-sm">
        <div
          class="card-header bg-light d-flex justify-content-between align-items-center"
        >
          <div>
            <h6 class="mb-0">Payout Accounts</h6>
            <small class="text-muted">Manage your withdrawal methods</small>
          </div>
          <div class="d-flex gap-2">
            <button
              class="btn btn-sm btn-success"
              @click="openRequestPayoutModal"
              :disabled="submitting || !hasVerifiedAccount"
              :title="hasVerifiedAccount ? 'Request a payout' : 'Add and verify an account first'"
            >
              <Send :size="16" class="me-1" />
              Request Payout
            </button>
            <button
              class="btn btn-sm btn-primary"
              @click="handleAddPayout"
              :disabled="submitting"
            >
              <Plus :size="16" class="me-1" />
              Add Account
            </button>
          </div>
        </div>
        <div class="card-body">
          <!-- Empty State -->
          <div
            v-if="payoutAccounts.length === 0"
            class="text-center text-muted py-5"
          >
            <AlertCircle :size="48" class="mb-3 opacity-50" />
            <p class="mb-2">No payout accounts configured</p>
            <small
              >Add a bank account or mobile money number to start receiving
              payouts</small
            >
          </div>

          <!-- Payout Accounts List -->
          <div v-else class="payout-accounts-container">
            <div
              v-for="account in payoutAccounts"
              :key="account.payout_account_id"
              class="payout-card-wrapper"
            >
              <div
                class="payout-card border-start border-5"
                :class="getPayoutCardBorderClass(account.verification_status)"
              >
                <div class="payout-header">
                  <div>
                    <h6 class="mb-0">
                      {{ account.account_name }}
                      <span
                        v-if="account.is_default"
                        class="badge bg-primary ms-2"
                        title="This is your default payout account"
                      >
                        Default
                      </span>
                    </h6>
                    <small class="text-muted">{{
                      getPayoutTypeDisplay(account.payout_type)
                    }}</small>
                  </div>
                  <span
                    :class="`badge ${getStatusBadge(account.verification_status)}`"
                  >
                    {{ getStatusDisplay(account.verification_status) }}
                  </span>
                </div>

                <!-- Bank Account Details -->
                <div v-if="account.payout_type === 'bank'" class="payout-body">
                  <div class="payout-info">
                    <p class="mb-2">
                      <span class="label">Bank:</span>
                      <span class="value">{{ account.bank_name || "—" }}</span>
                    </p>
                    <p class="mb-2">
                      <span class="label">Account:</span>
                      <span class="value font-monospace">{{
                        maskAccountNumber(account.account_number)
                      }}</span>
                    </p>
                    <p v-if="account.swift_code" class="mb-0">
                      <span class="label">SWIFT:</span>
                      <span class="value font-monospace">{{
                        account.swift_code
                      }}</span>
                    </p>
                  </div>
                </div>

                <!-- Mobile Money Details -->
                <div v-else class="payout-body">
                  <div class="payout-info">
                    <p class="mb-2">
                      <span class="label">Provider:</span>
                      <span class="value">{{
                        account.mm_provider || "—"
                      }}</span>
                    </p>
                    <p class="mb-0">
                      <span class="label">Phone:</span>
                      <span class="value font-monospace">{{
                        account.mm_msisdn || "—"
                      }}</span>
                    </p>
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="payout-footer">
                  <button
                    class="btn btn-sm btn-outline-primary"
                    @click="handleEditPayout(account)"
                    :disabled="submitting"
                  >
                    <Edit :size="14" class="me-1" />
                    Edit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Transaction History -->
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-light">
          <h6 class="mb-0">Transaction History</h6>
          <small class="text-muted">Recent account activity</small>
        </div>
        <div class="card-body">
          <!-- Empty State -->
          <div
            v-if="transactions.length === 0"
            class="text-center text-muted py-5"
          >
            <AlertCircle :size="48" class="mb-3 opacity-50" />
            <p class="mb-0">No transactions yet</p>
          </div>

          <!-- Transaction List -->
          <div v-else class="transaction-list">
            <div
              v-for="transaction in transactions"
              :key="transaction.transaction_id || transaction.id"
              class="transaction-item"
            >
              <div
                class="transaction-icon"
                :class="getTransactionTypeColor(transaction.transaction_type)"
              >
                <component
                  :is="getTransactionTypeIcon(transaction.transaction_type)"
                  :size="20"
                />
              </div>
              <div class="transaction-details">
                <div class="transaction-description">
                  {{ getTransactionDescription(transaction) }}
                </div>
                <div class="transaction-date">
                  {{ formatDate(transaction.created_at) }}
                </div>
              </div>
              <div
                class="transaction-amount"
                :class="transaction.amount > 0 ? 'positive' : 'negative'"
              >
                {{ transaction.amount > 0 ? "+" : ""
                }}{{ formatCurrency(transaction.amount) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Request Payout Modal -->
    <div
      v-if="showRequestPayoutModal"
      class="modal-overlay"
      @click.self="closeRequestPayoutModal"
    >
      <div class="modal-box">
        <div class="modal-header">
          <h6 class="mb-0">Request Payout</h6>
          <button class="btn-close" @click="closeRequestPayoutModal">×</button>
        </div>
        <div class="modal-body">
          <div v-if="requestPayoutSuccess" class="alert alert-success mb-3">
            {{ requestPayoutSuccess }}
          </div>
          <div v-if="requestPayoutError" class="alert alert-danger mb-3">
            {{ requestPayoutError }}
          </div>

          <div class="mb-3">
            <label class="form-label">Payout Account</label>
            <select
              v-model="requestPayoutForm.payout_account_id"
              class="form-control"
            >
              <option
                v-for="acc in verifiedAccounts"
                :key="acc.payout_account_id || acc.id"
                :value="acc.payout_account_id || acc.id"
              >
                {{ acc.account_name }}
                ({{
                  acc.payout_type === "mobile_money"
                    ? acc.mm_msisdn
                    : acc.account_number
                }})
              </option>
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label">Amount ({{ wallet?.currency || "wallet currency" }})</label>
            <input
              v-model="requestPayoutForm.amount"
              type="number"
              min="1"
              step="any"
              class="form-control"
              placeholder="Enter amount to withdraw"
            />
            <small class="text-muted">
              Available balance: {{ formatCurrency(pendingPayout) }}
            </small>
          </div>
        </div>
        <div class="modal-footer">
          <button
            class="btn btn-sm btn-outline-primary me-2"
            @click="closeRequestPayoutModal"
            :disabled="requestingPayout"
          >
            Cancel
          </button>
          <button
            class="btn btn-sm btn-success"
            @click="confirmRequestPayout"
            :disabled="requestingPayout || !!requestPayoutSuccess"
          >
            <span v-if="requestingPayout">Submitting...</span>
            <span v-else>Submit Request</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.financials-tab {
  padding: 0;
}

.row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.row.g-4 {
  gap: 1.5rem;
}

.row.g-3 {
  gap: 1rem;
}

.col-md-3,
.col-md-6 {
  width: 100%;
}

@media (min-width: 768px) {
  .row {
    display: grid;
    gap: 1rem;
  }

  .row.g-4 {
    gap: 1.5rem;
  }

  .col-md-3 {
    grid-column: span 1;
  }

  .row > .col-md-3:nth-child(1),
  .row > .col-md-3:nth-child(2),
  .row > .col-md-3:nth-child(3),
  .row > .col-md-3:nth-child(4) {
    grid-column: span 1;
  }

  .row > .col-md-6 {
    grid-column: span 2;
  }
}

@media (min-width: 992px) {
  .row > .col-md-3 {
    grid-column: span 1;
  }
}

.card {
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.card-header {
  padding: 1.5rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h6 {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.card-header small {
  display: block;
  color: #94a3b8;
  font-size: 0.8125rem;
}

.card-body {
  padding: 1.5rem;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.375rem;
}

.btn-primary {
  background: #4f46e5;
  border: none;
  color: white;
}

.btn-primary:hover {
  background: #4338ca;
}

.btn-outline-primary,
.btn-outline-success {
  border: 1px solid #cbd5e1;
  color: #64748b;
  background: transparent;
  border-radius: 0.375rem;
}

.btn-outline-primary:hover {
  background: #f8fafc;
  border-color: #4f46e5;
  color: #4f46e5;
}

.btn-outline-success:hover {
  background: #f0fdf4;
  border-color: #16a34a;
  color: #16a34a;
}

.payout-card {
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 1.5rem;
  background: white;
  transition: all 0.2s ease;
}

.payout-card.border-start {
  border-left-width: 5px;
}

.payout-card.border-success {
  border-left-color: #16a34a;
}

.payout-card.border-warning {
  border-left-color: #f59e0b;
}

.payout-card.border-danger {
  border-left-color: #dc2626;
}

.payout-card.border-secondary {
  border-left-color: #64748b;
}

.payout-card:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.payout-accounts-container {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  padding-bottom: 1rem;
  margin-bottom: -1rem;
}

.payout-accounts-container::-webkit-scrollbar {
  height: 6px;
}

.payout-accounts-container::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.payout-accounts-container::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.payout-accounts-container::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.payout-card-wrapper {
  flex: 0 0 calc(50% - 0.5rem);
  min-width: 300px;
}

.payout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.payout-header h6 {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.badge {
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 0.25rem;
}

.bg-success {
  background: #dcfce7;
  color: #15803d;
}

.bg-warning {
  background: #fef3c7;
  color: #92400e;
}

.payout-info {
  margin-bottom: 1rem;
}

.payout-info p {
  font-size: 0.875rem;
  margin: 0.5rem 0;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
}

.label {
  color: #94a3b8;
  font-weight: 600;
  white-space: nowrap;
}

.value {
  color: #1e293b;
}

.font-monospace {
  font-family: "Courier New", monospace;
  letter-spacing: 0.05em;
}

.payout-footer {
  display: flex;
  gap: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.transaction-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.transaction-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
}

.transaction-item:hover {
  background: #f1f5f9;
}

.transaction-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: white;
  flex-shrink: 0;
}

.text-success {
  color: #16a34a;
}

.text-info {
  color: #0284c7;
}

.text-warning {
  color: #f59e0b;
}

.text-secondary {
  color: #64748b;
}

.transaction-details {
  flex: 1;
}

.transaction-description {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.transaction-date {
  font-size: 0.8125rem;
  color: #94a3b8;
}

.transaction-amount {
  font-size: 0.9375rem;
  font-weight: 600;
  white-space: nowrap;
}

.transaction-amount.positive {
  color: #16a34a;
}

.transaction-amount.negative {
  color: #dc2626;
}

.text-muted {
  color: #94a3b8;
}

/* Loading and Error States */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.5rem;
  min-height: 400px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e2e8f0;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-container p {
  color: #64748b;
  font-size: 0.9375rem;
}

.alert {
  border-radius: 0.5rem;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.alert-danger {
  background-color: #fee2e2;
  border: 1px solid #fca5a5;
  color: #991b1b;
}

.alert-warning {
  background-color: #fef3c7;
  border: 1px solid #fcd34d;
  color: #92400e;
}

.alert strong {
  display: block;
  margin-bottom: 0.25rem;
}

.alert p {
  margin: 0;
  font-size: 0.9375rem;
}

.alert-success {
  background-color: #dcfce7;
  border: 1px solid #86efac;
  color: #15803d;
}

.d-flex {
  display: flex;
}

.gap-2 {
  gap: 0.5rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.btn-success {
  background: #16a34a;
  border: none;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #15803d;
}

.btn-success:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-control {
  display: block;
  width: 100%;
  padding: 0.5rem 0.75rem;
  font-size: 0.9375rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  color: #1e293b;
  background: white;
}

.form-control:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.375rem;
}

.mb-3 {
  margin-bottom: 1rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
}

.modal-box {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 440px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

.modal-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-header h6 {
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #64748b;
  cursor: pointer;
  line-height: 1;
  padding: 0;
}

.btn-close:hover {
  color: #1e293b;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
}
</style>
