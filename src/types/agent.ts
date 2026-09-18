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

// ---- Детальная агента (GET /agent/:uuid) ----
export interface AgentDetail {
  uuid: string
  name: string
  provider: string       // имя провайдера (строка)
  model: string          // имя модели (строка)
  system_prompt: string
  max_tokens: number
  temperature: number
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