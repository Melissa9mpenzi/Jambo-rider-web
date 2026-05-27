<template>
  <div class="container py-4">
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <!-- Header -->
        <div class="mb-4">
          <h1 class="fw-bold mb-2">
            <i class="bi bi-person-check text-primary me-2"></i>Profile Settings
          </h1>
          <p class="text-muted">Update your rider profile information</p>
        </div>

        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <form @submit.prevent="submitProfile">
              <!-- Display Name -->
              <div class="mb-3">
                <label for="rider_name" class="form-label fw-600"
                  >Display Name <span class="text-danger">*</span></label
                >
                <input
                  id="rider_name"
                  v-model="form.rider_name"
                  type="text"
                  required
                  class="form-control"
                  placeholder="How customers will see you"
                />
              </div>

              <!-- First Name & Last Name -->
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label for="first_name" class="form-label fw-600"
                    >First Name</label
                  >
                  <input
                    id="first_name"
                    v-model="form.first_name"
                    type="text"
                    class="form-control"
                    placeholder="John"
                  />
                </div>
                <div class="col-md-6">
                  <label for="last_name" class="form-label fw-600"
                    >Last Name</label
                  >
                  <input
                    id="last_name"
                    v-model="form.last_name"
                    type="text"
                    class="form-control"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <!-- Email (Read-only) -->
              <div class="mb-3">
                <label for="email" class="form-label fw-600"
                  >Email <span class="text-muted">(Read-only)</span></label
                >
                <input
                  id="email"
                  :value="form.email"
                  type="email"
                  class="form-control"
                  disabled
                />
              </div>

              <!-- Phone Number -->
              <div class="mb-3">
                <label for="phone_number" class="form-label fw-600"
                  >Phone Number</label
                >
                <input
                  id="phone_number"
                  v-model="form.phone_number"
                  type="tel"
                  class="form-control"
                  placeholder="+254712345678"
                />
              </div>

              <!-- Location Section -->
              <hr class="my-4" />
              <h5 class="fw-600 mb-3">Location Information</h5>

              <!-- Country -->
              <div class="mb-3">
                <label for="country" class="form-label fw-600">Country</label>
                <input
                  id="country"
                  :value="form.country"
                  type="text"
                  class="form-control"
                  disabled
                />
              </div>

              <!-- Region -->
              <div class="mb-3">
                <label for="state" class="form-label fw-600">Region</label>
                <input
                  id="state"
                  :value="form.state"
                  type="text"
                  class="form-control"
                  disabled
                />
              </div>

              <!-- City -->
              <div class="mb-3">
                <label for="city" class="form-label fw-600">City</label>
                <input
                  id="city"
                  v-model="form.city"
                  type="text"
                  class="form-control"
                  placeholder="Nairobi"
                />
              </div>

              <!-- Street Address -->
              <div class="mb-4">
                <label for="street_address" class="form-label fw-600"
                  >Street Address</label
                >
                <input
                  id="street_address"
                  v-model="form.street_address"
                  type="text"
                  class="form-control"
                  placeholder="123 Main Street"
                />
              </div>

              <!-- Account Settings -->
              <hr class="my-4" />
              <h5 class="fw-600 mb-3">Account Settings</h5>

              <!-- Language -->
              <div class="mb-3">
                <label for="language" class="form-label fw-600">Language</label>
                <select
                  id="language"
                  v-model="form.language"
                  class="form-select"
                >
                  <option value="en">English</option>
                  <option value="sw">Swahili</option>
                  <option value="lu">Luganda</option>
                </select>
              </div>

              <!-- Notification Settings -->
              <div class="mb-4">
                <div class="form-check form-switch">
                  <input
                    id="notifications"
                    v-model="form.notifications_enabled"
                    type="checkbox"
                    class="form-check-input"
                  />
                  <label for="notifications" class="form-check-label">
                    Enable push notifications
                  </label>
                </div>
              </div>

              <div v-if="error" class="alert alert-danger mb-4">
                <i class="bi bi-exclamation-circle me-2"></i>{{ error }}
              </div>

              <div v-if="successMessage" class="alert alert-success mb-4">
                <i class="bi bi-check-circle me-2"></i>{{ successMessage }}
              </div>

              <div
                class="d-grid gap-2 gap-md-3"
                style="grid-template-columns: 1fr 1fr"
              >
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  @click="resetForm"
                  :disabled="isSubmitting"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="isSubmitting"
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

        <!-- Danger Zone -->
        <div class="card border-0 shadow-sm mt-4 border-danger">
          <div class="card-body p-4">
            <h5 class="fw-600 text-danger mb-2">Danger Zone</h5>
            <p class="text-muted small mb-3">
              These actions cannot be undone. Please be careful.
            </p>

            <button class="btn btn-outline-danger">
              <i class="bi bi-lock me-2"></i>Change Password
            </button>
            <button class="btn btn-outline-danger ms-2">
              <i class="bi bi-trash me-2"></i>Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { useLocationsStore } from "@/stores/locations";
import { TOAST_MESSAGES } from "@/utils/toastMessages";

const authStore = useAuthStore();
const uiStore = useUiStore();
const locationsStore = useLocationsStore();

const isSubmitting = ref(false);
const error = ref("");
const successMessage = ref("");

const form = reactive({
  rider_name: "",
  first_name: "",
  last_name: "",
  email: "",
  phone_number: "",
  country: "",
  state: "",
  city: "",
  street_address: "",
  language: "en",
  notifications_enabled: true,
});

const submitProfile = async () => {
  error.value = "";
  successMessage.value = "";
  isSubmitting.value = true;

  try {
    // Save profile changes via riderService.updateRiderProfile()
    // const response = await riderService.updateRiderProfile(authStore.rider.rider_id, form)

    // Update local store
    Object.assign(authStore.rider, form);

    successMessage.value = TOAST_MESSAGES.PROFILE.UPDATED_SUCCESS;
    uiStore.addToast({
      type: "success",
      message: successMessage.value,
      timeout: 3000,
    });

    setTimeout(() => {
      successMessage.value = "";
    }, 3000);
  } catch (err) {
    error.value = err.message || TOAST_MESSAGES.PROFILE.UPDATE_FAILED;
    uiStore.addToast({
      type: "error",
      message: error.value,
      timeout: 0,
    });
  } finally {
    isSubmitting.value = false;
  }
};

const resetForm = () => {
  // Reload from store
  loadProfileData();
};

const loadProfileData = () => {
  if (authStore.rider) {
    form.rider_name = authStore.rider.name || "";
    form.first_name = authStore.rider.user?.first_name || "";
    form.last_name = authStore.rider.user?.last_name || "";
    form.email = authStore.rider.user?.email || "";
    form.phone_number = authStore.rider.user?.userprofile?.phone_number || "";
    form.country =
      locationsStore.getCountryName(authStore.rider.address?.country_id) || "";
    form.state =
      locationsStore.getStateName(authStore.rider.address?.state_id) || "";
    form.city = authStore.rider.address?.city || "";
    form.street_address = authStore.rider.address?.street_address || "";
  }
};

onMounted(() => {
  loadProfileData();
});
</script>

<style scoped>
.border-danger {
  border-color: #ef4444 !important;
}

.card {
  border-radius: 0.75rem;
  transition: all 0.3s ease;
}

.form-check-input:checked {
  background-color: #0a3161;
  border-color: #0a3161;
}

.form-control:focus,
.form-select:focus {
  border-color: #0a3161;
  box-shadow: 0 0 0 0.2rem rgba(10, 49, 97, 0.25);
}
</style>
