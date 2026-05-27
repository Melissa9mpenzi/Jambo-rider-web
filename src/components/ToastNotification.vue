<template>
  <div class="toast-container position-fixed top-0 start-0 p-3" style="z-index: 9999;">
    <transition-group name="toast" tag="div">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast show align-items-center border-0 mb-2"
        :class="toastClass(toast)"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        <div class="d-flex w-100">
          <div class="toast-body fw-semibold">{{ toast.message }}</div>
          <button
            type="button"
            class="btn-close btn-close-white me-2 m-auto"
            @click="ui.removeToast(toast.id)"
            aria-label="Close"
          ></button>
        </div>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { useUiStore } from "@/stores/ui";
import { storeToRefs } from "pinia";

const ui = useUiStore();
const { toasts } = storeToRefs(ui);

const toastClass = (toast) => {
  return {
    "text-bg-success": toast.type === "success",
    "text-bg-danger": toast.type === "error",
    "text-bg-info": toast.type === "info",
    "text-bg-warning": toast.type === "warning",
  };
};
</script>

<style scoped>
/* Use Bootstrap's built-in toast styling - no custom styles needed */
.toast-container {
  width: 100%;
}

.toast {
  min-width: 300px;
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
  border-radius: 0.375rem;
}

.toast-body {
  padding: 0.75rem 1rem;
  font-size: 0.95rem;
}

/* Animations */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toast-enter-from {
  transform: translateX(-450px) scale(0.9);
  opacity: 0;
}

.toast-leave-to {
  transform: translateX(-450px) scale(0.9);
  opacity: 0;
}
</style>
