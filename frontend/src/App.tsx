import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import { ChatProvider } from './contexts/ChatContext'
import Chat from './pages/Chat'
import KnowledgeBase from './pages/KnowledgeBase'

export default function App() {
  return (
    <BrowserRouter>
      <ChatProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Chat />} />
            <Route path="knowledge" element={<KnowledgeBase />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ChatProvider>
    </BrowserRouter>
  )
}
