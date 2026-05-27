import { defineStore } from "pinia";

/**
 * UI Store - Manages global UI state like toasts, modals, etc.
 * Provides centralized state management for user feedback mechanisms
 */
export const useUiStore = defineStore("ui", {
  state: () => ({
    toasts: [],
    _lastToastAtByMessage: {},
  }),

  actions: {
    /**
     * Add a toast notification
     * @param {Object} params - Toast parameters
     * @param {string} params.type - 'success', 'error', 'warning', 'info' (default: 'info')
     * @param {string} params.message - Toast message content
     * @param {number} params.timeout - Auto-hide timeout in ms (default: 10000, 0 = manual only)
     * @param {number} params.dedupeWindowMs - Don't show duplicate within this ms window (default: 500ms for same message, set to -1 to disable)
     * @param {string} params.dedupeKey - Custom dedupe key (if different from message). Set to false to force show
     * @returns {number} Toast ID for manual removal
     *
     * @example
     * // Success toast that auto-hides after 5 seconds
     * ui.addToast({ type: 'success', message: 'Account created!', timeout: 5000 })
     *
     * // Error toast with no auto-hide
     * ui.addToast({ type: 'error', message: 'Failed to save', timeout: 0 })
     *
     * // Force show (skip dedup)
     * ui.addToast({ type: 'info', message: 'Important!', dedupeWindowMs: -1 })
     */
    addToast({
      type = "info",
      message = "",
      timeout = 10000,
      dedupeWindowMs = 500,
      dedupeKey = null,
    }) {
      // Skip deduplication if explicitly disabled
      if (dedupeKey === false || dedupeWindowMs < 0) {
        // Force show - no deduplication
      } else {
        const now = Date.now();
        const key = dedupeKey !== null ? dedupeKey : message;
        const lastAt = this._lastToastAtByMessage[key];

        // Prevent duplicate toasts within dedupeWindowMs
        if (key && lastAt && now - lastAt < dedupeWindowMs) {
          console.log(
            `[Toast] Deduplicated: "${message}" (${dedupeWindowMs}ms window)`,
          );
          return;
        }

        this._lastToastAtByMessage[key] = Date.now();
      }

      const id = Date.now() + Math.random();
      this.toasts.push({ id, type, message });
      console.log(`[Toast] Added: [${type.toUpperCase()}] ${message}`);

      // Auto-remove toast if timeout specified
      if (timeout > 0) {
        setTimeout(() => this.removeToast(id), timeout);
      }

      return id;
    },

    /**
     * Remove a specific toast by ID
     * @param {number} id - Toast ID returned from addToast()
     */
    removeToast(id) {
      this.toasts = this.toasts.filter((t) => t.id !== id);
    },

    /**
     * Clear all toasts
     */
    clearAllToasts() {
      this.toasts = [];
      this._lastToastAtByMessage = {};
    },
  },
});
