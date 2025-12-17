<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-900">
    <Navbar />

    <main class="container-app py-8">
      <div class="max-w-4xl mx-auto">
        <!-- Header -->
        <div class="mb-8 text-center">
          <h1 class="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Cari Hasil Psikotest
          </h1>
          <p class="text-slate-600 dark:text-slate-400">
            Ketik nama peserta untuk melihat subtes yang telah disubmit
          </p>
        </div>

        <!-- Search Bar -->
        <SearchBar
          v-model="searchQuery"
          :suggestions="searchStore.suggestions"
          :loading="searchStore.loading"
          @search="handleSearch"
          @select-suggestion="handleSelectSuggestion"
        />

        <!-- Polling Indicator -->
        <div v-if="isPolling && searchQuery" class="mt-4 text-center">
          <p class="text-sm text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
            <svg class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Memperbarui data...
          </p>
        </div>

        <!-- Results -->
        <div class="mt-8">
          <!-- Loading State -->
          <div v-if="searchStore.loading && !isPolling" class="space-y-4">
            <ResultSkeleton v-for="i in 3" :key="i" />
          </div>

          <!-- Empty State -->
          <div v-else-if="searchStore.isEmpty" class="text-center py-12">
            <svg class="mx-auto h-16 w-16 text-slate-400 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 class="mt-4 text-lg font-medium text-slate-900 dark:text-slate-100">
              Tidak ada data
            </h3>
            <p class="mt-2 text-slate-600 dark:text-slate-400">
              Belum ada data untuk nama "{{ searchStore.query }}"
            </p>
          </div>

          <!-- Results List -->
          <div v-else-if="searchStore.hasResults" class="space-y-4">
            <ParticipantCard
              v-for="(participant, index) in searchStore.participants"
              :key="`${participant.nama}-${index}`"
              :participant="participant"
            />
          </div>

          <!-- Initial State -->
          <div v-else class="text-center py-12">
            <svg class="mx-auto h-16 w-16 text-slate-400 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <h3 class="mt-4 text-lg font-medium text-slate-900 dark:text-slate-100">
              Mulai pencarian
            </h3>
            <p class="mt-2 text-slate-600 dark:text-slate-400">
              Ketik nama peserta untuk melihat hasil psikotest
            </p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useSearchStore } from '../search.store'
import { APP_CONFIG } from '@/shared/config/app.config'
import Navbar from '@/app/layout/Navbar.vue'
import SearchBar from '../components/SearchBar.vue'
import ParticipantCard from '../components/ParticipantCard.vue'
import ResultSkeleton from '../components/ResultSkeleton.vue'

const searchStore = useSearchStore()
const searchQuery = ref('')
const isPolling = ref(false)
let pollingInterval = null

const handleSearch = (query) => {
  searchStore.search(query)
}

const handleSelectSuggestion = (suggestion) => {
  searchQuery.value = suggestion
  searchStore.search(suggestion)
}

// Start polling when there's an active search
const startPolling = () => {
  if (pollingInterval) return

  pollingInterval = setInterval(() => {
    if (searchQuery.value && searchQuery.value.trim().length > 0) {
      isPolling.value = true
      searchStore.search(searchQuery.value).finally(() => {
        isPolling.value = false
      })
    }
  }, APP_CONFIG.pollingInterval)
}

// Stop polling
const stopPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
    pollingInterval = null
  }
  isPolling.value = false
}

// Watch search query to manage polling
watch(searchQuery, (newQuery) => {
  if (newQuery && newQuery.trim().length > 0) {
    startPolling()
  } else {
    stopPolling()
  }
})

onMounted(() => {
  // Auto-focus handled by SearchBar component
})

onUnmounted(() => {
  stopPolling()
})
</script>
