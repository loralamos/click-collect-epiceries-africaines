'use client'

import { useAppStore } from '@/lib/store'
import { AdminSidebar } from './admin-sidebar'
import { AdminTopbar } from './admin-topbar'
import { DashboardView } from './views/dashboard-view'
import { StoresView } from './views/stores-view'
import { UsersView } from './views/users-view'
import { OrdersView } from './views/orders-view'
import { StatsView } from './views/stats-view'
import { CategoriesView } from './views/categories-view'
import { AuditView } from './views/audit-view'
import { MonitoringView } from './views/monitoring-view'
import { TicketsView } from './views/tickets-view'
import { EmailView } from './views/email-view'
import { SettingsView } from './views/settings-view'
import { RoleSwitcher } from '../shared/role-switcher'

export function AdminApp() {
  const view = useAppStore((s) => s.adminView)

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <RoleSwitcher />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <AdminTopbar />
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 pb-24 md:p-6 md:pb-6 bg-muted/30 min-h-0">
            {view === 'dashboard' && <DashboardView />}
            {view === 'monitoring' && <MonitoringView />}
            {view === 'stores' && <StoresView />}
            {view === 'users' && <UsersView />}
            {view === 'orders' && <OrdersView />}
            {view === 'stats' && <StatsView />}
            {view === 'categories' && <CategoriesView />}
            {view === 'tickets' && <TicketsView />}
            {view === 'email' && <EmailView />}
            {view === 'audit' && <AuditView />}
            {view === 'settings' && <SettingsView />}
          </main>
        </div>
      </div>
    </div>
  )
}
