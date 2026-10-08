import { apiClient } from './client'
import type {
  Client,
  ClientCreatePayload,
  ClientCreateResponse,
  ClientUpdateResponse,
  ClientDeleteResponse,
} from '@/types/client'

export interface ClientUpdatePayload {
  name?: string
  auth_token?: string
}

export const clientsApi = {
  async list(): Promise<Client[]> {
    const { data } = await apiClient.get<Client[]>('/clients/')
    return data
  },

  async create(payload: ClientCreatePayload): Promise<ClientCreateResponse> {
    const { data } = await apiClient.post<ClientCreateResponse>(
      '/clients/',
      payload,
    )
    return data
  },

  async update(
    uuid: string,
    payload: ClientUpdatePayload,
  ): Promise<ClientUpdateResponse> {
    const { data } = await apiClient.patch<ClientUpdateResponse>(
      `/clients/${uuid}`,
      payload,
    )
    return data
  },

  async remove(uuid: string): Promise<ClientDeleteResponse> {
    const { data } = await apiClient.delete<ClientDeleteResponse>(
      `/clients/${uuid}`,
    )
    return data
  },
}