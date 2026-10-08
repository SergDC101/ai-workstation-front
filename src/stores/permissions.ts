import { defineStore } from 'pinia'
import { ref } from 'vue'
import { permissionsApi } from '@/api/permissions'
import type { Permission } from '@/types/permission'

export const usePermissionsStore = defineStore('permissions', () => {
  const chatwoot = ref<Permission[]>([])
  const other = ref<Permission[]>([])

  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      const res = await permissionsApi.list()
      chatwoot.value = res.chatwoot ?? []
      other.value = res.other ?? []
    } catch (e: any) {
      error.value = e?.message ?? 'Не удалось загрузить доступы'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function create(
    name: string,
    agentId: string,
    options?: { chatwootToken?: string; clientId?: string },
  ) {
    const res = await permissionsApi.create(name, agentId, options)
    await fetchAll().catch(() => {})
    return res
  }

  async function update(agentId: string, externalToken: string) {
    const res = await permissionsApi.update(agentId, externalToken)
    await fetchAll().catch(() => {})
    return res
  }

  async function remove(externalToken: string) {
    const res = await permissionsApi.remove(externalToken)
    await fetchAll().catch(() => {})
    return res
  }

  return { chatwoot, other, loading, error, fetchAll, create, update, remove }
})