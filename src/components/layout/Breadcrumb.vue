<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { ChevronRight } from "lucide-vue-next";

const route = useRoute();

const breadcrumbs = computed(() => {
  const paths = route.path.split("/").filter(Boolean);
  const items = [];

  let accumPath = "";
  paths.forEach((path, index) => {
    accumPath += `/${path}`;
    const isLast = index === paths.length - 1;

    // Format the label
    const label = path
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    items.push({
      label,
      path: accumPath,
      isLast,
    });
  });

  return items;
});
</script>

<template>
  <div v-if="breadcrumbs.length > 0" class="breadcrumb-container">
    <router-link to="/dashboard" class="breadcrumb-item home">
      <span>Home</span>
    </router-link>

    <template v-for="(crumb, index) in breadcrumbs" :key="crumb.path">
      <span class="breadcrumb-separator">
        <ChevronRight :size="16" />
      </span>
      <router-link
        v-if="!crumb.isLast"
        :to="crumb.path"
        class="breadcrumb-item"
      >
        {{ crumb.label }}
      </router-link>
      <span v-else class="breadcrumb-item current">
        {{ crumb.label }}
      </span>
    </template>
  </div>
</template>

<style scoped>
.breadcrumb-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  padding: 0.5rem 0;
  margin-bottom: 0.5rem;
}

.breadcrumb-item {
  color: #4f46e5;
  text-decoration: none;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  transition: all 0.2s ease;
}

.breadcrumb-item:hover {
  background-color: #f1f5f9;
  color: #4338ca;
}

.breadcrumb-item.home {
  color: #4f46e5;
}

.breadcrumb-item.current {
  color: #1e293b;
  font-weight: 500;
  padding: 0.25rem 0;
}

.breadcrumb-separator {
  display: inline-flex;
  align-items: center;
  color: #cbd5e1;
  margin: 0 0.25rem;
  user-select: none;
}
</style>
