<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useFinancialsStore } from "@/stores/financials";
import FinancialsTab from "../components/tabs/FinancialsTab.vue";
import PayoutModal from "../components/modals/PayoutModal.vue";

const router = useRouter();
const financialsStore = useFinancialsStore();

const showPayoutModal = ref(false);
const payoutModalMode = ref("add"); // 'add' or 'edit'
const selectedAccount = ref(null);
const riderProfile = ref(null);

/**
 * Handle add payout account
 */
const handleAddPayout = (data) => {
  console.log("📄 Financials page: handleAddPayout - received data:", data);
  riderProfile.value = data?.riderProfile;
  console.log("📄 Financials page: riderProfile set to:", riderProfile.value);
  payoutModalMode.value = "add";
  selectedAccount.value = null;
  showPayoutModal.value = true;
};

/**
 * Handle edit payout account
 */
const handleEditPayout = (account) => {
  selectedAccount.value = account;
  payoutModalMode.value = "edit";
  showPayoutModal.value = true;
};

/**
 * Handle close payout modal
 */
const handleClosePayoutModal = () => {
  console.log("📄 Financials page: handleClosePayoutModal called");
  showPayoutModal.value = false;
  selectedAccount.value = null;
};

/**
 * Handle payout modal save
 */
const handlePayoutModalSave = async (data) => {
  console.log("📄 Financials page: handlePayoutModalSave called");

  // Refresh payout accounts from backend to show updated data
  try {
    const kycSubjectId = financialsStore.riderProfile?.kyc_subject_id;
    if (kycSubjectId) {
      console.log(
        "📄 Financials page: Refreshing payout accounts for kyc_subject:",
        kycSubjectId,
      );
      await financialsStore.fetchPayoutAccounts(kycSubjectId);
      console.log("📄 Financials page: Payout accounts refreshed");
    }
  } catch (err) {
    console.error("📄 Financials page: Error refreshing payout accounts:", err);
  }

  handleClosePayoutModal();
};

/**
 * Handle financial data loaded
 */
const handleFinancialsLoaded = (data) => {
  console.log("Financials data loaded:", data);
  // Could emit event to parent or update parent data here
};
</script>

<template>
  <div class="financials-page">
    <div class="page-header mb-4">
      <h2>Financial Overview</h2>
      <p class="text-muted">
        Manage your earnings, payouts, and financial information
      </p>
    </div>

    <FinancialsTab
      @add-payout="handleAddPayout"
      @edit-payout="handleEditPayout"
      @data-loaded="handleFinancialsLoaded"
    />

    <!-- Payout Modal -->
    <PayoutModal
      :is-open="showPayoutModal"
      :mode="payoutModalMode"
      :account="selectedAccount"
      :rider-profile="riderProfile"
      @close="handleClosePayoutModal"
      @save="handlePayoutModalSave"
    />
  </div>
</template>

<style scoped>
.financials-page {
  padding: 0;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h2 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.text-muted {
  color: #94a3b8;
  font-size: 0.9375rem;
}
</style>
