<template>
  <Card variant="bordered" padding="md">
    <div class="space-y-4 animate-pulse">
      <!-- Name skeleton -->
      <div class="space-y-2">
        <div class="h-6 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div>
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
      </div>

      <!-- Badges skeleton -->
      <div class="space-y-2">
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
        <div class="space-y-2">
          <div class="h-12 bg-slate-200 dark:bg-slate-700 rounded"></div>
          <div class="h-12 bg-slate-200 dark:bg-slate-700 rounded"></div>
          <div class="h-12 bg-slate-200 dark:bg-slate-700 rounded"></div>
        </div>
      </div>
    </div>
  </Card>
</template>

<script setup>
import Card from '@/shared/ui/Card.vue'
</script>
