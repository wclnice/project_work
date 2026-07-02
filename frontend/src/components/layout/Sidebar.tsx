import { useQuery } from '@tanstack/react-query'
import {
  BookOpen,
  Database,
  MessageSquare,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '../../utils/cn'

const navItems = [
  { to: '/', label: '对话工作台', icon: MessageSquare },
  { to: '/knowledge', label: '知识库管理', icon: Database },
]

interface SidebarProps {
  mobileOpen: boolean
  onClose: () => void
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const location = useLocation()

  const { data: healthy } = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const res = await fetch('/health')
      return res.ok
    },
    refetchInterval: 30000,
    retry: 1,
  })

  const content = (
    <>
      <div className="flex h-16 items-center gap-3 border-b border-slate-700/50 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">知识库助手</p>
          <p className="truncate text-xs text-slate-400">RAG + Agent</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded-lg p-1 text-slate-400 hover:bg-slate-700 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const active = location.pathname === item.to
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-slate-700/50 p-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          {healthy ? (
            <>
              <Wifi className="h-3.5 w-3.5 text-emerald-400" />
              <span>后端服务已连接</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-red-400" />
              <span>后端服务未连接</span>
            </>
          )}
        </div>
      </div>
    </>
  )

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-slate-800 transition-transform lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {content}
      </aside>
    </>
  )
}
