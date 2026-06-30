'use client'

import { useAppStore } from '@/lib/store'
import { ClientHeader } from './client-header'
import { ClientBottomNav } from './client-bottom-nav'
import { HomeView } from './views/home-view'
import { StoresView } from './views/stores-view'
import { MapView } from './views/map-view'
import { StoreDetailView } from './views/store-detail-view'
import { SearchView } from './views/search-view'
import { CartSheet } from './cart-sheet'
import { ProductDetailModal } from './product-detail-modal'
import { CheckoutSheet } from './checkout-sheet'
import { OrdersView } from './views/orders-view'
import { ProfileView } from './views/profile-view'
import { RoleSwitcher } from '../shared/role-switcher'

export function ClientApp() {
  const view = useAppStore((s) => s.clientView)

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <RoleSwitcher />
      <div className="mobile-frame flex flex-col flex-1 w-full shadow-xl min-h-0 overflow-hidden">
        <ClientHeader />
        <main className="flex-1 overflow-y-auto overflow-x-hidden pb-24 min-h-0">
          {view === 'home' && <HomeView />}
          {view === 'stores' && <StoresView />}
          {view === 'map' && <MapView />}
          {view === 'store-detail' && <StoreDetailView />}
          {view === 'search' && <SearchView />}
          {view === 'orders' && <OrdersView />}
          {view === 'profile' && <ProfileView />}
        </main>
        <ClientBottomNav />
        <CartSheet />
        <CheckoutSheet />
        <ProductDetailModal />
      </div>
    </div>
  )
}
