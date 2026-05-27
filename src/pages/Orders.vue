<script setup>
import { computed, onMounted } from "vue";
import { AlertCircle, DollarSign, ShoppingCart } from "lucide-vue-next";
import { useOrdersStore } from "@/stores/orders";

const ordersStore = useOrdersStore();
const loading = computed(() => ordersStore.loadingAvailable);
const error = computed(() => ordersStore.errorAvailable);
const orders = computed(() => ordersStore.availableOrders);
const accepting = computed(() => ordersStore.accepting);

const loadOrders = async () => {
  try {
    await ordersStore.fetchAvailableOrders(1, 20);
  } catch (err) {
    console.error("Error loading orders:", err);
  }
};

const handleAcceptOrder = async (broadcastId) => {
  try {
    await ordersStore.acceptOrder(broadcastId);
  } catch (err) {
    console.error("Error accepting order:", err);
  }
};

onMounted(loadOrders);
</script>

<template>
  <div class="orders-container">
    <div class="page-header">
      <h1 class="page-title">Available Orders</h1>
      <p class="page-subtitle">Accept pending broadcast offers assigned to you.</p>
    </div>

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading available orders...</p>
    </div>

    <div v-else-if="error" class="alert alert-danger">
      <AlertCircle :size="20" />
      {{ error }}
      <button @click="loadOrders" class="btn btn-sm btn-outline">Retry</button>
    </div>

    <div v-else-if="orders.length === 0" class="empty-state">
      <ShoppingCart :size="48" />
      <h3>No Orders Available</h3>
      <p>New pending offers will appear here when dispatch sends them to you.</p>
    </div>

    <div v-else class="orders-card">
      <div class="table-wrapper">
        <table class="orders-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Distance</th>
              <th>Delivery Fee</th>
              <th>Pickup Location</th>
              <th>Dropoff Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in orders" :key="order.broadcast_id">
              <td class="order-id">{{ order.order_number }}</td>
              <td class="distance">{{ order.distance_km ?? "--" }} km</td>
              <td class="amount">
                <DollarSign :size="16" class="inline" />
                {{ order.currency || "" }} {{ order.delivery_fee || "--" }}
              </td>
              <td class="location">{{ order.pickup_address || "--" }}</td>
              <td class="location">{{ order.dropoff_address || "--" }}</td>
              <td class="actions">
                <button
                  @click="handleAcceptOrder(order.broadcast_id)"
                  :disabled="accepting"
                  class="btn btn-sm btn-success"
                >
                  Accept
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.orders-container {
  padding: 0;
}
.page-header {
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
.orders-card {
  overflow: hidden;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: white;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}
.table-wrapper {
  overflow-x: auto;
}
.orders-table {
  width: 100%;
  border-collapse: collapse;
}
.orders-table thead {
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}
.orders-table th,
.orders-table td {
  padding: 1rem;
  text-align: left;
}
.orders-table th {
  color: #64748b;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.orders-table tbody tr {
  border-bottom: 1px solid #e2e8f0;
}
.order-id {
  color: #4f46e5;
  font-weight: 700;
}
.amount {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.inline {
  color: #4f46e5;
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
  margin-bottom: 1rem;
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
