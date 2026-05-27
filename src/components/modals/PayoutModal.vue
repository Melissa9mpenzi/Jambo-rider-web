<template>
  <div
    v-if="isOpen"
    class="modal-overlay"
    @mousedown="handleOverlayMouseDown"
    @mouseup="handleOverlayMouseUp"
  >
    <div class="modal-content" @click.stop @mousedown.stop @mouseup.stop>
      <!-- Header -->
      <div class="modal-header">
        <h5 class="modal-title">
          {{ mode === "add" ? "Add Payout Account" : "Edit Payout Account" }}
        </h5>
        <button type="button" class="btn-close" @click="closeModal"></button>
      </div>

      <!-- Body -->
      <div class="modal-body">
        <!-- Account Type Selection -->
        <div class="mb-3">
          <label for="payout_type" class="form-label">Account Type</label>
          <select
            id="payout_type"
            v-model="form.payout_type"
            class="form-control"
            :disabled="mode === 'edit'"
          >
            <option value="">Select account type</option>
            <option value="bank">Bank Account</option>
            <option value="mobile_money">Mobile Money</option>
          </select>
        </div>

        <!-- Account Name -->
        <div class="mb-3">
          <label for="account_name" class="form-label">Account Name</label>
          <input
            id="account_name"
            v-model="form.account_name"
            type="text"
            class="form-control"
            placeholder="e.g., John Doe"
            required
          />
        </div>

        <!-- Bank-specific fields -->
        <div v-if="form.payout_type === 'bank'" class="bank-fields">
          <div class="mb-3">
            <label for="bank_name" class="form-label">Bank Name</label>
            <input
              id="bank_name"
              v-model="form.bank_name"
              type="text"
              class="form-control"
              placeholder="e.g., Stanbic Bank"
            />
          </div>

          <div class="mb-3">
            <label for="account_number" class="form-label"
              >Account Number</label
            >
            <input
              id="account_number"
              v-model="form.account_number"
              type="text"
              class="form-control"
              placeholder="e.g., 0123456789"
            />
          </div>

          <div class="mb-3">
            <label for="branch_name" class="form-label">Branch Name</label>
            <input
              id="branch_name"
              v-model="form.branch_name"
              type="text"
              class="form-control"
              placeholder="e.g., Kampala Main"
            />
          </div>

          <div class="mb-3">
            <label for="swift_code" class="form-label"
              >SWIFT Code (Optional)</label
            >
            <input
              id="swift_code"
              v-model="form.swift_code"
              type="text"
              class="form-control"
              placeholder="e.g., SBICUGKA"
            />
          </div>
        </div>

        <!-- Mobile Money fields -->
        <div v-if="form.payout_type === 'mobile_money'" class="mm-fields">
          <div class="mb-3">
            <label for="mm_msisdn" class="form-label">Phone Number</label>
            <input
              id="mm_msisdn"
              v-model="form.mm_msisdn"
              type="tel"
              class="form-control"
              placeholder="e.g., +256700000000"
            />
            <small class="text-muted">The correct mobile money network is detected automatically.</small>
          </div>
        </div>

        <!-- Default Account -->
        <div class="mb-3">
          <div class="form-check">
            <input
              id="is_default"
              v-model="form.is_default"
              type="checkbox"
              class="form-check-input"
            />
            <label for="is_default" class="form-check-label">
              Set as default payout account
            </label>
          </div>
        </div>

        <!-- Error message -->
        <div v-if="errorMessage" class="alert alert-danger mb-3">
          {{ errorMessage }}
        </div>
      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" @click="closeModal">
          Cancel
        </button>
        <button
          type="button"
          class="btn btn-primary"
          :disabled="isSubmitting"
          @click="submitForm"
        >
          <span
            v-if="isSubmitting"
            class="spinner-border spinner-border-sm me-2"
          ></span>
          {{ mode === "add" ? "Add Account" : "Update Account" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { useFinancialsStore } from "@/stores/financials";

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  mode: {
    type: String,
    default: "add", // 'add' or 'edit'
  },
  account: {
    type: Object,
    default: null,
  },
  riderProfile: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(["close", "save"]);

const authStore = useAuthStore();
const ui = useUiStore();
const financialsStore = useFinancialsStore();

const isSubmitting = ref(false);
const errorMessage = ref("");

const form = ref({
  payout_type: "",
  account_name: "",
  bank_name: "",
  account_number: "",
  branch_name: "",
  swift_code: "",
  mm_provider: "",
  mm_msisdn: "",
  is_default: false,
});

// Watch for account changes and populate form
watch(
  () => props.account,
  (newAccount) => {
    if (newAccount && props.mode === "edit") {
      form.value = { ...newAccount };
    } else {
      resetForm();
    }
  },
);

const resetForm = () => {
  // Check if this is the first payout account
  const isFirstAccount =
    props.mode === "add" &&
    (!financialsStore.payoutAccounts ||
      financialsStore.payoutAccounts.length === 0);

  form.value = {
    payout_type: "",
    account_name: "",
    bank_name: "",
    account_number: "",
    branch_name: "",
    swift_code: "",
    mm_provider: "",
    mm_msisdn: "",
    is_default: isFirstAccount, // Auto-check if it's the first account
  };
  errorMessage.value = "";

  console.log(
    `📋 Modal: resetForm - isFirstAccount: ${isFirstAccount}, payoutAccounts: ${financialsStore.payoutAccounts?.length || 0}`,
  );
};

const overlayMouseDownTarget = ref(null);

const handleOverlayMouseDown = (event) => {
  // Track if mousedown started on the overlay background (not content)
  overlayMouseDownTarget.value = event.target;
  console.log(
    "🖱️ Modal: handleOverlayMouseDown - target class:",
    event.target.className,
  );
};

const handleOverlayMouseUp = (event) => {
  console.log(
    "🖱️ Modal: handleOverlayMouseUp - target class:",
    event.target.className,
  );
  console.log(
    "🖱️ Modal: handleOverlayMouseUp - is overlay?",
    event.target.classList.contains("modal-overlay"),
  );
  console.log(
    "🖱️ Modal: handleOverlayMouseUp - same target?",
    event.target === overlayMouseDownTarget.value,
  );

  // Only close if mouseup is also on overlay (not content) and mousedown was on overlay
  if (
    event.target === overlayMouseDownTarget.value &&
    event.target.classList.contains("modal-overlay")
  ) {
    console.log("🖱️ Modal: handleOverlayMouseUp - closing modal");
    closeModal();
  }
  overlayMouseDownTarget.value = null;
};

const closeModal = () => {
  console.log("❌ Modal: closeModal called - emitting close event");
  resetForm();
  emit("close");
};

const submitForm = async () => {
  errorMessage.value = "";

  // Validation
  if (!form.value.payout_type) {
    errorMessage.value = "Please select an account type";
    return;
  }

  if (!form.value.account_name) {
    errorMessage.value = "Account name is required";
    return;
  }

  if (form.value.payout_type === "bank") {
    if (!form.value.bank_name || !form.value.account_number) {
      errorMessage.value = "Bank name and account number are required";
      return;
    }
  }

  if (form.value.payout_type === "mobile_money") {
    if (!form.value.mm_msisdn) {
      errorMessage.value = "Phone number is required";
      return;
    }
  }

  isSubmitting.value = true;

  try {
    // Clean form data - remove unused fields based on payout type
    const cleanedData = { ...form.value };

    // Remove read-only fields that shouldn't be sent to API
    delete cleanedData.payout_account_id;
    delete cleanedData.verified_at;
    delete cleanedData.created_at;
    delete cleanedData.updated_at;
    delete cleanedData.deleted_at;
    delete cleanedData.verification_status;

    if (cleanedData.payout_type === "mobile_money") {
      // Remove bank fields for mobile money
      cleanedData.bank_name = "";
      cleanedData.account_number = "";
      cleanedData.branch_name = "";
      cleanedData.swift_code = "";
    } else if (cleanedData.payout_type === "bank") {
      // Remove mobile money fields for bank
      cleanedData.mm_provider = "";
      cleanedData.mm_msisdn = "";
    }

    console.log("📋 Modal: submitForm - Cleaned form data:", cleanedData);

    // Get KYC subject ID from rider profile or auth store
    let kycSubjectId = props.riderProfile?.kyc_subject_id;

    console.log("🎯 Modal: submitForm - riderProfile:", props.riderProfile);
    console.log(
      "🎯 Modal: submitForm - kycSubjectId from riderProfile:",
      kycSubjectId,
    );

    // Fallback: try to get from auth store
    if (!kycSubjectId) {
      kycSubjectId = authStore.rider?.kyc_subject_id;
      console.log(
        "🎯 Modal: submitForm - kycSubjectId from authStore:",
        kycSubjectId,
      );
    }

    if (!kycSubjectId) {
      errorMessage.value =
        "KYC Subject ID not found. Please refresh and try again.";
      return;
    }

    console.log("🎯 Modal: submitForm - Final kycSubjectId:", kycSubjectId);
    console.log("🎯 Modal: submitForm - Cleaned Form data:", cleanedData);
    console.log("🎯 Modal: submitForm - Mode:", props.mode);

    if (props.mode === "add") {
      // Call API to add payout account
      console.log("🎯 Modal: submitForm - Calling addPayoutAccount");
      await financialsStore.addPayoutAccount(kycSubjectId, cleanedData);
    } else {
      // Call API to update payout account
      console.log("🎯 Modal: submitForm - Calling updatePayoutAccount");
      const accountId = props.account.payout_account_id || props.account.id;
      console.log("🎯 Modal: submitForm - Using accountId:", accountId);
      await financialsStore.updatePayoutAccount(accountId, cleanedData);
    }

    console.log("✅ Modal: submitForm - Success!");

    ui.addToast({
      type: "success",
      message: `Payout account ${props.mode === "add" ? "added" : "updated"} successfully`,
      timeout: 3000,
    });

    emit("save", form.value);
    closeModal();
  } catch (error) {
    console.error("❌ Modal: submitForm - Error:", error);
    console.error("❌ Error response:", error.response?.data);

    // Extract backend validation errors
    if (error.response?.data?.detail) {
      errorMessage.value = error.response.data.detail;
    } else if (
      error.response?.data?.admin_notes &&
      Array.isArray(error.response.data.admin_notes)
    ) {
      // Handle admin_notes array
      errorMessage.value = error.response.data.admin_notes.join(", ");
    } else if (error.response?.data) {
      // Handle field-specific errors
      const errors = error.response.data;
      const errorMessages = Object.entries(errors)
        .map(([field, msgs]) => {
          const message = Array.isArray(msgs) ? msgs[0] : msgs;
          return `${field}: ${message}`;
        })
        .join(", ");
      errorMessage.value = errorMessages || error.message;
    } else {
      errorMessage.value =
        error.message ||
        `Failed to ${props.mode === "add" ? "add" : "update"} payout account`;
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #64748b;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.btn-close:hover {
  color: #1e293b;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.bank-fields,
.mm-fields {
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.form-label {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.form-control {
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 0.625rem 0.875rem;
  font-size: 0.9375rem;
  transition: border-color 0.2s;
}

.form-control:focus {
  border-color: #4f46e5;
  outline: none;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.form-control:disabled {
  background-color: #f1f5f9;
  color: #64748b;
  cursor: not-allowed;
}

.form-check-input {
  width: 1.25rem;
  height: 1.25rem;
  margin-top: 0.3125rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  cursor: pointer;
}

.form-check-input:checked {
  background-color: #4f46e5;
  border-color: #4f46e5;
}

.btn {
  padding: 0.625rem 1.25rem;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #4f46e5;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #4338ca;
}

.btn-secondary {
  background-color: #e2e8f0;
  color: #1e293b;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #cbd5e1;
}

.alert {
  padding: 0.875rem 1.125rem;
  border-radius: 8px;
  border: 1px solid #fecaca;
  background-color: #fee2e2;
  color: #991b1b;
  font-size: 0.9375rem;
}

.spinner-border {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  vertical-align: text-bottom;
  border: 0.25em solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spinner 0.75s linear infinite;
}

.spinner-border-sm {
  width: 0.75rem;
  height: 0.75rem;
  border-width: 0.2em;
}

@keyframes spinner {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    border-radius: 8px;
  }

  .modal-header,
  .modal-body,
  .modal-footer {
    padding: 1rem;
  }
}
</style>
