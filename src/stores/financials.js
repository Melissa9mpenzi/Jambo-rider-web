import { defineStore } from "pinia";
import financialsService from "@/api/financials.service";
import coreService from "@/api/core.service";

/**
 * Financial Data Store - Manages wallet, earnings, payouts, transactions
 *
 * Provides centralized state management for all financial data.
 * Implements TTL-based caching similar to merchant app patterns.
 *
 * Data managed:
 * - wallet (balance, is_frozen, currency)
 * - earnings summary (by period)
 * - transaction history
 * - payout accounts
 * - payout requests
 */
export const useFinancialsStore = defineStore("financials", {
  state: () => ({
    // Wallet data
    wallet: null,

    // Earnings data
    earnings: {
      all: null,
      today: null,
      this_week: null,
      this_month: null,
    },

    // Transactions
    transactions: [],
    transactionsPagination: {
      page: 1,
      page_size: 10,
      total: 0,
    },

    // Payout accounts
    payoutAccounts: [],

    // Payout requests
    payoutRequests: [],

    // Currency data
    currencyData: null,

    // Rider profile context (from parent store)
    riderProfile: null,

    // Loading/error states
    loading: false,
    loadingWallet: false,
    loadingEarnings: false,
    loadingTransactions: false,
    loadingPayouts: false,
    error: null,
    errorWallet: null,
    errorEarnings: null,
    errorTransactions: null,
    errorPayouts: null,

    // Cache timestamps for TTL management
    cacheTimestamps: {
      wallet: null,
      earnings: null,
      transactions: null,
      payoutAccounts: null,
    },
  }),

  getters: {
    /**
     * Check if any data is loading
     */
    isLoading: (state) =>
      state.loading ||
      state.loadingWallet ||
      state.loadingEarnings ||
      state.loadingTransactions ||
      state.loadingPayouts,

    /**
     * Get formatted wallet balance
     */
    formattedBalance: (state) => {
      if (!state.wallet) return "—";
      const amount = parseFloat(state.wallet.balance) || 0;
      return coreService.formatCurrencyValue(
        amount,
        state.wallet.currency,
      );
    },

    /**
     * Get total earned (lifetime)
     */
    totalEarned: (state) => {
      if (!state.wallet) return 0;
      return parseFloat(state.wallet.total_earned) || 0;
    },

    /**
     * Get formatted total earned
     */
    formattedTotalEarned: (state) => {
      if (!state.wallet) return "—";
      const amount = state.totalEarned;
      return coreService.formatCurrencyValue(
        amount,
        state.wallet.currency,
      );
    },

    /**
     * Get total paid out
     */
    totalPaidOut: (state) => {
      if (!state.wallet) return 0;
      return parseFloat(state.wallet.total_paid_out) || 0;
    },

    /**
     * Get formatted total paid out
     */
    formattedTotalPaidOut: (state) => {
      if (!state.wallet) return "—";
      const amount = state.totalPaidOut;
      return coreService.formatCurrencyValue(
        amount,
        state.wallet.currency,
      );
    },

    /**
     * Pending payout (available balance)
     */
    pendingPayout: (state) => {
      if (!state.wallet) return 0;
      return parseFloat(state.wallet.balance) || 0;
    },

    /**
     * Is wallet frozen
     */
    isWalletFrozen: (state) => state.wallet?.is_frozen || false,

    /**
     * Get payout accounts grouped by status
     */
    payoutAccountsByStatus: (state) => {
      const grouped = {
        verified: [],
        pending: [],
        rejected: [],
      };

      state.payoutAccounts.forEach((account) => {
        const status = account.verification_status || "pending";
        if (grouped[status]) {
          grouped[status].push(account);
        }
      });

      return grouped;
    },

    /**
     * Get verified payout accounts (ready to use)
     */
    verifiedPayoutAccounts: (state) => {
      return state.payoutAccounts.filter(
        (a) => a.verification_status === "verified",
      );
    },

    /**
     * Get earnings for specific period with formatting
     */
    earningsByPeriod:
      (state) =>
      (period = "today") => {
        const data = state.earnings[period];
        if (!data) return null;

        return {
          ...data,
          formatted: coreService.formatCurrencyValue(
            data.total || 0,
            state.wallet?.currency,
          ),
        };
      },

    /**
     * Get formatted transactions with currency
     */
    formattedTransactions: (state) => {
      return state.transactions.map((txn) => ({
        ...txn,
        formatted_amount: coreService.formatCurrencyValue(
          txn.amount,
          state.wallet?.currency,
        ),
      }));
    },
  },

  actions: {
    /**
     * Check if cache is still valid (TTL-based)
     * @private
     */
    _isCacheValid(key, ttl = 5 * 60 * 1000) {
      const timestamp = this.cacheTimestamps[key];
      if (!timestamp) return false;
      return Date.now() - timestamp < ttl;
    },

    /**
     * Update cache timestamp
     * @private
     */
    _updateCacheTimestamp(key) {
      this.cacheTimestamps[key] = Date.now();
    },

    /**
     * Fetch wallet information
     * Cached for 2 minutes
     */
    async fetchWallet() {
      // Return cached data if still valid
      if (this._isCacheValid("wallet", 2 * 60 * 1000)) {
        return this.wallet;
      }

      this.loadingWallet = true;
      this.errorWallet = null;

      try {
        const wallet = await financialsService.getWallet();
        this.wallet = wallet;
        this._updateCacheTimestamp("wallet");

        // Also fetch currency data
        if (wallet?.currency) {
          try {
            this.currencyData = await coreService.getCurrencyByCode(
              wallet.currency,
            );
          } catch (err) {
            console.warn("Could not fetch currency data:", err);
          }
        }

        return wallet;
      } catch (err) {
        this.errorWallet =
          err.response?.data?.message || "Failed to load wallet";
        this.error = this.errorWallet;
        throw err;
      } finally {
        this.loadingWallet = false;
      }
    },

    /**
     * Fetch earnings summary for a period
     * Cached for 5 minutes
     */
    async fetchEarnings(period = "today") {
      // Return cached data if still valid
      if (
        this.earnings[period] &&
        this._isCacheValid("earnings", 5 * 60 * 1000)
      ) {
        return this.earnings[period];
      }

      this.loadingEarnings = true;
      this.errorEarnings = null;

      try {
        const earnings = await financialsService.getEarningsSummary(period);
        this.earnings[period] = earnings;

        // Cache the timestamp even though we store per-period
        // to avoid fetching for all periods too frequently
        if (period === "today" || period === "all") {
          this._updateCacheTimestamp("earnings");
        }

        return earnings;
      } catch (err) {
        this.errorEarnings =
          err.response?.data?.message || "Failed to load earnings";
        this.error = this.errorEarnings;
        throw err;
      } finally {
        this.loadingEarnings = false;
      }
    },

    /**
     * Fetch transaction history with pagination
     * Not cached - returns fresh data
     */
    async fetchTransactions(walletId, page = 1, pageSize = 10) {
      this.loadingTransactions = true;
      this.errorTransactions = null;

      try {
        const response = await financialsService.getTransactionHistory(
          walletId,
          {
            page,
            page_size: pageSize,
          },
        );

        // Handle paginated response
        if (response.results) {
          this.transactions = response.results;
          this.transactionsPagination = {
            page,
            page_size: pageSize,
            total: response.count || 0,
          };
        } else if (Array.isArray(response)) {
          this.transactions = response;
        }

        return response;
      } catch (err) {
        this.errorTransactions =
          err.response?.data?.message || "Failed to load transactions";
        this.error = this.errorTransactions;
        throw err;
      } finally {
        this.loadingTransactions = false;
      }
    },

    /**
     * Fetch payout accounts
     * Cached for 10 minutes (stable data)
     */
    async fetchPayoutAccounts(kycSubjectId) {
      // Return cached data if still valid
      if (this._isCacheValid("payoutAccounts", 10 * 60 * 1000)) {
        return this.payoutAccounts;
      }

      this.loadingPayouts = true;
      this.errorPayouts = null;

      try {
        const accounts =
          await financialsService.getPayoutAccounts(kycSubjectId);
        this.payoutAccounts = accounts;
        this._updateCacheTimestamp("payoutAccounts");

        return accounts;
      } catch (err) {
        this.errorPayouts =
          err.response?.data?.message || "Failed to load payout accounts";
        this.error = this.errorPayouts;
        throw err;
      } finally {
        this.loadingPayouts = false;
      }
    },

    /**
     * Add new payout account
     */
    async addPayoutAccount(kycSubjectId, accountData) {
      try {
        console.log("🏦 Store: addPayoutAccount - Starting with:", {
          kycSubjectId,
          accountData,
        });

        const newAccount = await financialsService.addPayoutAccount(
          kycSubjectId,
          accountData,
        );

        console.log(
          "🏦 Store: addPayoutAccount - Received from service:",
          newAccount,
        );

        // Add to local state
        this.payoutAccounts.push(newAccount);

        console.log(
          "🏦 Store: addPayoutAccount - Updated payoutAccounts:",
          this.payoutAccounts,
        );

        // Invalidate cache
        this.cacheTimestamps.payoutAccounts = null;

        return newAccount;
      } catch (err) {
        console.error("❌ Store: addPayoutAccount - Error:", err);
        this.error =
          err.response?.data?.message || "Failed to add payout account";
        throw err;
      }
    },

    /**
     * Update existing payout account
     */
    async updatePayoutAccount(payoutAccountId, accountData) {
      try {
        const updated = await financialsService.updatePayoutAccount(
          payoutAccountId,
          accountData,
        );

        // Update in local state - use payout_account_id as the key
        const index = this.payoutAccounts.findIndex(
          (a) =>
            a.payout_account_id === payoutAccountId || a.id === payoutAccountId,
        );
        if (index !== -1) {
          this.payoutAccounts[index] = updated;
          console.log(
            "✅ Store: updatePayoutAccount - Updated local state at index:",
            index,
          );
        } else {
          console.warn(
            "⚠️ Store: updatePayoutAccount - Account not found in local state",
            payoutAccountId,
          );
        }

        // Invalidate cache to force refresh on next fetch
        this.cacheTimestamps.payoutAccounts = null;

        return updated;
      } catch (err) {
        this.error =
          err.response?.data?.message || "Failed to update payout account";
        throw err;
      }
    },

    /**
     * Fetch payout requests history
     */
    async fetchPayoutRequests(params = {}) {
      this.loadingPayouts = true;
      this.errorPayouts = null;

      try {
        const response = await financialsService.getPayoutRequests(params);
        const results = Array.isArray(response)
          ? response
          : response.results || [];
        this.payoutRequests = results;
        return results;
      } catch (err) {
        this.errorPayouts =
          err.response?.data?.message || "Failed to load payout history";
        this.error = this.errorPayouts;
        throw err;
      } finally {
        this.loadingPayouts = false;
      }
    },

    /**
     * Request payout from wallet
     */
    async requestPayout(payoutData) {
      try {
        const request = await financialsService.requestPayout(payoutData);

        // Invalidate wallet and payout cache after successful request
        this.cacheTimestamps.wallet = null;
        this.cacheTimestamps.payoutAccounts = null;

        return request;
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to request payout";
        throw err;
      }
    },

    /**
     * Fetch complete financial overview (wallet + earnings + payouts)
     * Uses service's getFinancialOverview which manages its own cache
     */
    async fetchFinancialOverview() {
      this.loading = true;
      this.error = null;

      try {
        const overview = await financialsService.getFinancialOverview();

        this.wallet = overview.wallet;
        this.earnings.all = overview.earningsSummary;
        this.payoutAccounts = overview.payoutAccounts || [];
        this.riderProfile = overview.riderProfile;

        // Fetch currency if available
        if (this.wallet?.currency) {
          try {
            this.currencyData = await coreService.getCurrencyByCode(
              this.wallet.currency,
            );
          } catch (err) {
            console.warn("Could not fetch currency data:", err);
          }
        }

        // Update all cache timestamps
        this._updateCacheTimestamp("wallet");
        this._updateCacheTimestamp("earnings");
        this._updateCacheTimestamp("payoutAccounts");

        return overview;
      } catch (err) {
        this.error =
          err.response?.data?.message || "Failed to load financial data";
        throw err;
      } finally {
        this.loading = false;
      }
    },

    /**
     * Refresh all financial data (bypasses cache)
     */
    async refreshAll() {
      // Clear all cache timestamps
      Object.keys(this.cacheTimestamps).forEach((key) => {
        this.cacheTimestamps[key] = null;
      });

      // Clear service-level cache
      financialsService.clearCache();

      return this.fetchFinancialOverview();
    },

    /**
     * Refresh wallet only
     */
    async refreshWallet() {
      this.cacheTimestamps.wallet = null;
      financialsService.clearCache();
      return this.fetchWallet();
    },

    /**
     * Clear all financial data (on logout)
     */
    clearAll() {
      this.wallet = null;
      this.earnings = {
        all: null,
        today: null,
        this_week: null,
        this_month: null,
      };
      this.transactions = [];
      this.payoutAccounts = [];
      this.payoutRequests = [];
      this.currencyData = null;
      this.riderProfile = null;
      this.error = null;
      this.cacheTimestamps = {
        wallet: null,
        earnings: null,
        transactions: null,
        payoutAccounts: null,
      };
    },
  },
});
