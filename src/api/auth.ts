import { apiClient } from './client'
import type { LoginResponse, CurrentUser } from '@/types/auth'

export const authApi = {
  async login(username: string, password: string): Promise<LoginResponse> {
    // FastAPI-Users ждёт form-urlencoded
    const params = new URLSearchParams()
    params.append('grant_type', 'password')
    params.append('username', username)
    params.append('password', password)

    const { data } = await apiClient.post<LoginResponse>(
      '/auth/jwt/login',
      params,
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      },
    )
    return data
  },

  async me(): Promise<CurrentUser> {
    const { data } = await apiClient.get<CurrentUser>('/auth/users/me')
    return data
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/jwt/logout')
  },
}