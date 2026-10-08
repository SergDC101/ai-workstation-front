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
    options?: {
      chatwootToken?: string
      clientId?: string
    },
  ): Promise<PermissionCreateResponse> {
    const params: Record<string, string> = {
      agent_id: agentId,
      name,
    }
    if (options?.chatwootToken) params.chatwoot_token = options.chatwootToken
    if (options?.clientId) params.uuid_client = options.clientId

    const { data } = await apiClient.post<PermissionCreateResponse>(
      '/permission/',
      null,
      { params },
    )
    return data
  },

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