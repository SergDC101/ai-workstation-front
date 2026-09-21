import { defineStore } from 'pinia'
import { ref } from 'vue'
import { agentsApi } from '@/api/agents'
import type {
  Agent,
  AgentDetail,
  AgentCreatePayload,
  AgentCreateResponse,
  AgentUpdatePayload,
} from '@/types/agent'

export const useAgentsStore = defineStore('agents', () => {
  const items = ref<Agent[]>([])
  const details = ref<Record<string, AgentDetail>>({})   // кэш по uuid
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await agentsApi.list()
    } catch (e: any) {
      error.value = e?.message ?? 'Не удалось загрузить агентов'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function fetchDetail(uuid: string): Promise<AgentDetail> {
    const detail = await agentsApi.get(uuid)
    details.value[uuid] = detail
    return detail
  }

  async function create(payload: AgentCreatePayload): Promise<AgentCreateResponse> {
    const res = await agentsApi.create(payload)
    await fetchAll().catch(() => {})
    return res
  }

  async function update(uuid: string, payload: AgentUpdatePayload) {
    const res = await agentsApi.update(uuid, payload)
    // Обновляем кэш деталей
    await fetchDetail(uuid).catch(() => {})
    // Обновляем элемент в списке (имя могло измениться)
    const idx = items.value.findIndex((a) => a.uuid === uuid)
    if (idx !== -1 && details.value[uuid]) {
      items.value[idx] = {
        uuid,
        name: details.value[uuid].name,
        provider: details.value[uuid].provider,
      }
    }
    return res
  }

  async function remove(uuid: string) {
    const res = await agentsApi.remove(uuid)
    items.value = items.value.filter((a) => a.uuid !== uuid)
    delete details.value[uuid]
    return res
  }

  return {
    items,
    details,
    loading,
    error,
    fetchAll,
    fetchDetail,
    create,
    update,
    remove,
  }
})