import { useQuery } from '@tanstack/react-query'
import { Database, Trash2 } from 'lucide-react'
import { listDocuments } from '../../api/client'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

interface ChatHeaderProps {
  onClear: () => void
  hasMessages: boolean
}

export default function ChatHeader({ onClear, hasMessages }: ChatHeaderProps) {
  const { data: documents = [] } = useQuery({
    queryKey: ['documents'],
    queryFn: listDocuments,
  })
  const readyCount = documents.filter((d) => d.status === 'ready').length

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm text-slate-500">
          基于知识库内容进行智能问答，支持 Agent 工具调用与流式输出
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="info" className="gap-1.5 px-3 py-1">
          <Database className="h-3.5 w-3.5" />
          {readyCount} 份文档可用
        </Badge>
        {hasMessages && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            <Trash2 className="h-4 w-4" />
            清空对话
          </Button>
        )}
      </div>
    </div>
  )
}
