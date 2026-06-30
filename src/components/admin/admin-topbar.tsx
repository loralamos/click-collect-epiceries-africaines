'use client'

import { useAppStore } from '@/lib/store'
import { LayoutDashboard, Store, Users, Package, BarChart3, Tags, Settings, Activity, LifeBuoy, ScrollText } from 'lucide-react'

export function AdminTopbar() {
  const view = useAppStore((s) => s.adminView)
  const setView = useAppStore((s) => s.setAdminView)

  const titles: Record<string, string> = {
    dashboard: 'Dashboard',
    monitoring: 'Monitoring temps réel',
    stores: 'Gestion des magasins',
    users: 'Gestion des utilisateurs',
    orders: 'Toutes les commandes',
    stats: 'Statistiques globales',
    categories: 'Catégories produits',
    tickets: 'Tickets support',
    email: 'Email de masse',
    audit: 'Journal d\'audit',
    settings: 'Paramètres plateforme',
  }

  const mobileItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { key: 'monitoring' as const, label: 'Monitor', icon: Activity },
    { key: 'stores' as const, label: 'Magasins', icon: Store },
    { key: 'users' as const, label: 'Users', icon: Users },
    { key: 'orders' as const, label: 'Commandes', icon: Package },
    { key: 'stats' as const, label: 'Stats', icon: BarChart3 },
    { key: 'tickets' as const, label: 'Tickets', icon: LifeBuoy },
    { key: 'audit' as const, label: 'Audit', icon: ScrollText },
    { key: 'settings' as const, label: 'Réglages', icon: Settings },
  ]

  return (
    <>
      <header className="sticky top-0 z-30 bg-card border-b border-border">
        <div className="px-4 md:px-6 py-3 flex items-center justify-between gap-4">
          <h1 className="text-base md:text-lg font-bold">{titles[view] ?? 'Admin'}</h1>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-savane/10 text-savane text-xs font-semibold" style={{ background: '#4D7C5715', color: '#4D7C57' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-savane animate-pulse-soft" style={{ background: '#4D7C57' }} />
              Plateforme opérationnelle
            </span>
          </div>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-card border-t border-border safe-area-inset-bottom">
        <div className="flex items-center justify-around px-1 py-2 overflow-x-auto">
          {mobileItems.map(({ key, label, icon: Icon }) => {
            const isActive = view === key
            return (
              <button
                key={key}
                onClick={() => setView(key)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg min-w-[55px] ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span className={`text-[9px] ${isActive ? 'font-bold' : 'font-medium'}`}>{label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
