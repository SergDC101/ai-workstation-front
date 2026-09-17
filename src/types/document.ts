// --- Существующие типы (оставляем) ---
export type SplitMode = 'none' | 'page' | 'headers' | 'chunks'

export interface DocumentItem {
  group_id: string
  name: string
  total_pages: number
}

export interface DocumentUploadResponse {
  message: string
  data: string[]
  error: boolean
}

// --- Новые типы для детальной страницы ---

export interface DocumentPage {
  uuid: string
  page: number
  text: string
  qdrant_uuid: string
}

export interface DocumentDetail {
  group_id: string
  split_type: SplitMode
  chunk_size: number
  chunk_overlap: number
  total_pages: number
  name: string
  source_id: string
  pages: DocumentPage[]
}

export interface DocumentDeleteResponse {
  status: string
  message: string
  group_id: string
  source_name: string
  deleted_count: number
}