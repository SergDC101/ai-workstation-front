// Существующие
export interface Agent {
  uuid: string
  name: string
  provider: string
}

export interface Provider {
  uuid: string
  name: string
}

export interface ModelRef {
  uuid: string
  name: string
}

export interface ProviderModels {
  chat: ModelRef[]
  embedding: ModelRef[]
}

// Создание
export interface AgentCreatePayload {
  name: string
  model_id: string
  system_prompt: string
  max_tokens: number
  temperature: number
}

export interface AgentCreateResponse {
  status: string
  message: string
  uuid: string
}

// Обновляем AgentDetail — теперь с sources
export interface AgentSourceRef {
  uuid: string
  name: string
}

export interface AgentMcpRef {
  uuid: string
  name: string
}

export interface AgentDetail {
  uuid: string
  name: string
  provider: string
  model: string
  system_prompt: string
  max_tokens: number
  temperature: number
  sources: AgentSourceRef[]
  mcp_servers: AgentMcpRef[]   // ⬅ новое
}

// ---- Обновление (PATCH /agent/:uuid) ----
export interface AgentUpdatePayload {
  name: string
  model_id: string
  system_prompt: string
  max_tokens: number
  temperature: number
}

export interface AgentUpdateResponse {
  status: string
  message: string
  uuid: string
}

export interface AgentDeleteResponse {
  status: string
  message: string
  uuid: string
}

export interface UnlinkSourcesResponse {
  status: string
  message: string
  agent_id: string
  removed_count: number
  removed_sources: string[]
  not_linked: string[]
}