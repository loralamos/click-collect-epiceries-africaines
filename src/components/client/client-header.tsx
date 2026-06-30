'use client'

import { useAppStore, useCartCount } from '@/lib/store'
import { ShoppingCart, MapPin, Store } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ClientNotificationBell } from './client-notification-bell'

export function ClientHeader() {
  const setCartOpen = useAppStore((s) => s.setCartOpen)
  const setClientView = useAppStore((s) => s.setClientView)
  const cartCount = useCartCount()
  const clientView = useAppStore((s) => s.clientView)

  return (
    <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-4 py-3">
        <button
          onClick={() => setClientView('home')}
          className="flex items-center gap-2"
          aria-label="Accueil"
        >
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
            C
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-sm font-bold leading-tight">Click &amp; Collect</p>
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              <MapPin className="w-3 h-3" /> Lyon
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1">
          {clientView !== 'home' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setClientView('stores')}
              className="text-sm hidden sm:flex"
            >
              <Store className="w-4 h-4 mr-1" /> Magasins
            </Button>
          )}
          <ClientNotificationBell />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCartOpen(true)}
            className="relative"
            aria-label="Panier"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 min-w-[1.25rem] px-1 bg-primary text-primary-foreground text-[10px] flex items-center justify-center">
                {cartCount}
              </Badge>
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
