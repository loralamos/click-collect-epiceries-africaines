'use client'

import { useAppStore } from '@/lib/store'
import { LayoutDashboard, Store, Users, Package, BarChart3, Tags, Settings, Shield, ScrollText, Activity, LifeBuoy, Mail } from 'lucide-react'
import { cn } from '@/lib/utils'

export function AdminSidebar() {
  const view = useAppStore((s) => s.adminView)
  const setView = useAppStore((s) => s.setAdminView)

  const items = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { key: 'monitoring' as const, label: 'Monitoring', icon: Activity },
    { key: 'stores' as const, label: 'Magasins', icon: Store },
    { key: 'users' as const, label: 'Utilisateurs', icon: Users },
    { key: 'orders' as const, label: 'Commandes', icon: Package },
    { key: 'stats' as const, label: 'Statistiques', icon: BarChart3 },
    { key: 'categories' as const, label: 'Catégories', icon: Tags },
    { key: 'tickets' as const, label: 'Tickets support', icon: LifeBuoy },
    { key: 'email' as const, label: 'Email de masse', icon: Mail },
    { key: 'audit' as const, label: 'Journal audit', icon: ScrollText },
    { key: 'settings' as const, label: 'Paramètres', icon: Settings },
  ]

  return (
    <aside className="hidden md:flex w-64 flex-col bg-card border-r border-border">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-warm flex items-center justify-center text-white font-bold">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">Espace Admin</p>
            <p className="text-[10px] text-muted-foreground">Click &amp; Collect</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2 px-3">
          Pilotage
        </p>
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
          <p className="font-semibold text-foreground mb-0.5">Admin Plateforme</p>
          <p className="text-muted-foreground">admin@clickcollect.fr</p>
        </div>
      </div>
    </aside>
  )
}
