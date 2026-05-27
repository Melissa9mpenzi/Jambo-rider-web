import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/utils/api'

export const useAnnouncementsStore = defineStore('announcements', () => {
  const announcements = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchAnnouncements() {
    loading.value = true
    error.value = null
    try {
      const res = await api.get('/announcements/my/')
      announcements.value = res.data.results || res.data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Failed to load announcements'
      console.error('[announcements]', err)
    } finally {
      loading.value = false
    }
  }

  async function markRead(id) {
    try {
      await api.post(`/announcements/${id}/mark_read/`)
      const a = announcements.value.find(x => x.id === id)
      if (a) a.is_read = true
    } catch (err) {
      console.error('[announcements] markRead failed', err)
    }
  }

  return { announcements, loading, error, fetchAnnouncements, markRead }
})
