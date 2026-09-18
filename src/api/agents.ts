import { apiClient } from './client'
import type {
  Agent,
  AgentDetail,
  AgentCreatePayload,
  AgentCreateResponse,
  AgentUpdatePayload,
  AgentUpdateResponse,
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
  async list(): Promise<Agent[]> {
    const { data } = await apiClient.get<Agent[]>('/agent/')
    return data
  },

  async create(payload: AgentCreatePayload): Promise<AgentCreateResponse> {
    const { data } = await apiClient.post<AgentCreateResponse>('/agent/', payload)
    return data
  },

  async get(uuid: string): Promise<AgentDetail> {
    const { data } = await apiClient.get<AgentDetail>(`/agent/${uuid}`)
    return data
  },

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

  async remove(uuid: string): Promise<void> {
    await apiClient.delete(`/agent/${uuid}`)
  },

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
}