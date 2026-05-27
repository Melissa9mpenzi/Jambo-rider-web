<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">💰 Payout Details</div>
    </div>
    <div class="card-body">
      <div class="payout-summary">
        <div class="summary-item">
          <span class="summary-label">Pending Balance</span>
          <span class="summary-value">{{
            formatCurrency(payout?.pending_balance || 0)
          }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">Last Payout</span>
          <span class="summary-value">{{
            formatCurrency(payout?.last_payout_amount || 0)
          }}</span>
        </div>
      </div>
      <div class="payout-info">
        <div class="info-row">
          <span>Method</span>
          <span class="font-bold">{{ payout?.account_type || "Not set" }}</span>
        </div>
        <div class="info-row">
          <span>Provider</span>
          <span class="font-bold">{{ payout?.provider || "Not set" }}</span>
        </div>
        <div class="info-row">
          <span>Account</span>
          <span class="font-bold">{{
            maskAccount(payout?.account_number)
          }}</span>
        </div>
        <div class="info-row">
          <span>Schedule</span>
          <span class="font-bold">{{
            payout?.payout_schedule || "Not set"
          }}</span>
        </div>
      </div>
      <button class="btn-secondary" @click="$emit('action')">
        Update Payout →
      </button>
    </div>
  </div>
</template>

<script setup>
import coreService from "@/api/core.service";

const props = defineProps({
  payout: {
    type: Object,
    default: () => ({}),
  },
});

defineEmits(["action"]);

// Format currency for display
const formatCurrency = (amount) => {
  return coreService.formatCurrencyValue(
    Number(amount || 0),
    props.payout?.currency,
  );
};

// Mask account number for security
const maskAccount = (account) => {
  if (!account) return "Not set";
  const str = String(account);
  if (str.length <= 4) return str;
  return str.slice(0, -4).replace(/./g, "*") + str.slice(-4);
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
  display: flex;
  flex-direction: column;
}
.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: var(--kpy-accent);
}
.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
}
.card-title {
  font-size: 1rem;
  font-weight: 700;
}
.card-body {
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}
.payout-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.summary-item {
  padding: 0.75rem;
  background: #fef3c7;
  border-radius: 8px;
}
.summary-label {
  display: block;
  font-size: 0.8rem;
  color: #92400e;
  margin-bottom: 0.25rem;
}
.summary-value {
  display: block;
  font-size: 1rem;
  font-weight: 700;
  color: #b45309;
}
.payout-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.info-row {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
  font-size: 0.9rem;
}
.font-bold {
  font-weight: 700;
  color: #0a3161;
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
  margin-top: auto;
}
.btn-secondary:hover {
  background: #e2e8f0;
}
</style>
