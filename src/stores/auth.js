import { defineStore } from "pinia";
import { authService } from "../api/auth.service";

// Helper to get device info for web browsers
const getWebDeviceInfo = () => {
  try {
    const ua = navigator.userAgent;
    let platform = "web";
    let osVersion = "";

    // Try to detect OS from user agent
    if (ua.includes("Windows")) {
      osVersion = ua.includes("Windows NT 10.0") ? "Windows 10/11" : "Windows";
    } else if (ua.includes("Mac")) {
      osVersion = "macOS";
    } else if (ua.includes("Linux")) {
      osVersion = "Linux";
    } else if (ua.includes("iPhone")) {
      platform = "ios";
      osVersion = ua.match(/OS ([\d_]+)/)?.[1]?.replace(/_/g, ".") || "";
    } else if (ua.includes("Android")) {
      platform = "android";
      osVersion = ua.match(/Android ([\d.]+)/)?.[1] || "";
    }

    return {
      device_fingerprint: `${platform}_${Date.now()}`,
      device_name: `${platform === "web" ? "Browser" : "Mobile"} (${navigator.language})`,
      platform: platform,
      os_version: osVersion,
      app_version: "1.0.0",
    };
  } catch (e) {
    return {
      device_fingerprint: `web_${Date.now()}`,
      device_name: "Web Browser",
      platform: "web",
      os_version: "",
      app_version: "1.0.0",
    };
  }
};

export const useAuthStore = defineStore("auth", {
  state: () => {
    const getLS = (k) => {
      const v = localStorage.getItem(k);
      return v === null || v === "undefined" || v === "null" ? null : v;
    };
    const parseJSON = (v, fallback) => {
      try {
        return v == null ? fallback : JSON.parse(v);
      } catch {
        return fallback;
      }
    };
    return {
      user: parseJSON(getLS("user"), null),
      token: getLS("token"),
      refresh: getLS("refresh"),
      permissions: parseJSON(getLS("permissions"), []),
      currentRider: parseJSON(getLS("currentRider"), null),
      sessionToken: null,
      otpChannel: null,
      otpDestination: null,
    };
  },

  getters: {
    isAuthenticated: (state) => !!state.token,
    requiresOtp: (state) => !!state.sessionToken && !state.token,
    rider: (state) => state.currentRider,
  },

  actions: {
    /**
     * Stage 1: Send credentials for login and get OTP
     */
    async loginStage1(
      email,
      password,
      appTypeCode = "rider_web",
      deviceInfo = {},
    ) {
      try {
        const res = await authService.loginStage1(
          email,
          password,
          appTypeCode,
          deviceInfo,
        );
        if (res?.data?.requires_otp) {
          this.sessionToken = res.data.session_token;
          this.otpChannel = res.data.otp_channel;
          this.otpDestination = res.data.otp_destination_masked;
          return {
            success: true,
            requiresOtp: true,
            channel: res.data.otp_channel,
            destination: res.data.otp_destination_masked,
            expiresIn: res.data.expires_in_seconds,
          };
        }

        return { success: false, error: "Unexpected response" };
      } catch (e) {
        throw this._extractError(e);
      }
    },

    /**
     * Stage 2: Verify OTP and get tokens
     */
    async loginStage2(otpCode) {
      if (!this.sessionToken) {
        throw new Error("No session token available. Please restart login.");
      }

      try {
        // Get device info for the request
        const deviceInfo = getWebDeviceInfo();

        const res = await authService.loginStage2(
          this.sessionToken,
          otpCode,
          deviceInfo,
        );
        if (res?.data) {
          const d = res.data;
          this.token = d.access;
          this.refresh = d.refresh;
          this.user = d.user;
          this.permissions = Array.isArray(d.permissions) ? d.permissions : [];
          this.sessionToken = null;
          this.otpChannel = null;
          this.otpDestination = null;

          localStorage.setItem("token", this.token);
          localStorage.setItem("refresh", this.refresh);
          localStorage.setItem("user", JSON.stringify(this.user));
          localStorage.setItem("permissions", JSON.stringify(this.permissions));

          // Load rider profile after successful login
          await this.loadRider();

          return { success: true };
        }

        return { success: false, error: "Unexpected response" };
      } catch (e) {
        throw this._extractError(e);
      }
    },

    /**
     * Load current rider profile
     */
    async loadRider() {
      if (!this.token) {
        console.warn("No token available, skipping rider profile load");
        return null;
      }

      try {
        console.log("[auth.loadRider] Starting rider profile load...");
        // Import riderService to fetch rider profile
        const { riderService } = await import("@/api/riders.service");

        // Fetch current rider using the new /riders/me/ endpoint
        // This returns the RiderProfile for the authenticated user
        console.log(
          "[auth.loadRider] Calling riderService.getCurrentRider()...",
        );
        const ridersResponse = await riderService.getCurrentRider();
        console.log(
          "[auth.loadRider] ✓ Raw API response from /riders/me/:",
          ridersResponse,
        );

        // Extract rider data from response
        // axios wraps response in a .data property
        const rider = ridersResponse?.data || ridersResponse;
        console.log("[auth.loadRider] ✓ Extracted rider data:", rider);
        console.log(
          "[auth.loadRider] ✓ Has rider_id?",
          rider?.rider_id,
          "Type:",
          typeof rider?.rider_id,
        );
        console.log(
          "[auth.loadRider] onboarding_completed:",
          rider?.onboarding_completed,
        );
        console.log(
          "[auth.loadRider] ready_for_activation:",
          rider?.ready_for_activation,
        );

        if (rider && rider.rider_id) {
          this.currentRider = rider;
          localStorage.setItem("currentRider", JSON.stringify(rider));
          console.log(
            "[auth.loadRider] ✓ Rider profile loaded:",
            rider.name,
            "ID:",
            rider.rider_id,
          );
          console.log(
            "[auth.loadRider] ✓ Profile now has onboarding_completed:",
            this.currentRider?.onboarding_completed,
          );
          return rider;
        } else {
          console.warn(
            "[auth.loadRider] ⚠ No rider profile found or missing rider_id",
            {
              rider,
              has_rider: !!rider,
              has_rider_id: !!rider?.rider_id,
            },
          );
          this.currentRider = null;
          localStorage.removeItem("currentRider");
          return null;
        }
      } catch (error) {
        console.error(
          "[auth.loadRider] Failed to load rider profile:",
          error.message,
        );
        console.error("[auth.loadRider] Error details:", error);
        this.currentRider = null;
        localStorage.removeItem("currentRider");
        return null;
      }
    },

    /**
     * Resend OTP code
     */
    async resendOtp() {
      if (!this.sessionToken) {
        throw new Error("No session token available.");
      }

      try {
        const res = await authService.resendOtp(this.sessionToken);

        if (res?.data) {
          this.sessionToken = res.data.session_token;
          this.otpChannel = res.data.otp_channel;
          this.otpDestination = res.data.otp_destination_masked;
          return {
            success: true,
            message: res.data.message,
            expiresIn: res.data.expires_in_seconds,
          };
        }

        return { success: false, error: "Failed to resend OTP" };
      } catch (e) {
        throw this._extractError(e);
      }
    },

    /**
     * Logout user
     */
    async logout() {
      try {
        if (this.refresh) {
          await authService.logout(this.refresh);
        }
      } catch (e) {
        // Logout API call failed but we still clear session
      } finally {
        this.clearSession();
      }
    },

    /**
     * Clear session data
     */
    clearSession() {
      this.user = null;
      this.token = null;
      this.refresh = null;
      this.permissions = [];
      this.currentRider = null;
      this.sessionToken = null;
      this.otpChannel = null;
      this.otpDestination = null;

      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
      localStorage.removeItem("user");
      localStorage.removeItem("permissions");
      localStorage.removeItem("currentRider");
    },

    /**
     * Refresh access token
     */
    async refreshToken() {
      if (!this.refresh) throw new Error("No refresh token");
      const res = await authService.refreshToken(this.refresh);
      this.token = res.data.access;
      localStorage.setItem("token", this.token);
      return this.token;
    },

    /**
     * Hydrate auth state from API
     */
    async hydrate() {
      if (!this.token) return;
      try {
        const res = await authService.getMe();
        const d = res?.data || {};
        if (d.user) this.user = d.user;
        if (Array.isArray(d.permissions)) this.permissions = d.permissions;
        localStorage.setItem("user", JSON.stringify(this.user));
        localStorage.setItem("permissions", JSON.stringify(this.permissions));

        // Also load rider profile data
        try {
          await this.loadRider();
        } catch (riderError) {
          console.warn(
            "⚠ Failed to load rider during hydrate:",
            riderError.message,
          );
          // Continue even if rider load fails - user can still access auth parts of the app
        }
      } catch (e) {
        throw e;
      }
    },

    /**
     * Check if user has permission
     */
    can(perm) {
      if (!perm) return true;
      return (
        this.permissions.includes(perm) || (this.user?.is_superuser ?? false)
      );
    },

    /**
     * Extract error message from response
     */
    _extractError(e) {
      const resp = e?.response;
      const d = resp?.data || {};
      const msg =
        d.error ||
        d.detail ||
        (Array.isArray(d.non_field_errors) && d.non_field_errors[0]) ||
        (typeof d === "object" &&
          Object.values(d).find((v) => Array.isArray(v) && v.length)?.[0]) ||
        "An error occurred";
      return new Error(msg);
    },
  },
});
