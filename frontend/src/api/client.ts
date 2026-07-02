import type { Document, SourceCitation, StreamEvent } from '../types'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ''

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail ?? 'Request failed')
  }
  return response.json() as Promise<T>
}

export async function listDocuments(): Promise<Document[]> {
  const response = await fetch(`${API_BASE}/api/v1/documents`)
  return handleResponse<Document[]>(response)
}

export async function getDocument(docId: string): Promise<Document> {
  const response = await fetch(`${API_BASE}/api/v1/documents/${docId}`)
  return handleResponse<Document>(response)
}

export async function uploadDocument(file: File): Promise<{ id: string; filename: string; status: string }> {
  const formData = new FormData()
  formData.append('file', file)
  const response = await fetch(`${API_BASE}/api/v1/documents/upload`, {
    method: 'POST',
    body: formData,
  })
  return handleResponse(response)
}

export async function deleteDocument(docId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/api/v1/documents/${docId}`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail ?? 'Delete failed')
  }
}

export async function streamChat(
  question: string,
  onEvent: (event: StreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API_BASE}/api/v1/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
    signal,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail ?? 'Chat stream failed')
  }

  const reader = response.body?.getReader()
  if (!reader) {
    throw new Error('No response body')
  }

  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        onEvent(JSON.parse(line.slice(6)) as StreamEvent)
      }
    }
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function statusLabel(status: Document['status']): string {
  const labels: Record<Document['status'], string> = {
    pending: '等待处理',
    processing: '处理中',
    ready: '已就绪',
    failed: '失败',
  }
  return labels[status]
}

export function statusColor(status: Document['status']): string {
  const colors: Record<Document['status'], string> = {
    pending: 'bg-amber-100 text-amber-800',
    processing: 'bg-blue-100 text-blue-800',
    ready: 'bg-emerald-100 text-emerald-800',
    failed: 'bg-red-100 text-red-800',
  }
  return colors[status]
}

export function toolLabel(tool: string): string {
  const labels: Record<string, string> = {
    search_knowledge_base: '检索知识库',
    list_documents: '列出文档',
    get_document_summary: '获取文档摘要',
  }
  return labels[tool] ?? tool
}

export type { SourceCitation }
