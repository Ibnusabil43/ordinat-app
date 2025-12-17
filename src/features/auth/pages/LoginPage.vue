<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
    <Card variant="elevated" padding="lg" class="w-full max-w-md">
      <template #header>
        <div class="text-center">
          <h1 class="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Ordinat App
          </h1>
          <p class="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Sistem Verifikasi Hasil Psikotest
          </p>
        </div>
      </template>

      <LoginForm />
    </Card>
  </div>
</template>

<script setup>
import Card from '@/shared/ui/Card.vue'
import LoginForm from '../components/LoginForm.vue'
</script>
