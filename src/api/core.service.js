/**
 * Core Settings API Service
 * Handles currency configuration data
 */

import api from "@/utils/api";

let currencyCache = null;

export const coreService = {
  /**
   * Get all available currencies from backend
   * GET /currencies/
   *
   * @returns {Promise<Array>} List of currencies with symbol and minor_unit
   */
  async getCurrencies() {
    if (currencyCache) {
      return currencyCache;
    }

    try {
      const response = await api.get("/currencies/", {
        params: { page_size: 100 },
      });

      const data = response.data.results || response.data;
      const currencies = Array.isArray(data) ? data : [];
      currencyCache = currencies;
      return currencies;
    } catch (error) {
      console.error("Error fetching currencies:", error);
      return [];
    }
  },

  /**
   * Get specific currency by code
   * @param {string} currencyCode - ISO 4217 currency code from backend
   * @returns {Promise<Object|null>} Currency object with symbol and minor_unit
   */
  async getCurrencyByCode(currencyCode) {
    try {
      const currencies = await this.getCurrencies();
      return currencies.find((c) => c.currency_code === currencyCode) || null;
    } catch (error) {
      console.error("Error getting currency by code:", error);
      return null;
    }
  },

  /**
   * Format currency value using Intl API
   * Uses the configured fallback currency only when backend data omits currency.
   *
   * @param {number} amount - Amount to format
   * @param {string|Object} currency - Currency code or currency object from backend
   * @returns {string} Formatted currency string
   */
  formatCurrencyValue(amount, currency) {
    if (amount === null || amount === undefined) {
      return "—";
    }

    // Extract currency code if object
    let currencyCode = currency;
    if (typeof currency === "object" && currency !== null) {
      currencyCode = currency.currency_code || currency.code;
    }

    if (!currencyCode) {
      return "--";
    }

    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currencyCode,
      }).format(amount);
    } catch (error) {
      // If Intl fails, return basic format
      return `${currencyCode} ${parseFloat(amount).toFixed(2)}`;
    }
  },

  /**
   * Get currency symbol from backend data
   * @param {string|Object} currency - Currency code or object from backend
   * @returns {string} Currency symbol
   */
  getCurrencySymbol(currency) {
    if (typeof currency === "object" && currency !== null) {
      return currency.symbol || currency.currency_code;
    }
    return currency;
  },

  /**
   * Clear currency cache (useful for manual refresh)
   */
  clearCache() {
    currencyCache = null;
  },
};

export default coreService;
