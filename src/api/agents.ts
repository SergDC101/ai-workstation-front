import { apiClient } from './client'
import type {
  Agent,
  AgentCreatePayload,
  AgentCreateResponse,
} from '@/types/agent'

export const agentsApi = {
  async list(): Promise<Agent[]> {
    const { data } = await apiClient.get<Agent[]>('/agent/')
    return data
  },

  async create(payload: AgentCreatePayload): Promise<AgentCreateResponse> {
    const { data } = await apiClient.post<AgentCreateResponse>('/agent/', payload)
    return data
  },

  async get(uuid: string): Promise<Agent> {
    const { data } = await apiClient.get<Agent>(`/agent/${uuid}`)
    return data
  },

  async remove(uuid: string): Promise<void> {
    await apiClient.delete(`/agent/${uuid}`)
  },
}