import { defineStore } from 'pinia'
import { ref } from 'vue'

interface User {
  id: number
  name: string
  email: string
  avatar?: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>({
    id: 1,
    name: 'Иван Иванов',
    email: 'ivan@example.com',
    avatar: undefined,
  })

  const logout = () => {
    user.value = null
  }

  return { user, logout }
})