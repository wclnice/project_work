export interface Document {
  id: string
  filename: string
  file_size: number
  status: 'pending' | 'processing' | 'ready' | 'failed'
  chunk_count: number
  error_message: string | null
  created_at: string
  updated_at: string
}

export interface SourceCitation {
  doc_id: string
  filename: string
  page: number | null
  chunk_index: number
  content: string
  score: number | null
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: SourceCitation[]
  streaming?: boolean
}

export type StreamEvent =
  | { type: 'token'; content: string }
  | { type: 'tool_start'; tool: string }
  | { type: 'tool_end'; tool: string }
  | { type: 'sources'; sources: SourceCitation[] }
  | { type: 'done' }
  | { type: 'error'; message: string }
