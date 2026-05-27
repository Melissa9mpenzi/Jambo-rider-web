/**
 * Rider Stage Calculator
 * Determines the current stage of a rider based on backend data
 *
 * PROGRESS FLOW (3 Steps):
 * 1. KYC_VERIFICATION - Email verify + KYC docs + Payout + Vehicle registration
 *    (Internal sub-states: pending submission → under admin review)
 * 2. ONBOARDING - KYC approved, complete onboarding (questions, videos, etc.)
 * 3. ACTIVE - Fully onboarded and ready to accept orders
 *
 * End State (not in progress):
 * - SUSPENDED - Account suspended (can occur at any stage)
 */

export const RIDER_STAGES = {
  KYC_VERIFICATION: "kyc_verification",
  ONBOARDING: "onboarding",
  ACTIVE: "active",
  SUSPENDED: "suspended",
};

export const STAGE_CONFIG = {
  [RIDER_STAGES.KYC_VERIFICATION]: {
    label: "KYC Verification",
    icon: "🆔",
    description:
      "Email verify, upload KYC documents, payout details, vehicle registration",
    order: 1,
    color: "#f59e0b",
  },
  [RIDER_STAGES.ONBOARDING]: {
    label: "Onboarding",
    icon: "🎓",
    description: "Complete onboarding setup",
    order: 2,
    color: "#10b981",
  },
  [RIDER_STAGES.ACTIVE]: {
    label: "Active",
    icon: "✓",
    description: "Ready to accept orders",
    order: 99,
    color: "#06b6d4",
    isStatus: true, // Mark as end status, not progress step
  },
  [RIDER_STAGES.SUSPENDED]: {
    label: "Suspended",
    icon: "⛔",
    description: "Account suspended",
    order: 100,
    color: "#ef4444",
    isStatus: true, // Mark as end status, not progress step
  },
};

/**
 * Calculate the current stage of a rider using backend status fields
 * SIMPLIFIED LOGIC: Just checks backend status, no complex document counting
 *
 * @param {Object} riderData - Rider profile data from backend
 * @returns {Object} { stage, config, details }
 */
export function calculateRiderStage(riderData) {
  if (!riderData) {
    console.warn("[RiderStageCalculator] No riderData provided");
    return {
      stage: RIDER_STAGES.KYC_VERIFICATION,
      config: STAGE_CONFIG[RIDER_STAGES.KYC_VERIFICATION],
      details: {},
    };
  }

  console.log("[RiderStageCalculator] Starting stage calculation:", {
    status_code: riderData.status?.code || riderData.status,
    kyc_overall_status: riderData.kyc_overall_status,
    onboarding_completed:
      riderData.user?.userprofile?.onboarding_completed || false,
  });

  // Extract rider status code (handle both status object and string)
  const riderStatusCode =
    (typeof riderData.status === "object" && riderData.status?.code) ||
    (typeof riderData.status_display === "object" &&
      riderData.status_display?.code) ||
    riderData.status;

  // STEP 1: Check if suspended (overrides everything)
  if (riderStatusCode === "suspended") {
    console.log(
      "[RiderStageCalculator] → SUSPENDED (rider.status.code === 'suspended')",
    );
    return {
      stage: RIDER_STAGES.SUSPENDED,
      config: STAGE_CONFIG[RIDER_STAGES.SUSPENDED],
      details: {
        reason: riderData.status?.reason || "Account has been suspended",
        message: "Please contact support for more information",
      },
    };
  }

  // STEP 2: Check if rider status is 'active' (admin has activated the account)
  // When status='active', rider is ready to accept orders
  if (riderStatusCode === "active") {
    console.log(
      "[RiderStageCalculator] → ACTIVE (rider.status.code === 'active')",
    );
    return {
      stage: RIDER_STAGES.ACTIVE,
      config: STAGE_CONFIG[RIDER_STAGES.ACTIVE],
      details: {
        // All verification statuses should be true/complete when rider is active
        docs_verified: true,
        kyc_approved: true,
        training_completed: riderData.onboarding_completed || false,
        email_verified: riderData.email_verified || true,
        
        // Additional fields for display
        kyc: riderData.kyc_overall_status,
        onboardingCompleted: riderData.onboarding_completed || false,
        message: "Your account is fully activated. Ready to accept orders!",
      },
    };
  }

  // STEP 3: Check if KYC approved but onboarding not completed
  if (
    ["active", "approved", "fulfilled"].includes(riderData.kyc_overall_status)
  ) {
    console.log(
      "[RiderStageCalculator] → ONBOARDING (kyc_overall_status is active/approved/fulfilled)",
    );
    return {
      stage: RIDER_STAGES.ONBOARDING,
      config: STAGE_CONFIG[RIDER_STAGES.ONBOARDING],
      details: {
        kyc: riderData.kyc_overall_status,
        training_completed: riderData.onboarding_completed || false,
        onboardingCompleted: riderData.onboarding_completed || false,
        message: "Complete onboarding to activate your account",
      },
    };
  }

  // STEP 4: Default to KYC_VERIFICATION (pending or any other status)
  console.log(
    "[RiderStageCalculator] → KYC_VERIFICATION (kyc_overall_status is pending/under_review/rejected)",
  );
  return {
    stage: RIDER_STAGES.KYC_VERIFICATION,
    config: STAGE_CONFIG[RIDER_STAGES.KYC_VERIFICATION],
    details: {
      email_verified: riderData.email_verified || false,
      message: "Complete KYC verification to proceed",
    },
  };
}

/**
 * Get all progress stages (excludes ACTIVE/SUSPENDED which are end states)
 * @returns {Array} Array of stage configs sorted by order
 */
export function getAllStages() {
  return Object.values(STAGE_CONFIG)
    .filter((config) => !config.isStatus && config.order < 50)
    .sort((a, b) => a.order - b.order);
}

/**
 * Check if a stage is complete
 * @param {String} currentStage - Current rider stage
 * @param {String} checkStage - Stage to check
 * @returns {Boolean}
 */
export function isStageComplete(currentStage, checkStage) {
  const currentOrder = STAGE_CONFIG[currentStage]?.order || 0;
  const checkOrder = STAGE_CONFIG[checkStage]?.order || 0;
  return checkOrder < currentOrder;
}

/**
 * Get completion percentage based on actual step completion
 * For KYC_VERIFICATION stage: calculates based on 4 steps (email, docs, payout, vehicle)
 * @param {String} currentStage - Current rider stage
 * @param {Object} riderData - Rider data for detailed calculation
 * @returns {Number} Completion percentage (0-100)
 */
export function getCompletionPercentage(currentStage, riderData = null) {
  // For KYC_VERIFICATION, calculate based on 4 sub-steps
  if (currentStage === RIDER_STAGES.KYC_VERIFICATION && riderData) {
    let completedSteps = 0;
    const totalSteps = 4;

    // Step 1: Email verified
    if (riderData.email_verified === true) {
      completedSteps++;
    }

    // Step 2: KYC documents - ALL required documents must be submitted
    // Only mark as complete when all required documents have been submitted (regardless of approval)
    const totalDocs = riderData.documents_total_count || 0;
    const approvedDocs = riderData.documents_approved_count || 0;
    // documents_approved_count = count of documents with status 'fulfilled' OR 'pending_review'
    // Documents step is complete when ALL required documents are submitted (including pending review)
    if (totalDocs > 0 && approvedDocs === totalDocs) {
      completedSteps++;
    }

    // Step 3: Payout details provided
    // Check if payout account has been provided (regardless of verification status)
    const hasPayoutAccount =
      riderData.payout_account_type !== null &&
      riderData.payout_account_type !== undefined;
    if (hasPayoutAccount) {
      completedSteps++;
    }

    // Step 4: Vehicle registered with complete details
    // Check if at least one vehicle exists with all details completed
    const vehicles = riderData.vehicles || [];
    const hasCompleteVehicle = vehicles.some(
      (vehicle) => vehicle.is_details_complete === true,
    );
    if (hasCompleteVehicle) {
      completedSteps++;
    }

    return Math.round((completedSteps / totalSteps) * 100);
  }

  // For other stages, use stage order
  const allStages = getAllStages();
  const currentOrder = STAGE_CONFIG[currentStage]?.order || 0;
  const totalStages = allStages.length;
  return Math.round((currentOrder / totalStages) * 100);
}

/**
 * Get stage details for display
 * @param {Object} riderData - Rider profile data
 * @returns {Object} Stage details with calculated metrics
 */
export function getStageDetails(riderData) {
  const { stage, config, details } = calculateRiderStage(riderData);

  // Ensure email_verified is always included in details for consistent template usage
  const enrichedDetails = {
    ...details,
    email_verified: riderData?.email_verified || false,
  };

  return {
    stage,
    config,
    details: enrichedDetails,
    completion: getCompletionPercentage(stage, riderData),
    allStages: getAllStages(),
    isActive: stage === RIDER_STAGES.ACTIVE,
    isSuspended: stage === RIDER_STAGES.SUSPENDED,
    isVerified: riderData?.email_verified || false,
    kycStatus: riderData?.kyc_overall_status || "pending",
    onboardingCompleted:
      riderData?.user?.userprofile?.onboarding_completed || false,
  };
}
