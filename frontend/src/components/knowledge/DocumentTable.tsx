import { Loader2, Trash2 } from 'lucide-react'
import { formatFileSize } from '../../api/client'
import type { Document } from '../../types'
import { getFileIcon, getFileIconColor } from '../../utils/fileIcon'
import { cn } from '../../utils/cn'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'
import EmptyState from '../ui/EmptyState'
import { Files } from 'lucide-react'

interface DocumentTableProps {
  documents: Document[]
  onDelete: (doc: Document) => void
  deleting?: boolean
}

function statusBadge(status: Document['status']) {
  switch (status) {
    case 'ready':
      return <Badge variant="success">已就绪</Badge>
    case 'processing':
      return (
        <Badge variant="info" className="gap-1.5">
          <Loader2 className="h-3 w-3 animate-spin" />
          处理中
        </Badge>
      )
    case 'pending':
      return <Badge variant="warning" dot>等待中</Badge>
    case 'failed':
      return <Badge variant="danger">失败</Badge>
    default:
      return <Badge>{status}</Badge>
  }
}

export default function DocumentTable({ documents, onDelete, deleting }: DocumentTableProps) {
  if (documents.length === 0) {
    return (
      <Card padding={false}>
        <EmptyState
          icon={<Files className="h-6 w-6" />}
          title="暂无文档"
          description="上传 PDF、Word 或文本文件开始构建知识库"
        />
      </Card>
    )
  }

  return (
    <>
      {/* Desktop table */}
      <Card padding={false} className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">文件名</th>
                <th className="px-4 py-3">大小</th>
                <th className="px-4 py-3">分块</th>
                <th className="px-4 py-3">状态</th>
                <th className="px-4 py-3">上传时间</th>
                <th className="px-4 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {documents.map((doc) => {
                const Icon = getFileIcon(doc.filename)
                const iconColor = getFileIconColor(doc.filename)
                return (
                  <tr key={doc.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', iconColor)}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{doc.filename}</p>
                          {doc.error_message && (
                            <p className="mt-0.5 truncate text-xs text-red-600" title={doc.error_message}>
                              {doc.error_message}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatFileSize(doc.file_size)}</td>
                    <td className="px-4 py-3 text-slate-600">{doc.chunk_count}</td>
                    <td className="px-4 py-3">{statusBadge(doc.status)}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(doc.created_at).toLocaleString('zh-CN')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        disabled={deleting}
                        onClick={() => onDelete(doc)}
                      >
                        <Trash2 className="h-4 w-4" />
                        删除
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {documents.map((doc) => {
          const Icon = getFileIcon(doc.filename)
          const iconColor = getFileIconColor(doc.filename)
          return (
            <Card key={doc.id} className="flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', iconColor)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900">{doc.filename}</p>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500">
                    <span>{formatFileSize(doc.file_size)}</span>
                    <span>·</span>
                    <span>{doc.chunk_count} 分块</span>
                  </div>
                  {doc.error_message && (
                    <p className="mt-1 text-xs text-red-600">{doc.error_message}</p>
                  )}
                </div>
                {statusBadge(doc.status)}
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-400">
                  {new Date(doc.created_at).toLocaleString('zh-CN')}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600"
                  disabled={deleting}
                  onClick={() => onDelete(doc)}
                >
                  <Trash2 className="h-4 w-4" />
                  删除
                </Button>
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}
