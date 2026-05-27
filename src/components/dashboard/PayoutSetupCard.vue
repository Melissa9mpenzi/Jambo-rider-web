<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">� Payment Information</div>
      <div :class="['status-badge', `status-${data.status}`]">
        {{ statusText }}
      </div>
    </div>

    <div class="card-body">
      <div v-if="data.status === 'not_started'" class="empty-state">
        <div class="empty-icon">🏦</div>
        <p class="empty-title">No Payment Method</p>
        <p class="empty-subtitle">Add your bank account to receive earnings</p>
      </div>

      <div v-else class="bank-info">
        <div class="info-alert" v-if="data.status === 'approved'">
          <span class="alert-check">✓</span>
          <span>Your payment method has been verified and is ready!</span>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Payment Method</span>
            <span class="info-value">{{ data.bank?.bankName || "Not set" }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Provider</span>
            <span class="info-value">{{ data.bank?.provider || "Not set" }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Account</span>
            <span class="info-value">{{ data.bank?.accountNumber || "Not set" }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Payout Schedule</span>
            <span class="info-value">{{ data.bank?.schedule || "Not set" }}</span>
          </div>
        </div>

        <div v-if="data.bank?.nextPayoutLabel" class="payout-info">
          Next payout: {{ data.bank.nextPayoutLabel }}
        </div>
      </div>
    </div>

    <div class="card-footer">
      <button class="btn btn-primary" @click="$emit('action', 'setup-payout')">
        {{
          data.status === "approved"
            ? "Update Payment Info"
            : "Add Bank Account"
        }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
});

defineEmits(["action"]);

const statusText = computed(() => {
  const statuses = {
    not_started: "⏳ Not Started",
    pending: "⏳ Pending",
    approved: "✓ Approved",
    rejected: "✗ Rejected",
  };
  return statuses[props.data.status] || "Unknown";
});
</script>

<style scoped>
.card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border: 1px solid #e5e7eb;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 1.125rem;
  font-weight: 700;
}

.status-badge {
  display: inline-block;
  padding: 0.375rem 0.875rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: rgba(255, 255, 255, 0.25);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.status-not_started {
  background: rgba(255, 255, 255, 0.25);
}

.status-pending {
  background: rgba(255, 255, 255, 0.25);
}

.status-approved {
  background: rgba(255, 255, 255, 0.25);
}

.status-rejected {
  background: rgba(255, 255, 255, 0.25);
}

.card-body {
  padding: 1.5rem;
}

.empty-state {
  text-align: center;
  padding: 2rem 1rem;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-title {
  font-weight: 700;
  font-size: 1.1rem;
  color: #1f2937;
  margin: 0.5rem 0;
}

.empty-subtitle {
  color: #999;
  margin: 0.5rem 0;
}

.info-alert {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #f0fdf4;
  border-left: 4px solid #22c55e;
  border-radius: 6px;
  margin-bottom: 1rem;
  color: #166534;
  font-size: 0.9rem;
}

.alert-check {
  font-weight: 700;
  font-size: 1.1rem;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
}

.info-label {
  font-size: 0.8125rem;
  color: #666;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.info-value {
  font-weight: 700;
  color: #1f2937;
  font-size: 0.9375rem;
}

.payout-info {
  padding: 0.75rem;
  background: #eff6ff;
  border-left: 4px solid #3b82f6;
  border-radius: 6px;
  color: #1e40af;
  font-size: 0.875rem;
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
  font-size: 0.9375rem;
  cursor: pointer;
  transition: all 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-primary {
  background: #0a3161;
  color: white;
}

.btn-primary:hover {
  background: #0f2d4a;
  transform: translateY(-2px);
}
</style>
