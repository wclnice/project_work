import { ChevronDown, FileText } from 'lucide-react'
import { useState } from 'react'
import type { SourceCitation } from '../../types'
import { getFileIcon, getFileIconColor } from '../../utils/fileIcon'
import { cn } from '../../utils/cn'

interface SourcePanelProps {
  sources: SourceCitation[]
}

export default function SourcePanel({ sources }: SourcePanelProps) {
  if (sources.length === 0) return null

  return (
    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">引用来源 ({sources.length})</p>
      {sources.map((source, index) => (
        <SourceItem key={`${source.doc_id}-${source.chunk_index}-${index}`} source={source} />
      ))}
    </div>
  )
}

function SourceItem({ source }: { source: SourceCitation }) {
  const [open, setOpen] = useState(false)
  const Icon = getFileIcon(source.filename)
  const iconColor = getFileIconColor(source.filename)
  const scorePercent = source.score != null ? Math.round(source.score * 100) : null

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 p-3 text-left"
      >
        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-md', iconColor)}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-800">{source.filename}</p>
          <p className="text-xs text-slate-500">
            {source.page ? `第 ${source.page} 页` : '全文'}
            {scorePercent != null && ` · 相关度 ${scorePercent}%`}
          </p>
          {scorePercent != null && (
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{ width: `${scorePercent}%` }}
              />
            </div>
          )}
        </div>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-slate-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="border-t border-slate-200 px-3 pb-3">
          <p className="flex items-start gap-2 pt-2 text-sm leading-relaxed text-slate-600">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <span className="whitespace-pre-wrap">{source.content}</span>
          </p>
        </div>
      )}
    </div>
  )
}
