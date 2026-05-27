import { defineStore } from "pinia";
import kycService from "@/api/kyc.service";

/**
 * KYC (Know Your Customer) Store - Manages verification requirements and uploads
 *
 * Provides centralized state management for KYC document requirements and fulfillment status.
 * Similar to merchant app's KYC module but tailored for rider document verification.
 *
 * Data managed:
 * - KYC requirements per vehicle/country
 * - Document upload status
 * - Verification status
 * - Required documents for each vehicle type
 */
export const useKycStore = defineStore("kyc", {
  state: () => ({
    // KYC requirements
    requirements: [],
    requirementsGroupedByCategory: {},

    // Uploaded documents
    uploadedDocuments: [],
    documentUploadProgress: {}, // Track upload progress by document type

    // Fulfillment status
    fulfillmentStatus: {
      overall: 0, // percentage 0-100
      byCategory: {}, // category -> percentage
    },

    // Current KYC subject
    kycSubjectId: null,
    kycSubject: null,

    // Document types available
    documentTypes: [],

    // Loading/error states
    loading: false,
    loadingRequirements: false,
    loadingDocuments: false,
    saving: false,
    error: null,
    errorRequirements: null,
    errorDocuments: null,

    // Cache timestamps
    cacheTimestamps: {
      requirements: null,
      documents: null,
      documentTypes: null,
    },
  }),

  getters: {
    /**
     * Check if KYC is fully completed
     */
    isKycComplete: (state) => state.fulfillmentStatus.overall === 100,

    /**
     * Get pending requirements (not yet fulfilled)
     */
    pendingRequirements: (state) => {
      return state.requirements.filter(
        (req) => !req.is_fulfilled && req.is_required,
      );
    },

    /**
     * Get fulfilled requirements
     */
    fulfilledRequirements: (state) => {
      return state.requirements.filter((req) => req.is_fulfilled);
    },

    /**
     * Get requirements by category
     */
    groupedByCategory: (state) => state.requirementsGroupedByCategory,

    /**
     * Get requirements for a specific category
     */
    requirementsByCategory: (state) => (category) => {
      return state.requirements.filter(
        (req) =>
          req.category === category || req.document_type?.category === category,
      );
    },

    /**
     * Check if any document is uploading
     */
    isUploading: (state) =>
      Object.values(state.documentUploadProgress).some((p) => p.loading),

    /**
     * Get percentage complete
     */
    percentageComplete: (state) => state.fulfillmentStatus.overall,

    /**
     * Get requirements status
     */
    requirementsStatus: (state) => {
      const total = state.requirements.length;
      const fulfilled = state.requirements.filter((r) => r.is_fulfilled).length;
      return {
        total,
        fulfilled,
        pending: total - fulfilled,
        percentage: total > 0 ? Math.round((fulfilled / total) * 100) : 0,
      };
    },
  },

  actions: {
    /**
     * Check if cache is still valid
     * @private
     */
    _isCacheValid(key, ttl = 10 * 60 * 1000) {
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
     * Set the current KYC subject (from auth store)
     */
    setKycSubject(subjectId, subjectData = null) {
      this.kycSubjectId = subjectId;
      this.kycSubject = subjectData;
    },

    /**
     * Fetch KYC requirements for a vehicle/country
     * Cached for 10 minutes (stable data)
     */
    async fetchRequirements(kycSubjectId = null) {
      const targetId = kycSubjectId || this.kycSubjectId;
      if (!targetId) {
        throw new Error("KYC Subject ID is required");
      }

      // Return cached data if still valid
      if (this._isCacheValid("requirements", 10 * 60 * 1000)) {
        return this.requirements;
      }

      this.loadingRequirements = true;
      this.errorRequirements = null;

      try {
        const response = await kycService.getSubjectRequirements(targetId);

        // Extract the requirements array from response
        // API returns: { requirements: [...], total_requirements: 3, fulfilled_count: 0, ... }
        const requirementsArray = Array.isArray(response)
          ? response
          : response?.requirements || [];

        this.requirements = requirementsArray;

        // Group by category
        const grouped = {};
        this.requirements.forEach((req) => {
          const category = req.category || "General";
          if (!grouped[category]) {
            grouped[category] = [];
          }
          grouped[category].push(req);
        });
        this.requirementsGroupedByCategory = grouped;

        // Calculate fulfillment status
        this._calculateFulfillmentStatus();

        this._updateCacheTimestamp("requirements");
        return this.requirements;
      } catch (err) {
        this.errorRequirements =
          err.response?.data?.message || "Failed to load KYC requirements";
        this.error = this.errorRequirements;
        throw err;
      } finally {
        this.loadingRequirements = false;
      }
    },

    /**
     * Fetch uploaded documents for KYC subject
     * Not cached - returns fresh data
     */
    async fetchDocuments(kycSubjectId = null) {
      const targetId = kycSubjectId || this.kycSubjectId;
      if (!targetId) {
        throw new Error("KYC Subject ID is required");
      }

      this.loadingDocuments = true;
      this.errorDocuments = null;

      try {
        // Assuming backend has endpoint to fetch uploaded documents
        const documents =
          (await kycService.getUploadedDocuments?.(targetId)) || [];
        this.uploadedDocuments = Array.isArray(documents) ? documents : [];

        // Update fulfillment status based on documents
        this._calculateFulfillmentStatus();

        this._updateCacheTimestamp("documents");
        return documents;
      } catch (err) {
        this.errorDocuments =
          err.response?.data?.message || "Failed to load documents";
        this.error = this.errorDocuments;
        throw err;
      } finally {
        this.loadingDocuments = false;
      }
    },

    /**
     * Upload a document
     */
    async uploadDocument(kycSubjectId, documentData) {
      const docType =
        documentData.doc_type_code ||
        documentData.document_type ||
        documentData.requirement_id;

      // Set uploading state
      this.documentUploadProgress[docType] = {
        loading: true,
        progress: 0,
      };
      this.saving = true;
      this.error = null;

      try {
        const uploaded = await kycService.uploadDocument({
          kyc_subject_id: kycSubjectId || this.kycSubjectId,
          ...documentData,
        });

        // Add to uploaded documents
        this.uploadedDocuments.push(uploaded);

        // Update requirement status
        const requirement = this.requirements.find((r) => {
          const requirementCode = r.doc_type?.code || r.document_type?.code;
          const requirementId = r.requirement_id || r.id;
          return (
            !r.is_fulfilled &&
            (requirementCode === documentData.doc_type_code ||
              requirementId === documentData.requirement_id)
          );
        });
        if (requirement) {
          requirement.is_fulfilled = true;
        }

        // Recalculate fulfillment
        this._calculateFulfillmentStatus();

        // Invalidate requirements cache
        this.cacheTimestamps.requirements = null;

        return uploaded;
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to upload document";
        throw err;
      } finally {
        this.documentUploadProgress[docType] = {
          loading: false,
          progress: 0,
        };
        this.saving = false;
      }
    },

    /**
     * Calculate fulfillment status
     * @private
     */
    _calculateFulfillmentStatus() {
      if (this.requirements.length === 0) {
        this.fulfillmentStatus.overall = 0;
        return;
      }

      const fulfilled = this.requirements.filter((r) => r.is_fulfilled).length;
      const total = this.requirements.length;
      this.fulfillmentStatus.overall = Math.round((fulfilled / total) * 100);

      // Calculate by category
      const byCategory = {};
      Object.entries(this.requirementsGroupedByCategory).forEach(
        ([category, reqs]) => {
          const catFulfilled = reqs.filter((r) => r.is_fulfilled).length;
          byCategory[category] = Math.round((catFulfilled / reqs.length) * 100);
        },
      );
      this.fulfillmentStatus.byCategory = byCategory;
    },

    /**
     * Fetch document types available
     * Cached for 1 hour (static data)
     */
    async fetchDocumentTypes() {
      if (this._isCacheValid("documentTypes", 60 * 60 * 1000)) {
        return this.documentTypes;
      }

      try {
        const types = (await kycService.getDocumentTypes?.()) || [];
        this.documentTypes = Array.isArray(types) ? types : [];
        this._updateCacheTimestamp("documentTypes");
        return types;
      } catch (err) {
        console.error("Failed to fetch document types:", err);
        return [];
      }
    },

    /**
     * Refresh all KYC data (bypasses cache)
     */
    async refreshAll() {
      Object.keys(this.cacheTimestamps).forEach((key) => {
        this.cacheTimestamps[key] = null;
      });

      return Promise.all([this.fetchRequirements(), this.fetchDocuments()]);
    },

    /**
     * Clear all KYC data (on logout)
     */
    clearAll() {
      this.requirements = [];
      this.requirementsGroupedByCategory = {};
      this.uploadedDocuments = [];
      this.fulfillmentStatus = {
        overall: 0,
        byCategory: {},
      };
      this.kycSubjectId = null;
      this.kycSubject = null;
      this.error = null;
      this.cacheTimestamps = {
        requirements: null,
        documents: null,
        documentTypes: null,
      };
    },
  },
});
