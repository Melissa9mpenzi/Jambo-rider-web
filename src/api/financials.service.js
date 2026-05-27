/**
 * Financials API Service Module
 * Handles all financial and wallet-related API calls for riders
 * Implements service-level caching to avoid refetching on navigation
 */

import api from "@/utils/api";
import { riderService } from "./riders.service";

// Service-level cache - persists across component navigation
let walletCache = null;
let earningsSummaryCache = null;
let payoutAccountsCache = null;
let transactionsCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const financialsService = {
  /**
   * Get rider's wallet information including balance, earnings totals
   * GET /rider-wallet/
   * Returns cached data if available and not expired
   *
   * @returns {Promise<Object>} Wallet data {wallet_id, balance, total_earned, total_paid_out, currency, is_frozen}
   */
  async getWallet() {
    try {
      // Return cached data if still valid
      if (walletCache && this._isCacheValid()) {
        return walletCache;
      }

      const response = await api.get("/rider-wallet/");
      console.log("📡 /rider-wallet/ API response:", response);

      // Extract data from Axios response
      let data = response.data;
      console.log("📡 /rider-wallet/ extracted data:", data);

      // Handle paginated response {count, next, previous, results: [...]}
      if (data && data.results && Array.isArray(data.results)) {
        console.log("📡 Paginated response detected, extracting results");
        data = data.results;
      }

      // Handle both single wallet and list response
      if (Array.isArray(data)) {
        walletCache = data[0] || null;
        console.log("📡 Array detected, taking first element:", walletCache);
      } else if (data && typeof data === "object") {
        // Check if wrapped in {message, data} format
        walletCache = data.data || data;
        console.log("📡 Object detected, using:", walletCache);
      } else {
        walletCache = data;
      }
      console.log("💾 Final cached wallet:", walletCache);
      cacheTimestamp = Date.now();
      return walletCache;
    } catch (error) {
      console.error("Error fetching wallet:", error);
      throw error;
    }
  },

  /**
   * Get rider's earnings summary
   * GET /rider-earnings/summary/?period=today|this_week|this_month|all
   * Returns cached data if available and not expired
   *
   * @param {string} [period='today'] - Time period for earnings
   * @returns {Promise<Object>} Earnings summary with breakdown
   */
  async getEarningsSummary(period = "today") {
    try {
      // Only use cache for 'all' period and if still valid
      if (period === "all" && earningsSummaryCache && this._isCacheValid()) {
        return earningsSummaryCache;
      }

      const response = await api.get("/rider-earnings/summary/", {
        params: { period },
      });

      if (period === "all") {
        earningsSummaryCache = response.data;
        cacheTimestamp = Date.now();
      }

      return response.data;
    } catch (error) {
      console.error("Error fetching earnings summary:", error);
      throw error;
    }
  },

  /**
   * Get rider's earnings list with pagination and filters
   * GET /rider-earnings/
   *
   * @param {Object} [params={}] - Query parameters
   * @param {number} [params.page=1] - Page number
   * @param {number} [params.page_size=20] - Items per page
   * @param {string} [params.status] - Filter by status
   * @param {string} [params.start_date] - Filter by start date
   * @param {string} [params.end_date] - Filter by end date
   * @returns {Promise<Object>} Paginated earnings list with summary
   */
  async getEarnings(params = {}) {
    try {
      const response = await api.get("/rider-earnings/", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching earnings:", error);
      throw error;
    }
  },

  /**
   * Get earnings by date range
   * GET /rider-earnings/by_date_range/?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
   *
   * @param {string} startDate - Start date (YYYY-MM-DD)
   * @param {string} endDate - End date (YYYY-MM-DD)
   * @returns {Promise<Object>} Earnings for date range
   */
  async getEarningsByDateRange(startDate, endDate) {
    try {
      const response = await api.get("/rider-earnings/by_date_range/", {
        params: { start_date: startDate, end_date: endDate },
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching earnings by date range:", error);
      throw error;
    }
  },

  /**
   * Get wallet transaction history
   * GET /rider-wallet/{wallet_id}/transactions/
   *
   * @param {number} walletId - Wallet ID
   * @param {Object} [params={}] - Query parameters for pagination/filtering
   * @returns {Promise<Object>} Transaction history
   */
  async getTransactionHistory(walletId, params = {}) {
    try {
      const response = await api.get(
        `/rider-wallet/${walletId}/transactions/`,
        {
          params,
        },
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching transaction history:", error);
      throw error;
    }
  },

  /**
   * Get payout accounts (from KYC)
   * GET /kyc/payout-accounts/?kyc_subject={kyc_subject_id}
   *
   * @param {number} kycSubjectId - KYC Subject ID
   * @returns {Promise<Object>} List of payout accounts
   */
  async getPayoutAccounts(kycSubjectId) {
    try {
      const response = await api.get(`/kyc/payout-accounts/`, {
        params: { kyc_subject: kycSubjectId },
      });
      return Array.isArray(response.data)
        ? response.data
        : response.data.results || [];
    } catch (error) {
      console.error("Error fetching payout accounts:", error);
      return [];
    }
  },

  /**
   * Create or update payout account
   * POST /kyc/payout-accounts/
   *
   * @param {number} kycSubjectId - KYC Subject ID
   * @param {Object} data - Payout account data
   * @returns {Promise<Object>} Created/updated payout account
   */
  async addPayoutAccount(kycSubjectId, data) {
    try {
      // Clean form data - remove empty strings and convert to null
      const cleanData = {};
      Object.keys(data).forEach((key) => {
        const value = data[key];
        // Convert empty strings to null or keep the value
        cleanData[key] = value === "" ? null : value;
      });

      const requestData = {
        ...cleanData,
        kyc_subject: kycSubjectId,
      };

      console.log("📤 addPayoutAccount - Sending data:", requestData);

      const response = await api.post(`/kyc/payout-accounts/`, requestData);

      console.log("📥 addPayoutAccount - Response:", response);

      // Backend returns {message, data} - extract data
      const result = response.data.data || response.data;

      console.log("✅ addPayoutAccount - Extracted result:", result);

      return result;
    } catch (error) {
      console.error("❌ addPayoutAccount - Error:", error);
      throw error;
    }
  },

  /**
   * Update payout account
   * PUT /kyc/payout-accounts/{id}/
   *
   * @param {number} payoutAccountId - Payout Account ID
   * @param {Object} data - Updated account data
   * @returns {Promise<Object>} Updated payout account
   */
  async updatePayoutAccount(payoutAccountId, data) {
    try {
      // Clean form data - remove empty strings and convert to null
      const cleanData = {};
      Object.keys(data).forEach((key) => {
        const value = data[key];
        // Keep kyc_subject and id fields as-is, clean others
        if (key === "kyc_subject" || key === "payout_account_id") {
          cleanData[key] = value;
        } else {
          cleanData[key] = value === "" ? null : value;
        }
      });

      console.log("📤 updatePayoutAccount - Sending data:", {
        payoutAccountId,
        cleanData,
      });

      const response = await api.put(
        `/kyc/payout-accounts/${payoutAccountId}/`,
        cleanData,
      );

      console.log("📥 updatePayoutAccount - Response:", response);

      // Backend returns {message, data} - extract data
      const result = response.data.data || response.data;

      console.log("✅ updatePayoutAccount - Extracted result:", result);

      return result;
    } catch (error) {
      console.error("❌ updatePayoutAccount - Error:", error);
      throw error;
    }
  },

  /**
   * Request payout from wallet
   * POST /payout-requests/
   *
   * @param {Object} data - Payout request data
   * @param {number} data.amount - Amount to request
   * @param {number} data.payout_account_id - Payout account ID
   * @returns {Promise<Object>} Created payout request
   */
  async requestPayout(data) {
    try {
      const response = await api.post("/payout-requests/", data);
      return response.data;
    } catch (error) {
      console.error("Error requesting payout:", error);
      throw error;
    }
  },

  /**
   * Get payout requests
   * GET /payout-requests/
   *
   * @param {Object} [params={}] - Query parameters
   * @returns {Promise<Object>} List of payout requests
   */
  async getPayoutRequests(params = {}) {
    try {
      const response = await api.get("/payout-requests/", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching payout requests:", error);
      throw error;
    }
  },

  /**
   * Get complete financial overview for dashboard
   * Combines wallet, earnings summary, and payout accounts
   *
   * @returns {Promise<Object>} Complete financial data
   */
  async getFinancialOverview() {
    try {
      console.log("🚀 getFinancialOverview called");

      // Get current rider first to get KYC subject ID
      const riderResponse = await riderService.getCurrentRider();
      // Extract actual profile data from Axios response
      const riderProfile = riderResponse.data || riderResponse;
      console.log("👤 Rider profile retrieved:", riderProfile);
      console.log("👤 KYC Subject ID:", riderProfile?.kyc_subject_id);

      // Get wallet and earnings in parallel
      const [wallet, earningsSummary] = await Promise.all([
        this.getWallet(),
        this.getEarningsSummary("all"),
      ]);

      console.log("💰 Wallet from service:", wallet);
      console.log("📊 Earnings summary from service:", earningsSummary);

      // Get payout accounts if KYC subject exists
      let payoutAccounts = [];
      if (riderProfile?.kyc_subject_id) {
        payoutAccounts = await this.getPayoutAccounts(
          riderProfile.kyc_subject_id,
        );
      }

      const result = {
        wallet,
        earningsSummary,
        payoutAccounts,
        riderProfile,
      };

      console.log("✨ Final overview result:", result);
      return result;
    } catch (error) {
      console.error("Error fetching financial overview:", error);
      throw error;
    }
  },

  /**
   * Calculate pending payout amount (balance available for withdrawal)
   * This is typically wallet.balance
   *
   * @param {Object} wallet - Wallet object
   * @returns {number} Pending payout amount
   */
  calculatePendingPayout(wallet) {
    if (!wallet) return 0;
    return parseFloat(wallet.balance) || 0;
  },

  /**
   * Check if cached data is still valid
   * @private
   * @returns {boolean} True if cache is still valid
   */
  _isCacheValid() {
    if (!cacheTimestamp) return false;
    return Date.now() - cacheTimestamp < CACHE_DURATION;
  },

  /**
   * Clear all cached financial data
   * Call this after successful payout or major account changes
   */
  clearCache() {
    walletCache = null;
    earningsSummaryCache = null;
    payoutAccountsCache = null;
    transactionsCache = null;
    cacheTimestamp = null;
  },

  /**
   * Refresh wallet data immediately (bypasses cache)
   */
  async refreshWallet() {
    walletCache = null;
    return this.getWallet();
  },

  /**
   * Refresh earnings data immediately (bypasses cache)
   */
  async refreshEarnings() {
    earningsSummaryCache = null;
    return this.getEarningsSummary("all");
  },
};

export default financialsService;
