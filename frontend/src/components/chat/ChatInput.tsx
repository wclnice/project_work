import { Send, Square } from 'lucide-react'
import { useRef } from 'react'
import Button from '../ui/Button'

interface ChatInputProps {
  value: string
  loading: boolean
  onChange: (value: string) => void
  onSubmit: () => void
  onStop: () => void
}

export default function ChatInput({ value, loading, onChange, onSubmit, onStop }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!loading && value.trim()) onSubmit()
    }
  }

  return (
    <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
      <div className="mx-auto flex max-w-4xl items-end gap-3">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的问题... (Enter 发送，Shift+Enter 换行)"
          disabled={loading}
          rows={1}
          className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition-colors focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
          style={{ height: 'auto' }}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement
            target.style.height = 'auto'
            target.style.height = `${Math.min(target.scrollHeight, 128)}px`
          }}
        />
        {loading ? (
          <Button variant="secondary" onClick={onStop} className="shrink-0">
            <Square className="h-4 w-4 fill-current" />
            停止
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={onSubmit}
            disabled={!value.trim()}
            className="shrink-0"
          >
            <Send className="h-4 w-4" />
            发送
          </Button>
        )}
      </div>
    </div>
  )
}
