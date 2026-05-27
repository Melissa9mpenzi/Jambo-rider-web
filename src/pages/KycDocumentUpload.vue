<template>
  <div class="kyc-container">
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <!-- Header -->
          <div class="mb-4">
            <h1 class="fw-bold mb-2">Upload Required Documents</h1>
            <p class="text-muted">
              Complete your KYC verification by uploading the required documents
              below.
            </p>
          </div>

          <!-- Upload Progress -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body">
              <h6 class="fw-600 mb-3">Overall Progress</h6>
              <div class="progress" style="height: 25px">
                <div
                  class="progress-bar bg-success"
                  :style="{ width: progressPercent + '%' }"
                >
                  {{ progressPercent }}%
                </div>
              </div>
              <small class="text-muted d-block mt-2">
                {{ uploadedCount }} of {{ documentTypes.length }} documents
                uploaded
              </small>
            </div>
          </div>

          <!-- Document Upload Forms -->
          <div class="documents-section">
            <div
              v-for="doc in documentTypes"
              :key="doc.id"
              class="card border-0 shadow-sm mb-3"
            >
              <div class="card-body">
                <div class="row align-items-center">
                  <div class="col-md-8">
                    <h5 class="fw-600 mb-1">
                      <i :class="doc.icon + ' text-primary me-2'"></i
                      >{{ doc.name }}
                    </h5>
                    <p class="text-muted small mb-0">{{ doc.description }}</p>
                    <small
                      v-if="doc.requirements"
                      class="text-muted d-block mt-2"
                    >
                      📋 Requirements: {{ doc.requirements }}
                    </small>
                  </div>
                  <div class="col-md-4 text-end">
                    <div v-if="doc.file" class="uploaded-badge mb-3">
                      <i class="bi bi-check-circle text-success me-2"></i>
                      <span class="small">Uploaded</span>
                    </div>
                    <label
                      v-else
                      :for="'upload-' + doc.id"
                      class="btn btn-sm btn-primary"
                    >
                      <i class="bi bi-cloud-upload me-2"></i>Upload File
                    </label>
                  </div>
                </div>

                <!-- File Input -->
                <input
                  :id="'upload-' + doc.id"
                  type="file"
                  class="d-none"
                  accept=".jpg,.jpeg,.png,.pdf"
                  @change="(e) => handleFileSelect(doc.id, e)"
                />

                <!-- File Preview -->
                <div v-if="doc.file" class="mt-3 pt-3 border-top">
                  <small class="text-muted">Selected file:</small>
                  <div
                    class="d-flex align-items-center mt-2 p-2 bg-light rounded"
                  >
                    <i
                      class="bi bi-file-pdf text-danger me-2"
                      v-if="doc.file.type === 'application/pdf'"
                    ></i>
                    <i class="bi bi-file-image text-info me-2" v-else></i>
                    <span class="small flex-grow-1">{{ doc.file.name }}</span>
                    <button
                      type="button"
                      class="btn btn-sm btn-link text-danger"
                      @click="removeFile(doc.id)"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Submission Section -->
          <div v-if="uploadError" class="alert alert-danger mb-4" role="alert">
            <i class="bi bi-exclamation-circle me-2"></i>{{ uploadError }}
          </div>

          <div
            v-if="successMessage"
            class="alert alert-success mb-4"
            role="alert"
          >
            <i class="bi bi-check-circle me-2"></i>{{ successMessage }}
          </div>

          <div class="card border-0 shadow-sm">
            <div class="card-body">
              <p class="text-muted small mb-3">
                ⏱️ Our verification team reviews documents within 24-48 hours.
                You'll receive an email with the results.
              </p>

              <div
                class="d-grid gap-2 gap-md-3"
                style="grid-template-columns: 1fr 1fr"
              >
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  @click="goBack"
                  :disabled="isSubmitting"
                >
                  <i class="bi bi-arrow-left me-2"></i>Back
                </button>
                <button
                  type="button"
                  class="btn btn-success"
                  @click="submitDocuments"
                  :disabled="uploadedCount < 2 || isSubmitting"
                >
                  <span
                    v-if="isSubmitting"
                    class="spinner-border spinner-border-sm me-2"
                  ></span>
                  {{ isSubmitting ? "Submitting..." : "Submit Documents" }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useUiStore } from "@/stores/ui";
import { useAuthStore } from "@/stores/auth";
import { useKycStore } from "@/stores/kyc";
import api from "@/utils/api";

const route = useRoute();
const router = useRouter();
const uiStore = useUiStore();
const authStore = useAuthStore();
const kycStore = useKycStore();

const isLoading = ref(true);
const isSubmitting = ref(false);
const uploadError = ref("");
const successMessage = ref("");

const documentTypes = ref([]);

// Fetch KYC requirements from store
const fetchKycRequirements = async () => {
  try {
    // Get kyc_subject_id from route param or rider profile
    let kycSubjectId = route.query.kyc_subject_id;

    if (!kycSubjectId) {
      // Try to get from rider profile in auth store
      kycSubjectId = authStore.rider?.kyc_subject_id;

      if (!kycSubjectId) {
        throw new Error("No KYC subject found");
      }
    }

    return fetchRequirementsForSubject(kycSubjectId);
  } catch (error) {
    uploadError.value = "Failed to load document requirements";
  } finally {
    isLoading.value = false;
  }
};

const fetchRequirementsForSubject = async (kycSubjectId) => {
  try {
    // Fetch requirements from store
    await kycStore.fetchRequirements(kycSubjectId);

    // Transform store data to match component structure
    const requirements = kycStore.requirements || [];
    documentTypes.value = requirements.map((req) => ({
      id: req.requirement_id || req.id,
      doc_type_code: req.doc_type?.code || req.document_type?.code,
      name: req.doc_type?.name || req.requirement_type,
      icon: getIconForDocType(req.doc_type?.code),
      description: req.doc_type?.description || "",
      is_mandatory: req.is_mandatory,
      requirements: `${req.is_mandatory ? "Required" : "Optional"}`,
      file: null,
    }));
  } catch (error) {
    uploadError.value = "Failed to load document requirements";
  }
};

const getIconForDocType = (docCode) => {
  const iconMap = {
    national_id: "bi bi-card-text",
    drivers_license: "bi bi-file-earmark",
    vehicle_registration: "bi bi-file-earmark-text",
    profile_photo: "bi bi-person-circle",
    insurance: "bi bi-shield-check",
    proof_of_address: "bi bi-house",
  };
  return iconMap[docCode] || "bi bi-file-earmark";
};

onMounted(() => {
  fetchKycRequirements();
});

const uploadedCount = computed(
  () => documentTypes.value.filter((d) => d.file).length,
);

const progressPercent = computed(() =>
  documentTypes.value.length > 0
    ? Math.round((uploadedCount.value / documentTypes.value.length) * 100)
    : 0,
);

const handleFileSelect = (docId, event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    uploadError.value = "File size must be less than 5MB";
    return;
  }

  const validTypes = ["image/jpeg", "image/png", "application/pdf"];
  if (!validTypes.includes(file.type)) {
    uploadError.value = "Only JPG, PNG, and PDF files are allowed";
    return;
  }

  const doc = documentTypes.value.find((d) => d.id === docId);
  if (doc) {
    doc.file = file;
    uploadError.value = "";
    uiStore.addToast({
      type: "success",
      message: `${doc.name} selected`,
      timeout: 2000,
    });
  }
};

const removeFile = (docId) => {
  const doc = documentTypes.value.find((d) => d.id === docId);
  if (doc) {
    doc.file = null;
  }
};

const submitDocuments = async () => {
  uploadError.value = "";
  successMessage.value = "";

  if (uploadedCount.value < 2) {
    uploadError.value = "Please upload at least 2 documents";
    return;
  }

  isSubmitting.value = true;

  try {
    // Prepare document data for upload
    const documentsToUpload = [];

    for (const doc of documentTypes.value) {
      if (doc.file) {
        documentsToUpload.push({
          file: doc.file,
          requirement_id: doc.id,
          doc_type_code: doc.doc_type_code,
        });
      }
    }

    // Upload documents via store
    const kycSubjectId = authStore.rider?.kyc_subject_id;
    if (!kycSubjectId) {
      throw new Error("No KYC subject found");
    }

    for (const doc of documentsToUpload) {
      await kycStore.uploadDocument(kycSubjectId, {
        requirement_id: doc.requirement_id,
        doc_type_code: doc.doc_type_code,
        file: doc.file,
      });
    }

    successMessage.value =
      "Documents submitted successfully! Our team will review them within 24-48 hours.";

    setTimeout(() => {
      router.push("/dashboard");
    }, 2000);
  } catch (error) {
    uploadError.value =
      error.message || "Failed to upload documents. Please try again.";
  } finally {
    isSubmitting.value = false;
  }
};

const goBack = () => {
  router.back();
};
</script>

<style scoped>
.kyc-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding-top: 2rem;
  padding-bottom: 3rem;
}

.uploaded-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 1rem;
  background-color: #dcfce7;
  border-radius: 0.375rem;
  color: #166534;
  font-weight: 500;
}

.documents-section .card {
  border-left: 4px solid #e2e8f0;
  transition: all 0.3s ease;
}

.documents-section .card:hover {
  border-left-color: #0a3161;
  box-shadow: 0 4px 12px rgba(10, 49, 97, 0.1) !important;
}
</style>
