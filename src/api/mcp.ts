import { apiClient } from './client'
import type {
  McpServer,
  McpDetail,
  McpCreatePayload,
  McpCreateResponse,
  McpDeleteResponse,
  McpLinkResponse,
  McpUnlinkResponse,
} from '@/types/mcp'

export const mcpApi = {
  async list(): Promise<McpServer[]> {
    const { data } = await apiClient.get<McpServer[]>('/provider/mcp')
    return data
  },

  async get(uuid: string): Promise<McpDetail> {
    const { data } = await apiClient.get<McpDetail>(`/provider/mcp/${uuid}`, {
      params: { mcp_server_uuid: uuid },
    })
    return data
  },

  async create(payload: McpCreatePayload): Promise<McpCreateResponse> {
    const { data } = await apiClient.post<McpCreateResponse>(
      '/provider/mcp',
      payload,
    )
    return data
  },

  async remove(uuid: string): Promise<McpDeleteResponse> {
    const { data } = await apiClient.delete<McpDeleteResponse>(
      `/provider/mcp/${uuid}`,
    )
    return data
  },

  async linkToAgent(agentId: string, mcpIds: string[]): Promise<McpLinkResponse> {
    const { data } = await apiClient.post<McpLinkResponse>(
      '/provider/mcp/agent',
      mcpIds,
      { params: { agent_id: agentId } },
    )
    return data
  },

  async unlinkFromAgent(
    agentId: string,
    mcpIds: string[],
  ): Promise<McpUnlinkResponse> {
    const { data } = await apiClient.delete<McpUnlinkResponse>(
      `/provider/mcp/agent/${agentId}`,
      { data: mcpIds },
    )
    return data
  },
}