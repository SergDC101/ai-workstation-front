import { apiClient } from './client'
import type {
  Agent,
  AgentDetail,
  AgentCreatePayload,
  AgentCreateResponse,
  AgentUpdatePayload,
  AgentUpdateResponse,
  AgentDeleteResponse,
  UnlinkSourcesResponse,
} from '@/types/agent'

export interface LinkSourcesResponse {
  status: string
  message: string
  agent_id: string
  added_count: number
  added_sources: string[]
  already_linked: string[]
  skipped_count: number
}

export const agentsApi = {
  /** Список всех агентов */
  async list(): Promise<Agent[]> {
    const { data } = await apiClient.get<Agent[]>('/agent/')
    return data
  },

  /** Создание агента */
  async create(payload: AgentCreatePayload): Promise<AgentCreateResponse> {
    const { data } = await apiClient.post<AgentCreateResponse>('/agent/', payload)
    return data
  },

  /** Детальная агента (с привязанными sources) */
  async get(uuid: string): Promise<AgentDetail> {
    const { data } = await apiClient.get<AgentDetail>(`/agent/${uuid}`)
    return data
  },

  /** Обновление агента */
  async update(
    uuid: string,
    payload: AgentUpdatePayload,
  ): Promise<AgentUpdateResponse> {
    const { data } = await apiClient.patch<AgentUpdateResponse>(
      `/agent/${uuid}`,
      payload,
    )
    return data
  },

  /** Удаление агента */
  async remove(uuid: string): Promise<AgentDeleteResponse> {
    const { data } = await apiClient.delete<AgentDeleteResponse>(`/agent/${uuid}`)
    return data
  },

  /** Привязать коллекции (sources) к агенту */
  async linkSources(
    agentId: string,
    sourceIds: string[],
  ): Promise<LinkSourcesResponse> {
    const { data } = await apiClient.post<LinkSourcesResponse>(
      '/agent/source/',
      sourceIds,
      { params: { agent_id: agentId } },
    )
    return data
  },

  /** Отвязать коллекции (sources) от агента */
  async unlinkSources(
    agentId: string,
    sourceIds: string[],
  ): Promise<UnlinkSourcesResponse> {
    const { data } = await apiClient.delete<UnlinkSourcesResponse>(
      `/agent/${agentId}/sources`,
      {
        data: { source_ids: sourceIds },
      },
    )
    return data
  },
}