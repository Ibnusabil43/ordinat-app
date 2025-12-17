<template>
  <footer class="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 mt-auto">
    <div class="container-app py-6">
      <div class="text-center text-sm text-slate-600 dark:text-slate-400">
        <p>&copy; {{ currentYear }} Ordinat App. All rights reserved.</p>
        <p class="mt-1">Sistem Verifikasi Hasil Psikotest</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
</script>
