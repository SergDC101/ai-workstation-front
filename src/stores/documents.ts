import { defineStore } from 'pinia'
import { ref } from 'vue'
import { documentsApi } from '@/api/documents'
import type { DocumentItem, DocumentDetail, SplitMode } from '@/types/document'

interface SplitParams {
  split_mode: SplitMode
  chunk_size?: number
  chunk_overlap?: number
}

export const useDocumentsStore = defineStore('documents', () => {
  const bySource = ref<Record<string, DocumentItem[]>>({})
  const details = ref<Record<string, DocumentDetail>>({})   // кэш деталей по group_id
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll(sourceUuid: string) {
    loading.value = true
    error.value = null
    try {
      bySource.value[sourceUuid] = await documentsApi.list(sourceUuid)
    } catch (e: any) {
      error.value = e?.message ?? 'Не удалось загрузить документы'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function upload(sourceUuid: string, file: File, params: SplitParams) {
    const res = await documentsApi.upload(sourceUuid, file, params)
    await fetchAll(sourceUuid).catch(() => {})
    return res
  }

  async function fetchDetail(groupId: string): Promise<DocumentDetail> {
    const detail = await documentsApi.get(groupId)
    details.value[groupId] = detail
    return detail
  }

  async function remove(groupId: string) {
    const res = await documentsApi.remove(groupId)
    // Удаляем из кэша деталей
    delete details.value[groupId]
    // Удаляем из списков всех коллекций
    for (const key of Object.keys(bySource.value)) {
      bySource.value[key] = bySource.value[key].filter(
        (d) => d.group_id !== groupId,
      )
    }
    return res
  }

  return {
    bySource,
    details,
    loading,
    error,
    fetchAll,
    upload,
    fetchDetail,
    remove,
  }
})