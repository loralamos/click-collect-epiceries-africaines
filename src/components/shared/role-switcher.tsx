'use client'

import { useAppStore } from '@/lib/store'
import { User, Store, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

export function RoleSwitcher() {
  const role = useAppStore((s) => s.role)
  const setRole = useAppStore((s) => s.setRole)

  return (
    <div className="bg-gradient-warm text-white">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs">
          <span className="opacity-80">Démo interactive —</span>
          <span className="font-semibold">Espace :</span>
        </div>
        <div className="flex bg-white/20 rounded-full p-1 backdrop-blur-sm">
          <button
            onClick={() => setRole('client')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all',
              role === 'client' ? 'bg-white text-primary' : 'text-white hover:bg-white/10'
            )}
          >
            <User className="w-3.5 h-3.5" /> Client
          </button>
          <button
            onClick={() => setRole('merchant')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all',
              role === 'merchant' ? 'bg-white text-primary' : 'text-white hover:bg-white/10'
            )}
          >
            <Store className="w-3.5 h-3.5" /> Commerçant
          </button>
          <button
            onClick={() => setRole('admin')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all',
              role === 'admin' ? 'bg-white text-primary' : 'text-white hover:bg-white/10'
            )}
          >
            <Shield className="w-3.5 h-3.5" /> Admin
          </button>
        </div>
      </div>
    </div>
  )
}
