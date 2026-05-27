<template>
  <div class="onboarding-container">
    <!-- Progress Bar -->
    <div class="progress-section mb-4">
      <div class="progress" style="height: 6px">
        <div
          class="progress-bar bg-success"
          :style="{ width: progressPercent + '%' }"
        ></div>
      </div>
      <p class="text-muted small mt-2">Step {{ currentStep }} of 4</p>
    </div>

    <!-- Main Content -->
    <div class="container py-4">
      <!-- Step 1: Welcome -->
      <div v-if="currentStep === 1" class="card border-0 shadow-sm">
        <div class="card-body text-center py-5">
          <div class="mb-4">
            <i
              class="bi bi-check-circle text-success"
              style="font-size: 4rem"
            ></i>
          </div>
          <h2 class="card-title fw-bold mb-3">
            Welcome, {{ rider.name || rider.user?.first_name }}!
          </h2>
          <p class="card-text text-muted fs-5 mb-4">
            Your account is set up and ready to go. Let's complete a few more
            steps to start earning.
          </p>

          <div class="row g-3 mb-4">
            <div class="col-md-6">
              <div class="step-card">
                <div class="step-icon bg-info">
                  <i class="bi bi-car-front-fill"></i>
                </div>
                <h5>Register Vehicle</h5>
                <p class="text-muted small">Add your bike or car details</p>
              </div>
            </div>
            <div class="col-md-6">
              <div class="step-card">
                <div class="step-icon bg-warning">
                  <i class="bi bi-file-earmark-pdf"></i>
                </div>
                <h5>Verify Documents</h5>
                <p class="text-muted small">Upload required documents</p>
              </div>
            </div>
            <div class="col-md-6">
              <div class="step-card">
                <div class="step-icon bg-primary">
                  <i class="bi bi-geo-alt"></i>
                </div>
                <h5>Select Zones</h5>
                <p class="text-muted small">Choose delivery areas</p>
              </div>
            </div>
            <div class="col-md-6">
              <div class="step-card">
                <div class="step-icon bg-success">
                  <i class="bi bi-person-check"></i>
                </div>
                <h5>Go Live</h5>
                <p class="text-muted small">Start accepting deliveries</p>
              </div>
            </div>
          </div>

          <button class="btn btn-primary btn-lg" @click="nextStep">
            Get Started
            <i class="bi bi-arrow-right ms-2"></i>
          </button>
        </div>
      </div>

      <!-- Step 2: Vehicle Registration -->
      <div v-else-if="currentStep === 2" class="card border-0 shadow-sm">
        <div class="card-body p-4">
          <h3 class="card-title fw-bold mb-4">
            <i class="bi bi-car-front-fill text-info me-2"></i>
            Register Your Vehicle
          </h3>

          <form @submit.prevent="submitVehicle" class="vehicle-form">
            <!-- Vehicle Type -->
            <div class="mb-3">
              <label class="form-label fw-600"
                >Vehicle Type <span class="text-danger">*</span></label
              >
              <div class="btn-group w-100" role="group">
                <input
                  type="radio"
                  class="btn-check"
                  id="motorcycle"
                  value="motorcycle"
                  v-model="vehicle.vehicle_type"
                  required
                />
                <label class="btn btn-outline-primary" for="motorcycle">
                  <i class="bi bi-bicycle me-2"></i>Motorcycle / Boda Boda
                </label>

                <input
                  type="radio"
                  class="btn-check"
                  id="bicycle"
                  value="bicycle"
                  v-model="vehicle.vehicle_type"
                  required
                />
                <label class="btn btn-outline-primary" for="bicycle">
                  <i class="bi bi-bicycle me-2"></i>Bicycle
                </label>

                <input
                  type="radio"
                  class="btn-check"
                  id="car"
                  value="car"
                  v-model="vehicle.vehicle_type"
                  required
                />
                <label class="btn btn-outline-primary" for="car">
                  <i class="bi bi-car-front me-2"></i>Car
                </label>
              </div>
            </div>

            <!-- Plate Number -->
            <div class="mb-3">
              <label for="plate_number" class="form-label fw-600"
                >Plate Number <span class="text-danger">*</span></label
              >
              <input
                id="plate_number"
                v-model="vehicle.plate_number"
                type="text"
                required
                class="form-control"
                placeholder="e.g., KBP 123A"
                :class="{ 'is-invalid': vehicleErrors.plate_number }"
              />
              <div
                v-if="vehicleErrors.plate_number"
                class="invalid-feedback d-block"
              >
                {{ vehicleErrors.plate_number[0] }}
              </div>
            </div>

            <!-- Make -->
            <div class="mb-3">
              <label for="make" class="form-label fw-600">Make</label>
              <input
                id="make"
                v-model="vehicle.make"
                type="text"
                class="form-control"
                placeholder="e.g., Honda"
              />
            </div>

            <!-- Model & Year in Row -->
            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label for="model" class="form-label fw-600">Model</label>
                <input
                  id="model"
                  v-model="vehicle.model"
                  type="text"
                  class="form-control"
                  placeholder="e.g., CR-V"
                />
              </div>
              <div class="col-md-6">
                <label for="year" class="form-label fw-600">Year</label>
                <input
                  id="year"
                  v-model.number="vehicle.year"
                  type="number"
                  class="form-control"
                  placeholder="e.g., 2020"
                  min="1990"
                  :max="new Date().getFullYear()"
                />
              </div>
            </div>

            <!-- Color -->
            <div class="mb-4">
              <label for="color" class="form-label fw-600">Color</label>
              <input
                id="color"
                v-model="vehicle.color"
                type="text"
                class="form-control"
                placeholder="e.g., Blue"
              />
            </div>

            <div v-if="vehicleError" class="alert alert-danger mb-4">
              <i class="bi bi-exclamation-circle me-2"></i>{{ vehicleError }}
            </div>

            <div
              class="d-grid gap-2 gap-md-3"
              style="grid-template-columns: 1fr 1fr"
            >
              <button
                type="button"
                class="btn btn-outline-secondary"
                @click="prevStep"
                :disabled="isSubmitting"
              >
                <i class="bi bi-arrow-left me-2"></i>Back
              </button>
              <button
                type="submit"
                class="btn btn-primary"
                :disabled="
                  isSubmitting || !vehicle.vehicle_type || !vehicle.plate_number
                "
              >
                <span
                  v-if="isSubmitting"
                  class="spinner-border spinner-border-sm me-2"
                ></span>
                {{ isSubmitting ? "Saving..." : "Save Vehicle" }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Step 3: KYC Documents -->
      <div v-else-if="currentStep === 3" class="card border-0 shadow-sm">
        <div class="card-body p-4">
          <h3 class="card-title fw-bold mb-4">
            <i class="bi bi-file-earmark-check text-warning me-2"></i>
            Upload Required Documents
          </h3>

          <p class="text-muted mb-4">
            We need to verify your identity and vehicle documents. This helps us
            maintain a safe and trusted platform.
          </p>

          <!-- Document Upload List -->
          <div class="documents-list mb-4">
            <div
              v-for="doc in requiredDocuments"
              :key="doc.id"
              class="document-item p-3 border rounded mb-3"
              :class="{ 'border-success bg-light': doc.uploaded }"
            >
              <div class="d-flex align-items-center justify-content-between">
                <div class="flex-grow-1">
                  <h6 class="fw-600 mb-1">
                    <i :class="doc.icon + ' me-2'"></i>{{ doc.name }}
                  </h6>
                  <small class="text-muted">{{ doc.description }}</small>
                </div>
                <div>
                  <i
                    v-if="doc.uploaded"
                    class="bi bi-check-circle text-success"
                    style="font-size: 1.5rem"
                  ></i>
                  <label
                    v-else
                    class="btn btn-sm btn-outline-primary"
                    :for="'doc-' + doc.id"
                  >
                    <i class="bi bi-upload me-1"></i>Upload
                  </label>
                </div>
              </div>
              <input
                :id="'doc-' + doc.id"
                type="file"
                class="d-none"
                accept=".jpg,.jpeg,.png,.pdf"
                @change="(e) => handleDocumentUpload(doc.id, e)"
              />
            </div>
          </div>

          <div v-if="kycError" class="alert alert-danger mb-4">
            <i class="bi bi-exclamation-circle me-2"></i>{{ kycError }}
          </div>

          <div
            class="d-grid gap-2 gap-md-3"
            style="grid-template-columns: 1fr 1fr"
          >
            <button
              type="button"
              class="btn btn-outline-secondary"
              @click="prevStep"
              :disabled="isSubmitting"
            >
              <i class="bi bi-arrow-left me-2"></i>Back
            </button>
            <button
              type="button"
              class="btn btn-primary"
              @click="nextStep"
              :disabled="!requiredUploadsComplete"
            >
              <i class="bi bi-arrow-right me-2"></i>Continue ({{
                uploadedDocsCount
              }}/{{ mandatoryDocumentsCount }})
            </button>
          </div>
        </div>
      </div>

      <!-- Step 4: Ready to Go -->
      <div v-else-if="currentStep === 4" class="card border-0 shadow-sm">
        <div class="card-body text-center py-5">
          <div class="mb-4">
            <i
              class="bi bi-rocket-takeoff text-success"
              style="font-size: 4rem"
            ></i>
          </div>
          <h2 class="card-title fw-bold mb-3">You're All Set!</h2>
          <p class="card-text text-muted fs-5 mb-4">
            Your account has been submitted for final review. Our team will
            verify your documents within 24-48 hours.
          </p>

          <div class="alert alert-info mb-4">
            <h6 class="fw-600 mb-2">What Happens Next?</h6>
            <ul class="list-unstyled text-start ps-3 mb-0">
              <li>✓ We review your vehicle and documents</li>
              <li>✓ You'll receive an email when approved</li>
              <li>✓ Start accepting deliveries immediately</li>
              <li>✓ Earn money on your first day!</li>
            </ul>
          </div>

          <button class="btn btn-primary btn-lg" @click="goToDashboard">
            <i class="bi bi-speedometer2 me-2"></i>Go to Dashboard
          </button>

          <p class="text-muted small mt-4 mb-0">
            Questions?
            <a href="#" class="text-primary fw-600">Contact our support team</a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { riderService } from "@/api/riders.service";
import kycService from "@/api/kyc.service";

const router = useRouter();
const authStore = useAuthStore();
const uiStore = useUiStore();

const currentStep = ref(1);
const isSubmitting = ref(false);
const rider = reactive({});
const vehicle = reactive({
  vehicle_type: "",
  plate_number: "",
  make: "",
  model: "",
  year: null,
  color: "",
});

const vehicleError = ref("");
const vehicleErrors = reactive({
  plate_number: null,
});

const kycError = ref("");

const requiredDocuments = ref([]);

const progressPercent = computed(() => (currentStep.value / 4) * 100);

const uploadedDocsCount = computed(
  () => requiredDocuments.value.filter((d) => d.uploaded).length,
);

const mandatoryDocumentsCount = computed(
  () => requiredDocuments.value.filter((d) => d.isMandatory).length,
);

const requiredUploadsComplete = computed(
  () =>
    requiredDocuments.value.length > 0 &&
    requiredDocuments.value
      .filter((d) => d.isMandatory)
      .every((d) => d.uploaded),
);

const iconForDocType = (code) => {
  const icons = {
    national_id: "bi bi-card-text",
    drivers_license: "bi bi-file-earmark",
    vehicle_registration: "bi bi-car-front",
    profile_photo: "bi bi-person-circle",
    insurance: "bi bi-shield-check",
    proof_of_address: "bi bi-house",
  };
  return icons[code] || "bi bi-file-earmark";
};

const loadRequiredDocuments = async () => {
  if (!rider.kyc_subject_id) {
    requiredDocuments.value = [];
    return;
  }

  const response = await kycService.getSubjectRequirements(rider.kyc_subject_id);
  const requirements = response.requirements || [];
  requiredDocuments.value = requirements.map((req) => ({
    id: req.requirement_id,
    docTypeCode: req.doc_type?.code,
    name: req.doc_type?.name || "Required document",
    description: req.instructions || req.doc_type?.description || "",
    icon: iconForDocType(req.doc_type?.code),
    isMandatory: req.is_mandatory !== false,
    uploaded: ["pending_review", "fulfilled"].includes(req.status),
  }));
};

const handleDocumentUpload = async (docId, event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const doc = requiredDocuments.value.find((d) => d.id === docId);
  if (doc) {
    try {
      await kycService.uploadDocument({
        kyc_subject_id: rider.kyc_subject_id,
        doc_type_code: doc.docTypeCode,
        file,
      });
      doc.uploaded = true;
      uiStore.addToast({
        type: "success",
        message: `${doc.name} uploaded successfully`,
        timeout: 3000,
      });
    } catch (error) {
      kycError.value =
        error.response?.data?.detail ||
        error.response?.data?.error ||
        `Failed to upload ${doc.name}.`;
    }
  }
};

const submitVehicle = async () => {
  vehicleError.value = "";
  vehicleErrors.plate_number = null;
  isSubmitting.value = true;

  try {
    const payload = {
      vehicle_type: vehicle.vehicle_type,
      plate_number: vehicle.plate_number,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      color: vehicle.color,
    };

    await riderService.createVehicle(payload);

    uiStore.addToast({
      type: "success",
      message: "Vehicle registered successfully!",
      timeout: 3000,
    });

    nextStep();
  } catch (error) {
    vehicleError.value = "Failed to save vehicle. Please try again.";
  } finally {
    isSubmitting.value = false;
  }
};

const nextStep = () => {
  if (currentStep.value < 4) {
    currentStep.value++;
    if (currentStep.value === 3) {
      loadRequiredDocuments().catch(() => {
        kycError.value = "Failed to load required documents.";
      });
    }
  }
};

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
  }
};

const goToDashboard = () => {
  router.push("/dashboard");
};

// Load rider data on mount
onMounted(async () => {
  try {
    // Get current rider from auth store or API
    if (authStore.rider) {
      Object.assign(rider, authStore.rider);
    }
  } catch (error) {
    // Handle error silently
  }
});
</script>

<style scoped>
.onboarding-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding-top: 2rem;
  padding-bottom: 3rem;
}

.progress-section {
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

.step-card {
  padding: 2rem 1.5rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  text-align: center;
  transition: all 0.3s ease;
}

.step-card:hover {
  border-color: #0a3161;
  box-shadow: 0 4px 12px rgba(10, 49, 97, 0.15);
}

.step-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  color: white;
  margin: 0 auto 1rem;
}

.document-item {
  transition: all 0.3s ease;
}

.document-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.btn-group .btn {
  border-width: 2px;
}

.btn-check:checked + .btn-outline-primary {
  background-color: #0a3161;
  border-color: #0a3161;
  color: white;
}
</style>
