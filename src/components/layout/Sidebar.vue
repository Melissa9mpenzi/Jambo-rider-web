<template>
  <div class="sidebar" :class="{ collapsed: isCollapsed }">
    <!-- Sidebar Header -->
    <div class="sidebar-header">
      <div class="logo-wrapper">
        <router-link to="/dashboard" class="logo" v-if="!isCollapsed">
          <img :src="logo" alt="JAMBO Rider" class="logo-img" />
          <div class="logo-text-container">
            <span class="logo-text">JAMBO RIDER</span>
          </div>
        </router-link>
        <router-link to="/dashboard" class="logo-collapsed" v-else>
          <img :src="logo" alt="JAMBO" class="logo-img-collapsed" />
        </router-link>
      </div>

      <!-- Collapse Toggle Button - Right Side -->
      <button
        class="collapse-toggle"
        @click="$emit('toggle')"
        :title="isCollapsed ? 'Expand' : 'Collapse'"
      >
        <ChevronLeft v-if="!isCollapsed" :size="18" />
        <ChevronRight v-else :size="18" />
      </button>
    </div>

    <!-- Navigation Menu -->
    <nav class="sidebar-nav">
      <ul class="nav-list">
        <li v-for="item in navItems" :key="item.id" class="nav-item">
          <!-- Single Navigation Item -->
          <router-link
            v-if="item.type === 'single'"
            :to="item.path"
            class="nav-link"
            active-class="active"
            :title="isCollapsed ? item.label : ''"
          >
            <component :is="item.icon" :size="20" class="nav-icon" />
            <span class="nav-text" v-if="!isCollapsed">{{ item.label }}</span>
          </router-link>

          <!-- Group Navigation Item -->
          <div v-else-if="item.type === 'group'" class="nav-group">
            <button
              class="nav-group-header"
              @click="toggleGroup(item.id)"
              :class="{ expanded: isGroupExpanded(item.id) }"
              :title="isCollapsed ? item.label : ''"
            >
              <component :is="item.icon" :size="20" class="nav-icon" />
              <span class="nav-text" v-if="!isCollapsed">{{ item.label }}</span>
              <i
                v-if="!isCollapsed"
                class="chevron-icon"
                :class="{ rotate: isGroupExpanded(item.id) }"
                >›</i
              >
            </button>

            <!-- Group Children -->
            <ul
              class="nav-group-children"
              v-if="isGroupExpanded(item.id) && !isCollapsed"
            >
              <li
                v-for="child in item.children"
                :key="child.id"
                class="nav-child"
              >
                <router-link
                  :to="child.path"
                  class="nav-child-link"
                  active-class="active"
                >
                  <component
                    :is="child.icon"
                    :size="16"
                    class="nav-child-icon"
                  />
                  <span class="nav-child-text">{{ child.label }}</span>
                </router-link>
              </li>
            </ul>
          </div>
        </li>
      </ul>
    </nav>

    <!-- Profile Section at Bottom -->
    <div class="sidebar-profile">
      <div class="profile-wrapper">
        <div v-if="auth.rider?.avatar" class="profile-avatar avatar-image">
          <img :src="auth.rider.avatar" :alt="riderName" />
        </div>
        <div v-else class="profile-avatar">{{ riderInitials }}</div>
        <div class="profile-info" v-if="!isCollapsed">
          <div class="profile-name">{{ riderName }}</div>
          <div class="profile-status">Rider</div>
        </div>
      </div>
      <button class="logout-btn" @click="handleLogout" title="Logout">
        <LogOut :size="20" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import logo from "@/assets/logo.gif";
import { useAuthStore } from "@/stores/auth";
import {
  Home,
  TrendingUp,
  Users,
  Settings,
  FileText,
  User,
  Bell,
  ShoppingBag,
  Bike,
  Headphones,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Truck,
  Package,
  MapPin,
  DollarSign,
  CreditCard,
  HelpCircle,
  LogOut,
  GraduationCap,
} from "lucide-vue-next";

const props = defineProps({
  isCollapsed: {
    type: Boolean,
    default: false,
  },
  isRiderActive: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["toggle"]);

const auth = useAuthStore();

const riderName = computed(() => {
  return auth.rider?.name || auth.user?.first_name || "Rider";
});

const riderInitials = computed(() => {
  const name = riderName.value;
  return name
    .split(" ")
    .map((n) => n.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
});

const handleLogout = async () => {
  await auth.logout();
};

const riderStatusCode = computed(() => {
  const status = auth.rider?.status_display?.code || auth.rider?.status?.code || auth.rider?.status;
  return typeof status === "string" ? status : "";
});

const isActiveRider = computed(() => props.isRiderActive || riderStatusCode.value === "active");
const isSuspendedRider = computed(() => riderStatusCode.value === "suspended");
const hasCompletedKyc = computed(() =>
  ["active", "approved", "fulfilled"].includes(auth.rider?.kyc_overall_status),
);

const setupChildren = computed(() => {
  if (isActiveRider.value) return [];

  const items = [
    {
      id: 31,
      label: "KYC Documents",
      icon: FileText,
      path: "/kyc-documents",
    },
    {
      id: 32,
      label: "Payout Details",
      icon: DollarSign,
      path: "/financials",
    },
    {
      id: 33,
      label: "Vehicle Registration",
      icon: Bike,
      path: "/vehicles",
    },
  ];

  if (hasCompletedKyc.value) {
    items.push({
      id: 34,
      label: "Training & Onboarding",
      icon: GraduationCap,
      path: "/dashboard",
    });
  }

  return items;
});

const navItems = computed(() => {
  const items = [
    {
      id: 1,
      label: "Dashboard",
      icon: LayoutDashboard,
      path: "/dashboard",
      type: "single",
    },
  ];

  if (isActiveRider.value) {
    items.push({
      id: 2,
      label: "Operations",
      icon: Truck,
      type: "group",
      children: [
        { id: 21, label: "Available Orders", icon: Package, path: "/orders" },
        { id: 22, label: "Active Deliveries", icon: Truck, path: "/deliveries" },
        { id: 23, label: "Routes & Map", icon: MapPin, path: "/routes" },
      ],
    });

    items.push({
      id: 3,
      label: "Money",
      icon: CreditCard,
      type: "group",
      children: [
        { id: 35, label: "Earnings", icon: TrendingUp, path: "/earnings" },
        { id: 36, label: "Payouts", icon: CreditCard, path: "/payouts" },
        { id: 37, label: "Payout Accounts", icon: DollarSign, path: "/financials" },
      ],
    });
  } else if (!isSuspendedRider.value && setupChildren.value.length > 0) {
    items.push({
      id: 4,
      label: "Account Setup",
      icon: FileText,
      type: "group",
      children: setupChildren.value,
    });
  }

  items.push({
    id: 5,
    label: "Account",
    icon: User,
    type: "group",
    children: [
      { id: 51, label: "Profile", icon: User, path: "/profile" },
      { id: 52, label: "Notifications", icon: Bell, path: "/notifications" },
      { id: 53, label: "Help Center", icon: HelpCircle, path: "/help" },
      { id: 54, label: "Support", icon: Headphones, path: "/support" },
      { id: 55, label: "Settings", icon: Settings, path: "/settings" },
    ],
  });

  return items;
});

const expandedGroups = ref([]);

const toggleGroup = (groupId) => {
  const index = expandedGroups.value.indexOf(groupId);
  if (index > -1) {
    expandedGroups.value.splice(index, 1);
  } else {
    expandedGroups.value.push(groupId);
  }
};

const isGroupExpanded = (groupId) => {
  return expandedGroups.value.includes(groupId);
};

</script>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 280px;
  background: #0a0b5c;
  border: none;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: fixed;
  left: 0;
  top: 0;
  z-index: 1000;
  overflow: hidden;
  padding: 18px 14px;
  border-radius: 28px;
}

.sidebar.collapsed {
  width: 80px;
  padding: 18px 10px;
}

/* Sidebar Header */
.sidebar-header {
  padding: 10px 10px 14px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-shrink: 0;
}

.logo-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  min-width: 0;
}

.logo,
.logo-collapsed {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
}

.logo-img,
.logo-img-collapsed {
  width: 40px;
  height: 40px;
  border-radius: 14px;
  object-fit: cover;
  flex-shrink: 0;
}

.logo-text-container {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.logo-text {
  color: #f1f5f9;
  font-weight: 700;
  font-size: 0.875rem;
  letter-spacing: 0.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.collapse-toggle {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border: none;
  background: rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  color: #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 0;
}

.collapse-toggle:hover {
  background: rgba(255, 255, 255, 0.22);
  color: #f1f5f9;
}

.collapse-toggle:active {
  transform: scale(0.95);
}

/* Navigation */
.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 4px 0;
  padding-right: 4px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.28) transparent;
}

.sidebar-nav::-webkit-scrollbar {
  width: 6px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.28);
  border-radius: 999px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.4);
}

.nav-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin-bottom: 6px;
}

.nav-link,
.nav-group-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 12px 14px;
  color: #cbd5e1;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
  font-size: 0.9375rem;
  font-weight: 600;
  border-radius: 18px;
}

.nav-link:hover,
.nav-group-header:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #f1f5f9;
}

.nav-link.locked,
.nav-child-link.locked {
  opacity: 0.6;
  cursor: not-allowed !important;
}

.nav-link.locked:hover,
.nav-child-link.locked:hover {
  background: transparent !important;
  color: #cbd5e1 !important;
}

.lock-icon {
  flex-shrink: 0;
  color: #f97316;
  margin-left: auto;
}

.lock-icon-child {
  flex-shrink: 0;
  color: #f97316;
  margin-left: auto;
}

.nav-link.active {
  background: #ffffff;
  color: #0a0b5c;
  font-weight: 800;
  border-radius: 18px;
  margin-right: -28px; /* stronger flow into main content */
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.12);
  position: relative;
}

/* Smooth "bridge" into the main white panel (top + bottom curves) */
.nav-link.active::before,
.nav-link.active::after {
  content: "";
  position: absolute;
  right: -28px;
  width: 28px;
  height: 28px;
  background: #ffffff;
}

.nav-link.active::before {
  top: -14px;
  border-bottom-right-radius: 28px;
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.08);
}

.nav-link.active::after {
  bottom: -14px;
  border-top-right-radius: 28px;
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.08);
}

.nav-icon {
  flex-shrink: 0;
  color: currentColor;
  width: 20px;
  height: 20px;
}

.nav-text {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chevron-icon {
  flex-shrink: 0;
  transition: transform 0.2s ease;
  font-size: 1rem;
}

.chevron-icon.rotate {
  transform: rotate(90deg);
}

/* Group Children */
.nav-group-children {
  list-style: none;
  padding: 0;
  margin: 0;
  background: transparent;
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.nav-child {
  margin-bottom: 0;
}

.nav-child-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 10px 14px 10px 44px;
  color: #94a3b8;
  text-decoration: none;
  transition: all 0.2s ease;
  font-size: 0.875rem;
  border-radius: 16px;
}

.nav-child-link:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
}

.nav-child-link.active {
  background: #ffffff;
  color: #0a0b5c;
  font-weight: 800;
  border-radius: 16px;
  margin-right: -28px;
  box-shadow: 0 18px 34px rgba(0, 0, 0, 0.12);
  position: relative;
}

.nav-child-link.active::before,
.nav-child-link.active::after {
  content: "";
  position: absolute;
  right: -28px;
  width: 28px;
  height: 28px;
  background: #ffffff;
}

.nav-child-link.active::before {
  top: -14px;
  border-bottom-right-radius: 28px;
}

.nav-child-link.active::after {
  bottom: -14px;
  border-top-right-radius: 28px;
}

.nav-child-icon {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
}

.nav-child-text {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Collapsed State */
.sidebar.collapsed .nav-text,
.sidebar.collapsed .chevron-icon {
  display: none;
}

.sidebar.collapsed .nav-link,
.sidebar.collapsed .nav-group-header {
  justify-content: center;
  padding: 0.75rem;
}

.sidebar.collapsed .logo-wrapper {
  justify-content: center;
}

.sidebar.collapsed .logo-text-container {
  display: none;
}

.sidebar.collapsed .sidebar-header {
  justify-content: center;
  gap: 0;
  padding: 1.5rem 0.5rem;
}

/* Profile Section */
.sidebar-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  margin-top: auto;
  border-top: 1px solid #334155;
  background: rgba(15, 23, 42, 0.5);
}

.profile-wrapper {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
}

.profile-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #f1f5f9;
  font-weight: 600;
  font-size: 0.875rem;
  flex-shrink: 0;
  overflow: hidden;
}

.profile-avatar.avatar-image {
  background: white;
  padding: 0;
}

.profile-avatar.avatar-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.profile-name {
  color: #f1f5f9;
  font-weight: 600;
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.profile-status {
  color: #94a3b8;
  font-size: 0.75rem;
}

/* Premium visual refresh while preserving existing behavior */
.sidebar {
  background: #0a3161;
  border: none !important;
  box-shadow: 8px 0 24px rgba(10, 49, 97, 0.18);
}

.sidebar-header {
  border: none !important;
  backdrop-filter: blur(6px);
}

.logo-text {
  letter-spacing: 0.08em;
  font-weight: 800;
}

.nav-link,
.nav-group-header {
  border-radius: 12px;
  margin: 2px 8px;
}

.nav-link:hover,
.nav-group-header:hover {
  background: rgba(255, 255, 255, 0.12);
}

.nav-link.active,
.nav-group-header.expanded {
  background: rgba(255, 165, 0, 0.22);
  color: #fff;
  border: none !important;
}

.nav-child-link {
  border-radius: 10px;
}

.nav-child-link.active {
  color: #ffd27b;
}

.sidebar-profile {
  border: none !important;
  background: rgba(2, 8, 20, 0.2);
}

.logout-btn {
  border-radius: 10px;
}

.logout-btn {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border: 1.5px solid #475569;
  background: linear-gradient(
    135deg,
    rgba(51, 65, 85, 0.5) 0%,
    rgba(30, 41, 59, 0.5) 100%
  );
  border-radius: 8px;
  color: #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 0;
}

.logout-btn:hover {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: #f1f5f9;
  border-color: #ef4444;
}

.logout-btn:active {
  transform: scale(0.95);
}

/* Collapsed State Profile */
.sidebar.collapsed .profile-info {
  display: none;
}

.sidebar.collapsed .sidebar-profile {
  justify-content: center;
  padding: 1rem 0.5rem;
}
</style>
