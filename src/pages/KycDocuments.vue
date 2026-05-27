<script setup>
import DocumentsTab from "../components/tabs/DocumentsTab.vue";
</script>

<template>
  <div class="kyc-documents-page">
    <div class="page-header mb-4">
      <h2>KYC Documents</h2>
      <p class="text-muted">
        Submit and track your Know-Your-Customer verification documents
      </p>
    </div>

    <DocumentsTab />
  </div>
</template>

<style scoped>
.kyc-documents-page {
  padding: 0;
}

.page-header {
  margin-bottom: 2rem;
}

.page-header h2 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.text-muted {
  color: #94a3b8;
  font-size: 0.9375rem;
}
</style>
