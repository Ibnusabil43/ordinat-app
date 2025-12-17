<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <Input
      v-model="formData.email"
      type="email"
      label="Email"
      placeholder="nama@email.com"
      :error="errors.email"
      :disabled="loading"
      required
      autocomplete="email"
    />

    <Input
      v-model="formData.password"
      type="password"
      label="Password"
      placeholder="Masukkan password"
      :error="errors.password"
      :disabled="loading"
      required
      autocomplete="current-password"
    />

    <div v-if="errors.general" class="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
      <p class="text-sm text-red-600 dark:text-red-400">
        {{ errors.general }}
      </p>
    </div>

    <Button
      type="submit"
      variant="primary"
      size="lg"
      :loading="loading"
      :disabled="loading"
      full-width
    >
      {{ loading ? 'Memproses...' : 'Masuk' }}
    </Button>

    <!-- Register link -->
    <div class="text-center">
      <p class="text-sm text-slate-600 dark:text-slate-400">
        Belum punya akun?
        <router-link 
          to="/register" 
          class="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
        >
          Daftar di sini
        </router-link>
      </p>
    </div>
  </form>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../auth.store'
import { isValidEmail, isValidPassword } from '@/shared/utils/validators'
import Input from '@/shared/ui/Input.vue'
import Button from '@/shared/ui/Button.vue'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)

const formData = reactive({
  email: '',
  password: '',
})

const errors = reactive({
  email: '',
  password: '',
  general: '',
})

const validateForm = () => {
  let isValid = true
  
  // Reset errors
  errors.email = ''
  errors.password = ''
  errors.general = ''

  if (!formData.email) {
    errors.email = 'Email harus diisi'
    isValid = false
  } else if (!isValidEmail(formData.email)) {
    errors.email = 'Format email tidak valid'
    isValid = false
  }

  if (!formData.password) {
    errors.password = 'Password harus diisi'
    isValid = false
  } else if (!isValidPassword(formData.password)) {
    errors.password = 'Password minimal 6 karakter'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validateForm()) return

  loading.value = true

  const result = await authStore.login({
    email: formData.email,
    password: formData.password,
  })

  loading.value = false

  if (result.success) {
    router.push('/dashboard')
  } else {
    errors.general = result.message || 'Login gagal. Periksa kembali email dan password Anda.'
  }
}
</script>
