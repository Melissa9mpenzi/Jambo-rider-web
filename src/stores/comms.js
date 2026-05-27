import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/utils/api'

export const useCommsStore = defineStore('comms', () => {
  const tickets = ref([])
  const conversations = ref([])
  const messages = ref({}) // { conversationId: [Message, ...] }
  const loading = ref(false)
  const error = ref(null)

  async function fetchTickets(filters = {}) {
    loading.value = true
    error.value = null
    try {
      const res = await api.get('/comms/tickets/', { params: filters })
      tickets.value = res.data.results || res.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Failed to load support tickets'
      console.error('[comms] fetchTickets failed:', err)
    } finally {
      loading.value = false
    }
  }

  async function createTicket(payload) {
    const res = await api.post('/comms/tickets/', payload)
    tickets.value.unshift(res.data)
    return res.data
  }

  async function fetchTicketMessages(ticket) {
    if (!ticket?.conversation_id) return []
    await fetchMessages(ticket.conversation_id)
    return messages.value[ticket.conversation_id] || []
  }

  async function replyToTicket(ticket, body) {
    if (!ticket?.conversation_id || !body?.trim()) return null
    return sendMessage(ticket.conversation_id, body.trim())
  }

  function getTicketMessages(ticket) {
    return ticket?.conversation_id ? (messages.value[ticket.conversation_id] || []) : []
  }

  // ── Conversations ────────────────────────────────────────────────────────

  async function fetchConversations() {
    loading.value = true
    try {
      const res = await api.get('/comms/conversations/')
      conversations.value = res.data.results || res.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Failed to load conversations'
      console.error('[comms]', err)
    } finally {
      loading.value = false
    }
  }

  async function startSupportChat() {
    try {
      const res = await api.post('/comms/conversations/start_direct_chat/', {})
      const conv = res.data
      const exists = conversations.value.find(c => c.id === conv.id)
      if (!exists) conversations.value.unshift(conv)
      return conv
    } catch (err) {
      console.error('[comms] startSupportChat failed:', err)
      throw err
    }
  }

  // ── Support availability indicator ───────────────────────────────────────
  const supportAvailability = ref({ online_count: 0, total_count: 0, is_available: false })

  async function fetchSupportAvailability() {
    try {
      const res = await api.get('/comms/conversations/support-availability/')
      supportAvailability.value = res.data
    } catch (err) {
      console.error('[comms] fetchSupportAvailability failed:', err)
    }
  }

  async function sendPing() {
    try { await api.post('/users/auth/ping/') } catch { /* silent */ }
  }

  // ── Messages ─────────────────────────────────────────────────────────────

  async function fetchMessages(conversationId) {
    try {
      const res = await api.get(`/comms/conversations/${conversationId}/messages/`)
      messages.value[conversationId] = res.data.results || res.data
    } catch (err) {
      console.error('[comms] fetchMessages failed:', err)
    }
  }

  function getMessagesFor(conversationId) {
    return messages.value[conversationId]
  }

  async function sendMessage(conversationId, body) {
    const res = await api.post(`/comms/conversations/${conversationId}/messages/`, {
      conversation: conversationId,
      body,
      message_type: 'text',
    })
    if (!messages.value[conversationId]) messages.value[conversationId] = []
    messages.value[conversationId].push(res.data)
    bumpConversation(conversationId, res.data)
    return res.data
  }

  function pushMessage(conversationId, msgObj) {
    if (!messages.value[conversationId]) messages.value[conversationId] = []
    const exists = messages.value[conversationId].find(m => m.id === msgObj.id)
    if (!exists) {
      messages.value[conversationId].push(msgObj)
      bumpConversation(conversationId, msgObj)
    }
  }

  function bumpConversation(convId, msgObj) {
    const idx = conversations.value.findIndex(c => c.id == convId)
    if (idx !== -1) {
      const conv = conversations.value[idx]
      conv.last_message = {
        body: msgObj.body,
        created_at: msgObj.created_at,
        sender_name: msgObj.sender_name || 'Someone',
      }
      conv.updated_at = new Date().toISOString()
      conversations.value.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    }
  }

  async function markAsRead(conversationId) {
    try {
      await api.post(`/comms/conversations/${conversationId}/mark_read/`)
      const idx = conversations.value.findIndex(c => c.id == conversationId)
      if (idx !== -1) conversations.value[idx].unread_count = 0
    } catch (err) {
      console.error('[comms] markAsRead failed:', err)
    }
  }

  const totalUnreadChat = computed(() =>
    conversations.value.reduce((sum, c) => sum + (c.unread_count || 0), 0)
  )

  return {
    tickets, conversations, messages, loading, error, totalUnreadChat,
    supportAvailability,
    fetchTickets, createTicket, fetchTicketMessages, replyToTicket, getTicketMessages,
    fetchConversations, startSupportChat,
    fetchMessages, getMessagesFor, sendMessage, pushMessage, bumpConversation, markAsRead,
    fetchSupportAvailability, sendPing,
  }
})
