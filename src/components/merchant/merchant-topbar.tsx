'use client'

import { useAppStore } from '@/lib/store'
import { useEffect, useState } from 'react'
import { Store as StoreType } from '@/lib/types'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { LayoutDashboard, Package, ListChecks, Apple, Boxes, BarChart3, User, ScanLine } from 'lucide-react'
import { NotificationBell } from './notification-bell'
import { QRScanner } from './qr-scanner'

export function MerchantTopbar() {
  const merchantStoreId = useAppStore((s) => s.merchantStoreId)
  const setMerchantStore = useAppStore((s) => s.setMerchantStore)
  const view = useAppStore((s) => s.merchantView)
  const setView = useAppStore((s) => s.setMerchantView)
  const [scannerOpen, setScannerOpen] = useState(false)

  const [stores, setStores] = useState<StoreType[]>([])

  useEffect(() => {
    fetch('/api/stores').then(r => r.json()).then(d => setStores(d.stores ?? []))
  }, [])

  const titles: Record<string, string> = {
    dashboard: 'Tableau de bord',
    orders: 'Commandes',
    preparation: 'File de préparation',
    products: 'Catalogue produits',
    stocks: 'Gestion des stocks',
    stats: 'Statistiques',
    profile: 'Profil magasin',
  }

  // Mobile bottom nav
  const mobileItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { key: 'orders' as const, label: 'Commandes', icon: Package },
    { key: 'preparation' as const, label: 'File prépa', icon: ListChecks },
    { key: 'products' as const, label: 'Produits', icon: Apple },
    { key: 'stocks' as const, label: 'Stocks', icon: Boxes },
    { key: 'stats' as const, label: 'Stats', icon: BarChart3 },
    { key: 'profile' as const, label: 'Profil', icon: User },
  ]

  return (
    <>
      <header className="sticky top-0 z-30 bg-card border-b border-border">
        <div className="px-4 md:px-6 py-3 flex items-center justify-between gap-4">
          <h1 className="text-base md:text-lg font-bold">{titles[view] ?? 'Espace commerçant'}</h1>
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              className="hidden md:flex bg-primary"
              onClick={() => setScannerOpen(true)}
            >
              <ScanLine className="w-4 h-4 mr-1.5" /> Scanner retrait
            </Button>
            <Button
              size="icon"
              className="md:hidden bg-primary"
              onClick={() => setScannerOpen(true)}
              aria-label="Scanner QR retrait"
            >
              <ScanLine className="w-4 h-4" />
            </Button>
            <NotificationBell />
            <Select
              value={merchantStoreId ?? ''}
              onValueChange={setMerchantStore}
            >
              <SelectTrigger className="w-40 md:w-64">
                <SelectValue placeholder="Choisir un magasin" />
              </SelectTrigger>
              <SelectContent>
                {stores.map(s => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-card border-t border-border safe-area-inset-bottom">
        <div className="flex items-center justify-around px-2 py-2">
          {mobileItems.map(({ key, label, icon: Icon }) => {
            const isActive = view === key
            return (
              <button
                key={key}
                onClick={() => setView(key)}
                className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg min-w-[58px] ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-medium'}`}>{label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Scanner QR */}
      <QRScanner open={scannerOpen} onOpenChange={setScannerOpen} />
    </>
  )
}
