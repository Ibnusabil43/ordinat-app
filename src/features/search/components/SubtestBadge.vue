<template>
  <div class="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
    <div class="flex items-center gap-3">
      <Badge variant="primary" size="md">
        {{ submission.subtes }}
      </Badge>
      
      <div class="flex items-center text-sm text-slate-600 dark:text-slate-400">
        <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ formatTimestamp(submission.timestamp) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import Badge from '@/shared/ui/Badge.vue'
import { formatDate } from '@/shared/utils/formatDate'

const props = defineProps({
  submission: {
    type: Object,
    required: true,
  },
})

const formatTimestamp = (timestamp) => {
  return formatDate(timestamp, 'DD MMM YYYY, HH:mm')
}
</script>
