'use client'

import { useAppStore } from '@/lib/store'
import { MerchantSidebar } from './merchant-sidebar'
import { MerchantTopbar } from './merchant-topbar'
import { DashboardView } from './views/dashboard-view'
import { OrdersView } from './views/orders-view'
import { PreparationView } from './views/preparation-view'
import { ProductsView } from './views/products-view'
import { StocksView } from './views/stocks-view'
import { PromotionsView } from './views/promotions-view'
import { PredictionsView } from './views/predictions-view'
import { StatsView } from './views/stats-view'
import { ProfileView } from './views/profile-view'
import { RoleSwitcher } from '../shared/role-switcher'

export function MerchantApp() {
  const view = useAppStore((s) => s.merchantView)

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <RoleSwitcher />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <MerchantSidebar />
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <MerchantTopbar />
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 pb-24 md:p-6 md:pb-6 bg-muted/30 min-h-0">
            {view === 'dashboard' && <DashboardView />}
            {view === 'orders' && <OrdersView />}
            {view === 'preparation' && <PreparationView />}
            {view === 'products' && <ProductsView />}
            {view === 'stocks' && <StocksView />}
            {view === 'promotions' && <PromotionsView />}
            {view === 'predictions' && <PredictionsView />}
            {view === 'stats' && <StatsView />}
            {view === 'profile' && <ProfileView />}
          </main>
        </div>
      </div>
    </div>
  )
}
