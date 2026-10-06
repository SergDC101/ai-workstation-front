export interface McpServer {
  uuid: string
  name: string
  url: string
}

export interface McpCreatePayload {
  name: string
  url: string
}

export interface McpCreateResponse {
  status: string
  message: string
  uuid: string
  name: string
  url: string
  date_create: string
}

export interface McpTool {
  name: string
  description: string
  input_schema: Record<string, any>
  output_schema?: Record<string, any>
}

export interface McpDetail {
  uuid: string
  name: string
  url: string
  tools: McpTool[]
}

export interface McpLinkResponse {
  status: string
  message: string
  agent_id: string
  added_count: number
  added_servers: string[]
  already_linked: string[]
  skipped_count: number
}

export interface McpUnlinkResponse {
  status: string
  message: string
  agent_id: string
  removed_count: number
  removed_servers: string[]
  not_linked: string[]
}

export interface McpDeleteResponse {
  status: string
  message: string
  uuid: string
}