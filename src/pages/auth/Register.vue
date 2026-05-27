<template>
  <div class="auth-page">
    <!-- Left: Registration Form -->
    <div class="auth-left">
      <div class="auth-left-inner">
        <div class="auth-form-container">
          <!-- Logo -->
          <img src="/logo.gif" alt="JAMBOAPP Rider" class="auth-logo" />

          <div class="auth-header">
            <h2 class="auth-title">Create Your Rider Account</h2>
            <p class="auth-subtitle">Join JAMBOAPP and start earning today</p>
          </div>

          <!-- Step Indicator -->
          <div class="registration-steps mb-4">
            <div
              class="step-item"
              :class="{ active: currentStep >= 1, completed: currentStep > 1 }"
            >
              <div class="step-number">1</div>
              <div class="step-label">Account</div>
            </div>
            <div
              class="step-divider"
              :class="{ active: currentStep > 1 }"
            ></div>
            <div
              class="step-item"
              :class="{ active: currentStep >= 2, completed: currentStep > 2 }"
            >
              <div class="step-number">2</div>
              <div class="step-label">Profile</div>
            </div>
            <div
              class="step-divider"
              :class="{ active: currentStep > 2 }"
            ></div>
            <div class="step-item" :class="{ active: currentStep >= 3 }">
              <div class="step-number">3</div>
              <div class="step-label">Verify</div>
            </div>
          </div>

          <!-- Error Alert -->
          <div
            v-if="error"
            class="alert alert-danger alert-dismissible fade show"
            role="alert"
          >
            <i class="bi bi-exclamation-circle me-2"></i>
            {{ error }}
            <button
              type="button"
              class="btn-close"
              @click="error = ''"
            ></button>
          </div>

          <!-- Success Alert -->
          <div
            v-if="successMessage"
            class="alert alert-success alert-dismissible fade show"
            role="alert"
          >
            <i class="bi bi-check-circle me-2"></i>
            {{ successMessage }}
            <button
              type="button"
              class="btn-close"
              @click="successMessage = ''"
            ></button>
          </div>

          <!-- Step 1: Account Creation -->
          <form
            v-if="currentStep === 1"
            @submit.prevent="goToStep2"
            class="registration-form"
            autocomplete="off"
          >
            <h5 class="mb-3 fw-600">Account Details</h5>

            <!-- Email -->
            <div class="mb-3">
              <label for="email" class="form-label small fw-600"
                >Email <span class="text-danger">*</span></label
              >
              <input
                id="email"
                v-model="form.email"
                type="email"
                required
                class="form-control"
                placeholder="your@email.com"
                :class="{ 'is-invalid': errors.email }"
                autocomplete="email"
              />
              <div v-if="errors.email" class="invalid-feedback d-block small">
                {{ errors.email[0] }}
              </div>
            </div>

            <!-- Password -->
            <div class="mb-2">
              <label for="password" class="form-label small fw-600"
                >Password <span class="text-danger">*</span></label
              >
              <div class="password-input-wrapper">
                <input
                  id="password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  minlength="8"
                  class="form-control"
                  placeholder="Min. 8 characters"
                  :class="{ 'is-invalid': errors.password }"
                  @input="updatePasswordStrength"
                />
                <button
                  type="button"
                  class="password-toggle-btn"
                  @click="showPassword = !showPassword"
                  tabindex="-1"
                  aria-label="Toggle password visibility"
                >
                  <i :data-show="showPassword"></i>
                </button>
              </div>
              <div
                v-if="errors.password"
                class="invalid-feedback d-block small"
              >
                {{ errors.password[0] }}
              </div>
              <!-- Password Strength Indicator -->
              <div v-if="form.password" class="password-strength mt-2">
                <div class="strength-bar">
                  <div
                    class="strength-fill"
                    :class="`strength-${passwordStrengthLevel}`"
                    :style="{ width: passwordStrengthPercent + '%' }"
                  ></div>
                </div>
                <small :class="`text-${getStrengthTextColor}`">{{
                  passwordStrengthText
                }}</small>
              </div>
            </div>

            <!-- Confirm Password -->
            <div class="mb-3">
              <label for="password_confirm" class="form-label small fw-600"
                >Confirm Password <span class="text-danger">*</span></label
              >
              <div class="password-input-wrapper">
                <input
                  id="password_confirm"
                  v-model="form.password_confirm"
                  :type="showPasswordConfirm ? 'text' : 'password'"
                  required
                  minlength="8"
                  class="form-control"
                  placeholder="Repeat password"
                  :class="{
                    'is-invalid':
                      errors.password_confirm ||
                      (form.password_confirm &&
                        form.password !== form.password_confirm),
                  }"
                />
                <button
                  type="button"
                  class="password-toggle-btn"
                  @click="showPasswordConfirm = !showPasswordConfirm"
                  tabindex="-1"
                  aria-label="Toggle password visibility"
                >
                  <i :data-show="showPasswordConfirm"></i>
                </button>
              </div>
              <div
                v-if="
                  form.password_confirm &&
                  form.password !== form.password_confirm
                "
                class="invalid-feedback d-block small"
              >
                Passwords do not match
              </div>
            </div>

            <!-- Name Fields in Row -->
            <div class="row g-2 mb-3">
              <div class="col-6">
                <label for="first_name" class="form-label small fw-600"
                  >First Name</label
                >
                <input
                  id="first_name"
                  v-model="form.first_name"
                  type="text"
                  class="form-control"
                  placeholder="John"
                />
              </div>
              <div class="col-6">
                <label for="last_name" class="form-label small fw-600"
                  >Last Name</label
                >
                <input
                  id="last_name"
                  v-model="form.last_name"
                  type="text"
                  class="form-control"
                  placeholder="Doe"
                />
              </div>
            </div>

            <!-- Phone -->
            <div class="mb-4">
              <label for="phone_number" class="form-label small fw-600"
                >Phone</label
              >
              <input
                id="phone_number"
                v-model="form.phone_number"
                type="tel"
                class="form-control"
                placeholder="+254712345678"
              />
            </div>

            <button
              type="submit"
              class="btn btn-primary w-100"
              :disabled="
                isLoading ||
                !form.email ||
                !form.password ||
                form.password.length < 8 ||
                form.password !== form.password_confirm
              "
            >
              <span
                v-if="isLoading"
                class="spinner-border spinner-border-sm me-2"
              ></span>
              {{ isLoading ? "Validating..." : "Continue to Profile" }}
            </button>
          </form>

          <!-- Step 2: Rider Profile -->
          <form
            v-if="currentStep === 2"
            @submit.prevent="validateAndGoToStep3"
            class="registration-form"
            autocomplete="off"
          >
            <h5 class="mb-3 fw-600">Courier Profile & Location</h5>

            <!-- Rider Display Name -->
            <div class="mb-3">
              <label for="rider_name" class="form-label small fw-600"
                >Display Name <span class="text-danger">*</span></label
              >
              <input
                id="rider_name"
                v-model="form.rider_name"
                type="text"
                required
                class="form-control"
                placeholder="e.g., John's Delivery"
                :class="{ 'is-invalid': errors.rider_name }"
              />
              <div
                v-if="errors.rider_name"
                class="invalid-feedback d-block small"
              >
                {{ errors.rider_name[0] }}
              </div>
            </div>

            <!-- Country (MANDATORY) -->
            <div class="mb-3">
              <label for="country_id" class="form-label small fw-600"
                >Country <span class="text-danger">*</span></label
              >
              <select
                id="country_id"
                v-model="form.country_id"
                class="form-select"
                required
                @change="handleCountryChange"
                :class="{ 'is-invalid': errors.country_id }"
              >
                <option value="">Select Country...</option>
                <option
                  v-for="country in locationsStore.countries"
                  :key="country.country_id || country.id"
                  :value="country.country_id || country.id"
                >
                  {{ country.name }}
                </option>
              </select>
              <div
                v-if="errors.country_id"
                class="invalid-feedback d-block small"
              >
                {{ errors.country_id[0] }}
              </div>
              <small
                v-if="locationsStore.loading.countries"
                class="text-muted d-block mt-1"
              >
                <span class="spinner-border spinner-border-sm me-2"></span
                >Loading countries...
              </small>
            </div>

            <!-- Region/State -->
            <div class="mb-3">
              <label for="state_id" class="form-label small fw-600"
                >Region <span class="text-muted">(County/Province)</span></label
              >
              <select
                id="state_id"
                v-model="form.state_id"
                class="form-select"
                @change="handleStateChange"
                :disabled="!form.country_id || locationsStore.loading.states"
              >
                <option value="">Select Region...</option>
                <option
                  v-for="state in locationsStore.states"
                  :key="state.id"
                  :value="state.id"
                >
                  {{ state.name }}
                </option>
              </select>
              <small
                v-if="locationsStore.loading.states"
                class="text-muted d-block mt-1"
              >
                <span class="spinner-border spinner-border-sm me-2"></span
                >Loading regions...
              </small>
            </div>

            <!-- City -->
            <div class="mb-3">
              <label for="city_id" class="form-label small fw-600"
                >City <span class="text-muted">(Main City)</span></label
              >
              <select
                id="city_id"
                v-model="form.city_id"
                class="form-select"
                @change="handleCityChange"
                :disabled="!form.state_id || locationsStore.loading.cities"
              >
                <option value="">Select City...</option>
                <option
                  v-for="city in locationsStore.cities"
                  :key="city.id"
                  :value="city.id"
                >
                  {{ city.name }}
                </option>
              </select>
              <small
                v-if="locationsStore.loading.cities"
                class="text-muted d-block mt-1"
              >
                <span class="spinner-border spinner-border-sm me-2"></span
                >Loading cities...
              </small>
            </div>

            <!-- Town/Locality -->
            <div class="mb-3">
              <label for="town_id" class="form-label small fw-600"
                >Town <span class="text-muted">(Neighborhood/Area)</span></label
              >
              <select
                id="town_id"
                v-model="form.town_id"
                class="form-select"
                :disabled="!form.city_id || locationsStore.loading.towns"
              >
                <option value="">Select Town...</option>
                <option
                  v-for="town in locationsStore.towns"
                  :key="town.id"
                  :value="town.id"
                >
                  {{ town.name }}
                </option>
              </select>
              <small
                v-if="locationsStore.loading.towns"
                class="text-muted d-block mt-1"
              >
                <span class="spinner-border spinner-border-sm me-2"></span
                >Loading towns...
              </small>
            </div>

            <!-- Street Address -->
            <div class="mb-3">
              <label for="street_address" class="form-label small fw-600"
                >Street Address</label
              >
              <input
                id="street_address"
                v-model="form.street_address"
                type="text"
                class="form-control"
                placeholder="e.g., 123 Main Street"
              />
            </div>

            <!-- Vehicle Type (REQUIRED) -->
            <div class="mb-3">
              <label for="vehicle_type" class="form-label small fw-600"
                >Vehicle Type <span class="text-danger">*</span></label
              >
              <select
                id="vehicle_type"
                v-model="form.vehicle_type"
                class="form-select"
                required
                @change="handleVehicleTypeChange"
                :class="{ 'is-invalid': errors.vehicle_type }"
              >
                <option value="">Select Vehicle Type...</option>
                <option value="motorcycle">🏍️ Motorcycle</option>
                <option value="bicycle">🚴 Bicycle</option>
                <option value="car">🚗 Car</option>
              </select>
              <small class="text-muted d-block mt-1"
                >Your vehicle type determines which documents you'll need to
                upload</small
              >
              <div
                v-if="errors.vehicle_type"
                class="invalid-feedback d-block small"
              >
                {{ errors.vehicle_type[0] }}
              </div>
            </div>

            <!-- Required Documents Preview -->
            <div
              v-if="form.vehicle_type && form.country_id"
              class="mb-3 alert alert-info"
            >
              <div class="d-flex align-items-start">
                <i
                  class="bi bi-info-circle me-2 mt-1"
                  style="font-size: 1.2rem"
                ></i>
                <div>
                  <h6 class="mb-2">
                    Required Documents for {{ getVehicleTypeLabel() }}
                  </h6>
                  <div
                    v-if="loadingDocuments"
                    class="spinner-border spinner-border-sm"
                    role="status"
                  >
                    <span class="visually-hidden">Loading...</span>
                  </div>
                  <div v-else-if="requiredDocuments.length > 0" class="small">
                    <p class="mb-2 text-muted">
                      You'll need to upload these documents after registration:
                    </p>
                    <ul class="mb-0 ps-3">
                      <li
                        v-for="doc in requiredDocuments"
                        :key="doc.id || doc.docType.code"
                        class="mb-1"
                      >
                        <strong>{{ doc.docType.name }}</strong>
                        <span
                          v-if="doc.isMandatory"
                          class="badge bg-danger ms-1"
                          >Required</span
                        >
                        <span
                          v-if="doc.docType.requiresExpiry"
                          class="badge bg-warning text-dark ms-1"
                          >Expiry Date</span
                        >
                      </li>
                    </ul>
                  </div>
                  <div v-else class="text-muted small">
                    <p class="mb-0">
                      We'll show you the required documents once loaded.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div class="row g-2">
              <div class="col-6">
                <button
                  type="button"
                  class="btn btn-outline-secondary w-100"
                  @click="goToStep1"
                  :disabled="isLoading"
                >
                  <i class="bi bi-arrow-left me-1"></i>
                  Back
                </button>
              </div>
              <div class="col-6">
                <button
                  type="submit"
                  class="btn btn-primary w-100"
                  :disabled="
                    isLoading ||
                    !form.rider_name ||
                    !form.country_id ||
                    !form.vehicle_type
                  "
                >
                  <span
                    v-if="isLoading"
                    class="spinner-border spinner-border-sm me-2"
                  ></span>
                  {{ isLoading ? "Validating..." : "Next: Review" }}
                </button>
              </div>
            </div>
          </form>

          <!-- Step 3: Review & Confirm -->
          <div v-if="currentStep === 3" class="registration-form">
            <!-- Review Summary -->
            <h5 class="mb-4 fw-600">
              <i class="bi bi-clipboard-check me-2"></i>Review Your Information
            </h5>

            <!-- Account Section - Collapsible Edit -->
            <div class="mb-4 p-3 bg-light rounded border">
              <div
                class="d-flex justify-content-between align-items-center mb-3"
              >
                <h6 class="mb-0">
                  <i class="bi bi-person-circle me-2"></i>Account Details
                </h6>
                <button
                  type="button"
                  class="btn btn-sm btn-link"
                  @click="editSections.account = !editSections.account"
                >
                  <i
                    :class="
                      editSections.account ? 'bi-chevron-up' : 'bi-pencil'
                    "
                    class="bi me-1"
                  ></i>
                  {{ editSections.account ? "Done" : "Edit" }}
                </button>
              </div>

              <!-- View Mode -->
              <div v-if="!editSections.account">
                <div class="row mb-3">
                  <div class="col-12 mb-2">
                    <small class="text-muted">Email</small>
                    <p class="mb-0">
                      <strong>{{ form.email }}</strong>
                    </p>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-2">
                    <small class="text-muted">First Name</small>
                    <p class="mb-0">
                      <strong>{{ form.first_name }}</strong>
                    </p>
                  </div>
                  <div class="col-md-6 mb-2">
                    <small class="text-muted">Last Name</small>
                    <p class="mb-0">
                      <strong>{{ form.last_name }}</strong>
                    </p>
                  </div>
                </div>
              </div>

              <!-- Edit Mode -->
              <div v-else>
                <div class="row mb-3">
                  <div class="col-12 mb-3">
                    <label class="form-label small fw-600">Email</label>
                    <input
                      v-model="form.email"
                      type="email"
                      class="form-control"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label small fw-600">First Name</label>
                    <input
                      v-model="form.first_name"
                      type="text"
                      class="form-control"
                      placeholder="John"
                    />
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label small fw-600">Last Name</label>
                    <input
                      v-model="form.last_name"
                      type="text"
                      class="form-control"
                      placeholder="Doe"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Business Section - Collapsible Edit -->
            <div class="mb-4 p-3 bg-light rounded border">
              <div
                class="d-flex justify-content-between align-items-center mb-3"
              >
                <h6 class="mb-0">
                  <i class="bi bi-person-badge me-2"></i>Service Details
                </h6>
                <button
                  type="button"
                  class="btn btn-sm btn-link"
                  @click="editSections.business = !editSections.business"
                >
                  <i
                    :class="
                      editSections.business ? 'bi-chevron-up' : 'bi-pencil'
                    "
                    class="bi me-1"
                  ></i>
                  {{ editSections.business ? "Done" : "Edit" }}
                </button>
              </div>

              <!-- View Mode -->
              <div v-if="!editSections.business" class="row">
                <div class="col-md-6 mb-2">
                  <small class="text-muted">Display Name</small>
                  <p class="mb-0">
                    <strong>{{ form.rider_name }}</strong>
                  </p>
                </div>
                <div class="col-md-6 mb-2">
                  <small class="text-muted">Vehicle Type</small>
                  <p class="mb-0">
                    <strong>{{ getVehicleTypeLabel() }}</strong>
                  </p>
                </div>
              </div>

              <!-- Edit Mode -->
              <div v-else class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label small fw-600"
                    >Display Name <span class="text-danger">*</span></label
                  >
                  <input
                    v-model="form.rider_name"
                    type="text"
                    class="form-control"
                    placeholder="Your business/display name"
                  />
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label small fw-600"
                    >Vehicle Type <span class="text-danger">*</span></label
                  >
                  <select v-model="form.vehicle_type" class="form-select">
                    <option value="">Select Vehicle Type...</option>
                    <option value="motorcycle">🏍️ Motorcycle</option>
                    <option value="bicycle">🚴 Bicycle</option>
                    <option value="car">🚗 Car</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Location Section - Collapsible Edit -->
            <div class="mb-4 p-3 bg-light rounded border">
              <div
                class="d-flex justify-content-between align-items-center mb-3"
              >
                <h6 class="mb-0">
                  <i class="bi bi-geo-alt me-2"></i>Contact & Location
                </h6>
                <button
                  type="button"
                  class="btn btn-sm btn-link"
                  @click="editSections.location = !editSections.location"
                >
                  <i
                    :class="
                      editSections.location ? 'bi-chevron-up' : 'bi-pencil'
                    "
                    class="bi me-1"
                  ></i>
                  {{ editSections.location ? "Done" : "Edit" }}
                </button>
              </div>

              <!-- View Mode -->
              <div v-if="!editSections.location">
                <div class="row">
                  <div class="col-md-6 mb-2">
                    <small class="text-muted">Phone Number</small>
                    <p class="mb-0">
                      <strong>{{ form.phone_number || "Not provided" }}</strong>
                    </p>
                  </div>
                  <div class="col-md-6 mb-2">
                    <small class="text-muted">Country</small>
                    <p class="mb-0">
                      <strong>{{
                        locationsStore.countries.find(
                          (c) =>
                            String(c.country_id || c.id) ===
                            String(form.country_id),
                        )?.name ||
                        form.country_id ||
                        "Not selected"
                      }}</strong>
                    </p>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-2">
                    <small class="text-muted">Region/State</small>
                    <p class="mb-0">
                      <strong>{{
                        locationsStore.states.find(
                          (s) => String(s.id) === String(form.state_id),
                        )?.name ||
                        form.state_id ||
                        "Not selected"
                      }}</strong>
                    </p>
                  </div>
                  <div class="col-md-6 mb-2">
                    <small class="text-muted">City</small>
                    <p class="mb-0">
                      <strong>{{
                        locationsStore.cities.find(
                          (c) => String(c.id) === String(form.city_id),
                        )?.name ||
                        form.city_id ||
                        "Not selected"
                      }}</strong>
                    </p>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-2">
                    <small class="text-muted">Town/Area</small>
                    <p class="mb-0">
                      <strong>{{
                        locationsStore.towns.find(
                          (t) => String(t.id) === String(form.town_id),
                        )?.name ||
                        form.town_id ||
                        "Not selected"
                      }}</strong>
                    </p>
                  </div>
                  <div class="col-md-6 mb-2">
                    <small class="text-muted">Street Address</small>
                    <p class="mb-0">
                      <strong>{{
                        form.street_address || "Not provided"
                      }}</strong>
                    </p>
                  </div>
                </div>
              </div>

              <!-- Edit Mode -->
              <div v-else>
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label small fw-600">Phone Number</label>
                    <input
                      v-model="form.phone_number"
                      type="tel"
                      class="form-control"
                      placeholder="+256..."
                    />
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label small fw-600"
                      >Country <span class="text-danger">*</span></label
                    >
                    <select
                      v-model="form.country_id"
                      class="form-select"
                      @change="handleCountryChange"
                    >
                      <option value="">Select Country...</option>
                      <option
                        v-for="country in locationsStore.countries"
                        :key="country.country_id || country.id"
                        :value="country.country_id || country.id"
                      >
                        {{ country.name }}
                      </option>
                    </select>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label small fw-600">Region/State</label>
                    <select
                      v-model="form.state_id"
                      class="form-select"
                      @change="handleStateChange"
                      :disabled="!form.country_id"
                    >
                      <option value="">Select Region...</option>
                      <option
                        v-for="state in locationsStore.states"
                        :key="state.id"
                        :value="state.id"
                      >
                        {{ state.name }}
                      </option>
                    </select>
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label small fw-600">City</label>
                    <select
                      v-model="form.city_id"
                      class="form-select"
                      @change="handleCityChange"
                      :disabled="!form.state_id"
                    >
                      <option value="">Select City...</option>
                      <option
                        v-for="city in locationsStore.cities"
                        :key="city.id"
                        :value="city.id"
                      >
                        {{ city.name }}
                      </option>
                    </select>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label small fw-600">Town/Area</label>
                    <select
                      v-model="form.town_id"
                      class="form-select"
                      :disabled="!form.city_id"
                    >
                      <option value="">Select Town...</option>
                      <option
                        v-for="town in locationsStore.towns"
                        :key="town.id"
                        :value="town.id"
                      >
                        {{ town.name }}
                      </option>
                    </select>
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label small fw-600"
                      >Street Address</label
                    >
                    <input
                      v-model="form.street_address"
                      type="text"
                      class="form-control"
                      placeholder="123 Main Street"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Documents Info -->
            <div
              class="mb-4 alert alert-info"
              v-if="requiredDocuments.length > 0"
            >
              <i class="bi bi-file-earmark-check me-2"></i>
              <strong>Required Documents:</strong> You'll need to upload
              <span class="badge bg-info text-dark">{{
                requiredDocuments.length
              }}</span>
              documents after registration.
              <small class="d-block mt-2 text-muted">
                Documents required:
                <span v-for="(doc, idx) in requiredDocuments" :key="idx">
                  {{ doc.docType.name
                  }}<span v-if="idx < requiredDocuments.length - 1">, </span>
                </span>
              </small>
            </div>

            <!-- Action Buttons -->
            <div class="row g-2">
              <div class="col-6">
                <button
                  type="button"
                  class="btn btn-outline-secondary w-100"
                  @click="goBackToStep2"
                  :disabled="isLoading"
                >
                  <i class="bi bi-arrow-left me-1"></i>
                  Back to Step 2
                </button>
              </div>
              <div class="col-6">
                <button
                  type="button"
                  @click="confirmAndRegister"
                  class="btn btn-primary w-100"
                  :disabled="isLoading"
                >
                  <span
                    v-if="isLoading"
                    class="spinner-border spinner-border-sm me-2"
                  ></span>
                  {{ isLoading ? "Creating Account..." : "Confirm & Register" }}
                </button>
              </div>
            </div>
          </div>

          <!-- Step 4: Email Verification Confirmation -->
          <div v-if="currentStep === 4" class="registration-form text-center">
            <div class="mb-4">
              <i
                class="bi bi-envelope-check text-success"
                style="font-size: 3rem"
              ></i>
            </div>

            <h4 class="mb-3">✅ Registration Successful!</h4>
            <p class="text-muted mb-4">
              Thank you for registering as a rider. We've sent a verification
              email to:
              <br />
              <strong>{{ form.email }}</strong>
            </p>

            <div class="alert alert-warning mb-4">
              <h6 class="alert-heading mb-2">📋 Complete Your Onboarding:</h6>
              <ol class="text-start mb-0 small" style="padding-left: 1.5rem">
                <li>✉️ Verify email</li>
                <li>
                  🆔 Upload KYC documents
                  <span v-if="requiredDocuments.length > 0" class="text-muted">
                    ({{
                      requiredDocuments.map((d) => d.docType.name).join(", ")
                    }})
                  </span>
                </li>
                <li>💰 Add payout account details</li>
                <li>🚗 Register your vehicle</li>
                <li>⏳ Await admin approval (24-48 hrs)</li>
              </ol>
            </div>

            <router-link to="/login" class="btn btn-primary w-100 mb-3">
              Go to Login
            </router-link>

            <p class="text-muted mb-0 small">
              Questions? Contact support at
              <a href="mailto:support@jamboapp.com">support@jamboapp.com</a>
            </p>
          </div>

          <!-- Login Link -->
          <p v-if="currentStep !== 3" class="text-muted text-center mt-4 mb-0">
            Already have an account?
            <router-link to="/login" class="text-primary fw-bold">
              Sign In
            </router-link>
          </p>
        </div>
      </div>
    </div>

    <!-- Right: Image Section -->
    <div class="auth-right d-none d-md-block">
      <div class="auth-right-overlay">
        <div class="welcome-content">
          <div class="welcome-badge mb-4">
            <i class="bi bi-award-fill"></i>
            <span>Join 10,000+ Active Riders</span>
          </div>

          <h1 class="welcome-title">Earn on Your Schedule</h1>

          <p class="welcome-text">
            Start delivering with JAMBOAPP and earn competitive rates, bonuses,
            and flexible working hours.
          </p>

          <ul class="features-list">
            <li>
              <i class="bi bi-check-circle-fill"></i>
              <span>Flexible working hours</span>
            </li>
            <li>
              <i class="bi bi-check-circle-fill"></i>
              <span>Earn money on your schedule</span>
            </li>
            <li>
              <i class="bi bi-check-circle-fill"></i>
              <span>Weekly payouts</span>
            </li>
            <li>
              <i class="bi bi-check-circle-fill"></i>
              <span>24/7 support team</span>
            </li>
            <li>
              <i class="bi bi-check-circle-fill"></i>
              <span>Performance bonuses</span>
            </li>
          </ul>
        </div>
      </div>
      <img
        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80&auto=format&fit=crop"
        alt="Rider background"
        class="auth-image"
      />
      <div class="auth-image-overlay"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import { useLocationsStore } from "@/stores/locations";
import { useUiStore } from "@/stores/ui";
import { kycService } from "@/api/kyc.service";
import { authService } from "@/api/auth.service";

const router = useRouter();
const locationsStore = useLocationsStore();
const uiStore = useUiStore();
const currentStep = ref(1);
const isLoading = ref(false);
const error = ref("");
const successMessage = ref("");
const showPassword = ref(false);
const showPasswordConfirm = ref(false);
const loadingDocuments = ref(false);
const requiredDocuments = ref([]);

const form = reactive({
  email: "",
  password: "",
  password_confirm: "",
  first_name: "",
  last_name: "",
  phone_number: "",
  rider_name: "",
  country_id: "",
  state_id: "",
  city_id: "",
  town_id: "",
  street_address: "",
  vehicle_type: "",
});

// Track which sections are in edit mode on Step 3
const editSections = reactive({
  account: false,
  business: false,
  location: false,
});

const errors = reactive({
  email: null,
  password: null,
  password_confirm: null,
  rider_name: null,
  country_id: null,
  vehicle_type: null,
});

const passwordStrength = ref(0);

const updatePasswordStrength = () => {
  let strength = 0;
  const pwd = form.password;

  if (pwd.length >= 8) strength += 20;
  if (pwd.length >= 12) strength += 20;
  if (/[a-z]/.test(pwd)) strength += 15;
  if (/[A-Z]/.test(pwd)) strength += 15;
  if (/[0-9]/.test(pwd)) strength += 15;
  if (/[^a-zA-Z0-9]/.test(pwd)) strength += 15;

  passwordStrength.value = Math.min(strength, 100);
};

const passwordStrengthPercent = computed(() => passwordStrength.value);

const passwordStrengthLevel = computed(() => {
  if (passwordStrength.value < 40) return "weak";
  if (passwordStrength.value < 70) return "fair";
  if (passwordStrength.value < 90) return "good";
  return "strong";
});

const getStrengthTextColor = computed(() => {
  if (passwordStrength.value < 40) return "danger";
  if (passwordStrength.value < 70) return "warning";
  return "success";
});

const passwordStrengthText = computed(() => {
  if (passwordStrength.value < 40) return "Weak password";
  if (passwordStrength.value < 70) return "Fair password";
  if (passwordStrength.value < 90) return "Good password";
  return "Strong password";
});

const goToStep1 = () => {
  currentStep.value = 1;
  error.value = "";
};

const handleCountryChange = async () => {
  form.state_id = "";
  form.city_id = "";
  form.town_id = "";
  locationsStore.clearStates();
  // Don't fetch documents here - let vehicle_type change handler do it
  // to avoid duplicate fetches

  if (!form.country_id) {
    return;
  }

  try {
    await locationsStore.fetchStates(form.country_id);
  } catch (err) {
    error.value = "Failed to load regions. Please try again.";
  }
};

const handleStateChange = async () => {
  form.city_id = "";
  form.town_id = "";
  locationsStore.clearCities();

  if (!form.state_id) {
    return;
  }

  try {
    await locationsStore.fetchCities(form.state_id);
  } catch (err) {
    error.value = "Failed to load cities. Please try again.";
  }
};

const handleCityChange = async () => {
  form.town_id = "";
  locationsStore.clearTowns();

  if (!form.city_id) {
    return;
  }

  try {
    await locationsStore.fetchTowns(form.city_id);
  } catch (err) {
    error.value = "Failed to load towns. Please try again.";
  }
};

const handleVehicleTypeChange = async () => {
  if (form.vehicle_type && form.country_id) {
    await fetchRequiredDocuments();
  } else {
    requiredDocuments.value = [];
  }
};

const fetchRequiredDocuments = async () => {
  loadingDocuments.value = true;
  try {
    console.log(
      `[Register] Fetching requirements for vehicle_type=${form.vehicle_type}, country=${form.country_id}`,
    );

    const result = await kycService.getRequiredDocuments(
      form.vehicle_type,
      form.country_id,
    );

    console.log("[Register] API Response:", result);

    if (result.error) {
      console.error("[Register] API returned error:", result.error);
      requiredDocuments.value = [];
    } else if (result.requirements && Array.isArray(result.requirements)) {
      console.log("[Register] Raw requirements from API:", result.requirements);

      const formatted = kycService.formatRequirements(result.requirements);
      console.log("[Register] Formatted requirements:", formatted);

      // Deduplicate documents by code to avoid showing duplicates
      const seenDocs = new Set();
      const deduplicated = formatted.filter((doc) => {
        const key = doc.docType.code;
        if (seenDocs.has(key)) {
          console.log(`[Register] Filtering duplicate: ${doc.docType.name}`);
          return false;
        }
        seenDocs.add(key);
        return true;
      });

      // Sort by order, handle missing order property
      requiredDocuments.value = deduplicated.sort((a, b) => {
        const orderA = a.order || 999;
        const orderB = b.order || 999;
        return orderA - orderB;
      });

      console.log(
        "[Register] Final documents to display (deduplicated):",
        requiredDocuments.value,
      );
    } else {
      console.warn("[Register] Unexpected response format:", result);
      requiredDocuments.value = [];
    }
  } catch (err) {
    console.error("[Register] Error fetching requirements:", err);
    requiredDocuments.value = [];
  } finally {
    loadingDocuments.value = false;
  }
};

const getVehicleTypeLabel = () => {
  const labels = {
    motorcycle: "🏍️ Motorcycle",
    bicycle: "🚴 Bicycle",
    car: "🚗 Car",
  };
  return labels[form.vehicle_type] || form.vehicle_type;
};

onMounted(async () => {
  try {
    await locationsStore.fetchCountries();
  } catch (err) {
    console.error("[Register] Failed to load countries:", err);
    error.value = "Failed to load countries. Please refresh the page.";
    // Only show toast on actual error, not a banner alert
    uiStore.addToast({
      type: "error",
      message: "Failed to load countries. Please refresh the page.",
      timeout: 5000,
    });
  }
});

const goToStep2 = async () => {
  error.value = "";
  errors.email = null;
  errors.password = null;
  errors.password_confirm = null;

  if (!form.email || !form.password || !form.password_confirm) {
    error.value = "Please fill in all required fields";
    return;
  }

  if (form.password.length < 8) {
    error.value = "Password must be at least 8 characters";
    return;
  }

  if (form.password !== form.password_confirm) {
    error.value = "Passwords do not match";
    return;
  }

  currentStep.value = 2;
};

const validateAndGoToStep3 = async () => {
  error.value = "";
  errors.rider_name = null;
  errors.country_id = null;
  errors.vehicle_type = null;

  if (!form.rider_name) {
    error.value = "Please enter your display name";
    return;
  }

  if (!form.country_id) {
    error.value = "Please select your country";
    return;
  }

  if (!form.vehicle_type) {
    error.value = "Please select your vehicle type";
    return;
  }

  // Just go to review step - validation passed
  currentStep.value = 3;
};

const confirmAndRegister = async () => {
  error.value = "";
  isLoading.value = true;

  try {
    const payload = {
      email: form.email,
      password: form.password,
      password_confirm: form.password_confirm,
      first_name: form.first_name,
      last_name: form.last_name,
      phone_number: form.phone_number,
      rider_name: form.rider_name,
      country_id: parseInt(form.country_id),
      vehicle_type: form.vehicle_type,
    };

    if (form.state_id) payload.state_id = parseInt(form.state_id);
    if (form.city_id) payload.city_id = parseInt(form.city_id);
    if (form.town_id) payload.town_id = parseInt(form.town_id);
    if (form.street_address) payload.street = form.street_address;

    console.log("[Register] Submitting registration payload:", payload);

    const response = await authService.selfRegisterRider(payload);

    console.log("[Register] Registration response:", response);

    if (response.status === 201) {
      successMessage.value =
        "Account created successfully! Check your email for verification link.";
      uiStore.addToast({
        type: "success",
        message:
          "✅ Registration successful! Please verify your email to activate your account.",
        timeout: 5000,
      });
      currentStep.value = 4;
    }
  } catch (e) {
    console.error("[Register] Registration error:", e);
    console.error("[Register] Error response:", e?.response);

    const resp = e?.response;
    const data = resp?.data || {};

    console.log("[Register] Error data:", data);
    console.log("[Register] Error status:", resp?.status);

    // Try different error formats
    let errorMsg = null;

    // Format 1: {error: "message"} - backend returns single error
    if (data.error) {
      errorMsg = data.error;
    }
    // Format 2: {detail: "message"} - DRF default format
    else if (data.detail) {
      errorMsg = data.detail;
    }
    // Format 3: {errors: {field: [messages]}} - validation errors
    else if (data.errors) {
      const errors_obj = data.errors;
      if (errors_obj.email) {
        errorMsg = Array.isArray(errors_obj.email)
          ? errors_obj.email[0]
          : errors_obj.email;
      } else if (errors_obj.password) {
        errorMsg = Array.isArray(errors_obj.password)
          ? errors_obj.password[0]
          : errors_obj.password;
      } else if (errors_obj.password_confirm) {
        errorMsg = Array.isArray(errors_obj.password_confirm)
          ? errors_obj.password_confirm[0]
          : errors_obj.password_confirm;
      } else if (errors_obj.rider_name) {
        errorMsg = Array.isArray(errors_obj.rider_name)
          ? errors_obj.rider_name[0]
          : errors_obj.rider_name;
      } else if (errors_obj.country_id) {
        errorMsg = Array.isArray(errors_obj.country_id)
          ? errors_obj.country_id[0]
          : errors_obj.country_id;
      } else if (errors_obj.vehicle_type) {
        errorMsg = Array.isArray(errors_obj.vehicle_type)
          ? errors_obj.vehicle_type[0]
          : errors_obj.vehicle_type;
      } else {
        errorMsg = "Validation error. Please check your information.";
      }
    }
    // Default error message
    else {
      errorMsg = "Registration failed. Please try again.";
    }

    error.value = errorMsg;

    // Show error toast
    uiStore.addToast({
      type: "error",
      message: errorMsg,
      timeout: 5000,
    });
  } finally {
    isLoading.value = false;
  }
};

const goBackToStep2 = () => {
  error.value = "";
  currentStep.value = 2;
};
</script>

<style scoped>
/* Prevent browser autocomplete from showing address save dialog */
:-webkit-autofill,
:-webkit-autofill:hover,
:-webkit-autofill:focus {
  box-shadow: 0 0 0 1000px white inset !important;
}

.auth-page {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
}

/* Left Side - Registration Form */
.auth-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: white;
  overflow-y: auto;
}

.auth-left-inner {
  max-width: 420px;
  width: 100%;
}

/* Form Container */
.auth-form-container {
  background: white;
  padding: 40px;
  border-radius: 20px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.05);
}

/* Logo moved inside form */
.auth-logo {
  display: block;
  margin: 0 auto 30px;
  width: 100px;
  height: 100px;
  padding: 20px;
  object-fit: contain;
  border-radius: 24px;
}

.auth-header {
  text-align: center;
  margin-bottom: 32px;
}

.auth-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a237e;
  margin-bottom: 12px;
}

.auth-subtitle {
  color: #666;
  font-size: 0.95rem;
  line-height: 1.5;
  max-width: 320px;
  margin: 0 auto;
}

/* Step Indicator */
.registration-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 32px;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e9ecef;
  color: #6c757d;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.3s ease;
}

.step-item.active .step-number {
  background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(26, 35, 126, 0.3);
}

.step-item.completed .step-number {
  background: #10b981;
  color: white;
}

.step-label {
  font-size: 0.75rem;
  color: #6c757d;
  font-weight: 500;
}

.step-divider {
  flex: 1;
  max-width: 30px;
  height: 2px;
  background: #e9ecef;
  transition: background 0.3s ease;
}

.step-divider.active {
  background: linear-gradient(90deg, #1a237e 0%, #283593 100%);
}

/* Form Elements */
.form-control,
.form-select {
  padding: 12px 16px;
  border-radius: 12px;
  border: 2px solid #e0e0e0;
  transition: all 0.3s ease;
  font-size: 0.95rem;
}

.form-control:focus,
.form-select:focus {
  border-color: #1a237e;
  box-shadow: 0 0 0 3px rgba(26, 35, 126, 0.1);
  outline: none;
}

.form-control.is-invalid,
.form-select.is-invalid {
  border-color: #dc3545;
}

.form-control.is-invalid:focus,
.form-select.is-invalid:focus {
  box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.1);
}

.form-label {
  margin-bottom: 6px;
  color: #333;
  font-weight: 500;
}

/* Password Input Wrapper */
.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: stretch;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.3s ease;
}

.password-input-wrapper:focus-within {
  border-color: #1a237e;
  box-shadow: 0 0 0 3px rgba(26, 35, 126, 0.1);
}

.password-input-wrapper .form-control {
  flex: 1;
  border: none;
  padding: 12px 16px;
  font-size: 1rem;
}

.password-input-wrapper .form-control:focus {
  outline: none;
  box-shadow: none;
  border: none;
}

.password-input-wrapper .form-control.is-invalid {
  border: none;
  box-shadow: none;
}

.password-toggle-btn {
  background: #c5d9f1;
  border: none;
  border-left: 1px solid #1a237e;
  color: #1a237e;
  cursor: pointer;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.password-toggle-btn:hover {
  color: white;
  background: #1a237e;
}

.password-toggle-btn i {
  font-size: 1.3rem;
  color: #1a237e;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  font-style: normal;
  width: 24px;
  height: 24px;
}

.password-toggle-btn i::before {
  content: "👁";
  font-size: 1.3rem;
}

.password-toggle-btn:hover i {
  color: white;
}

/* Password Strength Indicator */
.password-strength {
  margin-top: 8px;
}

.strength-bar {
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 6px;
}

.strength-fill {
  height: 100%;
  transition: all 0.4s ease;
  border-radius: 3px;
}

.strength-fill.strength-weak {
  width: 25%;
  background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%);
}

.strength-fill.strength-fair {
  width: 50%;
  background: linear-gradient(90deg, #f59e0b 0%, #d97706 100%);
}

.strength-fill.strength-good {
  width: 75%;
  background: linear-gradient(90deg, #f97316 0%, #ea580c 100%);
}

.strength-fill.strength-strong {
  width: 100%;
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
}

.password-strength small {
  font-size: 0.8rem;
  font-weight: 500;
}

/* Registration Form */
.registration-form {
  margin-top: 20px;
}

.registration-form h5 {
  font-size: 1.1rem;
  margin-bottom: 20px;
  color: #1a237e;
  font-weight: 600;
}

.registration-form h6 {
  font-size: 0.95rem;
  margin-bottom: 15px;
  color: #1a237e;
  font-weight: 600;
}

/* Form Field Spacing */
.mb-2 {
  margin-bottom: 0.5rem !important;
}

.mb-3 {
  margin-bottom: 1rem !important;
}

.mb-4 {
  margin-bottom: 1.5rem !important;
}

/* Row and Column Spacing */
.row {
  --bs-gutter-x: 1rem;
  --bs-gutter-y: 0;
  display: flex;
  flex-wrap: wrap;
  margin-top: calc(var(--bs-gutter-y) * -1);
  margin-right: calc(var(--bs-gutter-x) * -0.5);
  margin-left: calc(var(--bs-gutter-x) * -0.5);
}

.row > * {
  flex-shrink: 0;
  width: 100%;
  max-width: 100%;
  padding-right: calc(var(--bs-gutter-x) * 0.5);
  padding-left: calc(var(--bs-gutter-x) * 0.5);
  margin-top: var(--bs-gutter-y);
}

.col-6 {
  flex: 0 0 auto;
  width: 50%;
}

.col-md-6 {
  flex: 0 0 auto;
  width: 50%;
}

/* Gap utilities */
.g-2 {
  --bs-gutter-x: 0.5rem;
  --bs-gutter-y: 0;
}

.g-3 {
  --bs-gutter-x: 1rem;
  --bs-gutter-y: 0;
}

/* Review Section Spacing */
.bg-light {
  background-color: #f8f9fa !important;
}

.border {
  border: 1px solid #dee2e6 !important;
}

.rounded {
  border-radius: 0.375rem !important;
}

.p-3 {
  padding: 1rem !important;
}

.d-flex {
  display: flex !important;
}

.justify-content-between {
  justify-content: space-between !important;
}

.align-items-center {
  align-items: center !important;
}

.align-items-start {
  align-items: flex-start !important;
}

/* Alert Improvements */
.alert {
  position: relative;
  padding: 1rem 1.25rem;
  margin-bottom: 1rem;
  border: 1px solid transparent;
  border-radius: 0.25rem;
}

.alert-dismissible {
  padding-right: 2.5rem;
}

.alert-dismissible .btn-close {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
}

.invalid-feedback {
  display: none;
  width: 100%;
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #dc3545;
}

.d-block {
  display: block !important;
}

.text-muted {
  color: #6c757d !important;
}

.text-danger {
  color: #dc3545 !important;
}

.text-success {
  color: #198754 !important;
}

/* Button Link Styles */
.btn-link {
  color: #0d6efd;
  text-decoration: none;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  font-weight: 500;
}

.btn-link:hover {
  color: #0b5ed7;
  text-decoration: underline;
}

.btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
}

/* Small text */
.small {
  font-size: 0.875rem;
}

/* Submit Button */
.btn-primary {
  padding: 14px 24px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 12px;
  background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
  border: none;
  transition: all 0.3s ease;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(26, 35, 126, 0.25);
  background: linear-gradient(135deg, #283593 0%, #1a237e 100%);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-outline-secondary {
  padding: 14px 24px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 12px;
  border: 2px solid #6c757d;
  color: #6c757d;
  background: white;
  transition: all 0.3s ease;
}

.btn-outline-secondary:hover:not(:disabled) {
  background: #6c757d;
  color: white;
  transform: translateY(-2px);
}

/* Right Side - Image Section */
.auth-right {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.auth-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.auth-image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    rgba(26, 35, 126, 0.9) 0%,
    rgba(40, 53, 147, 0.85) 100%
  );
}

.auth-right-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 60px;
  color: white;
}

.welcome-content {
  max-width: 600px;
}

.welcome-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.875rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.welcome-badge i {
  color: #4fc3f7;
}

.welcome-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 20px 0;
  color: white;
  line-height: 1.2;
}

.welcome-text {
  font-size: 1.2rem;
  line-height: 1.6;
  opacity: 0.9;
  margin-bottom: 40px;
}

.features-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.features-list li {
  display: flex;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.95);
}

.features-list i {
  font-size: 1.25rem;
  color: #4fc3f7;
  margin-right: 12px;
  flex-shrink: 0;
  margin-top: 4px;
}

/* Alerts */
.alert {
  border-radius: 12px;
  border: none;
  padding: 12px 16px;
  margin-bottom: 20px;
}

.alert-danger {
  background: #fee;
  color: #c00;
}

.alert-success {
  background: #d1fae5;
  color: #065f46;
}

.alert-info {
  background: #dbeafe;
  color: #1e40af;
}

/* Responsive Design */
@media (max-width: 768px) {
  .auth-left {
    padding: 20px;
    min-height: 100vh;
  }

  .auth-form-container {
    padding: 30px 20px;
    width: 100%;
  }

  .auth-title {
    font-size: 1.5rem;
  }

  .auth-right {
    display: none !important;
  }

  .registration-steps {
    gap: 4px;
    margin-bottom: 20px;
  }

  .step-number {
    width: 35px;
    height: 35px;
    font-size: 0.85rem;
  }

  .step-divider {
    max-width: 20px;
  }

  .col-md-6 {
    width: 100%;
  }

  .registration-form h5 {
    font-size: 1rem;
  }

  .form-control,
  .form-select {
    padding: 10px 12px;
    font-size: 0.9rem;
  }

  .alert {
    padding: 0.75rem 1rem;
    font-size: 0.9rem;
  }
}

@media (max-width: 576px) {
  .auth-left {
    padding: 15px;
  }

  .auth-logo {
    width: 80px;
    height: 80px;
    padding: 15px;
    margin-bottom: 20px;
  }

  .auth-form-container {
    padding: 20px 15px;
    border-radius: 15px;
  }

  .auth-title {
    font-size: 1.25rem;
    margin-bottom: 8px;
  }

  .auth-subtitle {
    font-size: 0.85rem;
  }

  .auth-header {
    margin-bottom: 20px;
  }

  .registration-steps {
    gap: 2px;
    margin-bottom: 15px;
  }

  .step-number {
    width: 30px;
    height: 30px;
    font-size: 0.75rem;
  }

  .step-label {
    font-size: 0.65rem;
  }

  .step-divider {
    max-width: 15px;
  }

  .btn-primary,
  .btn-outline-secondary {
    padding: 12px 20px;
    font-size: 0.9rem;
    width: 100%;
  }

  .col-6 {
    width: 100%;
  }

  .col-md-6 {
    width: 100%;
  }

  .registration-form h5 {
    font-size: 0.95rem;
    margin-bottom: 15px;
  }

  .registration-form h6 {
    font-size: 0.85rem;
  }

  .form-label {
    font-size: 0.85rem;
    margin-bottom: 4px;
  }

  .form-control,
  .form-select {
    padding: 8px 10px;
    font-size: 0.85rem;
    border-radius: 8px;
  }

  .mb-3 {
    margin-bottom: 0.75rem !important;
  }

  .mb-4 {
    margin-bottom: 1rem !important;
  }

  .alert {
    padding: 0.5rem 0.75rem;
    font-size: 0.8rem;
    margin-bottom: 15px;
  }

  .row {
    margin-right: -0.5rem;
    margin-left: -0.5rem;
  }

  .row > * {
    padding-right: 0.25rem;
    padding-left: 0.25rem;
  }

  .text-center {
    text-align: center !important;
  }
}
</style>
