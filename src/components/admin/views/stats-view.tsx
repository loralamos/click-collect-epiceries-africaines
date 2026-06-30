'use client'

import { useEffect, useState } from 'react'
import { AdminStats } from '@/lib/types'
import { formatPrice } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { TrendingUp, Euro, Store, Package, Users } from 'lucide-react'

export function StatsView() {
  const [stats, setStats] = useState<AdminStats | null>(null)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(setStats)
      .catch(console.error)
  }, [])

  if (!stats) {
    return <div className="text-center py-12 text-muted-foreground">Chargement...</div>
  }

  const takeRate = stats.totalRevenue > 0 ? (stats.totalCommission / stats.totalRevenue) * 100 : 0
  const avgBasket = stats.totalOrders > 0 ? stats.totalRevenue / stats.totalOrders : 0
  const ordersPerStore = stats.totalStores > 0 ? stats.totalOrders / stats.totalStores : 0

  return (
    <div className="space-y-6">
      {/* KPIs principaux */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Euro className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">GMV total</span>
          </div>
          <p className="text-2xl font-bold">{formatPrice(stats.totalRevenue)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            Commission : {formatPrice(stats.totalCommission)} ({takeRate.toFixed(1)}%)
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-4 h-4 text-savane" style={{ color: '#4D7C57' }} />
            <span className="text-xs text-muted-foreground">Commandes</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalOrders}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            Panier moyen : {formatPrice(avgBasket)}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Store className="w-4 h-4 text-or" style={{ color: '#B78428' }} />
            <span className="text-xs text-muted-foreground">Magasins actifs</span>
          </div>
          <p className="text-2xl font-bold">{stats.activeStores}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            {ordersPerStore.toFixed(0)} cmd/magasin en moyenne
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">Utilisateurs</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalUsers}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            {stats.totalClients} clients · {stats.totalMerchants} commerçants
          </p>
        </Card>
      </div>

      {/* CA 14 jours */}
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-4 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-primary" /> CA &amp; Commission (14 jours)
        </h3>
        <div className="flex items-end justify-between gap-1 h-56">
          {stats.ordersByDay.map((day, idx) => {
            const maxRevenue = Math.max(...stats.ordersByDay.map(d => d.revenue), 1)
            const height = (day.revenue / maxRevenue) * 100
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="text-[9px] font-medium text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                  {formatPrice(day.revenue)}
                </div>
                <div className="w-full bg-muted rounded-t-md overflow-hidden flex-1 flex items-end" style={{ minHeight: '180px' }}>
                  <div
                    className="w-full gradient-warm rounded-t-md transition-all duration-500"
                    style={{ height: `${Math.max(height, 2)}%` }}
                  />
                </div>
                <div className="text-[9px] text-muted-foreground">
                  {new Date(day.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' })}
                </div>
                <div className="text-[9px] font-medium">{day.count}</div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Périodes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Aujourd'hui</p>
          <p className="text-2xl font-bold text-primary">{formatPrice(stats.todayRevenue)}</p>
          <p className="text-xs text-muted-foreground mt-1">{stats.todayOrders} commandes</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">7 derniers jours</p>
          <p className="text-2xl font-bold text-primary">{formatPrice(stats.weekRevenue)}</p>
          <p className="text-xs text-muted-foreground mt-1">{stats.weekOrders} commandes</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">30 derniers jours</p>
          <p className="text-2xl font-bold text-primary">{formatPrice(stats.monthRevenue)}</p>
          <p className="text-xs text-muted-foreground mt-1">{stats.monthOrders} commandes</p>
        </Card>
      </div>

      {/* Export rapports CSV */}
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-3">Export des rapports (CSV)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <a
            href="/api/admin/export/stores"
            className="flex items-center gap-2 p-3 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-colors text-sm"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Store className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Magasins</p>
              <p className="text-[10px] text-muted-foreground">CSV complet</p>
            </div>
          </a>
          <a
            href="/api/admin/export/orders"
            className="flex items-center gap-2 p-3 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-colors text-sm"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Package className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Commandes</p>
              <p className="text-[10px] text-muted-foreground">CSV complet</p>
            </div>
          </a>
          <a
            href="/api/admin/export/users"
            className="flex items-center gap-2 p-3 border-2 border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-colors text-sm"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Utilisateurs</p>
              <p className="text-[10px] text-muted-foreground">CSV complet</p>
            </div>
          </a>
        </div>
      </Card>

      {/* Top magasins */}
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-3">Classement des magasins par CA</h3>
        <div className="space-y-2">
          {stats.topStores.map((store, idx) => {
            const maxRevenue = stats.topStores[0]?.revenue ?? 1
            const width = (store.revenue / maxRevenue) * 100
            return (
              <div key={store.id} className="flex items-center gap-3">
                <span className="text-xs font-bold text-muted-foreground w-6">#{idx + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium line-clamp-1">{store.name}</p>
                    <p className="text-sm font-bold text-primary ml-2">{formatPrice(store.revenue)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${width}%` }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{store.ordersCount} cmd</span>
                    <span className="text-[10px] text-muted-foreground">{store.city}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
