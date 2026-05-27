<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">✓ Account Status</div>
      <span :class="['card-badge', `status-${accountStatus}`]">
        {{ accountStatus?.toUpperCase() || "PENDING" }}
      </span>
    </div>
    <div class="card-body">
      <div class="status-grid">
        <div class="status-item">
          <div :class="['status-check', { completed: status.documents }]">
            {{ status.documents ? "✓" : "○" }}
          </div>
          <div class="status-text">
            <div class="status-label">Documents</div>
            <div class="status-value">
              {{ status.documents ? "Verified" : "Pending" }}
            </div>
          </div>
        </div>
        <div class="status-item">
          <div :class="['status-check', { completed: status.payment }]">
            {{ status.payment ? "✓" : "○" }}
          </div>
          <div class="status-text">
            <div class="status-label">Payment</div>
            <div class="status-value">
              {{ status.payment ? "Approved" : "Pending" }}
            </div>
          </div>
        </div>
        <div class="status-item">
          <div :class="['status-check', { completed: status.kyc }]">
            {{ status.kyc ? "✓" : "○" }}
          </div>
          <div class="status-text">
            <div class="status-label">KYC</div>
            <div class="status-value">
              {{ status.kyc ? "Complete" : "Pending" }}
            </div>
          </div>
        </div>
        <div class="status-item">
          <div :class="['status-check', { completed: status.training }]">
            {{ status.training ? "✓" : "○" }}
          </div>
          <div class="status-text">
            <div class="status-label">Training</div>
            <div class="status-value">
              {{ status.training ? "Done" : "Pending" }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  status: {
    type: Object,
    default: () => ({
      documents: false,
      payment: false,
      kyc: false,
      training: false,
    }),
  },
  accountStatus: {
    type: String,
    default: "pending",
  },
});

defineEmits(["action"]);

// Compute if all statuses are complete
const allComplete = computed(
  () =>
    props.status.documents &&
    props.status.payment &&
    props.status.kyc &&
    props.status.training,
);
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
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  border-color: var(--kpy-accent, #ffa500);
}

.card-header {
  padding: 1rem;
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 0.95rem;
  font-weight: 700;
}

.card-badge {
  padding: 0.25rem 0.6rem;
  border-radius: 6px;
  font-size: 0.65rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.25);
  color: white;
}

.card-body {
  padding: 0.75rem 1rem;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.75rem;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.5rem;
}

.status-check {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #dcfce7;
  color: #22c55e;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.status-check.completed {
  background: #22c55e;
  color: white;
}

.status-text {
  flex: 1;
}

.status-label {
  font-size: 0.75rem;
  color: #64748b;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.status-value {
  font-size: 0.8rem;
  font-weight: 700;
  color: #0a3161;
  margin-top: 0.15rem;
}

@media (max-width: 768px) {
  .status-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
  }

  .card-header {
    padding: 0.75rem;
  }

  .card-body {
    padding: 0.5rem 0.75rem;
  }

  .status-check {
    width: 24px;
    height: 24px;
    font-size: 0.8rem;
  }

  .status-label {
    font-size: 0.7rem;
  }

  .status-value {
    font-size: 0.75rem;
  }
}
</style>
