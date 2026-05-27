<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title">⚙️ Account Maintenance</div>
    </div>
    <div class="card-body">
      <div class="maintenance-list">
        <div class="maintenance-item">
          <div class="item-icon">📄</div>
          <div class="item-content">
            <div class="item-title">Documents</div>
            <div class="item-status">Valid & Approved</div>
          </div>
          <div class="item-action">→</div>
        </div>
        <div class="maintenance-item">
          <div class="item-icon">🆔</div>
          <div class="item-content">
            <div class="item-title">KYC Info</div>
            <div class="item-status">Updated</div>
          </div>
          <div class="item-action">→</div>
        </div>
        <div class="maintenance-item">
          <div class="item-icon">🔑</div>
          <div class="item-content">
            <div class="item-title">Password</div>
            <div class="item-status">Last changed: 30 days ago</div>
          </div>
          <div class="item-action">→</div>
        </div>
        <div class="maintenance-item">
          <div class="item-icon">🔔</div>
          <div class="item-content">
            <div class="item-title">Notifications</div>
            <div class="item-status">Enabled</div>
          </div>
          <div class="item-action">→</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ documents: Object });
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
  border-color: var(--kpy-accent);
}
.card-header {
  padding: 1.25rem;
  background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
  color: white;
}
.card-title {
  font-size: 1rem;
  font-weight: 700;
}
.card-body {
  padding: 1.5rem;
}
.maintenance-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}
.maintenance-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid #f1f5f9;
  cursor: pointer;
  transition: all 0.3s;
}
.maintenance-item:hover {
  background: #f8fafc;
}
.maintenance-item:last-child {
  border-bottom: none;
}
.item-icon {
  font-size: 1.5rem;
}
.item-content {
  flex: 1;
}
.item-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0a3161;
}
.item-status {
  font-size: 0.85rem;
  color: #64748b;
}
.item-action {
  font-size: 1.5rem;
  color: #cbd5e1;
}
</style>
