import { defineStore } from 'pinia'
import { ref } from 'vue'
import { agentsApi } from '@/api/agents'
import type {
  Agent,
  AgentCreatePayload,
  AgentCreateResponse,
} from '@/types/agent'

export const useAgentsStore = defineStore('agents', () => {
  const items = ref<Agent[]>([])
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

  async function create(payload: AgentCreatePayload): Promise<AgentCreateResponse> {
    const res = await agentsApi.create(payload)
    // Перезагрузим список, чтобы получить актуальные данные с бэка
    await fetchAll().catch(() => {})
    return res
  }

  async function remove(uuid: string) {
    await agentsApi.remove(uuid)
    items.value = items.value.filter((a) => a.uuid !== uuid)
  }

  return { items, loading, error, fetchAll, create, remove }
})