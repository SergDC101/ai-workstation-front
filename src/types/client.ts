export interface Client {
  uuid: string
  name: string
  auth_token: string
  date_update: string | null
}

export interface ClientCreatePayload {
  name: string
}

export interface ClientCreateResponse {
  status: string
  message: string
  uuid: string
  name: string
  auth_token: string
  date_create: string
}

export interface ClientUpdateResponse {
  status: string
  message: string
  uuid: string
  name: string
  auth_token: string
  date_update: string
}

export interface ClientDeleteResponse {
  status: string
  message: string
  uuid: string
}

export interface RegenerateTokenResponse {
  status: string
  message: string
  uuid: string
  auth_token: string
  date_update: string
}