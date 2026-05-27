<template>
  <div class="auth-page">
    <!-- Left: Enhanced Login Form -->
    <div class="auth-left">
      <div class="auth-left-inner">
        <div class="auth-form-container">
          <!-- Logo moved here -->
          <img src="/logo.gif" alt="JAMBOAPP Rider" class="auth-logo" />

          <!-- Stage 1: Email & Password -->
          <div v-if="!requiresOtp">
            <div class="auth-header">
              <h2 class="auth-title">Welcome Back</h2>
              <p class="auth-subtitle">
                Sign in to access your rider dashboard and manage deliveries
              </p>
            </div>

            <form @submit.prevent="handleLoginStage1" class="login-form">
              <!-- Status Messages -->
              <div
                v-if="successMessage"
                class="alert alert-success alert-dismissible fade show"
                role="alert"
              >
                <i class="bi bi-check-circle me-2"></i>
                {{ successMessage }}
                <button
                  type="button"
                  class="btn-close"
                  @click="successMessage = ''"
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
                  type="email"
                  required
                  class="form-control"
                  placeholder="name@example.com"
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

              <!-- Password Input -->
              <div class="form-floating mb-4">
                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  class="form-control"
                  placeholder="Password"
                  :class="{ 'is-invalid': passwordError }"
                  @input="clearPasswordError"
                />
                <label for="password">
                  <i class="bi bi-lock me-2"></i>
                  Password
                </label>
                <button
                  type="button"
                  class="btn btn-link password-toggle"
                  @click="showPassword = !showPassword"
                >
                  <i
                    :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"
                  ></i>
                </button>
                <div v-if="passwordError" class="invalid-feedback">
                  {{ passwordError }}
                </div>
              </div>

              <!-- Forgot Password -->
              <div class="mb-4 text-end">
                <router-link to="/forgot-password" class="auth-link">
                  <i class="bi bi-key me-1"></i>
                  Forgot password?
                </router-link>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isLoading || !isFormValid"
                class="btn btn-primary auth-submit-btn w-100 mb-4"
                :class="{ disabled: !isFormValid }"
              >
                <span
                  v-if="!isLoading"
                  class="d-flex align-items-center justify-content-center"
                >
                  <i class="bi bi-box-arrow-in-right me-2"></i>
                  Sign In
                </span>
                <span
                  v-else
                  class="d-flex align-items-center justify-content-center"
                >
                  <div
                    class="spinner-border spinner-border-sm me-2"
                    role="status"
                  ></div>
                  Signing in...
                </span>
              </button>

              <!-- Register Link -->
              <p class="text-center text-muted small">
                Don't have an account?
                <router-link to="/register" class="auth-link">
                  <i class="bi bi-pencil-square me-1"></i>
                  Register here
                </router-link>
              </p>
            </form>
          </div>

          <!-- Stage 2: OTP Verification -->
          <div v-else>
            <div class="auth-header">
              <h2 class="auth-title">Verify Identity</h2>
              <p class="auth-subtitle">
                Enter the 6-digit verification code sent to {{ otpDestination }}
              </p>
            </div>

            <form @submit.prevent="handleLoginStage2" class="otp-form">
              <!-- Status Messages -->
              <div v-if="error" class="alert alert-danger small mb-4 fade-in">
                <i class="bi bi-exclamation-circle me-2"></i>
                {{ error }}
              </div>

              <!-- OTP Input with Individual Digits -->
              <div class="otp-input-container mb-4">
                <label class="form-label otp-label">
                  <i class="bi bi-shield-check me-2"></i>
                  Verification Code
                </label>
                <div class="otp-digits">
                  <input
                    v-for="i in 6"
                    :key="i"
                    v-model="otpDigits[i - 1]"
                    @input="handleDigitInput($event, i)"
                    @keydown="handleDigitKeydown($event, i)"
                    @paste="handlePaste"
                    @focus="handleDigitFocus(i)"
                    :ref="`digit${i}`"
                    type="text"
                    inputmode="numeric"
                    maxlength="1"
                    class="otp-digit"
                    :class="{ filled: otpDigits[i - 1] }"
                    :disabled="isLoading"
                    autocomplete="off"
                  />
                </div>
                <div class="otp-hint mt-3">
                  <i class="bi bi-info-circle me-1"></i>
                  Enter the 6-digit code sent to your device
                </div>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isLoading || !isOtpComplete"
                class="btn btn-primary auth-submit-btn w-100 mb-4"
                :class="{ disabled: !isOtpComplete }"
              >
                <span
                  v-if="!isLoading"
                  class="d-flex align-items-center justify-content-center"
                >
                  <i class="bi bi-check-circle me-2"></i>
                  Verify & Continue
                </span>
                <span
                  v-else
                  class="d-flex align-items-center justify-content-center"
                >
                  <div
                    class="spinner-border spinner-border-sm me-2"
                    role="status"
                  ></div>
                  Verifying...
                </span>
              </button>

              <!-- Resend Section -->
              <div class="resend-section text-center mb-4">
                <p class="text-muted mb-2">
                  Didn't receive the code?
                  <button
                    type="button"
                    class="btn btn-link p-0 ms-1 auth-link"
                    :disabled="isResending || resendCountdown > 0"
                    @click="handleResendOtp"
                  >
                    <span v-if="!isResending && resendCountdown === 0">
                      <i class="bi bi-arrow-clockwise me-1"></i>
                      Resend OTP
                    </span>
                    <span v-else-if="isResending">
                      <div
                        class="spinner-border spinner-border-sm me-1"
                        role="status"
                      ></div>
                      Sending...
                    </span>
                    <span v-else> Resend in {{ resendCountdown }}s </span>
                  </button>
                </p>
              </div>

              <!-- Back to Login -->
              <div class="text-center">
                <button
                  type="button"
                  class="btn btn-link text-secondary"
                  @click="goBackToStage1"
                >
                  <i class="bi bi-arrow-left me-1"></i>
                  Back to Login
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Right: Enhanced Image Section -->
    <div class="auth-right d-none d-md-block">
      <div class="auth-right-overlay">
        <div class="welcome-content">
          <div class="welcome-badge mb-4">
            <i class="bi bi-award-fill"></i>
            <span>Join 10,000+ Active Riders</span>
          </div>

          <h1 class="welcome-title">Earn on Your Schedule</h1>

          <p class="welcome-text">
            Start delivering with JAMBOAPP and earn competitive rates, bonuses,
            and flexible working hours.
          </p>
        </div>
      </div>
      <img
        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80&auto=format&fit=crop"
        alt="Rider background"
        class="auth-image"
      />
      <div class="auth-image-overlay"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import pinia from "../../stores";
import { useAuthStore } from "../../stores/auth";
import { useUiStore } from "../../stores/ui";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore(pinia);
const uiStore = useUiStore(pinia);

const email = ref("");
const password = ref("");
const showPassword = ref(false);
const isLoading = ref(false);
const error = ref("");
const successMessage = ref("");
const emailError = ref("");
const passwordError = ref("");

// OTP Stage
const otpDigits = ref(["", "", "", "", "", ""]);
const isResending = ref(false);
const resendCountdown = ref(0);

const isFormValid = computed(() => {
  return (
    email.value &&
    password.value &&
    email.value.includes("@") &&
    email.value.includes(".") &&
    password.value.length >= 6
  );
});

const isOtpComplete = computed(() => {
  return (
    otpDigits.value.every((digit) => digit !== "") &&
    otpDigits.value.join("").length === 6
  );
});

const requiresOtp = computed(() => auth.requiresOtp);
const otpChannel = computed(() => auth.otpChannel);
const otpDestination = computed(() => auth.otpDestination);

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

const validatePassword = () => {
  if (!password.value) {
    passwordError.value = "Password is required";
    return false;
  }

  if (password.value.length < 6) {
    passwordError.value = "Password must be at least 6 characters";
    return false;
  }

  passwordError.value = "";
  return true;
};

const clearEmailError = () => {
  emailError.value = "";
};

const clearPasswordError = () => {
  passwordError.value = "";
};

const handleLoginStage1 = async () => {
  if (isLoading.value) return;

  const isEmailValid = validateEmail();
  const isPasswordValid = validatePassword();

  if (!isEmailValid || !isPasswordValid) {
    return;
  }

  try {
    isLoading.value = true;
    error.value = "";
    successMessage.value = "";

    const result = await auth.loginStage1(
      email.value,
      password.value,
      "rider_web",
    );

    if (result?.requiresOtp) {
      successMessage.value =
        "Please check your email for the verification code";
      uiStore.addToast({
        type: "success",
        message: "Verification code sent to your email",
        timeout: 3000,
      });
      setTimeout(() => {
        // Component will auto-update to show OTP stage
      }, 500);
      return;
    }

    // Should redirect on success
    uiStore.addToast({
      type: "success",
      message: "Sign in successful!",
      timeout: 2000,
    });
    router.push("/dashboard");
  } catch (e) {
    isLoading.value = false;
    error.value =
      e.message || "Unable to sign in. Please check your credentials.";
    uiStore.addToast({
      type: "error",
      message: error.value,
      timeout: 0,
    });
  } finally {
    isLoading.value = false;
  }
};

const handleDigitInput = (event, index) => {
  const value = event.target.value.replace(/[^0-9]/g, "");

  if (value) {
    otpDigits.value[index - 1] = value.charAt(value.length - 1);

    if (index < 6) {
      const nextInput = document.querySelector(
        `.otp-digit:nth-child(${index + 1})`,
      );
      nextInput?.focus();
    } else {
      setTimeout(() => {
        if (isOtpComplete.value) {
          handleLoginStage2();
        }
      }, 100);
    }
  } else {
    otpDigits.value[index - 1] = "";
  }
};

const handleDigitKeydown = (event, index) => {
  if (event.key === "Backspace" && !otpDigits.value[index - 1] && index > 1) {
    const prevInput = document.querySelector(
      `.otp-digit:nth-child(${index - 1})`,
    );
    prevInput?.focus();
  }
};

const handlePaste = (event) => {
  event.preventDefault();
  const pasteData = event.clipboardData.getData("text").replace(/[^0-9]/g, "");
  const digits = pasteData.substring(0, 6).split("");

  digits.forEach((digit, index) => {
    if (index < 6) {
      otpDigits.value[index] = digit;
    }
  });

  if (digits.length === 6) {
    setTimeout(() => {
      handleLoginStage2();
    }, 100);
  }
};

const handleDigitFocus = (index) => {
  const input = document.querySelector(`.otp-digit:nth-child(${index})`);
  input?.select();
};

const handleLoginStage2 = async () => {
  if (isLoading.value || !isOtpComplete.value) return;

  try {
    isLoading.value = true;
    error.value = "";

    const otp = otpDigits.value.join("");
    const result = await auth.loginStage2(otp);

    if (result?.success) {
      uiStore.addToast({
        type: "success",
        message: "Email verified successfully!",
        timeout: 2000,
      });
      const redirect = route.query.redirect;
      if (redirect) {
        router.push(decodeURIComponent(redirect));
      } else {
        router.push("/dashboard");
      }
    } else {
      error.value = "Verification failed. Please try again.";
      uiStore.addToast({
        type: "error",
        message: error.value,
        timeout: 0,
      });
    }
  } catch (e) {
    error.value = e.message || "Invalid verification code";
    uiStore.addToast({
      type: "error",
      message: error.value,
      timeout: 0,
    });
  } finally {
    isLoading.value = false;
  }
};

const handleResendOtp = async () => {
  isResending.value = true;
  resendCountdown.value = 60;

  try {
    await auth.resendOtp();
    error.value = "";
    uiStore.addToast({
      type: "success",
      message: "Verification code resent to your email",
      timeout: 3000,
    });

    const interval = setInterval(() => {
      resendCountdown.value--;
      if (resendCountdown.value <= 0) {
        clearInterval(interval);
        isResending.value = false;
      }
    }, 1000);
  } catch (e) {
    error.value = e.message || "Failed to resend OTP";
    uiStore.addToast({
      type: "error",
      message: error.value,
      timeout: 0,
    });
    isResending.value = false;
    resendCountdown.value = 0;
  }
};

const goBackToStage1 = () => {
  auth.clearSession?.();
  email.value = "";
  password.value = "";
  otpDigits.value = ["", "", "", "", "", ""];
  error.value = "";
  successMessage.value = "";
};
</script>

<style scoped>
.auth-page {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
}

/* Left Side - Login Form */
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

/* Logo moved inside form */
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

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
  z-index: 10;
}

.password-toggle:hover {
  color: #1a237e;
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

/* OTP Styles */
.otp-input-container {
  width: 100%;
}

.otp-label {
  font-weight: 600;
  color: #333;
  margin-bottom: 16px !important;
}

.otp-digits {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 20px;
}

.otp-digit {
  width: 50px;
  height: 50px;
  padding: 0;
  text-align: center;
  font-size: 24px;
  font-weight: 600;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.otp-digit:focus {
  border-color: #1a237e;
  box-shadow: 0 0 0 3px rgba(26, 35, 126, 0.1);
}

.otp-digit.filled {
  border-color: #1a237e;
  background: #f8f9fa;
}

.otp-hint {
  text-align: center;
  color: #666;
  font-size: 0.9rem;
}

.resend-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.resend-section p {
  margin-bottom: 0;
  font-size: 0.9rem;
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

  .otp-digits {
    gap: 8px;
  }

  .otp-digit {
    width: 45px;
    height: 45px;
    font-size: 20px;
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

  .otp-digits {
    gap: 6px;
  }

  .otp-digit {
    width: 40px;
    height: 40px;
    font-size: 18px;
  }
}
</style>
