import { defineStore } from 'pinia'
import { ref } from 'vue'
import { mcpApi } from '@/api/mcp'
import type { McpServer, McpDetail, McpCreatePayload } from '@/types/mcp'

export const useMcpStore = defineStore('mcp', () => {
  const items = ref<McpServer[]>([])
  const details = ref<Record<string, McpDetail>>({})
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await mcpApi.list()
    } catch (e: any) {
      error.value = e?.message ?? 'Не удалось загрузить MCP-серверы'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function fetchDetail(uuid: string): Promise<McpDetail> {
    const detail = await mcpApi.get(uuid)
    details.value[uuid] = detail
    return detail
  }

  async function create(payload: McpCreatePayload) {
    const res = await mcpApi.create(payload)
    await fetchAll().catch(() => {})
    return res
  }

  async function remove(uuid: string) {
    const res = await mcpApi.remove(uuid)
    items.value = items.value.filter((m) => m.uuid !== uuid)
    delete details.value[uuid]
    return res
  }

  return { items, details, loading, error, fetchAll, fetchDetail, create, remove }
})