import api, { publicApi } from "@/utils/api";

/**
 * Auth API Service
 * Handles all authentication-related API calls
 * This service layer separates API logic from state management (stores)
 */

export const authService = {
  /**
   * Stage 1: Send credentials for login and get OTP
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} appTypeCode - Application type code (default: 'rider_web')
   * @param {object} deviceInfo - Additional device information
   * @returns {Promise<object>} Response with session token and OTP details
   */
  async loginStage1(
    email,
    password,
    appTypeCode = "rider_web",
    deviceInfo = {},
  ) {
    const payload = {
      email,
      password,
      app_type_code: appTypeCode,
      ...deviceInfo,
    };
    return api.post("/users/auth/login/stage1/", payload);
  },

  /**
   * Stage 2: Verify OTP and get tokens
   * @param {string} sessionToken - Session token from stage 1
   * @param {string} otpCode - OTP code entered by user
   * @param {object} deviceInfo - Device information (fingerprint, name, platform, etc)
   * @returns {Promise<object>} Response with access and refresh tokens
   */
  async loginStage2(sessionToken, otpCode, deviceInfo = {}) {
    const payload = {
      session_token: sessionToken,
      otp_code: otpCode,
      ...deviceInfo,
    };
    return api.post("/users/auth/login/stage2/", payload);
  },

  /**
   * Resend OTP code to user
   * @param {string} sessionToken - Session token from stage 1
   * @returns {Promise<object>} Response with new OTP details
   */
  async resendOtp(sessionToken) {
    return api.post("/users/auth/resend-otp/", {
      session_token: sessionToken,
    });
  },

  /**
   * Logout user
   * @param {string} refreshToken - Refresh token to invalidate
   * @returns {Promise<object>} Response from logout endpoint
   */
  async logout(refreshToken) {
    return api.post("/users/auth/logout/", {
      refresh: refreshToken,
    });
  },

  /**
   * Refresh access token
   * @param {string} refreshToken - Current refresh token
   * @returns {Promise<object>} Response with new access token
   */
  async refreshToken(refreshToken) {
    return api.post("/users/auth/token/refresh/", {
      refresh: refreshToken,
    });
  },

  /**
   * Get current authenticated user info (includes user profile)
   * For rider profile, use getRider(riderId) from riders service
   * or get rider_id from user response and call riders.getRiderProfile(rider_id)
   * @returns {Promise<object>} Current user data, permissions, and embedded rider info if available
   */
  async getMe() {
    return api.get("/users/auth/me/");
  },

  /**
   * Self-register as a new rider
   * @param {object} registrationData - Registration data with user and rider fields
   * @returns {Promise<object>} New user and rider data
   */
  async selfRegisterRider(registrationData) {
    return api.post("/riders/self-register/", registrationData);
  },

  /**
   * Verify email for self-registered rider
   * @param {string} uid - Base64 encoded user ID
   * @param {string} token - Email verification token from link
   * @returns {Promise<object>} Verification response
   */
  async verifyEmail(uid, token) {
    return publicApi.get("/users/auth/verify-email/", {
      params: { uid, token },
    });
  },

  /**
   * Request password reset
   * @param {string} email - User email
   * @param {string} appTypeCode - Application type code (default: 'rider_web')
   * @returns {Promise<object>} Password reset request response
   */
  async requestPasswordReset(email, appTypeCode = "rider_web") {
    return api.post("/users/auth/password-reset/request/", {
      email,
      app_type_code: appTypeCode,
    });
  },

  /**
   * Validate password reset token
   * @param {string} resetToken - Reset token sent to email
   * @returns {Promise<object>} Token validation response
   */
  async validatePasswordResetToken(resetToken) {
    return api.post("/users/auth/password-reset/validate/", {
      token: resetToken,
    });
  },

  /**
   * Confirm password reset with token
   * @param {string} resetToken - Reset token sent to email
   * @param {string} newPassword - New password
   * @param {string} confirmPassword - Confirmation password
   * @returns {Promise<object>} Password reset confirmation response
   */
  async confirmPasswordReset(resetToken, newPassword, confirmPassword) {
    return api.post("/users/auth/password-reset/confirm/", {
      token: resetToken,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
  },

  /**
   * Extract error message from API error response
   * @param {Error} error - Error object from API call
   * @returns {string} Extracted error message
   */
  extractErrorMessage(error) {
    const resp = error?.response;
    const d = resp?.data || {};

    return (
      d.error ||
      d.detail ||
      (Array.isArray(d.non_field_errors) && d.non_field_errors[0]) ||
      (typeof d === "object" &&
        Object.values(d).find((v) => Array.isArray(v) && v.length)?.[0]) ||
      error?.message ||
      "An error occurred"
    );
  },
};

export default authService;
