import { apiClient } from './client'
import type {
  PermissionsResponse,
  PermissionCreateResponse,
  PermissionUpdateResponse,
  PermissionDeleteResponse,
} from '@/types/permission'

export const permissionsApi = {
  async list(): Promise<PermissionsResponse> {
    const { data } = await apiClient.get<PermissionsResponse>('/permission/')
    return data
  },

  async create(
    name: string,
    agentId: string,
    chatwootToken?: string,
  ): Promise<PermissionCreateResponse> {
    const params: Record<string, string> = { agent_id: agentId, name }
    if (chatwootToken) params.chatwoot_token = chatwootToken
    const { data } = await apiClient.post<PermissionCreateResponse>(
      '/permission/',
      null,
      { params },
    )
    return data
  },

  /** Обновить привязку агента у существующей связи */
  async update(
    agentId: string,
    externalToken: string,
  ): Promise<PermissionUpdateResponse> {
    const { data } = await apiClient.patch<PermissionUpdateResponse>(
      '/permission/',
      null,
      { params: { agent_id: agentId, external_token: externalToken } },
    )
    return data
  },

  async remove(externalToken: string): Promise<PermissionDeleteResponse> {
    const { data } = await apiClient.delete<PermissionDeleteResponse>(
      `/permission/${externalToken}`,
    )
    return data
  },
}