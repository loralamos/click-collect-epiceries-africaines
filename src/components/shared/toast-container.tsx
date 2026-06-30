'use client'

import { useAppStore } from '@/lib/store'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts)
  const dismiss = useAppStore((s) => s.dismissToast)

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-auto">
      {toasts.map((t) => {
        const Icon = t.type === 'success' ? CheckCircle2 : t.type === 'error' ? XCircle : Info
        const color = t.type === 'success' ? 'text-green-600' : t.type === 'error' ? 'text-red-600' : 'text-blue-600'
        const bg = t.type === 'success' ? 'bg-green-50 border-green-200' : t.type === 'error' ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'

        return (
          <div
            key={t.id}
            className={`animate-fade-in-up flex items-start gap-3 p-3 rounded-lg border shadow-md ${bg}`}
          >
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${color}`} />
            <p className="flex-1 text-sm font-medium text-gray-900">{t.message}</p>
            <button
              onClick={() => dismiss(t.id)}
              className="text-gray-400 hover:text-gray-700"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
