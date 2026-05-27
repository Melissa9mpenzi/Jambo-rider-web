<template>
  <div class="profile-page">
    <!-- Header -->
    <div class="profile-header">
      <div class="header-content">
        <div class="avatar-container">
          <div v-if="rider?.avatar" class="avatar avatar-image">
            <img :src="rider.avatar" :alt="rider.name" />
          </div>
          <div v-else class="avatar">{{ initials }}</div>
        </div>
        <div class="header-info">
          <h1>{{ rider?.name || "User Profile" }}</h1>
          <p class="email">{{ rider?.user?.email || "" }}</p>
          <span
            :class="[
              'status-badge',
              `status-${rider?.status_display?.code || 'inactive'}`,
            ]"
          >
            {{ statusLabel }}
          </span>
        </div>
      </div>
      <button class="btn btn-primary btn-lg" @click="$emit('edit-profile')">
        Edit Profile
      </button>
    </div>

    <!-- Profile Information Grid -->
    <div class="profile-grid">
      <!-- Personal Information -->
      <div class="card">
        <div class="card-header">
          <h2>Personal Information</h2>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="label">Full Name</span>
            <span class="value">{{ rider?.name || "Not set" }}</span>
          </div>
          <div class="info-row">
            <span class="label">Email Address</span>
            <span class="value">{{ rider?.user?.email || "Not set" }}</span>
          </div>
          <div class="info-row">
            <span class="label">Phone Number</span>
            <span class="value">{{ rider?.phone_number || "Not set" }}</span>
          </div>
          <div class="info-row">
            <span class="label">License Number</span>
            <span class="value">{{ rider?.license_no || "Not set" }}</span>
          </div>
        </div>
      </div>

      <!-- Address Information -->
      <div class="card">
        <div class="card-header">
          <h2>Address Information</h2>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="label">Address Line 1</span>
            <span class="value">{{ rider?.address?.line1 || "Not set" }}</span>
          </div>
          <div class="info-row">
            <span class="label">Address Line 2</span>
            <span class="value">{{ rider?.address?.line2 || "Not set" }}</span>
          </div>
          <div class="info-row">
            <span class="label">City</span>
            <span class="value">{{
              rider?.address?.city_detail?.name || "Not set"
            }}</span>
          </div>
          <div class="info-row">
            <span class="label">State</span>
            <span class="value">{{
              rider?.address?.state_detail?.name || "Not set"
            }}</span>
          </div>
          <div class="info-row">
            <span class="label">Country</span>
            <span class="value">{{
              rider?.address?.country_detail?.name || "Not set"
            }}</span>
          </div>
        </div>
      </div>

      <!-- Vehicle Information -->
      <div class="card">
        <div class="card-header">
          <h2>Vehicle Information</h2>
        </div>
        <div class="card-body">
          <div v-if="!rider?.vehicles || rider.vehicles.length === 0">
            <p class="text-muted">
              No vehicle registered yet. Please add a vehicle to start
              deliveries.
            </p>
          </div>
          <div
            v-for="(vehicle, index) in rider?.vehicles"
            :key="vehicle.rider_vehicle_id"
            v-else
          >
            <div
              v-if="index > 0"
              style="
                margin-top: 20px;
                padding-top: 20px;
                border-top: 1px solid #eee;
              "
            ></div>
            <div class="info-row">
              <span class="label">Vehicle Type</span>
              <span class="value">{{ vehicle.vehicle_type || "Not set" }}</span>
            </div>
            <div class="info-row">
              <span class="label">Plate Number</span>
              <span class="value">{{ vehicle.plate_number || "Not set" }}</span>
            </div>
            <div class="info-row">
              <span class="label">Make</span>
              <span class="value">{{ vehicle.make || "Not set" }}</span>
            </div>
            <div class="info-row">
              <span class="label">Model</span>
              <span class="value">{{ vehicle.model || "Not set" }}</span>
            </div>
            <div class="info-row">
              <span class="label">Year</span>
              <span class="value">{{ vehicle.year || "Not set" }}</span>
            </div>
            <div class="info-row">
              <span class="label">Color</span>
              <span class="value">{{ vehicle.color || "Not set" }}</span>
            </div>
            <div class="info-row">
              <span class="label">Status</span>
              <span
                :class="[
                  'value',
                  `status-${vehicle.status_display?.code || 'unknown'}`,
                ]"
              >
                {{ vehicle.status_display?.name || "Unknown" }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Account Status -->
      <div class="card">
        <div class="card-header">
          <h2>Account Status</h2>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="label">Status</span>
            <span
              :class="[
                'value',
                `status-${rider?.status_display?.code || 'inactive'}`,
              ]"
            >
              {{ statusLabel }}
            </span>
          </div>
          <div class="info-row">
            <span class="label">Account Created</span>
            <span class="value">{{ formattedCreatedDate }}</span>
          </div>
          <div class="info-row">
            <span class="label">Last Updated</span>
            <span class="value">{{ formattedUpdatedDate }}</span>
          </div>
          <div class="info-row">
            <span class="label">Email Verified</span>
            <span
              :class="[
                'value',
                rider?.email_verified ? 'verified' : 'unverified',
              ]"
            >
              {{ rider?.email_verified ? "✓ Verified" : "⏳ Pending" }}
            </span>
          </div>
        </div>
      </div>

      <!-- KYC Status -->
      <div class="card">
        <div class="card-header">
          <h2>KYC Verification</h2>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="label">Overall Status</span>
            <span
              :class="[
                'value',
                `kyc-${rider?.kyc_overall_status || 'pending'}`,
              ]"
            >
              {{ kycStatusLabel }}
            </span>
          </div>
          <div class="info-row">
            <span class="label">Documents Approved</span>
            <span class="value">
              {{ rider?.documents_approved_count || 0 }}/{{
                rider?.documents_total_count || 0
              }}
            </span>
          </div>
          <div class="info-row">
            <span class="label">Pending Review</span>
            <span class="value">{{
              rider?.documents_pending_review_count || 0
            }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();

defineEmits(["edit-profile"]);

const rider = computed(() => auth.rider);

const initials = computed(() => {
  if (rider.value?.name) {
    return rider.value.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }
  return "U";
});

const statusLabel = computed(() => {
  // Use status_display from backend instead of status
  const statusDisplay = rider.value?.status_display;
  if (statusDisplay?.name) {
    return statusDisplay.name;
  }
  const statusCode = rider.value?.status;
  const statusMap = {
    active: "✓ Active",
    inactive: "⏳ Inactive",
    pending: "⏳ Pending",
    suspended: "⛔ Suspended",
  };
  return statusMap[statusCode] || statusCode || "Unknown";
});

const kycStatusLabel = computed(() => {
  const kycStatus = rider.value?.kyc_overall_status;
  const kycMap = {
    pending: "⏳ Pending Review",
    approved: "✓ Approved",
    rejected: "✗ Rejected",
    under_review: "🔍 Under Review",
  };
  return kycMap[kycStatus] || kycStatus || "Not Started";
});

const formattedCreatedDate = computed(() => {
  if (!rider.value?.created_at) return "N/A";
  const date = new Date(rider.value.created_at);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
});

const formattedUpdatedDate = computed(() => {
  if (!rider.value?.updated_at) return "N/A";
  const date = new Date(rider.value.updated_at);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
});
</script>

<style scoped>
.profile-page {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  background: var(--kpy-bg-light, #f8fafc);
  min-height: calc(100vh - 64px);
}

/* Header */
.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding: 2rem;
  background: linear-gradient(
    135deg,
    var(--kpy-primary, #0a3161) 0%,
    #1e5a8e 100%
  );
  border-radius: 16px;
  color: white;
  box-shadow: 0 8px 24px rgba(10, 49, 97, 0.15);
}

.header-content {
  display: flex;
  align-items: flex-start;
  gap: 2rem;
}

.avatar-container {
  flex-shrink: 0;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: 3px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 700;
  overflow: hidden;
}

.avatar-image {
  background: white;
  padding: 0;
}

.avatar-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.header-info h1 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  letter-spacing: -0.5px;
}

.header-info .email {
  font-size: 1rem;
  opacity: 0.9;
  margin: 0;
}

.status-badge {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  width: fit-content;
}

.status-active {
  background: rgba(34, 197, 94, 0.25);
  color: #dcfce7;
}

.status-inactive {
  background: rgba(156, 163, 175, 0.25);
  color: #f3f4f6;
}

.status-pending {
  background: rgba(251, 191, 36, 0.25);
  color: #fef3c7;
}

.status-suspended {
  background: rgba(239, 68, 68, 0.25);
  color: #fee2e2;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.95rem;
}

.btn-primary {
  background: white;
  color: var(--kpy-primary, #0a3161);
}

.btn-primary:hover {
  background: #f1f5f9;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-lg {
  padding: 0.875rem 2rem;
  font-size: 1rem;
}

/* Profile Grid */
.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

/* Cards */
.card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
}

.card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-header {
  padding: 1.25rem;
  background: linear-gradient(
    135deg,
    var(--kpy-primary, #0a3161) 0%,
    #1e5a8e 100%
  );
  color: white;
}

.card-header h2 {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0;
}

.card-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Info Rows */
.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
  gap: 1rem;
}

.info-row:last-child {
  border-bottom: none;
}

.label {
  font-weight: 600;
  color: #64748b;
  font-size: 0.9rem;
}

.value {
  font-weight: 500;
  color: #1e293b;
  text-align: right;
  flex: 1;
}

.value.verified {
  color: #22c55e;
  font-weight: 600;
}

.value.unverified {
  color: #f59e0b;
  font-weight: 600;
}

.value.status-active {
  color: #22c55e;
  font-weight: 600;
}

.value.status-inactive {
  color: #9ca3af;
  font-weight: 600;
}

.value.status-pending {
  color: #f59e0b;
  font-weight: 600;
}

.value.status-suspended {
  color: #ef4444;
  font-weight: 600;
}

.value.kyc-approved {
  color: #22c55e;
  font-weight: 600;
}

.value.kyc-pending {
  color: #f59e0b;
  font-weight: 600;
}

.value.kyc-rejected {
  color: #ef4444;
  font-weight: 600;
}

.value.kyc-under_review {
  color: #3b82f6;
  font-weight: 600;
}

@media (max-width: 768px) {
  .profile-page {
    padding: 1rem;
  }

  .profile-header {
    flex-direction: column;
    gap: 1.5rem;
    padding: 1.5rem;
  }

  .header-content {
    width: 100%;
    flex-direction: column;
    gap: 1rem;
  }

  .header-info h1 {
    font-size: 1.5rem;
  }

  .profile-grid {
    grid-template-columns: 1fr;
  }

  .info-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .value {
    text-align: left;
  }

  .btn-lg {
    width: 100%;
  }
}
</style>
