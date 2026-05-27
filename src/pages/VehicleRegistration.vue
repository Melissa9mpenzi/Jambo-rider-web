<template>
  <div class="container py-4">
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <!-- Header -->
        <div class="mb-4">
          <h1 class="fw-bold mb-2">
            <i class="bi bi-car-front-fill text-primary me-2"></i>Vehicle
            Details
          </h1>
          <p class="text-muted">Complete your vehicle information</p>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="text-muted mt-2">Loading your vehicle...</p>
        </div>

        <!-- Vehicle Complete Card -->
        <div
          v-else-if="isVehicleComplete && !showForm"
          class="card border-0 shadow-sm mb-4"
        >
          <div class="card-body p-4">
            <div class="row align-items-center">
              <div class="col">
                <h5 class="fw-600 mb-1">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  {{ currentVehicle.make }} {{ currentVehicle.model }}
                </h5>
                <div class="row g-3 mt-3">
                  <div class="col-sm-6">
                    <p class="text-muted small mb-1">Vehicle Type</p>
                    <p class="fw-500">{{ currentVehicle.vehicle_type }}</p>
                  </div>
                  <div class="col-sm-6">
                    <p class="text-muted small mb-1">Plate Number</p>
                    <p class="fw-500">{{ currentVehicle.plate_number }}</p>
                  </div>
                  <div class="col-sm-6">
                    <p class="text-muted small mb-1">Make</p>
                    <p class="fw-500">{{ currentVehicle.make }}</p>
                  </div>
                  <div class="col-sm-6">
                    <p class="text-muted small mb-1">Model</p>
                    <p class="fw-500">{{ currentVehicle.model }}</p>
                  </div>
                  <div class="col-sm-6">
                    <p class="text-muted small mb-1">Year</p>
                    <p class="fw-500">{{ currentVehicle.year }}</p>
                  </div>
                  <div class="col-sm-6">
                    <p class="text-muted small mb-1">Color</p>
                    <p class="fw-500">{{ currentVehicle.color }}</p>
                  </div>
                </div>
              </div>
              <div class="col-auto">
                <button
                  class="btn btn-outline-primary"
                  @click="showForm = true"
                >
                  <i class="bi bi-pencil me-2"></i>Edit
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Completion Status Card -->
        <div
          v-if="!isVehicleComplete"
          class="card border-warning bg-light mb-4"
        >
          <div class="card-body p-3">
            <div class="d-flex align-items-start">
              <i
                class="bi bi-exclamation-triangle-fill text-warning me-3 mt-1"
              ></i>
              <div>
                <h6 class="card-title fw-600 mb-1">
                  <i class="bi bi-clock-history me-2"></i>Incomplete Vehicle
                  Details
                </h6>
                <p class="card-text mb-0 small">
                  Your vehicle details are <strong>incomplete</strong>. Please
                  fill in all required fields to proceed with document
                  verification and KYC.
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Completion Progress Card -->
        <div
          v-if="!isVehicleComplete && showForm"
          class="card border-0 mb-4 bg-light"
        >
          <div class="card-body p-3">
            <h6 class="card-title fw-600 small mb-3">Completion Progress</h6>
            <div class="row text-center g-2 small">
              <div class="col-4">
                <div
                  :class="[
                    'progress-step',
                    currentVehicle.vehicle_type ? 'completed' : '',
                  ]"
                >
                  <i class="bi bi-car-front"></i>
                </div>
                <p class="mb-0 mt-2 text-muted">Vehicle Type</p>
              </div>
              <div class="col-4">
                <div
                  :class="[
                    'progress-step',
                    currentVehicle.plate_number ? 'completed' : '',
                  ]"
                >
                  <i class="bi bi-tag"></i>
                </div>
                <p class="mb-0 mt-2 text-muted">Plate</p>
              </div>
              <div class="col-4">
                <div
                  :class="[
                    'progress-step',
                    currentVehicle.make ? 'completed' : '',
                  ]"
                >
                  <i class="bi bi-tools"></i>
                </div>
                <p class="mb-0 mt-2 text-muted">Make</p>
              </div>
              <div class="col-4">
                <div
                  :class="[
                    'progress-step',
                    currentVehicle.model ? 'completed' : '',
                  ]"
                >
                  <i class="bi bi-speedometer2"></i>
                </div>
                <p class="mb-0 mt-2 text-muted">Model</p>
              </div>
              <div class="col-4">
                <div
                  :class="[
                    'progress-step',
                    currentVehicle.year ? 'completed' : '',
                  ]"
                >
                  <i class="bi bi-calendar-event"></i>
                </div>
                <p class="mb-0 mt-2 text-muted">Year</p>
              </div>
              <div class="col-4">
                <div
                  :class="[
                    'progress-step',
                    currentVehicle.color ? 'completed' : '',
                  ]"
                >
                  <i class="bi bi-palette"></i>
                </div>
                <p class="mb-0 mt-2 text-muted">Color</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Info Card - How to Edit -->
        <div v-if="showForm" class="card border-info mb-4 bg-light">
          <div class="card-body p-3">
            <div class="d-flex align-items-start">
              <i class="bi bi-info-circle-fill text-info me-3 mt-1"></i>
              <div>
                <h6 class="card-title fw-600 mb-2">
                  How to Fill Your Vehicle Details
                </h6>
                <ul class="mb-0 small ps-3">
                  <li class="mb-1">
                    <strong>Green field:</strong> Vehicle type is locked (set
                    during signup)
                  </li>
                  <li class="mb-1">
                    <strong>Gray fields:</strong> Already saved - read-only
                    (cannot edit)
                  </li>
                  <li>
                    <strong>White fields:</strong> Empty - fill these out now
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Success Message Preview -->
        <div
          v-if="isVehicleComplete && showForm"
          class="card border-success bg-light mb-4"
        >
          <div class="card-body p-3">
            <div class="d-flex align-items-start">
              <i class="bi bi-check-circle-fill text-success me-3 mt-1"></i>
              <div>
                <h6 class="card-title fw-600 mb-1">✓ All Fields Complete!</h6>
                <p class="card-text mb-0 small">
                  Great! All vehicle details are filled. You can now close this
                  form or click "Edit" to make changes anytime.
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Vehicle Details Form -->
        <div v-if="showForm" class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h5 class="card-title fw-600 mb-0">Complete Vehicle Details</h5>
              <button
                type="button"
                class="btn-close"
                @click="showForm = false"
                :disabled="isSubmitting"
              ></button>
            </div>

            <form @submit.prevent="submitVehicle">
              <!-- Vehicle Type (Locked - Green Highlight) -->
              <div class="mb-3">
                <label class="form-label fw-600 d-flex align-items-center">
                  <i class="bi bi-lock-fill text-success me-2"></i>Vehicle Type
                </label>
                <div class="form-control-locked">
                  <i :class="getVehicleTypeIcon()" class="me-2"></i
                  >{{ currentVehicle.vehicle_type }}
                </div>
                <small class="text-muted"> Locked during registration </small>
              </div>

              <!-- Plate Number -->
              <div class="mb-3">
                <label for="plate_number" class="form-label fw-600">
                  Plate Number
                  <span class="text-danger">*</span>
                </label>
                <input
                  id="plate_number"
                  v-model="form.plate_number"
                  type="text"
                  required
                  :class="[
                    'form-control',
                    currentVehicle.plate_number
                      ? 'form-control-filled'
                      : 'form-control-editable',
                  ]"
                  :readonly="!!currentVehicle.plate_number"
                  placeholder="e.g., KBP 123A"
                />
                <small v-if="currentVehicle.plate_number" class="text-muted">
                  Already filled - saved previously
                </small>
              </div>

              <!-- Make -->
              <div class="mb-3">
                <label for="make" class="form-label fw-600">
                  Make
                  <span class="text-danger">*</span>
                </label>
                <input
                  id="make"
                  v-model="form.make"
                  type="text"
                  required
                  :class="[
                    'form-control',
                    currentVehicle.make
                      ? 'form-control-filled'
                      : 'form-control-editable',
                  ]"
                  :readonly="!!currentVehicle.make"
                  placeholder="e.g., Honda"
                />
                <small v-if="currentVehicle.make" class="text-muted">
                  Already filled - saved previously
                </small>
              </div>

              <!-- Model & Year -->
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label for="model" class="form-label fw-600">
                    Model
                    <span class="text-danger">*</span>
                  </label>
                  <input
                    id="model"
                    v-model="form.model"
                    type="text"
                    required
                    :class="[
                      'form-control',
                      currentVehicle.model
                        ? 'form-control-filled'
                        : 'form-control-editable',
                    ]"
                    :readonly="!!currentVehicle.model"
                    placeholder="e.g., CR-V"
                  />
                  <small v-if="currentVehicle.model" class="text-muted">
                    Already filled
                  </small>
                </div>
                <div class="col-md-6">
                  <label for="year" class="form-label fw-600">
                    Year
                    <span class="text-danger">*</span>
                  </label>
                  <input
                    id="year"
                    v-model.number="form.year"
                    type="number"
                    required
                    :class="[
                      'form-control',
                      currentVehicle.year
                        ? 'form-control-filled'
                        : 'form-control-editable',
                    ]"
                    :readonly="!!currentVehicle.year"
                    placeholder="e.g., 2020"
                    min="1990"
                    :max="new Date().getFullYear()"
                  />
                  <small v-if="currentVehicle.year" class="text-muted">
                    Already filled
                  </small>
                </div>
              </div>

              <!-- Color -->
              <div class="mb-4">
                <label for="color" class="form-label fw-600">Color</label>
                <input
                  id="color"
                  v-model="form.color"
                  type="text"
                  :class="[
                    'form-control',
                    currentVehicle.color
                      ? 'form-control-filled'
                      : 'form-control-editable',
                  ]"
                  :readonly="!!currentVehicle.color"
                  placeholder="e.g., Blue"
                />
                <small v-if="currentVehicle.color" class="text-muted">
                  Already filled
                </small>
              </div>

              <div v-if="error" class="alert alert-danger mb-4">
                {{ error }}
              </div>

              <div
                class="d-grid gap-2 gap-md-3"
                style="grid-template-columns: 1fr 1fr"
              >
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  @click="showForm = false"
                  :disabled="isSubmitting"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="isSubmitting || !isFormValid"
                >
                  <span
                    v-if="isSubmitting"
                    class="spinner-border spinner-border-sm me-2"
                  ></span>
                  {{ isSubmitting ? "Saving..." : "Save Changes" }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { useUiStore } from "@/stores/ui";
import { useAuthStore } from "@/stores/auth";
import { riderService } from "@/api/riders.service";
import { TOAST_MESSAGES } from "@/utils/toastMessages";

const uiStore = useUiStore();
const authStore = useAuthStore();

const showForm = ref(false);
const isSubmitting = ref(false);
const isLoading = ref(false);
const error = ref("");
const currentVehicle = reactive({
  id: null,
  vehicle_type: "",
  plate_number: "",
  make: "",
  model: "",
  year: null,
  color: "",
});

const form = reactive({
  plate_number: "",
  make: "",
  model: "",
  year: null,
  color: "",
});

// Check if vehicle details are complete (all important fields filled)
const isVehicleComplete = computed(() => {
  return (
    currentVehicle.id &&
    currentVehicle.vehicle_type &&
    currentVehicle.plate_number &&
    currentVehicle.make &&
    currentVehicle.model
  );
});

// Check if form is valid (all required fields filled)
const isFormValid = computed(() => {
  return (
    form.plate_number.trim() &&
    form.make.trim() &&
    form.model.trim() &&
    form.year
  );
});

// Get icon for vehicle type
const getVehicleTypeIcon = () => {
  const icons = {
    motorcycle: "bi bi-bicycle",
    bicycle: "bi bi-bicycle",
    car: "bi bi-car-front",
  };
  return icons[currentVehicle.vehicle_type] || "bi bi-car-front";
};

const submitVehicle = async () => {
  error.value = "";
  isSubmitting.value = true;

  try {
    if (!currentVehicle.id) {
      throw new Error("No vehicle found to update.");
    }

    // UPDATE the existing vehicle with complete details
    const response = await riderService.updateVehicle(currentVehicle.id, {
      plate_number: form.plate_number,
      make: form.make,
      model: form.model,
      year: form.year,
      color: form.color,
    });

    // Update current vehicle with response
    currentVehicle.plate_number = response.plate_number;
    currentVehicle.make = response.make;
    currentVehicle.model = response.model;
    currentVehicle.year = response.year;
    currentVehicle.color = response.color;

    uiStore.addToast({
      type: "success",
      message: TOAST_MESSAGES.VEHICLE.SAVED_SUCCESS(
        currentVehicle.make,
        currentVehicle.model,
      ),
      timeout: 4000,
      dedupeWindowMs: 5000,
    });

    // Reset form and close
    form.plate_number = "";
    form.make = "";
    form.model = "";
    form.year = null;
    form.color = "";
    showForm.value = false;
  } catch (err) {
    error.value =
      err.response?.data?.detail ||
      err.message ||
      TOAST_MESSAGES.VEHICLE.SAVE_FAILED;
    uiStore.addToast({
      type: "error",
      message: error.value,
      timeout: 5000,
      dedupeWindowMs: 5000,
    });
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(async () => {
  isLoading.value = true;

  try {
    // Load the single vehicle from API
    const response = await riderService.getVehicles();
    console.log("[VehicleRegistration] API Response:", response);

    let vehiclesList = [];

    // Extract vehicles from paginated response
    if (response.data && response.data.results) {
      vehiclesList = response.data.results;
    } else if (response.results) {
      vehiclesList = response.results;
    } else if (Array.isArray(response.data)) {
      vehiclesList = response.data;
    } else if (Array.isArray(response)) {
      vehiclesList = response;
    }

    console.log("[VehicleRegistration] Extracted vehicles:", vehiclesList);

    if (!vehiclesList || vehiclesList.length === 0) {
      error.value = TOAST_MESSAGES.VEHICLE.NO_VEHICLE_FOUND;
      return;
    }

    // Load first (and only) vehicle
    const vehicle = vehiclesList[0];
    console.log("[VehicleRegistration] Loading vehicle:", vehicle);

    currentVehicle.id = vehicle.id || vehicle.rider_vehicle_id;
    currentVehicle.vehicle_type = vehicle.vehicle_type || "";
    currentVehicle.plate_number = vehicle.plate_number || "";
    currentVehicle.make = vehicle.make || "";
    currentVehicle.model = vehicle.model || "";
    currentVehicle.year = vehicle.year || null;
    currentVehicle.color = vehicle.color || "";

    // Pre-fill form with existing values (so user can edit)
    form.plate_number = vehicle.plate_number || "";
    form.make = vehicle.make || "";
    form.model = vehicle.model || "";
    form.year = vehicle.year || null;
    form.color = vehicle.color || "";

    // Auto-show form if vehicle is incomplete
    if (!isVehicleComplete.value) {
      showForm.value = true;
      uiStore.addToast({
        type: "info",
        message: TOAST_MESSAGES.VEHICLE.LOADED_INCOMPLETE,
        timeout: 5000,
        dedupeWindowMs: 10000,
      });
    } else {
      uiStore.addToast({
        type: "success",
        message: TOAST_MESSAGES.VEHICLE.LOADED_SUCCESS,
        timeout: 3000,
        dedupeWindowMs: 10000,
      });
    }

    console.log("[VehicleRegistration] Vehicle loaded successfully");
  } catch (err) {
    console.error("[VehicleRegistration] Error loading vehicle:", err);
    error.value =
      err.response?.data?.detail ||
      err.message ||
      TOAST_MESSAGES.VEHICLE.NO_VEHICLE_FOUND;
    uiStore.addToast({
      type: "error",
      message: error.value,
      timeout: 0,
      dedupeWindowMs: 5000,
    });
  } finally {
    isLoading.value = false;
  }
});
</script>

<style scoped>
.form-control-plaintext {
  background-color: #f8f9fa !important;
  border: 1px solid #dee2e6;
}

/* Vehicle Type - Locked (Green) */
.form-control-locked {
  background-color: #d4edda !important;
  border: 2px solid #28a745;
  padding: 0.75rem 1rem;
  border-radius: 0.375rem;
  color: #155724;
  font-weight: 500;
}

/* Fields with existing data - Read-only (Gray) */
.form-control-filled {
  background-color: #e9ecef !important;
  border: 1px solid #ced4da !important;
  color: #495057;
  cursor: not-allowed;
}

.form-control-filled:focus {
  background-color: #e9ecef !important;
  border-color: #ced4da !important;
  box-shadow: none;
}

/* Fields without data - Editable (White) */
.form-control-editable {
  background-color: #ffffff !important;
  border: 1px solid #ced4da;
  color: #212529;
}

.form-control-editable:focus {
  background-color: #ffffff;
  border-color: #0a3161;
  box-shadow: 0 0 0 0.2rem rgba(10, 49, 97, 0.25);
}

/* Progress Step Indicator */
.progress-step {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #e9ecef;
  border: 2px solid #ced4da;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: #6c757d;
  margin: 0 auto;
  transition: all 0.3s ease;
}

.progress-step.completed {
  background-color: #d4edda;
  border-color: #28a745;
  color: #28a745;
  font-weight: 600;
}

.btn-close {
  opacity: 0.5;
}

.btn-close:hover {
  opacity: 0.8;
}

.vehicles-list .card:hover {
  border-left-color: #0a3161;
  box-shadow: 0 4px 12px rgba(10, 49, 97, 0.1) !important;
}
</style>
