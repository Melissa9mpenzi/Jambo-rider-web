<script setup>
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  watch,
  nextTick,
} from "vue";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { useKycStore } from "@/stores/kyc";
import {
  FileText,
  Upload,
  Eye,
  Check,
  AlertCircle,
  RefreshCw,
  Download,
} from "lucide-vue-next";
import { Modal } from "bootstrap";

const authStore = useAuthStore();
const ui = useUiStore();
const kycStore = useKycStore();

// Modal refs
const uploadModal = ref(null);
const documentModal = ref(null);
const uploadModalInstance = ref(null);
const documentModalInstance = ref(null);
const fileInput = ref(null);

const loading = ref(false);
const uploading = ref(false);
const preselectedRequirement = ref(null);
const showOptionalFields = ref(false);

const selectedDocument = ref(null);
const selectedRequirement = ref(null);

let refreshDebounceTimer = null;

const uploadForm = ref({
  doc_type_code: "",
  doc_number: "",
  issuer_name: "",
  issue_date: "",
  expiry_date: "",
  file: null,
});

const requiredDocuments = ref([]);
const requirementsSummary = ref(null);

const mandatoryRequirements = computed(() =>
  requiredDocuments.value.filter((req) => req.is_mandatory),
);

const optionalRequirements = computed(() =>
  requiredDocuments.value.filter((req) => !req.is_mandatory),
);

const statusTrackedRequirements = computed(() => {
  return requiredDocuments.value.map((req) => ({
    ...req,
    requirement_status_id: req.requirement_status_id,
    needs_action: [
      "not_submitted",
      "resubmission_required",
      "rejected",
      "expired",
    ].includes(req.status),
  }));
});

const selectedRequirementComputed = computed(() => {
  if (!uploadForm.value.doc_type_code) return null;
  const all = [...mandatoryRequirements.value, ...optionalRequirements.value];
  return all.find((r) => r.doc_type?.code === uploadForm.value.doc_type_code);
});

const summary = computed(() => {
  if (
    requirementsSummary.value &&
    requirementsSummary.value.total_requirements > 0
  ) {
    return {
      total: requirementsSummary.value.total_requirements,
      fulfilled: requirementsSummary.value.fulfilled_count,
      pending_review: requirementsSummary.value.pending_review_count,
      not_submitted: requirementsSummary.value.not_submitted_count,
      rejected: requirementsSummary.value.rejected_count,
      expired: requirementsSummary.value.expired_count,
      needs_resubmission: requirementsSummary.value.needs_resubmission_count,
      percentage: requirementsSummary.value.completion_percentage,
    };
  }

  const stats = {
    total: requiredDocuments.value.length,
    fulfilled: 0,
    pending_review: 0,
    not_submitted: 0,
    rejected: 0,
    expired: 0,
    needs_resubmission: 0,
  };

  requiredDocuments.value.forEach((req) => {
    const status = req.status || "not_submitted";
    if (status === "fulfilled") stats.fulfilled++;
    else if (status === "pending_review") stats.pending_review++;
    else if (status === "rejected") stats.rejected++;
    else if (status === "expired") stats.expired++;
    else if (status === "resubmission_required") stats.needs_resubmission++;
    else stats.not_submitted++;
  });

  stats.percentage =
    stats.total > 0
      ? Math.round(
          ((stats.fulfilled + stats.pending_review) / stats.total) * 100,
        )
      : 0;

  return stats;
});

// Helper Functions
const getProgressClass = (pct) => {
  if (pct === 100) return "bg-success";
  if (pct >= 70) return "bg-primary";
  if (pct >= 40) return "bg-warning";
  return "bg-danger";
};

const getProgressBadgeClass = (pct) => {
  if (pct === 100) return "bg-success";
  if (pct >= 70) return "bg-primary";
  return "bg-warning";
};

const getCardClass = (req) => {
  if (req.status === "fulfilled") return "card-success";
  if (req.status === "rejected") return "card-danger";
  if (req.status === "pending_review") return "card-warning";
  if (req.is_mandatory && req.status === "not_submitted") return "card-info";
  return "";
};

const getStatusBadge = (status) => {
  const map = {
    fulfilled: "bg-success",
    rejected: "bg-danger",
    pending_review: "bg-warning",
    not_submitted: "bg-secondary",
    expired: "bg-secondary",
    resubmission_required: "bg-warning",
  };
  return map[status] || "bg-secondary";
};

const getStatusText = (status) => {
  const map = {
    not_submitted: "Not Uploaded",
    pending_review: "Under Review",
    fulfilled: "Approved",
    rejected: "Rejected",
    expired: "Expired",
    resubmission_required: "Resubmit",
  };
  return map[status] || status;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const isImageFile = (url) => {
  if (!url) return false;
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
};

const getAccessibleUrl = (url) => {
  if (!url) return "";
  const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
  return url.startsWith("http") ? url : apiBase + url;
};

const resetUploadForm = () => {
  uploadForm.value = {
    doc_type_code: "",
    doc_number: "",
    issuer_name: "",
    issue_date: "",
    expiry_date: "",
    file: null,
  };
  showOptionalFields.value = false;
  preselectedRequirement.value = null;
  if (fileInput.value) {
    fileInput.value.value = "";
  }
};

// Data Loading
const loadRequirements = async () => {
  if (!authStore.rider?.kyc_subject_id) {
    requiredDocuments.value = [];
    requirementsSummary.value = null;
    return;
  }

  loading.value = true;
  try {
    // Fetch from kyc store
    await kycStore.fetchRequirements(authStore.rider.kyc_subject_id);
    await kycStore.fetchDocuments(authStore.rider.kyc_subject_id);

    // Use store data
    const requirements = kycStore.requirements || [];
    requiredDocuments.value = requirements;

    // Build summary from requirements
    const fulfilled = requirements.filter(
      (r) => r.status === "fulfilled",
    ).length;
    const pending = requirements.filter(
      (r) => r.status === "pending_review",
    ).length;
    const notSubmitted = requirements.filter(
      (r) => r.status === "not_submitted",
    ).length;
    const rejected = requirements.filter((r) => r.status === "rejected").length;
    const expired = requirements.filter((r) => r.status === "expired").length;
    const needsResubmission = requirements.filter(
      (r) => r.status === "resubmission_required",
    ).length;

    const total = requirements.length;
    const completion = total > 0 ? Math.round((fulfilled / total) * 100) : 0;

    requirementsSummary.value = {
      total_requirements: total,
      fulfilled_count: fulfilled,
      pending_review_count: pending,
      not_submitted_count: notSubmitted,
      rejected_count: rejected,
      expired_count: expired,
      needs_resubmission_count: needsResubmission,
      completion_percentage: completion,
      is_complete: completion === 100,
    };
  } catch (error) {
    console.error("Failed to load requirements:", error);
    ui.addToast({
      type: "danger",
      message: "Failed to load document requirements",
    });
    requiredDocuments.value = [];
    requirementsSummary.value = null;
  } finally {
    loading.value = false;
  }
};

const handleRefresh = () => {
  if (refreshDebounceTimer) clearTimeout(refreshDebounceTimer);
  refreshDebounceTimer = setTimeout(() => {
    loadRequirements();
  }, 300);
};

// Upload Modal
const openUploadModal = async () => {
  resetUploadForm();
  preselectedRequirement.value = null;

  await nextTick();

  if (
    !mandatoryRequirements.value.length &&
    !optionalRequirements.value.length
  ) {
    ui.addToast({ type: "warning", message: "No document types configured" });
    return;
  }

  if (uploadModal.value) {
    uploadModalInstance.value = new Modal(uploadModal.value);
    uploadModalInstance.value.show();
  }
};

const openUploadModalForRequirement = async (req) => {
  preselectedRequirement.value = req;
  uploadForm.value = {
    doc_type_code: req.doc_type.code,
    doc_number: "",
    issuer_name: "",
    issue_date: "",
    expiry_date: "",
    file: null,
  };
  showOptionalFields.value = false;

  await nextTick();
  if (uploadModal.value) {
    uploadModalInstance.value = new Modal(uploadModal.value);
    uploadModalInstance.value.show();
  }
};

const handleFileChange = (event) => {
  const file = event.target.files?.[0];
  if (file) {
    if (file.size > 10 * 1024 * 1024) {
      ui.addToast({
        type: "danger",
        message: "File size must be less than 10MB",
      });
      event.target.value = "";
      return;
    }
    uploadForm.value.file = file;
  }
};

const handleUpload = async () => {
  if (!authStore.rider?.kyc_subject_id) {
    console.error("[DocumentsTab] KYC Subject ID not found");
    ui.addToast({ type: "danger", message: "KYC Subject ID not found" });
    return;
  }

  if (!uploadForm.value.file) {
    console.error("[DocumentsTab] No file selected");
    ui.addToast({ type: "danger", message: "Please select a file" });
    return;
  }

  if (!uploadForm.value.doc_type_code) {
    console.error("[DocumentsTab] No document type selected");
    ui.addToast({ type: "danger", message: "Please select a document type" });
    return;
  }

  uploading.value = true;
  try {
    console.log("[DocumentsTab] Starting upload:", {
      kyc_subject_id: authStore.rider.kyc_subject_id,
      doc_type_code: uploadForm.value.doc_type_code,
      file: uploadForm.value.file.name,
    });

    // Call upload via kyc store
    await kycStore.uploadDocument(authStore.rider.kyc_subject_id, {
      doc_type_code: uploadForm.value.doc_type_code,
      file: uploadForm.value.file,
      doc_number: uploadForm.value.doc_number || null,
      issuer_name: uploadForm.value.issuer_name || null,
      issue_date: uploadForm.value.issue_date || null,
      expiry_date: uploadForm.value.expiry_date || null,
    });

    console.log("[DocumentsTab] Upload successful");

    // Reload requirements to show updated status
    await loadRequirements();

    ui.addToast({
      type: "success",
      message: "Document uploaded successfully",
    });
    resetUploadForm();

    if (uploadModalInstance.value) uploadModalInstance.value.hide();
  } catch (error) {
    console.error("[DocumentsTab] Upload failed:", error);
    ui.addToast({
      type: "danger",
      message:
        error.response?.data?.error ||
        error.message ||
        "Failed to upload document",
    });
  } finally {
    uploading.value = false;
  }
};

// Document Viewer
const openDocumentModal = async (requirement) => {
  selectedRequirement.value = requirement;
  selectedDocument.value = requirement.current_document;

  await nextTick();
  if (documentModal.value) {
    documentModalInstance.value = new Modal(documentModal.value);
    documentModalInstance.value.show();
  }
};

const closeDocumentModal = () => {
  if (documentModalInstance.value) {
    documentModalInstance.value.hide();
  }
  selectedDocument.value = null;
  selectedRequirement.value = null;
};

// Lifecycle
watch(
  () => ({
    kyc_subject_id: authStore.rider?.kyc_subject_id,
  }),
  (newVal, oldVal) => {
    if (
      newVal.kyc_subject_id &&
      newVal.kyc_subject_id !== oldVal?.kyc_subject_id
    ) {
      loadRequirements();
    }
  },
);

onMounted(() => {
  loadRequirements();
});

onBeforeUnmount(() => {
  if (refreshDebounceTimer) clearTimeout(refreshDebounceTimer);
  if (uploadModalInstance.value) uploadModalInstance.value.dispose();
  if (documentModalInstance.value) documentModalInstance.value.dispose();
});
</script>

<template>
  <div class="documents-tab">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h5 class="mb-1">Document Management</h5>
        <p class="text-muted mb-0">Upload and track KYC documents</p>
      </div>
      <div class="d-flex gap-2">
        <button
          class="btn btn-outline-secondary btn-sm"
          @click="handleRefresh"
          :disabled="loading"
        >
          <RefreshCw :size="16" :class="{ spin: loading }" class="me-2" />
          Refresh
        </button>
        <button
          class="btn btn-primary btn-sm"
          @click="openUploadModal"
          :disabled="loading"
        >
          <Upload :size="16" class="me-2" />
          Upload Document
        </button>
      </div>
    </div>

    <!-- Progress Card -->
    <div
      v-if="summary && summary.total > 0"
      class="card mb-4 border-0 shadow-sm"
    >
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="mb-0">Completion Progress</h6>
          <span
            class="badge"
            :class="getProgressBadgeClass(summary.percentage)"
          >
            {{ summary.percentage }}% Complete
          </span>
        </div>
        <div class="progress mb-3" style="height: 12px">
          <div
            class="progress-bar"
            :class="getProgressClass(summary.percentage)"
            :style="{ width: summary.percentage + '%' }"
          ></div>
        </div>
        <div class="row text-center g-3">
          <div class="col-6 col-md-4">
            <div class="stat-value text-success">{{ summary.fulfilled }}</div>
            <small class="text-muted">Fulfilled</small>
          </div>
          <div class="col-6 col-md-4">
            <div class="stat-value text-info">{{ summary.pending_review }}</div>
            <small class="text-muted">Pending Review</small>
          </div>
          <div class="col-6 col-md-4">
            <div class="stat-value text-warning">
              {{ summary.not_submitted }}
            </div>
            <small class="text-muted">Not Submitted</small>
          </div>
          <div class="col-6 col-md-4">
            <div class="stat-value text-danger">{{ summary.rejected }}</div>
            <small class="text-muted">Rejected</small>
          </div>
          <div class="col-6 col-md-4">
            <div class="stat-value text-secondary">{{ summary.expired }}</div>
            <small class="text-muted">Expired</small>
          </div>
          <div class="col-6 col-md-4">
            <div class="stat-value text-dark">
              {{ summary.needs_resubmission }}
            </div>
            <small class="text-muted">Resubmission</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Pre-Approval Checklist Notice -->
    <div
      v-if="summary && summary.fulfilled === summary.total && summary.total > 0"
      class="alert alert-success border-0 mb-4 d-flex align-items-center"
    >
      <Check :size="20" class="me-2 flex-shrink-0" />
      <div>
        <strong>Pre-Approval Checklist Complete!</strong>
        <br />
        All required documents have been submitted and approved. Your account is
        ready for activation.
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Requirements Grid -->
    <div v-else-if="statusTrackedRequirements.length > 0" class="row g-3">
      <div
        v-for="req in statusTrackedRequirements"
        :key="req.requirement_status_id || req.doc_type.code"
        class="col-md-6 col-lg-4"
      >
        <div class="doc-card" :class="getCardClass(req)">
          <!-- Header -->
          <div class="doc-card-header">
            <div class="d-flex align-items-center gap-2">
              <FileText :size="20" class="text-muted" />
              <h6 class="mb-0 flex-grow-1">{{ req.doc_type.name }}</h6>
              <span class="badge badge-sm" :class="getStatusBadge(req.status)">
                {{ getStatusText(req.status) }}
              </span>
            </div>
            <span v-if="req.is_mandatory" class="badge badge-sm bg-danger mt-2">
              Required
            </span>
          </div>

          <!-- Body -->
          <div class="doc-card-body">
            <!-- Instructions -->
            <div v-if="req.instructions" class="mb-3">
              <small class="text-muted d-block">
                <AlertCircle :size="14" class="me-1" />
                {{ req.instructions }}
              </small>
            </div>

            <!-- Document Info -->
            <div v-if="req.current_document" class="document-info">
              <div class="info-row">
                <span class="label">Document ID:</span>
                <span class="value"
                  >#{{
                    req.current_document.kyc_document_id ||
                    req.current_document.document_id
                  }}</span
                >
              </div>
              <div class="info-row">
                <span class="label">Uploaded:</span>
                <span class="value">{{
                  formatDate(
                    req.current_document.created_at ||
                      req.submission_date ||
                      req.uploaded_at,
                  )
                }}</span>
              </div>
              <div
                v-if="req.current_document.rejection_reason"
                class="info-row"
              >
                <span class="label text-danger">Reason:</span>
                <span class="value text-danger small">{{
                  req.current_document.rejection_reason
                }}</span>
              </div>
              <div v-if="req.admin_notes" class="info-row">
                <span class="label">Admin Notes:</span>
                <span class="value small">{{ req.admin_notes }}</span>
              </div>
            </div>

            <!-- Age Warning -->
            <div
              v-if="req.max_age_days"
              class="alert alert-warning py-2 px-2 mt-2 mb-0 small"
            >
              <AlertCircle :size="14" class="me-1" />
              Must be less than {{ req.max_age_days }} days old
            </div>
          </div>

          <!-- Footer Actions -->
          <div class="doc-card-footer">
            <!-- Document exists -->
            <template v-if="req.current_document">
              <!-- View Button -->
              <button
                class="btn btn-sm btn-outline-primary flex-fill"
                @click="openDocumentModal(req)"
              >
                <Eye :size="14" class="me-1" />
                View
              </button>

              <!-- Reupload button (for resubmission_required) -->
              <button
                v-if="req.status === 'resubmission_required'"
                class="btn btn-sm btn-warning w-100"
                @click="openUploadModalForRequirement(req)"
              >
                <Upload :size="14" class="me-1" />
                Reupload
              </button>

              <!-- Replace button (for fulfilled docs) -->
              <button
                v-if="req.status === 'fulfilled'"
                class="btn btn-sm btn-outline-secondary w-100"
                @click="openUploadModalForRequirement(req)"
              >
                <Upload :size="14" class="me-1" />
                Replace
              </button>
            </template>

            <!-- Upload button (no document or needs action) -->
            <button
              v-else-if="req.needs_action"
              class="btn btn-sm btn-primary w-100"
              @click="openUploadModalForRequirement(req)"
            >
              <Upload :size="14" class="me-1" />
              {{ req.status === "rejected" ? "Reupload" : "Upload" }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- No Requirements -->
    <div v-else class="text-center py-5">
      <FileText :size="48" class="text-muted mb-3" />
      <h6 class="text-muted">No Document Requirements</h6>
      <p class="text-muted small">
        No requirements configured for this account
      </p>
    </div>

    <!-- Upload Modal -->
    <div
      class="modal fade"
      ref="uploadModal"
      tabindex="-1"
      @hidden.bs.modal="resetUploadForm"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <Upload :size="20" class="me-2" />
              Upload Document
            </h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
            ></button>
          </div>

          <div class="modal-body">
            <form @submit.prevent="handleUpload">
              <!-- Document Type -->
              <div class="mb-3">
                <label class="form-label">
                  Document Type <span class="text-danger">*</span>
                </label>
                <select
                  v-model="uploadForm.doc_type_code"
                  class="form-select"
                  required
                  :disabled="preselectedRequirement !== null"
                >
                  <option value="">Select document type</option>
                  <optgroup
                    label="Required Documents"
                    v-if="mandatoryRequirements.length > 0"
                  >
                    <option
                      v-for="req in mandatoryRequirements"
                      :key="req.requirement_status_id || req.doc_type.code"
                      :value="req.doc_type.code"
                    >
                      {{ req.doc_type.name }}
                    </option>
                  </optgroup>
                  <optgroup
                    label="Optional Documents"
                    v-if="optionalRequirements.length > 0"
                  >
                    <option
                      v-for="req in optionalRequirements"
                      :key="req.requirement_status_id || req.doc_type.code"
                      :value="req.doc_type.code"
                    >
                      {{ req.doc_type.name }}
                    </option>
                  </optgroup>
                </select>
                <small
                  v-if="selectedRequirementComputed?.instructions"
                  class="text-muted d-block mt-1"
                >
                  <AlertCircle :size="12" class="me-1" />
                  {{ selectedRequirementComputed.instructions }}
                </small>
              </div>

              <!-- File Upload -->
              <div class="mb-3">
                <label class="form-label">
                  Select File <span class="text-danger">*</span>
                </label>
                <input
                  ref="fileInput"
                  type="file"
                  class="form-control"
                  accept=".pdf,.jpg,.jpeg,.png"
                  @change="handleFileChange"
                  required
                />
                <small class="text-muted d-block mt-1">
                  PDF, JPG, PNG • Max 10MB
                </small>
                <div
                  v-if="uploadForm.file"
                  class="mt-2 p-2 bg-light rounded small"
                >
                  <Check :size="14" class="me-1 text-success" />
                  {{ uploadForm.file.name }} ({{
                    (uploadForm.file.size / 1024 / 1024).toFixed(2)
                  }}
                  MB)
                </div>
              </div>

              <!-- Optional Fields (Collapsed) -->
              <div class="mb-3">
                <button
                  type="button"
                  class="btn btn-sm btn-link p-0 text-decoration-none"
                  @click="showOptionalFields = !showOptionalFields"
                >
                  {{ showOptionalFields ? "▼" : "▶" }} Optional Details
                </button>
              </div>

              <div v-show="showOptionalFields">
                <div class="mb-3">
                  <label class="form-label small">Document Number</label>
                  <input
                    v-model="uploadForm.doc_number"
                    type="text"
                    class="form-control form-control-sm"
                    placeholder="e.g., REG-12345"
                  />
                </div>
                <div class="mb-3">
                  <label class="form-label small">Issuing Authority</label>
                  <input
                    v-model="uploadForm.issuer_name"
                    type="text"
                    class="form-control form-control-sm"
                    placeholder="e.g., Government Agency"
                  />
                </div>
                <div class="row g-2 mb-3">
                  <div class="col-6">
                    <label class="form-label small">Issue Date</label>
                    <input
                      v-model="uploadForm.issue_date"
                      type="date"
                      class="form-control form-control-sm"
                    />
                  </div>
                  <div class="col-6">
                    <label class="form-label small">Expiry Date</label>
                    <input
                      v-model="uploadForm.expiry_date"
                      type="date"
                      class="form-control form-control-sm"
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              data-bs-dismiss="modal"
              :disabled="uploading"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-primary"
              :disabled="
                !uploadForm.file || !uploadForm.doc_type_code || uploading
              "
              @click="handleUpload"
            >
              <span
                v-if="uploading"
                class="spinner-border spinner-border-sm me-2"
              ></span>
              <Upload v-else :size="16" class="me-2" />
              {{ uploading ? "Uploading..." : "Upload" }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Document Viewer Modal -->
    <div class="modal fade" ref="documentModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Document Details</h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              @click="closeDocumentModal"
            ></button>
          </div>

          <div
            class="modal-body"
            v-if="selectedDocument && selectedRequirement"
          >
            <!-- Metadata -->
            <div class="mb-3 pb-3 border-bottom">
              <div class="row g-2 mb-3">
                <div class="col-auto">
                  <small class="text-muted">
                    <strong>Document:</strong>
                    {{ selectedRequirement.doc_type.name }}
                  </small>
                </div>
                <div class="col-auto">
                  <small class="text-muted">
                    <strong>Status:</strong>
                    <span
                      :class="`badge badge-sm ${getStatusBadge(selectedRequirement.status)}`"
                    >
                      {{ getStatusText(selectedRequirement.status) }}
                    </span>
                  </small>
                </div>
                <div class="col-auto">
                  <small class="text-muted">
                    <strong>Uploaded:</strong>
                    {{ formatDate(selectedDocument.created_at) }}
                  </small>
                </div>
              </div>

              <div
                v-if="selectedDocument.admin_notes"
                class="alert alert-info py-2 px-3 mb-3"
              >
                <small>
                  <strong>Admin Notes:</strong>
                  <br />
                  {{ selectedDocument.admin_notes }}
                </small>
              </div>

              <div
                v-if="selectedDocument.rejection_reason"
                class="alert alert-danger py-2 px-3 mb-0"
              >
                <small>
                  <strong>Rejection Reason:</strong>
                  <br />
                  {{ selectedDocument.rejection_reason }}
                </small>
              </div>
            </div>

            <!-- Document Preview -->
            <div class="text-center py-4">
              <div v-if="selectedDocument.file_url" class="mb-3">
                <img
                  v-if="isImageFile(selectedDocument.file_url)"
                  :src="getAccessibleUrl(selectedDocument.file_url)"
                  alt="Document"
                  class="img-fluid"
                  style="max-height: 500px; max-width: 100%"
                />
                <div v-else class="alert alert-info">
                  <p class="mb-2">Document cannot be previewed</p>
                  <a
                    :href="getAccessibleUrl(selectedDocument.file_url)"
                    target="_blank"
                    class="btn btn-primary btn-sm"
                  >
                    <Download :size="14" class="me-1" />
                    Download
                  </a>
                </div>
              </div>
              <div v-else class="alert alert-warning">
                <FileText :size="32" class="mb-2" />
                <p class="mb-0">No file attached</p>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <a
              v-if="selectedDocument?.file_url"
              :href="getAccessibleUrl(selectedDocument.file_url)"
              target="_blank"
              class="btn btn-primary"
            >
              <Download :size="14" class="me-1" />
              Download
            </a>
            <button
              type="button"
              class="btn btn-secondary"
              data-bs-dismiss="modal"
              @click="closeDocumentModal"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Base */
.documents-tab {
  min-height: 400px;
}

/* Stats */
.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 0.25rem;
}

/* Progress */
.progress {
  border-radius: 0.5rem;
  overflow: hidden;
  background: #e9ecef;
}

.progress-bar {
  transition: width 0.6s ease;
}

/* Document Cards */
.doc-card {
  border: 1px solid #dee2e6;
  border-radius: 0.5rem;
  background: #fff;
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: all 0.2s;
}

.doc-card:hover {
  box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

/* Card Variants */
.card-success {
  border-left: 4px solid #198754;
  background: linear-gradient(to right, rgba(25, 135, 84, 0.03), #fff 30%);
}

.card-danger {
  border-left: 4px solid #dc3545;
  background: linear-gradient(to right, rgba(220, 53, 69, 0.03), #fff 30%);
}

.card-warning {
  border-left: 4px solid #ffc107;
  background: linear-gradient(to right, rgba(255, 193, 7, 0.03), #fff 30%);
}

.card-info {
  border-left: 4px solid #0dcaf0;
  background: linear-gradient(to right, rgba(13, 202, 240, 0.03), #fff 30%);
}

/* Card Sections */
.doc-card-header {
  padding: 1rem;
  border-bottom: 1px solid #dee2e6;
  background: #f8f9fa;
}

.doc-card-body {
  padding: 1rem;
  flex-grow: 1;
}

.doc-card-footer {
  padding: 0.75rem;
  border-top: 1px solid #dee2e6;
  background: #f8f9fa;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

/* Document Info */
.document-info {
  font-size: 0.875rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 0.375rem 0;
  border-bottom: 1px solid #f0f0f0;
  gap: 0.5rem;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row .label {
  font-weight: 500;
  color: #6c757d;
  flex-shrink: 0;
}

.info-row .value {
  color: #212529;
  text-align: right;
  word-break: break-word;
}

/* Badge */
.badge-sm {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
}

/* Loading Animation */
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.spin {
  animation: spin 1s linear infinite;
}

/* Responsive */
@media (max-width: 768px) {
  .doc-card-footer {
    flex-direction: column;
  }

  .doc-card-footer .btn {
    width: 100% !important;
  }

  .info-row {
    flex-direction: column;
    gap: 0.25rem;
  }

  .info-row .value {
    text-align: left;
  }
}
</style>
