<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 px-4">
    <div class="w-full max-w-md">
      <!-- Logo/Header -->
      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
          Ordinat App
        </h1>
        <p class="text-slate-600 dark:text-slate-400">
          Sistem Verifikasi Hasil Psikotest
        </p>
      </div>

      <!-- Register Card -->
      <Card variant="elevated" padding="lg">
        <template #header>
          <h2 class="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Buat Akun Baru
          </h2>
        </template>

        <RegisterForm />
      </Card>

      <!-- Theme Toggle -->
      <div class="mt-6 text-center">
        <button
          @click="toggleTheme"
          class="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors inline-flex items-center gap-2"
        >
          <svg
            v-if="theme === 'dark'"
            class="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
          <svg
            v-else
            class="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
            />
          </svg>
          {{ theme === 'dark' ? 'Mode Terang' : 'Mode Gelap' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useTheme } from '@/app/theme/useTheme'
import Card from '@/shared/ui/Card.vue'
import RegisterForm from '../components/RegisterForm.vue'

const { theme, toggleTheme } = useTheme()
</script>
