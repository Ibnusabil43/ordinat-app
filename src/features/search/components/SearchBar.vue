<template>
  <div class="relative">
    <div class="relative">
      <Input
        :model-value="modelValue"
        type="text"
        placeholder="Ketik nama peserta..."
        size="lg"
        autocomplete="off"
        @update:model-value="handleInput"
        @focus="showSuggestions = true"
        @blur="handleBlur"
        ref="inputRef"
      >
        <template #suffix>
          <svg
            v-if="!loading"
            class="h-5 w-5 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <svg
            v-else
            class="animate-spin h-5 w-5 text-primary-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </template>
      </Input>
    </div>

    <!-- Suggestions Dropdown -->
    <Transition name="slide-up">
      <div
        v-if="showSuggestions && filteredSuggestions.length > 0"
        class="absolute z-10 w-full mt-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto"
      >
        <button
          v-for="(suggestion, index) in filteredSuggestions"
          :key="index"
          @mousedown.prevent="selectSuggestion(suggestion)"
          class="w-full px-4 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors first:rounded-t-lg last:rounded-b-lg"
        >
          <div class="font-medium text-slate-900 dark:text-slate-100">
            {{ suggestion }}
          </div>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import debounce from 'lodash.debounce'
import Input from '@/shared/ui/Input.vue'
import { APP_CONFIG } from '@/shared/config/app.config'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  suggestions: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'search', 'selectSuggestion'])

const inputRef = ref(null)
const showSuggestions = ref(false)

const filteredSuggestions = computed(() => {
  if (!props.modelValue || props.modelValue.trim().length === 0) {
    return []
  }
  return props.suggestions.slice(0, APP_CONFIG.maxSuggestions)
})

const debouncedSearch = debounce((value) => {
  emit('search', value)
}, APP_CONFIG.searchDebounceDelay)

const handleInput = (value) => {
  emit('update:modelValue', value)
  debouncedSearch(value)
}

const selectSuggestion = (suggestion) => {
  emit('update:modelValue', suggestion)
  emit('selectSuggestion', suggestion)
  showSuggestions.value = false
}

const handleBlur = () => {
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

onMounted(() => {
  // Auto-focus on mount
  if (inputRef.value?.$el) {
    const input = inputRef.value.$el.querySelector('input')
    if (input) {
      input.focus()
    }
  }
})
</script>
