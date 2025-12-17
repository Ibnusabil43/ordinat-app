<template>
  <Card variant="elevated" padding="md" hoverable>
    <div class="space-y-4">
      <!-- Participant Info -->
      <div>
        <h3 class="text-xl font-bold text-slate-900 dark:text-slate-100">
          {{ participant.nama }}
        </h3>
        <p class="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Kelas: <span class="font-medium">{{ participant.kelas }}</span>
        </p>
      </div>

      <!-- Submissions -->
      <div v-if="participant.submissions && participant.submissions.length > 0">
        <h4 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
          Subtes yang Telah Disubmit
        </h4>
        
        <div class="space-y-2">
          <SubtestBadge
            v-for="(submission, index) in participant.submissions"
            :key="index"
            :submission="submission"
          />
        </div>
      </div>

      <!-- No Submissions -->
      <div v-else class="text-center py-4">
        <p class="text-sm text-slate-500 dark:text-slate-400">
          Belum ada subtes yang disubmit
        </p>
      </div>
    </div>
  </Card>
</template>

<script setup>
import Card from '@/shared/ui/Card.vue'
import SubtestBadge from './SubtestBadge.vue'

defineProps({
  participant: {
    type: Object,
    required: true,
  },
})
</script>
