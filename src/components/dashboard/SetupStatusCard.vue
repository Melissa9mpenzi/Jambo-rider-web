<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">📋 Setup Status</div>
      <span class="card-badge">IN PROGRESS</span>
    </div>
    <div class="card-body">
      <p class="card-description">Complete all tasks to start earning</p>
      <ul class="checklist">
        <li class="checklist-item">
          <div class="icon-complete">✓</div>
          <span>Profile Setup</span>
        </li>
        <li class="checklist-item">
          <div class="icon-complete">✓</div>
          <span>KYC Verified</span>
        </li>
        <li class="checklist-item">
          <div class="icon-complete">✓</div>
          <span>Payment Setup</span>
        </li>
        <li class="checklist-item">
          <div class="icon-incomplete">✗</div>
          <span>Training Required</span>
        </li>
      </ul>
      <button class="btn-primary" @click="$emit('action')">
        View Details →
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({ documents: Object, payout: Object, kyc: Object });
defineEmits(["action"]);
</script>

<style scoped>
.card {
  background: white;
  border-radius: 12px;
  padding: 0;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
  border: 2px solid transparent;
  overflow: hidden;
}
.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: var(--kpy-accent, #ffa500);
}
.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card-title {
  font-size: 1rem;
  font-weight: 700;
}
.card-badge {
  padding: 0.375rem 0.75rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  background: white;
  color: #f59e0b;
}
.card-body {
  padding: 1.5rem;
}
.card-description {
  color: #64748b;
  font-size: 0.9rem;
  margin-bottom: 1rem;
}
.checklist {
  list-style: none;
  margin-bottom: 1rem;
}
.checklist-item {
  padding: 0.75rem;
  margin: 0.5rem 0;
  background: #f8fafc;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}
.icon-complete {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #22c55e;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.65rem;
  font-weight: 700;
  flex-shrink: 0;
}
.icon-incomplete {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ef4444;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.65rem;
  font-weight: 700;
  flex-shrink: 0;
}
.btn-primary {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  background: linear-gradient(135deg, #0a3161, #1e5a8e);
  color: white;
  width: 100%;
  margin-top: 1rem;
  transition: all 0.3s;
}
.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(10, 49, 97, 0.3);
}
</style>
