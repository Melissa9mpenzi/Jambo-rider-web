<script setup>
import { computed, onMounted } from "vue";
import {
  Clock3,
  MapPinned,
  Navigation,
  RefreshCw,
  Route,
} from "lucide-vue-next";
import { useDeliveriesStore } from "@/stores/deliveries";

const deliveriesStore = useDeliveriesStore();
const deliveries = computed(() => deliveriesStore.activeDeliveries);
const loading = computed(() => deliveriesStore.loadingActive);
const error = computed(() => deliveriesStore.errorActive);

const routeCards = computed(() =>
  deliveries.value.map((delivery) => {
    const order = delivery.order || {};
    const pickup = order.outlet_info || {};
    const dropoff = order.customer_address_details || {};
    const distance = delivery.distance || {};

    return {
      id: delivery.delivery_task_id,
      orderNumber: delivery.order_number || order.order_number || "Pending",
      status: delivery.status_display || delivery.status_code || "Assigned",
      pickupLabel: pickup.address || pickup.name || "Pickup address unavailable",
      dropoffLabel:
        dropoff.address_line ||
        dropoff.address ||
        "Dropoff address unavailable",
      distanceKm: distance.km,
      durationMins: distance.duration_mins,
      pickupCoords:
        pickup.latitude && pickup.longitude
          ? `${pickup.latitude},${pickup.longitude}`
          : null,
      dropoffCoords:
        dropoff.latitude && dropoff.longitude
          ? `${dropoff.latitude},${dropoff.longitude}`
          : null,
    };
  }),
);

const openDirections = (route) => {
  if (!route.pickupCoords || !route.dropoffCoords) return;
  const url = `https://www.google.com/maps/dir/?api=1&origin=${route.pickupCoords}&destination=${route.dropoffCoords}`;
  window.open(url, "_blank", "noopener,noreferrer");
};

const refresh = () => deliveriesStore.refreshActive();

onMounted(() => deliveriesStore.fetchActiveDeliveries());
</script>

<template>
  <div class="routes-page">
    <header>
      <div>
        <p>Operations</p>
        <h1>Routes & Map</h1>
      </div>
      <button @click="refresh" :disabled="loading">
        <RefreshCw :size="18" />
        Refresh
      </button>
    </header>

    <section v-if="loading" class="state-card">Loading live routes...</section>
    <section v-else-if="error" class="state-card error">{{ error }}</section>
    <section v-else-if="!routeCards.length" class="state-card">
      No active routes right now. Accepted deliveries will appear here.
    </section>

    <section v-else class="route-grid">
      <article v-for="route in routeCards" :key="route.id" class="route-card">
        <div class="route-top">
          <span>Task #{{ route.id }}</span>
          <strong>{{ route.orderNumber }}</strong>
        </div>
        <div class="route-line">
          <MapPinned :size="18" />
          <div>
            <small>Pickup</small>
            <p>{{ route.pickupLabel }}</p>
          </div>
        </div>
        <div class="route-line">
          <Navigation :size="18" />
          <div>
            <small>Dropoff</small>
            <p>{{ route.dropoffLabel }}</p>
          </div>
        </div>
        <div class="route-meta">
          <span><Route :size="16" /> {{ route.distanceKm || "--" }} km</span>
          <span><Clock3 :size="16" /> {{ route.durationMins || "--" }} min</span>
          <span>{{ route.status }}</span>
        </div>
        <button
          class="directions"
          :disabled="!route.pickupCoords || !route.dropoffCoords"
          @click="openDirections(route)"
        >
          Open Directions
        </button>
      </article>
    </section>
  </div>
</template>

<style scoped>
.routes-page {
  display: grid;
  gap: 1.25rem;
}
header {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
}
header p {
  margin: 0 0 0.25rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.72rem;
}
header h1 {
  margin: 0;
  color: #0f172a;
}
header button,
.directions {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border: 0;
  border-radius: 14px;
  padding: 0.75rem 1rem;
  background: #0f172a;
  color: white;
}
.state-card,
.route-card {
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  background: white;
}
.state-card {
  padding: 1.25rem;
  color: #64748b;
}
.state-card.error {
  color: #b91c1c;
  background: #fef2f2;
}
.route-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}
.route-card {
  display: grid;
  gap: 1rem;
  padding: 1.15rem;
}
.route-top {
  display: flex;
  justify-content: space-between;
  color: #64748b;
}
.route-top strong {
  color: #0f172a;
}
.route-line {
  display: flex;
  gap: 0.75rem;
}
.route-line small {
  color: #64748b;
}
.route-line p {
  margin: 0.2rem 0 0;
}
.route-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.route-meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  background: #f8fafc;
  color: #334155;
  font-size: 0.82rem;
}
.directions:disabled,
header button:disabled {
  opacity: 0.55;
}
</style>
