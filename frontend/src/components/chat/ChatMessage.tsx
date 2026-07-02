import { Bot, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import type { ChatMessage } from '../../types'
import Badge from '../ui/Badge'
import SourcePanel from './SourcePanel'
import { cn } from '../../utils/cn'

interface ChatMessageProps {
  message: ChatMessage
  toolStatus?: string | null
}

export default function ChatMessageBubble({ message, toolStatus }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600',
        )}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      <div className={cn('max-w-[80%] min-w-0', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-3 shadow-sm',
            isUser
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white text-slate-800',
          )}
        >
          {!isUser && toolStatus && (
            <Badge variant="info" className="mb-2">
              {toolStatus}
            </Badge>
          )}

          {isUser ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
          ) : (
            <div className="markdown-body text-sm leading-relaxed">
              {message.content ? (
                <ReactMarkdown>{message.content}</ReactMarkdown>
              ) : null}
              {message.streaming && (
                <span className="ml-0.5 inline-block h-4 w-0.5 cursor-blink bg-slate-400 align-middle" />
              )}
            </div>
          )}
        </div>

        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="mt-1 w-full">
            <SourcePanel sources={message.sources} />
          </div>
        )}
      </div>
    </div>
  )
}
