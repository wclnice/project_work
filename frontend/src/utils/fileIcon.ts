import {
  File,
  FileText,
  FileType,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export function getFileExtension(filename: string): string {
  const dot = filename.lastIndexOf('.')
  return dot >= 0 ? filename.slice(dot + 1).toLowerCase() : ''
}

export function getFileIcon(filename: string): LucideIcon {
  const ext = getFileExtension(filename)
  if (ext === 'pdf') return FileType
  if (ext === 'docx' || ext === 'doc') return FileText
  return File
}

export function getFileIconColor(filename: string): string {
  const ext = getFileExtension(filename)
  if (ext === 'pdf') return 'text-red-500 bg-red-50'
  if (ext === 'docx' || ext === 'doc') return 'text-blue-500 bg-blue-50'
  if (ext === 'md' || ext === 'markdown') return 'text-purple-500 bg-purple-50'
  return 'text-slate-500 bg-slate-100'
}
