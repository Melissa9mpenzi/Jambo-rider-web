<script setup>
import { computed, onMounted } from "vue";
import {
  AlertCircle,
  CheckCircle,
  MapPin,
  RefreshCw,
  Truck,
} from "lucide-vue-next";
import { useDeliveriesStore } from "@/stores/deliveries";

const deliveriesStore = useDeliveriesStore();
const loading = computed(() => deliveriesStore.loadingActive);
const error = computed(() => deliveriesStore.errorActive);
const deliveries = computed(() => deliveriesStore.activeDeliveries);

const loadDeliveries = async () => {
  try {
    await deliveriesStore.fetchActiveDeliveries();
  } catch (err) {
    console.error("Error loading deliveries:", err);
  }
};

const handleStatusUpdate = async (deliveryId, nextAction) => {
  try {
    await deliveriesStore.updateDeliveryStatus(deliveryId, nextAction);
  } catch (err) {
    console.error("Error updating delivery:", err);
  }
};

const handleRefresh = async () => {
  try {
    await deliveriesStore.refreshActive();
  } catch (err) {
    console.error("Error refreshing deliveries:", err);
  }
};

const getStatusIcon = (status) => {
  if (status === "delivered") return CheckCircle;
  if (status === "in_transit") return Truck;
  return AlertCircle;
};

const getStatusClass = (status) => {
  if (status === "delivered") return "status-completed";
  if (status === "in_transit") return "status-in-transit";
  return "status-pending";
};

const nextActionFor = (delivery) => {
  switch (delivery.status_code) {
    case "assigned":
      return { code: "arrived_pickup", label: "Arrived at Pickup" };
    case "arrived_pickup":
      return { code: "picked_up", label: "Confirm Pickup" };
    case "picked_up":
      return { code: "in_transit", label: "Start Delivery" };
    case "in_transit":
      return { code: "delivered", label: "Mark Delivered" };
    default:
      return null;
  }
};

const pickupAddress = (delivery) =>
  delivery.order?.outlet_info?.address || delivery.order?.delivery_address || "--";

const dropoffAddress = (delivery) =>
  delivery.order?.customer_address_details?.address ||
  delivery.order?.delivery_address ||
  "--";

onMounted(loadDeliveries);
</script>

<template>
  <div class="deliveries-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Active Deliveries</h1>
        <p class="page-subtitle">Track your assigned delivery tasks in real time.</p>
      </div>
      <button
        @click="handleRefresh"
        :disabled="loading"
        class="btn btn-icon-primary"
        title="Refresh deliveries"
      >
        <RefreshCw :size="20" />
      </button>
    </div>

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading your deliveries...</p>
    </div>

    <div v-else-if="error" class="alert alert-danger">
      <AlertCircle :size="20" />
      {{ error }}
      <button @click="loadDeliveries" class="btn btn-sm btn-outline">Retry</button>
    </div>

    <div v-else-if="deliveries.length === 0" class="empty-state">
      <Truck :size="48" />
      <h3>No Active Deliveries</h3>
      <p>Accepted delivery tasks will appear here.</p>
    </div>

    <div v-else class="deliveries-card">
      <div class="table-wrapper">
        <table class="deliveries-table">
          <thead>
            <tr>
              <th>Delivery ID</th>
              <th>Order</th>
              <th>Pickup Location</th>
              <th>Dropoff Location</th>
              <th>Status</th>
              <th>Next Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="delivery in deliveries" :key="delivery.delivery_task_id">
              <td class="delivery-id">{{ delivery.delivery_task_id }}</td>
              <td class="order-id">
                {{ delivery.order_number || delivery.order?.order_number || "--" }}
              </td>
              <td class="location">
                <MapPin :size="14" class="inline" />
                {{ pickupAddress(delivery) }}
              </td>
              <td class="location">
                <MapPin :size="14" class="inline" />
                {{ dropoffAddress(delivery) }}
              </td>
              <td>
                <span :class="`status-badge ${getStatusClass(delivery.status_code)}`">
                  <component :is="getStatusIcon(delivery.status_code)" :size="14" />
                  {{ delivery.status_display || delivery.status_code }}
                </span>
              </td>
              <td>
                <button
                  v-if="nextActionFor(delivery)"
                  @click="
                    handleStatusUpdate(
                      delivery.delivery_task_id,
                      nextActionFor(delivery).code,
                    )
                  "
                  class="btn btn-sm btn-success"
                >
                  {{ nextActionFor(delivery).label }}
                </button>
                <span v-else class="text-muted">No action needed</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.deliveries-container {
  padding: 0;
}
.page-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
}
.page-title {
  margin: 0 0 0.5rem;
  color: #1e293b;
  font-size: 2rem;
  font-weight: 800;
}
.page-subtitle {
  margin: 0;
  color: #9ca3af;
}
.deliveries-card {
  overflow: hidden;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: white;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}
.table-wrapper {
  overflow-x: auto;
}
.deliveries-table {
  width: 100%;
  border-collapse: collapse;
}
.deliveries-table thead {
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}
.deliveries-table th,
.deliveries-table td {
  padding: 1rem;
  text-align: left;
}
.deliveries-table th {
  color: #64748b;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.deliveries-table tbody tr {
  border-bottom: 1px solid #e2e8f0;
}
.delivery-id,
.order-id {
  color: #4f46e5;
  font-weight: 700;
}
.location {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  color: #64748b;
}
.inline {
  color: #4f46e5;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}
.status-completed {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}
.status-in-transit {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}
.status-pending {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}
.loading-container,
.empty-state {
  display: flex;
  min-height: 280px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: #64748b;
}
.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e2e8f0;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
.alert {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
}
.alert-danger {
  border: 1px solid #fecaca;
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}
.btn {
  border: 0;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  font-weight: 600;
}
.btn-sm {
  padding: 0.375rem 0.75rem;
}
.btn-success {
  background: #10b981;
  color: white;
}
.btn-outline {
  border: 1px solid #64748b;
  background: transparent;
  color: #64748b;
}
.btn-icon-primary {
  background: transparent;
  color: #4f46e5;
}
.text-muted {
  color: #64748b;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (max-width: 768px) {
  .page-title {
    font-size: 1.5rem;
  }
}
</style>
