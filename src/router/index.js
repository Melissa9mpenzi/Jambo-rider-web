import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

// Layouts
const MainLayout = () => import("../layouts/MainLayout.vue");

// Auth pages
const Login = () => import("../pages/auth/Login.vue");
const Register = () => import("../pages/auth/Register.vue");
const VerifyEmail = () => import("../pages/auth/VerifyEmail.vue");
const ForgotPassword = () => import("../pages/auth/ForgotPassword.vue");
const ResetPassword = () => import("../pages/auth/ResetPassword.vue");

// Main pages
const Dashboard = () => import("../pages/Dashboard.vue");
const Profile = () => import("../pages/Profile.vue");
const Documents = () => import("../pages/Documents.vue");
const Earnings = () => import("../pages/Earnings.vue");
const Settings = () => import("../pages/Settings.vue");
const KycDocuments = () => import("../pages/KycDocuments.vue");
const KycDocumentUpload = () => import("../pages/KycDocumentUpload.vue");
const Financials = () => import("../pages/Financials.vue");
const Deliveries = () => import("../pages/Deliveries.vue");
const Orders = () => import("../pages/Orders.vue");
const Routes = () => import("../pages/Routes.vue");
const Help = () => import("../pages/Help.vue");
const HelpCategory = () => import("../pages/help/HelpCategory.vue");
const HelpArticle = () => import("../pages/help/HelpArticle.vue");
const Notifications = () => import("../pages/Notifications.vue");
const Payouts = () => import("../pages/Payouts.vue");
const Chat = () => import("../pages/support/Chat.vue");
const SupportDesk = () => import("../pages/support/SupportDesk.vue");
const VehicleRegistration = () => import("../pages/VehicleRegistration.vue");

const routes = [
  // Auth routes (guest only)
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: { requiresGuest: true },
  },
  {
    path: "/register",
    name: "Register",
    component: Register,
    meta: { requiresGuest: true },
  },
  {
    path: "/verify-email",
    alias: "/auth/verify-email",
    name: "VerifyEmail",
    component: VerifyEmail,
    meta: { skipAuthCheck: true },
  },
  {
    path: "/forgot-password",
    name: "ForgotPassword",
    component: ForgotPassword,
    meta: { requiresGuest: true },
  },
  {
    path: "/reset-password",
    alias: "/auth/reset-password",
    name: "ResetPassword",
    component: ResetPassword,
    meta: { requiresGuest: true },
  },

  // Protected routes (authenticated only) - using MainLayout
  {
    path: "/",
    component: MainLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: "dashboard",
        name: "Dashboard",
        component: Dashboard,
        meta: { section: "dashboard" },
      },
      {
        path: "profile",
        name: "Profile",
        component: Profile,
        meta: { section: "account" },
      },
      {
        path: "vehicles",
        name: "VehicleRegistration",
        component: VehicleRegistration,
        meta: { section: "account" },
      },
      {
        path: "documents",
        name: "Documents",
        component: Documents,
        meta: { section: "account" },
      },
      {
        path: "earnings",
        name: "Earnings",
        component: Earnings,
        meta: { section: "account", requiresActiveRider: true },
      },
      {
        path: "settings",
        name: "Settings",
        component: Settings,
        meta: { section: "account" },
      },
      {
        path: "kyc-documents",
        name: "KycDocuments",
        component: KycDocuments,
        meta: { section: "account" },
      },
      {
        path: "kyc-documents/upload/:requirementId?",
        name: "KycDocumentUpload",
        component: KycDocumentUpload,
        meta: { section: "account" },
      },
      {
        path: "financials",
        name: "Financials",
        component: Financials,
        meta: { section: "account" },
      },
      {
        path: "payouts",
        name: "Payouts",
        component: Payouts,
        meta: { section: "account", requiresActiveRider: true },
      },
      {
        path: "deliveries",
        name: "Deliveries",
        component: Deliveries,
        meta: { section: "operations", requiresActiveRider: true },
      },
      {
        path: "orders",
        name: "Orders",
        component: Orders,
        meta: { section: "operations", requiresActiveRider: true },
      },
      {
        path: "routes",
        name: "Routes",
        component: Routes,
        meta: { section: "operations", requiresActiveRider: true },
      },
      {
        path: "notifications",
        name: "Notifications",
        component: Notifications,
        meta: { section: "account" },
      },
      {
        path: "help",
        name: "Help",
        component: Help,
        meta: { section: "help" },
      },
      {
        path: "help/category/:id",
        name: "HelpCategory",
        component: HelpCategory,
        meta: { section: "help" },
      },
      {
        path: "help/article/:id",
        name: "HelpArticle",
        component: HelpArticle,
        meta: { section: "help" },
      },
      {
        path: "support",
        name: "Support",
        component: SupportDesk,
        meta: { section: "support" },
      },
      {
        path: "support/chat",
        name: "Chat",
        component: Chat,
        meta: { section: "support" },
      },
    ],
  },

  // Default redirect
  {
    path: "/",
    redirect: "/dashboard",
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/login",
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

/**
 * Navigation Guard: Check authentication on every route change
 */
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;

  // Skip auth checks for routes that explicitly opt out (like verify-email)
  if (to.meta.skipAuthCheck) {
    next();
    return;
  }

  // Check if route requires authentication
  if (to.meta.requiresAuth && !isAuthenticated) {
    next("/login");
    return;
  }

  // Check if route requires guest (not authenticated)
  if (to.meta.requiresGuest && isAuthenticated) {
    next("/dashboard");
    return;
  }

  if (to.meta.requiresActiveRider) {
    const status =
      authStore.rider?.status_display?.code ||
      authStore.rider?.status?.code ||
      authStore.rider?.status;

    if (status !== "active") {
      next("/dashboard");
      return;
    }
  }

  next();
});

export default router;
