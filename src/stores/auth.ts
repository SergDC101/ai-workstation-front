import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authApi } from '@/api/auth'
import { authStorage } from '@/utils/authStorage'
import type { CurrentUser } from '@/types/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(authStorage.getToken())
  const user = ref<CurrentUser | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = () => !!token.value

  async function login(username: string, password: string) {
    loading.value = true
    error.value = null
    try {
      const res = await authApi.login(username, password)
      token.value = res.access_token
      authStorage.setToken(res.access_token)
      // Подгружаем пользователя (если эндпоинт есть)
      await fetchMe().catch(() => {})
    } catch (e: any) {
      error.value =
        e?.response?.data?.detail ?? 'Неверный логин или пароль'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function fetchMe() {
    try {
      user.value = await authApi.me()
    } catch {
      user.value = null
    }
  }

  function logout() {
    token.value = null
    user.value = null
    authStorage.clear()
  }

  return { token, user, loading, error, isAuthenticated, login, fetchMe, logout }
})