export interface WorkstationLink {
  id?: number                  // в "other" может не быть
  agent_id: string
  external_token: string
  created_at?: string          // в "other" может не быть
}

export interface Permission {
  name: string
  token_chatwoot?: string      // только в chatwoot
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

export interface PermissionDeleteResponse {
  status: string
  message: string
  external_token: string
  chatwoot_relation_deleted: boolean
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