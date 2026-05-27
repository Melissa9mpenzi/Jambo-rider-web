import { defineStore } from "pinia";
import { riderService } from "@/api/riders.service";

/**
 * Deliveries Store - Manages active and completed deliveries
 *
 * Provides centralized state management for rider deliveries.
 * Tracks delivery status, earnings per delivery, and metrics.
 *
 * Data managed:
 * - Active deliveries (in progress)
 * - Completed deliveries (historical)
 * - Delivery status updates
 * - Delivery earnings
 */
export const useDeliveriesStore = defineStore("deliveries", {
  state: () => ({
    // Active deliveries
    activeDeliveries: [],

    // Completed deliveries (paginated)
    completedDeliveries: [],
    completedPagination: {
      page: 1,
      page_size: 20,
      total: 0,
    },

    // Selected delivery for detail view
    selectedDelivery: null,

    // Delivery filters
    filters: {
      status: null, // 'active', 'completed', 'cancelled'
      dateFrom: null,
      dateTo: null,
      sortBy: "created", // 'created', 'earnings', 'distance'
    },

    // Loading/error states
    loading: false,
    loadingActive: false,
    loadingCompleted: false,
    loadingDetail: false,
    error: null,
    errorActive: null,
    errorCompleted: null,

    // Cache timestamps
    cacheTimestamps: {
      active: null,
      completed: null,
    },

    // Real-time update flag
    lastUpdate: null,
  }),

  getters: {
    /**
     * Check if any deliveries are loading
     */
    isLoading: (state) =>
      state.loading ||
      state.loadingActive ||
      state.loadingCompleted ||
      state.loadingDetail,

    /**
     * Get count of active deliveries
     */
    activeDeliveryCount: (state) => state.activeDeliveries.length,

    /**
     * Get total earnings from active deliveries
     */
    activeDeliveriesEarnings: (state) => {
      return state.activeDeliveries.reduce((sum, delivery) => {
        return sum + (parseFloat(delivery.earnings) || 0);
      }, 0);
    },

    /**
     * Get average rating from completed deliveries
     */
    averageRating: (state) => {
      if (state.completedDeliveries.length === 0) return 0;

      const totalRating = state.completedDeliveries.reduce((sum, delivery) => {
        return sum + (parseFloat(delivery.rating) || 0);
      }, 0);

      return (totalRating / state.completedDeliveries.length).toFixed(2);
    },

    /**
     * Get total earnings from completed deliveries
     */
    completedDeliveriesEarnings: (state) => {
      return state.completedDeliveries.reduce((sum, delivery) => {
        return sum + (parseFloat(delivery.earnings) || 0);
      }, 0);
    },

    /**
     * Get delivery statistics
     */
    deliveryStats: (state) => {
      const total =
        state.completedDeliveries.length + state.activeDeliveries.length;
      const completed = state.completedDeliveries.length;
      const active = state.activeDeliveries.length;

      return {
        total,
        active,
        completed,
        successRate: total > 0 ? Math.round((completed / total) * 100) : 0,
        averageEarnings:
          total > 0
            ? (
                (state.activeDeliveriesEarnings +
                  state.completedDeliveriesEarnings) /
                total
              ).toFixed(2)
            : 0,
      };
    },

    /**
     * Get paginated completed deliveries data
     */
    paginationInfo: (state) => ({
      current: state.completedPagination.page,
      pageSize: state.completedPagination.page_size,
      total: state.completedPagination.total,
      totalPages: Math.ceil(
        state.completedPagination.total / state.completedPagination.page_size,
      ),
    }),
  },

  actions: {
    /**
     * Check if cache is still valid
     * @private
     */
    _isCacheValid(key, ttl = 2 * 60 * 1000) {
      // Active deliveries update more frequently (2 min TTL)
      // Completed deliveries can be cached longer
      const actualTtl = key === "active" ? 2 * 60 * 1000 : 10 * 60 * 1000;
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
     * Fetch active deliveries for rider
     * Cached for 2 minutes (frequent updates)
     */
    async fetchActiveDeliveries() {
      // Return cached data if still valid
      if (this._isCacheValid("active")) {
        return this.activeDeliveries;
      }

      this.loadingActive = true;
      this.errorActive = null;

      try {
        const response = (await riderService.getActiveDeliveries?.()) || [];
        const data = response?.data || response;
        const deliveries = data.deliveries || data.results || data;
        this.activeDeliveries = Array.isArray(deliveries) ? deliveries : [];

        this._updateCacheTimestamp("active");
        return deliveries;
      } catch (err) {
        this.errorActive =
          err.response?.data?.message || "Failed to load active deliveries";
        this.error = this.errorActive;
        throw err;
      } finally {
        this.loadingActive = false;
      }
    },

    /**
     * Fetch completed deliveries with pagination
     * Cached for 10 minutes (historical data)
     */
    async fetchCompletedDeliveries(page = 1, pageSize = 20, filters = {}) {
      // Return cached data if still valid and same page/filters
      if (
        this._isCacheValid("completed", 10 * 60 * 1000) &&
        page === this.completedPagination.page &&
        pageSize === this.completedPagination.page_size
      ) {
        return this.completedDeliveries;
      }

      this.loadingCompleted = true;
      this.errorCompleted = null;

      try {
        const params = {
          page,
          page_size: pageSize,
          status__code: "delivered",
          ...filters,
        };

        const response = (await riderService.getDeliveries?.(params)) || {
          results: [],
          count: 0,
        };
        const data = response?.data || response;

        // Handle paginated response
        if (data.results) {
          this.completedDeliveries = data.results;
          this.completedPagination = {
            page,
            page_size: pageSize,
            total: data.count || 0,
          };
        } else if (Array.isArray(data)) {
          this.completedDeliveries = data;
        }

        this._updateCacheTimestamp("completed");
        return this.completedDeliveries;
      } catch (err) {
        this.errorCompleted =
          err.response?.data?.message || "Failed to load completed deliveries";
        this.error = this.errorCompleted;
        throw err;
      } finally {
        this.loadingCompleted = false;
      }
    },

    /**
     * Fetch all deliveries (active + completed)
     */
    async fetchAllDeliveries() {
      this.loading = true;
      this.error = null;

      try {
        await Promise.all([
          this.fetchActiveDeliveries(),
          this.fetchCompletedDeliveries(1, 20),
        ]);
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to load deliveries";
        throw err;
      } finally {
        this.loading = false;
      }
    },

    /**
     * Get delivery detail
     */
    async getDeliveryDetail(deliveryId) {
      this.loadingDetail = true;

      try {
        const response = await riderService.getDeliveryDetails(deliveryId);
        const delivery = response?.data || response;
        this.selectedDelivery = delivery;
        return delivery;
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to load delivery";
        throw err;
      } finally {
        this.loadingDetail = false;
      }
    },

    /**
     * Update delivery status
     */
    async updateDeliveryStatus(deliveryId, nextAction) {
      try {
        const actionMap = {
          arrived_pickup: () => riderService.markArrivedAtPickup(deliveryId),
          picked_up: () => riderService.pickupOrder(deliveryId),
          in_transit: () => riderService.markInTransit(deliveryId),
          delivered: () => riderService.deliverOrder(deliveryId),
        };
        const request = actionMap[nextAction];
        if (!request) {
          throw new Error(`Unsupported delivery action: ${nextAction}`);
        }

        const response = await request();
        const updated = response?.data?.data || response?.data || response;

        // Update in active deliveries
        const activeIndex = this.activeDeliveries.findIndex(
          (d) => d.delivery_task_id === deliveryId,
        );
        if (activeIndex !== -1) {
          this.activeDeliveries[activeIndex] = updated;
        }

        // Invalidate caches
        this.cacheTimestamps.active = null;
        this.cacheTimestamps.completed = null;

        return updated;
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to update delivery";
        throw err;
      }
    },

    /**
     * Rate a delivery
     */
    async rateDelivery(deliveryId, rating, comments = "") {
      try {
        const updated = await riderService.rateDelivery?.(deliveryId, {
          rating,
          comments,
        });

        // Update in completed deliveries
        const completedIndex = this.completedDeliveries.findIndex(
          (d) => d.id === deliveryId,
        );
        if (completedIndex !== -1) {
          this.completedDeliveries[completedIndex] = updated;
        }

        // Invalidate cache
        this.cacheTimestamps.completed = null;

        return updated;
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to rate delivery";
        throw err;
      }
    },

    /**
     * Set filters for completed deliveries
     */
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters };

      // Invalidate completed cache to refetch with new filters
      this.cacheTimestamps.completed = null;
    },

    /**
     * Go to specific page of completed deliveries
     */
    async goToPage(page) {
      return this.fetchCompletedDeliveries(
        page,
        this.completedPagination.page_size,
      );
    },

    /**
     * Refresh active deliveries (bypass cache)
     */
    async refreshActive() {
      this.cacheTimestamps.active = null;
      return this.fetchActiveDeliveries();
    },

    /**
     * Refresh completed deliveries (bypass cache)
     */
    async refreshCompleted() {
      this.cacheTimestamps.completed = null;
      return this.fetchCompletedDeliveries(
        this.completedPagination.page,
        this.completedPagination.page_size,
      );
    },

    /**
     * Refresh all deliveries
     */
    async refreshAll() {
      this.cacheTimestamps.active = null;
      this.cacheTimestamps.completed = null;
      return this.fetchAllDeliveries();
    },

    /**
     * Clear all delivery data (on logout)
     */
    clearAll() {
      this.activeDeliveries = [];
      this.completedDeliveries = [];
      this.selectedDelivery = null;
      this.completedPagination = {
        page: 1,
        page_size: 20,
        total: 0,
      };
      this.error = null;
      this.cacheTimestamps = {
        active: null,
        completed: null,
      };
    },
  },
});
