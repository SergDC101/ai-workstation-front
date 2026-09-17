import { apiClient } from './client'
import type { Source, SourceCreatePayload } from '@/types/source'

export const sourcesApi = {
  async list(): Promise<Source[]> {
    const { data } = await apiClient.get<Source[]>('/source/')
    return data
  },

  async create(payload: SourceCreatePayload): Promise<Source> {
    const { data } = await apiClient.post<Source>('/source/', payload)
    return data
  },

  async get(uuid: string): Promise<Source> {
    const { data } = await apiClient.get<Source>(`/source/${uuid}`)
    return data
  },

  async remove(uuid: string): Promise<void> {
    await apiClient.delete(`/source/${uuid}`)
  },
}