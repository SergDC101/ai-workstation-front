import { defineStore } from 'pinia'
import { ref } from 'vue'
import { clientsApi } from '@/api/clients'
import type { Client, ClientCreatePayload } from '@/types/client'
import { generateUuid } from '@/utils/generateToken'

export const useClientsStore = defineStore('clients', () => {
  const items = ref<Client[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await clientsApi.list()
    } catch (e: any) {
      error.value = e?.message ?? 'Не удалось загрузить клиентов'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function create(payload: ClientCreatePayload) {
    const res = await clientsApi.create(payload)
    await fetchAll().catch(() => {})
    return res
  }

  async function updateName(uuid: string, name: string) {
    const res = await clientsApi.update(uuid, { name })
    await fetchAll().catch(() => {})
    return res
  }

  /**
   * Перегенерация auth_token:
   * 1) фронт генерирует новый UUID
   * 2) PATCH /clients/:uuid с { auth_token: newUuid }
   */
  async function regenerateToken(uuid: string) {
    const newToken = generateUuid()
    const res = await clientsApi.update(uuid, { auth_token: newToken })
    // Локально обновляем, чтобы не ждать fetchAll
    const idx = items.value.findIndex((c) => c.uuid === uuid)
    if (idx !== -1) {
      items.value[idx] = {
        ...items.value[idx],
        auth_token: res.auth_token,
        date_update: res.date_update,
      }
    }
    return res
  }

  async function remove(uuid: string) {
    const res = await clientsApi.remove(uuid)
    items.value = items.value.filter((c) => c.uuid !== uuid)
    return res
  }

  return {
    items,
    loading,
    error,
    fetchAll,
    create,
    updateName,
    regenerateToken,
    remove,
  }
})