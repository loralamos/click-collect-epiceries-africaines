'use client'

import { useAppStore } from '@/lib/store'
import { LayoutDashboard, Package, ListChecks, Apple, Boxes, Tag, Brain, BarChart3, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export function MerchantSidebar() {
  const view = useAppStore((s) => s.merchantView)
  const setView = useAppStore((s) => s.setMerchantView)

  const items = [
    { key: 'dashboard' as const, label: 'Tableau de bord', icon: LayoutDashboard },
    { key: 'orders' as const, label: 'Commandes', icon: Package },
    { key: 'preparation' as const, label: 'File préparation', icon: ListChecks },
    { key: 'products' as const, label: 'Produits', icon: Apple },
    { key: 'stocks' as const, label: 'Stocks', icon: Boxes },
    { key: 'promotions' as const, label: 'Promotions', icon: Tag },
    { key: 'predictions' as const, label: 'Prédictions IA', icon: Brain },
    { key: 'stats' as const, label: 'Statistiques', icon: BarChart3 },
    { key: 'profile' as const, label: 'Profil magasin', icon: User },
  ]

  return (
    <aside className="hidden md:flex w-60 flex-col bg-card border-r border-border">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
            C
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">Espace Commerçant</p>
            <p className="text-[10px] text-muted-foreground">Click &amp; Collect</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3">
        <ul className="space-y-1">
          {items.map(({ key, label, icon: Icon }) => {
            const isActive = view === key
            return (
              <li key={key}>
                <button
                  onClick={() => setView(key)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-3 border-t border-border">
        <div className="p-3 rounded-lg bg-muted text-xs">
          <p className="font-semibold text-foreground mb-0.5">Abonnement Pro</p>
          <p className="text-muted-foreground">49 €/mois · 6% com.</p>
        </div>
      </div>
    </aside>
  )
}
