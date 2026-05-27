import { createPinia } from "pinia";

const pinia = createPinia();

// Re-export all stores for convenience
export { useAuthStore } from "./auth";
export { useLocationsStore } from "./locations";
export { useUiStore } from "./ui";
export { useFinancialsStore } from "./financials";
export { useKycStore } from "./kyc";
export { useDeliveriesStore } from "./deliveries";
export { useOrdersStore } from "./orders";
export { useTrainingStore } from "./training";

export default pinia;
