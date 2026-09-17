import { apiClient } from './client'
import type { Provider, ProviderModels } from '@/types/agent'

export const providersApi = {
  async list(): Promise<Provider[]> {
    const { data } = await apiClient.get<Provider[]>('/provider/')
    return data
  },

  async models(providerId: string): Promise<ProviderModels> {
    const { data } = await apiClient.get<ProviderModels>('/provider/models', {
      params: { provider_id: providerId },
    })
    return data
  },
}