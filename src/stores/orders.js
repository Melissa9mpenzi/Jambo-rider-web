import { defineStore } from "pinia";
import { riderService } from "@/api/riders.service";
import { useAuthStore } from "@/stores/auth";

/**
 * Orders Store - Manages available and accepted orders (broadcasts)
 *
 * Provides centralized state management for rider order broadcasts.
 * Tracks available orders that rider can accept/decline.
 *
 * Data managed:
 * - Available orders (broadcasts)
 * - Order acceptance/decline
 * - Order details
 */
export const useOrdersStore = defineStore("orders", {
  state: () => ({
    // Available orders (broadcasts)
    availableOrders: [],
    availableOrdersPagination: {
      page: 1,
      page_size: 20,
      total: 0,
    },

    // Accepted orders (order_assignments)
    acceptedOrders: [],
    acceptedOrdersPagination: {
      page: 1,
      page_size: 20,
      total: 0,
    },

    // Selected order for detail view
    selectedOrder: null,

    // Filters
    filters: {
      status: null, // 'available', 'accepted', 'all'
      maxDistance: null,
      minPayout: null,
    },

    // Loading/error states
    loading: false,
    loadingAvailable: false,
    loadingAccepted: false,
    loadingDetail: false,
    accepting: false,
    declining: false,
    error: null,
    errorAvailable: null,
    errorAccepted: null,

    // Cache timestamps
    cacheTimestamps: {
      available: null,
      accepted: null,
    },

    // Real-time update flag
    lastUpdate: null,
  }),

  getters: {
    /**
     * Check if any orders are loading
     */
    isLoading: (state) =>
      state.loading ||
      state.loadingAvailable ||
      state.loadingAccepted ||
      state.loadingDetail ||
      state.accepting ||
      state.declining,

    /**
     * Get count of available orders
     */
    availableOrderCount: (state) => state.availableOrders.length,

    /**
     * Get count of accepted orders
     */
    acceptedOrderCount: (state) => state.acceptedOrders.length,

    /**
     * Get total potential earnings from available orders
     */
    availableEarnings: (state) => {
      return state.availableOrders.reduce((sum, order) => {
        return sum + (parseFloat(order.estimated_amount) || 0);
      }, 0);
    },

    /**
     * Get paginated available orders data
     */
    availablePaginationInfo: (state) => ({
      current: state.availableOrdersPagination.page,
      pageSize: state.availableOrdersPagination.page_size,
      total: state.availableOrdersPagination.total,
      totalPages: Math.ceil(
        state.availableOrdersPagination.total /
          state.availableOrdersPagination.page_size,
      ),
    }),

    /**
     * Get paginated accepted orders data
     */
    acceptedPaginationInfo: (state) => ({
      current: state.acceptedOrdersPagination.page,
      pageSize: state.acceptedOrdersPagination.page_size,
      total: state.acceptedOrdersPagination.total,
      totalPages: Math.ceil(
        state.acceptedOrdersPagination.total /
          state.acceptedOrdersPagination.page_size,
      ),
    }),
  },

  actions: {
    /**
     * Check if cache is still valid
     * @private
     */
    _isCacheValid(key, ttl = 2 * 60 * 1000) {
      // Available orders update frequently (2 min TTL)
      // Accepted orders can be cached longer
      const actualTtl = key === "available" ? 2 * 60 * 1000 : 10 * 60 * 1000;
      const timestamp = this.cacheTimestamps[key];
      if (!timestamp) return false;
      return Date.now() - timestamp < actualTtl;
    },

    /**
     * Update cache timestamp
     * @private
     */
    _updateCacheTimestamp(key) {
      this.cacheTimestamps[key] = Date.now();
      this.lastUpdate = Date.now();
    },

    /**
     * Fetch available orders (broadcasts)
     * Cached for 2 minutes (frequent updates)
     */
    async fetchAvailableOrders(page = 1, pageSize = 20, filters = {}) {
      // Return cached data if still valid and same page/filters
      if (
        this._isCacheValid("available") &&
        page === this.availableOrdersPagination.page &&
        pageSize === this.availableOrdersPagination.page_size
      ) {
        return this.availableOrders;
      }

      this.loadingAvailable = true;
      this.errorAvailable = null;

      try {
        const params = {
          page,
          page_size: pageSize,
          status: "pending",
          ...filters,
        };

        const response = await riderService.getAvailableOrders(params);
        const data = response?.data || response;

        // Handle paginated response
        if (data.results) {
          this.availableOrders = data.results;
          this.availableOrdersPagination = {
            page,
            page_size: pageSize,
            total: data.count || 0,
          };
        } else if (Array.isArray(data)) {
          this.availableOrders = data;
        }

        this._updateCacheTimestamp("available");
        return this.availableOrders;
      } catch (err) {
        this.errorAvailable =
          err.response?.data?.message || "Failed to load available orders";
        this.error = this.errorAvailable;
        throw err;
      } finally {
        this.loadingAvailable = false;
      }
    },

    /**
     * Fetch accepted orders
     * Cached for 10 minutes (historical data)
     */
    async fetchAcceptedOrders(page = 1, pageSize = 20, filters = {}) {
      // Return cached data if still valid and same page/filters
      if (
        this._isCacheValid("accepted", 10 * 60 * 1000) &&
        page === this.acceptedOrdersPagination.page &&
        pageSize === this.acceptedOrdersPagination.page_size
      ) {
        return this.acceptedOrders;
      }

      this.loadingAccepted = true;
      this.errorAccepted = null;

      try {
        // Assuming backend has endpoint for accepted orders
        const params = {
          page,
          page_size: pageSize,
          status: "accepted",
          ...filters,
        };

        // Use getAvailableOrders with status filter or specific endpoint
        const response = await riderService.getAvailableOrders(params);
        const data = response?.data || response;

        // Handle paginated response
        if (data.results) {
          this.acceptedOrders = data.results;
          this.acceptedOrdersPagination = {
            page,
            page_size: pageSize,
            total: data.count || 0,
          };
        } else if (Array.isArray(data)) {
          this.acceptedOrders = data;
        }

        this._updateCacheTimestamp("accepted");
        return this.acceptedOrders;
      } catch (err) {
        this.errorAccepted =
          err.response?.data?.message || "Failed to load accepted orders";
        this.error = this.errorAccepted;
        throw err;
      } finally {
        this.loadingAccepted = false;
      }
    },

    /**
     * Get order detail
     */
    async getOrderDetail(orderId) {
      this.loadingDetail = true;

      try {
        // Assuming backend has endpoint to fetch order by ID
        const order = await riderService.getOrderDetail?.(orderId);
        this.selectedOrder = order;
        return order;
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to load order";
        throw err;
      } finally {
        this.loadingDetail = false;
      }
    },

    /**
     * Accept an order broadcast
     */
    async acceptOrder(broadcastId) {
      this.accepting = true;
      this.error = null;

      try {
        const auth = useAuthStore();
        const riderId = auth.rider?.rider_id;
        if (!riderId) {
          throw new Error("Rider profile is not loaded yet.");
        }
        const accepted = await riderService.acceptOrder(broadcastId, riderId);

        // Move from available to accepted
        const availableIndex = this.availableOrders.findIndex(
          (o) => o.broadcast_id === broadcastId,
        );
        if (availableIndex !== -1) {
          const order = this.availableOrders.splice(availableIndex, 1)[0];
          this.acceptedOrders.unshift(order);
        }

        // Invalidate caches
        this.cacheTimestamps.available = null;
        this.cacheTimestamps.accepted = null;

        return accepted;
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to accept order";
        throw err;
      } finally {
        this.accepting = false;
      }
    },

    /**
     * Decline an order broadcast
     */
    async declineOrder(broadcastId, reason = "") {
      this.declining = true;
      this.error = null;

      try {
        await riderService.declineOrder(broadcastId, { reason });

        // Remove from available
        const availableIndex = this.availableOrders.findIndex(
          (o) => o.id === broadcastId,
        );
        if (availableIndex !== -1) {
          this.availableOrders.splice(availableIndex, 1);
        }

        // Invalidate cache
        this.cacheTimestamps.available = null;

        return true;
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to decline order";
        throw err;
      } finally {
        this.declining = false;
      }
    },

    /**
     * Set filters for available orders
     */
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters };
      // Invalidate available cache to refetch with new filters
      this.cacheTimestamps.available = null;
    },

    /**
     * Go to specific page of available orders
     */
    async goToAvailablePage(page) {
      return this.fetchAvailableOrders(
        page,
        this.availableOrdersPagination.page_size,
      );
    },

    /**
     * Go to specific page of accepted orders
     */
    async goToAcceptedPage(page) {
      return this.fetchAcceptedOrders(
        page,
        this.acceptedOrdersPagination.page_size,
      );
    },

    /**
     * Refresh available orders (bypass cache)
     */
    async refreshAvailable() {
      this.cacheTimestamps.available = null;
      return this.fetchAvailableOrders(
        this.availableOrdersPagination.page,
        this.availableOrdersPagination.page_size,
      );
    },

    /**
     * Refresh accepted orders (bypass cache)
     */
    async refreshAccepted() {
      this.cacheTimestamps.accepted = null;
      return this.fetchAcceptedOrders(
        this.acceptedOrdersPagination.page,
        this.acceptedOrdersPagination.page_size,
      );
    },

    /**
     * Refresh all orders
     */
    async refreshAll() {
      this.cacheTimestamps.available = null;
      this.cacheTimestamps.accepted = null;
      return Promise.all([
        this.fetchAvailableOrders(1, this.availableOrdersPagination.page_size),
        this.fetchAcceptedOrders(1, this.acceptedOrdersPagination.page_size),
      ]);
    },

    /**
     * Clear all order data (on logout)
     */
    clearAll() {
      this.availableOrders = [];
      this.acceptedOrders = [];
      this.selectedOrder = null;
      this.availableOrdersPagination = {
        page: 1,
        page_size: 20,
        total: 0,
      };
      this.acceptedOrdersPagination = {
        page: 1,
        page_size: 20,
        total: 0,
      };
      this.error = null;
      this.cacheTimestamps = {
        available: null,
        accepted: null,
      };
    },
  },
});
