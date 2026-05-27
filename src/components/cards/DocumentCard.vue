<script setup>
import {
  FileText,
  Download,
  Trash2,
  Eye,
  AlertCircle,
  Check,
  Clock,
  XCircle,
} from "lucide-vue-next";
import { computed } from "vue";

const props = defineProps({
  documentName: {
    type: String,
    required: true,
  },
  documentType: {
    type: String,
    default: "Document",
  },
  status: {
    type: String,
    default: "pending", // pending, approved, rejected, expired, resubmission_required
  },
  uploadDate: {
    type: String,
    default: "",
  },
  expiryDate: {
    type: String,
    default: "",
  },
  rejectionReason: {
    type: String,
    default: "",
  },
  isMandatory: {
    type: Boolean,
    default: false,
  },
  adminNotes: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["view", "download", "delete", "reupload"]);

const statusConfig = computed(() => {
  const configs = {
    pending: {
      color: "bg-info",
      icon: Clock,
      label: "Pending Review",
      bgClass: "bg-info bg-opacity-10 text-info",
    },
    approved: {
      color: "bg-success",
      icon: Check,
      label: "Approved",
      bgClass: "bg-success bg-opacity-10 text-success",
    },
    rejected: {
      color: "bg-danger",
      icon: XCircle,
      label: "Rejected",
      bgClass: "bg-danger bg-opacity-10 text-danger",
    },
    expired: {
      color: "bg-warning",
      icon: AlertCircle,
      label: "Expired",
      bgClass: "bg-warning bg-opacity-10 text-warning",
    },
    resubmission_required: {
      color: "bg-warning",
      icon: AlertCircle,
      label: "Resubmission Required",
      bgClass: "bg-warning bg-opacity-10 text-warning",
    },
  };
  return configs[props.status] || configs.pending;
});

const statusBadgeClass = computed(() => {
  const baseClass = "badge rounded-pill";
  const statusClasses = {
    pending: "bg-info",
    approved: "bg-success",
    rejected: "bg-danger",
    expired: "bg-warning",
    resubmission_required: "bg-warning",
  };
  return `${baseClass} ${statusClasses[props.status] || "bg-secondary"}`;
});
</script>

<template>
  <div class="doc-card" :class="`doc-card-${status}`">
    <!-- Header -->
    <div class="doc-card-header">
      <div class="d-flex align-items-center gap-2">
        <div
          :class="statusConfig.bgClass"
          style="
            width: 40px;
            height: 40px;
            border-radius: 0.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
          "
        >
          <FileText :size="20" />
        </div>
        <div class="doc-header-content flex-grow-1">
          <h6 class="mb-0">{{ documentName }}</h6>
          <small class="text-muted">{{ documentType }}</small>
        </div>
        <span :class="statusBadgeClass">
          {{ statusConfig.label }}
        </span>
      </div>
      <div v-if="isMandatory" class="mt-2">
        <span class="badge bg-danger">Required</span>
      </div>
    </div>

    <!-- Body -->
    <div class="doc-card-body">
      <!-- Upload Date -->
      <div v-if="uploadDate" class="doc-info-row">
        <span class="doc-label">Uploaded:</span>
        <span class="doc-value">{{ uploadDate }}</span>
      </div>

      <!-- Expiry Date -->
      <div
        v-if="expiryDate"
        class="doc-info-row"
        :class="{ 'text-danger': status === 'expired' }"
      >
        <span class="doc-label">Expires:</span>
        <span class="doc-value">{{ expiryDate }}</span>
      </div>

      <!-- Rejection Reason -->
      <div
        v-if="rejectionReason"
        class="doc-info-row alert alert-danger py-2 px-3 mb-0 mt-3"
      >
        <small>
          <strong>Rejection Reason:</strong><br />
          {{ rejectionReason }}
        </small>
      </div>

      <!-- Admin Notes -->
      <div
        v-if="adminNotes"
        class="doc-info-row alert alert-info py-2 px-3 mb-0 mt-3"
      >
        <small>
          <strong>Admin Notes:</strong><br />
          {{ adminNotes }}
        </small>
      </div>

      <!-- Instructions -->
      <slot name="instructions"></slot>
    </div>

    <!-- Footer Actions -->
    <div class="doc-card-footer">
      <button
        v-if="status === 'approved'"
        class="btn btn-sm btn-outline-primary"
        @click="$emit('download')"
      >
        <Download :size="14" class="me-1" />
        Download
      </button>
      <button
        v-if="status === 'rejected' || status === 'resubmission_required'"
        class="btn btn-sm btn-primary"
        @click="$emit('reupload')"
      >
        <FileText :size="14" class="me-1" />
        Reupload
      </button>
      <button
        v-else-if="status === 'pending'"
        class="btn btn-sm btn-outline-secondary"
        @click="$emit('view')"
      >
        <Eye :size="14" class="me-1" />
        View
      </button>
      <button
        v-if="status !== 'approved'"
        class="btn btn-sm btn-outline-danger"
        @click="$emit('delete')"
      >
        <Trash2 :size="14" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.doc-card {
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  transition: all 0.2s ease;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.doc-card:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.doc-card-pending {
  border-left: 4px solid #3b82f6;
}

.doc-card-approved {
  border-left: 4px solid #10b981;
}

.doc-card-rejected {
  border-left: 4px solid #ef4444;
}

.doc-card-expired {
  border-left: 4px solid #f59e0b;
}

.doc-card-resubmission_required {
  border-left: 4px solid #f59e0b;
}

.doc-card-header {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.doc-header-content h6 {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.doc-header-content small {
  font-size: 0.8125rem;
}

.doc-card-body {
  padding: 1rem;
}

.doc-info-row {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
  margin-bottom: 0.75rem;
  font-size: 0.875rem;
}

.doc-info-row:last-child {
  margin-bottom: 0;
}

.doc-label {
  color: #64748b;
  font-weight: 600;
  white-space: nowrap;
}

.doc-value {
  color: #1e293b;
  word-break: break-word;
}

.doc-card-footer {
  display: flex;
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.btn-primary {
  background: #4f46e5;
  border: none;
  color: white;
}

.btn-primary:hover {
  background: #4338ca;
}

.btn-outline-primary {
  border: 1px solid #4f46e5;
  color: #4f46e5;
  background: transparent;
}

.btn-outline-primary:hover {
  background: #f1f5f9;
}

.btn-outline-secondary {
  border: 1px solid #cbd5e1;
  color: #64748b;
  background: transparent;
}

.btn-outline-secondary:hover {
  background: #f8fafc;
}

.btn-outline-danger {
  border: 1px solid #fecaca;
  color: #dc2626;
  background: transparent;
}

.btn-outline-danger:hover {
  background: #fef2f2;
}

.alert {
  border-radius: 0.375rem;
  margin: 0;
}

.alert-danger {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.alert-info {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e40af;
}

/* Status variations */
.bg-info {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.bg-success {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.bg-danger {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.bg-warning {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.text-danger {
  color: #dc2626;
}

.text-muted {
  color: #94a3b8;
}

.badge {
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge-danger {
  background: #fecaca;
  color: #991b1b;
}

.badge-info {
  background: #bfdbfe;
  color: #1e40af;
}

.badge-success {
  background: #86efac;
  color: #15803d;
}

.badge-warning {
  background: #fcd34d;
  color: #92400e;
}
</style>
