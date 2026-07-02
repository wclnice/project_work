import { CheckCircle2, Clock, FileStack, Files } from 'lucide-react'
import { StatCard } from '../ui/Card'
import type { Document } from '../../types'

interface StatsCardsProps {
  documents: Document[]
}

export default function StatsCards({ documents }: StatsCardsProps) {
  const readyCount = documents.filter((d) => d.status === 'ready').length
  const processingCount = documents.filter(
    (d) => d.status === 'pending' || d.status === 'processing',
  ).length
  const totalChunks = documents.reduce((sum, d) => sum + d.chunk_count, 0)

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="文档总数"
        value={documents.length}
        icon={<Files className="h-5 w-5" />}
        accent="bg-blue-50 text-blue-600"
      />
      <StatCard
        title="已就绪"
        value={readyCount}
        icon={<CheckCircle2 className="h-5 w-5" />}
        accent="bg-emerald-50 text-emerald-600"
      />
      <StatCard
        title="总分块数"
        value={totalChunks}
        icon={<FileStack className="h-5 w-5" />}
        accent="bg-purple-50 text-purple-600"
      />
      <StatCard
        title="处理中"
        value={processingCount}
        icon={<Clock className="h-5 w-5" />}
        accent="bg-amber-50 text-amber-600"
        description={processingCount > 0 ? '自动刷新中' : undefined}
      />
    </div>
  )
}
