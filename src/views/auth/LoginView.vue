<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  NForm, NFormItem, NInput, NButton, NCard, NAlert, NIcon,
  useMessage,
} from 'naive-ui'
import { LogInOutline } from '@vicons/ionicons5'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const authStore = useAuthStore()

const form = ref({
  username: '',
  password: '',
})

const submitting = ref(false)

async function handleSubmit() {
  if (!form.value.username.trim() || !form.value.password) {
    message.warning('Заполните все поля')
    return
  }
  submitting.value = true
  try {
    await authStore.login(form.value.username.trim(), form.value.password)
    message.success('Добро пожаловать!')

    // Редирект на изначально запрошенную страницу или на главную
    const redirect = (route.query.redirect as string) || '/'
    router.push(redirect)
  } catch {
    // error уже установлен в store
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="login-view">
    <n-card class="login-card" :bordered="false">
      <div class="login-card__brand">
        <div class="login-card__logo">
          <svg width="40" height="40" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#4F46E5" />
            <path
              d="M10 21V11h3l3 6 3-6h3v10h-2.4v-5.8l-2.6 5.2h-2l-2.6-5.2V21H10z"
              fill="#fff"
            />
          </svg>
        </div>
        <h1 class="login-card__title">AiWorkstation</h1>
        <p class="login-card__subtitle">Войдите в систему, чтобы продолжить</p>
      </div>

      <n-alert
        v-if="authStore.error"
        type="error"
        style="margin-bottom: 16px;"
      >
        {{ authStore.error }}
      </n-alert>

      <n-form @submit.prevent="handleSubmit">
        <n-form-item label="Логин">
          <n-input
            v-model:value="form.username"
            placeholder="Введите логин"
            size="large"
            autofocus
            @keyup.enter="handleSubmit"
          />
        </n-form-item>

        <n-form-item label="Пароль">
          <n-input
            v-model:value="form.password"
            type="password"
            placeholder="Введите пароль"
            size="large"
            show-password-on="click"
            @keyup.enter="handleSubmit"
          />
        </n-form-item>

        <n-button
          type="primary"
          size="large"
          block
          :loading="submitting"
          @click="handleSubmit"
        >
          <template #icon>
            <n-icon><LogInOutline /></n-icon>
          </template>
          Войти
        </n-button>
      </n-form>
    </n-card>
  </div>
</template>

<style scoped>
.login-view {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%);
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(79, 70, 229, 0.1);
  padding: 8px;
}

.login-card__brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}

.login-card__logo {
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card__title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.login-card__subtitle {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
}
</style>