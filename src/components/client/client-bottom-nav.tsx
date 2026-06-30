'use client'

import { useAppStore } from '@/lib/store'
import { Home, Store, Map, Search, Package, User } from 'lucide-react'

export function ClientBottomNav() {
  const view = useAppStore((s) => s.clientView)
  const setView = useAppStore((s) => s.setClientView)

  const items = [
    { key: 'home' as const, label: 'Accueil', icon: Home },
    { key: 'stores' as const, label: 'Magasins', icon: Store },
    { key: 'map' as const, label: 'Carte', icon: Map },
    { key: 'search' as const, label: 'Recherche', icon: Search },
    { key: 'orders' as const, label: 'Commandes', icon: Package },
    { key: 'profile' as const, label: 'Profil', icon: User },
  ]

  return (
    <nav className="sticky bottom-0 z-30 bg-background/95 backdrop-blur-md border-t border-border">
      <div className="flex items-center justify-around px-1 py-2 safe-area-inset-bottom">
        {items.map(({ key, label, icon: Icon }) => {
          const isActive = view === key
          return (
            <button
              key={key}
              onClick={() => setView(key)}
              className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg transition-colors min-w-[55px] ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[10px] font-medium ${isActive ? 'font-bold' : ''}`}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
