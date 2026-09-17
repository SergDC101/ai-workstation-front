import { apiClient } from './client'
import type {
  DocumentItem,
  DocumentUploadResponse,
  DocumentDetail,
  DocumentDeleteResponse,
  SplitMode,
} from '@/types/document'

interface SplitParams {
  split_mode: SplitMode
  chunk_size?: number
  chunk_overlap?: number
}

function buildFormData(file: File, params: SplitParams): FormData {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('split_mode', params.split_mode)
  if (params.split_mode === 'chunks') {
    if (params.chunk_size != null) fd.append('chunk_size', String(params.chunk_size))
    if (params.chunk_overlap != null) fd.append('chunk_overlap', String(params.chunk_overlap))
  }
  return fd
}

export const documentsApi = {
  async list(sourceUuid: string): Promise<DocumentItem[]> {
    const { data } = await apiClient.get<DocumentItem[]>(
      `/source/${sourceUuid}/document/`,
    )
    return data
  },

  async checkSplit(file: File, params: SplitParams): Promise<string[]> {
    const fd = buildFormData(file, params)
    const { data } = await apiClient.post<string[]>(
      '/documents/check_split/',
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
    return data
  },

  async upload(
    sourceUuid: string,
    file: File,
    params: SplitParams,
  ): Promise<DocumentUploadResponse> {
    const fd = buildFormData(file, params)
    const { data } = await apiClient.post<DocumentUploadResponse>(
      `/source/${sourceUuid}/document`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )
    return data
  },

  /** Детали документа по group_id */
  async get(groupId: string): Promise<DocumentDetail> {
    const { data } = await apiClient.get<DocumentDetail>(
      `/source/document/${groupId}`,
    )
    return data
  },

  /** Удалить документ по group_id */
  async remove(groupId: string): Promise<DocumentDeleteResponse> {
    const { data } = await apiClient.delete<DocumentDeleteResponse>(
      `/source/document/${groupId}`,
    )
    return data
  },
}