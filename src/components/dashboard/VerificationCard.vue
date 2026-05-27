<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">✓ Verification</div>
      <div :class="['status-indicator', `status-${data.status}`]">
        {{ statusText }}
      </div>
    </div>

    <div class="card-body">
      <div :class="['verification-status', `status-${data.status}`]">
        <div class="status-icon">
          {{ statusIcon }}
        </div>
        <div class="status-text">
          <p class="status-title">{{ statusTitle }}</p>
          <p class="status-message">{{ statusMessage }}</p>
        </div>
      </div>
    </div>

    <div class="card-footer">
      <button
        class="btn btn-primary"
        @click="$emit('action', 'check-verification')"
      >
        Check Status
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
    pending: "⏳ Pending",
    approved: "✓ Approved",
    rejected: "✗ Rejected",
    under_review: "⏳ Under Review",
  };
  return statuses[props.data.status] || "Unknown";
});

const statusIcon = computed(() => {
  const icons = {
    pending: "⏳",
    approved: "✓",
    rejected: "✗",
    under_review: "🔍",
  };
  return icons[props.data.status] || "?";
});

const statusTitle = computed(() => {
  const titles = {
    pending: "Awaiting Review",
    approved: "Verified",
    rejected: "Verification Failed",
    under_review: "Under Review",
  };
  return titles[props.data.status] || "Unknown Status";
});

const statusMessage = computed(() => {
  const messages = {
    pending: "Your documents are pending review",
    approved: "Your account is verified and active",
    rejected: "Please contact support for assistance",
    under_review: `Estimated completion: ${props.data.estimatedCompletion}`,
  };
  return messages[props.data.status] || "";
});
</script>

<style scoped>
.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border-top: 4px solid #3b82f6;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f3f4f6;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1f2937;
}

.status-indicator {
  display: inline-block;
  padding: 0.375rem 0.875rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.status-under_review {
  background: #bfdbfe;
  color: #1e40af;
}

.status-approved {
  background: #dcfce7;
  color: #166534;
}

.status-rejected {
  background: #fee2e2;
  color: #991b1b;
}

.card-body {
  margin-bottom: 1.5rem;
}

.verification-status {
  display: flex;
  gap: 1rem;
  padding: 1.25rem;
  border-radius: 8px;
}

.status-pending,
.status-under_review {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}

.status-approved {
  background: #f0fdf4;
  border: 1px solid #dcfce7;
}

.status-rejected {
  background: #fef2f2;
  border: 1px solid #fee2e2;
}

.status-icon {
  font-size: 2rem;
  min-width: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-text {
  flex: 1;
}

.status-title {
  font-weight: 700;
  font-size: 0.95rem;
  color: #1f2937;
  margin: 0 0 0.25rem 0;
}

.status-message {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
}

.card-footer {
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
