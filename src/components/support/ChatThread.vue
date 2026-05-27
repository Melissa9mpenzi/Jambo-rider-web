<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useCommsStore } from '@/stores/comms'
import { useAuthStore } from '@/stores/auth'
import { Send } from 'lucide-vue-next'

const props = defineProps({
  conversation: { type: Object, required: true },
})

const comms = useCommsStore()
const auth = useAuthStore()

const newMessage = ref('')
const sending = ref(false)
const messageContainer = ref(null)
let pollTimer = null

const myUserId = computed(() => auth.user?.id)
const messages = computed(() => comms.getMessagesFor(props.conversation.id) || [])

async function loadMessages() {
  await comms.fetchMessages(props.conversation.id)
  await comms.markAsRead(props.conversation.id)
  scrollBottom()
}

async function silentRefresh() {
  const previousCount = messages.value.length
  await comms.fetchMessages(props.conversation.id)
  if (messages.value.length > previousCount) {
    await comms.markAsRead(props.conversation.id)
    scrollBottom()
  }
}

async function submitMessage() {
  const text = newMessage.value.trim()
  if (!text || sending.value) return
  sending.value = true
  try {
    await comms.sendMessage(props.conversation.id, text)
    newMessage.value = ''
    scrollBottom()
  } catch (e) {
    console.error('[ChatThread] sendMessage failed:', e)
  } finally {
    sending.value = false
  }
}

function scrollBottom() {
  nextTick(() => {
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight
    }
  })
}

function formatTime(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

function startPolling() {
  stopPolling()
  pollTimer = setInterval(() => {
    if (!document.hidden) silentRefresh()
  }, 5000)
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

function handleFcmMessage(e) {
  const data = e.detail?.data || {}
  const event = data.event || data.type
  if (event === 'new_message' && String(data.conversation_id) === String(props.conversation.id)) {
    silentRefresh()
  }
}

watch(
  () => props.conversation.id,
  async () => {
    await loadMessages()
    startPolling()
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('fcm-message', handleFcmMessage)
})

onUnmounted(() => {
  stopPolling()
  window.removeEventListener('fcm-message', handleFcmMessage)
})
</script>

<template>
  <div class="chat-thread">
    <!-- Header -->
    <div class="thread-header">
      <div>
        <div class="thread-title">
          <template v-if="conversation.ticket">
            Support — {{ conversation.ticket?.subject || 'Ticket' }}
          </template>
          <template v-else>Conversation #{{ conversation.id }}</template>
        </div>
        <div class="thread-sub">Live Chat</div>
      </div>
      <button class="refresh-btn" @click="loadMessages" title="Refresh">&#8635;</button>
    </div>

    <!-- Messages -->
    <div class="thread-messages" ref="messageContainer">
      <div v-if="!messages.length" class="thread-empty">No messages yet. Say hello!</div>

      <div
        v-for="msg in messages"
        :key="msg.id"
        class="msg-row"
        :class="msg.sender === myUserId ? 'msg-row--mine' : 'msg-row--theirs'"
      >
        <div class="msg-meta">{{ msg.sender_name }} · {{ formatTime(msg.created_at) }}</div>
        <div class="msg-bubble" :class="msg.sender === myUserId ? 'msg-bubble--mine' : 'msg-bubble--theirs'">
          {{ msg.body }}
        </div>
      </div>
    </div>

    <!-- Composer -->
    <div class="thread-composer">
      <textarea
        class="composer-input"
        rows="2"
        v-model="newMessage"
        placeholder="Type a message… (Enter to send)"
        @keydown.enter.exact.prevent="submitMessage"
      ></textarea>
      <button class="composer-send" @click="submitMessage" :disabled="sending || !newMessage.trim()">
        <Send :size="18" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.chat-thread {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
}

.thread-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  flex-shrink: 0;
}
.thread-title { font-weight: 700; font-size: 0.95rem; color: #1e293b; }
.thread-sub { font-size: 0.78rem; color: #94a3b8; }
.refresh-btn { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: #64748b; }

.thread-messages {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.thread-empty { text-align: center; color: #94a3b8; font-size: 0.875rem; margin: auto; }

.msg-row { display: flex; flex-direction: column; max-width: 75%; }
.msg-row--mine { align-self: flex-end; align-items: flex-end; }
.msg-row--theirs { align-self: flex-start; align-items: flex-start; }

.msg-meta { font-size: 0.7rem; color: #94a3b8; margin-bottom: 3px; }

.msg-bubble {
  padding: 0.55rem 0.85rem;
  border-radius: 14px;
  font-size: 0.875rem;
  line-height: 1.5;
  word-break: break-word;
}
.msg-bubble--mine { background: #4f46e5; color: #fff; border-bottom-right-radius: 4px; }
.msg-bubble--theirs { background: #f1f5f9; color: #1e293b; border-bottom-left-radius: 4px; }

.thread-composer {
  display: flex;
  gap: 0.75rem;
  align-items: flex-end;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid #e2e8f0;
  flex-shrink: 0;
}
.composer-input {
  flex: 1;
  resize: none;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.6rem 0.85rem;
  font-size: 0.875rem;
  outline: none;
  line-height: 1.5;
}
.composer-input:focus { border-color: #4f46e5; }
.composer-send {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #4f46e5;
  color: #fff;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.composer-send:disabled { background: #c7d2fe; cursor: not-allowed; }
</style>
