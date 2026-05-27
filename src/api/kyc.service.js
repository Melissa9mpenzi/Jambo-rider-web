/**
 * KYC Service - Handles all KYC and document requirement interactions
 * Provides methods to fetch required documents based on vehicle type and country
 */

import api, { publicApi } from "@/utils/api";

/**
 * Get required documents for rider registration based on vehicle type
 *
 * @param {string} vehicleType - Rider vehicle type: 'motorcycle', 'bicycle', or 'car'
 * @param {number|string} countryId - Country ID (numeric) or country code (string like 'UG', 'KE')
 * @returns {Promise<Object>} - Object containing requirements array and metadata
 *
 * @example
 * const docs = await kycService.getRequiredDocuments('motorcycle', 1)
 * const docs = await kycService.getRequiredDocuments('car', 'UG')
 */
async function getRequiredDocuments(vehicleType, countryId) {
  try {
    if (!vehicleType || !countryId) {
      return {
        requirements: [],
        total: 0,
        vehicle_type: vehicleType,
        country: countryId,
        error: "Missing required parameters",
      };
    }

    // Get generic requirements for rider with vehicle type and country filtering
    // Use publicApi for unauthenticated access during registration
    const response = await publicApi.get("/kyc/documents/requirements/", {
      params: {
        subject_type: "rider",
        country: countryId,
        vehicle_type: vehicleType,
      },
    });

    // Parse and structure the response
    return {
      requirements: response.data.requirements || [],
      total: response.data.total_requirements || 0,
      vehicle_type: vehicleType,
      country: countryId,
      subject_type: response.data.subject_type || "rider",
    };
  } catch (error) {
    return {
      requirements: [],
      total: 0,
      vehicle_type: vehicleType,
      country: countryId,
      error:
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch document requirements",
    };
  }
}

/**
 * Get document requirements for a specific KYC subject (with fulfillment status)
 * Used after registration to show what documents still need to be uploaded
 *
 * @param {number} kycSubjectId - KYC Subject ID
 * @returns {Promise<Object>} - Requirements with fulfillment status
 */
async function getSubjectRequirements(kycSubjectId) {
  try {
    if (!kycSubjectId) {
      throw new Error("KYC Subject ID is required");
    }

    const response = await api.get("/kyc/documents/requirements/", {
      params: {
        kyc_subject_id: kycSubjectId,
      },
    });

    return response.data;
  } catch (error) {
    throw error;
  }
}

/**
 * Get document types by category
 * Useful for displaying grouped documentation requirements
 *
 * @param {string} category - Category: 'personal', 'business', 'vehicle', 'license', 'permit', 'other'
 * @returns {Promise<Array>} - Array of document types in category
 */
async function getDocumentTypesByCategory(category) {
  try {
    const response = await api.get("/document-types/", {
      params: {
        category: category,
        page_size: 100,
      },
    });

    const types = response.data.results || response.data || [];
    return types;
  } catch (error) {
    return [];
  }
}

/**
 * Format document requirements for display
 * Converts API response into structured format for UI
 *
 * @param {Array} requirements - Raw requirements from API
 * @returns {Array} - Formatted requirements with grouped data
 */
function formatRequirements(requirements) {
  if (!Array.isArray(requirements)) {
    return [];
  }

  return requirements.map((req) => ({
    id: req.requirement_id,
    docType: {
      code: req.doc_type?.code || "",
      name: req.doc_type?.name || "",
      category: req.doc_type?.category || "other",
      requiresExpiry: req.doc_type?.requires_expiry || false,
    },
    isMandatory: req.is_mandatory !== false,
    instructions: req.instructions || "",
    exampleUrl: req.example_url || "",
    maxAgeDays: req.max_age_days || null,
    order: req.order || 0,
  }));
}

/**
 * Group requirements by category
 * Useful for displaying in accordion/tabs
 *
 * @param {Array} requirements - Formatted requirements
 * @returns {Object} - Requirements grouped by category
 */
function groupRequirementsByCategory(requirements) {
  const grouped = {};

  requirements.forEach((req) => {
    const category = req.docType.category || "other";
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(req);
  });

  return grouped;
}

/**
 * Get vehicle-specific document requirements description
 * Returns human-readable descriptions for different vehicle types
 *
 * @param {string} vehicleType - Vehicle type: 'motorcycle', 'bicycle', 'car'
 * @returns {Object} - Description and sample requirements for vehicle type
 */
function getVehicleTypeDescription(vehicleType) {
  const descriptions = {
    motorcycle: {
      label: "🏍️ Motorcycle / Boda Boda",
      description: "For motorcycle/boda boda deliveries",
      requiredDocTypes: [
        "National ID",
        "Driving License",
        "Vehicle Registration",
        "Insurance Certificate",
      ],
      icon: "bi bi-bicycle",
      helpText:
        "You'll need documents proving your identity and vehicle ownership/insurance",
    },
    bicycle: {
      label: "🚴 Bicycle",
      description: "For bicycle/pedal-powered deliveries",
      requiredDocTypes: ["National ID", "Proof of Address"],
      icon: "bi bi-bicycle",
      helpText: "Minimal documentation required for bicycle deliveries",
    },
    car: {
      label: "🚗 Car",
      description: "For car-based deliveries",
      requiredDocTypes: [
        "National ID",
        "Full Driving License",
        "Vehicle Registration",
        "Commercial Insurance",
        "Vehicle Inspection",
      ],
      icon: "bi bi-car-front",
      helpText:
        "Full documentation required including commercial insurance for car deliveries",
    },
  };

  return (
    descriptions[vehicleType] || {
      label: "❓ Unknown",
      description: "Unknown vehicle type",
      requiredDocTypes: [],
      icon: "bi bi-question-circle",
      helpText: "Please select a valid vehicle type",
    }
  );
}

/**
 * Validate if all mandatory documents are provided for a subject
 *
 * @param {Array} requirements - Requirements list
 * @param {Array} uploadedDocuments - Uploaded documents list
 * @returns {Object} - Validation result with missing documents
 */
function validateDocumentRequirements(requirements, uploadedDocuments) {
  const mandatory = requirements.filter((r) => r.is_mandatory);
  const uploadedCodes = new Set(uploadedDocuments.map((d) => d.doc_type?.code));

  const missing = mandatory.filter(
    (req) => !uploadedCodes.has(req.doc_type?.code),
  );

  return {
    isComplete: missing.length === 0,
    totalRequired: mandatory.length,
    totalUploaded: uploadedDocuments.length,
    missingDocuments: missing,
    missingCount: missing.length,
  };
}

/**
 * Upload a KYC document for a subject
 *
 * @param {number} kycSubjectId - KYC Subject ID
 * @param {string} docTypeCode - Document type code
 * @param {File} file - File object to upload
 * @param {string} docNumber - Optional document number
 * @param {string} issuerName - Optional issuing authority name
 * @param {string} issueDate - Optional issue date (YYYY-MM-DD)
 * @param {string} expiryDate - Optional expiry date (YYYY-MM-DD)
 * @returns {Promise<Object>} - Upload response
 */
async function uploadDocument({
  kyc_subject_id,
  doc_type_code,
  file,
  doc_number = "",
  issuer_name = "",
  issue_date = null,
  expiry_date = null,
}) {
  try {
    const formData = new FormData();
    formData.append("kyc_subject_id", kyc_subject_id);
    formData.append("doc_type_code", doc_type_code);
    formData.append("file", file);

    if (doc_number) formData.append("doc_number", doc_number);
    if (issuer_name) formData.append("issuer_name", issuer_name);
    if (issue_date) formData.append("issue_date", issue_date);
    if (expiry_date) formData.append("expiry_date", expiry_date);

    const response = await api.post("/kyc/documents/upload/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    throw error;
  }
}

export const kycService = {
  getRequiredDocuments,
  getSubjectRequirements,
  getDocumentTypesByCategory,
  formatRequirements,
  groupRequirementsByCategory,
  getVehicleTypeDescription,
  validateDocumentRequirements,
  uploadDocument,
};

export default kycService;
