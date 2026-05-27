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
              Enter your email address and we'll send you a link to reset your
              password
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

            <!-- Email Input -->
            <div class="form-floating mb-4">
              <input
                id="email"
                v-model="email"
                name="email"
                type="email"
                autocomplete="email"
                required
                class="form-control"
                placeholder="you@example.com"
                :class="{ 'is-invalid': emailError }"
                @input="clearEmailError"
              />
              <label for="email">
                <i class="bi bi-envelope me-2"></i>
                Email Address
              </label>
              <div v-if="emailError" class="invalid-feedback">
                {{ emailError }}
              </div>
              <div class="form-text mt-2">
                <i class="bi bi-info-circle me-1"></i>
                Enter your registered email address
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
                <i class="bi bi-send me-2"></i>
                Send Reset Link
              </span>
              <span
                v-else
                class="d-flex align-items-center justify-content-center"
              >
                <div
                  class="spinner-border spinner-border-sm me-2"
                  role="status"
                ></div>
                Sending...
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
            <span>Account Recovery</span>
          </div>

          <h1 class="welcome-title">Forgot Your Password?</h1>

          <p class="welcome-text">
            Don't worry! We'll help you regain access to your rider account
            quickly and securely.
          </p>

          <div class="security-note mt-4 pt-4 border-top border-white-20">
            <i class="bi bi-shield-lock me-2"></i>
            <span class="small"
              >Your security is our priority. Reset links expire in 24
              hours.</span
            >
          </div>
        </div>
      </div>
      <img
        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80&auto=format&fit=crop"
        alt="Reset password background"
        class="auth-image"
      />
      <div class="auth-image-overlay"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { authService } from "../../api/auth.service";
import { useUiStore } from "../../stores/ui";

const router = useRouter();
const uiStore = useUiStore();

const email = ref("");
const loading = ref(false);
const error = ref("");
const success = ref("");
const emailError = ref("");

const isFormValid = computed(() => {
  return email.value && email.value.includes("@") && email.value.includes(".");
});

const validateEmail = () => {
  if (!email.value) {
    emailError.value = "Email is required";
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.value)) {
    emailError.value = "Please enter a valid email address";
    return false;
  }

  emailError.value = "";
  return true;
};

const clearEmailError = () => {
  emailError.value = "";
  error.value = "";
};

const handleSubmit = async () => {
  if (loading.value) return;

  // Validate email
  if (!validateEmail()) {
    return;
  }

  try {
    loading.value = true;
    error.value = "";
    success.value = "";

    await authService.requestPasswordReset(email.value, "rider_web");

    // Backend always returns a generic success message
    success.value =
      "If an account exists with this email, you will receive password reset instructions shortly.";
    uiStore.addToast({
      type: "success",
      message: success.value,
      timeout: 5000,
    });
    email.value = "";
  } catch (err) {
    if (err.response?.data?.error) {
      error.value = err.response.data.error;
    } else if (err.response?.data?.non_field_errors?.[0]) {
      error.value = err.response.data.non_field_errors[0];
    } else if (err.response?.data?.detail) {
      error.value = err.response.data.detail;
    } else if (err.response?.status === 400) {
      const fieldErrors = Object.entries(err.response.data || {})
        .map(
          ([key, value]) =>
            `${key}: ${Array.isArray(value) ? value.join(", ") : value}`,
        )
        .join("; ");
      error.value = fieldErrors || "Invalid email address. Please try again.";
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

.form-control {
  padding: 16px;
  border-radius: 12px;
  border: 2px solid #e0e0e0;
  transition: all 0.3s ease;
}

.form-control:focus {
  border-color: #1a237e;
  box-shadow: 0 0 0 3px rgba(26, 35, 126, 0.1);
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

.security-note {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
}

.border-white-20 {
  border-color: rgba(255, 255, 255, 0.2) !important;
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
</style>
