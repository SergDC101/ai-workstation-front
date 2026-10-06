import { defineStore } from 'pinia'
import { ref } from 'vue'
import { sourcesApi } from '@/api/sources'
import type { Source, SourceCreatePayload } from '@/types/source'

export const useSourcesStore = defineStore('sources', () => {
  const items = ref<Source[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await sourcesApi.list()
    } catch (e: any) {
      error.value = e?.message ?? 'Не удалось загрузить коллекции'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function create(payload: SourceCreatePayload) {
    const created = await sourcesApi.create(payload)
    // Перезагружаем — на случай, если бэк вернёт не всё, что нам нужно
    await fetchAll().catch(() => {})
    return created
  }

  async function remove(uuid: string) {
  const res = await sourcesApi.remove(uuid)
  items.value = items.value.filter((s) => s.uuid !== uuid)
  return res
}

  return { items, loading, error, fetchAll, create, remove }
})