import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { searchParticipants as apiSearch } from './search.api'

export const useSearchStore = defineStore('search', () => {
  const query = ref('')
  const participants = ref([])
  const suggestions = ref([])
  const loading = ref(false)
  const error = ref(null)
  const lastSearchTime = ref(null)

  // Computed
  const hasResults = computed(() => participants.value.length > 0)
  const isEmpty = computed(() => !loading.value && query.value && participants.value.length === 0)

  // Actions
  const search = async (searchQuery) => {
    if (!searchQuery || searchQuery.trim().length === 0) {
      reset()
      return
    }

    loading.value = true
    error.value = null
    query.value = searchQuery

    try {
      const response = await apiSearch(searchQuery)

      if (response.success) {
        participants.value = response.participants || []
        suggestions.value = response.suggestions || []
        lastSearchTime.value = new Date()
      } else {
        error.value = response.message || 'Pencarian gagal'
        participants.value = []
        suggestions.value = []
      }
    } catch (err) {
      error.value = err.response?.data?.message || 'Terjadi kesalahan saat mencari data'
      participants.value = []
      suggestions.value = []
    } finally {
      loading.value = false
    }
  }

  const reset = () => {
    query.value = ''
    participants.value = []
    suggestions.value = []
    error.value = null
    loading.value = false
  }

  return {
    query,
    participants,
    suggestions,
    loading,
    error,
    hasResults,
    isEmpty,
    lastSearchTime,
    search,
    reset,
  }
})
