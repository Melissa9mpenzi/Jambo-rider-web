<template>
  <div class="dashboard">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading rider profile...</p>
    </div>

    <template v-else>
      <!-- Progress Indicator - Professional Multi-Step Tracker -->
      <div class="progress-indicator">
        <div class="progress-track">
          <div
            v-for="(stage, index) in stageDetails.allStages"
            :key="stage.order"
            :class="[
              'step',
              {
                'step-active': isStageActive(stage.order),
                'step-complete': isStageComplete(stage.order),
              },
            ]"
          >
            <div class="step-label">{{ stage.label }}</div>
            <div class="step-circle">
              <span v-if="isStageComplete(stage.order)">✓</span>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <!-- Connecting Line Between Steps -->
            <div
              v-if="index < stageDetails.allStages.length - 1"
              :class="[
                'step-line',
                { 'line-complete': isStageComplete(stage.order) },
              ]"
            ></div>
          </div>
        </div>
      </div>

      <!-- Welcome Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <div>
            <h1>{{ stageDetails.config.label }}</h1>
            <p>{{ stageDetails.details.message }}</p>
          </div>
          <div
            v-if="!stageDetails.isActive && !stageDetails.isSuspended"
            class="header-badge"
          >
            <span :class="['status-badge', `status-${currentStage}`]">
              {{ stageDetails.config.label.toUpperCase() }}
            </span>
          </div>
          <div v-else-if="stageDetails.isSuspended" class="header-badge">
            <span class="status-badge status-suspended">
              ⛔ ACCOUNT SUSPENDED
            </span>
          </div>
        </div>
      </div>
    </template>

    <!-- Cards Container - Dynamic Content Based on Current Stage -->
    <template v-if="!loading">
      <div class="cards-container">
        <!-- EMAIL VERIFICATION STAGE -->
        <!-- KYC VERIFICATION STAGE (3-Step Progress) -->
        <template v-if="currentStage === 'kyc_verification'">
          <div class="section-title">
            <span>🆔 Complete Your Profile</span>
            <span class="section-badge">{{ stageDetails.completion }}%</span>
          </div>

          <div class="alert alert-info">
            <span class="alert-icon">ℹ️</span>
            <div>
              <strong>Complete Four Steps:</strong> Verify your email, upload
              KYC documents, provide payout details, and register your vehicle.
            </div>
          </div>

          <!-- CARD GRID - 4 CARDS -->
          <div class="card-grid card-grid-3col">
            <!-- CARD 1: KYC DOCUMENTS -->
            <div class="info-card">
              <div class="card-header">
                <h3>📄 KYC Documents</h3>
              </div>
              <div class="card-body">
                <div class="kyc-progress">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      :style="{
                        width:
                          (stageDetails.details.totalDocs > 0
                            ? (stageDetails.details.approvedDocs /
                                stageDetails.details.totalDocs) *
                              100
                            : 0) + '%',
                      }"
                    ></div>
                  </div>
                  <p class="progress-text">
                    {{ stageDetails.details.approvedDocs }} of
                    {{ stageDetails.details.totalDocs }} documents
                  </p>
                </div>

                <p class="card-hint">
                  Upload required identification documents
                </p>

                <div class="documents-list">
                  <!-- Only show real requirements from API -->
                  <div
                    v-for="req in formattedKycRequirements"
                    :key="req.id"
                    class="document-item"
                  >
                    <span>{{ req.icon }} {{ req.name }}</span>
                    <span
                      :class="[
                        'badge',
                        `badge-${getRequirementStatusBadge(req.status)}`,
                      ]"
                      >{{ getRequirementStatusLabel(req.status) }}</span
                    >
                  </div>
                </div>

                <div class="card-actions">
                  <button class="btn btn-primary" @click="uploadDocuments">
                    Upload Documents
                  </button>
                </div>
              </div>
            </div>

            <!-- CARD 2: PAYOUT DETAILS -->
            <div class="info-card">
              <div class="card-header">
                <h3>💰 Payout Details</h3>
              </div>
              <div class="card-body">
                <div
                  v-if="
                    rider?.payout_account_verification_status?.code ===
                    'verified'
                  "
                  class="status-indicator success"
                >
                  <span class="status-badge badge-success">✓ Verified</span>
                </div>
                <div
                  v-else-if="rider?.payout_account_type"
                  class="status-indicator warning"
                >
                  <span class="status-badge badge-warning"
                    >⚠ Pending Verification</span
                  >
                </div>
                <div v-else class="status-indicator pending">
                  <span class="status-badge badge-pending">○ Not Provided</span>
                </div>

                <div
                  v-if="rider?.payout_account_type"
                  class="account-details mt-3"
                >
                  <p class="detail-item">
                    <span class="label">Account Type:</span>
                    <span class="value">{{ rider.payout_account_type }}</span>
                  </p>
                  <p class="detail-item">
                    <span class="label">Account Name:</span>
                    <span class="value">{{ rider.payout_account_name }}</span>
                  </p>
                  <p class="detail-item">
                    <span class="label">Account Number:</span>
                    <span class="value font-monospace">{{
                      rider.payout_account_number
                    }}</span>
                  </p>
                </div>

                <p v-else class="card-hint">
                  Add your bank or mobile money account for earnings payouts
                </p>

                <div class="card-actions">
                  <button class="btn btn-primary" @click="goToFinancials">
                    {{ rider?.payout_account_type ? "Update" : "Add" }} Payout
                    Account
                  </button>
                </div>
              </div>
            </div>

            <!-- CARD 3: VEHICLE DETAILS -->
            <div class="info-card">
              <div class="card-header">
                <h3>🚗 Vehicle Information</h3>
              </div>
              <div class="card-body">
                <div v-if="primaryVehicle" class="vehicle-info">
                  <!-- Completion Status Bar -->
                  <div class="completion-status mb-3">
                    <div
                      class="status-header d-flex justify-content-between align-items-center mb-2"
                    >
                      <span class="status-label">
                        <i
                          :class="[
                            'bi me-2',
                            vehicleCompletion.isComplete
                              ? 'bi-check-circle-fill text-success'
                              : 'bi-exclamation-circle-fill text-warning',
                          ]"
                        ></i>
                        <span v-if="vehicleCompletion.isComplete">
                          Complete
                        </span>
                        <span v-else>
                          {{ vehicleCompletion.filledFields }} of
                          {{ vehicleCompletion.totalFields }} fields
                        </span>
                      </span>
                      <span class="percentage"
                        >{{ vehicleCompletion.percentage }}%</span
                      >
                    </div>
                    <div
                      class="progress"
                      style="height: 8px; background: #e5e7eb"
                    >
                      <div
                        class="progress-bar"
                        :class="
                          vehicleCompletion.isComplete
                            ? 'bg-success'
                            : 'bg-warning'
                        "
                        :style="`width: ${vehicleCompletion.percentage}%`"
                      ></div>
                    </div>
                  </div>

                  <!-- Field Status List -->
                  <div class="field-status-list">
                    <p class="detail-item">
                      <span class="field-status">
                        <i
                          :class="[
                            'bi me-2',
                            primaryVehicle.vehicle_type
                              ? 'bi-check-circle-fill text-success'
                              : 'bi-circle-fill text-secondary',
                          ]"
                        ></i>
                        Vehicle Type:
                      </span>
                      <span class="value">{{
                        primaryVehicle.vehicle_type || "Not provided"
                      }}</span>
                    </p>
                    <p class="detail-item">
                      <span class="field-status">
                        <i
                          :class="[
                            'bi me-2',
                            primaryVehicle.make && primaryVehicle.model
                              ? 'bi-check-circle-fill text-success'
                              : 'bi-circle-fill text-secondary',
                          ]"
                        ></i>
                        Make/Model:
                      </span>
                      <span class="value">{{
                        primaryVehicle.make && primaryVehicle.model
                          ? `${primaryVehicle.make} ${primaryVehicle.model}`
                          : "Not provided"
                      }}</span>
                    </p>
                    <p class="detail-item">
                      <span class="field-status">
                        <i
                          :class="[
                            'bi me-2',
                            primaryVehicle.plate_number
                              ? 'bi-check-circle-fill text-success'
                              : 'bi-circle-fill text-secondary',
                          ]"
                        ></i>
                        Plate Number:
                      </span>
                      <span class="value font-monospace">{{
                        primaryVehicle.plate_number || "Not provided"
                      }}</span>
                    </p>
                    <p class="detail-item">
                      <span class="field-status">
                        <i
                          :class="[
                            'bi me-2',
                            primaryVehicle.year
                              ? 'bi-check-circle-fill text-success'
                              : 'bi-circle-fill text-secondary',
                          ]"
                        ></i>
                        Year:
                      </span>
                      <span class="value">{{
                        primaryVehicle.year || "Not provided"
                      }}</span>
                    </p>
                    <p class="detail-item">
                      <span class="field-status">
                        <i
                          :class="[
                            'bi me-2',
                            primaryVehicle.color
                              ? 'bi-check-circle-fill text-success'
                              : 'bi-circle-fill text-secondary',
                          ]"
                        ></i>
                        Color:
                      </span>
                      <span class="value">{{
                        primaryVehicle.color || "Not provided"
                      }}</span>
                    </p>
                  </div>

                  <!-- Missing Fields Alert -->
                  <div
                    v-if="vehicleCompletion.missingFields.length > 0"
                    class="alert alert-warning mt-3 mb-0"
                  >
                    <strong
                      >{{ vehicleCompletion.missingFields.length }} field(s)
                      needed:</strong
                    >
                    <ul class="mb-0 mt-2 small">
                      <li
                        v-for="field in vehicleCompletion.missingFields"
                        :key="field"
                      >
                        {{
                          field
                            .replace(/_/g, " ")
                            .replace(/\b\w/g, (l) => l.toUpperCase())
                        }}
                      </li>
                    </ul>
                  </div>

                  <div class="vehicle-count mt-3">
                    <span class="badge badge-info"
                      >{{ vehicles.length || 1 }} vehicle(s) registered</span
                    >
                  </div>
                </div>

                <div v-else class="vehicle-not-registered">
                  <div class="text-center mb-4">
                    <div class="vehicle-icon mb-3">🚗</div>
                    <h5 class="fw-600 text-dark">No Vehicle Registered</h5>
                    <p class="text-muted mb-0">
                      Register your delivery vehicle to start accepting orders
                    </p>
                  </div>

                  <div class="requirement-list">
                    <p class="small text-muted mb-2">
                      <strong>Required information:</strong>
                    </p>
                    <div class="row g-2">
                      <div class="col-sm-6">
                        <div class="requirement-item">
                          <i class="bi bi-tag text-primary"></i>
                          <span>Vehicle Type</span>
                        </div>
                      </div>
                      <div class="col-sm-6">
                        <div class="requirement-item">
                          <i class="bi bi-car-front text-primary"></i>
                          <span>Make/Model</span>
                        </div>
                      </div>
                      <div class="col-sm-6">
                        <div class="requirement-item">
                          <i class="bi bi-123 text-primary"></i>
                          <span>License Plate</span>
                        </div>
                      </div>
                      <div class="col-sm-6">
                        <div class="requirement-item">
                          <i class="bi bi-calendar text-primary"></i>
                          <span>Year</span>
                        </div>
                      </div>
                      <div class="col-12">
                        <div class="requirement-item">
                          <i class="bi bi-palette text-primary"></i>
                          <span>Color</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="card-actions">
                  <button class="btn btn-primary" @click="goToVehicles">
                    <i
                      :class="[
                        'bi me-2',
                        primaryVehicle
                          ? vehicleCompletion.isComplete
                            ? 'bi-pencil'
                            : 'bi-exclamation-circle'
                          : 'bi-plus',
                      ]"
                    ></i>
                    {{
                      primaryVehicle
                        ? vehicleCompletion.isComplete
                          ? "Update Vehicle"
                          : "Complete Vehicle Details"
                        : "Register Vehicle"
                    }}
                  </button>
                </div>
              </div>
            </div>

            <!-- CARD 4: EMAIL VERIFICATION -->
            <div class="info-card">
              <div class="card-header">
                <h3>📧 Email Verification</h3>
              </div>
              <div class="card-body">
                <div
                  v-if="stageDetails.details.email_verified"
                  class="text-center"
                >
                  <div class="status-badge badge-success mb-2">
                    <i class="bi bi-check-circle-fill me-2"></i>Verified
                  </div>
                  <p class="card-hint mb-0">Your email is verified</p>
                </div>
                <div v-else>
                  <p class="card-label">Email Address</p>
                  <p class="card-value">{{ auth.rider?.user?.email }}</p>
                  <p class="card-hint">
                    Check your email for the verification link and click it to
                    verify your account.
                  </p>
                  <div class="card-actions">
                    <button class="btn btn-primary" @click="checkEmail">
                      <i class="bi bi-envelope me-2"></i>Check Email
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- ONBOARDING STAGE -->
        <template v-else-if="currentStage === 'onboarding'">
          <div class="section-title">
            <span>🎓 Complete Your Onboarding</span>
            <span class="section-badge">{{ stageDetails.completion }}%</span>
          </div>

          <div class="alert alert-success">
            <span class="alert-icon">✓</span>
            <div>
              <strong>Great Progress!</strong> Your KYC verification is
              approved. Now complete the onboarding process to activate your
              account.
            </div>
          </div>

          <!-- Onboarding Progress Overview -->
          <div class="card-grid card-grid-3col">
            <!-- CARD 1: Onboarding Progress -->
            <div class="info-card">
              <div class="card-header">
                <h3>📊 Onboarding Progress</h3>
              </div>
              <div class="card-body">
                <div class="progress-container">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      :style="{ width: stageDetails.completion + '%' }"
                    ></div>
                  </div>
                  <p class="progress-text">
                    {{ stageDetails.completion }}% Complete
                  </p>
                </div>

                <div class="progress-steps mt-3">
                  <div :class="['step-item', { completed: true }]">
                    <span class="step-badge">✓</span>
                    <span class="step-label">Email Verified</span>
                  </div>
                  <div :class="['step-item', { completed: true }]">
                    <span class="step-badge">✓</span>
                    <span class="step-label">KYC Approved</span>
                  </div>
                  <div :class="['step-item', { completed: isProfileComplete }]">
                    <span class="step-badge">{{
                      isProfileComplete ? "✓" : "○"
                    }}</span>
                    <span class="step-label">Profile Complete</span>
                  </div>
                  <div
                    :class="[
                      'step-item',
                      { completed: stageDetails.details.training_completed },
                    ]"
                  >
                    <span class="step-badge">{{
                      stageDetails.details.training_completed ? "✓" : "○"
                    }}</span>
                    <span class="step-label">Training Complete</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- CARD 2: Profile Information -->
            <div class="info-card">
              <div class="card-header">
                <div
                  style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    width: 100%;
                  "
                >
                  <h3>👤 Profile Information</h3>
                  <button
                    class="btn btn-sm"
                    style="
                      background: #f0f4f8;
                      color: var(--kpy-primary, #0a3161);
                      border: none;
                      padding: 0.4rem 0.8rem;
                      border-radius: 6px;
                      font-weight: 600;
                      cursor: pointer;
                    "
                    @click="router.push({ name: 'Profile' })"
                  >
                    EDIT
                  </button>
                </div>
              </div>
              <div class="card-body">
                <div class="profile-grid">
                  <div class="profile-field">
                    <p class="field-label">User Profile</p>
                    <p class="field-value">
                      {{
                        rider?.user?.first_name
                          ? `${rider.user.first_name} ${rider.user.last_name}`
                          : "Not set"
                      }}
                    </p>
                  </div>
                  <div class="profile-field">
                    <p class="field-label">Email</p>
                    <p class="field-value">
                      {{ rider?.user?.email || "Not set" }}
                    </p>
                  </div>
                  <div class="profile-field">
                    <p class="field-label">Phone</p>
                    <p class="field-value">
                      {{ rider?.user?.phone || "Not set" }}
                    </p>
                  </div>
                  <div class="profile-field">
                    <p class="field-label">Status</p>
                    <p
                      class="field-value"
                      style="color: #f59e0b; font-weight: 600"
                    >
                      ⏳ {{ stageDetails.config.label }}
                    </p>
                  </div>
                  <div class="profile-field">
                    <p class="field-label">Account Age</p>
                    <p class="field-value">{{ getAccountAge() }}</p>
                  </div>
                </div>
                <div class="card-actions mt-4" style="text-align: center">
                  <button
                    class="btn btn-primary"
                    @click="router.push({ name: 'Profile' })"
                  >
                    Edit Profile →
                  </button>
                </div>
              </div>
            </div>

            <!-- CARD 3: Vehicle Details -->
            <div class="info-card">
              <div class="card-header">
                <h3>🚗 Vehicle Information</h3>
              </div>
              <div class="card-body">
                <div v-if="primaryVehicle" class="vehicle-info">
                  <p class="detail-item">
                    <span class="label">Type:</span>
                    <span class="value">{{ primaryVehicle.vehicle_type }}</span>
                  </p>
                  <p class="detail-item">
                    <span class="label">Make/Model:</span>
                    <span class="value">
                      {{
                        primaryVehicle.make && primaryVehicle.model
                          ? `${primaryVehicle.make} ${primaryVehicle.model}`
                          : "Not provided"
                      }}
                    </span>
                  </p>
                  <p class="detail-item">
                    <span class="label">Plate Number:</span>
                    <span class="value font-monospace">{{
                      primaryVehicle.plate_number
                    }}</span>
                  </p>
                  <p class="detail-item">
                    <span class="label">Year:</span>
                    <span class="value">{{ primaryVehicle.year }}</span>
                  </p>
                </div>
                <div v-else class="empty-state">
                  <p class="text-muted">No vehicle registered yet</p>
                </div>
                <div class="card-actions mt-3">
                  <button
                    class="btn btn-primary btn-sm"
                    @click="router.push({ name: 'VehicleRegistration' })"
                  >
                    Manage Vehicle
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- KYC Verification & Training Academy -->
          <div class="card-grid card-grid-sidebar mt-4">
            <!-- CARD 4: Verification Details Card Component (1/3) -->
            <VerificationDetailsCard
              :requirements="kycRequirements"
              @action="handleCardAction"
            />

            <!-- CARD 5: Training Academy - Full Component (2/3) -->
            <TrainingAcademyCard @action="handleCardAction" />
          </div>
        </template>

        <!-- ACTIVE STAGE - Full Dashboard -->
        <template v-else-if="currentStage === 'active'">
          <div class="section-title">
            <span>✓ Active Account</span>
          </div>

          <div class="alert alert-success">
            <span class="alert-icon">✓</span>
            <div>
              <strong>Welcome!</strong> Your account is fully activated. You can
              now accept delivery orders and start earning!
            </div>
          </div>

          <!-- ROW 1: Status Overview -->
          <div class="card-grid card-grid-3col">
            <!-- CARD 1: Account Status Overview -->
            <StatusOverviewCard
              :status="{
                documents: stageDetails.details.docs_verified || true,
                payment:
                  rider?.payout_account_verification_status?.code ===
                  'verified',
                kyc: stageDetails.details.kyc_approved || (stageDetails.details.kyc && ['approved', 'active', 'fulfilled'].includes(stageDetails.details.kyc)),
                training: rider?.onboarding_completed || false,
              }"
              :accountStatus="currentStage"
            />

            <!-- CARD 2: Quick Stats -->
            <QuickStatsCard
              :stats="quickStats"
              @view-payouts="router.push({ name: 'Payouts' })"
            />

            <!-- CARD 3: Account Maintenance -->
            <div class="info-card">
              <div class="card-header">
                <h3>⚙️ Quick Settings</h3>
              </div>
              <div class="card-body">
                <div class="settings-list">
                  <a
                    @click.prevent="router.push({ name: 'Profile' })"
                    href="#"
                    class="settings-item"
                  >
                    <span>✏️ Edit Profile</span>
                    <span>→</span>
                  </a>
                  <a
                    @click.prevent="router.push({ name: 'Payouts' })"
                    href="#"
                    class="settings-item"
                  >
                    <span>🏦 Bank Details</span>
                    <span>→</span>
                  </a>
                  <a
                    @click.prevent="
                      router.push({ name: 'VehicleRegistration' })
                    "
                    href="#"
                    class="settings-item"
                  >
                    <span>🔄 Vehicle Info</span>
                    <span>→</span>
                  </a>
                  <a
                    @click.prevent="router.push({ name: 'Settings' })"
                    href="#"
                    class="settings-item"
                  >
                    <span>⚡ Preferences</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- ROW 2: Performance & Earnings -->
          <div class="card-grid card-grid-2col">
            <!-- CARD 4: Performance Card -->
            <PerformanceCard
              :performance="performanceStats"
            />

            <!-- CARD 5: Earnings Card -->
            <EarningsCard
              :earnings="earningsCardData"
            />
          </div>

          <!-- ROW 3: Recent Activity -->
          <div class="card-grid card-grid-1col">
            <!-- CARD 6: Recent Activity Card -->
            <RecentActivityCard
              :activities="recentActivities"
              @action="router.push({ name: 'Deliveries' })"
            />
          </div>
        </template>

        <!-- SUSPENDED STAGE -->
        <template v-else-if="currentStage === 'suspended'">
          <div class="section-title">
            <span>⛔ Account Suspended</span>
          </div>

          <div class="alert alert-danger">
            <span class="alert-icon">⛔</span>
            <div>
              <strong>Your account has been suspended.</strong> Please contact
              our support team for more information and to resolve this issue.
            </div>
          </div>

          <div class="card-grid card-grid-1col">
            <div class="info-card error-card">
              <div class="card-header">
                <h3>Account Suspension</h3>
              </div>
              <div class="card-body">
                <p class="card-hint">
                  Your account has been suspended due to policy violations or
                  security concerns. Please contact our support team
                  immediately.
                </p>
                <div class="card-actions">
                  <button class="btn btn-primary" @click="contactSupport">
                    Contact Support
                  </button>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { useKycStore } from "@/stores/kyc";
import { useFinancialsStore } from "@/stores/financials";
import { useOrdersStore } from "@/stores/orders";
import { useDeliveriesStore } from "@/stores/deliveries";
import { TOAST_MESSAGES } from "@/utils/toastMessages";
import { riderService } from "@/api/riders.service";
import coreService from "@/api/core.service";
import {
  calculateRiderStage,
  getStageDetails,
  getAllStages,
  STAGE_CONFIG,
} from "@/utils/riderStageCalculator";

// Import Dashboard Card Components
import TrainingAcademyCard from "@/components/dashboard/TrainingAcademyCard.vue";
import PerformanceCard from "@/components/dashboard/PerformanceCard.vue";
import QuickStatsCard from "@/components/dashboard/QuickStatsCard.vue";
import StatusOverviewCard from "@/components/dashboard/StatusOverviewCard.vue";
import EarningsCard from "@/components/dashboard/EarningsCard.vue";
import RecentActivityCard from "@/components/dashboard/RecentActivityCard.vue";
import VerificationDetailsCard from "@/components/dashboard/VerificationDetailsCard.vue";

const auth = useAuthStore();
const router = useRouter();
const ui = useUiStore();
const kycStore = useKycStore();
const financialsStore = useFinancialsStore();
const ordersStore = useOrdersStore();
const deliveriesStore = useDeliveriesStore();
const emit = defineEmits(["edit-profile"]);

const loading = ref(true);
const kycRequirements = ref([]);
const vehicles = ref([]);
const vehiclesLoading = ref(false);
const dashboardDataLoading = ref(false);
const ratingAggregate = ref(null);

// Computed: Current stage based on rider data
const stageCalculation = computed(() => {
  if (!auth.rider) {
    return {
      stage: "email_verification",
      config: STAGE_CONFIG.email_verification,
      details: {},
    };
  }
  return calculateRiderStage(auth.rider);
});

const currentStage = computed(() => stageCalculation.value.stage);

const stageDetails = computed(() => {
  if (!auth.rider) {
    return {
      stage: "email_verification",
      config: STAGE_CONFIG.email_verification,
      details: {},
      completion: 0,
      allStages: getAllStages(),
      isActive: false,
      isSuspended: false,
      isVerified: false,
      kycStatus: "pending",
      onboardingCompleted: false,
    };
  }
  return getStageDetails(auth.rider);
});

// Computed: Expose rider from auth store for template
const rider = computed(() => auth.rider || {});

const currencyCode = computed(
  () =>
    financialsStore.wallet?.currency ||
    rider.value?.currency_code ||
    rider.value?.country_currency_code,
);

const money = (amount) => {
  const numeric = Number(amount || 0);
  return coreService.formatCurrencyValue(numeric, currencyCode.value);
};

const valueFrom = (source, keys, fallback = 0) => {
  if (!source) return fallback;
  for (const key of keys) {
    if (source[key] !== null && source[key] !== undefined) {
      return source[key];
    }
  }
  return fallback;
};

const weeklyEarnings = computed(() => financialsStore.earnings.this_week || {});
const allEarnings = computed(() => financialsStore.earnings.all || {});

const quickStats = computed(() => {
  const totalRatings = Number(
    ratingAggregate.value?.total_ratings ||
      rider.value?.rating_aggregate?.total_ratings ||
      0,
  );
  const averageRating = Number(
    ratingAggregate.value?.average_rating ||
      rider.value?.rating_aggregate?.average_rating ||
      0,
  );
  const positiveRatings = Number(
    ratingAggregate.value?.five_star_count || 0,
  ) + Number(ratingAggregate.value?.four_star_count || 0);
  const positivePercent =
    totalRatings > 0 ? Math.round((positiveRatings / totalRatings) * 100) : 0;

  return {
    earned: money(
      valueFrom(weeklyEarnings.value, [
        "total_earnings",
        "total",
        "amount",
        "gross_total",
      ]),
    ),
    earnedChange: Number(weeklyEarnings.value?.change_percent || 0),
    earnedChangeLabel:
      weeklyEarnings.value?.change_percent !== undefined
        ? `${Number(weeklyEarnings.value.change_percent).toFixed(0)}% vs previous period`
        : "No comparison yet",
    payoutsPending: money(financialsStore.wallet?.balance || 0),
    rating: totalRatings > 0 ? averageRating.toFixed(1) : "No ratings yet",
    reviewCount: totalRatings,
    reviewPositive: positivePercent,
  };
});

const performanceStats = computed(() => ({
  availableOrders: ordersStore.availableOrderCount,
  activeDeliveries: deliveriesStore.activeDeliveryCount,
  completedDeliveries: deliveriesStore.completedDeliveries.length,
  successRate: deliveriesStore.deliveryStats.successRate,
}));

const earningsCardData = computed(() => {
  const weeklyTotal = valueFrom(weeklyEarnings.value, [
    "total_earnings",
    "total",
    "amount",
    "gross_total",
  ]);
  const baseFare = valueFrom(weeklyEarnings.value, [
    "base_fare",
    "base_fare_total",
    "delivery_fees",
    "delivery_fee_total",
  ]);
  const tips = valueFrom(weeklyEarnings.value, ["tips", "tips_total"]);
  const bonuses = valueFrom(weeklyEarnings.value, [
    "bonuses",
    "bonus_total",
    "incentives",
    "incentive_total",
  ]);

  const daily = weeklyEarnings.value?.daily || weeklyEarnings.value?.by_day || [];
  const maxDaily = Math.max(
    ...daily.map((item) => Number(item.total || item.amount || 0)),
    0,
  );

  return {
    weeklyTotal: money(weeklyTotal),
    baseFare: money(baseFare),
    tips: money(tips),
    bonuses: money(bonuses),
    nextPayout:
      financialsStore.verifiedPayoutAccounts.length > 0
        ? "On request"
        : "Add payout account",
    chartBars:
      daily.length > 0 && maxDaily > 0
        ? daily.map((item) =>
            Math.round((Number(item.total || item.amount || 0) / maxDaily) * 100),
          )
        : [],
  };
});

const recentActivities = computed(() => {
  const deliveryActivities = deliveriesStore.activeDeliveries
    .slice(0, 3)
    .map((delivery) => ({
      type: "delivery",
      message: `Delivery ${delivery.delivery_task_id || delivery.id || ""} is ${delivery.status_display?.name || delivery.status || "in progress"}`,
      date: formatActivityDate(delivery.updated_at || delivery.created_at),
      amount: delivery.earnings ? money(delivery.earnings) : "",
    }));

  const payoutActivities = financialsStore.payoutRequests
    .slice(0, 2)
    .map((payout) => ({
      type: "payout",
      message: `Payout request ${payout.status_display?.name || payout.status || "created"}`,
      date: formatActivityDate(payout.updated_at || payout.created_at),
      amount: money(payout.amount),
    }));

  return [...deliveryActivities, ...payoutActivities].slice(0, 5);
});

// Computed: Extract KYC requirements from rider data
const formattedKycRequirements = computed(() => {
  if (kycRequirements.value.length === 0) {
    return [];
  }

  // Map requirements to display format
  return kycRequirements.value
    .map((req) => ({
      id: req.requirement_id || req.id,
      name: req.doc_type?.name || req.name || "",
      status: req.status || "not_submitted",
      icon: getRequirementIcon(req.doc_type?.code || req.code || ""),
    }))
    .filter((req) => req.name); // Filter out empty names
});

// Load vehicles from API
const loadVehicles = async () => {
  vehiclesLoading.value = true;
  try {
    const response = await riderService.getVehicles();
    console.log("[Dashboard] Vehicles loaded:", response);

    // Extract vehicles from paginated response
    if (response.data && response.data.results) {
      vehicles.value = response.data.results;
    } else if (response.data && Array.isArray(response.data)) {
      vehicles.value = response.data;
    } else if (response.results && Array.isArray(response.results)) {
      vehicles.value = response.results;
    } else if (Array.isArray(response)) {
      vehicles.value = response;
    } else {
      vehicles.value = [];
    }
  } catch (error) {
    console.error("[Dashboard] Failed to load vehicles:", error);
    vehicles.value = [];
  } finally {
    vehiclesLoading.value = false;
  }
};

const loadActiveDashboardData = async () => {
  if (currentStage.value !== "active") return;

  dashboardDataLoading.value = true;
  try {
    await Promise.allSettled([
      financialsStore.fetchFinancialOverview(),
      financialsStore.fetchEarnings("this_week"),
      financialsStore.fetchPayoutRequests({ page_size: 5 }),
      ordersStore.fetchAvailableOrders(1, 5),
      deliveriesStore.fetchActiveDeliveries(),
      deliveriesStore.fetchCompletedDeliveries(1, 5),
      loadRatingAggregate(),
    ]);
  } finally {
    dashboardDataLoading.value = false;
  }
};

const loadRatingAggregate = async () => {
  try {
    const response = await riderService.getRatingAggregate();
    const data = response?.data || response;
    const results = data?.results || data;
    const riderId = rider.value?.rider_id;
    ratingAggregate.value = Array.isArray(results)
      ? results.find((item) => item.rider === riderId || item.rider_id === riderId) || results[0] || null
      : results;
  } catch (error) {
    console.warn("[Dashboard] Failed to load rider rating aggregate:", error);
    ratingAggregate.value = rider.value?.rating_aggregate || null;
  }
};

// Lifecycle: Check if rider data is loaded and fetch KYC requirements
onMounted(async () => {
  // Load vehicles independently
  await loadVehicles();

  // If auth store has rider data, stop loading
  if (auth.rider) {
    loading.value = false;
    // Fetch KYC requirements if kyc_subject_id exists
    if (auth.rider.kyc_subject_id) {
      try {
        await kycStore.fetchRequirements(auth.rider.kyc_subject_id);
        // Get requirements from store
        kycRequirements.value = kycStore.requirements || [];
      } catch (error) {
        console.error("Failed to fetch KYC requirements:", error);
        ui.addToast({
          type: "error",
          message: TOAST_MESSAGES.KYC.LOADED_FAILED,
          timeout: 5000,
        });
        kycRequirements.value = [];
      }
    }
    await loadActiveDashboardData();
  } else {
    // Otherwise wait for data to load
    const unwatch = watch(
      () => auth.rider,
      async (newRider) => {
        if (newRider) {
          loading.value = false;
          // Fetch KYC requirements if kyc_subject_id exists
          if (newRider.kyc_subject_id) {
            try {
              await kycStore.fetchRequirements(newRider.kyc_subject_id);
              // Get requirements from store
              kycRequirements.value = kycStore.requirements || [];
            } catch (error) {
              console.error("Failed to fetch KYC requirements:", error);
              kycRequirements.value = [];
            }
          }
          await loadActiveDashboardData();
          unwatch();
        }
      },
    );
  }
});

// Methods
const isStageActive = (stageOrder) => {
  const currentOrder = STAGE_CONFIG[currentStage.value]?.order || 0;
  return stageOrder === currentOrder;
};

const isStageComplete = (stageOrder) => {
  const currentOrder = STAGE_CONFIG[currentStage.value]?.order || 0;
  return stageOrder < currentOrder;
};

// Helper: Get icon for requirement type
const getRequirementIcon = (code) => {
  const iconMap = {
    // National ID variants
    "PER-GLB-BEN-NI": "🪪", // National ID
    "PER-GLB-BEN-PP": "🪪", // Passport
    "PER-GLB-BEN-ID": "🪪", // ID Card

    // Vehicle documents
    "VEH-GLB-RID-VR": "📋", // Vehicle Registration
    "VEH-GLB-RID-INS": "📄", // Vehicle Insurance
    "VEH-GLB-RID-TC": "📋", // Traffic Clearance

    // Selfie/Photo
    "PER-GLB-BEN-SF": "📸", // Selfie
    "PER-GLB-BEN-PH": "📸", // Photo

    // Bank documents
    "FIN-GLB-RID-BA": "🏦", // Bank Account

    // License documents
    "PER-GLB-BEN-DL": "🚗", // Driver's License
    "PER-GLB-BEN-PR": "📋", // Professional Rider License
  };

  return iconMap[code] || "📄";
};

// Helper: Get badge class for requirement status
const getRequirementStatusBadge = (status) => {
  const statusMap = {
    not_submitted: "secondary",
    pending_review: "warning",
    fulfilled: "success",
    approved: "success",
    rejected: "danger",
    expired: "secondary",
    resubmission_required: "warning",
  };

  return statusMap[status] || "secondary";
};

// Helper: Get readable label for requirement status
const getRequirementStatusLabel = (status) => {
  const labelMap = {
    not_submitted: "Not Uploaded",
    pending_review: "Under Review",
    fulfilled: "Approved",
    approved: "Approved",
    rejected: "Rejected",
    expired: "Expired",
    resubmission_required: "Resubmit",
  };

  return labelMap[status] || "Not Uploaded";
};

// Navigation Methods
const uploadDocuments = () => {
  if (auth.rider?.kyc_subject_id) {
    router.push({
      name: "KycDocuments",
      query: { kyc_subject_id: auth.rider.kyc_subject_id },
    });
  } else {
    console.error("KYC Subject ID not available");
  }
};

const continueOnboarding = () => {
  router.push({ name: "Profile" });
};

const contactSupport = () => {
  router.push({ name: "Support" });
};

// Handle card component actions
const handleCardAction = (action) => {
  console.log("[Dashboard] Card action triggered:", action);
  // Route actions based on card type
  switch (action) {
    case "view-tier-benefits":
      router.push({ name: "Performance" });
      break;
    case "view-earnings":
      router.push({ name: "Earnings" });
      break;
    case "view-orders":
      router.push({ name: "Orders" });
      break;
    default:
      console.log("Action not mapped:", action);
  }
};

const resendVerificationEmail = async () => {
  try {
    // Call API to resend verification email
    // Note: This needs to be implemented in auth service
    // For now, trigger refresh of rider profile which will re-send
    await auth.loadRider();
    ui.addToast({
      type: "success",
      message: TOAST_MESSAGES.AUTH.EMAIL_VERIFICATION_RESENT,
      timeout: 4000,
      dedupeKey: "email_resent",
    });
  } catch (error) {
    console.error("Failed to resend verification email:", error);
    ui.addToast({
      type: "error",
      message: error.message || TOAST_MESSAGES.AUTH.EMAIL_VERIFICATION_SENT,
      timeout: 5000,
    });
  }
};

const checkEmail = () => {
  // User manually checks email - no API call needed
  ui.addToast({
    type: "info",
    message: TOAST_MESSAGES.AUTH.EMAIL_CHECK_REMINDER,
    timeout: 5000,
    dedupeKey: "check_email_reminder",
  });
};

const goToFinancials = () => {
  router.push({ name: "Financials" });
};

const goToVehicles = () => {
  router.push({ name: "VehicleRegistration" });
};

const formatActivityDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Helper: Get account age in days
const getAccountAge = () => {
  if (!rider.value?.created_at) {
    return "Not available";
  }
  const createdDate = new Date(rider.value.created_at);
  const now = new Date();
  const diffTime = Math.abs(now - createdDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return `${diffDays} day${diffDays !== 1 ? "s" : ""}`;
};

const primaryVehicle = computed(() => {
  if (!vehicles.value || vehicles.value.length === 0) {
    return null;
  }
  // Return active vehicle or first vehicle
  return (
    vehicles.value.find((v) => v.status?.code === "active") || vehicles.value[0]
  );
});

// Calculate vehicle completion status
const isProfileComplete = computed(() => {
  if (!rider.value?.user) return false;
  const user = rider.value.user;
  // Check if all required profile fields are filled
  return (
    user.first_name &&
    user.last_name &&
    user.email &&
    user.phone &&
    String(user.first_name).trim() &&
    String(user.last_name).trim() &&
    String(user.email).trim() &&
    String(user.phone).trim()
  );
});

const vehicleCompletion = computed(() => {
  if (!primaryVehicle.value) {
    return {
      percentage: 0,
      totalFields: 0,
      filledFields: 0,
      missingFields: [],
      isComplete: false,
    };
  }

  const vehicle = primaryVehicle.value;
  const requiredFields = [
    "vehicle_type",
    "plate_number",
    "make",
    "model",
    "year",
    "color",
  ];
  const optionalFields = [];

  const filledCount = requiredFields.filter(
    (field) => vehicle[field] && String(vehicle[field]).trim(),
  ).length;
  const missingFields = requiredFields.filter(
    (field) => !vehicle[field] || !String(vehicle[field]).trim(),
  );

  const percentage = Math.round((filledCount / requiredFields.length) * 100);
  const isComplete = missingFields.length === 0;

  return {
    percentage,
    totalFields: requiredFields.length,
    filledFields: filledCount,
    missingFields,
    isComplete,
  };
});
</script>

<style scoped>
.dashboard {
  padding: 0.5rem 2rem 2rem 2rem;
  max-width: 1400px;
  margin: 0 auto;
  background: var(--kpy-bg-light, #f8fafc);
  min-height: calc(100vh - 64px);
}

/* Loading State */
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1.5rem;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e5e7eb;
  border-top-color: var(--kpy-primary, #0a3161);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ============================================
   PROFESSIONAL PROGRESS TRACKER - FIXED
   ============================================ */

.progress-indicator {
  display: flex;
  justify-content: center;
  margin-bottom: 1.5rem;
  margin-top: 0;
  padding: 2rem 1.5rem;
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.progress-track {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  width: 100%;
  max-width: 900px;
  gap: 0;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  position: relative;
  flex: 0 0 auto;
  min-width: 140px;
}

/* Step Label (Above Circle) */
.step-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #64748b;
  text-align: center;
  line-height: 1.3;
  letter-spacing: 0.3px;
  word-break: break-word;
  min-height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.5rem;
  order: -1;
  transition: all 0.3s ease;
}

.step-active .step-label {
  color: var(--kpy-primary, #0a3161);
  font-weight: 700;
  font-size: 0.9375rem;
}

.step-complete .step-label {
  color: var(--kpy-success, #22c55e);
  font-weight: 600;
}

/* Step Circle */
.step-circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: white;
  border: 3px solid #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 700;
  color: #94a3b8;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 2;
  position: relative;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.08);
}

.step-active .step-circle {
  background: linear-gradient(135deg, var(--kpy-primary, #0a3161), #1e5a8e);
  color: white;
  border-color: var(--kpy-primary, #0a3161);
  box-shadow:
    0 6px 20px rgba(10, 49, 97, 0.3),
    inset 0 1px 2px rgba(255, 255, 255, 0.1);
  transform: scale(1.1);
}

.step-complete .step-circle {
  background: var(--kpy-success, #22c55e);
  color: white;
  border-color: var(--kpy-success, #22c55e);
  box-shadow:
    0 6px 20px rgba(34, 197, 94, 0.25),
    inset 0 1px 2px rgba(255, 255, 255, 0.15);
}

/* Connecting Line Between Steps */
.step-line {
  flex: 1;
  height: 3px;
  background: #e2e8f0;
  position: relative;
  margin: 0 -8px;
  min-width: 60px;
  transition: all 0.3s ease;
  border-radius: 2px;
}

.line-complete {
  background: linear-gradient(
    90deg,
    var(--kpy-success, #22c55e) 0%,
    #16a34a 100%
  );
  box-shadow: 0 2px 8px rgba(34, 197, 94, 0.2);
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .progress-indicator {
    padding: 1.5rem 1rem;
  }

  .progress-track {
    max-width: 100%;
    gap: 0;
  }

  .step {
    min-width: 100px;
  }

  .step-label {
    font-size: 0.75rem;
    min-height: 32px;
  }

  .step-circle {
    width: 48px;
    height: 48px;
    font-size: 1.125rem;
  }

  .step-line {
    min-width: 40px;
    margin: 0 -6px;
  }
}

@media (max-width: 480px) {
  .progress-track {
    flex-direction: column;
    gap: 1.5rem;
  }

  .step {
    flex-direction: row;
    min-width: 100%;
    gap: 1rem;
  }

  .step-label {
    order: 0;
    text-align: left;
    flex: 1;
  }

  .step-circle {
    order: -1;
  }

  .step-line {
    display: none;
  }
}

/* ============================================
   REST OF THE STYLES (UNCHANGED)
   ============================================ */

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2.5rem;
  padding: 2rem;
  background: linear-gradient(
    135deg,
    var(--kpy-primary, #0a3161) 0%,
    #1e5a8e 100%
  );
  border-radius: 16px;
  color: white;
  box-shadow: 0 8px 24px rgba(10, 49, 97, 0.15);
  animation: slideDown 0.4s ease-out;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.dashboard-header h1 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  letter-spacing: -0.5px;
}

.dashboard-header p {
  font-size: 0.95rem;
  opacity: 0.9;
  margin: 0;
}

.header-badge {
  display: flex;
  align-items: center;
}

.status-badge {
  padding: 0.625rem 1.25rem;
  border-radius: 10px;
  font-size: 0.8125rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.75px;
  white-space: nowrap;
}

.status-email_verification {
  background: rgba(59, 130, 246, 0.25);
  color: #bfdbfe;
  border: 1px solid rgba(59, 130, 246, 0.4);
}

.status-email_verified {
  background: rgba(251, 191, 36, 0.25);
  color: #fef3c7;
  border: 1px solid rgba(251, 191, 36, 0.4);
}

.status-kyc_under_review {
  background: rgba(139, 92, 246, 0.25);
  color: #ede9fe;
  border: 1px solid rgba(139, 92, 246, 0.4);
}

.status-onboarding {
  background: rgba(34, 197, 94, 0.25);
  color: #dcfce7;
  border: 1px solid rgba(34, 197, 94, 0.4);
}

.status-active {
  background: rgba(34, 197, 94, 0.25);
  color: #dcfce7;
  border: 1px solid rgba(34, 197, 94, 0.4);
}

.status-suspended {
  background: rgba(239, 68, 68, 0.25);
  color: #fee2e2;
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--kpy-primary, #0a3161);
  margin: 2rem 0 1.5rem 0;
  padding-bottom: 0.875rem;
  border-bottom: 3px solid var(--kpy-primary, #0a3161);
}

.section-badge {
  background: var(--kpy-primary, #0a3161);
  color: white;
  font-size: 0.75rem;
  padding: 0.5rem 1rem;
  border-radius: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

.cards-container {
  animation: fadeIn 0.4s ease-out;
}

.card-grid {
  display: grid;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.card-grid-3col {
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  @media (max-width: 1400px) {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.card-grid-2col {
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
}

.card-grid-1col {
  grid-template-columns: 1fr;
}

.card-grid-sidebar {
  grid-template-columns: 1fr 2fr;
  gap: 1.5rem;
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

.card-grid-sidebar > * {
  min-width: 0;
  overflow: hidden;
}

/* Info Card Styles */
.info-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: all 0.3s ease;
}

.info-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.info-card.error-card {
  border-left: 4px solid #ef4444;
}

.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #f8fafc 0%, #f0f4f8 100%);
  border-bottom: 1px solid #e5e7eb;
}

.card-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--kpy-primary, #0a3161);
}

.card-body {
  padding: 1.5rem;
  overflow: hidden;
}

.card-body > *:last-child {
  margin-bottom: 0;
}

.card-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.card-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--kpy-primary, #0a3161);
  margin-bottom: 1rem;
}

.card-hint {
  font-size: 0.9rem;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 1.25rem;
}

.card-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

/* Button Styles */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}

.btn-primary {
  background: linear-gradient(135deg, var(--kpy-primary, #0a3161), #1e5a8e);
  color: white;
  box-shadow: 0 4px 12px rgba(10, 49, 97, 0.25);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(10, 49, 97, 0.35);
}

.btn-secondary {
  background: white;
  color: var(--kpy-primary, #0a3161);
  border: 2px solid var(--kpy-primary, #0a3161);
}

.btn-secondary:hover {
  background: #f0f4f8;
}

/* Alert Styles */
.alert {
  padding: 1rem 1.25rem;
  border-radius: 10px;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  animation: slideDown 0.3s ease-out;
}

.alert-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.alert-warning {
  background: #fff3e0;
  border-left: 4px solid var(--kpy-warning, #f59e0b);
  color: #b76e00;
}

.alert-info {
  background: #eff6ff;
  border-left: 4px solid var(--kpy-info, #3b82f6);
  color: #1e40af;
}

.alert-success {
  background: #f0fdf4;
  border-left: 4px solid var(--kpy-success, #22c55e);
  color: #166534;
}

.alert-danger {
  background: #fee2e2;
  border-left: 4px solid var(--kpy-error, #ef4444);
  color: #991b1b;
}

/* KYC Progress */
.kyc-progress {
  margin-bottom: 1.5rem;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.75rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #22c55e, #10b981);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.9rem;
  color: #64748b;
  margin: 0;
}

/* Documents List */
.documents-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.document-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.badge {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.badge-pending {
  background: #fef3c7;
  color: #b76e00;
}

.badge-warning {
  background: #fed7aa;
  color: #92400e;
}

.badge-success,
.badge-approved {
  background: #dcfce7;
  color: #166534;
}

.badge-danger,
.badge-rejected {
  background: #fee2e2;
  color: #991b1b;
}

.badge-info {
  background: #dbeafe;
  color: #1e40af;
}

/* Onboarding Progress Container */
.progress-container {
  margin-bottom: 1.5rem;
}

.progress-steps {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.875rem;
  background: #f8fafc;
  border-radius: 8px;
  border-left: 3px solid #cbd5e1;
  transition: all 0.3s ease;
}

.step-item.completed {
  background: #f0fdf4;
  border-left-color: #22c55e;
}

.step-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-weight: 700;
  font-size: 1rem;
  flex-shrink: 0;
}

.step-item.completed .step-badge {
  background: #22c55e;
  color: white;
}

.step-item:not(.completed) .step-badge {
  background: #e5e7eb;
  color: #94a3b8;
}

.step-label {
  font-size: 0.9rem;
  font-weight: 500;
  color: #475569;
}

.step-item.completed .step-label {
  color: #166534;
  font-weight: 600;
}

/* Onboarding Tasks */
.onboarding-tasks {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  margin-bottom: 1.5rem;
}

.task-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.task-item.completed {
  background: #f0fdf4;
  border-color: #22c55e;
}

.task-item.pending {
  background: #fff3e0;
  border-color: #f59e0b;
}

.task-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-weight: 700;
  flex-shrink: 0;
  font-size: 0.9rem;
}

.task-item.completed .task-icon {
  background: #22c55e;
  color: white;
}

.task-item.pending .task-icon {
  background: #f59e0b;
  color: white;
}

.task-content {
  flex: 1;
}

.task-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: #1e293b;
}

.task-status {
  margin: 0.25rem 0 0 0;
  font-size: 0.85rem;
  color: #64748b;
}

/* Status Indicator Styles */
.status-indicator {
  margin-bottom: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  display: inline-block;
}

.status-indicator.success {
  background: #f0fdf4;
  border: 1px solid #22c55e;
}

.status-indicator.warning {
  background: #fff3e0;
  border: 1px solid #f59e0b;
}

.status-indicator.pending {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
}

/* Account Details & Vehicle Info */
.account-details,
.vehicle-info {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  margin-bottom: 1.25rem;
}

.detail-item {
  margin: 0;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.detail-item .label {
  font-weight: 600;
  color: #64748b;
  flex-shrink: 0;
  margin-right: 1rem;
}

.detail-item .value {
  color: #1e293b;
  font-weight: 500;
  text-align: right;
  flex: 1;
}

.detail-item .value.font-monospace {
  font-family: "Courier New", monospace;
  letter-spacing: 0.5px;
}

/* Profile Grid Styles */
.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.profile-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin: 0;
}

.field-value {
  font-size: 1rem;
  font-weight: 600;
  color: var(--kpy-primary, #0a3161);
  margin: 0;
}

.vehicle-count {
  margin-top: 0.5rem;
}

/* Vehicle Completion Status */
.completion-status {
  background: linear-gradient(135deg, #f8fafc 0%, #f0f4f8 100%);
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.status-header {
  font-size: 0.95rem;
  font-weight: 600;
}

.status-label {
  display: flex;
  align-items: center;
  color: #1e293b;
}

.percentage {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--kpy-primary, #0a3161);
}

/* Field Status List */
.field-status-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.field-status-list .detail-item {
  background: white;
  border: 1px solid #e5e7eb;
}

.field-status {
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #64748b;
  flex-shrink: 0;
  margin-right: 1rem;
  min-width: fit-content;
}

.field-status i {
  font-size: 0.95rem;
}

.mt-2 {
  margin-top: 0.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

/* Status Groups */
.status-group {
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.status-group:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.status-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.375rem;
}

.status-value {
  font-size: 1.1rem;
  font-weight: 600;
  color: #22c55e;
}

/* Stat Groups */
.stat-group {
  margin-bottom: 0.875rem;
  padding-bottom: 0.875rem;
  border-bottom: 1px solid #e5e7eb;
}

.stat-group:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.stat-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-bottom: 0.25rem;
  line-height: 1.2;
  word-break: break-word;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--kpy-primary, #0a3161);
  line-height: 1.3;
  word-break: break-word;
}

@media (max-width: 1024px) {
  .stat-value {
    font-size: 1.1rem;
  }

  .stat-label {
    font-size: 0.75rem;
  }
}

@media (max-width: 768px) {
  .stat-group {
    margin-bottom: 0.75rem;
    padding-bottom: 0.75rem;
  }

  .stat-value {
    font-size: 1rem;
  }

  .stat-label {
    font-size: 0.7rem;
  }
}

/* Settings List */
.settings-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.settings-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 0;
  border-bottom: 1px solid #e5e7eb;
  color: var(--kpy-primary, #0a3161);
  text-decoration: none;
  transition: all 0.3s ease;
  font-weight: 500;
  font-size: 0.95rem;
}

.settings-item:last-child {
  border-bottom: none;
}

.settings-item:hover {
  padding-right: 0.5rem;
  color: #1e5a8e;
}

/* Vehicle Not Registered State */
.vehicle-not-registered {
  text-align: center;
  padding: 1.5rem 0;
  min-height: 250px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.vehicle-not-registered .vehicle-icon {
  font-size: 3rem;
  opacity: 0.8;
}

.requirement-list {
  background: #f8fafc;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  text-align: left;
}

.requirement-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  background: white;
  border-radius: 6px;
  font-size: 0.85rem;
  color: #475569;
  border: 1px solid #e5e7eb;
}

.requirement-item i {
  min-width: 1rem;
  font-size: 1.1rem;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .dashboard {
    padding: 1rem;
  }

  .dashboard-header {
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem;
  }

  .dashboard-header h1 {
    font-size: 1.5rem;
  }

  .section-title {
    font-size: 1.1rem;
  }

  .card-grid-2col {
    grid-template-columns: 1fr;
  }
}
</style>
