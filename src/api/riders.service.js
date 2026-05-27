/**
 * Rider API Service Module
 * Handles all rider-related API calls
 */

import api from "@/utils/api";

export const riderService = {
  /**
   * Self-register as a rider
   * POST /riders/self-register/
   *
   * @param {Object} data - Registration data
   * @param {string} data.email - User email
   * @param {string} data.password - User password (min 8 chars)
   * @param {string} data.password_confirm - Password confirmation
   * @param {string} data.rider_name - Display name
   * @param {string} [data.first_name] - First name
   * @param {string} [data.last_name] - Last name
   * @param {string} [data.phone_number] - Phone number
   * @param {number} [data.country_id] - Country ID
   * @param {number} [data.state_id] - State ID
   * @param {number} [data.city_id] - City ID
   * @param {string} [data.city] - City name
   * @param {string} [data.street_address] - Street address
   * @param {string} [data.postal_code] - Postal code
   * @returns {Promise<Object>} Registration response with user, rider, kyc_subject
   */
  selfRegister(data) {
    return api.post("/riders/self-register/", data);
  },

  /**
   * Get current rider's profile
   * GET /riders/me/
   *
   * @returns {Promise<Object>} Current rider's profile with all details
   */
  getCurrentRider() {
    return api.get("/riders/me/");
  },

  /**
   * Get rider profile by ID
   * GET /riders/{id}/
   *
   * @param {number} riderId - Rider ID
   * @returns {Promise<Object>} Rider profile
   */
  getRiderProfile(riderId) {
    return api.get(`/riders/${riderId}/`);
  },

  /**
   * Update rider profile
   * PATCH /riders/{id}/
   *
   * @param {number} riderId - Rider ID
   * @param {Object} data - Profile data to update
   * @returns {Promise<Object>} Updated rider profile
   */
  updateRiderProfile(riderId, data) {
    return api.patch(`/riders/${riderId}/`, data);
  },

  /**
   * Update current rider's own profile
   * PATCH /riders/me/
   *
   * @param {Object} data - Profile data to update
   * @returns {Promise<Object>} Updated rider profile
   */
  updateCurrentRider(data) {
    return api.patch("/riders/me/", data);
  },

  /**
   * Update current rider's profile with avatar (multipart upload)
   * PATCH /riders/me/
   *
   * @param {FormData} formData - FormData with profile fields and avatar_upload file
   * @returns {Promise<Object>} Updated rider profile
   */
  updateCurrentRiderWithAvatar(formData) {
    // Don't manually set Content-Type - let Axios auto-detect with FormData
    // This ensures proper multipart/form-data encoding with boundary
    return api.patch("/riders/me/", formData);
  },

  /**
   * Get rider's vehicles
   * GET /riders/vehicles/ (user-filtered by auth)
   *
   * @returns {Promise<Object>} Paginated list of vehicles
   */
  getVehicles() {
    return api.get("/riders/vehicles/");
  },

  /**
   * Create a new vehicle for rider
   * POST /riders/vehicles/ (auto-assigned to current rider via auth)
   *
   * @param {Object} data - Vehicle data
   * @param {string} data.vehicle_type - Type: 'bodaboda', 'bicycle', 'car'
   * @param {string} data.plate_number - Vehicle registration number
   * @param {string} [data.make] - Vehicle make
   * @param {string} [data.model] - Vehicle model
   * @param {number} [data.year] - Vehicle year
   * @param {string} [data.color] - Vehicle color
   * @returns {Promise<Object>} Created vehicle
   */
  createVehicle(data) {
    return api.post("/riders/vehicles/", data);
  },

  /**
   * Update a vehicle
   * PATCH /riders/vehicles/{id}/
   *
   * @param {number} vehicleId - Vehicle ID
   * @param {Object} data - Vehicle data to update
   * @returns {Promise<Object>} Updated vehicle
   */
  updateVehicle(vehicleId, data) {
    return api.patch(`/riders/vehicles/${vehicleId}/`, data);
  },

  /**
   * Delete a vehicle
   * DELETE /riders/vehicles/{id}/
   *
   * @param {number} vehicleId - Vehicle ID
   * @returns {Promise<void>}
   */
  deleteVehicle(vehicleId) {
    return api.delete(`/riders/vehicles/${vehicleId}/`);
  },

  /**
   * Get rider's KYC documents
   * @param {number} [kycSubjectId] - KYC Subject ID
   * @returns {Promise<Object>} KYC documents and status
   */
  getKycDocuments(kycSubjectId = null) {
    if (!kycSubjectId) {
      return Promise.resolve({ documents: [], status: "pending" });
    }
    return api.get(`/kyc/subjects/${kycSubjectId}/`);
  },

  /**
   * Upload KYC document
   * POST /kyc/documents/upload/
   *
   * @param {Object} formData - FormData with document, kyc_subject_id, doc_type
   * @returns {Promise<Object>} Created document record
   */
  uploadKycDocument(formData) {
    return api.post("/kyc/documents/upload/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /**
   * Get KYC compliance status

   * @param {number} [kycSubjectId] - KYC Subject ID
   * @returns {Promise<Object>} KYC compliance status
   */
  getKycCompliance(kycSubjectId = null) {
    if (!kycSubjectId) {
      return Promise.resolve({ status: "pending" });
    }
    return api.get(`/kyc/subjects/${kycSubjectId}/`);
  },

  /**
   * Get rider's current location status
   * @returns {Promise<Object>} Current location and availability status
   */
  getLocationStatus() {
    return api.get("/riders/status/", { params: { limit: 1 } });
  },

  /**
   * Update rider location
   * POST /riders/status/batch_update_location/ (for single or multiple locations)
   *
   * @param {Object} data - Location data
   * @param {Array} data.locations - Array with location object: {latitude, longitude, timestamp?, accuracy?}
   * @param {boolean} [data.is_available] - Availability status
   * @param {number} [data.vehicle_id] - Vehicle ID being used
   * @returns {Promise<Object>} Updated status
   */
  updateLocation(data) {
    // Normalize single location to batch format
    if (data.latitude && data.longitude) {
      return api.post("/riders/status/batch_update_location/", {
        locations: [
          {
            latitude: data.latitude,
            longitude: data.longitude,
            timestamp: data.timestamp || new Date().toISOString(),
            accuracy: data.accuracy,
          },
        ],
        is_available: data.is_available,
        vehicle_id: data.vehicle_id,
      });
    }
    return api.post("/riders/status/batch_update_location/", data);
  },

  /**
   * Batch update locations (for offline tracking)
   * POST /riders/status/batch_update_location/
   *
   * @param {Object} data - Batch location data
   * @param {Array} data.locations - Array of location objects
   * @param {boolean} [data.is_available] - Availability status
   * @returns {Promise<Object>} Response with processed count
   */
  batchUpdateLocations(data) {
    return api.post("/riders/status/batch_update_location/", data);
  },

  /**
   * Get rider's available orders (broadcasts)
   * GET /order-broadcasts/ (filtered by rider)
   *
   * @param {Object} [params] - Query parameters
   * @returns {Promise<Object>} List of available orders
   */
  getAvailableOrders(params = {}) {
    return api.get("/order-broadcasts/", { params });
  },

  /**
   * Accept an order broadcast using the real rider action endpoint.
   * POST /riders/{riderId}/accept_broadcast/
   */
  acceptOrder(broadcastId, riderId) {
    return api.post(`/riders/${riderId}/accept_broadcast/`, {
      broadcast_id: broadcastId,
    });
  },

  /**
   * Decline an order broadcast
   * POST /order-broadcasts/{id}/decline/
   *
   * @param {number} broadcastId - Broadcast ID
   * @param {Object} [data] - Optional data (decline reason, etc.)
   * @returns {Promise<Object>} Response
   */
  declineOrder(broadcastId, data = {}) {
    return api.post(`/order-broadcasts/${broadcastId}/decline/`, data);
  },

  /**
   * Get rider's active deliveries from the authenticated delivery-task scope.
   * GET /delivery-tasks/?status__code__in=assigned,arrived_pickup,picked_up,in_transit
   */
  getActiveDeliveries(params = {}) {
    return api.get("/delivery-tasks/", {
      params: {
        status__code__in: "assigned,arrived_pickup,picked_up,in_transit",
        ...params,
      },
    });
  },

  /**
   * Get rider delivery tasks. The backend automatically limits riders to their own tasks.
   * GET /delivery-tasks/
   */
  getDeliveries(params = {}) {
    return api.get("/delivery-tasks/", { params });
  },

  /**
   * Get delivery task details
   * GET /delivery-tasks/{id}/
   *
   * @param {number} deliveryId - Delivery task ID
   * @returns {Promise<Object>} Delivery details
   */
  getDeliveryDetails(deliveryId) {
    return api.get(`/delivery-tasks/${deliveryId}/`);
  },

  /**
   * Pick up order
   * PUT /delivery-tasks/{id}/arrived_pickup/
   */
  markArrivedAtPickup(deliveryId) {
    return api.put(`/delivery-tasks/${deliveryId}/arrived_pickup/`);
  },

  /**
   * PUT /delivery-tasks/{id}/pickup/
   *
   * @param {number} deliveryId - Delivery task ID
   * @param {Object} [data] - Optional data (photos, confirmation, etc.)
   * @returns {Promise<Object>} Updated delivery
   */
  pickupOrder(deliveryId) {
    return api.put(`/delivery-tasks/${deliveryId}/pickup/`);
  },

  /**
   * PUT /delivery-tasks/{id}/in_transit/
   */
  markInTransit(deliveryId) {
    return api.put(`/delivery-tasks/${deliveryId}/in_transit/`);
  },

  /**
   * PUT /delivery-tasks/{id}/deliver/
   */
  deliverOrder(deliveryId) {
    return api.put(`/delivery-tasks/${deliveryId}/deliver/`);
  },

  /**
   * Get rider's earnings summary
   * GET /rider-earnings/ (user-filtered by auth)
   *
   * @param {Object} [params] - Query parameters (date filters, etc.)
   * @returns {Promise<Object>} Earnings data
   */
  getEarnings(params = {}) {
    return api.get("/rider-earnings/", { params });
  },

  /**
   * Get rider's wallet balance
   * GET /rider-wallet/ (user-filtered by auth)
   *
   * @returns {Promise<Object>} Wallet balance and recent transactions
   */
  getWallet() {
    return api.get("/rider-wallet/");
  },

  /**
   * Get wallet transaction history
   * GET /rider-wallet/?transaction_type=TRANSACTION (or use separate endpoint if available)
   *
   * @param {Object} [params] - Query parameters (pagination, filters)
   * @returns {Promise<Object>} Transaction history
   */
  getWalletTransactions(params = {}) {
    return api.get("/rider-wallet/", { params });
  },

  /**
   * Request payout
   * POST /payout-requests/ (user-filtered by auth)
   *
   * @param {Object} data - Payout request data
   * @param {number} data.amount - Amount to request
   * @param {number} data.payout_account_id - Account to payout to
   * @returns {Promise<Object>} Payout request details
   */
  requestPayout(data) {
    return api.post("/payout-requests/", data);
  },

  /**
   * Get rider's ratings
   * GET /rider-ratings/ (user-filtered by auth)
   *
   * @param {Object} [params] - Query parameters
   * @returns {Promise<Object>} Ratings and aggregates
   */
  getRatings(params = {}) {
    return api.get("/rider-ratings/", { params });
  },

  /**
   * Get rider's rating aggregate (summary)
   * GET /rider-rating-aggregates/ (user-filtered by auth)
   *
   * @returns {Promise<Object>} Rating summary with count and average
   */
  getRatingAggregate() {
    return api.get("/rider-rating-aggregates/");
  },

  /**
   * Get KYC status

   * @param {number} [kycSubjectId] - KYC Subject ID
   * @returns {Promise<Object>} KYC status with document counts
   */
  getKycStatus(kycSubjectId = null) {
    if (!kycSubjectId) {
      return Promise.resolve({ status: "pending", documents: [] });
    }
    return api.get(`/kyc/subjects/${kycSubjectId}/`);
  },

  /**
   * Mark training as complete
   * POST /riders/{id}/complete-training/
   *
   * @param {number} riderId - Rider ID
   * @returns {Promise<Object>} Updated rider profile with onboarding_completed status
   */
  completeTraining(riderId) {
    console.log("[riderService.completeTraining] Starting API call...");
    console.log("[riderService.completeTraining] Rider ID:", riderId);
    console.log(
      "[riderService.completeTraining] URL: /riders/" +
        riderId +
        "/complete-training/",
    );

    return api
      .post(`/riders/${riderId}/complete-training/`)
      .then((response) => {
        console.log("[riderService.completeTraining] ✅ API call successful");
        console.log(
          "[riderService.completeTraining] Response status:",
          response.status,
        );
        console.log(
          "[riderService.completeTraining] Response data:",
          response.data,
        );
        return response;
      })
      .catch((error) => {
        console.error("[riderService.completeTraining] ❌ API call failed");
        console.error(
          "[riderService.completeTraining] Error status:",
          error.response?.status,
        );
        console.error(
          "[riderService.completeTraining] Error data:",
          error.response?.data,
        );
        console.error(
          "[riderService.completeTraining] Error message:",
          error.message,
        );
        throw error;
      });
  },
};

export default riderService;
