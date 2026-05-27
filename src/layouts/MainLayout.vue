<template>
  <!-- SIDEBAR -->
  <Sidebar
    :isCollapsed="isCollapsed"
    :isRiderActive="isRiderActive"
    @toggle="toggleSidebar"
  />

  <!-- MAIN CONTENT -->
  <div class="main" :class="{ collapsed: isCollapsed }">
    <header class="topbar">
      <div class="topbar-left">
        <span class="topbar-title">Rider Dashboard</span>
      </div>
      <div class="topbar-right">
        <Navbar />
      </div>
    </header>

    <main class="content">
      <Breadcrumb />
      <router-view @edit-profile="handleEditProfile" />
    </main>
  </div>

  <!-- Edit Profile Modal -->
  <div
    v-if="editingRider"
    class="modal fade show d-block"
    tabindex="-1"
    role="dialog"
    aria-labelledby="editProfileModalTitle"
    aria-hidden="false"
    style="background-color: rgba(0, 0, 0, 0.5)"
  >
    <div class="modal-dialog modal-lg" role="document">
      <div class="modal-content">
        <div class="modal-header">
          <div>
            <h5 class="modal-title" id="editProfileModalTitle">
              Edit Profile - {{ editingRider.name }}
            </h5>
            <small class="text-muted"
              >Rider ID: #{{ editingRider.rider_id }}</small
            >
          </div>
          <button
            type="button"
            class="btn-close"
            @click="closeEditModal"
          ></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveRiderProfile">
            <div class="row g-2">
              <!-- Avatar Upload -->
              <div class="col-md-12">
                <label class="form-label fw-semibold" style="font-size: 0.9rem"
                  >Avatar (Optional)</label
                >
                <div class="avatar-preview mb-2">
                  <div v-if="avatarPreview" class="text-center">
                    <img
                      :src="avatarPreview"
                      alt="Avatar Preview"
                      style="
                        max-width: 120px;
                        max-height: 120px;
                        object-fit: cover;
                        border-radius: 8px;
                      "
                    />
                    <div>
                      <small class="text-muted d-block mt-1">{{
                        avatarFile ? "New Preview" : "Current Avatar"
                      }}</small>
                    </div>
                  </div>
                  <div
                    v-else
                    class="preview-placeholder"
                    style="
                      border: 2px dashed #ccc;
                      padding: 20px;
                      text-align: center;
                      border-radius: 8px;
                      font-size: 0.875rem;
                    "
                  >
                    <span class="text-muted"
                      >Avatar preview will appear here</span
                    >
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  class="form-control"
                  @change="handleAvatarChange"
                />
                <small class="text-muted d-block mt-1">
                  Accepted formats: PNG, JPG. Max size 5MB. Leave empty to keep
                  current avatar.
                </small>
              </div>

              <!-- Name -->
              <div class="col-md-6">
                <label class="form-label fw-semibold">Name</label>
                <input
                  v-model="editingRider.name"
                  type="text"
                  class="form-control"
                  required
                />
              </div>

              <!-- Email -->
              <div class="col-md-6">
                <label class="form-label fw-semibold">Email</label>
                <input
                  :value="editingRider.user?.email"
                  type="email"
                  class="form-control"
                  disabled
                />
                <small class="text-muted">Email cannot be changed</small>
              </div>

              <!-- Phone Number -->
              <div class="col-md-12">
                <label class="form-label fw-semibold">Phone Number</label>
                <input
                  v-model="editingRider.phone_number"
                  type="tel"
                  class="form-control"
                />
              </div>

              <!-- Address Line 1 -->
              <div class="col-md-12">
                <label class="form-label fw-semibold">Address Line 1</label>
                <input
                  v-model="editingRider.address.line1"
                  type="text"
                  class="form-control"
                  placeholder="Street address"
                />
              </div>

              <!-- Address Line 2 -->
              <div class="col-md-12">
                <label class="form-label fw-semibold"
                  >Address Line 2 (Optional)</label
                >
                <input
                  v-model="editingRider.address.line2"
                  type="text"
                  class="form-control"
                  placeholder="Apartment, suite, etc."
                />
              </div>

              <!-- Info Note -->
              <div class="col-12">
                <div
                  class="alert alert-info mb-0"
                  style="font-size: 0.85rem; padding: 0.5rem 0.75rem"
                >
                  <strong>Note:</strong> KYC documents, vehicles, and financial
                  information are managed separately. Contact support for other
                  changes.
                </div>
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-secondary"
            @click="closeEditModal"
            :disabled="isSavingProfile"
          >
            Cancel
          </button>
          <button
            type="button"
            class="btn btn-primary"
            @click="saveRiderProfile"
            :disabled="isSavingProfile"
          >
            <span
              v-if="isSavingProfile"
              class="spinner-border spinner-border-sm me-2"
              role="status"
              aria-hidden="true"
            ></span>
            {{ isSavingProfile ? "Saving..." : "Save Changes" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import Sidebar from "../components/layout/Sidebar.vue";
import Navbar from "../components/layout/Navbar.vue";
import Breadcrumb from "../components/layout/Breadcrumb.vue";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { riderService } from "@/api/riders.service";
import { useGlobalFCM } from "@/composables/useGlobalFCM";

// ── SOS ──────────────────────────────────────────────────────────────────────
const auth = useAuthStore();
const uiStore = useUiStore();
const { startListening: startGlobalFcm, stopListening: stopGlobalFcm } =
  useGlobalFCM();

onMounted(() => {
  startGlobalFcm();
});

onBeforeUnmount(() => {
  stopGlobalFcm();
});

// Sidebar collapse state
const isCollapsed = ref(false);

// Edit modal state
const editingRider = ref(null);
const isSavingProfile = ref(false);
const avatarPreview = ref("");
const avatarFile = ref(null);

// Check if rider is active (account activated)
const isRiderActive = computed(() => {
  return (
    auth.rider?.status === "active" || auth.rider?.is_active === true || false
  );
});

// Toggle sidebar from the navbar button
const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value;
};

const handleEditProfile = () => {
  console.log("✓ Edit profile event received in MainLayout");
  console.log("Current auth.rider:", auth.rider);
  openEditModal();
};

const closeEditModal = () => {
  editingRider.value = null;
  avatarPreview.value = "";
  avatarFile.value = null;
};

const openEditModal = async () => {
  try {
    isSavingProfile.value = false;
    avatarFile.value = null;

    // Get rider ID from auth store - backend uses rider_id field
    const riderId = auth.rider?.rider_id;

    if (!riderId) {
      console.warn("No rider ID found. auth.rider:", auth.rider);
      uiStore.addToast({
        type: "danger",
        message: "Rider profile not loaded. Please refresh the page.",
      });
      return;
    }

    console.log("Loading rider profile for ID:", riderId);
    // Use the /riders/me/ endpoint to get current rider's data
    const response = await riderService.getCurrentRider();
    const riderData = response.data;

    // Ensure address structure exists
    if (!riderData.address) {
      riderData.address = { line1: "", line2: "" };
    }

    console.log("Loaded rider data:", riderData);
    editingRider.value = riderData;

    // Set avatar preview if it exists
    if (riderData.avatar) {
      avatarPreview.value = riderData.avatar;
      console.log("✓ Current avatar loaded:", riderData.avatar);
    } else {
      avatarPreview.value = "";
      console.log("ℹ No avatar currently set");
    }
  } catch (error) {
    console.error("Failed to load rider details for editing:", error);
    uiStore.addToast({
      type: "danger",
      message:
        "Failed to load rider details: " + (error.message || "Unknown error"),
    });
  }
};

const handleAvatarChange = (event) => {
  const file = event.target.files?.[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      uiStore.addToast({
        type: "warning",
        message: "Avatar image must be less than 5MB",
      });
      return;
    }
    if (!file.type.startsWith("image/")) {
      uiStore.addToast({
        type: "warning",
        message: "Please select a valid image file (PNG, JPG, WEBP)",
      });
      return;
    }
    avatarFile.value = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      avatarPreview.value = e.target?.result;
    };
    reader.readAsDataURL(file);
  }
};

const saveRiderProfile = async () => {
  if (!editingRider.value.name || !editingRider.value.name.trim()) {
    uiStore.addToast({
      type: "warning",
      message: "Please enter a valid name",
    });
    return;
  }

  const payload = {
    name: editingRider.value.name,
  };

  if (editingRider.value.phone_number) {
    payload.phone_number = editingRider.value.phone_number;
  }

  if (editingRider.value.address) {
    payload.address = editingRider.value.address;
  }

  try {
    isSavingProfile.value = true;

    let response;
    if (avatarFile.value) {
      // Use FormData for multipart upload with avatar
      const formData = new FormData();
      formData.append("name", payload.name);
      if (payload.phone_number) {
        formData.append("phone_number", payload.phone_number);
      }
      if (payload.address) {
        formData.append("address", JSON.stringify(payload.address));
      }
      formData.append("avatar_upload", avatarFile.value);

      console.log("Sending FormData with avatar:", {
        name: payload.name,
        phone_number: payload.phone_number,
        address: payload.address,
        avatar: avatarFile.value?.name,
      });

      response = await riderService.updateCurrentRiderWithAvatar(formData);
      console.log("✓ Profile updated with avatar:", response.data);
    } else {
      // Send JSON payload without avatar
      console.log("Sending JSON payload:", payload);
      response = await riderService.updateCurrentRider(payload);
      console.log("✓ Profile updated without avatar:", response.data);
    }

    // Show success message with specific detail
    const successMsg = avatarFile.value
      ? "Profile updated successfully with new avatar!"
      : "Profile updated successfully!";

    uiStore.addToast({
      type: "success",
      message: successMsg,
    });

    console.log("✓ Closing modal and reloading rider data");
    editingRider.value = null;
    avatarPreview.value = "";
    avatarFile.value = null;

    // Reload rider data in auth store
    await auth.loadRider();
    console.log("✓ Rider data reloaded");
  } catch (error) {
    console.error("❌ Failed to save rider profile:", error);

    // Extract meaningful error message
    let errorMsg = "Failed to save profile";

    if (error.response?.data?.error) {
      errorMsg = error.response.data.error;
    } else if (error.response?.data?.message) {
      errorMsg = error.response.data.message;
    } else if (error.response?.data?.non_field_errors) {
      errorMsg = Array.isArray(error.response.data.non_field_errors)
        ? error.response.data.non_field_errors[0]
        : error.response.data.non_field_errors;
    } else if (error.response?.data?.avatar_upload) {
      errorMsg =
        "Avatar upload failed: " +
        (Array.isArray(error.response.data.avatar_upload)
          ? error.response.data.avatar_upload[0]
          : error.response.data.avatar_upload);
    } else if (error.message) {
      errorMsg = error.message;
    }

    console.error("Error details:", {
      status: error.response?.status,
      data: error.response?.data,
      message: errorMsg,
    });

    uiStore.addToast({
      type: "danger",
      message: errorMsg,
    });
  } finally {
    isSavingProfile.value = false;
  }
};
</script>

<style scoped>
:host {
  display: flex;
}

.main {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-left: 280px;
  overflow: hidden;
  transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 16px 16px 16px 0; /* create the "canvas" gap like the reference */
}

.main.collapsed {
  margin-left: 80px;
}

/* Topbar */
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
  padding: 0 1.5rem;
  background: var(--kpy-surface, #ffffff);
  border: none;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.12);
  border-radius: 28px 28px 0 0;
  flex-shrink: 0;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.topbar-title {
  font-size: 0.9375rem;
  font-weight: 800;
  color: #0a0b5c;
  letter-spacing: -0.5px;
}

/* Content */
.content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 1.5rem;
  background: #ffffff;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.12);
  border-radius: 0 0 28px 28px;
}

.content::-webkit-scrollbar {
  width: 8px;
}

.content::-webkit-scrollbar-track {
  background: transparent;
}

.content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Modal Styles */
.modal {
  display: block;
  position: fixed;
  z-index: 1050;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  outline: 0;
}

.modal.fade {
  transition: opacity 0.15s linear;
  opacity: 0;
}

.modal.fade.show {
  opacity: 1;
}

.modal.show .modal-dialog {
  transform: none;
}

.modal-dialog {
  position: relative;
  width: auto;
  margin: 1.75rem auto;
  transform: translate(0, -50px);
  transition: transform 0.3s ease-out;
  max-height: calc(100vh - 3.5rem);
  display: flex;
  flex-direction: column;
}

.modal-content {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  pointer-events: auto;
  background-color: #fff;
  background-clip: padding-box;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 0.3rem;
  outline: 0;
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
  max-height: calc(100vh - 3.5rem);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  border-bottom: 1px solid #dee2e6;
}

.modal-title {
  margin-bottom: 0;
  line-height: 1.5;
  font-size: 1.1rem;
  font-weight: 500;
}

.btn-close {
  box-sizing: content-box;
  width: 1em;
  height: 1em;
  padding: 0.25em 0.25em;
  color: #000;
  background: transparent
    url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23000'%3e%3cpath d='M.293.293a1 1 0 0 1 1.414 0L8 6.586 14.293.293a1 1 0 1 1 1.414 1.414L9.414 8l6.293 6.293a1 1 0 0 1-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 0 1-1.414-1.414L6.586 8 .293 1.707a1 1 0 0 1 0-1.414z'/%3e%3c/svg%3e")
    center / 1em auto no-repeat;
  border: 0;
  border-radius: 0.3rem;
  opacity: 0.5;
  cursor: pointer;
}

.btn-close:hover {
  opacity: 0.75;
}

.modal-body {
  position: relative;
  flex: 1 1 auto;
  padding: 1rem;
  overflow-y: auto;
  overflow-x: hidden;
}

.modal-body::-webkit-scrollbar {
  width: 6px;
}

.modal-body::-webkit-scrollbar-track {
  background: transparent;
}

.modal-body::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.modal-footer {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: flex-end;
  padding: 0.75rem;
  border-top: 1px solid #dee2e6;
  gap: 0.5rem;
}

.form-label {
  margin-bottom: 0.25rem;
  color: #495057;
  font-size: 0.9rem;
}

.form-control {
  display: block;
  width: 100%;
  padding: 0.375rem 0.5rem;
  font-size: 0.9rem;
  font-weight: 400;
  line-height: 1.5;
  color: #495057;
  background-color: #fff;
  background-clip: padding-box;
  border: 1px solid #ced4da;
  border-radius: 0.25rem;
  transition:
    border-color 0.15s ease-in-out,
    box-shadow 0.15s ease-in-out;
}

.form-control:focus {
  color: #495057;
  background-color: #fff;
  border-color: #80bdff;
  outline: 0;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.form-control:disabled {
  background-color: #e9ecef;
  opacity: 1;
}

.form-select {
  display: block;
  width: 100%;
  padding: 0.375rem 0.5rem;
  font-size: 0.9rem;
  font-weight: 400;
  line-height: 1.5;
  color: #495057;
  background-color: #fff;
  background-clip: padding-box;
  border: 1px solid #ced4da;
  border-radius: 0.25rem;
  transition:
    border-color 0.15s ease-in-out,
    box-shadow 0.15s ease-in-out;
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.5rem center;
  background-size: 16px 12px;
  padding-right: 2rem;
}

.form-select:focus {
  color: #495057;
  background-color: #fff;
  border-color: #80bdff;
  outline: 0;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.form-select:disabled {
  background-color: #e9ecef;
  opacity: 1;
}

.btn {
  display: inline-block;
  font-weight: 400;
  text-align: center;
  white-space: nowrap;
  vertical-align: middle;
  user-select: none;
  border: 1px solid transparent;
  padding: 0.375rem 0.75rem;
  font-size: 1rem;
  line-height: 1.5;
  border-radius: 0.25rem;
  transition:
    color 0.15s ease-in-out,
    background-color 0.15s ease-in-out,
    border-color 0.15s ease-in-out,
    box-shadow 0.15s ease-in-out;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-primary {
  color: #fff;
  background-color: #007bff;
  border-color: #007bff;
}

.btn-primary:hover:not(:disabled) {
  color: #fff;
  background-color: #0056b3;
  border-color: #004085;
}

.btn-secondary {
  color: #fff;
  background-color: #6c757d;
  border-color: #6c757d;
}

.btn-secondary:hover:not(:disabled) {
  color: #fff;
  background-color: #545b62;
  border-color: #4e555b;
}

.spinner-border {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  vertical-align: text-bottom;
  border: 0.25em solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spinner-border 0.75s linear infinite;
}

.spinner-border-sm {
  width: 1rem;
  height: 1rem;
  border-width: 0.2em;
}

@keyframes spinner-border {
  to {
    transform: rotate(360deg);
  }
}

.alert {
  position: relative;
  padding: 0.75rem 1.25rem;
  margin-bottom: 1rem;
  border: 1px solid transparent;
  border-radius: 0.25rem;
}

.alert-info {
  color: #0c5460;
  background-color: #d1ecf1;
  border-color: #bee5eb;
}

.text-muted {
  color: #6c757d;
}

.fw-semibold {
  font-weight: 600;
}

.d-block {
  display: block;
}

.me-2 {
  margin-right: 0.5rem;
}

.mb-0 {
  margin-bottom: 0;
}

.row {
  display: flex;
  flex-wrap: wrap;
  margin-right: -0.25rem;
  margin-left: -0.25rem;
}

.g-2 > * {
  padding-right: 0.25rem;
  padding-left: 0.25rem;
}

.g-3 > * {
  padding-right: 0.5rem;
  padding-left: 0.5rem;
}

.col-md-6 {
  flex: 0 0 50%;
  max-width: 50%;
  padding-right: 0.25rem;
  padding-left: 0.25rem;
}

.col-md-12 {
  flex: 0 0 100%;
  max-width: 100%;
  padding-right: 0.25rem;
  padding-left: 0.25rem;
}

.col-12 {
  flex: 0 0 100%;
  max-width: 100%;
}

@media (max-width: 576px) {
  .col-md-6,
  .col-md-12 {
    flex: 0 0 100%;
    max-width: 100%;
  }

  .modal-dialog {
    margin: 0.5rem;
  }
}

/* Modern shell refresh, keeps existing app logic intact */
.main {
  background: transparent;
}

.topbar {
  margin: 16px 16px 0;
  padding: 12px 16px;
  border-radius: 16px;
  background: #ffffff;
  border: none !important;
  box-shadow: 0 8px 22px rgba(10, 49, 97, 0.08);
}

.topbar-title {
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #0a3161;
}

.content {
  margin: 12px 16px 16px;
  border-radius: 16px;
  background: #ffffff;
  padding: 14px;
}

</style>
