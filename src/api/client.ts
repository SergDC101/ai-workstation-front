import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8064'

export const apiClient = axios.create({
  baseURL,
  headers: {
    Accept: '*/*',
  },
})

// Здесь позже добавим интерцепторы:
// - request: подстановка Authorization: Bearer <token>
// - response: обработка 401 → refresh token / logout