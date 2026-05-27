<template>
  <div class="documents-container">
    <div class="page-header">
      <h1 class="page-title">KYC Documents</h1>
      <p class="page-subtitle">Upload and manage your verification documents</p>
    </div>

    <!-- KYC Progress -->
    <div v-if="!loading" class="kyc-progress-card">
      <div class="progress-header">
        <h3>Verification Progress</h3>
        <span class="progress-percentage"
          >{{ kycStore.percentageComplete }}%</span
        >
      </div>
      <div class="progress-bar">
        <div
          class="progress-fill"
          :style="{ width: kycStore.percentageComplete + '%' }"
        ></div>
      </div>
      <p class="progress-text">
        {{ kycStore.requirementsStatus.fulfilled }} of
        {{ kycStore.requirementsStatus.total }} documents uploaded
      </p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading your documents...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger">
      <AlertCircle :size="20" />
      {{ error }}
      <button @click="loadDocuments" class="btn btn-sm btn-outline">
        Retry
      </button>
    </div>

    <!-- Documents by Category -->
    <div v-else class="documents-grid">
      <div
        v-for="(reqs, category) in kycStore.groupedByCategory"
        :key="category"
        class="category-card"
      >
        <h3 class="category-title">{{ category }}</h3>

        <div class="documents-list">
          <div
            v-for="req in reqs"
            :key="req.id"
            :class="['document-item', { 'is-fulfilled': req.is_fulfilled }]"
          >
            <div class="document-header">
              <div class="document-info">
                <h4 class="document-name">
                  {{ req.description || req.document_type?.name }}
                </h4>
                <p
                  v-if="req.document_type?.description"
                  class="document-description"
                >
                  {{ req.document_type.description }}
                </p>
              </div>
              <div class="document-status">
                <span
                  v-if="req.is_fulfilled"
                  class="status-badge status-fulfilled"
                >
                  ✓ Uploaded
                </span>
                <span
                  v-else-if="req.is_required"
                  class="status-badge status-required"
                >
                  Required
                </span>
                <span v-else class="status-badge status-optional">
                  Optional
                </span>
              </div>
            </div>

            <div v-if="!req.is_fulfilled" class="document-action">
              <button
                @click="goToUpload(req.id, category)"
                class="btn btn-primary"
              >
                Upload Document
              </button>
            </div>

            <div v-else class="document-proof">
              <p class="proof-text">
                Document verified on {{ formatDate(req.verified_at) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Completion Banner -->
    <div v-if="!loading && kycStore.isKycComplete" class="completion-banner">
      <CheckCircle :size="24" />
      <h3>KYC Verification Complete!</h3>
      <p>
        Your account has been fully verified. You can now operate unrestricted.
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { AlertCircle, CheckCircle } from "lucide-vue-next";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useKycStore } from "@/stores/kyc";

const router = useRouter();
const authStore = useAuthStore();
const kycStore = useKycStore();

// Computed properties from store
const loading = computed(() => kycStore.loadingRequirements);
const error = computed(() => kycStore.error);

/**
 * Load KYC documents on component mount
 */
const loadDocuments = async () => {
  try {
    const rider = authStore.rider;
    if (!rider?.kyc_subject_id) {
      error.value =
        "KYC subject ID not found. Please complete your profile first.";
      return;
    }

    kycStore.setKycSubject(rider.kyc_subject_id);
    await kycStore.fetchRequirements(rider.kyc_subject_id);
  } catch (err) {
    console.error("Error loading documents:", err);
  }
};

/**
 * Navigate to upload page for a document
 */
const goToUpload = (requirementId, category) => {
  router.push({
    name: "KycDocumentUpload",
    params: { requirementId },
    query: { category },
  });
};

/**
 * Format date
 */
const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

onMounted(() => {
  loadDocuments();
});
</script>

<style scoped>
.documents-container {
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

.kyc-progress-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.progress-header h3 {
  margin: 0;
  font-size: 1rem;
  color: #1e293b;
}

.progress-percentage {
  font-size: 1.5rem;
  font-weight: 700;
  color: #4f46e5;
}

.progress-bar {
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.75rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4f46e5, #7c3aed);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
}

.documents-grid {
  display: grid;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.category-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.category-title {
  margin: 0 0 1rem 0;
  font-size: 1.125rem;
  font-weight: 700;
  color: #1e293b;
  border-bottom: 2px solid #e2e8f0;
  padding-bottom: 0.75rem;
}

.documents-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.document-item {
  padding: 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.document-item.is-fulfilled {
  background: rgba(16, 185, 129, 0.05);
  border-color: #10b981;
}

.document-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.document-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.document-info {
  flex: 1;
}

.document-name {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: #1e293b;
}

.document-description {
  margin: 0.25rem 0 0 0;
  font-size: 0.875rem;
  color: #64748b;
}

.document-status {
  display: flex;
  gap: 0.5rem;
}

.status-badge {
  display: inline-block;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
}

.status-fulfilled {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.status-required {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.status-optional {
  background: rgba(156, 163, 175, 0.1);
  color: #64748b;
}

.document-action {
  margin-top: 1rem;
}

.document-proof {
  margin-top: 0.75rem;
  padding: 0.75rem;
  background: rgba(16, 185, 129, 0.05);
  border-radius: 6px;
}

.proof-text {
  margin: 0;
  font-size: 0.875rem;
  color: #10b981;
  font-weight: 500;
}

.completion-banner {
  background: linear-gradient(
    135deg,
    rgba(16, 185, 129, 0.1),
    rgba(79, 70, 229, 0.1)
  );
  border: 2px solid #10b981;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  margin-top: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.completion-banner h3 {
  margin: 0;
  font-size: 1.25rem;
  color: #10b981;
  font-weight: 700;
}

.completion-banner p {
  margin: 0;
  color: #64748b;
}

.btn {
  padding: 0.625rem 1.25rem;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  transition: all 0.2s ease;
}

.btn-primary {
  background: #4f46e5;
  color: white;
}

.btn-primary:hover {
  background: #4338ca;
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

.alert {
  padding: 1rem 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.alert-danger {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
  border: 1px solid #fecaca;
}
</style>
