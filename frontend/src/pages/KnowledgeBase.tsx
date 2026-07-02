import { useCallback, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteDocument, listDocuments, uploadDocument } from '../api/client'
import DocumentTable from '../components/knowledge/DocumentTable'
import StatsCards from '../components/knowledge/StatsCards'
import UploadZone from '../components/knowledge/UploadZone'
import Modal from '../components/ui/Modal'
import { StatCardsSkeleton, TableSkeleton } from '../components/ui/Skeleton'
import type { Document } from '../types'

export default function KnowledgeBase() {
  const queryClient = useQueryClient()
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [deletingDoc, setDeletingDoc] = useState<Document | null>(null)

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: listDocuments,
    refetchInterval: (query) => {
      const docs = query.state.data ?? []
      const hasPending = docs.some((d) => d.status === 'pending' || d.status === 'processing')
      return hasPending ? 2000 : false
    },
  })

  const uploadMutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: (data) => {
      setUploadError(null)
      setToast(`「${data.filename}」上传成功，正在入库...`)
      setTimeout(() => setToast(null), 3000)
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
    onError: (error: Error) => setUploadError(error.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => {
      setDeletingDoc(null)
      setToast('文档已删除')
      setTimeout(() => setToast(null), 3000)
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
  })

  const handleFiles = useCallback(
    (files: FileList) => {
      setUploadError(null)
      Array.from(files).forEach((file) => uploadMutation.mutate(file))
    },
    [uploadMutation],
  )

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}

      {isLoading ? <StatCardsSkeleton /> : <StatsCards documents={documents} />}

      <UploadZone uploading={uploadMutation.isPending} onFiles={handleFiles} />

      {uploadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {uploadError}
        </div>
      )}

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : (
        <DocumentTable
          documents={documents}
          onDelete={setDeletingDoc}
          deleting={deleteMutation.isPending}
        />
      )}

      <Modal
        open={!!deletingDoc}
        title="确认删除"
        description={deletingDoc ? `确定删除「${deletingDoc.filename}」？此操作不可恢复，相关向量数据也将被清除。` : undefined}
        confirmText="删除"
        confirmVariant="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => deletingDoc && deleteMutation.mutate(deletingDoc.id)}
        onCancel={() => setDeletingDoc(null)}
      />
    </div>
  )
}
