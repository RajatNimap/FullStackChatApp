import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useSignalR } from '@/hooks'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  useSignalR()

  return (
    <div className="flex h-screen bg-[#0d0f13] text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </main>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1d24',
            color: '#fff',
            border: '1px solid #2a2d36',
          },
        }}
      />
    </div>
  )
}
