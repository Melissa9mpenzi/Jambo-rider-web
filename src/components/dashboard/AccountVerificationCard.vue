<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">🆔 KYC Documents</div>
      <span class="card-badge" :class="currentDocStatusClass">
        {{ currentDocStatusBadge }}
      </span>
    </div>
    <div class="card-body">
      <!-- No Documents State -->
      <div v-if="!documents || documents.length === 0" class="no-documents">
        <span class="empty-icon">📄</span>
        <p>No KYC documents uploaded yet</p>
      </div>

      <!-- Carousel Container -->
      <div v-else class="carousel-container">
        <!-- Document Counter -->
        <div class="document-counter">
          Document {{ currentIndex + 1 }} of {{ documents.length }}
        </div>

        <!-- Status Alert -->
        <div class="alert" :class="currentDocAlertClass">
          <span class="alert-icon">{{ currentDocAlertIcon }}</span>
          <span>{{ currentDocAlertMessage }}</span>
        </div>

        <!-- Document Info -->
        <div class="info-grid">
          <div class="info-row">
            <span class="info-label">Document Type</span>
            <span class="info-value">{{ currentDocType }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Document Number</span>
            <span class="info-value">{{ currentMaskedDocNumber }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Issued By</span>
            <span class="info-value">{{
              currentDoc?.issuer_name || "N/A"
            }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Issued Date</span>
            <span class="info-value">{{
              formatDate(currentDoc?.issue_date)
            }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Expiry Date</span>
            <span class="info-value" :class="currentDocExpiryClass">{{
              formatDate(currentDoc?.expiry_date)
            }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Verification Status</span>
            <span class="info-value" :class="currentDocStatusValueClass">{{
              currentDoc?.status?.name || "Pending"
            }}</span>
          </div>
        </div>

        <!-- Verification Details -->
        <div v-if="currentDoc?.verified_at" class="verification-details">
          <p>
            <strong>Verified on:</strong>
            {{ formatDateTime(currentDoc.verified_at) }}
          </p>
          <p v-if="currentDoc?.verified_by_user">
            <strong>Verified by:</strong> {{ currentDoc.verified_by_user }}
          </p>
        </div>

        <!-- Rejection Reason -->
        <div v-if="currentDoc?.rejection_reason" class="alert alert-warning">
          <span class="alert-icon">⚠️</span>
          <div>
            <strong>Rejection Reason:</strong> {{ currentDoc.rejection_reason }}
          </div>
        </div>

        <!-- Carousel Navigation -->
        <div class="carousel-nav" v-if="documents.length > 1">
          <button
            class="nav-btn prev-btn"
            @click="previousDocument"
            title="Previous document"
          >
            ◀
          </button>

          <!-- Dots Indicator -->
          <div class="carousel-dots">
            <span
              v-for="(_, index) in documents"
              :key="index"
              class="dot"
              :class="{ active: index === currentIndex }"
              @click="currentIndex = index"
              :title="`Document ${index + 1}`"
            ></span>
          </div>

          <button
            class="nav-btn next-btn"
            @click="nextDocument"
            title="Next document"
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  data: {
    type: [Object, Array],
    default: () => ({}),
  },
});

defineEmits(["action"]);

// State
const currentIndex = ref(0);

// Convert single document to array, or use existing array
const documents = computed(() => {
  if (!props.data) return [];
  if (Array.isArray(props.data)) return props.data;
  // If it's a single document, wrap in array
  return (
    props.data.documents || (props.data.kyc_document_id ? [props.data] : [])
  );
});

// Current document
const currentDoc = computed(() => {
  return documents.value[currentIndex.value] || null;
});

// Navigation methods
const nextDocument = () => {
  currentIndex.value = (currentIndex.value + 1) % documents.value.length;
};

const previousDocument = () => {
  currentIndex.value =
    (currentIndex.value - 1 + documents.value.length) % documents.value.length;
};

// Computed properties for current document
const currentDocType = computed(() => {
  return currentDoc.value?.doc_type?.name || "N/A";
});

const currentMaskedDocNumber = computed(() => {
  const docNum = currentDoc.value?.doc_number;
  if (!docNum) return "N/A";
  if (docNum.length <= 4) return docNum;
  return docNum.slice(0, 3) + "*".repeat(docNum.length - 6) + docNum.slice(-3);
});

const currentDocStatusClass = computed(() => {
  const status = currentDoc.value?.status?.code || "pending";
  return {
    "status-complete": status === "approved",
    "status-pending": status === "pending",
    "status-rejected": status === "rejected",
  };
});

const currentDocStatusBadge = computed(() => {
  const status = currentDoc.value?.status?.code || "pending";
  const badges = {
    approved: "✓ VERIFIED",
    pending: "⏳ PENDING",
    rejected: "✗ REJECTED",
  };
  return badges[status] || "UNKNOWN";
});

const currentDocAlertClass = computed(() => {
  const status = currentDoc.value?.status?.code || "pending";
  return {
    "alert-success": status === "approved",
    "alert-warning": status === "pending",
    "alert-error": status === "rejected",
  };
});

const currentDocAlertIcon = computed(() => {
  const status = currentDoc.value?.status?.code || "pending";
  return status === "approved" ? "✓" : status === "rejected" ? "✗" : "⏳";
});

const currentDocAlertMessage = computed(() => {
  const status = currentDoc.value?.status?.code || "pending";
  const messages = {
    approved: "Document verified successfully!",
    pending: "Your document is under review.",
    rejected: "Your document was rejected. Please resubmit.",
  };
  return messages[status] || "Status unknown";
});

const currentDocExpiryClass = computed(() => {
  if (!currentDoc.value?.expiry_date) return "";
  const expiry = new Date(currentDoc.value.expiry_date);
  const today = new Date();
  const daysUntilExpiry = Math.floor((expiry - today) / (1000 * 60 * 60 * 24));

  if (daysUntilExpiry < 0) return "status-error";
  if (daysUntilExpiry < 30) return "status-warning";
  return "";
});

const currentDocStatusValueClass = computed(() => {
  const status = currentDoc.value?.status?.code || "pending";
  return {
    "status-green": status === "approved",
    "status-orange": status === "pending",
    "status-red": status === "rejected",
  };
});

// Helper functions
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const formatDateTime = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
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
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: var(--kpy-accent, #ffa500);
}

.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 1rem;
  font-weight: 700;
}

.card-badge {
  padding: 0.375rem 0.75rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  background: white;
}

.status-complete {
  color: #22c55e;
}

.status-pending {
  color: #f59e0b;
}

.status-rejected {
  color: #ef4444;
}

.card-body {
  padding: 1.5rem;
}

.no-documents {
  text-align: center;
  padding: 2rem 1rem;
  color: #94a3b8;
}

.empty-icon {
  font-size: 2rem;
  display: block;
  margin-bottom: 0.5rem;
}

.carousel-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.document-counter {
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.alert {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  font-size: 0.9rem;
}

.alert-success {
  background: #f0fdf4;
  border-left: 3px solid #22c55e;
  color: #166534;
}

.alert-warning {
  background: #fffbeb;
  border-left: 3px solid #f59e0b;
  color: #92400e;
}

.alert-error {
  background: #fef2f2;
  border-left: 3px solid #ef4444;
  color: #7f1d1d;
}

.alert-icon {
  flex-shrink: 0;
  font-weight: 700;
}

.info-grid {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 1rem 0;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.9rem;
  gap: 1rem;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  color: #64748b;
  font-weight: 600;
  flex: 0 0 auto;
}

.info-value {
  font-weight: 700;
  color: #0a3161;
  text-align: right;
  flex: 1;
}

.status-green {
  color: #22c55e !important;
}

.status-orange {
  color: #f59e0b !important;
}

.status-red {
  color: #ef4444 !important;
}

.status-warning {
  color: #f59e0b !important;
}

.status-error {
  color: #ef4444 !important;
}

.verification-details {
  margin-top: 1rem;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 8px;
  font-size: 0.85rem;
}

.verification-details p {
  margin: 0.25rem 0;
  color: #475569;
}

/* Carousel Navigation */
.carousel-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.nav-btn {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border: 1.5px solid #cbd5e1;
  background: white;
  border-radius: 8px;
  color: #0a3161;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-btn:hover {
  background: #f8fafc;
  border-color: #3b82f6;
  color: #3b82f6;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.15);
}

.nav-btn:active {
  transform: scale(0.95);
}

.carousel-dots {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
  flex: 1;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #cbd5e1;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dot:hover {
  background: #94a3b8;
}

.dot.active {
  background: #3b82f6;
  width: 24px;
  border-radius: 4px;
}

/* Responsive */
@media (max-width: 640px) {
  .carousel-nav {
    gap: 1rem;
  }

  .nav-btn {
    width: 32px;
    height: 32px;
    font-size: 0.9rem;
  }

  .dot {
    width: 6px;
    height: 6px;
  }

  .dot.active {
    width: 20px;
  }
}
</style>
