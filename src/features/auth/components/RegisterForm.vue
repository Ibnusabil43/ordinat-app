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
      placeholder="Minimal 6 karakter"
      :error="errors.password"
      :hint="passwordHint"
      :disabled="loading"
      required
      autocomplete="new-password"
    />

    <Input
      v-model="formData.confirmPassword"
      type="password"
      label="Konfirmasi Password"
      placeholder="Ketik ulang password"
      :error="errors.confirmPassword"
      :disabled="loading"
      required
      autocomplete="new-password"
    />

    <!-- Success message -->
    <div v-if="successMessage" class="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
      <div class="flex items-start gap-3">
        <svg class="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p class="text-sm font-medium text-green-800 dark:text-green-400">
            {{ successMessage }}
          </p>
          <p class="text-xs text-green-700 dark:text-green-500 mt-1">
            Anda akan diarahkan ke halaman login...
          </p>
        </div>
      </div>
    </div>

    <!-- Error message -->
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
      :disabled="loading || !!successMessage"
      full-width
    >
      {{ loading ? 'Memproses...' : 'Daftar' }}
    </Button>

    <!-- Login link -->
    <div class="text-center">
      <p class="text-sm text-slate-600 dark:text-slate-400">
        Sudah punya akun?
        <router-link 
          to="/login" 
          class="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
        >
          Masuk di sini
        </router-link>
      </p>
    </div>
  </form>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../auth.store'
import { isValidEmail, isValidPassword } from '@/shared/utils/validators'
import Input from '@/shared/ui/Input.vue'
import Button from '@/shared/ui/Button.vue'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const successMessage = ref('')

const formData = reactive({
  email: '',
  password: '',
  confirmPassword: '',
})

const errors = reactive({
  email: '',
  password: '',
  confirmPassword: '',
  general: '',
})

const passwordHint = computed(() => {
  if (!formData.password) return ''
  
  const length = formData.password.length
  if (length < 6) return `Terlalu pendek (${length}/6 karakter)`
  if (length >= 6 && length < 8) return 'Password cukup kuat'
  return 'Password kuat'
})

const validateForm = () => {
  let isValid = true
  
  // Reset errors
  errors.email = ''
  errors.password = ''
  errors.confirmPassword = ''
  errors.general = ''

  // Email validation
  if (!formData.email) {
    errors.email = 'Email harus diisi'
    isValid = false
  } else if (!isValidEmail(formData.email)) {
    errors.email = 'Format email tidak valid'
    isValid = false
  }

  // Password validation
  if (!formData.password) {
    errors.password = 'Password harus diisi'
    isValid = false
  } else if (!isValidPassword(formData.password)) {
    errors.password = 'Password minimal 6 karakter'
    isValid = false
  }

  // Confirm password validation
  if (!formData.confirmPassword) {
    errors.confirmPassword = 'Konfirmasi password harus diisi'
    isValid = false
  } else if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = 'Password tidak cocok'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validateForm()) return

  loading.value = true

  const result = await authStore.register({
    email: formData.email,
    password: formData.password,
    role: 'tester', // Default role
  })

  loading.value = false

  if (result.success) {
    successMessage.value = result.message || 'Registrasi berhasil!'
    
    // Clear form
    formData.email = ''
    formData.password = ''
    formData.confirmPassword = ''
    
    // Redirect to login after 2 seconds
    setTimeout(() => {
      router.push('/login')
    }, 2000)
  } else {
    errors.general = result.message || 'Registrasi gagal. Silakan coba lagi.'
  }
}
</script>
