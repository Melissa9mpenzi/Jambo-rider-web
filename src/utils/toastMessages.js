/**
 * Standardized Toast Messages for the Rider App
 * Ensures consistent, user-friendly messaging across the application
 */

export const TOAST_MESSAGES = {
  // Authentication & Verification
  AUTH: {
    LOGIN_SUCCESS: "✓ Welcome back! Signing you in...",
    LOGIN_FAILED: "Unable to sign in. Please check your email and password.",
    OTP_SENT: "📧 Verification code sent to your email",
    OTP_VERIFIED: "✓ Email verified successfully!",
    OTP_INVALID: "Invalid verification code. Please try again.",
    LOGOUT_SUCCESS: "Logged out successfully",
    PASSWORD_RESET_SENT: "📧 Password reset link sent to your email",
    PASSWORD_RESET_SUCCESS:
      "✓ Password changed successfully! Please sign in again.",
    PASSWORD_RESET_FAILED: "Failed to reset password. Please try again.",
    EMAIL_VERIFICATION_SENT:
      "📧 Verification email sent! Please check your inbox.",
    EMAIL_VERIFICATION_RESENT:
      "📧 Verification email resent. Check your spam folder if not received.",
    EMAIL_CHECK_REMINDER:
      "Check your email inbox for the verification link. It may take a few seconds to arrive.",
  },

  // Vehicle Management
  VEHICLE: {
    LOADED_SUCCESS: "✓ Vehicle details loaded",
    LOADED_INCOMPLETE: "Complete your vehicle details to proceed",
    SAVED_SUCCESS: (make, model) => `✓ ${make} ${model} details saved!`,
    SAVE_FAILED: "Failed to save vehicle details. Please try again.",
    NO_VEHICLE_FOUND: "Vehicle not found. Please try refreshing the page.",
    REGISTERING: "Registering your vehicle...",
  },

  // Profile & Account
  PROFILE: {
    UPDATED_SUCCESS: "✓ Profile updated successfully!",
    UPDATE_FAILED: "Failed to update profile. Please try again.",
    UPDATING: "Saving your changes...",
    LOADED_SUCCESS: "✓ Profile information loaded",
    LOADED_FAILED: "Failed to load profile. Please refresh the page.",
  },

  // KYC & Documents
  KYC: {
    LOADED_SUCCESS: "✓ KYC requirements loaded",
    LOADED_FAILED: "Failed to load KYC requirements. Please try again.",
    DOCUMENT_UPLOADED: "✓ Document uploaded successfully",
    DOCUMENT_UPLOAD_FAILED: "Failed to upload document. Please try again.",
    UPLOADING: "📤 Uploading your document...",
    ALL_REQUIRED: "✓ All required documents submitted! We'll review them soon.",
    AWAITING_REVIEW:
      "⏳ Your documents are under review. This usually takes 24-48 hours.",
  },

  // Payment & Financials
  PAYMENT: {
    ACCOUNT_SAVED: "✓ Payout account saved successfully!",
    ACCOUNT_SAVE_FAILED: "Failed to save payout account. Please try again.",
    ACCOUNT_VERIFIED: "✓ Account verified successfully!",
    ACCOUNT_VERIFICATION_FAILED:
      "Account verification failed. Please check your details.",
    SAVING: "Saving your account information...",
  },

  // General Actions
  GENERAL: {
    SUCCESS: "Done!",
    FAILED: "Something went wrong. Please try again.",
    LOADING: "Loading...",
    SAVING: "Saving...",
    SUBMITTING: "Submitting...",
    CHECKING: "Checking...",
    DELETED_SUCCESS: "✓ Deleted successfully",
    DELETE_FAILED: "Failed to delete. Please try again.",
    COPIED: "✓ Copied to clipboard",
  },

  // Navigation & Actions
  NAVIGATION: {
    NAVIGATING_TO_DOCUMENTS: "📄 Taking you to document upload...",
    NAVIGATING_TO_PAYOUT: "💰 Taking you to payout details...",
    NAVIGATING_TO_VEHICLE: "🚗 Taking you to vehicle registration...",
    NAVIGATE_FAILED: "Failed to navigate. Please try again.",
  },

  // Network & Errors
  ERROR: {
    NETWORK: "Network error. Please check your connection and try again.",
    TIMEOUT: "Request took too long. Please try again.",
    SERVER_ERROR: "Server error. Please try again later.",
    UNAUTHORIZED: "Session expired. Please sign in again.",
    NOT_FOUND: "Resource not found.",
    VALIDATION: "Please check your input and try again.",
  },
};

/**
 * Helper function to get toast config with consistent styling
 * @param {string} message - The message to display
 * @param {string} type - Toast type: 'success', 'error', 'warning', 'info'
 * @param {Object} options - Additional options
 * @returns {Object} Toast configuration object
 */
export function getToastConfig(message, type = "info", options = {}) {
  const defaultConfigs = {
    success: {
      timeout: 3000,
      dedupeWindowMs: 2000,
    },
    error: {
      timeout: 5000,
      dedupeWindowMs: 3000,
    },
    warning: {
      timeout: 4000,
      dedupeWindowMs: 2000,
    },
    info: {
      timeout: 3500,
      dedupeWindowMs: 2000,
    },
  };

  return {
    type,
    message,
    ...defaultConfigs[type],
    ...options,
  };
}

/**
 * Helper to show loading toast that auto-closes
 */
export function getLoadingToast(message = "Loading...") {
  return {
    type: "info",
    message,
    timeout: 0, // Manual close required
    dedupeKey: "loading",
    dedupeWindowMs: -1,
  };
}
