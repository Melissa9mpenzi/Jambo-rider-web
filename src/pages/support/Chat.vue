<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useCommsStore } from '@/stores/comms'
import ChatThread from '@/components/support/ChatThread.vue'
import { MessageSquare, RefreshCw } from 'lucide-vue-next'

const comms = useCommsStore()
const selectedConv = ref(null)
const startingChat = ref(false)

const conversations = computed(() => comms.conversations)

let pingInterval = null
let pollInterval = null

onMounted(async () => {
  await comms.fetchConversations()
  comms.fetchSupportAvailability()
  comms.sendPing()
  pingInterval = setInterval(() => comms.sendPing(), 30000)
  pollInterval = setInterval(() => {
    if (!document.hidden) {
      comms.fetchConversations()
      comms.fetchSupportAvailability()
    }
  }, 15000)
  window.addEventListener('fcm-message', handleFcmMessage)
})

onUnmounted(() => {
  if (pingInterval) clearInterval(pingInterval)
  if (pollInterval)  clearInterval(pollInterval)
  window.removeEventListener('fcm-message', handleFcmMessage)
})

function selectConv(c) {
  selectedConv.value = c
}

async function chatWithSupport() {
  startingChat.value = true
  try {
    // Backend deduplicates — returns existing thread if one already exists
    const conv = await comms.startSupportChat()
    selectedConv.value = conv
  } catch (e) {
    console.error('[Chat] startSupportChat failed:', e)
    alert('Could not connect to support. Please try again later.')
  } finally {
    startingChat.value = false
  }
}

function contextLabel(ctx) {
  return { support: 'Support', delivery: 'Delivery', merchant_admin: 'Merchant', customer_merchant: 'Customer' }[ctx] || 'Direct'
}

function handleFcmMessage(e) {
  const data = e.detail?.data || {}
  const event = data.event || data.type
  if (event === 'new_message' || event === 'new_conversation') {
    comms.fetchConversations()
  }
}

function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  }
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
</script>

<template>
  <div class="chat-page">
    <!-- Header -->
    <div class="chat-header">
      <div>
        <h1 class="chat-title">Live Chat</h1>
        <p class="chat-sub">Chat with support directly from here.</p>
      </div>
      <div class="chat-actions">
        <div class="support-btn-wrap">
          <span class="support-avail" :class="comms.supportAvailability.is_available ? 'support-avail--on' : 'support-avail--off'">
            <span class="support-avail__dot"></span>
            {{ comms.supportAvailability.is_available
                ? `${comms.supportAvailability.online_count} agent${comms.supportAvailability.online_count !== 1 ? 's' : ''} online`
                : 'Support away' }}
          </span>
          <button class="btn-support" @click="chatWithSupport" :disabled="startingChat">
            <MessageSquare :size="16" />
            {{ startingChat ? 'Connecting…' : 'Contact Support' }}
          </button>
        </div>
        <button class="btn-refresh" @click="comms.fetchConversations()" title="Refresh">
          <RefreshCw :size="16" />
        </button>
      </div>
    </div>

    <!-- Body -->
    <div class="inbox-layout">
      <!-- Conversation List -->
      <div class="inbox-list" :class="{ 'inbox-list--hidden': selectedConv }">
        <div v-if="comms.loading && !conversations.length" class="inbox-empty">
          <div class="spinner"></div> Loading…
        </div>
        <div v-else-if="!conversations.length" class="inbox-empty">
          <MessageSquare :size="36" style="color:#e2e8f0;margin-bottom:.75rem" />
          No conversations yet.
        </div>
        <button
          v-for="c in conversations"
          :key="c.id"
          class="convo-item"
          :class="{ 'convo-item--active': selectedConv?.id === c.id }"
          @click="selectConv(c)"
        >
          <div class="convo-top">
            <span class="convo-name">
              {{ c.ticket?.subject || (c.context === 'support' ? 'Support' : 'Chat #' + c.id) }}
            </span>
            <span class="convo-time">{{ formatTime(c.updated_at) }}</span>
          </div>
          <div class="convo-meta">
            <span class="ctx-badge" :class="`ctx-badge--${c.context}`">{{ contextLabel(c.context) }}</span>
          </div>
          <div class="convo-preview">
            <span>{{ c.last_message?.body?.slice(0, 55) || 'No messages yet' }}</span>
            <span v-if="c.unread_count > 0" class="unread-badge">{{ c.unread_count }}</span>
          </div>
        </button>
      </div>

      <!-- Chat Thread -->
      <div class="thread-pane" :class="{ 'thread-pane--visible': selectedConv }">
        <div v-if="!selectedConv" class="thread-empty-state">
          <MessageSquare :size="48" style="color:#e2e8f0;margin-bottom:1rem" />
          <p>Select a conversation or start a new chat</p>
        </div>
        <ChatThread v-else :conversation="selectedConv" :key="selectedConv.id" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 130px);
  min-height: 400px;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.25rem;
  flex-shrink: 0;
}
.chat-title { font-size: 1.75rem; font-weight: 800; color: #1e293b; margin: 0 0 .2rem 0; }
.chat-sub { font-size: .875rem; color: #94a3b8; margin: 0; }

.chat-actions { display: flex; align-items: center; gap: .5rem; }

.support-btn-wrap { display: flex; flex-direction: column; align-items: flex-end; gap: .2rem; }

.support-avail {
  display: inline-flex; align-items: center; gap: .3rem;
  font-size: .7rem; font-weight: 600; padding: .12rem .5rem; border-radius: 999px;
}
.support-avail--on  { background: #dcfce7; color: #166534; }
.support-avail--off { background: #f1f5f9; color: #64748b; }
.support-avail__dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.support-avail--on  .support-avail__dot { background: #22c55e; animation: pulse-dot 2s ease-in-out infinite; }
.support-avail--off .support-avail__dot { background: #94a3b8; }
@keyframes pulse-dot { 0%,100% { opacity: 1; } 50% { opacity: .4; } }

.btn-support {
  display: flex; align-items: center; gap: .4rem;
  background: #4f46e5; color: #fff; border: none;
  border-radius: 10px; padding: .5rem 1rem;
  font-size: .875rem; font-weight: 600; cursor: pointer;
}
.btn-support:disabled { opacity: .6; cursor: not-allowed; }

.convo-meta { margin-bottom: .2rem; }
.ctx-badge {
  font-size: .65rem; font-weight: 600; padding: .08rem .38rem;
  border-radius: 999px; text-transform: uppercase; letter-spacing: .03em;
}
.ctx-badge--support           { background: #fef9c3; color: #854d0e; }
.ctx-badge--delivery          { background: #dcfce7; color: #14532d; }
.ctx-badge--merchant_admin    { background: #ede9fe; color: #4c1d95; }
.ctx-badge--customer_merchant { background: #fce7f3; color: #831843; }
.btn-refresh {
  width: 38px; height: 38px; border-radius: 10px;
  border: 1px solid #e2e8f0; background: #fff;
  color: #64748b; cursor: pointer; display: flex;
  align-items: center; justify-content: center;
}

.inbox-layout { display: flex; flex: 1; gap: 1rem; overflow: hidden; }

.inbox-list {
  width: 300px; flex-shrink: 0;
  background: #fff; border-radius: 14px;
  border: 1px solid #e2e8f0;
  display: flex; flex-direction: column;
  overflow-y: auto;
}

.inbox-empty {
  flex: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  color: #94a3b8; font-size: .875rem; padding: 2rem; text-align: center;
}
.spinner {
  width: 24px; height: 24px; border: 3px solid #e2e8f0;
  border-top-color: #4f46e5; border-radius: 50%;
  animation: spin .7s linear infinite; margin-bottom: .75rem;
}
@keyframes spin { to { transform: rotate(360deg); } }

.convo-item {
  text-align: left; background: none; border: none;
  padding: .9rem 1rem; cursor: pointer;
  border-bottom: 1px solid #f1f5f9;
  transition: background .15s;
  width: 100%;
}
.convo-item:hover { background: #f8fafc; }
.convo-item--active { background: #eef2ff; }

.convo-top { display: flex; justify-content: space-between; margin-bottom: .25rem; }
.convo-name { font-size: .875rem; font-weight: 600; color: #1e293b; }
.convo-time { font-size: .7rem; color: #94a3b8; }
.convo-preview {
  font-size: .78rem; color: #64748b;
  display: flex; justify-content: space-between; align-items: center;
}
.unread-badge {
  background: #4f46e5; color: #fff; font-size: .65rem;
  font-weight: 700; border-radius: 999px; padding: 1px 7px; flex-shrink: 0;
}

.thread-pane {
  flex: 1; background: #fff; border-radius: 14px;
  border: 1px solid #e2e8f0; overflow: hidden;
  display: flex; flex-direction: column;
}

.thread-empty-state {
  flex: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  color: #94a3b8; font-size: .9rem;
}

@media (max-width: 640px) {
  .inbox-list { width: 100%; }
  .inbox-list--hidden { display: none; }
  .thread-pane { display: none; }
  .thread-pane--visible { display: flex; }
}
</style>
