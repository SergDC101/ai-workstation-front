export interface WorkstationLink {
  id?: number
  agent_id: string
  external_token: string
  created_at?: string
}

export interface Permission {
  name: string
  token_chatwoot?: string          // только chatwoot
  client_uuid?: string             // chatwoot
  client_id?: string               // other
  client_name?: string             // оба варианта
  available_workstations: WorkstationLink[]
}

export interface PermissionsResponse {
  chatwoot: Permission[]
  other: Permission[]
}

export interface PermissionCreateResponse {
  status: string
  message: string
  uuid: string
  agent_id: string
  external_token: string
  date_create: string
  date_update: string
}

export interface PermissionUpdateResponse {
  status: string
  message: string
  uuid: string
  agent_id: string
  external_token: string
  date_create: string
  date_update: string
}

export interface PermissionDeleteResponse {
  status: string
  message: string
  external_token: string
  chatwoot_relation_deleted: boolean
}