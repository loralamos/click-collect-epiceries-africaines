'use client'

import { useEffect, useState } from 'react'
import { AdminStats } from '@/lib/types'
import { formatPrice, timeAgo } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Store, Users, Package, Euro, TrendingUp, Star, Clock, ChevronRight, AlertCircle, UserPlus, Store as StoreIcon } from 'lucide-react'
import { useAppStore } from '@/lib/store'

export function DashboardView() {
  const setView = useAppStore((s) => s.setAdminView)
  const [stats, setStats] = useState<AdminStats | null>(null)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(setStats)
      .catch(console.error)
  }, [])

  if (!stats) {
    return <div className="text-center py-12 text-muted-foreground">Chargement du dashboard...</div>
  }

  const kpis = [
    { label: 'Magasins actifs', value: stats.activeStores, total: stats.totalStores, icon: Store, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Utilisateurs', value: stats.totalUsers, sub: `${stats.totalClients} clients · ${stats.totalMerchants} commerçants`, icon: Users, color: 'text-savane', bg: 'bg-savane/10' },
    { label: 'Commandes', value: stats.totalOrders, sub: `${stats.pendingOrders} en attente`, icon: Package, color: 'text-or', bg: 'bg-or/10' },
    { label: 'CA total', value: formatPrice(stats.totalRevenue), sub: `Commission : ${formatPrice(stats.totalCommission)}`, icon: Euro, color: 'text-primary', bg: 'bg-primary/10' },
  ]

  return (
    <div className="space-y-6">
      {/* KPIs principaux */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon
          return (
            <Card key={idx} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className={`w-9 h-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
                {kpi.total !== undefined && (
                  <span className="text-[10px] text-muted-foreground">/ {kpi.total}</span>
                )}
              </div>
              <p className="text-2xl font-bold">{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
              {kpi.sub && (
                <p className="text-[10px] text-muted-foreground mt-1">{kpi.sub}</p>
              )}
            </Card>
          )
        })}
      </div>

      {/* Alertes */}
      {stats.pendingOrders > 0 && (
        <Card className="p-3 bg-orange-50 border-orange-300">
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle className="w-5 h-5 text-orange-600 animate-pulse-soft" />
            <span className="font-semibold text-orange-900">
              {stats.pendingOrders} commande(s) en attente de validation par les commerçants
            </span>
            <Button
              variant="outline"
              size="sm"
              className="ml-auto border-orange-300 text-orange-700 hover:bg-orange-100 h-7"
              onClick={() => setView('orders')}
            >
              Voir
            </Button>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Graphique CA 14 jours */}
        <Card className="p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-primary" /> Évolution du CA (14 jours)
            </h3>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-primary" /> CA
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-savane" style={{ background: '#4D7C57' }} /> Commission
              </span>
            </div>
          </div>
          <div className="flex items-end justify-between gap-1 h-40">
            {stats.ordersByDay.map((day, idx) => {
              const maxRevenue = Math.max(...stats.ordersByDay.map(d => d.revenue), 1)
              const height = (day.revenue / maxRevenue) * 100
              const commissionHeight = day.revenue > 0 ? (day.commission / day.revenue) * height : 0
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                  <div className="text-[9px] font-medium text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity absolute -top-5 whitespace-nowrap">
                    {day.count} cmd · {formatPrice(day.revenue)}
                  </div>
                  <div className="w-full bg-muted rounded-t-md overflow-hidden flex-1 flex items-end" style={{ minHeight: '120px' }}>
                    <div
                      className="w-full gradient-warm rounded-t-md transition-all duration-500 relative"
                      style={{ height: `${Math.max(height, 2)}%` }}
                    >
                      <div
                        className="absolute bottom-0 w-full bg-savane rounded-t-md"
                        style={{ height: `${commissionHeight}%`, background: '#4D7C57' }}
                      />
                    </div>
                  </div>
                  <div className="text-[9px] text-muted-foreground">
                    {new Date(day.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' })}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Répartition statuts commandes */}
        <Card className="p-4">
          <h3 className="text-sm font-bold mb-3">Statuts des commandes</h3>
          <div className="space-y-2">
            {[
              { label: 'En attente', count: stats.ordersByStatus.pending, color: 'bg-orange-500' },
              { label: 'Acceptées', count: stats.ordersByStatus.accepted, color: 'bg-blue-500' },
              { label: 'Préparation', count: stats.ordersByStatus.preparing, color: 'bg-purple-500' },
              { label: 'Prêtes', count: stats.ordersByStatus.ready, color: 'bg-green-500' },
              { label: 'Récupérées', count: stats.ordersByStatus.delivered, color: 'bg-gray-500' },
              { label: 'Annulées', count: stats.ordersByStatus.cancelled, color: 'bg-red-500' },
            ].map(s => {
              const pct = stats.totalOrders > 0 ? (s.count / stats.totalOrders) * 100 : 0
              return (
                <div key={s.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="font-semibold">{s.count}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full ${s.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground">Total commandes</p>
            <p className="text-2xl font-bold">{stats.totalOrders}</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top magasins */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold">Top magasins par CA</h3>
            <Button variant="ghost" size="sm" onClick={() => setView('stores')}>
              Voir tout <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
          <div className="space-y-2">
            {stats.topStores.map((store, idx) => (
              <div key={store.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted">
                <span className="text-xs font-bold text-muted-foreground w-4">#{idx + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{store.name}</p>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5" style={{ fill: '#B78428', color: '#B78428' }} />
                      {store.rating.toFixed(1)}
                    </span>
                    <span>·</span>
                    <span>{store.city}</span>
                    <span>·</span>
                    <span>{store.ordersCount} cmd</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-primary">{formatPrice(store.revenue)}</p>
                  <p className="text-[10px] text-muted-foreground">
                    Com. {formatPrice(store.commission)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Activité récente */}
        <Card className="p-4">
          <h3 className="text-sm font-bold mb-3">Activité récente</h3>
          <div className="space-y-3">
            {stats.recentStores.slice(0, 3).map(store => (
              <div key={store.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <StoreIcon className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium">
                    Nouveau magasin : <span className="font-bold">{store.name}</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {store.city} · par {store.owner.fullName} · {timeAgo(store.createdAt)}
                  </p>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {store.isOpen ? 'Actif' : 'En attente'}
                </Badge>
              </div>
            ))}
            {stats.recentUsers.slice(0, 3).map(user => (
              <div key={user.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted">
                <div className="w-8 h-8 rounded-full bg-savane/10 flex items-center justify-center shrink-0" style={{ background: '#4D7C5715' }}>
                  <UserPlus className="w-4 h-4 text-savane" style={{ color: '#4D7C57' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium">
                    Nouvel utilisateur : <span className="font-bold">{user.fullName ?? user.email}</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {user.role} · {timeAgo(user.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Synthèse rapide */}
      <Card className="p-4 bg-gradient-warm text-white border-0">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs opacity-90 mb-1">CA aujourd'hui</p>
            <p className="text-xl font-bold">{formatPrice(stats.todayRevenue)}</p>
            <p className="text-[10px] opacity-75">{stats.todayOrders} commandes</p>
          </div>
          <div>
            <p className="text-xs opacity-90 mb-1">CA 7 jours</p>
            <p className="text-xl font-bold">{formatPrice(stats.weekRevenue)}</p>
            <p className="text-[10px] opacity-75">{stats.weekOrders} commandes</p>
          </div>
          <div>
            <p className="text-xs opacity-90 mb-1">CA 30 jours</p>
            <p className="text-xl font-bold">{formatPrice(stats.monthRevenue)}</p>
            <p className="text-[10px] opacity-75">{stats.monthOrders} commandes</p>
          </div>
          <div>
            <p className="text-xs opacity-90 mb-1">Take rate</p>
            <p className="text-xl font-bold">
              {stats.totalRevenue > 0 ? ((stats.totalCommission / stats.totalRevenue) * 100).toFixed(1) : 0}%
            </p>
            <p className="text-[10px] opacity-75">Commission moyenne</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
