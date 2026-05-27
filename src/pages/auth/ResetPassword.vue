<template>
  <div class="auth-page">
    <!-- Left: Enhanced Form Section -->
    <div class="auth-left">
      <div class="auth-left-inner">
        <div class="auth-form-container">
          <!-- Logo -->
          <img src="/logo.gif" alt="JAMBOAPP Rider" class="auth-logo" />

          <div class="auth-header">
            <h2 class="auth-title">Reset Your Password</h2>
            <p class="auth-subtitle">
              Enter your new password to regain access to your account
            </p>
          </div>

          <form @submit.prevent="handleSubmit">
            <!-- Status Messages -->
            <div
              v-if="success"
              class="alert alert-success alert-dismissible fade show"
              role="alert"
            >
              <i class="bi bi-check-circle me-2"></i>
              {{ success }}
              <button
                type="button"
                class="btn-close"
                @click="success = ''"
              ></button>
            </div>

            <div v-if="error" class="alert alert-danger small mb-4 fade-in">
              <i class="bi bi-exclamation-circle me-2"></i>
              {{ error }}
            </div>

            <input type="hidden" name="token" v-model="token" />

            <!-- New Password Input -->
            <div class="mb-2">
              <label for="password" class="form-label small fw-600"
                >New Password <span class="text-danger">*</span></label
              >
              <div class="password-input-wrapper">
                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  minlength="8"
                  class="form-control"
                  placeholder="Min. 8 characters"
                  :class="{ 'is-invalid': passwordError }"
                  @input="updatePasswordStrength"
                />
                <button
                  type="button"
                  class="password-toggle-btn"
                  @click="showPassword = !showPassword"
                  tabindex="-1"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                >
                  <i 
                    :class="showPassword ? 'bi bi-eye-slash-fill' : 'bi bi-eye-fill'"
                    class="toggle-icon"
                  ></i>
                </button>
              </div>
              <div v-if="passwordError" class="invalid-feedback d-block small">
                {{ passwordError }}
              </div>
              <!-- Password Strength Indicator -->
              <div v-if="password" class="password-strength mt-2">
                <div class="strength-bar">
                  <div
                    class="strength-fill"
                    :class="`strength-${passwordStrengthLevel}`"
                    :style="{ width: passwordStrengthPercent + '%' }"
                  ></div>
                </div>
                <small :class="`text-${getStrengthTextColor}`">{{
                  passwordStrengthText
                }}</small>
              </div>
            </div>

            <!-- Confirm Password Input -->
            <div class="mb-3">
              <label for="password_confirmation" class="form-label small fw-600"
                >Confirm New Password <span class="text-danger">*</span></label
              >
              <div class="password-input-wrapper">
                <input
                  id="password_confirmation"
                  v-model="passwordConfirmation"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  required
                  minlength="8"
                  class="form-control"
                  placeholder="Repeat password"
                  :class="{ 'is-invalid': confirmPasswordError }"
                />
                <button
                  type="button"
                  class="password-toggle-btn"
                  @click="showConfirmPassword = !showConfirmPassword"
                  tabindex="-1"
                  :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                >
                  <i 
                    :class="showConfirmPassword ? 'bi bi-eye-slash-fill' : 'bi bi-eye-fill'"
                    class="toggle-icon"
                  ></i>
                </button>
              </div>
              <div
                v-if="confirmPasswordError"
                class="invalid-feedback d-block small"
              >
                {{ confirmPasswordError }}
              </div>
            </div>

            <!-- Password Requirements Info -->
            <div class="form-text mb-4 p-3 bg-light rounded">
              <i class="bi bi-info-circle me-2"></i>
              <strong>Password Requirements:</strong>
              <ul class="mb-0 mt-2 ps-3">
                <li
                  :class="{
                    'text-success': password.length >= 8,
                    'text-muted': password.length < 8,
                  }"
                >
                  At least 8 characters
                </li>
                <li
                  :class="{
                    'text-success': hasUpperCase,
                    'text-muted': !hasUpperCase,
                  }"
                >
                  One uppercase letter (A-Z)
                </li>
                <li
                  :class="{
                    'text-success': hasLowerCase,
                    'text-muted': !hasLowerCase,
                  }"
                >
                  One lowercase letter (a-z)
                </li>
                <li
                  :class="{
                    'text-success': hasDigit,
                    'text-muted': !hasDigit,
                  }"
                >
                  One number (0-9)
                </li>
              </ul>
              <div class="mt-2 small text-muted">
                <i class="bi bi-shield-check me-1"></i>
                <em
                  >Special characters (!@#$%^&*) are optional for standard
                  security, but recommended for enhanced protection</em
                >
              </div>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              :disabled="loading || !isFormValid"
              class="btn btn-primary auth-submit-btn w-100 mb-4"
              :class="{ disabled: !isFormValid }"
            >
              <span
                v-if="!loading"
                class="d-flex align-items-center justify-content-center"
              >
                <i class="bi bi-key-fill me-2"></i>
                Reset Password
              </span>
              <span
                v-else
                class="d-flex align-items-center justify-content-center"
              >
                <div
                  class="spinner-border spinner-border-sm me-2"
                  role="status"
                ></div>
                Resetting Password...
              </span>
            </button>

            <!-- Back to Login -->
            <div class="text-center">
              <router-link to="/login" class="auth-link">
                <i class="bi bi-arrow-left me-1"></i>
                Back to login
              </router-link>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Right: Enhanced Image Section -->
    <div class="auth-right d-none d-md-block">
      <div class="auth-right-overlay">
        <div class="welcome-content">
          <div class="welcome-badge mb-4">
            <i class="bi bi-shield-check"></i>
            <span>Secure Password Reset</span>
          </div>

          <h1 class="welcome-title">Secure Your Account</h1>

          <p class="welcome-text">
            Create a strong, unique password to protect your rider account and
            keep your data safe.
          </p>
        </div>
      </div>
      <img
        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80&auto=format&fit=crop"
        alt="Secure password reset background"
        class="auth-image"
      />
      <div class="auth-image-overlay"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { authService } from "../../api/auth.service";
import { useUiStore } from "../../stores/ui";

const route = useRoute();
const router = useRouter();
const uiStore = useUiStore();

const token = ref("");
const password = ref("");
const passwordConfirmation = ref("");
const loading = ref(false);
const error = ref("");
const success = ref("");
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const passwordError = ref("");
const confirmPasswordError = ref("");

onMounted(() => {
  token.value = route.query.token || "";
  if (!token.value) {
    error.value = "Invalid or missing reset token";
  }
});

const isFormValid = computed(() => {
  return (
    password.value &&
    passwordConfirmation.value &&
    password.value.length >= 8 &&
    /[A-Z]/.test(password.value) &&
    /[a-z]/.test(password.value) &&
    /\d/.test(password.value) &&
    password.value === passwordConfirmation.value
  );
});

const hasUpperCase = computed(() => /[A-Z]/.test(password.value));
const hasLowerCase = computed(() => /[a-z]/.test(password.value));
const hasDigit = computed(() => /\d/.test(password.value));

// Password strength indicator
const passwordStrength = ref(0);

const updatePasswordStrength = () => {
  let strength = 0;
  const pwd = password.value;

  if (pwd.length >= 8) strength += 20;
  if (pwd.length >= 12) strength += 20;
  if (/[a-z]/.test(pwd)) strength += 15;
  if (/[A-Z]/.test(pwd)) strength += 15;
  if (/[0-9]/.test(pwd)) strength += 15;
  if (/[^a-zA-Z0-9]/.test(pwd)) strength += 15;

  passwordStrength.value = Math.min(strength, 100);
};

const passwordStrengthPercent = computed(() => passwordStrength.value);

const passwordStrengthLevel = computed(() => {
  if (passwordStrength.value < 40) return "weak";
  if (passwordStrength.value < 70) return "fair";
  if (passwordStrength.value < 90) return "good";
  return "strong";
});

const getStrengthTextColor = computed(() => {
  if (passwordStrength.value < 40) return "danger";
  if (passwordStrength.value < 70) return "warning";
  return "success";
});

const passwordStrengthText = computed(() => {
  if (passwordStrength.value < 40) return "Weak password";
  if (passwordStrength.value < 70) return "Fair password";
  if (passwordStrength.value < 90) return "Good password";
  return "Strong password";
});

const validateForm = () => {
  let isValid = true;

  // Clear previous errors
  passwordError.value = "";
  confirmPasswordError.value = "";
  error.value = "";

  // Validate password
  if (!password.value) {
    passwordError.value = "Password is required";
    isValid = false;
  } else if (password.value.length < 8) {
    passwordError.value = "Password must be at least 8 characters long";
    isValid = false;
  }

  // Validate confirmation
  if (!passwordConfirmation.value) {
    confirmPasswordError.value = "Please confirm your password";
    isValid = false;
  } else if (password.value !== passwordConfirmation.value) {
    confirmPasswordError.value = "Passwords do not match";
    isValid = false;
  }

  return isValid;
};

const handleSubmit = async () => {
  if (loading.value || !token.value) return;

  if (!validateForm()) {
    return;
  }

  try {
    loading.value = true;
    error.value = "";
    success.value = "";

    // First validate the token
    try {
      await authService.validatePasswordResetToken(token.value);
    } catch (tokenErr) {
      throw new Error(
        "Invalid or expired reset link. Please request a new one.",
      );
    }

    // Then confirm the password reset
    await authService.confirmPasswordReset(
      token.value,
      password.value,
      passwordConfirmation.value,
    );

    success.value = "Password reset successfully! Redirecting to login...";
    uiStore.addToast({
      type: "success",
      message: success.value,
      timeout: 2000,
    });

    setTimeout(() => {
      router.push("/login");
    }, 2000);
  } catch (err) {
    if (err.response?.data?.error) {
      error.value = err.response.data.error;
    } else if (err.response?.data?.non_field_errors?.[0]) {
      error.value = err.response.data.non_field_errors[0];
    } else if (err.response?.data?.detail) {
      error.value = err.response.data.detail;
    } else if (err.response?.data?.new_password?.[0]) {
      passwordError.value = err.response.data.new_password[0];
    } else if (err.response?.data?.token?.[0]) {
      error.value = "Invalid or expired reset link. Please request a new one.";
    } else if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = "An error occurred. Please try again later.";
    }
    uiStore.addToast({
      type: "error",
      message: error.value,
      timeout: 0,
    });
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.auth-page {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
}

/* Left Side - Form */
.auth-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: white;
}

.auth-left-inner {
  max-width: 420px;
  width: 100%;
}

/* Form Container */
.auth-form-container {
  background: white;
  padding: 10px 40px;
  border-radius: 20px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.05);
}

/* Logo */
.auth-logo {
  display: block;
  margin: 0 auto 30px;
  width: 100px;
  height: 100px;
  padding: 20px;
  object-fit: contain;
  border-radius: 24px;
}

.auth-header {
  text-align: center;
  margin-bottom: 32px;
}

.auth-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a237e;
  margin-bottom: 12px;
}

.auth-subtitle {
  color: #666;
  font-size: 0.95rem;
  line-height: 1.5;
  max-width: 320px;
  margin: 0 auto;
}

/* Form Elements */
.form-floating {
  position: relative;
}

.form-label {
  margin-bottom: 8px;
}

/* Password Input Wrapper */
.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: stretch;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.3s ease;
}

.password-input-wrapper:focus-within {
  border-color: #1a237e;
  box-shadow: 0 0 0 3px rgba(26, 35, 126, 0.1);
}

.password-input-wrapper .form-control {
  flex: 1;
  border: none;
  padding: 12px 16px;
  font-size: 1rem;
}

.password-input-wrapper .form-control:focus {
  outline: none;
  box-shadow: none;
  border: none;
}

.password-input-wrapper .form-control.is-invalid {
  border: none;
  box-shadow: none;
}

.password-toggle-btn {
  background: #c5d9f1;
  border: none;
  border-left: 1px solid #1a237e;
  cursor: pointer;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
  min-width: 48px;
  position: relative;
}

.password-toggle-btn:hover {
  background: #1a237e;
}

.password-toggle-btn .toggle-icon {
  font-size: 1.2rem;
  color: #1a237e;
  line-height: 1;
  display: inline-block;
}

.password-toggle-btn:hover .toggle-icon {
  color: white;
}

.auth-link {
  color: #1a237e;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.auth-link:hover {
  color: #283593;
  text-decoration: underline;
}

/* Submit Button */
.auth-submit-btn {
  padding: 14px 24px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 12px;
  background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
  border: none;
  transition: all 0.3s ease;
  color: white;
}

.auth-submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(26, 35, 126, 0.25);
}

.auth-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.fade-in {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Right Side - Image Section */
.auth-right {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.auth-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.auth-image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    rgba(26, 35, 126, 0.9) 0%,
    rgba(40, 53, 147, 0.85) 100%
  );
}

.auth-right-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 60px;
  color: white;
}

.welcome-content {
  max-width: 600px;
}

.welcome-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.875rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.welcome-badge i {
  color: #4fc3f7;
}

.welcome-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 20px 0;
  color: white;
  line-height: 1.2;
}

.welcome-text {
  font-size: 1.2rem;
  line-height: 1.6;
  opacity: 0.9;
  margin-bottom: 40px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .auth-left {
    padding: 20px;
  }

  .auth-form-container {
    padding: 30px 20px;
  }

  .auth-title {
    font-size: 1.5rem;
  }

  .auth-right {
    display: none !important;
  }
}

@media (max-width: 576px) {
  .auth-logo {
    width: 80px;
    height: 80px;
    padding: 15px;
    margin-bottom: 20px;
  }

  .auth-form-container {
    padding: 25px 20px;
  }
}

/* Password Strength Indicator */
.password-strength {
  margin-top: 8px;
}

.strength-bar {
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 6px;
}

.strength-fill {
  height: 100%;
  transition: all 0.4s ease;
  border-radius: 3px;
}

.strength-fill.strength-weak {
  width: 25%;
  background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%);
}

.strength-fill.strength-fair {
  width: 50%;
  background: linear-gradient(90deg, #f59e0b 0%, #d97706 100%);
}

.strength-fill.strength-good {
  width: 75%;
  background: linear-gradient(90deg, #f97316 0%, #ea580c 100%);
}

.strength-fill.strength-strong {
  width: 100%;
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
}

.password-strength small {
  font-size: 0.8rem;
  font-weight: 500;
}
</style>