import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { streamChat, toolLabel } from '../api/client'
import type { ChatMessage, SourceCitation } from '../types'

function createId() {
  return crypto.randomUUID()
}

interface ChatContextValue {
  messages: ChatMessage[]
  input: string
  setInput: (value: string) => void
  loading: boolean
  toolStatus: string | null
  sendMessage: (question: string) => Promise<void>
  clearMessages: () => void
  stopGeneration: () => void
}

const ChatContext = createContext<ChatContextValue | null>(null)

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [toolStatus, setToolStatus] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(async (question: string) => {
    const trimmed = question.trim()
    if (!trimmed || loading) return

    const userMessage: ChatMessage = {
      id: createId(),
      role: 'user',
      content: trimmed,
    }
    const assistantId = createId()

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantId, role: 'assistant', content: '', streaming: true },
    ])
    setInput('')
    setLoading(true)
    setToolStatus(null)

    abortRef.current?.abort()
    abortRef.current = new AbortController()

    let answer = ''
    let sources: SourceCitation[] = []

    try {
      await streamChat(
        trimmed,
        (event) => {
          if (event.type === 'tool_start') {
            setToolStatus(`正在${toolLabel(event.tool)}...`)
          } else if (event.type === 'tool_end') {
            setToolStatus(null)
          } else if (event.type === 'token') {
            answer += event.content
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantId
                  ? { ...msg, content: answer, streaming: true }
                  : msg,
              ),
            )
          } else if (event.type === 'sources') {
            sources = event.sources
          } else if (event.type === 'error') {
            throw new Error(event.message)
          }
        },
        abortRef.current.signal,
      )

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? { ...msg, content: answer || '（无回答）', sources, streaming: false }
            : msg,
        ),
      )
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: answer || '（已停止生成）', streaming: false }
              : msg,
          ),
        )
        return
      }
      const message = error instanceof Error ? error.message : '请求失败'
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? { ...msg, content: `错误：${message}`, streaming: false }
            : msg,
        ),
      )
    } finally {
      setLoading(false)
      setToolStatus(null)
    }
  }, [loading])

  const clearMessages = useCallback(() => {
    abortRef.current?.abort()
    setMessages([])
    setLoading(false)
    setToolStatus(null)
  }, [])

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  return (
    <ChatContext.Provider
      value={{
        messages,
        input,
        setInput,
        loading,
        toolStatus,
        sendMessage,
        clearMessages,
        stopGeneration,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) {
    throw new Error('useChat must be used within ChatProvider')
  }
  return ctx
}
