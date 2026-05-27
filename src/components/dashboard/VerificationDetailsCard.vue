<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">📋 Verification Details</div>
    </div>

    <div class="card-body">
      <!-- Summary Section at Top -->
      <div class="details-section summary-section-top">
        <h4 class="section-header">📄 Documents Summary</h4>
        <div class="summary-grid">
          <div class="summary-item">
            <div class="summary-number approved">{{ approvedCount }}</div>
            <div class="summary-label">Approved</div>
          </div>
          <div class="summary-item">
            <div class="summary-number pending">{{ pendingCount }}</div>
            <div class="summary-label">Pending</div>
          </div>
          <div class="summary-item">
            <div class="summary-number rejected">{{ rejectedCount }}</div>
            <div class="summary-label">Rejected</div>
          </div>
          <div class="summary-item">
            <div class="summary-number warning">{{ resubmitCount }}</div>
            <div class="summary-label">Needs Action</div>
          </div>
        </div>
      </div>

      <!-- Documents Section with Status Badges -->
      <div class="details-section">
        <h4 class="section-header">📄 KYC Documents</h4>

        <!-- Dynamic Document Items -->
        <div
          v-for="(requirement, idx) in requirements"
          :key="idx"
          class="document-item"
          :class="`status-${requirement.status}`"
        >
          <div class="document-header">
            <span class="document-name">
              {{ getDocumentIcon(requirement.doc_type?.code) }}
              {{ requirement.doc_type?.name || requirement.name || "Document" }}
            </span>
            <span
              :class="[
                'status-badge',
                `status-${getStatusClass(requirement.status)}`,
              ]"
            >
              {{ getStatusBadge(requirement.status) }}
            </span>
          </div>

          <div v-if="requirement.submitted_at" class="document-details">
            <span class="detail-text">
              Uploaded: {{ formatDate(requirement.submitted_at) }}
            </span>
            <span v-if="requirement.verified_at" class="detail-text">
              Verified: {{ formatDate(requirement.verified_at) }}
            </span>
          </div>

          <!-- Status-specific notifications -->
          <div
            v-if="requirement.status === 'pending_review'"
            class="notification notification-info"
          >
            <span class="notification-icon">ℹ️</span>
            <span>
              Your document is being verified. Please wait for the review to
              complete.
            </span>
          </div>

          <div
            v-if="requirement.status === 'rejected'"
            class="notification notification-error"
          >
            <span class="notification-icon">⚠️</span>
            <span>
              {{
                requirement.rejection_reason ||
                "Document rejected. Please resubmit."
              }}
            </span>
          </div>

          <div
            v-if="requirement.status === 'resubmission_required'"
            class="notification notification-warning"
          >
            <span class="notification-icon">❗</span>
            <span>
              {{
                requirement.feedback || "This document requires resubmission."
              }}
            </span>
          </div>

          <!-- Action buttons -->
          <button
            v-if="
              ['rejected', 'resubmission_required'].includes(requirement.status)
            "
            class="btn btn-small btn-resubmit"
            @click="$emit('action', 'resubmit-doc', requirement.id)"
          >
            Resubmit Document
          </button>
        </div>

        <!-- Empty state -->
        <div
          v-if="!requirements || requirements.length === 0"
          class="empty-state"
        >
          <p class="empty-message">No documents to verify</p>
        </div>
      </div>
    </div>

    <div class="card-footer">
      <button
        class="btn btn-secondary"
        @click="$emit('action', 'view-requirements')"
      >
        View Requirements
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  requirements: {
    type: Array,
    default: () => [],
  },
});

defineEmits(["action"]);

// Compute summary counts
const approvedCount = computed(
  () => props.requirements?.filter((r) => r.status === "fulfilled").length || 0,
);

const pendingCount = computed(
  () =>
    props.requirements?.filter((r) => r.status === "pending_review").length ||
    0,
);

const rejectedCount = computed(
  () => props.requirements?.filter((r) => r.status === "rejected").length || 0,
);

const resubmitCount = computed(
  () =>
    props.requirements?.filter((r) => r.status === "resubmission_required")
      .length || 0,
);

// Helper: Get icon for document type
const getDocumentIcon = (code) => {
  const iconMap = {
    "PER-GLB-BEN-NI": "🪪", // National ID
    "PER-GLB-BEN-PP": "🪪", // Passport
    "PER-GLB-BEN-ID": "🪪", // ID Card
    "VEH-GLB-RID-VR": "📋", // Vehicle Registration
    "VEH-GLB-RID-INS": "📄", // Vehicle Insurance
    "VEH-GLB-RID-TC": "📋", // Traffic Clearance
    "PER-GLB-BEN-SF": "📸", // Selfie
    "PER-GLB-BEN-PH": "📸", // Photo
    "FIN-GLB-RID-BA": "🏦", // Bank Account
    "PER-GLB-BEN-DL": "🚗", // Driver's License
    "PER-GLB-BEN-PR": "📋", // Professional Rider License
  };
  return iconMap[code] || "📄";
};

// Helper: Get status class for CSS styling
const getStatusClass = (status) => {
  const classMap = {
    fulfilled: "approved",
    pending_review: "pending",
    rejected: "rejected",
    resubmission_required: "warning",
    not_submitted: "secondary",
    expired: "secondary",
  };
  return classMap[status] || "secondary";
};

// Helper: Get readable status badge text
const getStatusBadge = (status) => {
  const badgeMap = {
    fulfilled: "✓ Approved",
    pending_review: "⏳ Pending Review",
    rejected: "✗ Rejected",
    resubmission_required: "❗ Resubmit",
    not_submitted: "○ Not Submitted",
    expired: "⏰ Expired",
  };
  return badgeMap[status] || "Unknown";
};

// Helper: Format date
const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
</script>

<style scoped>
.card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
  margin-bottom: 1.5rem;
}

.card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  transition: all 0.3s ease;
}

.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  color: white;
}

.card-title {
  font-size: 0.95rem;
  font-weight: 700;
  margin: 0;
}

.card-body {
  padding: 1.25rem;
}

/* Info Grid Layout - 2 Columns */
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #f0f0f0;
}

.info-column {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.column-header {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f766e;
  margin: 0 0 1.25rem 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.625rem 0;
  gap: 1rem;
  border-bottom: 1px solid #f3f4f6;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 0.9rem;
  color: #666;
  font-weight: 600;
  flex: 0 0 auto;
}

.info-value {
  font-size: 0.95rem;
  color: #333;
  font-weight: 600;
  text-align: right;
  flex: 1;
}

.info-value.status-approved {
  color: #16a34a;
  font-weight: 700;
}

.info-value.status-pending {
  color: #d97706;
  font-weight: 700;
}

.verified-date {
  background: #f0fdf4;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  margin-top: 0.5rem;
  border-bottom: none;
}

.info-text {
  font-size: 0.85rem;
  color: #16a34a;
  font-weight: 500;
}

.details-section {
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f0f0f0;
}

.details-section:last-of-type {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.section-header {
  font-size: 0.8rem;
  font-weight: 700;
  color: #0f766e;
  margin: 0 0 0.75rem 0;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  gap: 1rem;
}

.detail-label {
  font-size: 0.9rem;
  color: #666;
  font-weight: 600;
  min-width: 150px;
}

.detail-value {
  font-size: 0.95rem;
  color: #333;
  font-weight: 500;
  text-align: right;
}

.status-row {
  background: #f0fdf4;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin-top: 0.5rem;
}

.status-approved {
  color: #16a34a;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Document Items */
.document-item {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 0.75rem;
  margin-bottom: 0.75rem;
  transition: all 0.3s ease;
}

.document-item:hover {
  background: #f3f4f6;
  border-color: #0f766e;
}

.document-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  gap: 0.5rem;
}

.document-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: #333;
  flex: 1;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
}

.status-badge.status-approved {
  background: #dcfce7;
  color: #16a34a;
}

.status-badge.status-pending {
  background: #fef3c7;
  color: #d97706;
}

.status-badge.status-rejected {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.status-clarification {
  background: #dbeafe;
  color: #2563eb;
}

.document-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.detail-text {
  font-size: 0.75rem;
  color: #666;
}

/* Notification Styles */
.notification {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 4px;
  margin: 0.5rem 0;
  font-size: 0.75rem;
  border-left: 3px solid;
}

.notification-icon {
  flex-shrink: 0;
  font-size: 1rem;
}

.notification-info {
  background: #e0f2fe;
  border-left-color: #0284c7;
  color: #0c4a6e;
}

.notification-warning {
  background: #fef3c7;
  border-left-color: #f59e0b;
  color: #78350f;
}

.notification-error {
  background: #fee2e2;
  border-left-color: #dc2626;
  color: #7f1d1d;
}

/* Buttons */
.btn {
  padding: 0.625rem 1.25rem;
  border-radius: 6px;
  border: none;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-block;
}

.btn-small {
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
  margin-top: 0.75rem;
}

.btn-resubmit {
  background: #dc2626;
  color: white;
}

.btn-resubmit:hover {
  background: #b91c1c;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
}

.btn-clarify {
  background: #2563eb;
  color: white;
}

.btn-clarify:hover {
  background: #1d4ed8;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-outline {
  border: 2px solid #0f766e;
  color: #0f766e;
  background: white;
}

.btn-outline:hover {
  background: #f0fdf4;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.2);
}

.btn-secondary {
  background: #0f766e;
  color: white;
}

.btn-secondary:hover {
  background: #0d9488;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.3);
}

.card-footer {
  padding: 0.75rem 1.25rem;
  background: #f8fafc;
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

/* Summary Section */
.summary-section {
  background: #f8fafc;
  border-radius: 8px;
  padding: 0.875rem;
  border: 1px solid #e5e7eb;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  text-align: center;
}

.summary-item {
  padding: 0.5rem 0.375rem;
  background: white;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.summary-number {
  font-size: 1.25rem;
  font-weight: 800;
  margin-bottom: 0.125rem;
  line-height: 1.2;
}

.summary-number.approved {
  color: #16a34a;
}

.summary-number.pending {
  color: #d97706;
}

.summary-number.rejected {
  color: #dc2626;
}

.summary-number.warning {
  color: #2563eb;
}

.summary-label {
  font-size: 0.65rem;
  color: #666;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.2px;
  line-height: 1.1;
  word-break: break-word;
}

.summary-section-top {
  margin-bottom: 1.25rem !important;
  padding-bottom: 1.25rem !important;
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .document-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .info-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .info-value {
    text-align: left;
  }
}
</style>
