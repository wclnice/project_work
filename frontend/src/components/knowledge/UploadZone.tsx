import { Loader2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import Button from '../ui/Button'
import { cn } from '../../utils/cn'

const ACCEPT = '.pdf,.docx,.md,.txt,.markdown'

interface UploadZoneProps {
  uploading: boolean
  onFiles: (files: FileList) => void
}

export default function UploadZone({ uploading, onFiles }: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files)
  }

  return (
    <div
      className={cn(
        'rounded-xl border-2 border-dashed bg-white p-8 text-center transition-all',
        dragOver ? 'border-blue-500 bg-blue-50/50' : 'border-slate-300 hover:border-slate-400',
        uploading && 'pointer-events-none opacity-70',
      )}
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
        {uploading ? (
          <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
        ) : (
          <Upload className="h-7 w-7 text-blue-600" />
        )}
      </div>
      <p className="text-base font-medium text-slate-800">
        {uploading ? '正在上传...' : '拖拽文件到此处上传'}
      </p>
      <p className="mt-1 text-sm text-slate-500">支持 PDF、Word、Markdown、TXT 格式</p>
      <Button
        variant="primary"
        className="mt-4"
        disabled={uploading}
        onClick={() => fileInputRef.current?.click()}
      >
        选择文件
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="hidden"
        onChange={(e) => e.target.files && onFiles(e.target.files)}
      />
    </div>
  )
}
