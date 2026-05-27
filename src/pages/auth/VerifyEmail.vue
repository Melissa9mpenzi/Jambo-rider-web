<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { authService } from "../../api/auth.service";
import { useUiStore } from "../../stores/ui";
import { useAuthStore } from "../../stores/auth";

const route = useRoute();
const router = useRouter();
const uiStore = useUiStore();
const authStore = useAuthStore();

const isLoading = ref(true);
const status = ref("pending");
const message = ref("Verifying your email, please wait...");
const passwordGenerated = ref(false);
const redirectCountdown = ref(0);

const verifyEmail = async () => {
  const token = route.query.token;
  const uid = route.query.uid;

  if (!token || !uid) {
    status.value = "error";
    message.value =
      "Invalid verification link. Missing token or uid parameter.";
    uiStore.addToast({
      type: "error",
      message: "Invalid verification link",
      timeout: 5000,
    });
    isLoading.value = false;
    return;
  }

  try {
    const response = await authService.verifyEmail(uid, token);

    status.value = "success";
    passwordGenerated.value = response.data?.password_generated || false;

    let displayMessage = "Your email has been verified successfully!";

    if (passwordGenerated.value) {
      displayMessage =
        "You're all set! Your email has been verified.\n\nNext steps:\n1. Sign in with your temporary password\n2. Complete your profile and upload required documents\n3. Finish onboarding process\n4. Start earning with JAMBOAPP!";
    } else {
      displayMessage =
        "You're all set! Your email has been verified.\n\nNext steps:\n1. Sign in with your credentials\n2. Complete your profile and upload required documents\n3. Finish onboarding process\n4. Start earning with JAMBOAPP!";
    }

    message.value = displayMessage;
    uiStore.addToast({
      type: "success",
      message: "Email verified successfully!",
      timeout: 5000,
    });

    // Auto-redirect logic
    redirectCountdown.value = 5;
    const countdown = setInterval(() => {
      redirectCountdown.value--;
      if (redirectCountdown.value <= 0) {
        clearInterval(countdown);
        router.push("/login");
      }
    }, 1000);
  } catch (e) {
    status.value = "error";
    let errorMsg = "Invalid or expired verification link.";

    if (e.response?.data?.error) {
      errorMsg = e.response.data.error;
    } else if (e.response?.data?.detail) {
      errorMsg = e.response.data.detail;
    } else if (e instanceof Error) {
      errorMsg = e.message;
    }

    message.value = errorMsg;
    uiStore.addToast({
      type: "error",
      message: errorMsg,
      timeout: 0,
    });
  } finally {
    isLoading.value = false;
  }
};

const goToLogin = () => {
  router.push("/login");
};

onMounted(() => {
  verifyEmail();
});
</script>

<template>
  <div class="auth-page">
    <!-- Left: Content -->
    <div class="auth-left">
      <div class="auth-left-inner">
        <div class="auth-form-container">
          <!-- Logo -->
          <img src="/logo.gif" alt="JAMBOAPP Rider" class="auth-logo" />

          <div class="auth-header">
            <h2 class="auth-title">Email Verification</h2>
            <p class="auth-subtitle">Verifying your email address</p>
          </div>

          <div v-if="isLoading" class="text-center py-5">
            <div
              class="spinner-border spinner-border-lg me-2 text-primary"
              role="status"
            >
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="text-muted mt-3">Verifying your email...</p>
          </div>

          <div v-else>
            <!-- Success Message -->
            <div v-if="status === 'success'" class="verification-success">
              <div class="success-icon mb-3">
                <i class="bi bi-check-circle-fill"></i>
              </div>
              <p class="success-message mb-4">
                {{ message }}
              </p>

              <div v-if="passwordGenerated" class="button-group">
                <button
                  @click="goToLogin"
                  class="btn btn-primary auth-submit-btn w-100"
                >
                  Sign In to Your Account
                </button>
              </div>

              <div v-else class="countdown-info">
                <p class="text-muted small">
                  <i class="bi bi-info-circle me-2"></i>
                  Redirecting to login in {{ redirectCountdown }} seconds...
                </p>
                <button
                  @click="goToLogin"
                  class="btn btn-link btn-sm text-primary"
                >
                  Or click here to sign in now
                </button>
              </div>
            </div>

            <!-- Error Message -->
            <div v-else-if="status === 'error'" class="verification-error">
              <div class="error-icon mb-3">
                <i class="bi bi-x-circle-fill"></i>
              </div>
              <p class="error-message mb-4">
                {{ message }}
              </p>
              <p class="text-muted small">
                Please check your email for a valid verification link, or
                contact support.
              </p>
              <div class="mt-4">
                <router-link to="/login" class="btn btn-link">
                  <i class="bi bi-arrow-left me-1"></i>
                  Back to Login
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right: Image Section -->
    <div class="auth-right d-none d-md-block">
      <div class="auth-right-overlay">
        <div class="welcome-content">
          <div class="welcome-badge mb-4">
            <i class="bi bi-shield-check"></i>
            <span>Email Verified</span>
          </div>

          <h1 class="welcome-title">You're All Set!</h1>

          <p class="welcome-text">
            Your email has been verified successfully. You can now start earning
            with JAMBOAPP.
          </p>
        </div>
      </div>
      <img
        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80&auto=format&fit=crop"
        alt="Email verification background"
        class="auth-image"
      />
      <div class="auth-image-overlay"></div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
}

/* Left Side - Content */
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
}

/* Verification Messages */
.verification-success {
  text-align: center;
}

.verification-error {
  text-align: center;
}

.success-icon {
  font-size: 64px;
  color: #10b981;
  margin-bottom: 16px;
}

.error-icon {
  font-size: 64px;
  color: #ef4444;
  margin-bottom: 16px;
}

.success-message {
  color: #10b981;
  font-size: 1rem;
  line-height: 1.6;
  margin-bottom: 20px;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.error-message {
  color: #dc3545;
  font-size: 1rem;
  line-height: 1.6;
  margin-bottom: 16px;
}

.button-group {
  margin-top: 20px;
}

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

.auth-submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(26, 35, 126, 0.25);
}

.countdown-info {
  margin-top: 20px;
  padding: 15px;
  background-color: #f0f9ff;
  border-radius: 12px;
  border-left: 4px solid #1a237e;
}

.countdown-info p {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 0.9rem;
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

  .success-icon,
  .error-icon {
    font-size: 48px;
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

  .auth-title {
    font-size: 1.25rem;
  }

  .success-icon,
  .error-icon {
    font-size: 40px;
  }
}
</style>
