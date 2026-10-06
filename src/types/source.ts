export interface Source {
  uuid: string
  name: string
  provider: string
  model: string
}

export interface SourceCreatePayload {
  name: string
  model_id: string
}

export interface SourceDeleteResponse {
  status: string
  message: string
  uuid: string
}