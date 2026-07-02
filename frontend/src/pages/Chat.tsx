import { useEffect, useRef } from 'react'
import { MessageSquare } from 'lucide-react'
import ChatHeader from '../components/chat/ChatHeader'
import ChatInput from '../components/chat/ChatInput'
import ChatMessageBubble from '../components/chat/ChatMessage'
import EmptyState from '../components/ui/EmptyState'
import { useChat } from '../contexts/ChatContext'

const SUGGESTIONS = [
  '这个项目的主要功能有哪些？',
  '知识库中有哪些文档？',
  '请总结一下已上传文档的内容',
  '如何使用这个问答系统？',
]

export default function Chat() {
  const {
    messages,
    input,
    setInput,
    loading,
    toolStatus,
    sendMessage,
    clearMessages,
    stopGeneration,
  } = useChat()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, toolStatus])

  return (
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-4xl flex-col">
      <ChatHeader onClear={clearMessages} hasMessages={messages.length > 0} />

      <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {messages.length === 0 ? (
          <EmptyState
            icon={<MessageSquare className="h-6 w-6" />}
            title="开始智能对话"
            description="基于已上传的知识库文档进行问答，Agent 会自动检索相关内容"
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setInput(s)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            }
          />
        ) : (
          <div className="space-y-6">
            {messages.map((message) => (
              <ChatMessageBubble
                key={message.id}
                message={message}
                toolStatus={message.streaming ? toolStatus : null}
              />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="-mx-4 -mb-4 mt-4 lg:-mx-6 lg:-mb-6">
        <ChatInput
          value={input}
          loading={loading}
          onChange={setInput}
          onSubmit={() => sendMessage(input)}
          onStop={stopGeneration}
        />
      </div>
    </div>
  )
}
