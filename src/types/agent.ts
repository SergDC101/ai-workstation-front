export interface Agent {
  uuid: string
  name: string
  provider: string
}

// Провайдеры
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

// Создание агента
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